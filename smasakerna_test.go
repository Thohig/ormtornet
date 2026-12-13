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

// Kompassen pekar bara mot portar som är öppna, och säger till när alla
// har slutit sig (docs/smasakerna.md).
func TestCompassSkipsShutGates(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	putInRoom(g, p, 2, 3)
	g.give(p, "kompass")
	// Närmaste port från 2,3 är nordväst (0,0); när den har slutit sig
	// pekar kompassen mot nästa.
	g.rooms[0][0].Shut = true
	if g.compass(p) == g.data.Text("kompass_pekar", "horn", "nordväst") {
		t.Fatal("kompassen pekar mot en stängd port")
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
	story := strings.Join(g.goldStory(pb, bo), " ")
	if !strings.Contains(story, g.data.Text("gb_sakert_ute", "guld", "30")) {
		t.Fatalf("guldboken: %s", story)
	}
}
