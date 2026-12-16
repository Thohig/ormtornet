package main

import (
	"strings"
	"testing"
)

// Med benluren hör man en varelse i grannrummet när man kommer in.
func TestHornHearsMonsterNextDoor(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	x, y := g.center()-1, g.center()
	putInRoom(g, p, x, y)
	g.monsters = append(g.monsters, &Monster{ID: 71, Type: g.data.Monster.Typer[0].ID, X: x - 1, Y: y, HP: 2})
	logs(a)
	g.hornListen(p)
	if len(logs(a)) != 0 {
		t.Fatal("hörde något utan benluren")
	}
	g.give(p, "benlur")
	g.hornListen(p)
	got := strings.Join(logs(a), "\n")
	if !strings.Contains(got, g.data.Riktningar[West]) {
		t.Fatalf("hörde inte varelsen åt väster: %q", got)
	}
}

