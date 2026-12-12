package main

import (
	"testing"
	"time"
)

// setAI ger tornet n AI-spelare, som en tornväktare utan Kliv in.
func setAI(g *Game, n int) {
	g.mu.Lock()
	defer g.mu.Unlock()
	g.cfg.AI = n
	g.syncBots(false)
}

func countBots(g *Game) int {
	g.mu.Lock()
	defer g.mu.Unlock()
	return g.botCount()
}

func TestBotStepsAsideForHuman(t *testing.T) {
	g := testGame(t)
	setAI(g, 7)
	a, b := testClient(), testClient()
	g.Join(a, "Alva")
	if a.player == nil || countBots(g) != 7 {
		t.Fatalf("Alva kom inte in bredvid sju datorspelare (%d)", countBots(g))
	}
	g.Join(b, "Bo")
	if b.player == nil {
		t.Fatal("Bo kom inte in fast en datorspelare kunde gå")
	}
	if n := countBots(g); n != 6 {
		t.Fatalf("%d datorspelare, ville ha 6", n)
	}
	g.Leave(b)
	if n := countBots(g); n != 7 {
		t.Fatalf("%d datorspelare efter att Bo gick, ville ha 7", n)
	}
}

func TestForceStart(t *testing.T) {
	g := testGame(t)
	if g.ForceStart() {
		t.Fatal("startade utan människor")
	}
	a := testClient()
	g.Join(a, "Alva") // inte redo, och min är 2
	if !g.ForceStart() || g.phase != phasePlay {
		t.Fatal("Starta nu startade inte")
	}
	if g.ForceStart() {
		t.Fatal("startade en gång till mitt i spelet")
	}
}

func TestAutoSunAndTurn(t *testing.T) {
	for size, want := range map[int]int{9: 40, 11: 50, 13: 60} {
		if got := autoSun(size); got != want {
			t.Errorf("autoSun(%d) = %d, ville ha %d", size, got, want)
		}
	}
	for humans, want := range map[int]int{0: 30, 1: 30, 4: 30, 5: 35, 6: 35, 7: 40, 8: 40} {
		if got := int(autoTurn(humans).Seconds()); got != want {
			t.Errorf("autoTurn(%d) = %d s, ville ha %d", humans, got, want)
		}
	}

	// Solen följer tornets storlek.
	g := testGame(t)
	g.cfg.SunMax = 0
	g.cfg.TurnTime = 0
	g.cfg.MinPlayers = 1
	g.AddBots(6)
	if g.size != 11 || g.sunMax != 50 || g.sun != 50 {
		t.Fatalf("automatiskt: torn %d, sol %d av %d", g.size, g.sun, g.sunMax)
	}
	if g.turnTime() != 30*time.Second {
		t.Fatalf("turtid %s", g.turnTime())
	}
}

// endedGame ger ett torn där en vandring med Alva och två AI-spelare är
// slut, så att slutskärmen visas.
func endedGame(t *testing.T) (*Game, *Client) {
	t.Helper()
	g := testGame(t)
	a := testClient()
	g.Join(a, "Alva")
	setAI(g, 2)
	g.ForceStart()
	if g.phase != phasePlay {
		t.Fatalf("fas %s, ville ha vandringen", g.phase)
	}
	g.endGame()
	if g.phase != phaseEnd {
		t.Fatalf("fas %s, ville ha slut", g.phase)
	}
	return g, a
}
