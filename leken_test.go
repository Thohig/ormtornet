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
	if len(v.Leken) != len(deckKinds)+1 {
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
