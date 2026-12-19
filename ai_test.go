package main

import "testing"

// En vilsen AI-spelare med skatt letar sig ut mot portarna, inte in mot
// kammaren.
func TestLostBotHeadsForPorts(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	p.bot = &botBrain{pers: &g.data.AI.Personligheter[0]}
	for y := range g.size {
		for x := range g.size {
			g.rooms[y][x].Revealed, g.rooms[y][x].Walked = false, false
		}
	}
	r := putInRoom(g, p, 2, g.center())
	r.Doors = [4]bool{false, true, false, true} // öster mot mitten, väster mot kanten
	p.Treasure = 10
	if a, _ := g.botDecide(p); a != "W" {
		t.Fatalf("gick %q, ville ha W mot portarna", a)
	}
	p.Treasure = 0
	g.sun = 4 * g.size
	if a, _ := g.botDecide(p); a != "E" {
		t.Fatalf("utan skatt och med gott om tid gick den %q, ville ha E mot kammaren", a)
	}
}

// Livsgränserna följer vandrarens maxliv, så att en försiktig AI-spelare med
// få liv inte vänder redan i porten.
func TestBotLifeLimitFollowsMaxHP(t *testing.T) {
	g := testGame(t)
	// Ett jämnt antal liv, så att hälften går jämnt upp.
	g.base.Regler.Liv = 6
	base := g.base.Regler.Liv
	for _, c := range []struct{ limit, maxHP, want int }{
		{3, base, 3},
		{3, base * 2, 6},
		{3, base / 2, 2},
		{2, base / 2, 1},
		{3, 0, 3},
	} {
		if got := g.botLifeLimit(c.limit, c.maxHP); got != c.want {
			t.Errorf("gräns %d med %d liv gav %d, ville ha %d", c.limit, c.maxHP, got, c.want)
		}
	}
}

// En datorspelare som hör ormen letar åt det hållet, och glömmer det när
// ormen flyttar.
func TestBotFollowsSerpentClues(t *testing.T) {
	g := testGame(t)
	g.AddBots(1)
	var bot *Player
	for _, p := range g.players {
		if p != nil && p.bot != nil {
			bot = p
		}
	}
	bot.bot.hint, bot.bot.hasHint = [2]int{2, 6}, true
	if !bot.bot.hasHint || bot.bot.hint != [2]int{2, 6} {
		t.Fatalf("ledtråden: %+v", bot.bot)
	}
	g.data.Ormen.Spridning = 1 // annars finns ingen annan plats att flytta till
	g.reveal(g.chamber())
	g.moveChamber()
	if bot.bot.hasHint {
		t.Fatal("datorspelaren minns den gamla platsen")
	}
}

// En AI-spelare med ägget går ut innan det kläcks, och en med ormens öga
// som har vänt tar inga fler nävar när den har guld.
func TestBotKnowsEggAndEye(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	p.bot = &botBrain{pers: &g.data.AI.Personligheter[0]}
	g.sun = 4 * g.size
	room := &g.rooms[p.Y][p.X]
	if !room.HasExit {
		t.Fatal("vandraren står inte vid sin port")
	}
	exit := dirLetter[room.Exit]
	g.give(p, "agg")
	p.has("agg").rounds = 11
	if act, _ := g.botDecide(p); act != exit {
		t.Fatalf("med ägget nära att kläckas valde den %q, ville ha %q ut", act, exit)
	}

	p.items = nil
	cx, cy := g.chamber()
	p.X, p.Y = cx, cy
	g.reveal(cx, cy)
	p.known[cy][cx] = true
	p.Treasure = 10
	g.give(p, "ormens_oga")
	p.has("ormens_oga").turned = true
	for range 30 {
		if act, _ := g.botDecide(p); act == actTake {
			t.Fatal("tog en näve fast ormens öga har vänt")
		}
	}
}

// Med tomma händer går AI-spelaren hem ett liv senare, och vid gränsen
// fortsätter den om den har hört ormen nära (docs/modigare-ai.md, steg 1).
func TestBotHurtWithEmptyHands(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	p.bot = &botBrain{pers: &g.data.AI.Personligheter[1]} // den försiktiga, som går hem vid 3 liv
	st := g.stateFor(p)
	limit := g.botLifeLimit(p.bot.pers.GaHemVidLiv, st.MaxHP)
	bm := explore(g.rng, &st, pos{p.X, p.Y})
	st.HP = limit
	p.Treasure = 0
	if !g.botHurt(p, &st, bm) {
		t.Fatal("fortsätter vid gränsen fast kammaren är okänd")
	}
	p.bot.hint, p.bot.hasHint = [2]int{p.X + 1, p.Y + 1}, true
	if g.botHurt(p, &st, bm) {
		t.Fatal("vände hem fast ormen hörs två rum bort")
	}
	st.HP = limit - 1
	if !g.botHurt(p, &st, bm) {
		t.Fatal("fortsätter under gränsen")
	}
	st.HP = limit
	p.Treasure = p.bot.pers.SkattMal
	if !g.botHurt(p, &st, bm) {
		t.Fatal("med guld i väskan går den inte hem vid gränsen")
	}
}

// Den som bär lite chansar som om ormen sov djupare, och den som bär ormens
// blick som om den sov lättare (docs/modigare-ai.md, steg 2).
func TestBotTakeChance(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	p.bot = &botBrain{pers: &Personality{SkattMal: 90, TaVidSomn: []float64{1, 0.3, 0}}}
	st := stateMsg{Sleep: 1}
	p.Treasure = 60
	if c := g.botTakeChance(p, &st); c != 0.3 {
		t.Fatalf("med 60 guld: %v", c)
	}
	p.Treasure = 10
	if c := g.botTakeChance(p, &st); c != 1 {
		t.Fatalf("med 10 guld: %v", c)
	}
	st.Blick = 3
	if c := g.botTakeChance(p, &st); c != 0.3 {
		t.Fatalf("med 10 guld och blicken: %v", c)
	}
	p.Treasure = 60
	if c := g.botTakeChance(p, &st); c != 0 {
		t.Fatalf("med 60 guld och blicken: %v", c)
	}
	st.Sleep = -1
	if c := g.botTakeChance(p, &st); c != 0 {
		t.Fatalf("utanför kammaren: %v", c)
	}
}

// En AI-spelare som hör guld rasa ur en spricka nära går dit, och en som
// har gått in i väggen av ett rasat rum tar en annan väg (steg 3).
func TestBotFollowsLures(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	p.bot = &botBrain{pers: &Personality{Guldlust: 1, SkattMal: 90}}
	x, y := g.center(), g.center()
	r := putInRoom(g, p, x, y)
	r.Doors = [4]bool{true, true, false, false} // norr och öster
	east := &g.rooms[y][x+1]
	g.reveal(x+1, y)
	p.known[y][x+1] = true
	east.Doors[West] = true
	g.botHears(p, "guld", x+1, y)
	if l := p.bot.lures[0]; l.x != x+1 || l.y != y {
		t.Fatalf("hörde inte rummet bredvid: %+v", l)
	}
	st := g.stateFor(p)
	bm := explore(g.rng, &st, pos{x, y})
	if d, ok := g.botTowardLure(p, bm, &st, true); !ok || d != East {
		t.Fatalf("gick %v %v, ville ha öster", d, ok)
	}
	far := len(p.bot.lures)
	g.botHears(p, "guld", 0, 0)
	if l := p.bot.lures[far]; l.x != -1 || l.region == "" {
		t.Fatalf("visste rummet långt bort: %+v", l)
	}
	east.blocked = 3
	g.botBlocked(p, x+1, y)
	bm = explore(g.rng, &st, pos{x, y})
	bm.dropBlocked(p.bot.blocked, g.round)
	if _, ok := bm.dist[pos{x + 1, y}]; ok {
		t.Fatal("vägen går genom det rasade rummet")
	}
}

// En AI-spelare med slagrutan går först in i rummet den drar mot.
func TestBotFollowsDowsingRod(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	p.bot = &botBrain{pers: &g.data.AI.Personligheter[0]}
	g.chamberX, g.chamberY = 0, 8
	r := putInRoom(g, p, 4, 4)
	r.Doors = [4]bool{true, true, true, true}
	for d := North; d <= West; d++ {
		n := g.reveal(4+dirDX[d], 4+dirDY[d])
		n.Kind, n.Event, n.Walked, n.card = "rum", "", false, cardEmpty
		n.Doors[d.Opp()] = true
	}
	g.monsters = nil
	g.rooms[5][4].card = cardGold // söder
	g.give(p, "slagruta")
	g.dowse(p)
	if !g.botLureAt(p, 4, 5) {
		t.Fatal("AI:n hörde inte slagrutan")
	}
	st := g.stateFor(p)
	bm := explore(g.botRng, &st, pos{4, 4})
	var room roomView
	for _, v := range st.Rooms {
		if v.X == 4 && v.Y == 4 {
			room = v
		}
	}
	for range 20 {
		if d, ok := g.botOpenNeighbour(p, bm, room); !ok || d != South {
			t.Fatalf("gick %v, ville ha söder", d)
		}
	}
}
