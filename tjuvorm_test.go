package main

import (
	"strings"
	"testing"
)

// thiefSetup är fightSetup med en tjuvorm, i ett rum med dörr åt öster.
func thiefSetup(t *testing.T, playerHits, monsterHits bool) (*Game, *Player, *Monster) {
	g, a, _, m := fightSetup(t, playerHits, monsterHits)
	p := a.player
	m.Type, m.HP = "tjuvorm", 3
	r := &g.rooms[p.Y][p.X]
	r.Kind, r.Doors = "rum", [4]bool{}
	r.Doors[East] = true
	n := g.reveal(p.X+1, p.Y)
	n.Kind, n.Event, n.card, n.blocked, n.Doors[West] = "rum", "", "", 0, true
	return g, p, m
}

// Tjuvormen tar guld och inte liv, flyr och går att få guldet tillbaka av.
func TestThiefStealsAndFlees(t *testing.T) {
	g, p, m := thiefSetup(t, false, true)
	p.Treasure = 40
	hp := p.HP
	g.duel(p, m)
	if p.Treasure != 25 || m.loot != 15 || p.HP != hp {
		t.Fatalf("efter stölden: guld %d, byte %d, liv %d av %d", p.Treasure, m.loot, p.HP, hp)
	}
	if e := p.goldLog[len(p.goldLog)-1]; e.kind != "stulet" || e.amount != -15 {
		t.Fatalf("guldboken fick %+v", e)
	}
	g.hearing = true
	g.thievesFlee()
	if m.X != p.X+1 || m.Y != p.Y {
		t.Fatalf("tjuvormen står i %d,%d och vandraren i %d,%d", m.X, m.Y, p.X, p.Y)
	}
	if h := strings.Join(p.heard, " "); !strings.Contains(h, g.data.Riktningar[East]) {
		t.Fatalf("vandraren fick inte veta åt vilket håll: %q", h)
	}
	g.defeat(p, m)
	if p.Treasure != 25+15+g.data.monsterType("tjuvorm").Guld {
		t.Fatalf("guldet kom inte tillbaka: %d", p.Treasure)
	}
}

// Den tar inte mer än man har, och utan väg ut stannar den.
func TestThiefTakesWhatThereIs(t *testing.T) {
	g, p, m := thiefSetup(t, false, true)
	p.Treasure = 6
	g.rooms[p.Y][p.X].Doors[East] = false
	g.duel(p, m)
	g.thievesFlee()
	if p.Treasure != 0 || m.loot != 6 || m.X != p.X || m.flees {
		t.Fatalf("guld %d, byte %d, plats %d, flyr %v", p.Treasure, m.loot, m.X, m.flees)
	}
}

// Den som inte bär guld anfalls aldrig.
func TestThiefLeavesThePoorAlone(t *testing.T) {
	g, p, m := thiefSetup(t, false, true)
	p.Treasure = 0
	m.rage = g.round
	if l := g.lynne(m, p); l != 0 {
		t.Fatalf("lynne %d mot en vandrare utan guld", l)
	}
	hp := p.HP
	g.duel(p, m)
	if p.HP != hp || m.loot != 0 || m.flees {
		t.Fatalf("liv %d av %d, byte %d, flyr %v", p.HP, hp, m.loot, m.flees)
	}
}

// Dör båda i samma slag ligger också det stulna guldet kvar i rummet.
func TestThiefLootStaysWithTheDead(t *testing.T) {
	g, p, m := thiefSetup(t, true, true)
	m.loot = 30
	p.Status = statusDead
	g.defeat(p, m)
	sum := 0
	for _, l := range g.rooms[p.Y][p.X].gold {
		sum += l.gold
	}
	if want := 30 + g.data.monsterType("tjuvorm").Guld; sum != want {
		t.Fatalf("%d guld i rummet, väntade %d", sum, want)
	}
}

// En AI-spelare som har blivit bestulen går efter tjuvormen i rummet bredvid.
func TestBotChasesTheThief(t *testing.T) {
	g, p, m := thiefSetup(t, false, true)
	p.robbedBy = m.ID
	room := roomView{X: p.X, Y: p.Y}
	room.D[East] = true
	bm := &botMap{monsters: map[pos]monsterView{{p.X + 1, p.Y}: {ID: m.ID}}}
	if d, ok := g.botAfterThief(p, bm, room); !ok || d != East {
		t.Fatalf("gick åt %v (%v)", d, ok)
	}
	p.robbedBy = 0
	if _, ok := g.botAfterThief(p, bm, room); ok {
		t.Fatal("jagade utan att ha blivit bestulen")
	}
}
