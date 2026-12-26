package main

// Tornväktaren (-vaktare, docs/server.md): startar tornen i molnläge och
// skickar /ormtornet/<kod>/… vidare till tornets unix-uttag. Tornen har
// ingen spelledare (docs/utan-spelledare.md).
// Den kontrollerar nycklarna, Origin och gränserna, men tittar aldrig i det
// som skickas mellan spelarsidan och tornet.
//
//	GET  /ormtornet/halsa      om servern går att använda, och versionen
//	POST /ormtornet/nytt       skapa ett torn ({"sprak":"sv"})
//	GET  /ormtornet/torn       salen: alla torn just nu (vaktare_salen.go)
//	POST /ormtornet/kliv-in    en plats i ett torn i lobbyn (vaktare_klivin.go)
//	GET  /ormtornet/annaler    tornets annaler (vaktare_annaler.go)
//	GET  /ormtornet/repris/<id> en delad repris (vaktare_repris.go)
//	     /ormtornet/<kod>/…    till tornet, med spelarnyckeln
//
// Felen är korta koder ({"fel":"full"}); sidan har texterna.

import (
	"bufio"
	"context"
	"crypto/rand"
	"crypto/subtle"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"net"
	"net/http"
	"net/http/httputil"
	"net/url"
	"os"
	"os/exec"
	"os/signal"
	pathpkg "path"
	"path/filepath"
	"runtime"
	"slices"
	"strconv"
	"strings"
	"sync"
	"syscall"
	"time"
)

const (
	vaktarePrefix  = "/ormtornet"
	headerKey      = "X-Ormtornet-Nyckel" // spelarnyckeln
	keyAlphabet    = "abcdefghijkmnpqrstuvwxyz23456789"
	keyLength      = 20
	towerMemLimit  = "48MiB"
	towerReadyWait = 15 * time.Second
	towerStopWait  = 20 * time.Second
)

// Felkoderna tornväktaren svarar med.
const (
	errFull     = "full"      // högst så många torn samtidigt
	errTooMany  = "for_manga" // för många försök från samma adress
	errUnknown  = "okant"     // okänd kod eller fel nyckel
	errBadReq   = "trasig"    // felaktig förfrågan
	errOrigin   = "origin"    // från en annan webbplats
	errStart    = "starta"    // tornet startade inte
	errOpening  = "oppnas"    // samma värdnyckel öppnar redan ett torn
	errNotFound = "saknas"    // värdnyckeln har inget torn
	errClosed   = "stangt"    // tornet har stängt (svar 410)
)

// closedMemory är hur länge tornväktaren minns att ett torn har stängt, så
// att en sida som står kvar får veta det i stället för att gissa vidare.
const closedMemory = 24 * time.Hour

// vaktareConfig är tornväktarens inställningar. Nollor ger förvalen i
// newVaktare.
type vaktareConfig struct {
	Origins       []string      // webbplatserna som får använda tornen
	SocketDir     string        // mappen för tornens uttag
	StateDir      string        // mappen för utfallen och repriserna (vaktare_repris.go); tom för att inte spara
	MaxTowers     int           // torn samtidigt
	NewPerIPHour  int           // nya torn per IP-adress och timme
	TowersPerIP   int           // torn samtidigt per IP-adress, också dem adressen öppnade med Kliv in
	WalkinPerMin  int           // kliv in per IP-adress och minut
	ConnsPerIP    int           // WebSocket-förbindelser per IP-adress
	ConnsPerTower int           // WebSocket-förbindelser per torn
	OnClose       func()        // körs sist när tornväktaren stänger (utvecklingsläget städar)
	BadPerIPMin   int           // okända koder och fel nycklar per IP-adress och minut
	ReqPerSec     int           // förfrågningar per IP-adress och sekund, utom WebSocket (takt.go)
	ReqBurst      int           // så många förfrågningar på en gång
	WSPerSec      float64       // nya WebSocket-förbindelser per IP-adress och sekund
	WSBurst       int           // så många nya förbindelser på en gång
	BytesPerSec   int           // byte i svaren per IP-adress och sekund, utom WebSocket (docs/missbruk.md, Trafiken)
	BytesBurst    int           // så många byte på en gång
	Lifetime      time.Duration // hård gräns för ett torns liv
	Tick          time.Duration // hur ofta livslängden kontrolleras
	Poll          time.Duration // hur ofta tornen tillfrågas om läget och utfallet (vaktare_utfall.go)
	TowerArgs     []string      // flaggor till tornen, som -autostopp 10m

	// Command bygger kommandot som startar ett torn; testerna byter ut det.
	Command func(args []string) *exec.Cmd
}

type tower struct {
	code      string
	playerKey string
	ip        string // adressen som öppnade tornet (ipKey), med Starta ett nytt torn eller Kliv in
	sock      string
	version   string
	started   time.Time
	pid       int
	wait      func() error // väntar tills tornet avslutas
	transport *http.Transport
	status    json.RawMessage // tornets läge, senast tornväktaren frågade (vaktare_utfall.go)
	statusAt  time.Time       // när läget hämtades: nedräkningen i det åldras (startsInNow)
	walkin    bool            // öppnat av Kliv in, som fyller det med andra (vaktare_klivin.go)
	nameNo    int             // tornets nummer under dagen, för namnet i salen (vaktare_nummer.go)
	conns     int
	done      chan struct{}
	stopping  bool
}

type vaktare struct {
	cfg vaktareConfig

	mu         sync.Mutex
	towers     map[string]*tower // på kod
	starting   int               // torn som startar, räknas mot MaxTowers
	startIP    map[string]int    // torn som startar, per adress
	startNames map[int]bool      // numren på torn som startar (pickName)
	newByIP    map[string][]time.Time
	walkByIP   map[string][]time.Time // kliv in per IP-adress (vaktare_klivin.go)
	walkOpen   chan struct{}          // kliv in-tornet som startar, eller nil
	count      towerCount             // tornens nummer under dagen (vaktare_nummer.go)
	badByIP    map[string][]time.Time
	connsIP    map[string]int
	reqByIP    map[string]*bucket   // takten för förfrågningar (takt.go)
	wsByIP     map[string]*bucket   // takten för nya WebSocket-förbindelser
	bytesByIP  map[string]*bucket   // byte i svaren
	closedAt   map[string]time.Time // torn som har stängt, på kod
	closed     bool
	reloading  bool // versionen byts; inga nya torn
	stopTick   chan struct{}

	pollNow  chan struct{}         // fråga tornen nu (vaktare_utfall.go)
	polling  int                   // frågor om utfall som pågår (pollTower)
	finished int                   // vandringar som har tagit slut sedan start
	recent   []json.RawMessage     // de senaste vandringarna, nyast sist
	onResult func(json.RawMessage) // tar emot varje vandring (vaktare_repris.go)
	replays  *replayStore          // utfallen och repriserna, eller nil
	annals   *annals               // de bästa vandringarna (vaktare_annaler.go), eller nil
}

func newVaktare(cfg vaktareConfig) (*vaktare, error) {
	def := func(v *int, d int) {
		if *v <= 0 {
			*v = d
		}
	}
	def(&cfg.MaxTowers, 20)
	def(&cfg.NewPerIPHour, 5)
	def(&cfg.TowersPerIP, 2)
	def(&cfg.WalkinPerMin, 10)
	def(&cfg.ConnsPerIP, 20)
	def(&cfg.ConnsPerTower, 30)
	def(&cfg.BadPerIPMin, 20)
	def(&cfg.ReqPerSec, 20)
	def(&cfg.ReqBurst, 60)
	def(&cfg.WSBurst, 10)
	def(&cfg.BytesPerSec, 100_000)
	def(&cfg.BytesBurst, 4<<20)
	if cfg.WSPerSec <= 0 {
		cfg.WSPerSec = 1
	}
	if cfg.Lifetime <= 0 {
		cfg.Lifetime = 24 * time.Hour
	}
	if cfg.Tick <= 0 {
		cfg.Tick = time.Minute
	}
	if cfg.Poll <= 0 {
		cfg.Poll = 5 * time.Second
	}
	if cfg.Command == nil {
		// Tornen startas från filen som länken pekar på just nu, så att de
		// kör vidare på sin version när länken byts (på Linux följer
		// os.Executable länken, på macOS inte alltid).
		exe, err := os.Executable()
		if err == nil {
			exe, err = filepath.EvalSymlinks(exe)
		}
		if err != nil {
			return nil, err
		}
		cfg.Command = func(args []string) *exec.Cmd { return exec.Command(exe, args...) }
	}
	if cfg.SocketDir == "" {
		return nil, errors.New("mappen för uttagen saknas")
	}
	if err := os.MkdirAll(cfg.SocketDir, 0o700); err != nil {
		return nil, err
	}
	if err := os.Chmod(cfg.SocketDir, 0o700); err != nil {
		return nil, err
	}
	v := &vaktare{
		cfg: cfg, towers: map[string]*tower{},
		startIP: map[string]int{}, newByIP: map[string][]time.Time{}, walkByIP: map[string][]time.Time{},
		badByIP: map[string][]time.Time{}, connsIP: map[string]int{}, reqByIP: map[string]*bucket{}, wsByIP: map[string]*bucket{}, bytesByIP: map[string]*bucket{}, closedAt: map[string]time.Time{},
		stopTick: make(chan struct{}), pollNow: make(chan struct{}, 1),
	}
	v.loadTowerCount()
	if cfg.StateDir != "" {
		if err := v.useReplayStore(cfg.StateDir); err != nil {
			return nil, err
		}
	}
	go v.tick()
	go v.poll()
	return v, nil
}

// ServeHTTP tar emot allt under /ormtornet.
func (v *vaktare) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	rest, ok := strings.CutPrefix(r.URL.Path, vaktarePrefix+"/")
	if !ok {
		http.NotFound(w, r)
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	// Huvudet för sidan sätts före takten, så att sidan får läsa också ett
	// 429 därifrån och inte tror att servern är borta.
	origin := r.Header.Get("Origin")
	allowed := slices.Contains(v.cfg.Origins, origin)
	if allowed {
		h := w.Header()
		h.Set("Access-Control-Allow-Origin", origin)
		h.Set("Vary", "Origin")
	}
	// Förhandsfrågan svarar före takten: ett 429 på den kan webbläsaren
	// inte läsa, och frågan efter den räknas ändå.
	if r.Method == http.MethodOptions {
		if !allowed {
			vError(w, http.StatusForbidden, errOrigin)
			return
		}
		h := w.Header()
		h.Set("Access-Control-Allow-Methods", "GET, POST")
		h.Set("Access-Control-Allow-Headers", "Content-Type, X-Ormtornet, "+headerKey)
		h.Set("Access-Control-Max-Age", "600")
		w.WriteHeader(http.StatusNoContent)
		return
	}
	// Takten per adress (takt.go, docs/missbruk.md). En WebSocket räknas
	// när den öppnas, eftersom varje ny vandrare i ett torn får alla andra
	// där att få ett meddelande; sedan begränsar tornet det som skickas på
	// den. Allt annat räknas i förfrågningar och i byte i svaren, så att
	// ingen kan dra mycket trafik från servern.
	ip := clientIP(r)
	if isTowerSocket(r, rest) {
		if !v.allow(v.wsByIP, ip, v.cfg.WSPerSec, float64(v.cfg.WSBurst)) {
			vError(w, http.StatusTooManyRequests, errTooMany)
			return
		}
	} else {
		if !v.allow(v.reqByIP, ip, float64(v.cfg.ReqPerSec), float64(v.cfg.ReqBurst)) || !v.bytesLeft(ip) {
			vError(w, http.StatusTooManyRequests, errTooMany)
			return
		}
		cw := &countWriter{ResponseWriter: w}
		defer func() { v.spendBytes(ip, cw.n) }()
		w = cw
	}
	if rest == "halsa" && r.Method == http.MethodGet {
		v.health(w, r.URL.Query().Has("detaljer") && fromThisMachine(r))
		return
	}
	// Allt annat bara från sidan: webbläsare skickar alltid Origin till en
	// annan webbplats.
	if !allowed {
		vError(w, http.StatusForbidden, errOrigin)
		return
	}
	switch {
	case rest == "nytt" && r.Method == http.MethodPost:
		v.create(w, r)
	case rest == "torn" && r.Method == http.MethodGet:
		v.hall(w, r)
	case rest == "kliv-in" && r.Method == http.MethodPost:
		v.walkIn(w, r)
	case rest == "annaler" && r.Method == http.MethodGet:
		v.annalsReply(w, r)
	case strings.HasPrefix(rest, "repris/") && r.Method == http.MethodGet:
		v.replay(w, r, strings.TrimPrefix(rest, "repris/"))
	default:
		code, path, _ := strings.Cut(rest, "/")
		v.forward(w, r, code, "/"+path)
	}
}

// isTowerSocket säger om r öppnar en WebSocket till ett torn: GET med
// Upgrade till <kod>/ws. Bara den räknas i WebSocket-takten; allt annat
// räknas i förfrågningar och byte, också med ett Upgrade-huvud.
func isTowerSocket(r *http.Request, rest string) bool {
	code, path, _ := strings.Cut(rest, "/")
	return r.Method == http.MethodGet && headerHas(r.Header, "Upgrade", "websocket") &&
		code != "" && path == "ws"
}

func vError(w http.ResponseWriter, status int, code string) {
	writeJSON(w, status, map[string]string{"fel": code})
}

func (v *vaktare) health(w http.ResponseWriter, details bool) {
	v.mu.Lock()
	n := len(v.towers)
	free := max(0, v.cfg.MaxTowers-n-v.starting)
	versions := []string{}
	for _, t := range v.towers {
		if !slices.Contains(versions, t.version) {
			versions = append(versions, t.version)
		}
	}
	v.mu.Unlock()
	slices.Sort(versions)
	// versioner är de versioner som tornen kör, så att utläggningen vet
	// vilka den inte får ta bort.
	reply := map[string]any{
		"ok": true, "torn": n, "plats": free, "version": version, "protokoll": protocol, "versioner": versions,
		"vandringar": v.finishedCount(), // vandringar som har tagit slut sedan start (vaktare_utfall.go)
	}
	if v.replays != nil {
		reply["repriser"] = v.replays.count()
	}
	// Detaljerna (minne och processortid) bara till den här datorn, för
	// verktyg/molnprov.mjs.
	if details {
		reply["detaljer"] = v.details()
	}
	writeJSON(w, http.StatusOK, reply)
}

// clientIP är spelarens adress, som gränserna räknas på (ipKey). Bakom
// Caddy står den sist i X-Forwarded-For, men det huvudet räknas bara när
// förbindelsen kommer från den här datorn.
func clientIP(r *http.Request) string {
	return ipKey(rawClientIP(r))
}

// ipKey är det gränserna per adress räknas på: en IPv4-adress som den är,
// och en IPv6-adress som sitt /64, eftersom den som har en IPv6-adress
// oftast har ett helt /64 att välja ur (docs/missbruk.md).
func ipKey(addr string) string {
	ip := net.ParseIP(addr)
	if ip == nil || ip.To4() != nil {
		return addr
	}
	return ip.Mask(net.CIDRMask(64, 128)).String() + "/64"
}

func rawClientIP(r *http.Request) string {
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		host = r.RemoteAddr
	}
	if ip := net.ParseIP(host); ip != nil && ip.IsLoopback() {
		if xff := r.Header.Values("X-Forwarded-For"); len(xff) > 0 {
			parts := strings.Split(xff[len(xff)-1], ",")
			if last := strings.TrimSpace(parts[len(parts)-1]); last != "" {
				return last
			}
		}
	}
	return host
}

// recent ger tiderna i list som ligger inom window, och om de är färre än
// limit.
func recent(list []time.Time, window time.Duration, limit int) ([]time.Time, bool) {
	cut := time.Now().Add(-window)
	list = slices.DeleteFunc(list, func(t time.Time) bool { return t.Before(cut) })
	return list, len(list) < limit
}

// allow tar en pollett ur adressens hink i m.
func (v *vaktare) allow(m map[string]*bucket, ip string, rate, burst float64) bool {
	v.mu.Lock()
	defer v.mu.Unlock()
	b := m[ip]
	if b == nil {
		b = &bucket{}
		m[ip] = b
	}
	return b.take(time.Now(), rate, burst)
}

// bytesLeft är sant när adressen har byte kvar i sin budget.
func (v *vaktare) bytesLeft(ip string) bool {
	v.mu.Lock()
	defer v.mu.Unlock()
	b := v.bytesByIP[ip]
	if b == nil {
		b = &bucket{}
		v.bytesByIP[ip] = b
	}
	return b.left(time.Now(), float64(v.cfg.BytesPerSec), float64(v.cfg.BytesBurst))
}

// spendBytes drar ett svar från adressens budget.
func (v *vaktare) spendBytes(ip string, n int64) {
	v.mu.Lock()
	defer v.mu.Unlock()
	if b := v.bytesByIP[ip]; b != nil {
		b.spend(time.Now(), float64(v.cfg.BytesPerSec), float64(v.cfg.BytesBurst), float64(n))
	}
}

// countWriter räknar byte i ett svar.
type countWriter struct {
	http.ResponseWriter
	n int64
}

func (c *countWriter) Write(b []byte) (int, error) {
	n, err := c.ResponseWriter.Write(b)
	c.n += int64(n)
	return n, err
}

// Unwrap låter http.ResponseController (Flush i ReverseProxy) nå det
// riktiga svaret.
func (c *countWriter) Unwrap() http.ResponseWriter { return c.ResponseWriter }

// tooManyBad är sant när adressen har gissat fel för ofta den senaste minuten.
func (v *vaktare) tooManyBad(ip string) bool {
	v.mu.Lock()
	defer v.mu.Unlock()
	list, ok := recent(v.badByIP[ip], time.Minute, v.cfg.BadPerIPMin)
	v.badByIP[ip] = list
	return !ok
}

func (v *vaktare) countBad(ip string) {
	v.mu.Lock()
	defer v.mu.Unlock()
	v.badByIP[ip] = append(v.badByIP[ip], time.Now())
}

// validKey är sant för 20–64 tecken bokstäver, siffror, - och _.
func validKey(k string) bool {
	if len(k) < 20 || len(k) > 64 {
		return false
	}
	for _, c := range k {
		if !(c >= 'a' && c <= 'z' || c >= 'A' && c <= 'Z' || c >= '0' && c <= '9' || c == '-' || c == '_') {
			return false
		}
	}
	return true
}

func randomKey() string {
	b := make([]byte, keyLength)
	rand.Read(b)
	for i := range b {
		b[i] = keyAlphabet[int(b[i])%len(keyAlphabet)]
	}
	return string(b)
}

func (v *vaktare) towerReply(t *tower) map[string]any {
	return map[string]any{"kod": t.code, "nyckel": t.playerKey, "version": t.version}
}

// create skapar ett torn och ger det. Den som skapar det går själv in
// som vandrare (docs/utan-spelledare.md).
func (v *vaktare) create(w http.ResponseWriter, r *http.Request) {
	ip := clientIP(r)
	var body struct {
		Lang string `json:"sprak"`
	}
	raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxSettingsJSON))
	if err != nil || (len(strings.TrimSpace(string(raw))) > 0 && json.Unmarshal(raw, &body) != nil) {
		vError(w, http.StatusBadRequest, errBadReq)
		return
	}
	lang := langOrDefault(body.Lang)

	v.mu.Lock()
	list, ok := recent(v.newByIP[ip], time.Hour, v.cfg.NewPerIPHour)
	v.newByIP[ip] = list
	if !ok || v.towersOf(ip) >= v.cfg.TowersPerIP {
		v.mu.Unlock()
		vError(w, http.StatusTooManyRequests, errTooMany)
		return
	}
	if v.closed || v.reloading || len(v.towers)+v.starting >= v.cfg.MaxTowers {
		v.mu.Unlock()
		vError(w, http.StatusServiceUnavailable, errFull)
		return
	}
	v.starting++
	v.startIP[ip]++
	nameNo := v.pickName()
	v.newByIP[ip] = append(v.newByIP[ip], time.Now())
	code := randomKey()
	for v.towers[code] != nil {
		code = randomKey()
	}
	v.mu.Unlock()

	settings, _ := json.Marshal(walkinSettings(lang))
	t, err := v.start(code, settings, false, nameNo)
	if err == nil {
		t.ip = ip
		// Läget direkt, så att tornet står i salen.
		t.status, _ = askTower(t, "/moln/lage")
	}

	v.mu.Lock()
	v.starting--
	v.nameStarted(nameNo)
	if v.startIP[ip]--; v.startIP[ip] <= 0 {
		delete(v.startIP, ip)
	}
	if err == nil {
		v.towers[t.code] = t
		log.Printf("Ett torn öppnades (%d av %d).", len(v.towers), v.cfg.MaxTowers)
	}
	v.mu.Unlock()
	if err != nil {
		log.Printf("Ett torn startade inte: %v", err)
		vError(w, http.StatusServiceUnavailable, errStart)
		return
	}
	go v.watch(t)
	v.poke()
	writeJSON(w, http.StatusOK, v.towerReply(t))
}

// towersOf är hur många torn adressen ip har öppna eller håller på att
// öppna, också med Kliv in (vaktare_klivin.go). v.mu är låst.
func (v *vaktare) towersOf(ip string) int {
	n := v.startIP[ip]
	for _, t := range v.towers {
		if t.ip == ip && !t.stopping {
			n++
		}
	}
	return n
}

// start startar tornet och väntar på raden redo.
func (v *vaktare) start(code string, settings []byte, walkin bool, nameNo int) (*tower, error) {
	t := &tower{
		code: code, playerKey: randomKey(), started: time.Now(),
		sock: filepath.Join(v.cfg.SocketDir, code+".sock"), done: make(chan struct{}), walkin: walkin, nameNo: nameNo,
	}
	args := append([]string{"-moln", "-addr", "unix:" + t.sock, "-tornnamn", strconv.Itoa(nameNo)}, v.cfg.TowerArgs...)
	cmd := v.cfg.Command(args)
	env := cmd.Env
	if env == nil {
		env = os.Environ()
	}
	env = slices.DeleteFunc(env, func(e string) bool {
		return strings.HasPrefix(e, "GOMEMLIMIT=")
	})
	cmd.Env = append(env, "GOMEMLIMIT="+towerMemLimit)
	cmd.Stdin = strings.NewReader(string(settings))
	cmd.Stderr = os.Stderr
	out, err := cmd.StdoutPipe()
	if err != nil {
		return nil, err
	}
	if err := cmd.Start(); err != nil {
		return nil, err
	}
	t.pid = cmd.Process.Pid
	t.wait = cmd.Wait
	if runtime.GOOS == "linux" {
		// Tar minnet slut i tjänsten ska ett torn stoppas, inte tornväktaren.
		os.WriteFile(fmt.Sprintf("/proc/%d/oom_score_adj", cmd.Process.Pid), []byte("500"), 0)
	}

	ready := make(chan string, 1)
	go func() {
		sc := bufio.NewScanner(out)
		for sc.Scan() {
			line := sc.Text()
			if strings.HasPrefix(line, "{") {
				var m struct {
					T       string `json:"t"`
					Version string `json:"version"`
				}
				if json.Unmarshal([]byte(line), &m) == nil && m.T == "redo" {
					select {
					case ready <- m.Version:
					default:
					}
				}
			}
		}
		io.Copy(io.Discard, out)
	}()
	select {
	case ver := <-ready:
		t.version = ver
	case <-time.After(towerReadyWait):
		cmd.Process.Kill()
		cmd.Wait()
		os.Remove(t.sock)
		return nil, errors.New("tornet blev aldrig redo")
	}
	t.transport = socketTransport(t.sock)
	return t, nil
}

// socketTransport når tornet genom dess uttag.
func socketTransport(sock string) *http.Transport {
	return &http.Transport{
		DialContext: func(ctx context.Context, _, _ string) (net.Conn, error) {
			return (&net.Dialer{}).DialContext(ctx, "unix", sock)
		},
		MaxIdleConnsPerHost: 4,
		IdleConnTimeout:     30 * time.Second,
	}
}

// watch väntar tills tornet avslutas och tar bort det.
func (v *vaktare) watch(t *tower) {
	err := t.wait()
	v.mu.Lock()
	delete(v.towers, t.code)
	v.closedAt[t.code] = time.Now()
	n := len(v.towers)
	v.mu.Unlock()
	t.transport.CloseIdleConnections()
	os.Remove(t.sock)
	close(t.done)
	if err != nil {
		log.Printf("Ett torn avslutades (%v). %d torn kvar.", err, n)
	} else {
		log.Printf("Ett torn stängde. %d torn kvar.", n)
	}
}

// forward skickar förfrågan till tornet med koden, om spelarnyckeln
// stämmer. Nyckeln går aldrig vidare.
func (v *vaktare) forward(w http.ResponseWriter, r *http.Request, code, path string) {
	ip := clientIP(r)
	if v.tooManyBad(ip) {
		vError(w, http.StatusTooManyRequests, errTooMany)
		return
	}
	q := r.URL.Query()
	key := r.Header.Get(headerKey)
	if key == "" {
		key = q.Get("nyckel")
	}
	v.mu.Lock()
	t := v.towers[code]
	if t != nil && (t.stopping || subtle.ConstantTimeCompare([]byte(key), []byte(t.playerKey)) != 1) {
		t = nil
	}
	_, wasClosed := v.closedAt[code]
	v.mu.Unlock()
	if t == nil && wasClosed {
		// Ett torn som har stängt räknas inte som en gissning: sidan som
		// står kvar får veta det och slutar försöka.
		vError(w, http.StatusGone, errClosed)
		return
	}
	if t == nil {
		v.countBad(ip)
		vError(w, http.StatusNotFound, errUnknown)
		return
	}
	// Vägarna under /moln/ är tornväktarens egna frågor till tornet
	// (vaktare_utfall.go) och går aldrig att nå utifrån.
	if clean := pathpkg.Clean(path); clean == "/moln" || strings.HasPrefix(clean, "/moln/") {
		http.NotFound(w, r)
		return
	}

	ws := headerHas(r.Header, "Upgrade", "websocket")
	if ws && (r.Method != http.MethodGet || path != "/ws") {
		// Bara det som isTowerSocket räknar i WebSocket-takten får öppna en,
		// annars gick takten att kringgå med en POST.
		vError(w, http.StatusBadRequest, errBadReq)
		return
	}
	if ws {
		v.mu.Lock()
		if v.connsIP[ip] >= v.cfg.ConnsPerIP || t.conns >= v.cfg.ConnsPerTower {
			v.mu.Unlock()
			vError(w, http.StatusTooManyRequests, errTooMany)
			return
		}
		v.connsIP[ip]++
		t.conns++
		v.mu.Unlock()
		v.poke() // någon kom in: läget har ändrats
		defer func() {
			v.mu.Lock()
			if v.connsIP[ip]--; v.connsIP[ip] <= 0 {
				delete(v.connsIP, ip)
			}
			t.conns--
			v.mu.Unlock()
			v.poke()
		}()
	}

	q.Del("nyckel")
	proxy := &httputil.ReverseProxy{
		Transport: t.transport,
		Rewrite: func(pr *httputil.ProxyRequest) {
			pr.Out.URL = &url.URL{Scheme: "http", Host: "torn", Path: path, RawQuery: q.Encode()}
			pr.Out.Host = "torn"
			for _, h := range []string{headerKey, vaktareHeader, "Cookie"} {
				pr.Out.Header.Del(h)
			}
		},
		ErrorHandler: func(w http.ResponseWriter, r *http.Request, err error) {
			vError(w, http.StatusBadGateway, errUnknown)
		},
	}
	// Tornen läser inga kroppar (de har bara frågor med GET), så en stor
	// kropp skickas inte vidare till dem.
	if !ws && r.Body != nil {
		r.Body = http.MaxBytesReader(w, r.Body, maxTowerBody)
	}
	proxy.ServeHTTP(w, r)
}

// maxTowerBody är den största kropp som går vidare till ett torn.
const maxTowerBody = 4 << 10

// tick stänger torn som har levt längre än den hårda gränsen.
func (v *vaktare) tick() {
	tk := time.NewTicker(v.cfg.Tick)
	defer tk.Stop()
	for {
		select {
		case <-v.stopTick:
			return
		case <-tk.C:
		}
		var old []*tower
		v.mu.Lock()
		for code, at := range v.closedAt {
			if time.Since(at) > closedMemory {
				delete(v.closedAt, code)
			}
		}
		v.pruneIPs()
		for _, t := range v.towers {
			// Under ett versionsbyte stängs inga torn: den nya
			// tornväktaren tar över dem och stänger dem i stället.
			if !t.stopping && !v.reloading && time.Since(t.started) > v.cfg.Lifetime {
				t.stopping = true
				old = append(old, t)
			}
		}
		v.mu.Unlock()
		for _, t := range old {
			log.Printf("Ett torn har levt i %s och stängs.", short(v.cfg.Lifetime))
			go func() {
				v.pollTower(t, true)
				stopTower(t)
			}()
		}
	}
}

// pruneIPs tar bort gamla tider ur listorna per adress, och adresser som
// inte har några kvar, så att listorna inte växer med varje ny adress
// (docs/missbruk.md). v.mu är låst.
func (v *vaktare) pruneIPs() {
	for _, l := range []struct {
		m      map[string][]time.Time
		window time.Duration
	}{{v.newByIP, time.Hour}, {v.walkByIP, time.Minute}, {v.badByIP, time.Minute}} {
		for ip, list := range l.m {
			if list, _ = recent(list, l.window, 1); len(list) == 0 {
				delete(l.m, ip)
			} else {
				l.m[ip] = list
			}
		}
	}
	now := time.Now()
	for _, h := range []struct {
		m           map[string]*bucket
		rate, burst float64
	}{
		{v.reqByIP, float64(v.cfg.ReqPerSec), float64(v.cfg.ReqBurst)},
		{v.wsByIP, v.cfg.WSPerSec, float64(v.cfg.WSBurst)},
		{v.bytesByIP, float64(v.cfg.BytesPerSec), float64(v.cfg.BytesBurst)},
	} {
		for ip, b := range h.m {
			if b.full(now, h.rate, h.burst) {
				delete(h.m, ip)
			}
		}
	}
}

// stopTower ber tornet stänga, så att spelarna får beskedet, och tvingar
// det om det inte hinner.
func stopTower(t *tower) {
	syscall.Kill(t.pid, syscall.SIGTERM)
	select {
	case <-t.done:
	case <-time.After(towerStopWait):
		syscall.Kill(t.pid, syscall.SIGKILL)
		<-t.done
	}
}

// Close stänger alla torn och tar inte emot fler.
func (v *vaktare) Close() {
	v.mu.Lock()
	if v.closed {
		v.mu.Unlock()
		return
	}
	v.closed = true
	close(v.stopTick)
	var all []*tower
	for _, t := range v.towers {
		t.stopping = true
		all = append(all, t)
	}
	v.mu.Unlock()
	var wg sync.WaitGroup
	for _, t := range all {
		wg.Go(func() {
			v.pollTower(t, true) // det sista tornet har att berätta
			stopTower(t)
		})
	}
	wg.Wait()
	v.waitPolls(towerStopWait) // en fråga som pågick sparar sina vandringar
}

// runVaktare kör tornväktaren tills den får SIGTERM eller Ctrl+C.
// runVaktare kör tornväktaren på addr. pages visar sidorna på allt utanför
// /ormtornet/, för utvecklingen (dev.go); på servern är den nil.
func runVaktare(addr string, cfg vaktareConfig, pages http.Handler) {
	// Signalerna tas emot från början. Efter ett versionsbyte kan en
	// SIGHUP till komma medan tornen tas över (utläggningen som lägger
	// tillbaka den förra versionen): utan det här dödade den processen, och
	// med den alla torn. Nu väntar den i kön tills tornväktaren lyssnar.
	sigs := make(chan os.Signal, 2)
	signal.Notify(sigs, os.Interrupt, syscall.SIGTERM, syscall.SIGHUP)
	v, err := newVaktare(cfg)
	if err != nil {
		log.Fatalf("tornväktaren: %v", err)
	}
	// Efter ett versionsbyte: tornen som redan körs, innan någon släpps in.
	if n, err := v.adopt(); err != nil {
		log.Printf("Kunde inte ta över tornen: %v", err)
	} else if n > 0 {
		log.Printf("Tornväktaren %s tog över %d torn.", version, n)
	}
	ln, err := listen(addr)
	if err != nil {
		log.Fatalf("kan inte lyssna på %s: %v", addr, err)
	}
	var handler http.Handler = v
	if pages != nil {
		mux := http.NewServeMux()
		// Sidorna och tornen har samma ursprung i utvecklingen, och då
		// skickar webbläsaren inget Origin med en GET. Det som kommer från
		// den egna sidan får det, så att kontrollen är densamma som för
		// sidan på Pages.
		mux.HandleFunc(vaktarePrefix+"/", func(w http.ResponseWriter, r *http.Request) {
			if r.Header.Get("Origin") == "" && r.Header.Get("Sec-Fetch-Site") == "same-origin" {
				r.Header.Set("Origin", "http://"+r.Host)
			}
			v.ServeHTTP(w, r)
		})
		mux.Handle("/", pages)
		handler = mux
	}
	srv := &http.Server{Handler: handler, ReadHeaderTimeout: 10 * time.Second}
	go func() {
		for sig := range sigs {
			if sig == syscall.SIGHUP {
				// systemctl reload: byt version, tornen kör vidare.
				if err := v.reload(); err != nil {
					log.Printf("Versionen byttes inte: %v", err)
				}
				continue
			}
			log.Print("Tornväktaren stänger alla torn ...")
			srv.Close()
			v.Close()
			if v.cfg.OnClose != nil {
				v.cfg.OnClose()
			}
			os.Exit(0)
		}
	}()
	log.Printf("Tornväktaren %s lyssnar på %s%s/ (högst %d torn, uttagen i %s, repriserna i %s).",
		version, addr, vaktarePrefix, v.cfg.MaxTowers, v.cfg.SocketDir, v.cfg.StateDir)
	if err := srv.Serve(ln); err != nil && !errors.Is(err, http.ErrServerClosed) {
		log.Fatal(err)
	}
	select {} // vänta på att Close blir klar
}

// short skriver en tid kort, som 10m eller 12h, utan nollor på slutet.
func short(d time.Duration) string {
	s := d.String()
	for _, z := range []string{"0s", "0m"} {
		if len(s) > 2 && s[len(s)-2:] == z && (s[len(s)-3] < '0' || s[len(s)-3] > '9') {
			s = s[:len(s)-2]
		}
	}
	return s
}
