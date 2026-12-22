package main

import (
	"slices"
	"strings"
	"testing"
)

// Rökpulvret tar inte slut när den som flyr sitter fast eller möter ett ras.
func TestSmokeIsKeptWhenStuck(t *testing.T) {
	for _, stuck := range []bool{true, false} {
		g, a, _ := startTwo(t)
		p := a.player
		openRoom(g, p, 4, 3)
		g.give(p, "rokpulver")
		if stuck {
			p.Stuck = 2
		} else {
			g.rooms[2][4].blocked = 3
		}
		if g.smoke(p, North) || p.has("rokpulver") == nil {
			t.Errorf("fast %v: pulvret gick åt utan flykt", stuck)
		}
		p.Stuck, g.rooms[2][4].blocked = 0, 0
		if !g.smoke(p, North) || p.has("rokpulver") != nil {
			t.Error("pulvret verkade inte när vägen var fri")
		}
	}
}

// Kistan går inte att bända upp medan en varelse i rummet slåss.
func TestChestWaitsForTheFight(t *testing.T) {
	for _, fight := range []bool{true, false} {
		g, a, b := startTwo(t)
		p := a.player
		p.HP = 99
		g.monsters = nil
		openRoom(g, p, 4, 3)
		putInRoom(g, b.player, 1, 1)
		r := &g.rooms[3][4]
		r.chest = 40
		if fight {
			g.monsters = []*Monster{{ID: 7, Type: g.data.Monster.Typer[0].ID, X: 4, Y: 3, HP: 50}}
		}
		step(g, a, b, actTake, actWait)
		if opened := r.chest < 40; opened == fight {
			t.Errorf("strid %v: kistan har %d guld kvar", fight, r.chest)
		}
	}
}

// Gillrade fällor och källor följer inte med in i ormens nya kammare.
func TestNewChamberHasNoSnare(t *testing.T) {
	g, _, _ := startTwo(t)
	g.data.Ormen.Spridning = 2
	for y := range g.size {
		for x := range g.size {
			g.rooms[y][x].snare, g.rooms[y][x].spring = snare{trap: "pilar", by: 1}, 2
		}
	}
	ox, oy := g.chamber()
	g.moveChamber()
	x, y := g.chamber()
	if x == ox && y == oy {
		t.Fatal("kammaren flyttade inte")
	}
	if r := &g.rooms[y][x]; r.snare != (snare{}) || r.spring != 0 {
		t.Fatalf("kammaren har kvar %+v och källan %d", r.snare, r.spring)
	}
}

// Kastkniven kastas också mot den döde som reser sig och mot ynglet ur
// ägget.
func TestKnifeMeetsWhatRises(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	g.monsters = nil
	r := putInRoom(g, p, 4, 3)
	r.fell = []string{"Sigge"}
	g.give(p, "kastkniv")
	if !g.runTowerEvent("doden") || p.has("kastkniv") != nil {
		t.Error("kniven kastades inte mot den döde")
	}

	g.monsters = nil
	r.fell = nil
	g.give(p, "kastkniv")
	g.give(p, "agg")
	g.turnItem(p, p.has("agg"), g.data.itemType("agg"))
	if p.has("kastkniv") != nil {
		t.Error("kniven kastades inte mot ynglet")
	}
}

// Tornet drar aldrig in någon till ett rum som ingen har gått i, fast
// kartbiten visar det.
func TestPullSpotNeedsWalkedRoom(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	g.monsters = nil
	for y := range g.size {
		for x := range g.size {
			r := g.reveal(x, y)
			r.Walked, r.Doors = false, [4]bool{true, true, true, true}
			p.known[y][x] = true
		}
	}
	if x, y, ok := g.pullSpot(p); ok {
		t.Fatalf("hamnade i (%d, %d), där ingen har gått", x, y)
	}
	for y := range g.size {
		for x := range g.size {
			g.rooms[y][x].Walked = true
		}
	}
	if _, _, ok := g.pullSpot(p); !ok {
		t.Fatal("inget rum fast alla är gångna")
	}
}

// Myntet som blir kvar av pendeln fogas ihop med ett rep i väskan, och
// väskan med dubbel botten säger inget när inget blir kvar.
func TestPendulumAndBag(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	room := putInRoom(g, p, 4, 3)
	g.give(p, "rep")
	g.give(p, "mynt_hal")
	g.combine(p)
	g.give(p, "rep")
	for range 3 {
		g.pendulum(p, room)
	}
	if ids := g.itemIDs(p); !slices.Equal(ids, []string{"pendel"}) {
		t.Errorf("väskan har %v", ids)
	}

	g.give(p, "vaska")
	p.roundCards = nil
	if got := g.hiddenShare(p, 1); got != 1 || len(p.roundCards) != 0 {
		t.Errorf("en förlust på 1 blev %d, med %d kort", got, len(p.roundCards))
	}
	if got := g.hiddenShare(p, 5); got != 3 || len(p.roundCards) == 0 {
		t.Errorf("en förlust på 5 blev %d, med %d kort", got, len(p.roundCards))
	}
}

// Önskningarna ändrar inte tornet: samma frö ger samma kammare, portar och
// lek.
func TestWishesDoNotChangeTheTower(t *testing.T) {
	for seed := uint64(1); seed <= 10; seed++ {
		play := func(wishA, wishB string) *Game {
			g, a, b := classGame(t)
			g.Wish(a, wishA)
			g.Wish(b, wishB)
			g.nextSeed = seed
			g.startGame()
			return g
		}
		g := play("", "")
		for _, w := range [][2]string{{"tjuv", ""}, {"tjuv", "tjuv"}, {"pilgrim", "kartritare"}} {
			h := play(w[0], w[1])
			gx, gy := g.chamber()
			hx, hy := h.chamber()
			if gx != hx || gy != hy || !slices.Equal(g.roomDeck, h.roomDeck) || !slices.Equal(g.deck, h.deck) ||
				g.players[0].Corner != h.players[0].Corner {
				t.Fatalf("frö %d: önskningarna %v gav ett annat torn", seed, w)
			}
		}
	}
}

// Att ta fram sitt eget gömda guld är inte ens största fångst.
func TestOwnHiddenGoldIsNoHaul(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	p.goldLog = []goldEntry{
		{round: 1, kind: "skal", amount: 10, total: 10, vars: []string{"rum", "ett rum"}},
		{round: 8, kind: "hamtat", amount: 50, total: 60},
	}
	text := ""
	for _, s := range g.goldStory(p, resultView{Name: p.Name, Status: statusOut, Treasure: 60}) {
		text += s.Text + " "
	}
	for _, s := range g.data.Texter["gb_storst"] {
		if strings.Contains(text, s) {
			t.Fatalf("en enda fångst och ändå %q: %s", s, text)
		}
	}
}
