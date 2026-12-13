package main

import (
	"strings"
	"testing"
)

// hasEventCard är sant när vandraren fick händelsens spelkort.
func hasEventCard(p *Player, bild string) bool {
	for _, c := range p.roundCards {
		if c.Slag == "handelse" && c.Bild == bild {
			return true
		}
	}
	return false
}

// Varje händelse gör det den ska, och alla inne får ett spelkort.
func TestTowerEvents(t *testing.T) {
	t.Run("guld", func(t *testing.T) {
		g, a, _ := startTwo(t)
		g.runTowerEvent("guld")
		n := 0
		for y := range g.size {
			for x := range g.size {
				n += g.rooms[y][x].loose
			}
		}
		e := g.data.towerEvent("guld")
		if n < e.GuldMin || n > e.GuldMax || !hasEventCard(a.player, "spricka") {
			t.Fatalf("%d guld i tornet", n)
		}
	})
	t.Run("ljus", func(t *testing.T) {
		g, a, _ := startTwo(t)
		p := a.player
		p.Dark = 3
		g.runTowerEvent("ljus")
		if p.Dark != 0 || g.lightRounds == 0 {
			t.Fatalf("mörker %d, ljus %d", p.Dark, g.lightRounds)
		}
		putInRoom(g, p, 4, 3)
		g.trigger(p, g.data.trap("morker"), 0)
		if p.Dark != 0 {
			t.Fatal("mörkret bet trots ljuset")
		}
	})
	t.Run("ras", func(t *testing.T) {
		g, a, _ := startTwo(t)
		p := a.player
		putInRoom(g, p, 4, 3) // det enda rum någon har gått i
		g.rooms[3][4].Walked = true
		if !g.runTowerEvent("ras") || g.rooms[3][4].blocked == 0 || p.Cellar == 0 {
			t.Fatalf("raset: stängt %d, källaren %d", g.rooms[3][4].blocked, p.Cellar)
		}
	})
	t.Run("doden", func(t *testing.T) {
		g, _, _ := startTwo(t)
		if g.eventPossible("doden") {
			t.Fatal("den döde vandrar fast ingen har dött")
		}
		g.reveal(2, 4).fell = []string{"Bo"}
		if !g.runTowerEvent("doden") || g.monsterAt(2, 4) == nil {
			t.Fatal("ingen varelse där Bo dog")
		}
	})
	t.Run("klockslag", func(t *testing.T) {
		g, a, _ := startTwo(t)
		p := a.player
		cx, cy := g.chamber()
		g.reveal(cx, cy)
		p.X, p.Y = cx, cy
		sun := g.sun
		g.runTowerEvent("klockslag")
		if g.sun != sun-1 || !p.safeDraw {
			t.Fatalf("solen %d -> %d, säker näve %v", sun, g.sun, p.safeDraw)
		}
	})
}

// Klockan stannar, draget och det som klirrar.
func TestTowerEventsMore(t *testing.T) {
	t.Run("stannar", func(t *testing.T) {
		g, a, _ := startTwo(t)
		if g.eventPossible("stannar") {
			t.Fatal("klockan stannar fast solen är full")
		}
		g.sun = g.sunMax - 3
		if !g.runTowerEvent("stannar") || g.sun != g.sunMax-2 || !hasEventCard(a.player, "klocka_stilla") {
			t.Fatalf("solen %d av %d", g.sun, g.sunMax)
		}
	})
	t.Run("klirrar", func(t *testing.T) {
		g, a, b := startTwo(t)
		if g.eventPossible("klirrar") {
			t.Fatal("det klirrar fast ingen bär något")
		}
		putInRoom(g, a.player, 2, 2)
		putInRoom(g, b.player, 4, 4)
		a.player.Treasure, b.player.Treasure = 40, 10
		if !g.runTowerEvent("klirrar") {
			t.Fatal("inget klirr")
		}
		e := g.data.towerEvent("klirrar")
		ca, cb := a.player.roundCards[len(a.player.roundCards)-1], b.player.roundCards[len(b.player.roundCards)-1]
		if ca.Text != e.Har[0] || !strings.Contains(cb.Text, g.hornToward(4, 4, 2, 2)) {
			t.Fatalf("texterna: %q / %q", ca.Text, cb.Text)
		}
	})
}

// Den glömda packningen och brevet under dörren.
func TestTowerEventsFound(t *testing.T) {
	t.Run("packning", func(t *testing.T) {
		g, a, _ := startTwo(t)
		if !g.runTowerEvent("packning") || !hasEventCard(a.player, "packning") {
			t.Fatal("ingen packning")
		}
		n := 0
		for y := range g.size {
			for x := range g.size {
				for _, id := range g.rooms[y][x].items {
					if it := g.data.itemType(id); it != nil && !it.Forbannad && !it.Brev {
						n++
					}
				}
			}
		}
		if n != 1 {
			t.Fatalf("%d föremål i tornet", n)
		}
	})
	t.Run("brev", func(t *testing.T) {
		g, a, b := startTwo(t)
		putInRoom(g, a.player, 2, 2)
		putInRoom(g, b.player, 4, 4)
		if !g.runTowerEvent("brev") {
			t.Fatal("inget brev")
		}
		got := 0
		for _, p := range []*Player{a.player, b.player} {
			for _, c := range p.roundCards {
				if c.Slag == "brev" {
					got++
					if !hasEventCard(p, "brev_dorr") {
						t.Fatal("brevet kom utan händelsens kort")
					}
				}
			}
		}
		if got != 1 {
			t.Fatalf("%d fick ett brev", got)
		}
	})
}

// Tornet sluter sig och ynglet ur väggen.
func TestTowerEventsShut(t *testing.T) {
	t.Run("yngel", func(t *testing.T) {
		g, a, b := startTwo(t)
		x, y := 4, 4
		if g.isChamber(x, y) {
			x = 3
		}
		putInRoom(g, a.player, x, y)
		putInRoom(g, b.player, x, y)
		if g.eventPossible("yngel") {
			t.Fatal("ynglet kryper fram fast ingen är ensam")
		}
		putInRoom(g, b.player, 1, 0)
		if !g.runTowerEvent("yngel") || g.monsterAt(x, y) == nil || !hasEventCard(a.player, "yngel_vagg") {
			t.Fatal("inget yngel hos den som står längst in")
		}
		if hasEventCard(b.player, "yngel_vagg") {
			t.Fatal("den andra märkte ynglet")
		}
	})
}

// Ormen drömmer och krypen som flyr från kammaren.
func TestTowerEventsSerpent(t *testing.T) {
	t.Run("drommer", func(t *testing.T) {
		g, a, _ := startTwo(t)
		g.buildDeck()
		n := len(g.deck)
		cx, cy := g.chamber()
		g.reveal(cx, cy)
		a.player.X, a.player.Y = cx, cy
		if !g.runTowerEvent("drommer") || len(g.deck) != n+g.data.towerEvent("drommer").Ormkort {
			t.Fatalf("leken %d -> %d", n, len(g.deck))
		}
		e := g.data.towerEvent("drommer")
		text := a.player.roundCards[len(a.player.roundCards)-1].Text
		if text != e.Har[0] && text != e.HarAnnars[0] {
			t.Fatalf("i kammaren: %q", text)
		}
	})
}

// Ett rasat rum går inte att gå in i, och varelser går inte dit heller.
func TestCaveInBlocks(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	putInRoom(g, p, 4, 3)
	g.rooms[3][4].Doors[East] = true
	g.reveal(5, 3).blocked = 2
	g.move(p, East, 0)
	if p.X != 4 {
		t.Fatal("vandraren gick in i det rasade rummet")
	}
}

// I källarvalven, under rummet där något händer, hör man inget, och ingen
// text får stå kvar med {horn} (provspelet 2026-11-25, andra).
func TestTowerEventNotHeardInCellar(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	putInRoom(g, pa, 4, 3)
	putInRoom(g, pb, 1, 1)
	pa.Cellar = 2
	pb.Treasure = 50 // den rikaste: klirret hörs där pb står
	putInRoom(g, pa, 1, 1)
	pa.Cellar = 2
	logs(a)
	g.runTowerEvent("klirrar")
	for _, l := range logs(a) {
		if strings.Contains(l, "{horn}") {
			t.Fatalf("texten har kvar {horn}: %q", l)
		}
	}
}
