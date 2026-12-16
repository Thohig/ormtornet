package main

import "testing"

// eastRoom ställer p i mitten med en dörr österut till ett rum som finns
// men som ingen har gått i, med fällan trap (eller ingen).
func eastRoom(g *Game, p *Player, trap string) (int, int, *Room) {
	x, y := g.center(), g.center()
	r := putInRoom(g, p, x, y)
	r.Doors = [4]bool{false, true, false, false}
	e := g.reveal(x+1, y)
	// Inget kort ur rummens lek: källan eller boet skulle ändra livet.
	e.Kind, e.Event, e.Mark, e.Walked, e.card, e.spring = "rum", trap, "", false, "", 0
	e.Doors = [4]bool{false, false, false, true}
	g.monsters = nil
	return x, y, e
}

// Källan i rummens lek: den som går in först och har liv att vinna
// dricker två liv; den som har fullt låter den porla kvar.
func TestSpring(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	_, _, east := eastRoom(g, p, "")
	east.card, east.Walked = cardSpring, false
	p.HP = 1
	g.move(p, East, 0)
	if p.HP != 3 || east.spring != 0 {
		t.Fatalf("liv %d, källan %d", p.HP, east.spring)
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

// Fällorna visar sig: nästa fälla var och en kliver in i syns i tid, och
// man kliver förbi. Rummen bakom dörrarna kommer inte med på kartan
// (docs/bara-det-egna.md).
func TestTrapsShow(t *testing.T) {
	g, a, b := startTwo(t)
	p, o := a.player, b.player
	x, y, east := eastRoom(g, p, "pilar")
	putInRoom(g, o, 0, 0)
	if !g.eventPossible("visar") || !g.runTowerEvent("visar") {
		t.Fatal("fällorna visade sig inte")
	}
	if !p.trapSight || !o.trapSight || g.eventPossible("visar") {
		t.Fatal("alla väntar inte på nästa fälla")
	}
	if p.known[y][x+1] || east.Mark != "" {
		t.Fatal("rummet bakom dörren kom med på kartan")
	}
	if !hasEventCard(p, "fallor_visar") || !hasEventCard(o, "fallor_visar") {
		t.Fatal("alla fick inte kortet")
	}
	hp := p.HP
	g.move(p, East, 0)
	if p.HP != hp || p.trapSight {
		t.Fatalf("fällan slog till: liv %d av %d", p.HP, hp)
	}
	// Bara nästa fälla.
	g.trigger(p, g.data.trap("pilar"), 0)
	if p.HP == hp {
		t.Fatal("också den andra fällan syntes")
	}
}

// Den varma vägen: värmen känns två rum längre bort i några rundor, utan
// riktning, och AI:n får ingen ledtråd.
func TestWarmWay(t *testing.T) {
	g, a, b := startTwo(t)
	a.player.bot = &botBrain{pers: &g.data.AI.Personligheter[0]}
	putInRoom(g, a.player, 0, g.center())
	putInRoom(g, b.player, g.size-1, g.center())
	reach := g.warmReach(b.player)
	if !g.runTowerEvent("varm") {
		t.Fatal("golvet blev inte varmt")
	}
	if !hasEventCard(a.player, "varm_vag") || !hasEventCard(b.player, "varm_vag") {
		t.Fatal("alla kände inte värmen")
	}
	if a.player.bot.hasHint {
		t.Fatal("AI:n fick veta var kammaren ligger")
	}
	if got := g.warmReach(b.player); got != reach+2 {
		t.Fatalf("värmen når %d rum, förut %d", got, reach)
	}
	if g.eventPossible("varm") {
		t.Fatal("den varma vägen kan hända medan den varar")
	}
	g.round = g.warmRoad
	if got := g.warmReach(b.player); got != reach {
		t.Fatalf("värmen når %d rum efteråt", got)
	}
	g.level = 2
	if !g.eventPossible("varm") {
		t.Fatal("den varma vägen kan inte hända på nivå 2")
	}
}

// Gången öppnar en dörr åt kammarens håll från rummet där någon står.
func TestPassage(t *testing.T) {
	g, a, b := startTwo(t)
	p := a.player
	cx, cy := g.chamber()
	x, y := cx-2, cy
	r := putInRoom(g, p, x, y)
	r.Doors = [4]bool{true, false, true, false}
	putInRoom(g, b.player, cx, cy)
	g.monsters = nil
	if !g.runTowerEvent("gang") {
		t.Fatal("ingen gång öppnade sig")
	}
	if !r.Doors[East] || !g.rooms[y][x+1].Doors[West] || !g.rooms[y][x+1].Revealed {
		t.Fatalf("dörrarna %v", r.Doors)
	}
	if !hasEventCard(p, "gang") {
		t.Fatal("hen som stod där fick inget kort")
	}
	if hasEventCard(b.player, "gang") {
		t.Fatal("den andra hörde gången")
	}
}

// En varelse som någon har stridit mot i tre rundor drar sig undan till
// ett rum som ingen har gått i, och striden är slut.
func TestCreatureWithdraws(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	x, y, _ := eastRoom(g, p, "")
	g.addMonster(&g.data.Monster.Typer[0], x, y)
	m := g.monsterAt(x, y)
	m.fightRounds, m.lastFight = 2, g.round
	if g.eventPossible("undan") {
		t.Fatal("varelsen drar sig undan efter två rundor")
	}
	m.fightRounds = 3
	hp := m.HP - 1
	m.HP = hp
	if !g.runTowerEvent("undan") {
		t.Fatal("varelsen drog sig inte undan")
	}
	if g.monsterAt(x, y) != nil || m.HP != hp || m.fightRounds != 0 {
		t.Fatalf("varelsen står i (%d, %d) med %d liv", m.X, m.Y, m.HP)
	}
	if r := &g.rooms[m.Y][m.X]; r.Walked || g.playerIn(m.X, m.Y) {
		t.Fatal("varelsen drog sig undan till ett rum där någon har gått")
	}
	if !hasEventCard(p, "undan") {
		t.Fatal("hen som stred fick inget kort")
	}
}
