package main

import "testing"

// Med ormens öga känns värmen två rum längre bort (docs/bara-det-egna.md).
// Ögat vänder på nivå 3: sedan lägger varje näve ett vakna-kort i leken.
func TestSerpentsEye(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	putInRoom(g, p, 0, 0)
	reach := g.warmReach(p)
	g.give(p, "ormens_oga")
	if got := g.warmReach(p); got != reach+2 {
		t.Fatalf("värmen når %d rum med ögat, %d utan", got, reach)
	}
	cx, cy := g.chamber()
	g.level = 2
	g.ageItems(p)
	if p.has("ormens_oga").turned {
		t.Fatal("ögat vände på nivå 2")
	}
	g.level = 3
	g.ageItems(p)
	if !p.has("ormens_oga").turned || !g.eyeWakes(p) {
		t.Fatal("ögat vände inte på nivå 3")
	}

	// I kammaren lägger näven ett vakna-kort i leken.
	p.X, p.Y = cx, cy
	g.reveal(cx, cy)
	for i, id := range g.deck {
		if c := g.data.card(id); c != nil && !c.Vaknar {
			g.deck[0], g.deck[i] = g.deck[i], g.deck[0]
			break
		}
	}
	g.deck = g.deck[:1]
	g.take(p)
	if g.wakeCardsLeft() != 1 {
		t.Fatalf("%d vakna-kort efter en näve med ögat", g.wakeCardsLeft())
	}
}

// Ägget är värt guld, men kläcks efter tolv rundor.
func TestEggHatches(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	putInRoom(g, p, 4, 3)
	g.give(p, "agg")
	if g.itemGold(p) != 50 {
		t.Fatalf("ägget är värt %d", g.itemGold(p))
	}
	for range 11 {
		g.ageItems(p)
	}
	if p.has("agg") == nil || g.monsterAt(4, 3) != nil {
		t.Fatal("ägget kläcktes för tidigt")
	}
	g.ageItems(p)
	m := g.monsterAt(4, 3)
	if p.has("agg") != nil || m == nil || m.Type != "yngel" {
		t.Fatal("ägget kläcktes inte till ett yngel i rummet")
	}
}

// Kniven som minns ger Kraft för varje dödande, högst tre, och gör
// varelserna lynnigare.
func TestKnifeRemembers(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	putInRoom(g, p, 4, 3)
	g.give(p, "kniv_minns")
	typ := g.data.monsterType("yngel")
	m := &Monster{ID: 70, Type: typ.ID}
	k0, _ := g.itemBonus(p)
	l0 := g.lynne(m, p)
	for i := range 5 {
		g.addMonster(typ, 4, 3)
		g.defeat(p, g.monsterAt(4, 3))
		if k, _ := g.itemBonus(p); k != k0+min(i+1, knifeMax) {
			t.Fatalf("efter %d dödanden Kraft +%d", i+1, k-k0)
		}
	}
	if !p.has("kniv_minns").turned {
		t.Fatal("kniven vände inte")
	}
	if got := g.lynne(m, p); got != min(100, l0+30) {
		t.Fatalf("lynnet %d med kniven, %d utan", got, l0)
	}
}

// Glödmasken håller mörkret borta och ger Kraft +1 mot varelser, men
// visar inga varelser i grannrummen. Efter tio rundor lockar ljuset
// varelserna i rummet, och de anfaller oftare (docs/bara-det-egna.md).
func TestGlowWorm(t *testing.T) {
	g, a, b := startTwo(t)
	p, o := a.player, b.player
	openRoom(g, p, 4, 3)
	p.known = newGrid[bool](g.size)
	p.known[3][4] = true
	k := g.kraftMot(p)
	g.give(p, "glodmask")
	g.trigger(p, g.data.trap("morker"), 0)
	if p.Dark != 0 {
		t.Fatal("mörkret bet på glödmasken")
	}
	if g.kraftMot(p) != k+1 || g.kraft(p) != k {
		t.Fatalf("Kraft mot varelser %d, förut %d", g.kraftMot(p), k)
	}
	g.addMonster(g.data.monsterType("yngel"), 5, 3)
	if g.seesMonsterAt(p, 5, 3) {
		t.Fatal("glödmasken visar varelsen bredvid")
	}
	m := &Monster{ID: 71, Type: "yngel"}
	l0 := g.lynne(m, p)
	putInRoom(g, o, 3, 3)
	for range 10 {
		g.ageItems(p)
	}
	if g.nearLantern(o, p) {
		t.Fatal("glödmasken lyser genom väskan till grannrummet")
	}
	if got := g.lynne(m, p); got <= l0 && l0 < 100 {
		t.Fatalf("lynnet %d efter tio rundor, %d förut", got, l0)
	}
}
