//go:build !js

package main

// Öppna torn (docs/niva4.md, Öppna torn): spelledaren kan göra sitt torn
// öppet, och då står det i listan som introt visar så länge det är i lobbyn
// och har lediga platser. Ett öppet torn är ett vanligt torn med en flagga;
// länken i listan är samma som spelarnas.

import (
	"encoding/json"
	"io"
	"net/http"
	"slices"
	"time"
)

// maxOpenList är hur många torn listan visar som mest.
const maxOpenList = 50

// openTower är ett torn i listan.
type openTower struct {
	Code       string `json:"kod"`
	Key        string `json:"nyckel"`
	Humans     int    `json:"manniskor"`
	AI         int    `json:"ai"`
	Free       int    `json:"lediga"`
	Difficulty string `json:"svarighet"`
	DiffName   string `json:"svarighet_namn"`
	Lang       string `json:"sprak"`
	Waited     int    `json:"vantat"` // sekunder sedan tornet öppnades
	started    time.Time
}

// setOpen gör spelledarens torn öppet eller privat. Kroppen är
// {"oppet": true} eller {"oppet": false}.
func (v *vaktare) setOpen(w http.ResponseWriter, r *http.Request) {
	hash, ok := hostKeyHash(r)
	if !ok {
		vError(w, http.StatusBadRequest, errBadReq)
		return
	}
	var body struct {
		Open *bool `json:"oppet"`
	}
	b, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 256))
	if err != nil || json.Unmarshal(b, &body) != nil || body.Open == nil {
		vError(w, http.StatusBadRequest, errBadReq)
		return
	}
	v.mu.Lock()
	t := v.byHost[hash]
	if t == nil || t.stopping {
		v.mu.Unlock()
		vError(w, http.StatusNotFound, errNotFound)
		return
	}
	t.open = *body.Open
	reply := v.towerReply(t, true)
	v.mu.Unlock()
	v.poke() // läget behövs för listan
	writeJSON(w, http.StatusOK, reply)
}

// openList ger de öppna tornen i lobbyn med lediga platser, det som har
// väntat längst först.
func (v *vaktare) openList(w http.ResponseWriter, r *http.Request) {
	now := time.Now()
	list := []openTower{}
	v.mu.Lock()
	for _, t := range v.towers {
		if !t.open || t.stopping || t.status == nil {
			continue
		}
		var s towerStatus
		if json.Unmarshal(t.status, &s) != nil || s.Phase != phaseLobby || s.Free <= 0 {
			continue
		}
		list = append(list, openTower{Code: t.code, Key: t.playerKey, Humans: s.Humans, AI: s.AI, Free: s.Free,
			Difficulty: s.Difficulty, DiffName: s.DiffName, Lang: s.Lang, Waited: int(now.Sub(t.started).Seconds()), started: t.started})
	}
	v.mu.Unlock()
	slices.SortFunc(list, func(a, b openTower) int { return a.started.Compare(b.started) })
	if len(list) > maxOpenList {
		list = list[:maxOpenList]
	}
	w.Header().Set("Cache-Control", "max-age=2")
	writeJSON(w, http.StatusOK, map[string]any{"torn": list})
}
