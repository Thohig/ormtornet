package main

import "testing"

// wakeBeside ställer p i kammaren med en vakna-lek, och gör grannrummen
// till kända, tomma rum.
func wakeBeside(g *Game, p *Player) []*Room {
	cx, cy := g.chamber()
	g.reveal(cx, cy)
	p.X, p.Y = cx, cy
	g.deck = []string{"vaknar"}
	var rooms []*Room
	for d := North; d <= West; d++ {
		x, y := cx+dirDX[d], cy+dirDY[d]
		r := g.reveal(x, y)
		r.Kind, r.Event, r.card, r.Walked = "rum", "", "", true
		if m := g.monsterAt(x, y); m != nil {
			g.removeMonster(m)
		}
		rooms = append(rooms, r)
	}
	return rooms
}

// Näven som väcker ormen gäller kammaren: i rummet man kastas ut i rörs
// varken skålen, gömstället eller kistan.
func TestTakeStopsWhenThrownOut(t *testing.T) {
	for _, what := range []string{"skal", "gomstalle", "kistan"} {
		g, a, b := startTwo(t)
		p := a.player
		putInRoom(g, b.player, 1, 4)
		rooms := wakeBeside(g, p)
		p.HP, p.Treasure = 7, 40
		for _, r := range rooms {
			switch what {
			case "skal":
				r.bowl = 30
			case "gomstalle":
				r.hide = true
			case "kistan":
				r.chest = 40
			}
		}
		step(g, a, b, actTake, actWait)
		if cx, cy := p.X, p.Y; g.isChamber(cx, cy) || g.wakes == 0 {
			t.Fatal("ormen kastade inte ut vandraren")
		}
		for _, e := range p.goldLog {
			if e.kind != "ormen" {
				t.Errorf("%s: guldet ändrades i rummet hen kastades ut i: %+v", what, e)
			}
		}
	}
}

// Den som kastas ut före sin tur gör inte sitt drag i rummet hen hamnar i.
func TestThrownOutLosesTheMove(t *testing.T) {
	for range 20 {
		g, a, b := startTwo(t)
		pa, pb := a.player, b.player
		wakeBeside(g, pa)
		pb.X, pb.Y = pa.X, pa.Y
		pa.HP, pb.HP = 7, 7
		cx, cy := pa.X, pa.Y
		g.clearMoves()
		pa.Action, pb.Action = actTake, "E"
		g.playTurn(pa)
		x, y := pb.X, pb.Y
		if abs(x-cx)+abs(y-cy) != 1 {
			t.Fatalf("Bo kastades ut till (%d, %d)", x, y)
		}
		g.playTurn(pb)
		if pb.X != x || pb.Y != y {
			t.Fatal("Bo gick vidare från rummet hen kastades ut i")
		}
		g.clearMoves() // nästa runda går hen som vanligt
		if pb.thrown {
			t.Fatal("Bo är fortfarande utkastad nästa runda")
		}
	}
}

// Den som klättrar upp i ett rum ingen har gått i vänder dess kort.
func TestLeaveCellarFlipsTheCard(t *testing.T) {
	up := func(card string) (*Game, *Player, *Room, int) {
		g, a, _ := startTwo(t)
		p := a.player
		putInRoom(g, p, 4, 4)
		for y := range g.size {
			for x := range g.size {
				r := g.reveal(x, y)
				if r.Kind == "rum" {
					r.Walked, r.Event, r.card = false, "", card
				}
			}
		}
		g.monsters = nil
		p.Treasure = 0
		deck := g.deckLeft()
		g.leaveCellar(p)
		return g, p, &g.rooms[p.Y][p.X], deck
	}
	if _, p, r, _ := up(cardGold); p.Treasure == 0 || r.card != "" {
		t.Errorf("guldet vändes inte: %d guld, kortet %q", p.Treasure, r.card)
	}
	if _, _, r, _ := up(cardChest); r.chest == 0 {
		t.Error("kistan försvann")
	}
	if g, p, r, deck := up(cardHatch); p.Cellar > 0 || r.card != "" || g.deckLeft() != deck+1 {
		t.Errorf("falluckan: valven %d, kortet %q, leken %d av %d", p.Cellar, r.card, g.deckLeft(), deck+1)
	}
}

// Kammarens nya rum syns inte på kartan förrän man går dit, inte ens för
// den som har varit i rummet förut.
func TestMovedChamberIsHidden(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	g.data.Ormen.Spridning = 1 // också ett litet torn har någonstans att flytta den
	putInRoom(g, pa, 4, 1)
	for y := range g.size {
		for x := range g.size {
			g.reveal(x, y)
			pa.known[y][x] = true
		}
	}
	at := func(p *Player, x, y int) string {
		for _, r := range g.stateFor(p).Rooms {
			if r.X == x && r.Y == y {
				return r.K
			}
		}
		return ""
	}
	for range 3 { // också när ormen flyttar igen
		ox, oy := g.chamber()
		g.moveChamber()
		nx, ny := g.chamber()
		if nx == ox && ny == oy {
			t.Fatal("kammaren flyttade inte")
		}
		if pa.X == nx && pa.Y == ny {
			continue
		}
		if k := at(pa, nx, ny); k != "rum" {
			t.Fatalf("den nya kammaren syns som %q", k)
		}
		if k := at(pa, ox, oy); k != "rum" {
			t.Fatalf("den gamla kammaren syns som %q", k)
		}
		if k := at(pb, nx, ny); k != "" {
			t.Fatalf("Bo ser ett rum hen inte känner: %q", k)
		}
	}
	nx, ny := g.chamber()
	x, y := pa.X, pa.Y
	pa.X, pa.Y = nx, ny
	if k := at(pa, nx, ny); k != "kammare" {
		t.Fatalf("i kammaren syns %q", k)
	}
	pa.X, pa.Y = x, y
	if k := at(pa, nx, ny); k != "kammare" {
		t.Fatalf("den som har hittat kammaren ser %q", k)
	}
}

// Pilgrimens anfall är ingen strid: ormen märker inget. Slår den andra blir
// det en strid som vanligt.
func TestPilgrimDoesNotStirTheSerpent(t *testing.T) {
	g, a, b := fightReady(t)
	g.cfg.Classes = true
	a.player.classID = "pilgrim"
	step(g, a, b, actAttack, actWait)
	if n := wakeCards(g); n != 0 || b.player.attackedBy != 0 {
		t.Fatalf("%d vakna-kort, anfallen av %d", n, b.player.attackedBy)
	}
	step(g, a, b, actAttack, actAttack)
	if n := wakeCards(g); n != 1 || a.player.HP >= g.maxHP(a.player) || b.player.HP != g.maxHP(b.player) {
		t.Fatalf("%d vakna-kort, liv %d och %d", n, a.player.HP, b.player.HP)
	}
	// AI-spelaren som är pilgrim väljer ingen att anfalla.
	a.player.bot = &botBrain{pers: &g.data.AI.Personligheter[0]}
	if g.botFoe(a.player) != nil {
		t.Fatal("AI-pilgrimen vill anfalla")
	}
}

// AI-spelarna börjar nästa vandring utan minnen av den förra.
func TestBotsForgetTheLastWandering(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	pers := &g.data.AI.Personligheter[0]
	p.bot = &botBrain{pers: pers, hasHint: true, lures: []botLure{{}}, blocked: map[pos]int{{4, 4}: 27},
		seen: map[int]botSeen{2: {x: 1, y: 1, round: 25}}, warm: map[pos]warmObs{{1, 1}: {}}}
	p.dowsed, p.did, p.hit = map[int]bool{5: true}, actAttack, true
	g.placeAtCorner(p)
	if b := p.bot; b.pers != pers || b.hasHint || b.lures != nil || b.blocked != nil || b.seen != nil || b.warm != nil {
		t.Fatalf("minnena är kvar: %+v", b)
	}
	if p.dowsed != nil || p.did != "" || p.hit {
		t.Fatal("slagrutan eller figuren minns förra vandringen")
	}
}

// Medan fällorna sover ligger gillret kvar, och slår till efteråt. En fälla
// ur leken klickar bara.
func TestSnareSleepsWithTheTraps(t *testing.T) {
	g, a, b := startTwo(t)
	p, o := a.player, b.player
	r := putInRoom(g, o, 4, 3)
	r.snare = snare{trap: "pilar", by: p.ID}
	hp := o.HP
	g.trapsSleep = g.round
	g.springSnare(o)
	g.turnCard(o, r, cardTrap, false)
	if r.snare.trap == "" || o.HP != hp || o.Stuck+o.Cellar+o.Poison+o.Dark != 0 || o.X != 4 || o.Y != 3 {
		t.Fatalf("en fälla slog till medan de sov: %+v, liv %d", r.snare, o.HP)
	}
	g.round++
	g.springSnare(o)
	if r.snare.trap != "" || o.HP == hp {
		t.Fatal("gillret vaknade inte")
	}
}
