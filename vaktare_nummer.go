package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"time"
)

// Tornens nummer: varje torn heter Torn 1, Torn 2 … i den ordning det
// startas under dagen i Sverige (tornnamn i data/namn.json, docs/salen.md).
// Ett namn som Kråktornet sa att tornet var något annat än det är. Räkningen
// sparas i StateDir, så att den överlever en omstart och ett byte av
// tornväktaren.

// towerCountFile är filen med dagens räkning i StateDir.
const towerCountFile = "tornnummer.json"

// towerCount är hur många torn som har startat under dagen.
type towerCount struct {
	Dag string `json:"dag"`
	Nr  int    `json:"nr"`
}

// loadTowerCount läser räkningen, om den finns.
func (v *vaktare) loadTowerCount() {
	if v.cfg.StateDir == "" {
		return
	}
	b, err := os.ReadFile(filepath.Join(v.cfg.StateDir, towerCountFile))
	if err != nil {
		return
	}
	var c towerCount
	if json.Unmarshal(b, &c) == nil && validDay(c.Dag) && c.Nr > 0 {
		v.count = c
	}
}

// pickName ger nästa torns nummer under dagen, från 1 varje ny dag i
// Sverige, och sparar räkningen. v.mu är låst.
func (v *vaktare) pickName() int {
	if day := dayOf(time.Now()); v.count.Dag != day {
		v.count = towerCount{Dag: day}
	}
	v.count.Nr++
	if v.cfg.StateDir != "" {
		if b, err := json.Marshal(v.count); err == nil {
			_ = os.MkdirAll(v.cfg.StateDir, 0o700)
			_ = os.WriteFile(filepath.Join(v.cfg.StateDir, towerCountFile), b, 0o600)
		}
	}
	return v.count.Nr
}
