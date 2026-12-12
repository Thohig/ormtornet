package main

// Salen (docs/salen.md): alla torn som finns just nu, för sidan som
// spelarna kommer till efter introt. Alla torn står där; det finns inga
// privata torn. Torn i lobbyn och i slutet går att gå in i, och de som
// vandrar syns med rundan.

import (
	"encoding/json"
	"math/rand/v2"
	"net/http"
	"slices"
	"time"
)

// maxHall är hur många torn salen visar som mest.
const maxHall = 50

// hallTower är ett torn i salen.
type hallTower struct {
	Code       string            `json:"kod"`
	Key        string            `json:"nyckel"`
	Name       string            `json:"namn"`   // på första språket
	Names      map[string]string `json:"namnen"` // på varje språk (tvasprak.go)
	Phase      string            `json:"fas"`
	Round      int               `json:"runda,omitempty"`
	StartsIn   int               `json:"start_om,omitempty"`
	Humans     int               `json:"manniskor"`
	AI         int               `json:"ai"`
	Free       int               `json:"lediga"`
	Difficulty string            `json:"svarighet"`
	DiffName   string            `json:"svarighet_namn"`
	Open       bool              `json:"oppen"`            // går att gå in i nu
	Daily      bool              `json:"dagens,omitempty"` // dagens torn (dagens.go)
	started    time.Time
}

// hallOrder: de som går att gå in i först, det som har väntat längst
// först, och sedan de som vandrar.
func hallOrder(a, b hallTower) int {
	if a.Open != b.Open {
		if a.Open {
			return -1
		}
		return 1
	}
	return a.started.Compare(b.started)
}

// hall ger alla torn med deras läge.
func (v *vaktare) hall(w http.ResponseWriter, r *http.Request) {
	list := []hallTower{}
	v.mu.Lock()
	for _, t := range v.towers {
		if t.stopping || t.status == nil {
			continue
		}
		var s towerStatus
		if json.Unmarshal(t.status, &s) != nil {
			continue
		}
		names := map[string]string{}
		for _, l := range languages {
			names[l] = render(s.Name, l)
		}
		list = append(list, hallTower{Code: t.code, Key: t.playerKey, Name: names[languages[0]], Names: names,
			Phase: s.Phase, Round: s.Round, StartsIn: s.StartsIn, Humans: s.Humans, AI: s.AI, Free: s.Free,
			Difficulty: s.Difficulty, DiffName: render(s.DiffName, languages[0]), Daily: t.daily != "", started: t.started,
			Open: (s.Phase == phaseLobby || s.Phase == phaseEnd) && s.Free > 0})
	}
	free := v.cfg.MaxTowers - len(v.towers) - v.starting
	v.mu.Unlock()
	slices.SortFunc(list, hallOrder)
	if len(list) > maxHall {
		list = list[:maxHall]
	}
	w.Header().Set("Cache-Control", "max-age=2")
	writeJSON(w, http.StatusOK, map[string]any{"torn": list, "plats": max(0, free), "dagens": dailyOpen})
}

// pickName väljer ett namn som inget annat torn har, eller ett som är
// minst använt när alla är tagna. v.mu är låst.
func (v *vaktare) pickName() int {
	if v.nameCount <= 0 {
		return -1
	}
	used := make([]int, v.nameCount)
	for _, t := range v.towers {
		if t.nameNo >= 0 && t.nameNo < v.nameCount {
			used[t.nameNo]++
		}
	}
	for n := range v.naming {
		if n >= 0 && n < v.nameCount {
			used[n]++
		}
	}
	least := slices.Min(used)
	var choices []int
	for i, n := range used {
		if n == least {
			choices = append(choices, i)
		}
	}
	n := choices[rand.IntN(len(choices))]
	v.naming[n] = true
	return n
}
