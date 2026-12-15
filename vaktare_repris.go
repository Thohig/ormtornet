package main

// Repriserna i molnet (docs/niva4.md, Delade repriser och Filerna på
// servern). Tornväktaren sparar varje vandring som tornen berättar om
// (vaktare_utfall.go): en rad i utfall.jsonl utan reprisen, och reprisen med
// placeringen i repriser/<id>.json.gz. Sidan repris.html på Pages hämtar den
// med GET /ormtornet/repris/<id>. Repriser äldre än 30 dagar tas bort, och de
// äldsta först när alla tillsammans är större än 200 MB.

import (
	"bytes"
	"compress/gzip"
	"encoding/json"
	"io"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"sync"
	"time"
)

// Gränserna för repriserna. Variabler, så att testerna kan ändra dem.
var (
	replayMaxAge   = 30 * 24 * time.Hour
	replayMaxBytes = int64(200 << 20)
)

const (
	outcomesFile = "utfall.jsonl"
	replayDir    = "repriser"
	replaySuffix = ".json.gz"
)

// replayStore är mappen med utfallen och repriserna.
type replayStore struct {
	dir  string
	mu   sync.Mutex             // en skrivning och en städning i taget
	keep func() map[string]bool // repriser som inte tas bort: de som står i annalerna
}

// openReplayStore öppnar mappen och skapar den som behövs.
func openReplayStore(dir string) (*replayStore, error) {
	if err := os.MkdirAll(filepath.Join(dir, replayDir), 0o700); err != nil {
		return nil, err
	}
	s := &replayStore{dir: dir}
	s.prune(time.Now())
	return s, nil
}

// save sparar en vandring från ett torn. Ett id som inte ser ut som tornets
// byts mot ett nytt, och en repris som redan finns skrivs inte över.
func (s *replayStore) save(raw json.RawMessage) error {
	var o map[string]json.RawMessage
	if err := json.Unmarshal(raw, &o); err != nil {
		return err
	}
	var id string
	json.Unmarshal(o["id"], &id)
	if !validReplayID(id) {
		id = newReplayID()
		o["id"], _ = json.Marshal(id)
	}
	full, err := json.Marshal(o)
	if err != nil {
		return err
	}
	delete(o, "repris")
	delete(o, "drag") // dragen står bara i reprisens fil (spelaom.go)
	line, err := json.Marshal(o)
	if err != nil {
		return err
	}

	s.mu.Lock()
	defer s.mu.Unlock()
	path := s.replayPath(id)
	if _, err := os.Stat(path); err == nil {
		return nil
	}
	var buf bytes.Buffer
	zw := gzip.NewWriter(&buf)
	zw.Write(full)
	if err := zw.Close(); err != nil {
		return err
	}
	tmp := path + ".tmp"
	if err := os.WriteFile(tmp, buf.Bytes(), 0o600); err != nil {
		return err
	}
	if err := os.Rename(tmp, path); err != nil {
		os.Remove(tmp)
		return err
	}
	f, err := os.OpenFile(filepath.Join(s.dir, outcomesFile), os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0o600)
	if err != nil {
		return err
	}
	_, err = f.Write(append(line, '\n'))
	if cerr := f.Close(); err == nil {
		err = cerr
	}
	s.pruneLocked(time.Now())
	return err
}

func (s *replayStore) replayPath(id string) string {
	return filepath.Join(s.dir, replayDir, id+replaySuffix)
}

// prune tar bort repriser som är för gamla, och de äldsta tills alla får
// plats. De som står i annalerna får vara kvar.
func (s *replayStore) prune(now time.Time) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.pruneLocked(now)
}

func (s *replayStore) pruneLocked(now time.Time) {
	entries, err := os.ReadDir(filepath.Join(s.dir, replayDir))
	if err != nil {
		return
	}
	type file struct {
		path string
		mod  time.Time
		size int64
	}
	var keep map[string]bool
	if s.keep != nil {
		keep = s.keep()
	}
	var files []file
	var total int64
	for _, e := range entries {
		if !strings.HasSuffix(e.Name(), replaySuffix) {
			continue
		}
		info, err := e.Info()
		if err != nil {
			continue
		}
		path := filepath.Join(s.dir, replayDir, e.Name())
		if keep[strings.TrimSuffix(e.Name(), replaySuffix)] {
			continue // står i annalerna; räknas inte heller mot gränsen
		}
		if now.Sub(info.ModTime()) > replayMaxAge {
			os.Remove(path)
			continue
		}
		files = append(files, file{path, info.ModTime(), info.Size()})
		total += info.Size()
	}
	slices.SortFunc(files, func(a, b file) int { return a.mod.Compare(b.mod) })
	for _, f := range files {
		if total <= replayMaxBytes {
			break
		}
		os.Remove(f.path)
		total -= f.size
	}
}

// count är hur många repriser som finns.
func (s *replayStore) count() int {
	entries, _ := os.ReadDir(filepath.Join(s.dir, replayDir))
	n := 0
	for _, e := range entries {
		if strings.HasSuffix(e.Name(), replaySuffix) {
			n++
		}
	}
	return n
}

// replay svarar på GET /ormtornet/repris/<id>?sprak=en. Reprisen ligger
// packad, med texterna på alla språk (tvasprak.go), och skickas på språket
// i parametern sprak, packad till den som tar emot gzip, som alla
// webbläsare gör.
func (v *vaktare) replay(w http.ResponseWriter, r *http.Request, id string) {
	if v.replays == nil || !validReplayID(id) {
		vError(w, http.StatusNotFound, "okant")
		return
	}
	b, err := os.ReadFile(v.replays.replayPath(id))
	if err != nil {
		vError(w, http.StatusNotFound, "okant")
		return
	}
	zr, err := gzip.NewReader(bytes.NewReader(b))
	if err != nil {
		vError(w, http.StatusInternalServerError, "fel")
		return
	}
	raw, err := io.ReadAll(zr)
	if err != nil {
		vError(w, http.StatusInternalServerError, "fel")
		return
	}
	raw = withoutMoves(raw)
	raw = renderJSON(raw, langOrDefault(r.URL.Query().Get("sprak")))
	h := w.Header()
	h.Set("Content-Type", "application/json")
	// En repris ändras aldrig.
	h.Set("Cache-Control", "public, max-age=86400, immutable")
	h.Add("Vary", "Accept-Encoding")
	if strings.Contains(r.Header.Get("Accept-Encoding"), "gzip") {
		h.Set("Content-Encoding", "gzip")
		zw := gzip.NewWriter(w)
		zw.Write(raw)
		zw.Close()
		return
	}
	w.Write(raw)
}

// useReplayStore låter tornväktaren spara vandringarna i mappen dir.
func (v *vaktare) useReplayStore(dir string) error {
	// Annalerna först, så att städningen när mappen öppnas vet vilka
	// repriser som står i dem.
	a := newAnnals(dir)
	s := &replayStore{dir: dir, keep: a.kept}
	if err := os.MkdirAll(filepath.Join(dir, replayDir), 0o700); err != nil {
		return err
	}
	s.prune(time.Now())
	v.mu.Lock()
	v.replays = s
	v.annals = a
	v.onResult = func(o json.RawMessage) {
		if err := s.save(o); err != nil {
			log.Printf("Kunde inte spara vandringen: %v", err)
			return
		}
		a.add(o)
	}
	v.mu.Unlock()
	// Städningen en gång om dagen också, när inga vandringar tar slut.
	go func() {
		t := time.NewTicker(24 * time.Hour)
		defer t.Stop()
		for {
			select {
			case <-v.stopTick:
				return
			case now := <-t.C:
				s.prune(now)
			}
		}
	}()
	return nil
}

// withoutMoves tar bort dragen ur en sparad vandring innan den lämnas ut.
// De är till för att spela upp vandringen igen på den egna datorn
// (spelaom.go), inte för reprisen på sidan.
func withoutMoves(raw []byte) []byte {
	if !bytes.Contains(raw, []byte(`"drag"`)) {
		return raw
	}
	var o map[string]json.RawMessage
	if json.Unmarshal(raw, &o) != nil {
		return raw
	}
	delete(o, "drag")
	if b, err := json.Marshal(o); err == nil {
		return b
	}
	return raw
}
