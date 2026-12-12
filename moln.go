//go:build !js

package main

// Tornet i molnet (-moln, docs/server.md). Tornväktaren på servern startar
// ett sådant torn per spelledare och skickar förfrågningarna till det. Här
// står det som skiljer: uttaget tornet lyssnar på, inställningarna från
// stdin och raden som säger att tornet är redo.

import (
	"bytes"
	"encoding/json"
	"errors"
	"io"
	"net"
	"net/http"
	"os"
	"strings"
)

// maxSettingsJSON är det mesta tornet läser på stdin.
const maxSettingsJSON = 4096

// isUnixAddr är sant för en adress som unix:/run/ormtornet/abc.sock.
func isUnixAddr(addr string) bool {
	return strings.HasPrefix(addr, "unix:")
}

// listen lyssnar på en tcp-adress (0.0.0.0:8080) eller ett unix-uttag
// (unix:/sökväg). Uttaget får bara ägaren använda, och ett gammalt uttag på
// samma ställe, från ett torn som inte hann städa, tas bort först.
func listen(addr string) (net.Listener, error) {
	if !isUnixAddr(addr) {
		return net.Listen("tcp", addr)
	}
	path := strings.TrimPrefix(addr, "unix:")
	if path == "" {
		return nil, errors.New("sökvägen till uttaget saknas")
	}
	if fi, err := os.Lstat(path); err == nil {
		if fi.Mode()&os.ModeSocket == 0 {
			return nil, errors.New(path + " finns redan och är inget uttag")
		}
		os.Remove(path)
	}
	ln, err := net.Listen("unix", path)
	if err != nil {
		return nil, err
	}
	if err := os.Chmod(path, 0o600); err != nil {
		ln.Close()
		return nil, err
	}
	return ln, nil
}

// readSettings läser spelledarens inställningar som JSON, som tornväktaren
// skickar på stdin. Inget alls ger standard; fel eller för mycket ger
// standard och ett fel.
func readSettings(r io.Reader) (Settings, error) {
	b, err := io.ReadAll(io.LimitReader(r, maxSettingsJSON+1))
	if err != nil {
		return defaultSettings, err
	}
	if len(b) > maxSettingsJSON {
		return defaultSettings, errors.New("inställningarna är för långa")
	}
	if len(bytes.TrimSpace(b)) == 0 {
		return defaultSettings, nil
	}
	s := defaultSettings
	if err := json.Unmarshal(b, &s); err != nil {
		return defaultSettings, err
	}
	return s.normalize(), nil
}

// vaktareHeader sätts av tornväktaren på dess egna frågor till tornet
// (/moln/). Tornväktaren tar bort huvudet från det som kommer utifrån och
// skickar aldrig /moln/ vidare (vaktare.go).
const vaktareHeader = "X-Ormtornet-Vaktare"

// addCloudRoutes lägger till tornväktarens vägar: läget och vandringarna
// som har tagit slut (utfall.go, docs/niva4.md).
func addCloudRoutes(mux *http.ServeMux, game *Game) {
	only := func(h func() any) http.HandlerFunc {
		return func(w http.ResponseWriter, r *http.Request) {
			if r.Header.Get(vaktareHeader) != "1" {
				http.NotFound(w, r)
				return
			}
			writeJSON(w, http.StatusOK, h())
		}
	}
	mux.HandleFunc("GET /moln/lage", only(func() any { return game.Status() }))
	mux.HandleFunc("GET /moln/utfall", only(func() any { return game.TakeOutcomes() }))
}

// readyLine är raden tornet skriver på stdout när det lyssnar. Tornväktaren
// läser raderna som börjar med { som meddelanden och struntar i resten.
func readyLine() string {
	b, _ := json.Marshal(map[string]any{"t": "redo", "version": version, "protokoll": protocol})
	return string(b)
}
