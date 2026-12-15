package main

import "testing"

// TestSourPool: den sura pölen tar en femtedel av guldet och inget liv,
// och guldboken skriver ner det.
func TestSourPool(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	openRoom(g, p, 4, 3)
	p.Treasure, p.HP = 50, 5
	g.trigger(p, g.data.trap("sur_pol"), 0)
	if p.Treasure != 40 || p.HP != 5 {
		t.Fatalf("guld %d och liv %d, ville 40 och 5", p.Treasure, p.HP)
	}
	if n := len(p.goldLog); n == 0 || p.goldLog[n-1].kind != "pol" || p.goldLog[n-1].amount != -10 {
		t.Fatalf("guldboken: %+v", p.goldLog)
	}
}

// TestTeeth: tänderna tar ett liv och låser fast en runda.
func TestTeeth(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	openRoom(g, p, 4, 3)
	p.HP = 5
	g.trigger(p, g.data.trap("tander"), 0)
	if p.HP != 4 || p.Stuck != 1 {
		t.Fatalf("liv %d och fast %d, ville 4 och 1", p.HP, p.Stuck)
	}
}
