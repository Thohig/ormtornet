package main

import (
	"compress/gzip"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

// En vandring sparas som en rad utan reprisen och en packad repris. Ett id
// som inte ser ut som tornets byts, och en repris skrivs inte över.
func TestReplayStoreSave(t *testing.T) {
	dir := t.TempDir()
	s, err := openReplayStore(dir)
	if err != nil {
		t.Fatal(err)
	}
	id := newReplayID()
	if err := s.save(json.RawMessage(`{"id":"` + id + `","rundor":7,"repris":{"storlek":9}}`)); err != nil {
		t.Fatal(err)
	}
	if err := s.save(json.RawMessage(`{"id":"` + id + `","rundor":8,"repris":{"storlek":9}}`)); err != nil {
		t.Fatal(err)
	}
	if err := s.save(json.RawMessage(`{"id":"../../etc/passwd","rundor":3,"repris":{}}`)); err != nil {
		t.Fatal(err)
	}
	if n := s.count(); n != 2 {
		t.Fatalf("%d repriser, ska vara 2", n)
	}
	f, err := os.Open(s.replayPath(id))
	if err != nil {
		t.Fatal(err)
	}
	defer f.Close()
	zr, err := gzip.NewReader(f)
	if err != nil {
		t.Fatal(err)
	}
	var o map[string]any
	if err := json.NewDecoder(zr).Decode(&o); err != nil {
		t.Fatal(err)
	}
	if o["rundor"] != 7.0 || o["repris"] == nil {
		t.Errorf("reprisen skrevs över eller saknas: %v", o)
	}
	b, _ := os.ReadFile(filepath.Join(dir, outcomesFile))
	lines := strings.Split(strings.TrimSpace(string(b)), "\n")
	if len(lines) != 2 || strings.Contains(string(b), "repris") || strings.Contains(string(b), "passwd") {
		t.Errorf("utfall.jsonl:\n%s", b)
	}
}

// Repriser äldre än gränsen tas bort, och de äldsta när de tar för mycket
// plats.
func TestReplayStorePrune(t *testing.T) {
	oldAge, oldBytes := replayMaxAge, replayMaxBytes
	defer func() { replayMaxAge, replayMaxBytes = oldAge, oldBytes }()
	dir := t.TempDir()
	s, err := openReplayStore(dir)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Now()
	ids := []string{newReplayID(), newReplayID(), newReplayID(), newReplayID()}
	for i, id := range ids {
		if err := os.WriteFile(s.replayPath(id), make([]byte, 100), 0o600); err != nil {
			t.Fatal(err)
		}
		// ids[0] är äldst.
		at := now.Add(-time.Duration(len(ids)-i) * time.Hour)
		os.Chtimes(s.replayPath(id), at, at)
	}
	replayMaxAge = 3*time.Hour + 30*time.Minute // ids[0] är fyra timmar gammal
	replayMaxBytes = 250                        // två får plats
	s.prune(now)
	for i, id := range ids {
		_, err := os.Stat(s.replayPath(id))
		if kept := err == nil; kept != (i >= 2) {
			t.Errorf("repris %d: kvar %v", i, kept)
		}
	}
}

// Hämtningen säger 404 om id:t inte går att använda, och skickar reprisen
// packad bara till den som tar emot gzip.
func TestVaktareReplayFetch(t *testing.T) {
	v, srv := testVaktare(t, vaktareConfig{StateDir: t.TempDir()})
	id := newReplayID()
	if err := v.replays.save(json.RawMessage(`{"id":"` + id + `","repris":{"storlek":9}}`)); err != nil {
		t.Fatal(err)
	}
	for _, p := range []string{"x", "../vaktare", "ABCDEFGHIJKL", newReplayID()} {
		if c, _ := do(t, srv, vReq{path: "/ormtornet/repris/" + p}); c != 404 {
			t.Errorf("%s: %d", p, c)
		}
	}
	if c, m := do(t, srv, vReq{path: "/ormtornet/repris/" + id}); c != 200 || m["id"] != id {
		t.Errorf("reprisen: %d %v", c, m)
	}
	// Utan gzip: oppackad.
	req := httptest.NewRequest("GET", "/ormtornet/repris/"+id, nil)
	req.Header.Set("Origin", testOrigin)
	rec := httptest.NewRecorder()
	v.ServeHTTP(rec, req)
	if rec.Code != 200 || rec.Header().Get("Content-Encoding") != "" || !strings.Contains(rec.Body.String(), id) {
		t.Errorf("utan gzip: %d %q %s", rec.Code, rec.Header().Get("Content-Encoding"), rec.Body.String())
	}
	if cc := rec.Header().Get("Cache-Control"); !strings.Contains(cc, "max-age") {
		t.Errorf("Cache-Control: %q", cc)
	}
	// Från en annan webbplats: nej, som allt utom hälsan.
	req = httptest.NewRequest("GET", "/ormtornet/repris/"+id, nil)
	req.Header.Set("Origin", "https://annan.example")
	rec = httptest.NewRecorder()
	v.ServeHTTP(rec, req)
	if rec.Code != http.StatusForbidden {
		t.Errorf("annan webbplats: %d", rec.Code)
	}
}
