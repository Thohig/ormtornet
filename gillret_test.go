package main

import "testing"

// TestSnare: den som bär gillret och väntar gillrar en fälla, som inte slår
// till på henom själv men på nästa som går in, och den som gillrade får
// veta det.
func TestSnare(t *testing.T) {
	g, a, b := startTwo(t)
	p, o := a.player, b.player
	openRoom(g, p, 4, 3)
	r := &g.rooms[3][4]
	r.Event = ""
	r.Doors = [4]bool{true, true, true, true}
	g.give(p, "gillret")
	p.Action = actWait
	g.playTurn(p)
	if r.snare.trap == "" || r.snare.by != p.ID || p.has("gillret") != nil {
		t.Fatalf("gillret lades inte: %+v", r.snare)
	}
	// Den som gillrade går ut och in igen utan att något händer.
	g.springSnare(p)
	if r.snare.trap == "" {
		t.Fatal("gillret slog till på den som gillrade det")
	}
	// Nästa som går in.
	o.X, o.Y, o.Status = 4, 3, statusIn
	p.X, p.Y = 1, 1 // långt bort: en roterande fälla kan kasta in den andre i ett grannrum
	trap := g.data.trap(r.snare.trap)
	logs(a)
	g.springSnare(o)
	if r.snare.trap != "" || !o.Seen[trap.ID] {
		t.Fatalf("gillret slog inte till på nästa: %+v", r.snare)
	}
	if !containsPart(logs(a), "Långt bort slår ditt gillre igen") {
		t.Fatalf("den som gillrade fick inget kort: fällan %s", trap.ID)
	}
}

// TestSnareNeedsTwoDoors: ett rum med en enda dörr går inte att gillra.
func TestSnareNeedsTwoDoors(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	openRoom(g, p, 4, 3)
	g.rooms[3][4].Event = ""
	g.rooms[3][4].Doors = [4]bool{true, false, false, false}
	g.give(p, "gillret")
	if g.canSnare(p) {
		t.Fatal("gillra i ett rum med en dörr")
	}
}
