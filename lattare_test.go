package main

import "testing"

// eastRoom ställer p i mitten med en dörr österut till ett rum som finns
// men som ingen har gått i, med fällan trap (eller ingen).
func eastRoom(g *Game, p *Player, trap string) (int, int, *Room) {
	x, y := g.center(), g.center()
	r := putInRoom(g, p, x, y)
	r.Doors = [4]bool{false, true, false, false}
	e := g.reveal(x+1, y)
	e.Kind, e.Event, e.Mark, e.Walked = "rum", trap, "", false
	e.Doors = [4]bool{false, false, false, true}
	g.monsters = nil
	return x, y, e
}

// Källan porlar fram nära den som har minst liv, bara hen hör den, och
// den som går in dricker två liv. AI:n går dit före vägen hem.
func TestSpring(t *testing.T) {
	g, a, b := startTwo(t)
	p := a.player
	x, y, east := eastRoom(g, p, "")
	putInRoom(g, b.player, 0, 0)
	p.HP = 1
	p.bot = &botBrain{pers: &g.data.AI.Personligheter[0]}
	if !g.runTowerEvent("kalla") {
		t.Fatal("källan porlade inte")
	}
	if east.spring != 2 {
		t.Fatalf("källan i rummet bredvid har %d liv", east.spring)
	}
	if !hasEventCard(p, "kalla") || hasEventCard(b.player, "kalla") {
		t.Fatal("fel vandrare hörde källan")
	}
	st := g.stateFor(p)
	bm := explore(g.rng, &st, pos{x, y})
	if d, ok := g.botTowardSpring(p, bm, &st); !ok || d != East {
		t.Fatalf("AI:n gick %v %v, ville ha öster", d, ok)
	}
	g.move(p, East, 0)
	if p.HP != 3 || east.spring != 0 {
		t.Fatalf("liv %d, källan %d", p.HP, east.spring)
	}
	p.HP = g.maxHP(p)
	if g.eventPossible("kalla") && b.player.HP >= g.maxHP(b.player) {
		t.Fatal("källan kan porla fast ingen har liv att vinna")
	}
}

// När fällorna sover klickar fällan i ett nytt rum utan att slå till, och
// efteråt slår de till igen.
func TestTrapsAsleep(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	_, _, east := eastRoom(g, p, "pilar")
	if !g.runTowerEvent("somnar") || g.eventPossible("somnar") {
		t.Fatal("fällorna somnade inte")
	}
	g.round++
	hp := p.HP
	g.move(p, East, 0)
	if p.HP != hp || east.Event != "" {
		t.Fatalf("liv %d av %d, fällan %q", p.HP, hp, east.Event)
	}
	g.round = g.trapsSleep + 1
	_, _, east = eastRoom(g, p, "pilar")
	g.move(p, East, 0)
	if p.HP == hp {
		t.Fatal("fällan slog inte till när fällorna hade vaknat")
	}
}

// Fällorna bakom dörrarna får sina tecken och kommer med på kartan, och
// AI:n går runt dem.
func TestTrapsShow(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	p.bot = &botBrain{pers: &g.data.AI.Personligheter[0]}
	x, y, east := eastRoom(g, p, "pilar")
	if !g.eventPossible("visar") || !g.runTowerEvent("visar") {
		t.Fatal("fällorna visade sig inte")
	}
	if east.Mark != g.data.trap("pilar").Tecken || !p.known[y][x+1] || east.Event != "pilar" {
		t.Fatalf("tecknet %q, på kartan %v, fällan %q", east.Mark, p.known[y][x+1], east.Event)
	}
	if p.bot.omenCost(pos{x + 1, y}) == 0 {
		t.Fatal("AI:n går inte runt fällan")
	}
	if g.anyHiddenTrap() {
		t.Fatal("fällan är fortfarande dold")
	}
}
