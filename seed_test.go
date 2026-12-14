package main

import (
	"fmt"
	"strings"
	"testing"
	"time"
)

// fingerprint sammanfattar en vandring: var alla är, vad de bär och hur
// tornet ser ut.
func fingerprint(g *Game) string {
	var b strings.Builder
	fmt.Fprintf(&b, "runda %d, sol %d\n", g.round, g.sun)
	for _, p := range g.players {
		if p != nil {
			fmt.Fprintf(&b, "%s %s %s %d,%d liv %d skatt %d\n", p.Name, p.classID, p.Status, p.X, p.Y, p.HP, p.Treasure)
		}
	}
	for y := range g.rooms {
		for x := range g.rooms[y] {
			if r := &g.rooms[y][x]; r.Revealed {
				fmt.Fprintf(&b, "%d,%d %s %v %s\n", x, y, r.TypeID, r.Doors, r.Event)
			}
		}
	}
	for _, m := range g.monsters {
		fmt.Fprintf(&b, "%s %d,%d %d\n", m.Type, m.X, m.Y, m.HP)
	}
	return b.String()
}

// Samma frö och samma drag ger samma vandring, rum för rum.
func TestSameSeedSameWandering(t *testing.T) {
	for _, seed := range []uint64{1, 42, 123456789} {
		a, _ := simulate(t, 40, seed)
		b, _ := simulate(t, 40, seed)
		if a.seed != seed || b.seed != seed {
			t.Fatalf("fröet blev %d och %d, inte %d", a.seed, b.seed, seed)
		}
		fa, fb := fingerprint(a), fingerprint(b)
		if fa != fb {
			t.Fatalf("frö %d gav olika vandringar:\n%s\n---\n%s", seed, fa, fb)
		}
	}
	x, _ := simulate(t, 40, 7)
	y, _ := simulate(t, 40, 8)
	if fingerprint(x) == fingerprint(y) {
		t.Fatal("två olika frön gav samma vandring")
	}
}

// Fröet från -fro gäller bara den första vandringen.
func TestSeedOnlyForFirstWandering(t *testing.T) {
	g := testGame(t)
	g.nextSeed = 99
	g.seedWandering()
	if g.seed != 99 {
		t.Fatalf("fröet är %d", g.seed)
	}
	g.seedWandering()
	if g.seed == 99 {
		t.Fatal("nästa vandring fick samma frö")
	}
}

// Tornet vet alltid nästa frö. Vandringen tar det och slumpar ett nytt
// till vandringen efter.
func TestNextSeedIsKnownAndUsed(t *testing.T) {
	g := testGame(t)
	if g.nextSeed == 0 || g.nextSeed > maxSeed {
		t.Fatalf("nästa frö är %d", g.nextSeed)
	}
	g.nextSeed = 4242
	g.seedWandering()
	if g.seed != 4242 {
		t.Fatalf("vandringen fick %d", g.seed)
	}
	if g.nextSeed == 0 || g.nextSeed == 4242 {
		t.Fatalf("nästa frö efter vandringen är %d", g.nextSeed)
	}
}

// Samma frö efter en vandring ger samma portar i lobbyn som förut.
func TestSameSeedSameLobby(t *testing.T) {
	a := testGame(t)
	a.nextSeed = 31337
	a.towerForNext()
	b := testGame(t)
	b.nextSeed = 31337
	b.towerForNext()
	if fmt.Sprint(a.corners()) != fmt.Sprint(b.corners()) {
		t.Fatal("samma frö gav olika portar")
	}
}

// Ett frö från -fro märks i den första vandringen, men inte i nästa, som
// har ett slumpat frö.
func TestOwnSeed(t *testing.T) {
	d, _, err := loadData("data")
	if err != nil {
		t.Fatal(err)
	}
	g := NewGame(d, Config{SunMax: 10, TurnTime: time.Hour, MinPlayers: 1, Seed: 12345, TowerName: -1})
	g.mu.Lock()
	g.seedWandering()
	own := g.ownSeed
	g.seedWandering()
	again := g.ownSeed
	g.mu.Unlock()
	if !own || again {
		t.Fatalf("valt %v, nästa %v", own, again)
	}
}
