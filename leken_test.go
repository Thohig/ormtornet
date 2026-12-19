package main

import (
	"strconv"
	"testing"
)

// Den andra i rummet ser vad som vändes, och läget säger hur många kort
// som är kvar.
func TestFlipSeenAndLeft(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	r := putInRoom(g, pa, 4, 2)
	putInRoom(g, pb, 4, 2)
	r.card = cardPotion
	logs(b)
	g.flipRoomCard(pa)
	want := g.data.Text("lek_annan_dryck", "namn", pa.Name)
	if !containsPart(logs(b), want) {
		t.Fatalf("Bo såg inte %q", want)
	}
	g.roomDeck = []string{cardGold, cardEmpty}
	if st := g.stateFor(pb); st.Lek != 2 {
		t.Fatalf("läget säger %d kort kvar", st.Lek)
	}
}

// Boken visar varje slag av kort med antalet på ett torn med 9 × 9 rum,
// och antalen går ihop.
func TestBookDeck(t *testing.T) {
	d, _, err := loadData("data")
	if err != nil {
		t.Fatal(err)
	}
	v := d.book()
	if len(v.Leken) != len(deckKinds)+len(fixedKinds)+1+len(darkKinds) {
		t.Fatalf("%d kort i boken", len(v.Leken))
	}
	sum := 0
	for _, n := range d.deckCountsFor(bookDeckSize) {
		sum += n
	}
	if sum != bookDeckSize {
		t.Fatalf("antalen blir %d, inte %d", sum, bookDeckSize)
	}
	want := d.Text("bok_leken_antal", "antal", strconv.Itoa(d.deckCountsFor(bookDeckSize)[cardTrap]), "rum", strconv.Itoa(bookDeckSize))
	for _, c := range v.Leken {
		if c.ID == cardTrap && c.Text != want {
			t.Fatalf("fällorna: %q, ville %q", c.Text, want)
		}
	}
}

// Tjuven letar vidare i ett tomt rum och vänder nästa kort; örtkvinnan får ett liv av en dryck hon
// hittar; den som bär ena delen tar den andra när nästa kort är den.
func TestDeckClasses(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	g.cfg.Classes = true
	pa.classID = "tjuv"
	r := putInRoom(g, pa, 4, 2)
	r.card = cardEmpty
	g.roomDeck = []string{cardGold}
	gold := pa.Treasure
	g.flipRoomCard(pa)
	if pa.Treasure <= gold || len(g.roomDeck) != 0 {
		t.Fatalf("tjuven vände inget kort till: guld %d, leken %v", pa.Treasure, g.roomDeck)
	}

	pb.classID = "ortkvinna"
	pb.HP = 2
	q := putInRoom(g, pb, 2, 2)
	q.card = cardPotion
	g.flipRoomCard(pb)
	if pb.HP != 3 {
		t.Fatalf("örtkvinnan har %d liv, ville 3", pb.HP)
	}
}

// Den som bär ena delen och vänder ett tomt kort tar den andra delen när
// nästa kort är ett föremål som passar.
func TestDeckPart(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	g.data.Foremal.DelVikt = 1 << 20 // den andra delen väger allt
	g.give(p, "mynt_hal")
	r := putInRoom(g, p, 4, 2)
	r.card = cardEmpty
	g.roomDeck = []string{cardItem, cardGold}
	g.flipRoomCard(p)
	if p.has("pendel") == nil || len(g.roomDeck) != 1 {
		t.Fatalf("tog inte den andra delen: väskan %v, leken %v", p.items, g.roomDeck)
	}
}

// De fasta och mörka korten: kistan, fjället och stenen ändrar ormens lek,
// det kalla guldet hörs, boet ger en varelse som anfaller säkert första
// rundan, och falluckan leder ner i källarvalven. På nivå 2 byts tomma kort
// mot mörka.
func TestDarkCards(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	r := putInRoom(g, pa, 4, 2)
	putInRoom(g, pb, 1, 1)

	r.card = cardChest
	g.flipRoomCard(pa)
	if r.chest < g.data.Leken.KistaMin || r.chest > g.data.Leken.KistaMax {
		t.Fatalf("kistan har %d guld", r.chest)
	}
	n := len(g.deck)
	r.card = cardScale
	g.flipRoomCard(pa)
	r.card = cardStone
	g.flipRoomCard(pa)
	if len(g.deck) != n+2 {
		t.Fatalf("ormens lek har %d kort, ville %d", len(g.deck), n+2)
	}

	gold := pa.Treasure
	logs(b)
	r.card = cardColdGold
	g.flipRoomCard(pa)
	if pa.Treasure != gold+g.data.Leken.KallaGuldet {
		t.Fatalf("det kalla guldet gav %d", pa.Treasure-gold)
	}
	if got := logs(b); len(got) > 0 {
		t.Fatalf("Bo hörde mynten i ett annat rum: %q", got)
	}

	g.monsters = nil
	r.card = cardNest
	g.flipRoomCard(pa)
	m := g.monsterAt(pa.X, pa.Y)
	if m == nil {
		t.Fatal("ingen varelse ur boet")
	}
	g.round++
	if g.lynne(m, pa) != 100 {
		t.Fatalf("lynnet %d första rundan", g.lynne(m, pa))
	}
	g.round++
	if g.lynne(m, pa) == 100 && g.data.monsterType(m.Type).Lynne < 100 {
		t.Fatal("varelsen är rasande också andra rundan")
	}

	g.monsters = nil
	r.card = cardHatch
	g.flipRoomCard(pa)
	if pa.Cellar == 0 {
		t.Fatal("falluckan ledde inte ner")
	}

	g.roomDeck = []string{cardEmpty, cardEmpty, cardEmpty, cardEmpty, cardGold}
	g.darkenDeck(2)
	cnt := map[string]int{}
	for _, c := range g.roomDeck {
		cnt[c]++
	}
	if cnt[cardNest] != g.data.Leken.Morka["2"][cardNest] || cnt[cardHatch] != g.data.Leken.Morka["2"][cardHatch] || cnt[cardGold] != 1 {
		t.Fatalf("leken efter nivå 2: %v", cnt)
	}
}

// Kartbiten visar rummen runt den som vänder den, men inte kammaren
// (docs/fler-kort-i-leken.md).
func TestMapPiece(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	p.X, p.Y = g.center(), g.center()-2
	if g.isChamber(p.X, p.Y) {
		p.Y++
	}
	g.reveal(p.X, p.Y)
	g.mapPiece(p)
	seen := 0
	for dy := -1; dy <= 1; dy++ {
		for dx := -1; dx <= 1; dx++ {
			x, y := p.X+dx, p.Y+dy
			if (dx != 0 || dy != 0) && g.inBounds(x, y) && !g.isChamber(x, y) {
				if !g.knowsRoom(p, x, y) {
					t.Fatalf("ser inte rummet %d,%d", x, y)
				}
				seen++
			}
			if g.isChamber(x, y) && g.knowsRoom(p, x, y) {
				t.Fatal("kartbiten visade kammaren")
			}
		}
	}
	if seen == 0 {
		t.Fatal("inga rum")
	}
}

// Den torra nischen ger den som hittade den ett liv när hen väntar, en
// gång. Brynstenen ger Kraft i fem rundor.
func TestNicheAndWhetstone(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	room := &g.rooms[pa.Y][pa.X]
	g.turnCard(pa, room, cardNiche, true)
	pa.HP, pb.HP = 1, 1
	pb.X, pb.Y = pa.X, pa.Y
	g.restInNiche(pb)
	if pb.HP != 1 {
		t.Fatal("en annan vilade i nischen")
	}
	g.restInNiche(pa)
	g.restInNiche(pa)
	if pa.HP != 1+g.data.Leken.NischLiv {
		t.Fatalf("liv %d", pa.HP)
	}
	k := g.kraft(pa)
	g.turnCard(pa, room, cardWhet, true)
	if g.kraft(pa) != k+g.data.Leken.BryneKraft || pa.Whet != g.data.Leken.BryneRundor {
		t.Fatalf("kraft %d -> %d, rundor %d", k, g.kraft(pa), pa.Whet)
	}
}

// Offerskålen ger guldet och ett vakna-kort i ormens lek. Gömstället tar
// halva guldet, och bara den som gömde det kan ta fram det; dör hen får
// nästa som kliver in det.
func TestBowlAndHidingPlace(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	room := &g.rooms[pa.Y][pa.X]
	room.Kind = "rum"
	g.turnCard(pa, room, cardBowl, true)
	gold, deck := pa.Treasure, len(g.deck)
	n := room.bowl
	g.takeHere(pa)
	if pa.Treasure != gold+n || room.bowl != 0 || len(g.deck) != deck+1 {
		t.Fatalf("skålen: guld %d -> %d, leken %d -> %d", gold, pa.Treasure, deck, len(g.deck))
	}

	g.turnCard(pa, room, cardHide, true)
	pa.Treasure = 41
	g.takeHere(pa)
	if pa.Treasure != 21 || room.hideGold != 20 || room.hideBy != pa.ID {
		t.Fatalf("gömt: bär %d, under stenen %d", pa.Treasure, room.hideGold)
	}
	pb.X, pb.Y, pb.Treasure = pa.X, pa.Y, 10
	if g.hideState(pb, room) != "" {
		t.Fatal("den andra kan ta vid stenen")
	}
	g.takeHere(pb)
	if pb.Treasure != 10 || room.hideGold != 20 {
		t.Fatal("den andra tog det gömda")
	}
	g.takeHere(pa)
	if pa.Treasure != 41 || room.hideGold != 0 {
		t.Fatalf("hämtat: bär %d", pa.Treasure)
	}
	g.takeHere(pa)
	pa.Status = statusDead
	g.deadsHiddenGold(pb)
	if pb.Treasure != 30 {
		t.Fatalf("den som kom efter fick %d", pb.Treasure-10)
	}
}

// Handen i väggen lägger guldet i kammaren, skinnet gör att värmen når
// längre och ljuset får solen att sjunka, men inte in i de sista rundorna.
func TestDarkHandSkinAndLight(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	room := &g.rooms[p.Y][p.X]
	cx, cy := g.chamber()
	p.Treasure = 15
	before := g.rooms[cy][cx].loose
	g.turnCard(p, room, cardHand, true)
	took := 15 - p.Treasure
	if took < 1 || g.rooms[cy][cx].loose != before+took {
		t.Fatalf("handen tog %d, kammaren %d -> %d", took, before, g.rooms[cy][cx].loose)
	}

	reach := g.warmReach(p)
	g.turnCard(p, room, cardSkin, true)
	if g.warmReach(p) != reach+g.data.Leken.SkinnVarme {
		t.Fatalf("värmen %d -> %d", reach, g.warmReach(p))
	}

	g.sun = 10
	g.turnCard(p, room, cardDusk, true)
	if g.sun != 9 {
		t.Fatalf("solen %d", g.sun)
	}
	g.sun = g.data.Leken.LjusetSol
	g.turnCard(p, room, cardDusk, true)
	if g.sun != g.data.Leken.LjusetSol {
		t.Fatalf("solen sjönk in i de sista rundorna: %d", g.sun)
	}
}
