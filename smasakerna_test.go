package main

import (
	"strings"
	"testing"
)

// Den som går in i väggen av ett rasat rum ser raset på kartan, och
// kistan med två lås står på kartan för den som känner rummet
// (docs/smasakerna.md).
func TestCaveAndChestOnMap(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	x, y, e := eastRoom(g, p, "")
	p.known[y][x+1] = false
	e.blocked = 3
	g.move(p, East, 0)
	if p.X != x || !p.known[y][x+1] {
		t.Fatal("hen gick in i raset, eller ser det inte")
	}
	view := func() *roomView {
		for _, r := range g.stateFor(p).Rooms {
			if r.X == x+1 && r.Y == y {
				return &r
			}
		}
		return nil
	}
	if r := view(); r == nil || !r.Rasat {
		t.Fatal("raset syns inte på kartan")
	}
	e.blocked = 0
	e.chest = 40
	if r := view(); r == nil || r.Rasat || !r.Kista {
		t.Fatal("kistan syns inte, eller raset står kvar")
	}
}

// När porten man kom in genom har slutit sig pekar kompassen mot närmaste
// öppna port man har sett, och säger till när ingen sådan finns
// (docs/smasakerna.md, docs/bara-det-egna.md).
func TestCompassSkipsShutGates(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	putInRoom(g, p, 2, 3)
	g.give(p, "kompass")
	p.Corner = 0
	p.known = newGrid[bool](g.size)
	g.rooms[0][0].Shut = true
	if got := g.compass(p); got != g.data.Text("kompass_stangd") {
		t.Fatalf("kompassen pekar mot en port som inte är sedd: %q", got)
	}
	s := g.size - 1
	p.known[s][s] = true
	if got, want := g.compass(p), g.data.Text("kompass_sedd", "horn", "sydöst"); got != want {
		t.Fatalf("kompassen: %q, ville ha %q", got, want)
	}
	for _, cn := range g.corners() {
		g.rooms[cn.y][cn.x].Shut = true
	}
	if got := g.compass(p); got != g.data.Text("kompass_stangd") {
		t.Fatalf("kompassen: %q", got)
	}
}

// Den som bär timglaset får ett stort kort när porten väntar.
func TestHourglassBigCard(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	g.give(p, "timglas")
	for len(a.send) > 0 {
		<-a.send
	}
	g.sun = 0
	if !g.portGrace() {
		t.Fatal("porten väntade inte")
	}
	found := false
	for len(a.send) > 0 {
		b := string(<-a.send)
		if strings.Contains(b, `"t":"kort"`) && strings.Contains(b, `"bild":"timglas"`) && strings.Contains(b, `"stor":true`) {
			found = true
		}
	}
	if !found {
		t.Fatal("inget stort kort för timglaset")
	}
}

// Den som drogs tillbaka in och dog står med sitt säkra guld i
// placeringen, och guldboken slutar med det (docs/smasakerna.md).
func TestPulledAndDiedShowsSafeGold(t *testing.T) {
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
	if !bo.Saved || bo.Place != 1 {
		t.Fatalf("Bo: säkert %v, plats %d", bo.Saved, bo.Place)
	}
	story := bookText(goldBook{Story: g.goldStory(pb, bo)})
	if !strings.Contains(story, g.data.Text("gb_sakert_ute", "guld", "30")) {
		t.Fatalf("guldboken: %s", story)
	}
}

// boldBot gör p till en AI-spelare med en stridslysten personlighet.
func boldBot(t *testing.T, g *Game, p *Player) {
	t.Helper()
	for i := range g.data.AI.Personligheter {
		if pe := &g.data.AI.Personligheter[i]; pe.Stridslust >= botBold {
			p.bot = &botBrain{pers: pe}
			return
		}
	}
	t.Fatal("ingen stridslysten personlighet")
}

// En AI-spelare med ormens blick går mot den hon senast såg, och den
// stridslystna jagar och anfaller den som har ett pris på sig.
func TestBotShedsGazeAndHunts(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	x, y, _ := eastRoom(g, pa, "")
	pa.known[y][x+1] = true
	putInRoom(g, pb, 0, 0)
	boldBot(t, g, pa)
	pa.HP, pa.Treasure = g.maxHP(pa), 0
	g.sun = g.sunMax
	pa.bot.seen = map[int]botSeen{pb.ID: {x + 1, y, g.round}}
	g.giveGaze(pa, 4)
	if a, _ := g.botDecide(pa); a != "E" {
		t.Fatalf("med blicken: %s", a)
	}
	g.gazeOn, g.gazeRounds = 0, 0
	g.bountyOn, g.bountyRounds = pb.ID, 4
	if a, _ := g.botDecide(pa); a != "E" {
		t.Fatalf("mot priset: %s", a)
	}
	g.cfg.PvP = pvpOn
	putInRoom(g, pb, x, y)
	putInRoom(g, pa, x, y)
	if a, m := g.botDecide(pa); g.rooms[y][x].Kind == "rum" && (a != actAttack || m != -pb.ID) {
		t.Fatalf("anföll inte den med priset: %s %d", a, m)
	}
}
