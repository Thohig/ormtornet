package main

import "testing"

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
