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
