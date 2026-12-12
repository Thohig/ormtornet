//go:build !js

package main

import (
	"bufio"
	"context"
	"encoding/json"
	"errors"
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

// TestMain låter testerna starta ett riktigt torn: testprogrammet kör sig
// självt med ORMTORNET_TESTTORN satt, och är då tornet med flaggorna i
// ORMTORNET_TESTFLAGGOR.
func TestMain(m *testing.M) {
	if os.Getenv("ORMTORNET_TESTTORN") == "1" {
		// Flaggorna står i miljön första gången. En tornväktare som startar
		// torn eller byter version med exec ger dem i stället som vanliga
		// argument, så miljön töms för att inte gå vidare.
		args := os.Args[1:]
		if f, ok := os.LookupEnv("ORMTORNET_TESTFLAGGOR"); ok {
			args = strings.Fields(f)
			os.Unsetenv("ORMTORNET_TESTFLAGGOR")
		}
		// Versionen kan läsas från en fil, så att ett versionsbyte går att
		// prova med samma testprogram.
		if f := os.Getenv("ORMTORNET_TESTVERSION"); f != "" {
			if b, err := os.ReadFile(f); err == nil {
				version = strings.TrimSpace(string(b))
			}
		}
		os.Args = append([]string{os.Args[0]}, args...)
		main()
		os.Exit(0)
	}
	os.Exit(m.Run())
}

func TestReadSettings(t *testing.T) {
	s, err := readSettings(strings.NewReader(""))
	if err != nil || s != defaultSettings {
		t.Fatalf("tomt: %+v, %v", s, err)
	}
	s, err = readSettings(strings.NewReader(`{"ai":3,"svarighet":"svar","sprak":"en"}`))
	if err != nil || s.AI != 3 || s.Svarighet != "svar" || s.Sprak != "en" || s.Franvaro != defaultSettings.Franvaro {
		t.Fatalf("giltigt: %+v, %v", s, err)
	}
	s, err = readSettings(strings.NewReader(`{"ai":99}`))
	if err != nil || s.AI != maxPlayers-1 {
		t.Fatalf("för många AI-spelare ska begränsas: %+v, %v", s, err)
	}
	if s, err = readSettings(strings.NewReader(`{"ai":`)); err == nil || s != defaultSettings {
		t.Fatalf("trasigt ska ge fel och standard: %+v, %v", s, err)
	}
	long := `{"svarighet":"` + strings.Repeat("x", maxSettingsJSON) + `"}`
	if _, err = readSettings(strings.NewReader(long)); err == nil {
		t.Fatal("för långt ska ge fel")
	}
}

// shortDir ger en kort tillfällig mapp; ett unix-uttag får ha högst ungefär
// hundra tecken i sökvägen, och t.TempDir blir för lång på macOS.
func shortDir(t *testing.T) string {
	dir, err := os.MkdirTemp("", "ot")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { os.RemoveAll(dir) })
	return dir
}

func TestListenUnix(t *testing.T) {
	dir := shortDir(t)
	path := filepath.Join(dir, "t.sock")
	ln, err := listen("unix:" + path)
	if err != nil {
		t.Fatal(err)
	}
	fi, err := os.Stat(path)
	if err != nil || fi.Mode().Perm() != 0o600 {
		t.Fatalf("uttaget ska bara ägaren nå: %v %v", fi.Mode(), err)
	}
	// Ett uttag som ligger kvar efter ett torn som inte städade ersätts.
	ln.(*net.UnixListener).SetUnlinkOnClose(false)
	ln.Close()
	ln, err = listen("unix:" + path)
	if err != nil {
		t.Fatalf("gammalt uttag: %v", err)
	}
	ln.Close()
	if _, err := os.Stat(path); !errors.Is(err, os.ErrNotExist) {
		t.Fatal("uttaget ska tas bort när tornet slutar lyssna")
	}
	// En vanlig fil tas aldrig bort.
	file := filepath.Join(dir, "fil")
	os.WriteFile(file, []byte("x"), 0o600)
	if _, err := listen("unix:" + file); err == nil {
		t.Fatal("en fil som inte är ett uttag ska ge fel")
	}
	if _, err := listen("unix:"); err == nil {
		t.Fatal("en tom sökväg ska ge fel")
	}
}

// I molnet känns spelledaren igen på tornväktarens huvud, inte på att
// förfrågan kommer från den här datorn.
func TestCloudHost(t *testing.T) {
	old := isHost
	isHost = cloudHost
	t.Cleanup(func() { isHost = old })

	h := localOnly(func(w http.ResponseWriter, r *http.Request) { w.WriteHeader(http.StatusNoContent) })
	r := httptest.NewRequest("GET", "/spelledare/status", nil)
	r.RemoteAddr = "127.0.0.1:5000"
	w := httptest.NewRecorder()
	h(w, r)
	if w.Code != http.StatusForbidden {
		t.Fatalf("från loopback utan huvudet: %d, vill ha 403", w.Code)
	}
	r.Header.Set(cloudHeader, "1")
	w = httptest.NewRecorder()
	h(w, r)
	if w.Code != http.StatusNoContent {
		t.Fatalf("med huvudet: %d, vill ha 204", w.Code)
	}
}

// chanConn är en anslutning i minnet för game.serve.
type chanConn struct {
	in  chan []byte
	out chan []byte
}

func (c *chanConn) ReadMessage() ([]byte, error) {
	b, ok := <-c.in
	if !ok {
		return nil, io.EOF
	}
	return b, nil
}
func (c *chanConn) WriteText(b []byte) error { c.out <- b; return nil }
func (c *chanConn) Close() error             { return nil }

func TestVersionFirst(t *testing.T) {
	g := testGame(t)
	c := &chanConn{in: make(chan []byte), out: make(chan []byte, 16)}
	go g.serve(c, false)
	defer close(c.in)
	select {
	case b := <-c.out:
		var m struct {
			T         string `json:"t"`
			Version   string `json:"version"`
			Protokoll int    `json:"protokoll"`
		}
		if json.Unmarshal(b, &m) != nil || m.T != "version" || m.Version != version || m.Protokoll != protocol {
			t.Fatalf("första meddelandet: %s", b)
		}
	case <-time.After(2 * time.Second):
		t.Fatal("inget meddelande")
	}
}

// TestCloudTower startar ett riktigt torn i molnläge, som tornväktaren gör,
// och frågar det över unix-uttaget.
func TestCloudTower(t *testing.T) {
	if testing.Short() {
		t.Skip("startar ett torn")
	}
	sock := filepath.Join(shortDir(t), "t.sock")
	cmd := exec.Command(os.Args[0], "-test.run=^$")
	cmd.Env = append(os.Environ(),
		"ORMTORNET_TESTTORN=1",
		"ORMTORNET_TESTFLAGGOR=-moln -addr unix:"+sock+" -autostopp 0 -autostopp-max 0",
		"ORMTORNET_LANK=https://example.org/ormtornet/#torn=abc&nyckel=def&moln=1",
	)
	cmd.Stdin = strings.NewReader(`{"ai":3,"sprak":"en"}`)
	out, err := cmd.StdoutPipe()
	if err != nil {
		t.Fatal(err)
	}
	cmd.Stderr = os.Stderr
	if err := cmd.Start(); err != nil {
		t.Fatal(err)
	}
	done := make(chan error, 1)
	go func() { done <- cmd.Wait() }()
	t.Cleanup(func() {
		cmd.Process.Kill()
		<-done
	})

	// Raden redo kommer när tornet lyssnar.
	ready := make(chan string, 1)
	go func() {
		sc := bufio.NewScanner(out)
		for sc.Scan() {
			if strings.HasPrefix(sc.Text(), "{") {
				ready <- sc.Text()
				break
			}
		}
		io.Copy(io.Discard, out)
	}()
	select {
	case line := <-ready:
		var m map[string]any
		if json.Unmarshal([]byte(line), &m) != nil || m["t"] != "redo" || m["version"] != version || m["protokoll"] != float64(protocol) {
			t.Fatalf("raden redo: %s", line)
		}
	case <-time.After(20 * time.Second):
		t.Fatal("tornet blev aldrig redo")
	}

	client := &http.Client{Transport: &http.Transport{DialContext: func(ctx context.Context, _, _ string) (net.Conn, error) {
		return (&net.Dialer{}).DialContext(ctx, "unix", sock)
	}}, Timeout: 5 * time.Second}
	get := func(path string, host bool) (int, []byte) {
		t.Helper()
		req, _ := http.NewRequest("GET", "http://torn"+path, nil)
		if host {
			req.Header.Set(cloudHeader, "1")
		}
		resp, err := client.Do(req)
		if err != nil {
			t.Fatalf("%s: %v", path, err)
		}
		defer resp.Body.Close()
		b, _ := io.ReadAll(resp.Body)
		return resp.StatusCode, b
	}

	code, body := get("/intro", false)
	var intro introInfo
	if code != 200 || json.Unmarshal(body, &intro) != nil || intro.Vard || intro.Version != version || intro.Protokoll != protocol || intro.Sprak != "en" {
		t.Fatalf("/intro för en spelare: %d %s", code, body)
	}
	if code, body = get("/intro", true); json.Unmarshal(body, &intro) != nil || !intro.Vard {
		t.Fatalf("/intro för spelledaren: %d %s", code, body)
	}
	if code, _ = get("/spelledare/status", false); code != http.StatusForbidden {
		t.Fatalf("värdsidan utan huvudet: %d, vill ha 403", code)
	}
	code, body = get("/spelledare/status", true)
	var hv hostView
	if code != 200 || json.Unmarshal(body, &hv) != nil {
		t.Fatalf("värdsidan med huvudet: %d %s", code, body)
	}
	if hv.Settings.AI != 3 || hv.Bots != 3 || hv.Settings.Sprak != "en" {
		t.Fatalf("inställningarna från stdin gäller inte: %+v", hv.Settings)
	}
	if !strings.Contains(hv.Addrs.Name, "moln=1") || len(hv.Addrs.IPs) != 0 {
		t.Fatalf("länken till Bjud in: %+v", hv.Addrs)
	}
	if code, _ = get("/", false); code != http.StatusNotFound {
		t.Fatalf("sidorna ska inte lämnas ut i molnet: %d", code)
	}

	// /ws: det första som kommer är versionen.
	conn, err := net.DialTimeout("unix", sock, 2*time.Second)
	if err != nil {
		t.Fatal(err)
	}
	defer conn.Close()
	conn.SetDeadline(time.Now().Add(5 * time.Second))
	io.WriteString(conn, "GET /ws HTTP/1.1\r\nHost: torn\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"+
		"Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\nSec-WebSocket-Version: 13\r\n\r\n")
	br := bufio.NewReader(conn)
	resp, err := http.ReadResponse(br, nil)
	if err != nil || resp.StatusCode != http.StatusSwitchingProtocols {
		t.Fatalf("uppgraderingen: %v %v", resp, err)
	}
	ws := &wsConn{conn: conn, br: br}
	msg, err := ws.ReadMessage()
	if err != nil || !strings.Contains(string(msg), `"t":"version"`) {
		t.Fatalf("första meddelandet på /ws: %s %v", msg, err)
	}

	// Stäng tornet från värdsidan: programmet avslutas och uttaget försvinner.
	req, _ := http.NewRequest("POST", "http://torn/spelledare/stang", nil)
	req.Header.Set(cloudHeader, "1")
	req.Header.Set("X-Ormtornet", "spelledare")
	if resp, err := client.Do(req); err != nil || resp.StatusCode != http.StatusNoContent {
		t.Fatalf("stäng: %v %v", resp, err)
	}
	select {
	case err := <-done:
		done <- err
		if err != nil {
			t.Fatalf("tornet avslutades med fel: %v", err)
		}
	case <-time.After(10 * time.Second):
		t.Fatal("tornet stängde inte")
	}
	if _, err := os.Stat(sock); !errors.Is(err, os.ErrNotExist) {
		t.Fatal("uttaget ligger kvar")
	}
}
