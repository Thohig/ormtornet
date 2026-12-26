package main

import (
	"bytes"
	"encoding/json"
	"io"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"syscall"
	"testing"
	"time"
)

// syncBuffer samlar tornväktarens logg från flera trådar.
type syncBuffer struct {
	mu sync.Mutex
	b  bytes.Buffer
}

func (s *syncBuffer) Write(p []byte) (int, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.b.Write(p)
}

func (s *syncBuffer) String() string {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.b.String()
}

// TestVaktareReload kör tornväktaren som ett eget program, byter version
// med SIGHUP två gånger och ser att tornen kör vidare på sin gamla version.
func TestVaktareReload(t *testing.T) {
	if testing.Short() {
		t.Skip("startar tornväktaren och torn")
	}
	dir := shortDir(t)
	verFile := filepath.Join(dir, "version")
	os.WriteFile(verFile, []byte("v1"), 0o600)
	socks := filepath.Join(dir, "u")

	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	addr := ln.Addr().String()
	ln.Close()
	base := "http://" + addr

	logs := &syncBuffer{}
	cmd := exec.Command(os.Args[0], "-test.run=^$")
	cmd.Env = append(os.Environ(), "ORMTORNET_TESTTORN=1", "ORMTORNET_TESTVERSION="+verFile,
		"ORMTORNET_TESTFLAGGOR=-vaktare -addr "+addr+" -origins "+testOrigin+" -uttag "+socks+" -autostopp 0 -autostopp-max 0")
	cmd.Stdout, cmd.Stderr = logs, logs
	// Tornväktaren och tornen i en egen processgrupp, så att inget torn blir
	// kvar och håller loggen öppen om testet misslyckas (på servern gör
	// systemd det).
	cmd.SysProcAttr = &syscall.SysProcAttr{Setpgid: true}
	cmd.WaitDelay = 5 * time.Second
	if err := cmd.Start(); err != nil {
		t.Fatal(err)
	}
	exited := make(chan error, 1)
	go func() { exited <- cmd.Wait() }()
	t.Cleanup(func() {
		syscall.Kill(-cmd.Process.Pid, syscall.SIGKILL)
		<-exited
		if t.Failed() {
			t.Logf("tornväktarens logg:\n%s", logs.String())
		}
	})

	get := func(path string, q vReq) (int, map[string]any) {
		t.Helper()
		req, _ := http.NewRequest("GET", base+path, nil)
		req.Header.Set("Origin", testOrigin)
		if q.key != "" {
			req.Header.Set(headerKey, q.key)
		}
		resp, err := http.DefaultClient.Do(req)
		if err != nil {
			return 0, nil
		}
		defer resp.Body.Close()
		var m map[string]any
		json.NewDecoder(resp.Body).Decode(&m)
		return resp.StatusCode, m
	}
	health := func() map[string]any {
		_, m := get("/ormtornet/halsa", vReq{})
		return m
	}
	create := func() (string, string, string) {
		t.Helper()
		req, _ := http.NewRequest("POST", base+"/ormtornet/nytt", strings.NewReader("{}"))
		req.Header.Set("Origin", testOrigin)
		resp, err := http.DefaultClient.Do(req)
		if err != nil {
			t.Fatal(err)
		}
		defer resp.Body.Close()
		var m map[string]any
		json.NewDecoder(resp.Body).Decode(&m)
		if resp.StatusCode != 200 {
			t.Fatalf("nytt torn: %d %v", resp.StatusCode, m)
		}
		return m["kod"].(string), m["nyckel"].(string), m["version"].(string)
	}
	versions := func(m map[string]any) string {
		var out []string
		for _, x := range m["versioner"].([]any) {
			out = append(out, x.(string))
		}
		return strings.Join(out, ",")
	}
	hup := func(ver string) {
		t.Helper()
		os.WriteFile(verFile, []byte(ver), 0o600)
		cmd.Process.Signal(syscall.SIGHUP)
		waitFor(t, "tornväktaren svarar med "+ver, func() bool {
			m := health()
			return m != nil && m["version"] == ver
		})
		select {
		case err := <-exited:
			t.Fatalf("tornväktaren avslutades vid bytet: %v", err)
		default:
		}
	}

	waitFor(t, "tornväktaren startar", func() bool { return health() != nil })
	kodA, nyckelA, verA := create()
	if verA != "v1" {
		t.Fatalf("det första tornets version: %s", verA)
	}
	ws := dialWS(t, base, "/ormtornet/"+kodA+"/ws?nyckel="+nyckelA, testOrigin)
	if msg, err := ws.ReadMessage(); err != nil || !strings.Contains(string(msg), `"version":"v1"`) {
		t.Fatalf("tornet A: %s %v", msg, err)
	}

	hup("v2")
	// Tornet står i salen genast efter bytet, inte först när nästa fråga
	// till tornen har gått (adopt frågar efter läget).
	hall, _ := http.NewRequest("GET", base+"/ormtornet/torn", nil)
	hall.Header.Set("Origin", testOrigin)
	if resp, err := http.DefaultClient.Do(hall); err != nil {
		t.Fatal(err)
	} else {
		b, _ := io.ReadAll(resp.Body)
		resp.Body.Close()
		if !strings.Contains(string(b), kodA) {
			t.Fatalf("salen direkt efter bytet saknar tornet A: %s", b)
		}
	}
	// Förbindelsen genom den gamla tornväktaren bryts; sidan återansluter.
	ws.conn.SetDeadline(time.Now().Add(5 * time.Second))
	if _, err := ws.ReadMessage(); err == nil {
		t.Fatal("förbindelsen borde ha brutits vid bytet")
	}
	ws.Close()
	if m := health(); m["torn"] != 1.0 || versions(m) != "v1" {
		t.Fatalf("efter bytet: %v", m)
	}
	if code, m := get("/ormtornet/"+kodA+"/intro", vReq{key: nyckelA}); code != 200 || m["version"] != "v1" {
		t.Fatalf("tornet A efter bytet: %d %v", code, m)
	}
	ws = dialWS(t, base, "/ormtornet/"+kodA+"/ws?nyckel="+nyckelA, testOrigin)
	if msg, err := ws.ReadMessage(); err != nil || !strings.Contains(string(msg), `"version":"v1"`) {
		t.Fatalf("återanslutning till A: %s %v", msg, err)
	}
	ws.Close()

	kodB, nyckelB, verB := create()
	if verB != "v2" {
		t.Fatalf("ett nytt torn efter bytet: %s", verB)
	}
	if m := health(); m["torn"] != 2.0 || versions(m) != "v1,v2" {
		t.Fatalf("två versioner: %v", m)
	}

	// Tornet A stänger rent, fast tornväktaren som läste dess stdout är borta.
	// Tornet stängs som när det stänger av sig självt: med SIGTERM, som
	// stänger det på samma sätt som autostoppet (main.go).
	out, err := exec.Command("pgrep", "-f", kodA).Output()
	pidA, _ := strconv.Atoi(strings.Fields(string(out) + " 0")[0])
	if err != nil || pidA <= 1 {
		t.Fatalf("hittar inte tornet A: %v %q", err, out)
	}
	syscall.Kill(pidA, syscall.SIGTERM)
	waitFor(t, "tornet A stänger", func() bool { m := health(); return m != nil && m["torn"] == 1.0 })
	waitFor(t, "loggen säger att A stängde", func() bool { return strings.Contains(logs.String(), "Ett torn stängde.") })
	if strings.Contains(logs.String(), "Ett torn avslutades") {
		t.Fatalf("tornet A avslutades med fel:\n%s", logs.String())
	}

	// Ett andra byte tar över B, som startades av den första nya versionen.
	hup("v3")
	if code, m := get("/ormtornet/"+kodB+"/intro", vReq{key: nyckelB}); code != 200 || m["version"] != "v2" {
		t.Fatalf("tornet B efter det andra bytet: %d %v", code, m)
	}
	if _, err := os.Stat(filepath.Join(socks, stateFile)); !os.IsNotExist(err) {
		t.Fatal("vaktare.json ligger kvar efter bytet")
	}
	// Den som kommer tillbaka till tornet A får veta att det har stängt.
	if code, m := get("/ormtornet/"+kodA+"/intro", vReq{key: nyckelA}); code != 410 || m["fel"] != errClosed {
		t.Fatalf("det stängda tornet A efter bytet: %d %v", code, m)
	}

	// SIGTERM stänger allt.
	cmd.Process.Signal(syscall.SIGTERM)
	select {
	case err := <-exited:
		exited <- err
		if err != nil {
			t.Fatalf("tornväktaren avslutades med fel: %v", err)
		}
	case <-time.After(30 * time.Second):
		t.Fatal("tornväktaren stängde inte")
	}
	if entries, _ := os.ReadDir(socks); len(entries) != 0 {
		t.Fatalf("kvar i uttagens mapp: %v", entries)
	}
}

// Ett torn i vaktare.json som inte är tornväktarens eget barn tas inte
// över, och filen tas bort.
func TestVaktareAdoptStrangers(t *testing.T) {
	v, err := newVaktare(vaktareConfig{SocketDir: shortDir(t)})
	if err != nil {
		t.Fatal(err)
	}
	defer v.Close()
	other := exec.Command("sleep", "30")
	if err := other.Start(); err != nil {
		t.Skip("sleep finns inte")
	}
	defer func() { other.Process.Kill(); other.Wait() }()
	// sleep är testets barn, inte ett torn: det svarar inte på något uttag.
	st := vaktareState{Version: 1, Torn: []towerState{
		{Kod: strings.Repeat("a", keyLength), Nyckel: strings.Repeat("b", keyLength),
			Uttag: filepath.Join(v.cfg.SocketDir, "a.sock"), Pid: 1},
		{Kod: strings.Repeat("c", keyLength), Nyckel: "kort",
			Uttag: filepath.Join(v.cfg.SocketDir, "c.sock"), Pid: other.Process.Pid},
		{Kod: strings.Repeat("d", keyLength), Nyckel: strings.Repeat("b", keyLength),
			Uttag: "/tmp/annan.sock", Pid: other.Process.Pid},
	}}
	b, _ := json.Marshal(st)
	os.WriteFile(v.statePath(), b, 0o600)
	n, err := v.adopt()
	if err != nil || n != 0 {
		t.Fatalf("adopt: %d %v", n, err)
	}
	if _, err := os.Stat(v.statePath()); !os.IsNotExist(err) {
		t.Fatal("vaktare.json ska tas bort")
	}
	if syscall.Kill(other.Process.Pid, 0) != nil {
		t.Fatal("en process som inte är ett torn får inte röras")
	}
	if n, err := v.adopt(); n != 0 || err != nil {
		t.Fatalf("utan fil: %d %v", n, err)
	}
}
