package main

// Värdsidan: adressen spelarna ska öppna, vilka som har anslutit och
// vilka inställningar tornet har. Sidan och dess data visas bara på datorn
// som kör servern.

import (
	"encoding/json"
	"fmt"
	"io/fs"
	"net"
	"net/http"
	"strconv"
	"strings"
	"time"
)

type hostAddrs struct {
	Name string   `json:"name"` // t.ex. http://Din-Mac.local:8080
	IPs  []string `json:"ips"`  // reservadresser med IP-nummer
}

type hostPlayer struct {
	Name    string `json:"name"`
	Slot    int    `json:"slot"`
	Bot     bool   `json:"bot"`
	Online  bool   `json:"online"`
	Ready   bool   `json:"ready"`
	Status  string `json:"status"`
	AI      bool   `json:"ai"`          // en AI-spelare styr medan människan är borta
	CanAI   bool   `json:"canTakeOver"` // spelledaren kan låta AI:n ta över
	Chosen  bool   `json:"chosen"`      // har valt klass under klassvalet
	Vard    bool   `json:"vard"`        // spelledarens egen vandrare
	CanKick bool   `json:"canKick"`     // spelledaren kan kasta ut vandraren (utkastning.go)
}

type hostView struct {
	Addrs      hostAddrs    `json:"addrs"`
	Phase      string       `json:"phase"`
	Round      int          `json:"round"`
	Sun        int          `json:"sun"`
	SunMax     int          `json:"sunMax"`
	TurnSecs   int          `json:"turnSecs"` // turtiden under vandringen, annars den som skulle gälla nu
	MinPlayers int          `json:"minPlayers"`
	MaxPlayers int          `json:"maxPlayers"`
	Players    []hostPlayer `json:"players"`
	Settings   Settings     `json:"settings"`
	Bots       int          `json:"bots"`             // datorspelare som är med just nu
	Size       int          `json:"size"`             // tornets storlek i rum
	Seed       uint64       `json:"seed,omitempty"`   // vandringens frö, under och efter vandringen
	NextSeed   uint64       `json:"nextSeed"`         // fröet nästa vandring får
	Paused     bool         `json:"paused,omitempty"` // rundan är pausad

	Svarigheter []difficultyView `json:"svarigheter"` // förvalen att välja bland
	Sprak       string           `json:"sprak"`       // texternas språk; byts det hämtar sidan nya texter
}

// HostView sammanfattar spelet för spelledaren. Den visar inte skatter,
// positioner eller drag, så spelledaren som också spelar får inget övertag.
// visible är sant när sidan syns på skärmen; en gömd flik håller inte
// tornet öppet.
func (g *Game) HostView(visible bool) hostView {
	g.mu.Lock()
	defer g.mu.Unlock()
	if visible {
		g.seen()
	}
	v := hostView{
		Phase: g.phase, Round: g.round, Sun: g.sun, SunMax: g.sunMax,
		TurnSecs: int(g.turnTime() / time.Second), MinPlayers: g.cfg.MinPlayers,
		MaxPlayers: maxPlayers, Players: []hostPlayer{},
		Settings: settingsFrom(g.cfg), Bots: g.botCount(), Size: g.size,
		Svarigheter: g.base.difficulties(), Sprak: g.base.Lang,
		Paused: g.paused, NextSeed: g.nextSeed,
	}
	if g.phase == phasePlay || g.phase == phaseEnd {
		v.Seed = g.seed
	}
	if g.phase == phasePlay {
		v.TurnSecs = int(g.turn / time.Second)
	}
	for _, p := range g.players {
		if p == nil {
			continue
		}
		v.Players = append(v.Players, hostPlayer{
			Name: p.Name, Slot: p.Slot, Bot: p.bot != nil, Online: p.present(),
			Ready: p.Ready || p.bot != nil, Status: p.Status,
			AI: p.takenOver, CanAI: g.canTakeOver(p), Chosen: p.classID != "", Vard: p.vard,
			CanKick: g.canKick(p),
		})
	}
	return v
}

// introInfo är det startsidan behöver innan spelaren har anslutit.
type introInfo struct {
	Sprak     string   `json:"sprak"` // texternas språk
	Rykten    []string `json:"rykten"`
	Vard      bool     `json:"vard"`      // sidan visas på datorn som kör tornet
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

// isHost avgör om en förfrågan kommer från spelledaren. Det är isLocal i
// programmet och i webbläsaren, och cloudHost när tornet körs i molnet
// (-moln, docs/server.md).
var isHost = isLocal

// cloudHeader sätts av tornväktaren när värdnyckeln stämmer. Tornet i
// molnet lyssnar på ett unix-uttag som bara tornväktaren når, och
// tornväktaren tar bort huvudet från det som kommer utifrån; därför går det
// att lita på.
const cloudHeader = "X-Ormtornet-Vard"

// cloudHost är isHost för tornet i molnet: spelledaren känns igen på
// huvudet från tornväktaren, inte på adressen, eftersom allt kommer från
// samma dator bakom tornväktaren.
func cloudHost(r *http.Request) bool {
	return r.Header.Get(cloudHeader) == "1"
}

// addrHeader sätts av tornväktaren till en hash av spelarens adress, så att
// tornet kan känna igen den som spelledaren har kastat ut (utkastning.go)
// utan att se adressen. Det går att lita på av samma skäl som cloudHeader.
const addrHeader = "X-Ormtornet-Adress"

// addrOf säger vem som ansluter, för utkastningen: adressen på den egna
// datorn, och tornväktarens hash i molnet (cloudAddr).
var addrOf = func(r *http.Request) string {
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return ""
	}
	return host
}

func cloudAddr(r *http.Request) string {
	return r.Header.Get(addrHeader)
}

// isLocal är sant när förfrågan kommer från den här datorn, oavsett om den
// gick via localhost, datorns namn eller dess IP-adress.
func isLocal(r *http.Request) bool {
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return false
	}
	ip := net.ParseIP(host)
	if ip == nil {
		return false
	}
	if ip.IsLoopback() {
		return true
	}
	addrs, err := net.InterfaceAddrs()
	if err != nil {
		return false
	}
	for _, a := range addrs {
		if n, ok := a.(*net.IPNet); ok && n.IP.Equal(ip) {
			return true
		}
	}
	return false
}

func localOnly(h http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if !isHost(r) {
			http.Error(w, "Den här sidan visas bara på datorn som kör tornet.", http.StatusForbidden)
			return
		}
		w.Header().Set("Cache-Control", "no-store")
		h(w, r)
	}
}

// Close säger till alla spelare att tornet stänger. Klienterna slutar då
// försöka ansluta på nytt.
func (g *Game) Close() {
	g.mu.Lock()
	defer g.mu.Unlock()
	if g.timer != nil {
		g.timer.Stop()
	}
	g.logAll(g.data.Text("stanger"), "syn")
	for _, p := range g.players {
		if p != nil {
			g.send(p.client, map[string]string{"t": "stangt"})
		}
	}
}

// hostHooks är det värdsidan behöver från resten av programmet.
type hostHooks struct {
	Close func()                           // stänger tornet
	Save  func(Settings) error             // sparar inställningarna till nästa gång
	Load  func(lang string) (*Data, error) // läser och kontrollerar datafilerna på språket lang
}

// hostAction kräver förutom att förfrågan kommer från den här datorn ett
// eget huvud, så att en annan webbsida i samma webbläsare inte kan göra
// något här (den skulle stoppas av CORS).
func hostAction(h http.HandlerFunc) http.HandlerFunc {
	return localOnly(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("X-Ormtornet") != "spelledare" {
			http.Error(w, "fel förfrågan", http.StatusBadRequest)
			return
		}
		h(w, r)
	})
}

func writeJSON(w http.ResponseWriter, code int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(code)
	json.NewEncoder(w).Encode(v)
}

// addHostRoutes lägger till värdsidan och det den kan göra.
func addHostRoutes(mux *http.ServeMux, web fs.FS, game *Game, addrs hostAddrs, hooks hostHooks) {
	mux.HandleFunc("POST /spelledare/stang", hostAction(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusNoContent)
		go hooks.Close()
	}))
	mux.HandleFunc("POST /spelledare/starta", hostAction(func(w http.ResponseWriter, r *http.Request) {
		if !game.ForceStart() {
			writeJSON(w, http.StatusConflict, map[string]string{"fel": game.HostText("server_kan_inte_starta")})
			return
		}
		w.WriteHeader(http.StatusNoContent)
	}))
	mux.HandleFunc("POST /spelledare/ta-over", hostAction(func(w http.ResponseWriter, r *http.Request) {
		var req struct {
			Slot int `json:"slot"`
		}
		if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 256)).Decode(&req); err != nil || !game.TakeOverSlot(req.Slot) {
			writeJSON(w, http.StatusConflict, map[string]string{"fel": game.HostText("server_ta_over")})
			return
		}
		w.WriteHeader(http.StatusNoContent)
	}))
	mux.HandleFunc("POST /spelledare/kasta-ut", hostAction(func(w http.ResponseWriter, r *http.Request) {
		var req struct {
			Slot int `json:"slot"`
		}
		if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 256)).Decode(&req); err != nil || !game.Kick(req.Slot) {
			writeJSON(w, http.StatusConflict, map[string]string{"fel": game.HostText("server_kasta_ut")})
			return
		}
		w.WriteHeader(http.StatusNoContent)
	}))
	mux.HandleFunc("POST /spelledare/las-om", hostAction(func(w http.ResponseWriter, r *http.Request) {
		if hooks.Load == nil {
			writeJSON(w, http.StatusNotImplemented, map[string]string{"fel": game.HostText("server_las_om_ej")})
			return
		}
		d, err := hooks.Load(game.Settings().Sprak)
		if err != nil {
			writeJSON(w, http.StatusUnprocessableEntity, map[string]string{"fel": game.HostText("server_las_om_fel", "fel", err.Error())})
			return
		}
		text := "server_las_om_nu"
		if !game.ReloadData(d) {
			text = "server_las_om_sen"
		}
		writeJSON(w, http.StatusOK, map[string]string{"text": game.HostText(text)})
	}))
	// Fröet för nästa vandring: ett tal, eller slumpa ett nytt.
	mux.HandleFunc("POST /spelledare/fro", hostAction(func(w http.ResponseWriter, r *http.Request) {
		var req struct {
			Fro    uint64 `json:"fro"`
			Slumpa bool   `json:"slumpa"`
		}
		err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 256)).Decode(&req)
		if err == nil && req.Slumpa {
			req.Fro = 0
		} else if err == nil && req.Fro == 0 {
			err = errBadSeed
		}
		if err != nil || !game.SetNextSeed(req.Fro) {
			writeJSON(w, http.StatusBadRequest, map[string]string{"fel": game.HostText("server_fro_fel", "max", strconv.Itoa(maxSeed))})
			return
		}
		w.WriteHeader(http.StatusNoContent)
	}))
	mux.HandleFunc("POST /spelledare/installningar", hostAction(func(w http.ResponseWriter, r *http.Request) {
		var s Settings
		if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 4096)).Decode(&s); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"fel": game.HostText("server_installningar_las")})
			return
		}
		lang := game.Settings().Sprak
		got, err := game.ApplySettings(s)
		if err != nil {
			writeJSON(w, http.StatusConflict, map[string]any{"fel": game.HostText("server_installningar_slut"), "settings": got})
			return
		}
		// Ett nytt språk betyder nya texter. De gäller som när innehållet
		// läses om: genast i lobbyn, annars från nästa torn.
		if got.Sprak != lang && hooks.Load != nil {
			d, err := hooks.Load(got.Sprak)
			if err != nil {
				writeJSON(w, http.StatusOK, map[string]any{"settings": got, "varning": game.HostText("server_sprak_fel", "fel", err.Error())})
				return
			}
			text := "server_sprak_nu"
			if !game.ReloadData(d) {
				text = "server_sprak_sen"
			}
			if hooks.Save != nil {
				if err := hooks.Save(got); err != nil {
					writeJSON(w, http.StatusOK, map[string]any{"settings": got, "varning": game.HostText("server_sparat_ej", "fel", err.Error())})
					return
				}
			}
			writeJSON(w, http.StatusOK, map[string]any{"settings": got, "text": game.HostText(text)})
			return
		}
		if hooks.Save != nil {
			if err := hooks.Save(got); err != nil {
				writeJSON(w, http.StatusOK, map[string]any{"settings": got, "varning": game.HostText("server_sparat_ej", "fel", err.Error())})
				return
			}
		}
		writeJSON(w, http.StatusOK, map[string]any{"settings": got})
	}))
	mux.HandleFunc("GET /intro", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		info := game.Intro()
		info.Vard = isHost(r)
		if info.Vard && r.URL.Query().Has("synlig") {
			game.Touch() // introt syns på tornets dator
		}
		writeJSON(w, http.StatusOK, info)
	})
	// Vandrarens bok (bok.go, web/bok.js).
	mux.HandleFunc("GET /bok", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		writeJSON(w, http.StatusOK, game.Book())
	})
	// Sidornas texter, på tornets språk. Som skript läses de innan sidans
	// eget skript, så att texterna finns från början; som JSON hämtas de
	// när språket byts.
	pageTexts := func(page string) func(http.ResponseWriter, *http.Request) {
		return func(w http.ResponseWriter, r *http.Request) {
			lang, texts := game.PageTexts(page)
			body := map[string]any{"sprak": lang, "texter": texts}
			w.Header().Set("Cache-Control", "no-store")
			if strings.HasSuffix(r.URL.Path, ".js") {
				w.Header().Set("Content-Type", "text/javascript; charset=utf-8")
				b, _ := json.Marshal(body)
				fmt.Fprintf(w, "window.UI = %s;\n", b)
				return
			}
			writeJSON(w, http.StatusOK, body)
		}
	}
	mux.HandleFunc("GET /texter/spelarsidan.js", pageTexts("spelarsidan"))
	mux.HandleFunc("GET /texter/spelarsidan.json", pageTexts("spelarsidan"))
	mux.HandleFunc("GET /texter/vardsidan.js", localOnly(pageTexts("vardsidan")))
	mux.HandleFunc("GET /texter/vardsidan.json", localOnly(pageTexts("vardsidan")))
	mux.HandleFunc("GET /spelledare", localOnly(func(w http.ResponseWriter, r *http.Request) {
		http.ServeFileFS(w, r, web, "spelledare.html")
	}))
	mux.HandleFunc("GET /spelledare/status", localOnly(func(w http.ResponseWriter, r *http.Request) {
		v := game.HostView(r.URL.Query().Has("synlig"))
		v.Addrs = addrs
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		json.NewEncoder(w).Encode(v)
	}))
}

// PageTexts ger språket och texterna för spelarsidan eller värdsidan.
func (g *Game) PageTexts(page string) (string, map[string]string) {
	g.mu.Lock()
	defer g.mu.Unlock()
	if page == "vardsidan" {
		return g.base.Lang, g.base.Vardsidan
	}
	return g.base.Lang, g.base.Spelarsidan
}

// HostText är en av värdsidans texter på tornets språk (data/vardsidan.json).
func (g *Game) HostText(key string, vars ...string) string {
	g.mu.Lock()
	defer g.mu.Unlock()
	return g.base.HostText(key, vars...)
}
