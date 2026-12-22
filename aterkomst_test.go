package main

import (
	"testing"
	"time"
)

// stopTimers stoppar tornets tidtagare när provet är slut, så att ingen
// går ut under nästa prov.
func stopTimers(t *testing.T, g *Game) {
	t.Cleanup(func() {
		g.mu.Lock()
		defer g.mu.Unlock()
		for _, tm := range []*time.Timer{g.leaveTimer, g.stillTimer} {
			if tm != nil {
				tm.Stop()
			}
		}
		g.leaveTimer, g.stillTimer = nil, nil
	})
}

// waitPhase väntar högst d på att tornet kommer till fasen.
func waitPhase(g *Game, phase string, d time.Duration) bool {
	for end := time.Now().Add(d); time.Now().Before(end); time.Sleep(10 * time.Millisecond) {
		if phaseOf(g) == phase {
			return true
		}
	}
	return phaseOf(g) == phase
}

// Den som stod still, gjorde något under nedräkningen och sedan står still
// igen hindrar inte de andra: tornet vaktar på hen en gång till.
func TestStillAgainAfterCountdown(t *testing.T) {
	defer func(w, s time.Duration) { voteWait, lobbyStill = w, s }(voteWait, lobbyStill)
	voteWait, lobbyStill = 60*time.Millisecond, 150*time.Millisecond
	g, cs := lobbyOf(t, "Alva", "Bo")
	g.mu.Lock()
	g.Ready(cs[0])
	g.mu.Unlock()

	// Bo står still, och nedräkningen börjar.
	counting := false
	for end := time.Now().Add(2 * time.Second); time.Now().Before(end) && !counting; time.Sleep(5 * time.Millisecond) {
		g.mu.Lock()
		if counting = g.vote != nil; counting {
			// Bo gör något under nedräkningen, som serve bokför det.
			cs[1].player.lastDone = time.Now()
		}
		g.mu.Unlock()
	}
	if !counting {
		t.Fatal("ingen nedräkning när Bo stod still")
	}
	time.Sleep(voteWait + 40*time.Millisecond)
	if p := phaseOf(g); p != phaseLobby {
		t.Fatalf("nedräkningen gick ut fast Bo gjorde något: %s", p)
	}
	// Sedan står Bo still igen, och Alva är en majoritet av dem som räknas.
	if !waitPhase(g, phasePlay, 2*time.Second) {
		t.Fatal("vandringen började aldrig fast Bo står still igen")
	}
}

// Väntan på den som har gått räknas från det senaste avbrottet: en gammal
// väntan startar inte vandringen strax efter ett nytt avbrott.
func TestLeaveWaitFromLastLeave(t *testing.T) {
	g := walkinGame(t)
	stopTimers(t, g)
	g.leaveWait = 300 * time.Millisecond
	a, b := testClient(), testClient()
	g.Join(a, "Alva")
	g.Join(b, "Bo")
	g.Ready(a)
	g.Leave(b)
	time.Sleep(50 * time.Millisecond)
	b2 := testClient()
	g.mu.Lock()
	g.Join(b2, "Bo")
	g.mu.Unlock()
	time.Sleep(200 * time.Millisecond)
	g.mu.Lock()
	g.Leave(b2)
	g.mu.Unlock()
	time.Sleep(100 * time.Millisecond) // den första väntan är ute nu
	if p := phaseOf(g); p != phaseLobby {
		t.Fatalf("vandringen började 100 ms efter det andra avbrottet: %s", p)
	}
	if !waitPhase(g, phasePlay, 2*time.Second) {
		t.Fatal("vandringen började aldrig fast Bo inte kom tillbaka")
	}
}

// Detsamma i slutet: den som laddar om två gånger förlorar inte sin
// vandrare för att den första väntan går ut.
func TestLeaveWaitFromLastLeaveEnd(t *testing.T) {
	g := walkinGame(t)
	stopTimers(t, g)
	g.leaveWait = 300 * time.Millisecond
	a := testClient()
	g.Join(a, "Alva")
	g.Ready(a)
	if g.phase != phasePlay {
		t.Fatal("vandringen började inte")
	}
	alva := a.player
	g.mu.Lock()
	g.endGame()
	g.Leave(a)
	g.mu.Unlock()
	time.Sleep(50 * time.Millisecond)
	a2 := testClient()
	g.mu.Lock()
	g.Join(a2, "Alva")
	back := a2.player == alva
	g.mu.Unlock()
	if !back {
		t.Fatal("Alva fick inte tillbaka sin vandrare i slutet")
	}
	time.Sleep(200 * time.Millisecond)
	g.mu.Lock()
	g.Leave(a2)
	g.mu.Unlock()
	time.Sleep(100 * time.Millisecond)
	a3 := testClient()
	g.mu.Lock()
	defer g.mu.Unlock()
	g.Join(a3, "Alva")
	if g.phase != phaseEnd || a3.player != alva {
		t.Fatalf("den första väntan rev slutet: fas %s, samma vandrare %v", g.phase, a3.player == alva)
	}
}

// Den som kommer tillbaka med ett valt drag, när AI-spelarna valde under
// pausen, får rundan avgjord genast och inte när tiden är ute.
func TestReturnResolvesChosenRound(t *testing.T) {
	g := walkinGame(t)
	a := testClient()
	g.Join(a, "Alva")
	g.Ready(a)
	g.mu.Lock()
	defer g.mu.Unlock()
	if g.phase != phasePlay {
		t.Fatal("vandringen började inte")
	}
	round := g.round
	g.Act(a, actWait, 0)
	if g.round != round {
		t.Skip("rundan avgjordes innan Alva gick")
	}
	g.Leave(a)
	if !g.paused {
		t.Fatal("tornet pausade inte när den enda människan gick")
	}
	for _, p := range g.players {
		if p != nil && p.bot != nil {
			g.botAct(p, g.round)
		}
	}
	if g.round != round {
		t.Fatal("rundan avgjordes under pausen")
	}
	again := testClient()
	g.Join(again, "Alva")
	if g.paused {
		t.Fatal("pausen hävdes inte")
	}
	if g.phase == phasePlay && g.round == round {
		t.Fatalf("alla har valt (%v) men rundan står kvar", g.allChosen())
	}
}

// takenOverAndBack låter AI:n ta över Alva och välja åt alla under pausen,
// och ger sedan Alva tillbaka vandraren. left är tiden rundan hade kvar
// när pausen började.
func takenOverAndBack(t *testing.T, g *Game, left time.Duration) (*Client, *Player, int) {
	t.Helper()
	a := testClient()
	g.Join(a, "Alva")
	g.Ready(a)
	g.mu.Lock()
	defer g.mu.Unlock()
	round := g.round
	alva := a.player
	if left > 0 {
		g.armTimer(left)
	}
	g.Leave(a)
	alva.bot, alva.takenOver = &botBrain{}, true
	for _, p := range g.players {
		if p != nil && p.bot != nil && p.Action == "" {
			g.actPlayer(p, actWait, 0)
		}
	}
	if g.round != round || !g.paused {
		t.Fatalf("under pausen: runda %d → %d, paus %v", round, g.round, g.paused)
	}
	again := testClient()
	g.Join(again, "Alva")
	if again.player != alva || alva.bot != nil {
		t.Fatal("Alva fick inte tillbaka sin vandrare")
	}
	return again, alva, round
}

// Den som kommer tillbaka efter att AI:n tog över får hinna byta drag:
// rundan avgörs inte genast med AI:ns drag, fast alla har valt. Den
// avgörs när hen själv väljer.
func TestHandBackLetsHumanChange(t *testing.T) {
	g := walkinGame(t)
	again, alva, round := takenOverAndBack(t, g, 0)
	g.mu.Lock()
	defer g.mu.Unlock()
	if g.paused {
		t.Fatal("pausen hävdes inte")
	}
	if g.round != round {
		t.Fatal("rundan avgjordes genast med AI:ns drag")
	}
	if alva.Action != actWait {
		t.Fatalf("AI:ns drag ligger inte kvar: %q", alva.Action)
	}
	if left := time.Until(g.deadline); left <= 0 {
		t.Fatalf("rundan fick ingen tid kvar: %v", left)
	}
	g.Act(again, actWait, 0)
	if g.phase == phasePlay && g.round == round {
		t.Fatal("rundan står kvar fast Alva har valt själv")
	}
}

// Väljer hen inget avgörs rundan när tiden är ute, med AI:ns drag, och
// hen räknas inte som stilla. Har rundan nästan ingen tid kvar får hen
// minst returnGrace, eller hela turtiden om den är kortare.
func TestHandBackResolvesAtDeadline(t *testing.T) {
	g := walkinGame(t)
	g.mu.Lock()
	g.cfg.TurnTime = 150 * time.Millisecond
	g.mu.Unlock()
	_, alva, round := takenOverAndBack(t, g, time.Second)
	g.mu.Lock()
	defer g.mu.Unlock()
	if g.round != round {
		t.Fatal("rundan avgjordes genast med AI:ns drag")
	}
	// Pausen sparade den sekund rundan hade kvar, och den räcker för en
	// turtid på 150 ms: fristen lägger inget till.
	if left := time.Until(g.deadline); left <= 0 || left > time.Second {
		t.Fatalf("rundan har %v kvar, väntade högst en sekund", left)
	}
	if g.paused || g.timer == nil {
		t.Fatal("rundans klocka går inte")
	}
	g.resolve() // tiden går ut
	if g.phase == phasePlay && g.round == round {
		t.Fatal("rundan avgjordes inte när tiden var ute")
	}
	if alva.still != 0 {
		t.Fatalf("Alva räknas som stilla (%d) fast AI:ns drag spelades", alva.still)
	}
}

func TestHandBackGivesGrace(t *testing.T) {
	g := walkinGame(t)
	g.mu.Lock()
	g.cfg.TurnTime = 30 * time.Second
	g.mu.Unlock()
	// Pausen sparar minst en sekund, och det räcker inte för att byta drag.
	_, _, round := takenOverAndBack(t, g, 50*time.Millisecond)
	g.mu.Lock()
	defer g.mu.Unlock()
	if g.round != round {
		t.Fatal("rundan avgjordes genast")
	}
	if left := time.Until(g.deadline); left < returnGrace-time.Second || left > returnGrace {
		t.Fatalf("rundan har %v kvar, väntade %v", left, returnGrace)
	}
}
