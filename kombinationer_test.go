package main

import "testing"

// Två föremål som hör ihop blir ett, och en plats i väskan blir ledig.
// Det går även när väskan är full.
func TestCombineFreesASlot(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	putInRoom(g, p, 4, 3)
	for _, id := range []string{"svard", "brynja", "mynt_hal"} {
		g.give(p, id)
	}
	g.data.Foremal.Lista = append(g.data.Foremal.Lista[:0:0], g.data.Foremal.Lista...)
	g.rooms[3][4].items = []string{"rep"}
	logs(a)
	g.pickUp(p)
	if len(p.items) != 3 || p.has("pendel") == nil || p.has("rep") != nil {
		t.Fatalf("väskan har %v", g.itemIDs(p))
	}
	if !containsPart(logs(a), pick(g.data.itemType("pendel").Fogas)) {
		t.Fatal("ingen rad om att de fogades ihop")
	}
	// Myntet verkar vidare i pendeln, med sin förbannelse.
	if p.has("mynt_hal") == nil {
		t.Fatal("myntet räknas inte i pendeln")
	}
	if g.itemGold(p) != 25 {
		t.Fatalf("pendeln är värd %d", g.itemGold(p))
	}
}

func TestCombineKeepsShownCurse(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	g.give(p, "rostkrona")
	g.curse(p, "rostkrona")
	g.give(p, "svart_parla")
	g.combine(p)
	it := p.has("krona_parla")
	if it == nil || len(p.items) != 1 {
		t.Fatalf("väskan har %v", g.itemIDs(p))
	}
	if !it.cursed["rostkrona"] || it.cursed["svart_parla"] {
		t.Fatalf("förbannelserna %v", it.cursed)
	}
	if p.has("svart_parla") != it || p.has("rostkrona") != it {
		t.Fatal("pärlan och kronan verkar inte vidare i kronan")
	}
	if g.itemGold(p) != 100 {
		t.Fatalf("kronan med pärlan är värd %d", g.itemGold(p))
	}
}

// Pendeln svänger över dolt guld i ett tomt rum, tre gånger, och sedan
// blir myntet kvar med sin förbannelse (docs/bara-det-egna.md).
func TestPendulumFindsHiddenGold(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	room := putInRoom(g, p, 4, 3)
	g.give(p, "rep")
	g.give(p, "mynt_hal")
	g.combine(p)
	p.has("pendel").cursed = map[string]bool{"mynt_hal": true}
	g.roomDeck = nil
	t0 := g.data.itemType("pendel")
	for i := range 3 {
		before := p.Treasure
		g.turnCard(p, room, cardEmpty, true)
		if n := p.Treasure - before; n < t0.HittarGuld[0] || n > t0.HittarGuld[1] {
			t.Fatalf("pendeln hittade %d guld gång %d", n, i+1)
		}
	}
	it := p.has("mynt_hal")
	if p.has("pendel") != nil || it == nil || it.ID != "mynt_hal" || !it.cursed["mynt_hal"] {
		t.Fatalf("efter tre gånger: %v", g.itemIDs(p))
	}
	before := p.Treasure
	g.turnCard(p, room, cardEmpty, true)
	if p.Treasure != before {
		t.Fatal("myntet hittade guld utan repet")
	}
}

func TestLightMirror(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	openRoom(g, p, 4, 3)
	p.known = newGrid[bool](g.size)
	p.known[3][4] = true
	g.give(p, "veke")
	g.give(p, "spegel")
	g.combine(p)
	if p.has("ljusspegel") == nil || len(p.items) != 1 {
		t.Fatalf("väskan har %v", g.itemIDs(p))
	}
	hp := p.HP
	g.trigger(p, g.data.trap("pilar"), 0)
	if p.HP != hp || p.has("ljusspegel").uses != 2 {
		t.Fatalf("ljusspegeln: liv %d av %d, %d kvar", p.HP, hp, p.has("ljusspegel").uses)
	}
	// Mörkret biter inte, och det kostar ingen användning.
	if !g.keepsLight(p) || p.has("ljusspegel").uses != 2 {
		t.Fatalf("lyktan slocknar, %d kvar", p.has("ljusspegel").uses)
	}
}

func TestScaleMantleCalmsCreatures(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	m := &Monster{ID: 60, Type: g.data.Monster.Typer[0].ID}
	before := g.lynne(m, p)
	g.give(p, "skinn")
	g.give(p, "amulett")
	g.combine(p)
	if p.has("fjallmantel") == nil || p.has("skinn") == nil {
		t.Fatalf("väskan har %v", g.itemIDs(p))
	}
	if got := g.lynne(m, p); got != before/2 {
		t.Fatalf("lynnet %d med manteln, %d utan", got, before)
	}
}
