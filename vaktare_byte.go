package main

// Versionsbytet (docs/server.md, Byte av version utan att stoppa tornen).
//
// systemctl reload skickar SIGHUP. Tornväktaren skriver då ner sina torn i
// vaktare.json i uttagens mapp och byter sig själv mot programmet som
// startade den (på servern länken /opt/ormtornet/aktuell/ormtornet, som nu
// pekar på den nya versionen) med exec. Processen är densamma, så tornen är
// fortfarande dess barn och ligger kvar i tjänsten. Den nya tornväktaren
// läser filen och tar över tornen innan den släpper in någon.
//
// Förbindelserna genom tornväktaren bryts vid bytet, och sidorna
// återansluter själva. Tornen kör vidare på sin gamla version; nya torn
// startas från den nya.

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"maps"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"sync"
	"syscall"
	"time"
)

const (
	stateFile      = "vaktare.json"
	reloadWait     = 15 * time.Second // längsta väntan på torn som startar
	adoptCheckWait = 3 * time.Second
)

// towerState är ett torn i vaktare.json.
type towerState struct {
	Kod     string    `json:"kod"`
	Nyckel  string    `json:"nyckel"`
	Vard    string    `json:"vard,omitempty"` // värdnyckelns hash, bara från äldre versioner
	Uttag   string    `json:"uttag"`
	Pid     int       `json:"pid"`
	Version string    `json:"version"`
	Start   time.Time `json:"start"`
	KlivIn  bool      `json:"klivin,omitempty"`  // kliv in-torn (vaktare_klivin.go)
	Stoppar bool      `json:"stoppar,omitempty"` // tornet höll på att stängas: den nya tornväktaren stänger det
	NamnNr  int       `json:"namn_nr"`           // tornets namn i salen (vaktare_salen.go)
	IP      string    `json:"ip,omitempty"`      // adressen som skapade tornet (ipKey i vaktare.go)
}

type vaktareState struct {
	Version int          `json:"version"` // filens format
	Torn    []towerState `json:"torn"`
	// Stangda är tornen som har stängt, på kod (closedAt i vaktare.go), så
	// att en sida som kommer tillbaka efter bytet får veta det.
	Stangda map[string]time.Time `json:"stangda,omitempty"`
}

func (v *vaktare) statePath() string {
	return filepath.Join(v.cfg.SocketDir, stateFile)
}

// selfPath är programmet som startade tornväktaren, utan att följa länkar:
// på servern är det länken till den aktuella versionen.
func selfPath() (string, error) {
	if filepath.IsAbs(os.Args[0]) {
		return os.Args[0], nil
	}
	if p, err := exec.LookPath(os.Args[0]); err == nil {
		return filepath.Abs(p)
	}
	return os.Executable()
}

// reload byter tornväktaren mot programmet på samma plats. Går det bra
// kommer funktionen aldrig tillbaka.
func (v *vaktare) reload() error {
	self, err := selfPath()
	if err != nil {
		return err
	}
	n, err := v.writeState()
	if err != nil {
		v.cancelReload()
		return err
	}
	// Samma mapp för uttagen efter bytet, också när den var tillfällig.
	os.Setenv("ORMTORNET_VAKTARE_UTTAG", v.cfg.SocketDir)
	log.Printf("Tornväktaren %s byts mot %s med %d torn.", version, self, n)
	err = syscall.Exec(self, os.Args, os.Environ())
	v.cancelReload()
	return err
}

// writeState stoppar nya torn, väntar på dem som startar och skriver ner
// tornen.
func (v *vaktare) writeState() (int, error) {
	v.mu.Lock()
	if v.closed {
		v.mu.Unlock()
		return 0, errors.New("tornväktaren stänger")
	}
	v.reloading = true
	for end := time.Now().Add(reloadWait); v.starting > 0; {
		if time.Now().After(end) {
			v.mu.Unlock()
			return 0, errors.New("ett torn startar fortfarande")
		}
		v.mu.Unlock()
		time.Sleep(50 * time.Millisecond)
		v.mu.Lock()
	}
	// Torn som håller på att stängas får göra det klart, så att deras
	// sista vandringar hinner sparas. Ett som inte hinner tar den nya
	// tornväktaren över och stänger.
	var stopping []*tower
	for _, t := range v.towers {
		if t.stopping {
			stopping = append(stopping, t)
		}
	}
	v.mu.Unlock()
	deadline := time.After(towerStopWait + 2*time.Second)
	for _, t := range stopping {
		select {
		case <-t.done:
		case <-deadline:
		}
	}
	v.waitPolls(reloadWait)
	v.mu.Lock()
	st := vaktareState{Version: 1, Torn: []towerState{}, Stangda: maps.Clone(v.closedAt)}
	for _, t := range v.towers {
		select {
		case <-t.done:
			continue // har redan avslutats
		default:
		}
		st.Torn = append(st.Torn, towerState{
			Kod: t.code, Nyckel: t.playerKey,
			Uttag: t.sock, Pid: t.pid, Version: t.version, Start: t.started, KlivIn: t.walkin, NamnNr: t.nameNo, IP: t.ip,
			Stoppar: t.stopping,
		})
	}
	v.mu.Unlock()
	b, _ := json.Marshal(st)
	tmp := v.statePath() + ".tmp"
	if err := os.WriteFile(tmp, b, 0o600); err != nil {
		return 0, err
	}
	return len(st.Torn), os.Rename(tmp, v.statePath())
}

func (v *vaktare) cancelReload() {
	os.Remove(v.statePath())
	v.mu.Lock()
	v.reloading = false
	v.mu.Unlock()
}

// adopt tar över tornen i vaktare.json och tar bort filen. Ett torn tas
// bara över om det är tornväktarens eget barn och svarar på sitt uttag.
func (v *vaktare) adopt() (int, error) {
	b, err := os.ReadFile(v.statePath())
	if errors.Is(err, os.ErrNotExist) {
		return 0, nil
	}
	os.Remove(v.statePath())
	if err != nil {
		return 0, err
	}
	var st vaktareState
	if err := json.Unmarshal(b, &st); err != nil {
		return 0, err
	}
	if st.Version != 1 {
		return 0, fmt.Errorf("okänt format %d", st.Version)
	}
	var mu sync.Mutex
	var adopted []*tower
	var gone []string // tornen som stängde under bytet
	var wg sync.WaitGroup
	for _, ts := range st.Torn {
		wg.Go(func() {
			t := v.adoptOne(ts)
			if t != nil && !t.stopping {
				// Läget direkt, som när ett torn skapas: annars står tornet
				// utan läge tills nästa fråga, och så länge är salen tom
				// och ett kliv in öppnar ett nytt torn i stället.
				if b, ok := askTower(t, "/moln/lage"); ok {
					t.status = b
				}
			}
			mu.Lock()
			defer mu.Unlock()
			if t != nil {
				adopted = append(adopted, t)
			} else {
				gone = append(gone, ts.Kod)
			}
		})
	}
	wg.Wait()
	v.mu.Lock()
	maps.Copy(v.closedAt, st.Stangda)
	for _, code := range gone {
		v.closedAt[code] = time.Now()
	}
	for _, t := range adopted {
		v.towers[t.code] = t
	}
	v.mu.Unlock()
	for _, t := range adopted {
		go v.watch(t)
		if t.stopping {
			go func() {
				v.pollTower(t, true)
				stopTower(t)
			}()
		}
	}
	return len(adopted), nil
}

func (v *vaktare) adoptOne(ts towerState) *tower {
	if len(ts.Kod) != keyLength || len(ts.Nyckel) != keyLength ||
		ts.Pid <= 1 || filepath.Dir(ts.Uttag) != filepath.Clean(v.cfg.SocketDir) {
		log.Printf("Ett torn i %s gick inte att läsa.", stateFile)
		return nil
	}
	// Bara ett eget barn som lever: WNOHANG svarar 0 för ett sådant, pid
	// för ett som redan har avslutats och ECHILD för någon annans process.
	var ws syscall.WaitStatus
	pid, err := syscall.Wait4(ts.Pid, &ws, syscall.WNOHANG, nil)
	if err != nil || pid != 0 {
		os.Remove(ts.Uttag)
		return nil
	}
	t := &tower{
		code: ts.Kod, playerKey: ts.Nyckel, sock: ts.Uttag, version: ts.Version,
		started: ts.Start, pid: ts.Pid, done: make(chan struct{}), walkin: ts.KlivIn, nameNo: ts.NamnNr, ip: ts.IP,
		stopping:  ts.Stoppar,
		transport: socketTransport(ts.Uttag),
	}
	t.wait = func() error { return waitPid(t.pid) }

	ctx, cancel := context.WithTimeout(context.Background(), adoptCheckWait)
	defer cancel()
	req, _ := http.NewRequestWithContext(ctx, "GET", "http://torn/intro", nil)
	resp, err := (&http.Client{Transport: t.transport}).Do(req)
	if err == nil {
		resp.Body.Close()
	}
	if err != nil || resp.StatusCode != http.StatusOK {
		// Ett eget torn som inte svarar stoppas, så att det inte ligger kvar.
		log.Printf("Ett torn svarade inte efter bytet och stoppas.")
		syscall.Kill(t.pid, syscall.SIGKILL)
		waitPid(t.pid)
		os.Remove(t.sock)
		return nil
	}
	return t
}

// waitPid väntar på ett barn som inte startades av den här processen.
func waitPid(pid int) error {
	for {
		var ws syscall.WaitStatus
		_, err := syscall.Wait4(pid, &ws, 0, nil)
		if errors.Is(err, syscall.EINTR) {
			continue
		}
		switch {
		case err != nil:
			return err
		case ws.Exited() && ws.ExitStatus() == 0:
			return nil
		case ws.Exited():
			return fmt.Errorf("exit status %d", ws.ExitStatus())
		case ws.Signaled():
			return fmt.Errorf("signal: %v", ws.Signal())
		default:
			return fmt.Errorf("status %v", ws)
		}
	}
}
