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

// Rummen bakom dörrarna finns oftast inte när Fällorna visar sig kommer.
// Händelsen kan ändå hända: den skapar rummen, som Kartritaren ser in i
// dem, utan att de kommer med på kartan.
func TestTrapsShowBuildsRooms(t *testing.T) {
	g, a, b := startTwo(t)
	b.player.Status = statusOut
	p := a.player
	putInRoom(g, p, 2, 2)
	behind := g.unwalkedDoors(p)
	for _, q := range behind {
		r := &g.rooms[q.y][q.x]
		r.Revealed, r.Event, r.Mark = false, "", ""
	}
	if len(behind) == 0 {
		t.Skip("inga dörrar ut ur rummet")
	}
	if g.anyHiddenTrap() || !g.trapsCanShow() {
		t.Fatal("händelsen kan inte hända fast rummen bakom dörrarna är okända")
	}
	g.revealBehindDoors()
	for _, q := range behind {
		if !g.rooms[q.y][q.x].Revealed {
			t.Fatalf("rummet %v skapades inte", q)
		}
		if p.known[q.y][q.x] {
			t.Fatalf("rummet %v kom med på kartan", q)
		}
	}
}

// Den varma vägen säger åt alla åt vilket håll kammaren ligger, och AI:n
// letar åt det hållet. Från nivå 2 händer den inte.
func TestWarmWay(t *testing.T) {
	g, a, b := startTwo(t)
	a.player.bot = &botBrain{pers: &g.data.AI.Personligheter[0]}
	putInRoom(g, a.player, 0, g.center())
	putInRoom(g, b.player, g.size-1, g.center())
	if !g.runTowerEvent("varm") {
		t.Fatal("golvet blev inte varmt")
	}
	if !hasEventCard(a.player, "varm_vag") || !hasEventCard(b.player, "varm_vag") {
		t.Fatal("alla kände inte värmen")
	}
	cx, cy := g.chamber()
	if !a.player.bot.hasHint || a.player.bot.hint != [2]int{cx, cy} {
		t.Fatal("AI:n vet inte åt vilket håll kammaren ligger")
	}
	g.level = 2
	if g.eventPossible("varm") {
		t.Fatal("den varma vägen kan hända på nivå 2")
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
