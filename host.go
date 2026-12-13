package main

// Det spelarsidan frågar tornet om utanför förbindelsen: introt, Vandrarens
// bok och sidans texter. Tornet har ingen spelledare och ingen värdsida
// (docs/utan-spelledare.md).

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
)

// introInfo är det startsidan behöver innan spelaren har anslutit.
type introInfo struct {
	Sprak     string   `json:"sprak"` // texternas språk
	Rykten    []string `json:"rykten"`
	Vanta     int      `json:"vanta"`     // sekunder innan knappen visas
	Ljud      string   `json:"ljud"`      // uppmaningen att klicka för att höra stormen
	LjudTryck string   `json:"ljudTryck"` // samma uppmaning på en pekskärm
	Version   string   `json:"version"`   // tornets version (version.go)
	Protokoll int      `json:"protokoll"` // tornets protokoll (version.go)
}

// Intro väljer rykten till startsidan.
func (g *Game) Intro() introInfo {
	g.mu.Lock()
	defer g.mu.Unlock()
	return introInfo{Sprak: g.base.Lang, Rykten: g.data.Texter["rykten"],
		Vanta: g.data.Intro.Vanta, Ljud: g.data.Text("intro_ljud"), LjudTryck: g.data.Text("intro_ljud_tryck"),
		Version: version, Protokoll: protocol}
}

// Close säger till alla spelare att tornet stänger. Klienterna slutar då
// försöka ansluta på nytt.
func (g *Game) Close() {
	g.mu.Lock()
	defer g.mu.Unlock()
	if g.timer != nil {
		g.timer.Stop()
	}
	g.noticeStay(g.data.Text("stanger"), "syn")
	for _, p := range g.players {
		if p != nil {
			g.send(p.client, map[string]string{"t": "stangt"})
		}
	}
}

func writeJSON(w http.ResponseWriter, code int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(code)
	json.NewEncoder(w).Encode(v)
}

// writeJSONLang skriver v på språket i parametern sprak (förval det
// första), för texter med markörer (tvasprak.go).
func writeJSONLang(w http.ResponseWriter, r *http.Request, code int, v any) {
	b, err := json.Marshal(v)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, nil)
		return
	}
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(code)
	w.Write(renderJSON(b, langOrDefault(r.URL.Query().Get("sprak"))))
	w.Write([]byte("\n"))
}

// addPageRoutes lägger till introt, boken och sidans texter.
func addPageRoutes(mux *http.ServeMux, game *Game) {
	mux.HandleFunc("GET /intro", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		writeJSONLang(w, r, http.StatusOK, game.Intro())
	})
	// Vandrarens bok (bok.go, web/bok.js).
	mux.HandleFunc("GET /bok", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		writeJSONLang(w, r, http.StatusOK, game.Book())
	})
	// Spelarsidans texter, på språket i parametern sprak. Som skript läses
	// de innan sidans eget skript, så att texterna finns från början; som
	// JSON hämtas de när språket byts.
	pageTexts := func(w http.ResponseWriter, r *http.Request) {
		lang, texts := game.PageTexts()
		body := map[string]any{"sprak": lang, "texter": texts}
		w.Header().Set("Cache-Control", "no-store")
		if strings.HasSuffix(r.URL.Path, ".js") {
			w.Header().Set("Content-Type", "text/javascript; charset=utf-8")
			b, _ := json.Marshal(body)
			fmt.Fprintf(w, "window.UI = %s;\n", renderJSON(b, langOrDefault(r.URL.Query().Get("sprak"))))
			return
		}
		writeJSONLang(w, r, http.StatusOK, body)
	}
	mux.HandleFunc("GET /texter/spelarsidan.js", pageTexts)
	mux.HandleFunc("GET /texter/spelarsidan.json", pageTexts)
}

// PageTexts ger språket och spelarsidans texter.
func (g *Game) PageTexts() (string, map[string]string) {
	g.mu.Lock()
	defer g.mu.Unlock()
	return g.base.Lang, g.base.Spelarsidan
}
