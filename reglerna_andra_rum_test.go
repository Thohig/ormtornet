package main

import "testing"

// Kammaren flyttar aldrig in i ett rum där en vandrare står.
func TestChamberNeverMovesOntoWanderer(t *testing.T) {
	for range 300 {
		g, a, b := startTwo(t)
		g.data.Ormen.Plats, g.data.Ormen.Spridning = "", 1
		g.placeChamber()
		pa, pb := a.player, b.player
		wakeBeside(g, pa)
		cx, cy := g.chamber()
		// Bo står snett intill kammaren, i ett rum den kan flytta till.
		r := putInRoom(g, pb, cx+1, cy+1)
		if g.cornerIndex(pb.X, pb.Y) >= 0 {
			t.Skip("rummet snett intill är ett portrum")
		}
		r.bowl = 30
		step(g, a, b, actTake, actTake)
		if g.wakes == 0 {
			t.Fatal("ormen vaknade inte")
		}
		if g.isChamber(pb.X, pb.Y) && pb.Status == statusIn {
			t.Fatal("kammaren flyttade in i rummet där Bo står")
		}
	}
}

// En varelse i ett annat känt rum syns, men inte vad den gör, dess liv
// eller att den faller.
func TestCreatureElsewhereOnlyStands(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	putInRoom(g, pa, 2, 2)
	putInRoom(g, pb, 5, 5)
	pa.known[5][5] = true
	g.addMonster(g.data.monsterType("yngel"), 5, 5)
	m := g.monsterAt(5, 5)
	m.did, m.hit, m.born = actAttack, true, g.round-1
	dead := &Monster{ID: 900, Type: "yngel", X: 5, Y: 5, did: actAttack, hit: true}
	g.fallen = []*Monster{dead}

	st := g.stateFor(pa)
	if len(st.Monsters) != 1 {
		t.Fatalf("Alva ser %d varelser i det kända rummet, inte 1", len(st.Monsters))
	}
	if v := st.Monsters[0]; v.Did != "" || v.Hit || v.HP != 0 || v.MaxHP != 0 || v.New || v.Weary {
		t.Fatalf("Alva ser vad varelsen i ett annat rum gör: %+v", v)
	}
	if len(st.Fallen) != 0 {
		t.Fatalf("Alva ser varelsen falla i ett annat rum: %+v", st.Fallen)
	}
	// Bo står i rummet och ser allt.
	st = g.stateFor(pb)
	if len(st.Monsters) != 1 || st.Monsters[0].Did != actAttack || !st.Monsters[0].Hit || st.Monsters[0].HP != m.HP || st.Monsters[0].MaxHP == 0 {
		t.Fatalf("Bo ser inte varelsen i sitt rum: %+v", st.Monsters)
	}
	if len(st.Fallen) != 1 {
		t.Fatal("Bo ser inte varelsen falla i sitt rum")
	}
}

// Kartbiten ritar rummen runt om, men varelserna där syns först när
// vandraren själv har stått i rummet.
func TestMapPieceHidesCreatures(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	putInRoom(g, p, 2, 2)
	g.noteRoom(p)
	r := g.reveal(3, 3)
	r.Kind = "rum"
	if g.monsterAt(3, 3) == nil {
		g.addMonster(g.data.monsterType("yngel"), 3, 3)
	}
	p.known[1][2] = true // ett rum hen redan har stått i
	g.mapPiece(p)
	if !g.knowsRoom(p, 3, 3) {
		t.Fatal("kartbiten visade inte rummet snett intill")
	}
	for _, v := range g.stateFor(p).Monsters {
		if v.X != p.X || v.Y != p.Y {
			t.Fatalf("kartbiten visade varelsen i (%d,%d)", v.X, v.Y)
		}
	}
	// Ett rum hen redan har stått i är hens eget också efter kartbiten.
	if !g.seesMonsterAt(p, 2, 1) {
		t.Fatal("kartbiten dolde ett rum vandraren har stått i")
	}
	// När hen har stått i rummet syns varelsen där, också efteråt.
	p.X, p.Y = 3, 3
	g.noteRoom(p)
	p.X, p.Y = 2, 2
	seen := false
	for _, v := range g.stateFor(p).Monsters {
		seen = seen || (v.X == 3 && v.Y == 3)
	}
	if !seen {
		t.Fatal("varelsen syns inte i rummet vandraren har stått i")
	}
}

// Golvet rycker till bara för dem som står i rummet där det slogs.
func TestFightStirsOnlyItsRoom(t *testing.T) {
	g := testGame(t)
	g.cfg.PvP = pvpOn
	var cs []*Client
	for _, n := range []string{"Alva", "Bo", "Cid", "Disa", "Egil", "Frej"} {
		c := testClient()
		g.Join(c, n)
		cs = append(cs, c)
	}
	for _, c := range cs {
		g.Ready(c)
	}
	if g.phase != phasePlay {
		t.Fatal("vandringen startade inte")
	}
	g.resolving = true
	g.data.Monster.Traff = HitRules{Bas: 100, Min: 0, Max: 100}
	var ps []*Player
	for _, c := range cs {
		ps = append(ps, c.player)
	}
	a, b, c, d, e, f := ps[0], ps[1], ps[2], ps[3], ps[4], ps[5]
	putInRoom(g, a, 2, 2)
	putInRoom(g, b, 2, 2)
	putInRoom(g, c, 5, 5) // slåss mot en varelse i ett annat rum
	if g.monsterAt(5, 5) == nil {
		g.addMonster(g.data.monsterType("yngel"), 5, 5)
	}
	putInRoom(g, d, 5, 2) // ensam
	putInRoom(g, e, 2, 5) // två som bara står tillsammans
	putInRoom(g, f, 2, 5)
	for _, p := range ps {
		p.Action = actWait
	}
	a.Action, a.target = actAttack, b.ID
	c.Action = actAttack
	g.resolveFights(ps)
	got := func(p *Player) bool {
		for _, k := range p.roundCards {
			if k.Slag == "ormen" && k.Bild == "ror_sig" {
				return true
			}
		}
		return false
	}
	if !got(a) || !got(b) {
		t.Fatalf("de i stridens rum fick inte kortet: %v %v", got(a), got(b))
	}
	for i, p := range []*Player{c, d, e, f} {
		if got(p) {
			t.Errorf("vandrare %d i ett annat rum fick veta att det slogs", i)
		}
	}
}

// Flöjten går inte åt på en näve som klockslaget redan har gjort säker.
func TestFluteKeptOnSafeDraw(t *testing.T) {
	for range 20 {
		g, a, _ := startTwo(t)
		p := a.player
		cx, cy := g.chamber()
		g.reveal(cx, cy)
		p.X, p.Y = cx, cy
		g.deck = []string{"vaknar", "vaknar", "vaknar", "vaknar", "vaknar", "vaknar", "vaknar", "vaknar", "vaknar", "sover"}
		g.give(p, "flojt")
		p.safeDraw = true
		g.take(p)
		if g.wakes != 0 {
			t.Fatal("den säkra näven väckte ormen")
		}
		if p.has("flojt") == nil {
			t.Fatal("flöjten gick åt fast näven var säker")
		}
	}
	// Utan något sovkort skyddar inte klockslaget, och då spelar flöjten.
	g, a, _ := startTwo(t)
	p := a.player
	cx, cy := g.chamber()
	g.reveal(cx, cy)
	p.X, p.Y = cx, cy
	g.deck = []string{"vaknar", "vaknar"}
	g.give(p, "flojt")
	p.safeDraw = true
	g.take(p)
	if p.has("flojt") != nil {
		t.Fatal("flöjten spelades inte fast leken bara hade vakna-kort")
	}
}

// Klockan stannar: solen står still också när den sjunker två handsbredder.
func TestClockStopsTheFasterSun(t *testing.T) {
	g, a, b := startTwo(t)
	h := &g.data.Handelser
	for _, e := range h.Lista {
		if e.ID == "stannar" {
			h.Lista = []TowerEvent{e}
			break
		}
	}
	h.Chans, h.FranRunda = 1, 0
	h.Lista[0].Max, h.Lista[0].Vikt = 0, 1
	a.player.Status = statusDead // hälften borta: solen sjunker fortare
	putInRoom(g, b.player, 3, 3)
	g.sun = 10
	if n := g.sunStep(); n != 2 {
		t.Fatalf("solen sjunker %d, inte 2", n)
	}
	g.Act(b, actWait, 0)
	if !hasEventCard(b.player, "klocka_stilla") && g.eventCount["stannar"] == 0 {
		t.Fatal("klockan stannade inte")
	}
	if g.sun != 10 {
		t.Fatalf("solen 10 -> %d fast klockan stannade", g.sun)
	}
}

// Den som är i källarvalven under rummet, eller har gått ut genom det, står
// inte där och ser inte striden.
func TestCreatureUnseenFromCellarAndOutside(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	putInRoom(g, pa, 5, 5)
	putInRoom(g, pb, 5, 5)
	g.addMonster(g.data.monsterType("yngel"), 5, 5)
	m := g.monsterAt(5, 5)
	m.did, m.hit = actAttack, true
	g.fallen = []*Monster{{ID: 900, Type: "yngel", X: 5, Y: 5, did: actAttack}}
	check := func(what string) {
		t.Helper()
		st := g.stateFor(pa)
		for _, v := range st.Monsters {
			if v.Did != "" || v.Hit || v.HP != 0 {
				t.Errorf("%s: ser vad varelsen gör: %+v", what, v)
			}
		}
		if len(st.Fallen) != 0 {
			t.Errorf("%s: ser varelsen falla", what)
		}
	}
	pa.Cellar = 2
	check("i källarvalven")
	pa.Cellar = 0
	pa.Status = statusOut
	check("ute")
}

// Flöjten spelas sist: också när ormens blick tvingar fram ett kort som
// väcker ormen får vandraren dra om.
func TestFluteAnswersTheGaze(t *testing.T) {
	for range 20 {
		g, a, _ := startTwo(t)
		p := a.player
		cx, cy := g.chamber()
		g.reveal(cx, cy)
		p.X, p.Y = cx, cy
		g.deck = []string{"vaknar", "sover", "sover", "sover", "sover", "sover", "sover", "sover", "sover", "sover"}
		g.give(p, "flojt")
		g.gazeOn, g.gazeRounds = p.ID, 3
		g.data.towerEvent("blick").Vacker = 1
		g.take(p)
		if p.has("flojt") != nil {
			t.Fatal("flöjten spelades inte när blicken väckte ormen")
		}
	}
}

// Kartbiten ritar rummet, men inte kistan, skålen eller fällans tecken där
// förrän vandraren har stått i rummet.
func TestMapPieceHidesWhatLiesInTheRooms(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	putInRoom(g, p, 2, 2)
	g.noteRoom(p)
	r := g.reveal(3, 3)
	r.Kind, r.chest, r.bowl, r.Mark = "rum", 1, 1, "x"
	g.mapPiece(p)
	view := func() roomView {
		for _, v := range g.stateFor(p).Rooms {
			if v.X == 3 && v.Y == 3 {
				return v
			}
		}
		t.Fatal("rummet snett intill är inte på kartan")
		return roomView{}
	}
	if v := view(); v.Kista || v.Skal || v.Mark != "" || v.Gom != "" || len(v.In) > 0 {
		t.Fatalf("kartbiten visar vad som ligger i rummet: %+v", v)
	}
	// Inte heller att rummet är kammaren.
	r.Kind = "kammare"
	if v := view(); v.K != "rum" {
		t.Fatalf("kartbiten visar att rummet är %q", v.K)
	}
	p.X, p.Y = 3, 3
	g.noteRoom(p)
	p.X, p.Y = 2, 2
	if v := view(); v.K != "kammare" {
		t.Fatalf("kammaren syns inte när vandraren har stått där: %q", v.K)
	}
	r.Kind = "rum"
	if v := view(); !v.Kista || !v.Skal || v.Mark == "" {
		t.Fatalf("det som ligger i rummet syns inte när vandraren har stått där: %+v", v)
	}
}
