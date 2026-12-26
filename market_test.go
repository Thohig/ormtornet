package main

import "testing"

// Namnen syns för alla, så namnet räcker inte för att ta tillbaka en
// vandrare: bara webbläsaren med samma märke får henne. En annan som
// skickar hennes namn under vandringen får nej, och hon kommer själv in.
func TestOnlyOwnMarkReturns(t *testing.T) {
	g := walkinGame(t)
	a := testClient()
	a.mark = "alvas"
	g.Join(a, "Alva")
	g.Ready(a)
	g.mu.Lock()
	defer g.mu.Unlock()
	if g.phase != phasePlay {
		t.Fatal("vandringen började inte")
	}
	alva := a.player
	g.Leave(a)

	for _, mark := range []string{"", "någon annans"} {
		thief := testClient()
		thief.mark = mark
		g.Join(thief, "Alva")
		if thief.player != nil {
			t.Fatalf("märket %q fick vandraren %s", mark, thief.player.Name)
		}
		if alva.client != nil {
			t.Fatalf("märket %q tog över Alva", mark)
		}
	}

	again := testClient()
	again.mark = "alvas"
	g.Join(again, "Alva")
	if again.player != alva || alva.client != again {
		t.Fatal("Alva fick inte tillbaka sin vandrare med sitt eget märke")
	}
}

// Efter att AI:n tog över gäller samma sak.
func TestTakenOverNeedsOwnMark(t *testing.T) {
	g := walkinGame(t)
	_, alva, _ := takenOverAndBack(t, g, 0)
	g.mu.Lock()
	defer g.mu.Unlock()
	alva.mark = "alvas"
	g.Leave(alva.client)
	alva.takenOver = true
	thief := testClient()
	thief.mark = "någon annans"
	g.Join(thief, "Alva")
	if thief.player != nil || alva.client != nil || !alva.takenOver {
		t.Fatal("en annan fick tillbaka vandraren från AI:n")
	}
}
