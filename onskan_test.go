package main

import (
	"strings"
	"testing"
)

// Önskan i lobbyn: alla ser vad de andra önskar och hur många som önskar
// varje klass (docs/klassen-i-lobbyn.md).
func TestWishInLobby(t *testing.T) {
	g, a, b := classGame(t)
	g.Wish(a, "tjuv")
	g.Wish(b, "tjuv")
	g.Wish(b, "okand") // ingen sådan klass: Bo önskar fortfarande tjuven
	st := g.stateFor(a.player)
	var tjuv *classView
	for _, c := range st.Offer {
		if c.ID == "tjuv" {
			tjuv = c
		}
	}
	if tjuv == nil || tjuv.Onskas != 2 || !tjuv.Din {
		t.Fatalf("kortet tjuven: %+v", tjuv)
	}
	if v := viewOf(st, b.player); v.Onskan != "tjuv" {
		t.Fatalf("Bos önskan syns inte: %+v", v)
	}
	g.Wish(b, "")
	if b.player.wish != "" {
		t.Fatal("önskan gick inte att ta bort")
	}
}

// Den som ensam önskade en klass får den, och en krock avgörs med lott
// ur fröet: samma frö ger samma utfall, och den som förlorade får veta
// vem som fick klassen på inträdeskortet.
func TestWishesGranted(t *testing.T) {
	play := func(seed uint64) (*Game, *Player, *Player) {
		g, a, b := classGame(t)
		c := testClient()
		g.Join(c, "Cilla")
		g.Wish(a, "tjuv")
		g.Wish(b, "tjuv")
		g.Wish(c, "ortkvinna")
		g.nextSeed = seed
		g.startGame()
		if c.player.classID != "ortkvinna" {
			t.Fatalf("Cilla fick %q", c.player.classID)
		}
		return g, a.player, b.player
	}
	_, pa, pb := play(7)
	win, lose := pa, pb
	if pb.classID == "tjuv" {
		win, lose = pb, pa
	}
	if win.classID != "tjuv" || lose.classID == "" || lose.classID == "tjuv" || lose.classID == "ortkvinna" {
		t.Fatalf("Alva %q, Bo %q", pa.classID, pb.classID)
	}
	// Inträdeskortet säger vem som fick klassen, och inte att tornet valde
	// för att man inte hann.
	if len(lose.journal) == 0 {
		t.Fatal("inget inträdeskort")
	}
	text := render(lose.journal[0].Cards[0].Text, langSv)
	if !strings.Contains(text, win.Name) || strings.Contains(text, "hann inte") {
		t.Fatalf("inträdeskortet: %q", text)
	}
	for range 3 {
		_, qa, qb := play(7)
		if qa.classID != pa.classID || qb.classID != pb.classID {
			t.Fatalf("samma frö gav %q och %q, förut %q och %q", qa.classID, qb.classID, pa.classID, pb.classID)
		}
	}
}

// AI-vandrarna önskar inget, och önskningarna syns inte utanför lobbyn.
func TestWishOnlyInLobby(t *testing.T) {
	g, a, _ := classGame(t)
	g.Wish(a, "tjuv")
	g.startGame()
	g.Wish(a, "pilgrim")
	if a.player.wish != "tjuv" {
		t.Fatal("önskan ändrades under vandringen")
	}
	if v := viewOf(g.stateFor(a.player), a.player); v.Onskan != "" {
		t.Fatalf("önskan syns under vandringen: %+v", v)
	}
}
