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

// Tjuven letar vidare i ett tomt rum och vänder nästa kort; kartritaren
// ser att en fälla väntar bredvid; örtkvinnan får ett liv av en dryck hon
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

	pb.classID = "kartritare"
	q := putInRoom(g, pb, 2, 2)
	q.Doors[East] = true
	n := g.reveal(3, 2)
	n.Doors[West], n.Event, n.Walked = true, "pilar", false
	if !g.seesDanger(pb, 3, 2) {
		t.Fatal("kartritaren såg inte fällan bredvid")
	}
	n.Event = ""
	if g.seesDanger(pb, 3, 2) {
		t.Fatal("kartritaren såg en fälla som inte finns")
	}

	pb.classID = "ortkvinna"
	pb.HP = 2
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
	g.give(p, "benlur")
	r := putInRoom(g, p, 4, 2)
	r.card = cardEmpty
	g.roomDeck = []string{cardItem, cardGold}
	g.flipRoomCard(p)
	if p.has("pipa") == nil || len(g.roomDeck) != 1 {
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
	if !containsPart(logs(b), g.data.DeckText("kalla_guldet_andra", "horn", g.hornToward(pb.X, pb.Y, pa.X, pa.Y))) {
		t.Fatal("Bo hörde inte mynten")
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
