package main

import (
	"bufio"
	"encoding/json"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"os"
	"os/exec"
	"path/filepath"
	"slices"
	"strings"
	"testing"
	"time"
)

const testOrigin = "http://localhost:8000"

// testVaktare startar en tornväktare vars torn är testprogrammet självt i
// molnläge (TestMain i moln_test.go).
func testVaktare(t *testing.T, cfg vaktareConfig) (*vaktare, *httptest.Server) {
	t.Helper()
	if testing.Short() {
		t.Skip("startar torn")
	}
	cfg.Origins = []string{testOrigin}
	if cfg.ReqPerSec == 0 {
		cfg.ReqPerSec, cfg.ReqBurst = 1000, 1000 // testerna frågar ofta
	}
	if cfg.WSPerSec == 0 {
		cfg.WSPerSec, cfg.WSBurst = 1000, 1000
	}
	if cfg.BytesPerSec == 0 {
		cfg.BytesPerSec, cfg.BytesBurst = 1<<30, 1<<30
	}
	cfg.SocketDir = shortDir(t)
	cfg.TowerArgs = append([]string{"-autostopp", "0", "-autostopp-max", "0"}, cfg.TowerArgs...)
	cfg.Command = func(args []string) *exec.Cmd {
		cmd := exec.Command(os.Args[0], "-test.run=^$")
		cmd.Env = append(os.Environ(), "ORMTORNET_TESTTORN=1", "ORMTORNET_TESTFLAGGOR="+strings.Join(args, " "))
		return cmd
	}
	v, err := newVaktare(cfg)
	if err != nil {
		t.Fatal(err)
	}
	srv := httptest.NewServer(v)
	t.Cleanup(func() {
		srv.Close()
		v.Close()
	})
	return v, srv
}

type vReq struct {
	method, path, body string
	origin             string // tomt ger testOrigin, "-" inget
	key                string
	header             map[string]string
}

func do(t *testing.T, srv *httptest.Server, q vReq) (int, map[string]any) {
	t.Helper()
	if q.method == "" {
		q.method = "GET"
	}
	req, _ := http.NewRequest(q.method, srv.URL+q.path, strings.NewReader(q.body))
	switch q.origin {
	case "":
		req.Header.Set("Origin", testOrigin)
	case "-":
	default:
		req.Header.Set("Origin", q.origin)
	}
	if q.key != "" {
		req.Header.Set(headerKey, q.key)
	}
	for k, val := range q.header {
		req.Header.Set(k, val)
	}
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatalf("%s %s: %v", q.method, q.path, err)
	}
	defer resp.Body.Close()
	var m map[string]any
	b, _ := io.ReadAll(resp.Body)
	json.Unmarshal(b, &m)
	return resp.StatusCode, m
}

func createTower(t *testing.T, srv *httptest.Server, body string) (string, string) {
	t.Helper()
	code, m := do(t, srv, vReq{method: "POST", path: "/ormtornet/nytt", body: body})
	if code != 200 {
		t.Fatalf("nytt torn: %d %v", code, m)
	}
	return m["kod"].(string), m["nyckel"].(string)
}

func waitFor(t *testing.T, what string, cond func() bool) {
	t.Helper()
	for end := time.Now().Add(15 * time.Second); time.Now().Before(end); time.Sleep(50 * time.Millisecond) {
		if cond() {
			return
		}
	}
	t.Fatalf("väntade förgäves på att %s", what)
}

func TestVaktareTower(t *testing.T) {
	v, srv := testVaktare(t, vaktareConfig{})

	code, m := do(t, srv, vReq{path: "/ormtornet/halsa", origin: "-"})
	if code != 200 || m["ok"] != true || m["torn"] != 0.0 || m["plats"] != 20.0 || m["version"] != version {
		t.Fatalf("hälsan: %d %v", code, m)
	}

	// Ett trasigt svar blir inget torn.
	if code, m = do(t, srv, vReq{method: "POST", path: "/ormtornet/nytt", body: "{"}); code != 400 || m["fel"] != errBadReq {
		t.Fatalf("trasig förfrågan: %d %v", code, m)
	}

	code, m = do(t, srv, vReq{method: "POST", path: "/ormtornet/nytt", body: `{"sprak":"sv"}`})
	if code != 200 || m["version"] != version {
		t.Fatalf("nytt torn: %d %v", code, m)
	}
	kod, nyckel := m["kod"].(string), m["nyckel"].(string)
	if len(kod) != keyLength || len(nyckel) != keyLength {
		t.Fatalf("koden och nyckeln: %v", m)
	}
	if _, m = do(t, srv, vReq{path: "/ormtornet/halsa"}); m["torn"] != 1.0 || m["plats"] != 19.0 {
		t.Fatalf("hälsan med ett torn: %v", m)
	}
	// Ett nytt torn till blir ett nytt torn: det finns ingen spelledare som
	// har ett eget (docs/utan-spelledare.md).
	if code, m = do(t, srv, vReq{method: "POST", path: "/ormtornet/nytt"}); code != 200 || m["kod"] == kod {
		t.Fatalf("ett torn till: %d %v", code, m)
	}

	// Till tornet: spelarnyckeln krävs, och ingen är spelledare.
	base := "/ormtornet/" + kod
	if code, m = do(t, srv, vReq{path: base + "/intro"}); code != 404 || m["fel"] != errUnknown {
		t.Fatalf("utan spelarnyckel: %d %v", code, m)
	}
	if code, _ = do(t, srv, vReq{path: "/ormtornet/finnsinte1234567890ab/intro", key: nyckel}); code != 404 {
		t.Fatalf("okänd kod: %d", code)
	}
	if code, m = do(t, srv, vReq{path: base + "/intro", key: nyckel, header: map[string]string{"X-Ormtornet-Vard": "1"}}); code != 200 || m["vard"] == true || m["version"] != version {
		t.Fatalf("spelaren med eget huvud: %d %v", code, m)
	}
	if code, m = do(t, srv, vReq{path: base + "/intro?nyckel=" + nyckel}); code != 200 || m["vard"] == true {
		t.Fatalf("spelarnyckeln i adressen: %d %v", code, m)
	}
	if code, _ = do(t, srv, vReq{path: base + "/spelledare/status", key: nyckel}); code != 403 && code != 404 {
		t.Fatalf("värdsidan: %d", code)
	}
	if code, m = do(t, srv, vReq{path: base + "/intro", key: nyckel, origin: "https://annan.example"}); code != 403 || m["fel"] != errOrigin {
		t.Fatalf("en annan webbplats: %d %v", code, m)
	}
	if code, _ = do(t, srv, vReq{path: base + "/intro", key: nyckel, origin: "-"}); code != 403 {
		t.Fatalf("utan Origin: %d", code)
	}

	// WebSocket genom tornväktaren: versionen kommer först.
	ws := dialWS(t, srv.URL, base+"/ws?nyckel="+nyckel, testOrigin)
	msg, err := ws.ReadMessage()
	if err != nil || !strings.Contains(string(msg), `"t":"version"`) {
		t.Fatalf("första meddelandet: %s %v", msg, err)
	}
	ws.Close()
	if code := wsStatus(t, srv.URL, base+"/ws", testOrigin); code != 404 {
		t.Fatalf("WebSocket utan spelarnyckel: %d", code)
	}
	if code := wsStatus(t, srv.URL, base+"/ws?nyckel="+nyckel, "https://annan.example"); code != 403 {
		t.Fatalf("WebSocket från en annan webbplats: %d", code)
	}

	// Tornen stänger av sig själva; här stängs de direkt.
	v.mu.Lock()
	for _, tw := range v.towers {
		go stopTower(tw)
	}
	v.mu.Unlock()
	waitFor(t, "tornet stänger", func() bool {
		v.mu.Lock()
		defer v.mu.Unlock()
		return len(v.towers) == 0
	})
	// Ett stängt torn svarar 410 och räknas inte som en gissning.
	if code, m = do(t, srv, vReq{path: base + "/intro", key: nyckel}); code != 410 || m["fel"] != errClosed {
		t.Fatalf("efter stäng: %d %v", code, m)
	}
	v.mu.Lock()
	bad := len(v.badByIP["127.0.0.1"])
	v.mu.Unlock()
	if bad != 3 {
		t.Fatalf("gissningar: %d, vill ha 3 (utan spelarnyckel, okänd kod och WebSocket utan nyckel)", bad)
	}
	if entries, _ := os.ReadDir(v.cfg.SocketDir); len(entries) != 0 {
		t.Fatalf("uttag ligger kvar: %v", entries)
	}
}

func TestVaktareCORS(t *testing.T) {
	_, srv := testVaktare(t, vaktareConfig{})
	req, _ := http.NewRequest("OPTIONS", srv.URL+"/ormtornet/nytt", nil)
	req.Header.Set("Origin", testOrigin)
	req.Header.Set("Access-Control-Request-Method", "POST")
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	resp.Body.Close()
	if resp.StatusCode != 204 || resp.Header.Get("Access-Control-Allow-Origin") != testOrigin ||
		!strings.Contains(resp.Header.Get("Access-Control-Allow-Headers"), headerKey) {
		t.Fatalf("förfrågan före: %d %v", resp.StatusCode, resp.Header)
	}
	req.Header.Set("Origin", "https://annan.example")
	resp, _ = http.DefaultClient.Do(req)
	resp.Body.Close()
	if resp.StatusCode != 403 || resp.Header.Get("Access-Control-Allow-Origin") != "" {
		t.Fatalf("en annan webbplats: %d %v", resp.StatusCode, resp.Header)
	}
	if code, _ := do(t, srv, vReq{path: "/annat"}); code != 404 {
		t.Fatalf("utanför /ormtornet: %d", code)
	}
}

func TestVaktareLimits(t *testing.T) {
	v, srv := testVaktare(t, vaktareConfig{MaxTowers: 2, NewPerIPHour: 3, TowersPerIP: 10, BadPerIPMin: 3})
	createTower(t, srv, "")
	createTower(t, srv, "")
	if code, m := do(t, srv, vReq{method: "POST", path: "/ormtornet/nytt"}); code != 503 || m["fel"] != errFull {
		t.Fatalf("fullt: %d %v", code, m)
	}
	if _, m := do(t, srv, vReq{path: "/ormtornet/halsa"}); m["plats"] != 0.0 {
		t.Fatalf("hälsan när det är fullt: %v", m)
	}
	// Ett torn till från samma adress räknas mot timmen när det finns plats.
	v.mu.Lock()
	v.cfg.MaxTowers = 10
	v.mu.Unlock()
	createTower(t, srv, "")
	if code, m := do(t, srv, vReq{method: "POST", path: "/ormtornet/nytt"}); code != 429 || m["fel"] != errTooMany {
		t.Fatalf("för många nya torn: %d %v", code, m)
	}
	// Från en annan adress bakom Caddy går det.
	v.mu.Lock()
	v.newByIP = map[string][]time.Time{"127.0.0.1": v.newByIP["127.0.0.1"]}
	v.mu.Unlock()
	if code, _ := do(t, srv, vReq{method: "POST", path: "/ormtornet/nytt",
		header: map[string]string{"X-Forwarded-For": "203.0.113.7"}}); code != 200 {
		t.Fatalf("en annan adress bakom Caddy: %d", code)
	}

	// Gissningar: efter tre fel svarar tornväktaren 429 även på rätt.
	for range 3 {
		do(t, srv, vReq{path: "/ormtornet/abcdefghijkmnpqrstuv/intro", key: "fel"})
	}
	if code, m := do(t, srv, vReq{path: "/ormtornet/abcdefghijkmnpqrstuv/intro", key: "fel"}); code != 429 || m["fel"] != errTooMany {
		t.Fatalf("för många gissningar: %d %v", code, m)
	}
}

// Högst två torn samtidigt per adress; ett torn som stänger ger plats, och
// en annan adress i samma IPv6-/64 räknas som samma.
func TestVaktareTowersPerIP(t *testing.T) {
	v, srv := testVaktare(t, vaktareConfig{NewPerIPHour: 10})
	from := func(ip string) map[string]string { return map[string]string{"X-Forwarded-For": ip} }
	nytt := func(n int, ip string) (int, map[string]any) {
		return do(t, srv, vReq{method: "POST", path: "/ormtornet/nytt", header: from(ip)})
	}
	var first string
	for n := range 2 {
		code, m := nytt(n, "2001:db8:1:2::1")
		if code != 200 {
			t.Fatalf("torn %d: %d %v", n, code, m)
		}
		if n == 0 {
			first = m["kod"].(string)
		}
	}
	if code, m := nytt(2, "2001:db8:1:2:ffff::9"); code != 429 || m["fel"] != errTooMany {
		t.Fatalf("ett tredje torn från samma /64: %d %v", code, m)
	}
	if code, m := nytt(2, "2001:db8:1:3::1"); code != 200 {
		t.Fatalf("ett annat /64: %d %v", code, m)
	}
	// Ett torn som stänger ger plats.
	v.mu.Lock()
	t0 := v.towers[first]
	v.mu.Unlock()
	stopTower(t0)
	waitFor(t, "tornet är borta", func() bool {
		v.mu.Lock()
		defer v.mu.Unlock()
		return v.towersOf(ipKey("2001:db8:1:2::1")) == 1
	})
	if code, m := nytt(3, "2001:db8:1:2::1"); code != 200 {
		t.Fatalf("efter att ett torn stängde: %d %v", code, m)
	}
}

func TestIPKey(t *testing.T) {
	for in, want := range map[string]string{
		"203.0.113.7":          "203.0.113.7",
		"2001:db8:1:2:3:4:5:6": "2001:db8:1:2::/64",
		"2001:db8:1:2::1":      "2001:db8:1:2::/64",
		"::ffff:203.0.113.7":   "::ffff:203.0.113.7",
		"inte en adress":       "inte en adress",
	} {
		if got := ipKey(in); got != want {
			t.Errorf("ipKey(%q) = %q, ville ha %q", in, got, want)
		}
	}
}

// Listorna per adress rensas, så att de inte växer med varje ny adress.
func TestVaktarePruneIPs(t *testing.T) {
	v := &vaktare{newByIP: map[string][]time.Time{}, walkByIP: map[string][]time.Time{}, badByIP: map[string][]time.Time{}}
	old, now := time.Now().Add(-2*time.Hour), time.Now()
	v.newByIP["a"] = []time.Time{old}
	v.newByIP["b"] = []time.Time{old, now}
	v.walkByIP["c"] = []time.Time{old}
	v.badByIP["d"] = []time.Time{now}
	v.pruneIPs()
	if len(v.newByIP) != 1 || len(v.newByIP["b"]) != 1 || len(v.walkByIP) != 0 || len(v.badByIP) != 1 {
		t.Fatalf("efter rensningen: %v %v %v", v.newByIP, v.walkByIP, v.badByIP)
	}
}

func TestVaktareConnLimits(t *testing.T) {
	_, srv := testVaktare(t, vaktareConfig{ConnsPerIP: 2})
	kod, nyckel := createTower(t, srv, "")
	path := "/ormtornet/" + kod + "/ws?nyckel=" + nyckel
	a := dialWS(t, srv.URL, path, testOrigin)
	b := dialWS(t, srv.URL, path, testOrigin)
	if code := wsStatus(t, srv.URL, path, testOrigin); code != 429 {
		t.Fatalf("en tredje förbindelse: %d", code)
	}
	a.Close()
	waitFor(t, "en förbindelse blir ledig", func() bool { return wsStatus(t, srv.URL, path, testOrigin) == 101 })
	b.Close()
}

func TestVaktareLifetime(t *testing.T) {
	v, srv := testVaktare(t, vaktareConfig{Lifetime: 500 * time.Millisecond, Tick: 100 * time.Millisecond})
	createTower(t, srv, "")
	waitFor(t, "tornet stängs efter sin livslängd", func() bool {
		v.mu.Lock()
		defer v.mu.Unlock()
		return len(v.towers) == 0
	})
}

func TestVaktareClose(t *testing.T) {
	v, srv := testVaktare(t, vaktareConfig{})
	createTower(t, srv, "")
	createTower(t, srv, "")
	v.Close()
	v.mu.Lock()
	n := len(v.towers)
	v.mu.Unlock()
	if n != 0 {
		t.Fatalf("%d torn kvar efter Close", n)
	}
	if code, m := do(t, srv, vReq{method: "POST", path: "/ormtornet/nytt"}); code != 503 || m["fel"] != errFull {
		t.Fatalf("nytt torn efter Close: %d %v", code, m)
	}
}

func TestClientIP(t *testing.T) {
	r := httptest.NewRequest("GET", "/", nil)
	r.RemoteAddr = "198.51.100.4:1234"
	r.Header.Set("X-Forwarded-For", "203.0.113.7")
	if ip := clientIP(r); ip != "198.51.100.4" {
		t.Fatalf("X-Forwarded-For utifrån ska inte räknas: %s", ip)
	}
	r.RemoteAddr = "127.0.0.1:1234"
	r.Header.Set("X-Forwarded-For", "10.0.0.1, 203.0.113.7")
	if ip := clientIP(r); ip != "203.0.113.7" {
		t.Fatalf("bakom Caddy: %s", ip)
	}
}

func TestValidKey(t *testing.T) {
	for k, want := range map[string]bool{
		strings.Repeat("a", 19): false, strings.Repeat("a", 20): true, strings.Repeat("Z9-_", 16): true,
		strings.Repeat("a", 65): false, strings.Repeat("å", 20): false, "": false,
	} {
		if validKey(k) != want {
			t.Errorf("validKey(%q) = %v", k, !want)
		}
	}
	if k := randomKey(); len(k) != keyLength || !validKey(k) {
		t.Fatalf("randomKey: %q", k)
	}
}

// dialWS ansluter med WebSocket och läser svaret på uppgraderingen.
func dialWS(t *testing.T, base, path, origin string) *wsConn {
	t.Helper()
	conn, br, code := wsHandshake(t, base, path, origin)
	if code != 101 {
		conn.Close()
		t.Fatalf("WebSocket %s: %d", path, code)
	}
	conn.SetDeadline(time.Now().Add(10 * time.Second))
	return &wsConn{conn: conn, br: br}
}

func wsStatus(t *testing.T, base, path, origin string) int {
	t.Helper()
	conn, _, code := wsHandshake(t, base, path, origin)
	conn.Close()
	return code
}

func wsHandshake(t *testing.T, base, path, origin string) (net.Conn, *bufio.Reader, int) {
	t.Helper()
	conn, err := net.DialTimeout("tcp", strings.TrimPrefix(base, "http://"), 2*time.Second)
	if err != nil {
		t.Fatal(err)
	}
	conn.SetDeadline(time.Now().Add(5 * time.Second))
	io.WriteString(conn, "GET "+path+" HTTP/1.1\r\nHost: torn\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"+
		"Origin: "+origin+"\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\nSec-WebSocket-Version: 13\r\n\r\n")
	br := bufio.NewReader(conn)
	resp, err := http.ReadResponse(br, nil)
	if err != nil {
		t.Fatalf("svaret på uppgraderingen: %v", err)
	}
	if resp.StatusCode != 101 {
		resp.Body.Close()
	}
	return conn, br, resp.StatusCode
}

func TestParseCPUTime(t *testing.T) {
	for in, want := range map[string]float64{"0:01.50": 1.5, "12:00.00": 720, "1:02:03": 3723, "2-00:00:01": 172801} {
		if got, ok := parseCPUTime(in); !ok || got != want {
			t.Errorf("parseCPUTime(%q) = %v, %v; vill ha %v", in, got, ok, want)
		}
	}
	if _, ok := parseCPUTime("x"); ok {
		t.Error("parseCPUTime godtog x")
	}
}

func TestMeasureSelf(t *testing.T) {
	s, ok := measure(os.Getpid())
	if !ok || s.RSSKB <= 0 {
		t.Fatalf("measure = %+v, %v", s, ok)
	}
}

// Detaljerna i hälsan (minne och processortid) syns bara från den här
// datorn, inte genom Caddy, och har inga koder.
func TestVaktareHealthDetails(t *testing.T) {
	v, srv := testVaktare(t, vaktareConfig{})
	defer v.Close()
	code, _ := createTower(t, srv, "{}")
	_, m := do(t, srv, vReq{path: "/ormtornet/halsa?detaljer", origin: "-"})
	d, ok := m["detaljer"].(map[string]any)
	if !ok {
		t.Fatalf("inga detaljer: %v", m)
	}
	list := d["tornen"].([]any)
	if len(list) != 1 {
		t.Fatalf("tornen: %v", list)
	}
	one := list[0].(map[string]any)
	if one["matt"] != true || one["rss_kb"].(float64) <= 0 {
		t.Errorf("tornet är inte mätt: %v", one)
	}
	b, _ := json.Marshal(m)
	if strings.Contains(string(b), code) {
		t.Error("detaljerna har tornets kod")
	}
	_, m = do(t, srv, vReq{path: "/ormtornet/halsa?detaljer", origin: "-", header: map[string]string{"X-Forwarded-For": "203.0.113.9"}})
	if _, ok := m["detaljer"]; ok {
		t.Error("detaljer genom Caddy")
	}
}

// En riktig vandring i ett torn tar slut, och tornväktaren hämtar den
// genom uttaget. Tornet håller den tills tornväktaren frågar, så den tål
// ett versionsbyte; vägarna under /moln/ går inte att nå utifrån.
func TestVaktareOutcome(t *testing.T) {
	state := t.TempDir()
	v, srv := testVaktare(t, vaktareConfig{Poll: time.Hour, StateDir: state, TowerArgs: []string{"-sol", "2", "-turtid", "3s", "-min", "1"}})
	code, key := createTower(t, srv, `{"ai":0}`)
	for _, p := range []string{"/moln/lage", "/moln/utfall", "/x/../moln/utfall", "/moln"} {
		if c, _ := do(t, srv, vReq{path: "/ormtornet/" + code + p, key: key}); c != 404 {
			t.Errorf("%s utifrån: %d", p, c)
		}
	}
	tw := playToEnd(t, v, srv, code, key)
	if n := v.finishedCount(); n != 0 {
		t.Fatalf("hämtad innan tornväktaren frågade: %d", n)
	}
	v.poke()
	waitFor(t, "utfallet", func() bool { return v.finishedCount() == 1 })
	v.mu.Lock()
	got, status := v.recent[0], tw.status
	v.mu.Unlock()
	var o outcome
	if err := json.Unmarshal(got, &o); err != nil || len(o.People) != walkinCrowd || o.Replay == nil {
		t.Fatalf("utfallet: %v %s", err, got)
	}
	// Människan står var som helst i placeringen: en AI-spelare kan ha
	// hittat mynt i rummens lek.
	if !slices.ContainsFunc(o.People, func(p outcomePerson) bool { return p.Human }) {
		t.Fatalf("ingen människa i utfallet: %s", got)
	}
	if !strings.Contains(string(status), `"fas":"slut"`) {
		t.Errorf("läget: %s", status)
	}
	if b, _ := askTower(tw, "/moln/utfall"); string(b) != "[]\n" {
		t.Errorf("tornet har kvar: %q", b)
	}
	// Reprisen är sparad och går att hämta med sitt id (vaktare_repris.go).
	if !validReplayID(o.ID) {
		t.Fatalf("id: %q", o.ID)
	}
	// Räknaren ökar innan reprisen är skriven, så vänta på den.
	var c int
	var m map[string]any
	waitFor(t, "reprisen", func() bool {
		c, m = do(t, srv, vReq{path: "/ormtornet/repris/" + o.ID})
		return c == 200
	})
	if c != 200 || m["repris"] == nil || m["vandrare"] == nil || m["id"] != o.ID {
		t.Errorf("reprisen: %d %v", c, m)
	}
	if c, _ := do(t, srv, vReq{path: "/ormtornet/repris/aaaaaaaaaaaa"}); c != 404 {
		t.Errorf("okänd repris: %d", c)
	}
	line, err := os.ReadFile(filepath.Join(state, outcomesFile))
	if err != nil || !strings.Contains(string(line), o.ID) || strings.Contains(string(line), `"repris"`) {
		t.Errorf("utfall.jsonl: %v %s", err, line)
	}
}

// Salen visar alla torn med namn och läge. Två torn får inte samma namn,
// och torn i lobbyn går att gå in i.
func TestVaktareHall(t *testing.T) {
	v, srv := testVaktare(t, vaktareConfig{})
	codeA, keyA := createTower(t, srv, "{}")
	codeB, _ := createTower(t, srv, `{"sprak":"en"}`)
	v.poke()
	list := func() []map[string]any {
		_, m := do(t, srv, vReq{path: "/ormtornet/torn"})
		var out []map[string]any
		for _, x := range m["torn"].([]any) {
			out = append(out, x.(map[string]any))
		}
		return out
	}
	waitFor(t, "salen", func() bool { return len(list()) == 2 })
	byCode := map[string]map[string]any{}
	for _, x := range list() {
		byCode[x["kod"].(string)] = x
	}
	a, b := byCode[codeA], byCode[codeB]
	// Namnet står på varje språk (tvasprak.go).
	names, _ := a["namnen"].(map[string]any)
	if a["nyckel"] != keyA || a["fas"] != "lobby" || a["oppen"] != true || a["namn"] == "" || names["sv"] != a["namn"] || names["en"] == "" || names["en"] == names["sv"] {
		t.Errorf("torn A: %v", a)
	}
	// Vandrarna i ett torn som väntar står med, för lyktorna i salen.
	if p, _ := a["vandrare"].([]any); len(p) != int(a["ai"].(float64))+int(a["manniskor"].(float64)) {
		t.Errorf("vandrarna i torn A: %v", a["vandrare"])
	}
	if b["namn"] == a["namn"] {
		t.Errorf("torn B: %v (A heter %v)", b, a["namn"])
	}
	if c, _ := do(t, srv, vReq{path: "/ormtornet/torn", origin: "-"}); c != 403 {
		t.Errorf("utan Origin: %d", c)
	}
	// Kliv in fyller inte ett torn som någon har startat; det öppnar ett
	// eget (docs/utan-spelledare.md). Det räknas på adressen som kliver in,
	// så hen kommer från en annan adress än den med de två tornen.
	if c, m := do(t, srv, vReq{method: "POST", path: "/ormtornet/kliv-in", body: `{"sprak":"en"}`,
		header: map[string]string{"X-Forwarded-For": "10.9.9.9"}}); c != 200 || m["kod"] == codeB || m["kod"] == codeA {
		t.Errorf("kliv in: %d %v", c, m)
	}
	// Ett torn som vandrar står kvar men går inte att gå in i, och står sist.
	v.mu.Lock()
	v.towers[codeA].status = json.RawMessage(`{"fas":"spel","runda":3,"lediga":5,"namn":"X"}`)
	v.mu.Unlock()
	l := list()
	if len(l) != 3 || l[2]["kod"] != codeA || l[2]["oppen"] != false || l[2]["runda"].(float64) != 3 {
		t.Errorf("under vandringen: %v", l)
	}
}

// Numren: tornen räknas från 1 under dagen, räkningen överlever en omstart
// och börjar om en ny dag (vaktare_nummer.go).
func TestVaktarePickName(t *testing.T) {
	dir := t.TempDir()
	v := &vaktare{cfg: vaktareConfig{StateDir: dir}}
	for want := 1; want <= 3; want++ {
		if n := v.pickName(); n != want {
			t.Fatalf("torn %d fick nummer %d", want, n)
		}
	}
	v2 := &vaktare{cfg: vaktareConfig{StateDir: dir}}
	v2.loadTowerCount()
	if n := v2.pickName(); n != 4 {
		t.Fatalf("efter en omstart: %d", n)
	}
	v2.count.Dag = "2000-01-01"
	if n := v2.pickName(); n != 1 {
		t.Fatalf("en ny dag: %d", n)
	}
	// Ett torn från i går som lever kvar behåller sitt nummer ensamt.
	v2.towers = map[string]*tower{"x": {nameNo: 2}}
	if n := v2.pickName(); n != 3 {
		t.Fatalf("hoppade inte över ett nummer som används: %d", n)
	}
	// Ett torn som fortfarande startar när dagen byts håller sitt nummer:
	// nästa får inte samma (nameStarted släpper det).
	v3 := &vaktare{}
	if n := v3.pickName(); n != 1 {
		t.Fatalf("första tornet: %d", n)
	}
	v3.count.Dag = "2000-01-01"
	if n := v3.pickName(); n != 2 {
		t.Fatalf("ett torn startar med nummer 1, men nästa fick %d", n)
	}
	v3.nameStarted(1)
	v3.nameStarted(2)
	v3.count.Dag = "2000-01-02"
	if n := v3.pickName(); n != 1 {
		t.Fatalf("när inget startar längre: %d", n)
	}
	d, err := loadBilingual("data")
	if err != nil {
		t.Fatal(err)
	}
	g := NewGame(d, Config{SunMax: 10, TurnTime: time.Hour, MinPlayers: 1, TowerName: 12})
	if s := g.towerName(); render(s, langSv) != "Torn 12" || render(s, langEn) != "Tower 12" {
		t.Errorf("namnet: %q", s)
	}
	if g := NewGame(d, Config{SunMax: 10, TurnTime: time.Hour, MinPlayers: 1, TowerName: -1}); g.towerName() != "" {
		t.Error("ett torn utanför molnet fick ett namn")
	}
}

// Kliv in ger ett kliv in-torn på sidans språk: samma torn så länge det
// är i lobbyn med plats, annars ett nytt, inom gränserna.
func TestVaktareWalkin(t *testing.T) {
	v, srv := testVaktare(t, vaktareConfig{MaxTowers: 1, WalkinPerMin: 3})
	c, m := do(t, srv, vReq{method: "POST", path: "/ormtornet/kliv-in", body: `{"sprak":"sv"}`})
	if c != 200 || m["kod"] == nil || m["nyckel"] == nil {
		t.Fatalf("kliv in: %d %v", c, m)
	}
	code := m["kod"].(string)
	v.mu.Lock()
	tw := v.towers[code]
	v.mu.Unlock()
	if tw == nil || !tw.walkin {
		t.Fatal("inget kliv in-torn")
	}
	// Läget finns redan när svaret kommer, så nästa kliv in kommer hit.
	v.mu.Lock()
	var s towerStatus
	json.Unmarshal(tw.status, &s)
	v.mu.Unlock()
	if s.Phase != phaseLobby || s.AI != walkinCrowd || s.Humans != 1 || !marked(s.Lang) {
		t.Fatalf("läget: %+v", s)
	}
	if c, m := do(t, srv, vReq{method: "POST", path: "/ormtornet/kliv-in", body: `{"sprak":"sv"}`}); c != 200 || m["kod"] != code {
		t.Errorf("andra kliv in: %d %v", c, m)
	}
	// Tornet är på alla språk, så den med ett annat språk kommer också hit.
	if c, m := do(t, srv, vReq{method: "POST", path: "/ormtornet/kliv-in", body: `{"sprak":"en"}`}); c != 200 || m["kod"] != code {
		t.Errorf("på engelska: %d %v", c, m)
	}
	if c, _ := do(t, srv, vReq{method: "POST", path: "/ormtornet/kliv-in", body: `{"sprak":"sv"}`}); c != 429 {
		t.Errorf("för många från samma adress: %d", c)
	}
	// Kliv in-tornet står i salen som alla andra torn.
	if l := fmt.Sprint(do2(t, srv, "/ormtornet/torn")); !strings.Contains(l, code) || strings.Contains(l, "kliv_in") {
		t.Errorf("salen: %s", l)
	}
}

// Flera som klivit in samtidigt hamnar i samma torn, inte i var sitt.
func TestVaktareWalkinTogether(t *testing.T) {
	v, srv := testVaktare(t, vaktareConfig{WalkinPerMin: 10})
	codes := make(chan any, 3)
	for range 3 {
		go func() {
			_, m := do(t, srv, vReq{method: "POST", path: "/ormtornet/kliv-in", body: `{"sprak":"sv"}`})
			codes <- m["kod"]
		}()
	}
	a, b, c := <-codes, <-codes, <-codes
	if a == nil || a != b || b != c {
		t.Fatalf("koderna: %v %v %v", a, b, c)
	}
	v.mu.Lock()
	n := len(v.towers)
	v.mu.Unlock()
	if n != 1 {
		t.Fatalf("%d torn", n)
	}
}

func do2(t *testing.T, srv *httptest.Server, path string) map[string]any {
	_, m := do(t, srv, vReq{path: path})
	return m
}

// playToEnd spelar en vandring med en vandrare i tornet code tills den är
// slut, utan att tornväktaren hämtar utfallet.
func playToEnd(t *testing.T, v *vaktare, srv *httptest.Server, code, key string) *tower {
	t.Helper()
	ws := dialWS(t, srv.URL, "/ormtornet/"+code+"/ws?nyckel="+key, testOrigin)
	t.Cleanup(func() { ws.Close() })
	ws.conn.SetDeadline(time.Now().Add(90 * time.Second))
	go func() { // läs bort det tornet skickar
		for {
			if _, err := ws.ReadMessage(); err != nil {
				return
			}
		}
	}()
	for _, m := range []string{`{"t":"join","name":"Alva"}`, `{"t":"ready"}`, `{"t":"klass","name":"legoknekt"}`} {
		if err := ws.WriteText([]byte(m)); err != nil {
			t.Fatal(err)
		}
		time.Sleep(200 * time.Millisecond)
	}
	v.mu.Lock()
	tw := v.towers[code]
	v.mu.Unlock()
	// Vänta på slutet genom att fråga om läget, som inte hämtar utfallet.
	for end := time.Now().Add(60 * time.Second); ; time.Sleep(300 * time.Millisecond) {
		b, _ := askTower(tw, "/moln/lage")
		var s towerStatus
		if json.Unmarshal(b, &s) == nil && s.Phase == phaseEnd {
			break
		}
		if time.Now().After(end) {
			t.Fatalf("vandringen tog inte slut: %s", b)
		}
	}
	return tw
}

// Takten per adress: förfrågningarna över hinken får 429, och en annan
// adress har en egen hink (docs/missbruk.md, steg 3).
func TestVaktareRequestRate(t *testing.T) {
	_, srv := testVaktare(t, vaktareConfig{ReqPerSec: 1, ReqBurst: 5})
	for i := range 5 {
		if code, _ := do(t, srv, vReq{path: "/ormtornet/halsa"}); code != 200 {
			t.Fatalf("förfrågan %d: %d", i, code)
		}
	}
	if code, m := do(t, srv, vReq{path: "/ormtornet/halsa"}); code != 429 || m["fel"] != errTooMany {
		t.Fatalf("den sjätte: %d %v", code, m)
	}
	if code, _ := do(t, srv, vReq{path: "/ormtornet/halsa", header: map[string]string{"X-Forwarded-For": "203.0.113.9"}}); code != 200 {
		t.Fatalf("en annan adress: %d", code)
	}
}

// Byte i svaren per adress: när budgeten är slut svarar tornväktaren 429
// tills den har fyllts på (docs/missbruk.md, Trafiken).
func TestVaktareByteBudget(t *testing.T) {
	_, srv := testVaktare(t, vaktareConfig{BytesPerSec: 1, BytesBurst: 300})
	ok := 0
	for range 20 {
		if code, _ := do(t, srv, vReq{path: "/ormtornet/halsa"}); code == 200 {
			ok++
		}
	}
	// Hälsan är runt 150 byte: två eller tre svar ryms innan budgeten tar slut.
	if ok < 2 || ok > 4 {
		t.Fatalf("%d svar på budgeten", ok)
	}
	if code, _ := do(t, srv, vReq{path: "/ormtornet/halsa", header: map[string]string{"X-Forwarded-For": "203.0.113.9"}}); code != 200 {
		t.Fatalf("en annan adress: %d", code)
	}
}

// Nya WebSocket-förbindelser per adress har en egen takt.
func TestVaktareWSRate(t *testing.T) {
	_, srv := testVaktare(t, vaktareConfig{WSPerSec: 0.01, WSBurst: 2})
	kod, nyckel := createTower(t, srv, "")
	path := "/ormtornet/" + kod + "/ws?nyckel=" + nyckel
	a := dialWS(t, srv.URL, path, testOrigin)
	a.Close()
	b := dialWS(t, srv.URL, path, testOrigin)
	b.Close()
	if code := wsStatus(t, srv.URL, path, testOrigin); code != 429 {
		t.Fatalf("en tredje ny förbindelse: %d", code)
	}
}

// Takten för WebSocket går inte att kringgå med en annan metod eller väg.
func TestVaktareUpgradeOnlyGet(t *testing.T) {
	_, srv := testVaktare(t, vaktareConfig{})
	kod, nyckel := createTower(t, srv, "")
	for _, try := range [][2]string{{"POST", "/ws"}, {"GET", "/intro"}} {
		code, m := do(t, srv, vReq{method: try[0], path: "/ormtornet/" + kod + try[1], key: nyckel, header: map[string]string{
			"Connection": "Upgrade", "Upgrade": "websocket", "Sec-WebSocket-Key": "dGhlIHNhbXBsZSBub25jZQ==", "Sec-WebSocket-Version": "13"}})
		if code != 400 || m["fel"] != errBadReq {
			t.Errorf("%v: %d %v", try, code, m)
		}
	}
}

// Nedräkningen i salen räknas om från lägets ålder: tornväktaren frågar
// tornen var femte sekund, och salen ska inte visa den tiden för mycket.
func TestStartsInNowAges(t *testing.T) {
	for _, c := range []struct {
		in   int
		age  time.Duration
		want int
	}{
		{0, 3 * time.Second, 0},
		{20, 0, 20},
		{20, 900 * time.Millisecond, 20},
		{20, 4500 * time.Millisecond, 16},
		{3, 5 * time.Second, 1},
	} {
		if got := startsInNow(c.in, c.age); got != c.want {
			t.Errorf("startsInNow(%d, %v) = %d, väntade %d", c.in, c.age, got, c.want)
		}
	}
}
