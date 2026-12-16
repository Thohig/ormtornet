package main

import (
	"math/rand/v2"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

// I ett torn med båda språken får vandrarna också tillnamn, och namnet
// känns igen på båda språken när sidan ansluter igen.
func TestBilingualNamesHaveSurnames(t *testing.T) {
	d, err := loadBilingual("data")
	if err != nil {
		t.Fatal(err)
	}
	g := NewGame(d, Config{SunMax: 10, TurnTime: time.Hour, MinPlayers: 2})
	withSurname := 0
	for range 20 {
		name := g.randomName()
		if strings.Contains(name, " ") {
			withSurname++
		}
		if nameLen(name) > maxNameLen {
			t.Fatalf("för långt: %q", name)
		}
		for _, l := range languages {
			if !sameName(name, render(name, l)) {
				t.Fatalf("%q känns inte igen på %s", name, l)
			}
		}
	}
	if withSurname == 0 {
		t.Fatal("inget namn fick ett tillnamn")
	}
}

// En join som avvisas mitt i vandringen rör inte tornets slump.
func TestRefusedJoinKeepsTowerRandom(t *testing.T) {
	g, _, _ := twoPlaying(t, 0)
	g.rng = rand.New(rand.NewPCG(1, 2))
	g.Join(testClient(), "")
	g.Join(testClient(), "Alva")
	if g.rng.Uint64() != rand.New(rand.NewPCG(1, 2)).Uint64() {
		t.Fatal("tornets slump ändrades av en join som avvisades")
	}
}

// Den som kommer i slutet tar inte platsen för en vandrare som är med i
// placeringen.
func TestLateJoinKeepsFinishedWalkers(t *testing.T) {
	g := testGame(t)
	var cs []*Client
	for _, n := range []string{"Alva", "Bo", "Cid", "Dagny", "Erik", "Frej", "Gun", "Hedda"} {
		c := testClient()
		g.Join(c, n)
		cs = append(cs, c)
	}
	for _, c := range cs {
		g.Ready(c)
	}
	if g.phase != phasePlay {
		t.Fatal("vandringen startade inte")
	}
	g.mu.Lock()
	g.endGame()
	g.mu.Unlock()
	before := len(g.results())
	g.Leave(cs[1]) // Bo laddar om sidan
	if f := g.Status().Free; f != 0 {
		t.Fatalf("salen visar %d lediga platser i slutet", f)
	}
	late := testClient()
	g.Join(late, "Sen")
	if late.player != nil {
		t.Fatal("den som kom sent tog en plats i slutet")
	}
	if len(g.results()) != before {
		t.Fatalf("placeringen har %d vandrare, förut %d", len(g.results()), before)
	}
	b2 := testClient()
	g.Join(b2, "Bo")
	if b2.player != cs[1].player {
		t.Fatal("Bo kom inte tillbaka till sin vandring")
	}
}

// Ett anfall från förra vandringen styr inte vem man slåss mot i nästa.
func TestAttackForgottenBetweenWalks(t *testing.T) {
	g, a, _ := twoPlaying(t, 0)
	p := a.player
	p.attackedBy, p.attackedRound = 99, 40
	g.placeAtCorner(p)
	if p.attackedBy != 0 || p.attackedRound != 0 {
		t.Fatal("anfallet från förra vandringen följde med")
	}
}

// Ägget kläcks inte i kammaren: det väntar på ett rum där ynglet kan
// krypa fram.
func TestEggWaitsOutsideChamber(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	putInRoom(g, p, g.chamberX, g.chamberY)
	g.give(p, "agg")
	for range 14 {
		g.ageItems(p)
	}
	if p.has("agg") == nil || g.monsterAt(g.chamberX, g.chamberY) != nil {
		t.Fatal("ägget kläcktes i kammaren")
	}
	putInRoom(g, p, 4, 3)
	g.ageItems(p)
	if p.has("agg") != nil || g.monsterAt(4, 3) == nil {
		t.Fatal("ägget kläcktes inte utanför kammaren")
	}
}

// Ett föremål som tappas behåller det det har varit med om.
func TestDroppedItemKeepsState(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	putInRoom(g, pa, 4, 3)
	var id string
	for _, it := range g.data.Foremal.Lista {
		if it.Anvandningar >= 2 {
			id = it.ID
			break
		}
	}
	if id == "" {
		t.Skip("inget föremål med flera användningar")
	}
	g.give(pa, id)
	pa.has(id).uses = 1
	g.dropAll(pa)
	putInRoom(g, pb, 4, 3)
	g.pickUp(pb)
	it := pb.has(id)
	if it == nil || it.uses != 1 {
		t.Fatalf("Bo fick %+v", it)
	}
	if len(g.rooms[3][4].held) != 0 {
		t.Fatal("föremålet ligger kvar i rummet")
	}
}

// Bara en WebSocket till ett torn räknas i WebSocket-takten.
func TestTowerSocketOnly(t *testing.T) {
	for _, c := range []struct {
		method, path string
		want         bool
	}{
		{"GET", "abc/ws", true},
		{"GET", "repris/abc", false},
		{"GET", "annaler", false},
		{"POST", "abc/ws", false},
		{"GET", "abc/intro", false},
	} {
		r := httptest.NewRequest(c.method, "/ormtornet/"+c.path, nil)
		r.Header.Set("Upgrade", "websocket")
		if got := isTowerSocket(r, c.path); got != c.want {
			t.Errorf("%s %s: %v", c.method, c.path, got)
		}
	}
}
