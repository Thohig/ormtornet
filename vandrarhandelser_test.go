package main

import (
	"strings"
	"testing"
)

// Händelserna mellan vandrarna gör det de ska (vandrarhandelser.go).
func TestBetweenEvents(t *testing.T) {
	t.Run("tillbaka", func(t *testing.T) {
		g, a, b := startTwo(t)
		pa, pb := a.player, b.player
		// Bo går ut med 40 guld; Alva, som inte bär något, får välja.
		pb.Treasure = 40
		cx, cy := g.corners()[pb.Corner].x, g.corners()[pb.Corner].y
		pb.X, pb.Y = cx, cy
		pb.Status = statusOut
		g.sun = g.sunMax
		if !g.runTowerEvent("tillbaka") {
			t.Fatal("händelsen hände inte")
		}
		if !g.canPull(pa) || g.stateFor(pa).Dra != "40" {
			t.Fatal("Alva kan inte dra tillbaka den som gick ut med 40 guld")
		}
		g.Act(a, actPull, 0)
		// Hälften är säker ute; av de 20 som följer med in får Alva en
		// fjärdedel.
		if pb.Status != statusIn || pb.Treasure != 15 || pb.banked != 20 || !pb.pulled || pa.Treasure != 5 {
			t.Fatalf("Bo: %s, bär %d, säkert %d; Alva bär %d", pb.Status, pb.Treasure, pb.banked, pa.Treasure)
		}
		if g.gazeOn != pa.ID {
			t.Fatal("Alva fick inte ormens blick")
		}
		// Blicken räknas från nästa runda: hela längden står kvar.
		if g.gazeRounds != g.gazeLength() {
			t.Fatalf("blicken har %d rundor kvar, inte %d", g.gazeRounds, g.gazeLength())
		}
		// Bo, som stod ute när rundan började, får kortet.
		rubrik := g.data.towerEvent("tillbaka").Rubrik
		got := false
		for len(b.send) > 0 {
			m := string(<-b.send)
			if strings.Contains(m, `"t":"runda"`) && strings.Contains(m, rubrik) {
				got = true
			}
		}
		if !got {
			t.Fatal("Bo fick inte kortet om att han drogs tillbaka")
		}
		if n := len(pb.journal); n == 0 || len(pb.journal[n-1].Lines) != 0 {
			t.Fatalf("Din vandring har rader för rundan Bo drogs in: %+v", pb.journal)
		}
		if g.pullable(pb) {
			t.Fatal("Bo kan dras tillbaka två gånger")
		}
		// Ute igen får Bo tillbaka det som var säkert.
		pb.Treasure = 25
		g.move(pb, g.rooms[cy][cx].Exit, 0)
		if pb.Status != statusOut || pb.Treasure != 45 {
			t.Fatalf("ute igen med %d", pb.Treasure)
		}
	})
	t.Run("tillbaka längre in", func(t *testing.T) {
		g, a, b := startTwo(t)
		pb := b.player
		g.monsters = nil
		pb.Treasure = 40
		c := g.corners()[pb.Corner]
		gate := &g.rooms[c.y][c.x]
		// Bo gick ut längs en rak gång på fyra rum.
		var d Dir
		for d = North; d <= West; d++ {
			if gate.Doors[d] {
				break
			}
		}
		for i := 1; i <= 4; i++ {
			x, y := c.x+i*dirDX[d], c.y+i*dirDY[d]
			r := g.reveal(x, y)
			r.Kind, r.Walked = "rum", true
			r.Doors[d], r.Doors[d.Opp()] = true, true
			pb.known[y][x] = true
		}
		pb.X, pb.Y, pb.Status = c.x, c.y, statusOut
		g.sun = g.sunMax
		if !g.runTowerEvent("tillbaka") {
			t.Fatal("händelsen hände inte")
		}
		g.Act(a, actPull, 0)
		if wx, wy := c.x+3*dirDX[d], c.y+3*dirDY[d]; pb.X != wx || pb.Y != wy {
			t.Fatalf("Bo står i (%d, %d), inte tre rum in i (%d, %d)", pb.X, pb.Y, wx, wy)
		}
	})
	t.Run("tillbaka och dör", func(t *testing.T) {
		g, a, b := startTwo(t)
		pb := b.player
		pb.Status, pb.Treasure, pb.banked, pb.pulled = statusDead, 5, 30, true
		a.player.Status, a.player.Treasure = statusOut, 10
		var bo resultView
		for _, r := range g.results() {
			if r.Name == "Bo" {
				bo = r
			}
		}
		if bo.Place != 1 || bo.Treasure != 30 {
			t.Fatalf("Bo plats %d med %d", bo.Place, bo.Treasure)
		}
	})
	t.Run("blick", func(t *testing.T) {
		g, a, b := startTwo(t)
		pa, pb := a.player, b.player
		putInRoom(g, pa, 3, 3)
		putInRoom(g, pb, 5, 5)
		g.monsters = nil
		g.giveGaze(pa, 3)
		pa.Treasure = 30
		if g.stateFor(pa).Blick != 3 || g.stateFor(pb).Blick != 0 {
			t.Fatal("blicken syns inte bland tecknen")
		}
		// I samma rum går blicken vidare.
		putInRoom(g, pb, 3, 3)
		g.betweenTick()
		if g.gazeOn != pb.ID {
			t.Fatal("blicken gick inte vidare")
		}
		// Den går inte tillbaka medan de står kvar tillsammans, och den
		// räknas ner också när den går vidare (provspelet 2026-11-25, tredje).
		g.betweenTick()
		if g.gazeOn != pb.ID || g.gazeRounds != 1 {
			t.Fatalf("blicken på %d med %d rundor kvar", g.gazeOn, g.gazeRounds)
		}
		// När den släpper tar den guld.
		putInRoom(g, pb, 5, 5)
		pb.Treasure = 30
		for range 5 {
			g.betweenTick()
		}
		e := g.data.towerEvent("blick")
		if g.gazeOn != 0 || pb.Treasure != 30-e.Guld {
			t.Fatalf("blicken på %d, Bo bär %d", g.gazeOn, pb.Treasure)
		}
	})
	t.Run("skottpeng", func(t *testing.T) {
		g, a, b := startTwo(t)
		pa, pb := a.player, b.player
		pa.Treasure, pb.Treasure = 60, 0
		before := g.loot(pb, pa)
		if !g.runTowerEvent("skottpeng") || g.bountyOn != pa.ID {
			t.Fatal("inget pris på den rike")
		}
		if got := g.loot(pb, pa); got != 2*before {
			t.Fatalf("bytet %d, utan pris %d", got, before)
		}
		if g.stateFor(pa).Skottpeng == 0 {
			t.Fatal("priset syns inte bland tecknen")
		}
	})
	t.Run("skata", func(t *testing.T) {
		g, a, b := startTwo(t)
		pa, pb := a.player, b.player
		putInRoom(g, pa, 3, 3)
		putInRoom(g, pb, 5, 5)
		pb.items = nil
		pa.items = nil
		g.give(pa, "rep")
		pa.items[0].rounds, pa.items[0].uses = 7, 1
		if !g.runTowerEvent("skata") {
			t.Fatal("händelsen hände inte")
		}
		if pa.has("rep") != nil || pb.has("rep") == nil {
			t.Fatal("repet bytte inte väska")
		}
		// Föremålet är detsamma som förut (provspelet 2026-11-25, tredje).
		if it := pb.has("rep"); it.rounds != 7 || it.uses != 1 {
			t.Fatalf("repet blev som nytt: %d rundor, %d användningar", it.rounds, it.uses)
		}
		if !hasEventCard(pa, "skata") || !hasEventCard(pb, "skata") {
			t.Fatal("inget spelkort")
		}
	})
	t.Run("kista", func(t *testing.T) {
		// Ett lås var (docs/kistan.md): ensam tar Alva hälften och kan inte
		// ta mer; Bo tar resten. Med två i rummet går båda låsen upp.
		g, a, b := startTwo(t)
		pa, pb := a.player, b.player
		r := putInRoom(g, pa, 3, 3)
		g.monsters = nil
		r.chest = 51
		putInRoom(g, pb, 5, 5)
		before := pa.Treasure
		step(g, a, b, actTake, actWait)
		if r.chest != 25 || pa.Treasure != before+26 {
			t.Fatalf("första låset: kistan %d, Alva fick %d", r.chest, pa.Treasure-before)
		}
		g.monsters = nil
		step(g, a, b, actTake, actWait)
		if r.chest != 25 || pa.Treasure != before+26 {
			t.Fatalf("Alva bände upp båda låsen: kistan %d", r.chest)
		}
		putInRoom(g, pa, 5, 5)
		putInRoom(g, pb, 3, 3)
		g.monsters = nil
		if !strings.Contains(g.sayHere(g.hereParts(pb)), g.data.Text("har_kista_halv")) {
			t.Fatal("Bo ser inte att ett lås är uppbänt")
		}
		beforeB := pb.Treasure
		step(g, a, b, actWait, actTake)
		if r.chest != 0 || pb.Treasure != beforeB+25 || len(r.chestBy) != 0 {
			t.Fatalf("andra låset: kistan %d, Bo fick %d", r.chest, pb.Treasure-beforeB)
		}

		r.chest = 50
		putInRoom(g, pa, 3, 3)
		g.monsters = nil
		before = pa.Treasure
		step(g, a, b, actTake, actWait)
		if r.chest != 0 || pa.Treasure != before+50 {
			t.Fatalf("med två i rummet: kistan %d, Alva fick %d", r.chest, pa.Treasure-before)
		}
	})
	t.Run("vrider", func(t *testing.T) {
		g, a, b := startTwo(t)
		pa, pb := a.player, b.player
		putInRoom(g, pa, 3, 3)
		putInRoom(g, pb, 5, 5)
		g.monsters = nil
		if !g.runTowerEvent("vrider") {
			t.Fatal("händelsen hände inte")
		}
		if pa.X != 5 || pa.Y != 5 || pb.X != 3 || pb.Y != 3 {
			t.Fatal("de bytte inte plats")
		}
		if !pa.known[5][5] {
			t.Fatal("det nya rummet syns inte på kartan")
		}
	})
}

// Alla nya händelser har bok, rubrik och bild, och en text för den som
// drabbas eller för alla.
func TestBetweenEventsData(t *testing.T) {
	g := testGame(t)
	for _, id := range []string{"tillbaka", "blick", "skottpeng", "skata", "vrider"} {
		e := g.data.towerEvent(id)
		if e == nil {
			t.Fatalf("%s saknas", id)
		}
		if e.Bok == "" || e.Rubrik == "" || len(e.Text)+len(e.Har) == 0 {
			t.Fatalf("%s saknar texter", id)
		}
		if strings.Contains(e.Bok, "{") {
			t.Fatalf("%s: boken har en mall", id)
		}
	}
}

// Kistan med två lås står aldrig i kammaren: flyttar ormen dit flyttar
// tornet kistan (provspelet 2026-11-25, tredje).
func TestChestLeavesChamber(t *testing.T) {
	g, _, _ := startTwo(t)
	g.data.Ormen.Spridning = 2
	for y := range g.size {
		for x := range g.size {
			g.rooms[y][x].chest = 40
		}
	}
	ox, oy := g.chamber()
	g.moveChamber()
	x, y := g.chamber()
	if x == ox && y == oy {
		t.Fatal("kammaren flyttade inte")
	}
	if g.rooms[y][x].chest != 0 {
		t.Fatal("kistan står i kammaren")
	}
}

// Den som bär ormens blick får veta när den går till någon annan som drar
// tillbaka (provspelet 2026-11-25, tredje).
func TestGazeTakenOverIsTold(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	putInRoom(g, pa, 3, 3)
	putInRoom(g, pb, 5, 5)
	g.giveGaze(pb, 4)
	logs(b)
	g.giveGaze(pa, 6)
	if !contains(logs(b), g.data.Text("handelse_blick_annan")) {
		t.Fatal("Bo fick inte veta att blicken släppte")
	}
}

// Tornet drar bara tillbaka när solen räcker sol_minst_rundor rundor till,
// räknat i rundor också när solen sjunker fortare (docs/smasakerna.md).
func TestPullNeedsRoundsOfSun(t *testing.T) {
	g, _, b := startTwo(t)
	pb := b.player
	pb.Treasure = 40
	pb.X, pb.Y = g.corners()[pb.Corner].x, g.corners()[pb.Corner].y
	pb.Status = statusOut
	min := g.data.towerEvent("tillbaka").SolMinstRundor
	g.sun = min
	if !g.pullable(pb) {
		t.Fatalf("Bo kan inte dras tillbaka med %d rundor sol", g.sunRoundsLeft())
	}
	// Lika många handsbredder räcker färre rundor när solen sjunker fortare.
	g.sunFaster = true
	if g.sunRoundsLeft() >= min || g.pullable(pb) {
		t.Fatalf("Bo kan dras tillbaka med %d rundor sol", g.sunRoundsLeft())
	}
}

// En varelse som vandrar kan gå in i rummet med kistan, och kistan står
// kvar. Kartan ställer varelsen bredvid den (docs/att-gora-i-steg.md).
func TestMonsterWalksIntoChestRoom(t *testing.T) {
	g, a, b := startTwo(t)
	openRoom(g, a.player, 3, 3) // och grannrummen, bland dem kistans
	putInRoom(g, a.player, 0, 0)
	putInRoom(g, b.player, 0, 1)
	g.rooms[3][4].chest = 40
	m := &Monster{ID: 1, Type: g.data.Monster.Typer[0].ID, X: 3, Y: 3, HP: 2}
	g.monsters = []*Monster{m}
	if !g.canMonsterGo(m, East) {
		t.Fatal("varelsen kommer inte in i kistans rum")
	}
	g.stepMonster(m, East)
	if g.monsterAt(4, 3) != m || g.rooms[3][4].chest != 40 {
		t.Fatal("varelsen och kistan står inte i samma rum")
	}
}
