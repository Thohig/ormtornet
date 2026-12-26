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

// dayLayout är hur ett datum skrivs: 2026-12-12.
const dayLayout = "2006-01-02"

// swedenTime ger tiden i Sverige, eller UTC om tidszonen saknas.
func swedenTime(t time.Time) time.Time {
	if loc, err := time.LoadLocation("Europe/Stockholm"); err == nil {
		return t.In(loc)
	}
	return t.UTC()
}

// dayOf är datumet i Sverige vid tiden t.
func dayOf(t time.Time) string {
	return swedenTime(t).Format(dayLayout)
}

// validDay säger om day är ett datum som dayOf skriver det.
func validDay(day string) bool {
	_, err := time.Parse(dayLayout, day)
	return err == nil && len(day) == len(dayLayout)
}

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
	// Ett torn från i går kan leva kvar efter midnatt: inget nummer två
	// gånger samtidigt.
	for v.nameTaken(v.count.Nr) {
		v.count.Nr++
	}
	// Numret är upptaget medan tornet startar (nameStarted), så att ett
	// torn som skapas strax efter midnatt inte får samma.
	if v.startNames == nil {
		v.startNames = map[int]bool{}
	}
	v.startNames[v.count.Nr] = true
	if v.cfg.StateDir != "" {
		if b, err := json.Marshal(v.count); err == nil {
			_ = os.MkdirAll(v.cfg.StateDir, 0o700)
			_ = os.WriteFile(filepath.Join(v.cfg.StateDir, towerCountFile), b, 0o600)
		}
	}
	return v.count.Nr
}

// nameTaken säger om ett torn som lever eller håller på att starta har
// nummer nr. v.mu är låst.
func (v *vaktare) nameTaken(nr int) bool {
	if v.startNames[nr] {
		return true
	}
	for _, t := range v.towers {
		if t.nameNo == nr {
			return true
		}
	}
	return false
}

// nameStarted släpper numret som pickName höll medan tornet startade: nu
// står tornet bland de levande, eller så blev det inget. v.mu är låst.
func (v *vaktare) nameStarted(nr int) {
	delete(v.startNames, nr)
}
