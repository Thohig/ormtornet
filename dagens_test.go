package main

import (
	"testing"
	"time"
)

// Dagens frö beror bara på datumet, och datumet är det i Sverige.
func TestDaySeed(t *testing.T) {
	a, b := daySeed("2026-12-12"), daySeed("2026-12-13")
	if a == 0 || a > maxSeed || a == b || a != daySeed("2026-12-12") {
		t.Fatalf("fröna: %d %d", a, b)
	}
	// 23.30 UTC den 12 december är 00.30 den 13 i Sverige.
	if d := dayOf(time.Date(2026, 12, 12, 23, 30, 0, 0, time.UTC)); d != "2026-12-13" {
		if _, err := time.LoadLocation("Europe/Stockholm"); err == nil {
			t.Errorf("datumet: %s", d)
		}
	}
	for day, ok := range map[string]bool{"2026-12-12": true, "2026-1-2": false, "x": false, "2026-12-12T": false} {
		if validDay(day) != ok {
			t.Errorf("validDay(%q) = %v", day, !ok)
		}
	}
}

// Dagens torn har dagens frö i varje vandring, också efter den första, och
// säger datumet i läget och utfallet.
func TestDailyTowerKeepsSeed(t *testing.T) {
	d, _, err := loadData("data")
	if err != nil {
		t.Fatal(err)
	}
	day := "2026-12-12"
	g := NewGame(d, Config{SunMax: 10, TurnTime: time.Hour, MinPlayers: 1, Walkin: true, Daily: day, Seed: daySeed(day), TowerName: -1})
	if g.seed != daySeed(day) {
		t.Fatalf("lobbyn: frö %d, vill ha %d", g.seed, daySeed(day))
	}
	for i := range 3 {
		g.seedWandering()
		if g.seed != daySeed(day) || g.nextSeed != daySeed(day) {
			t.Fatalf("vandring %d: frö %d, nästa %d", i+1, g.seed, g.nextSeed)
		}
	}
	if s := g.Status(); s.Daily != day {
		t.Errorf("läget: %+v", s)
	}
	g.keepOutcomes = true
	g.noteOutcome(nil)
	if o := g.TakeOutcomes(); len(o) != 1 || o[0].Daily != day {
		t.Errorf("utfallet: %+v", o)
	}
	// Ett vanligt torn slumpar nästa frö.
	g2 := NewGame(d, Config{SunMax: 10, TurnTime: time.Hour, MinPlayers: 1, Seed: 7, TowerName: -1})
	g2.seedWandering()
	if g2.seed != 7 || g2.nextSeed == 7 && g2.nextSeed == daySeed(day) {
		t.Errorf("vanligt torn: %d %d", g2.seed, g2.nextSeed)
	}
}

// Saltet ändrar dagens frö, och sparas så att det gäller hela dagen också
// efter en omstart (docs/missbruk.md, steg 5).
func TestDaySalt(t *testing.T) {
	defer func(s string) { daySalt = s }(daySalt)
	day := "2026-12-12"
	daySalt = ""
	plain := daySeed(day)
	dir := t.TempDir()
	s1, err := loadDaySalt(dir)
	if err != nil {
		t.Fatal(err)
	}
	s2, _ := loadDaySalt(dir)
	if s1 != s2 || !validKey(s1) {
		t.Fatalf("saltet sparades inte: %q %q", s1, s2)
	}
	daySalt = s1
	if salted := daySeed(day); salted == plain || salted == 0 || salted > maxSeed {
		t.Fatalf("med salt: %d, utan: %d", salted, plain)
	}
}

// Ett frö som spelledaren väljer märks, ett slumpat inte, och dagens frö
// står inte i utfallet.
func TestOwnSeed(t *testing.T) {
	g := testGame(t)
	g.SetNextSeed(12345)
	g.mu.Lock()
	g.seedWandering()
	own := g.ownSeed
	g.seedWandering()
	again := g.ownSeed
	g.mu.Unlock()
	if !own || again {
		t.Fatalf("valt %v, nästa %v", own, again)
	}
	g.SetNextSeed(0) // slumpa
	g.mu.Lock()
	g.seedWandering()
	g.mu.Unlock()
	if g.ownSeed {
		t.Fatal("ett slumpat frö räknades som valt")
	}
}
