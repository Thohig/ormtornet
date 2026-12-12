package main

import (
	"testing"
	"time"
)

func walkinGame(t *testing.T) *Game {
	t.Helper()
	g := testGame(t)
	g.cfg.Walkin = true
	g.syncBots(false)
	return g
}

// Ett kliv in-torn fylls upp med AI-spelare till fyra, som ger plats för
// människorna, och väntar bara när det finns någon i lobbyn.
func TestWalkinFillsUp(t *testing.T) {
	g := walkinGame(t)
	if n := g.botCount(); n != walkinCrowd {
		t.Fatalf("tomt torn: %d AI", n)
	}
	if g.walkin != nil {
		t.Fatal("väntar utan människor")
	}
	a, b := testClient(), testClient()
	g.Join(a, "Alva")
	g.Join(b, "Bo")
	if n := g.botCount(); n != walkinCrowd-2 {
		t.Fatalf("med två människor: %d AI", n)
	}
	if g.walkin == nil || time.Until(g.deadline) < walkinWait-time.Second {
		t.Fatal("väntetiden började inte")
	}
	if st := g.stateFor(a.player); st.DeadlineMs <= 0 {
		t.Error("sidan ser inte väntetiden")
	}
	g.Leave(a)
	g.Leave(b)
	if g.walkin != nil {
		t.Error("väntar fast alla har gått")
	}
	if n := g.botCount(); n != walkinCrowd {
		t.Errorf("efter att alla gick: %d AI", n)
	}
}

// Det startar när alla är redo, och annars när väntetiden är slut.
func TestWalkinStarts(t *testing.T) {
	g := walkinGame(t)
	a := testClient()
	g.Join(a, "Alva")
	g.Ready(a)
	if g.phase == phaseLobby || g.walkin != nil {
		t.Fatalf("alla redo: %s", g.phase)
	}

	defer func(w time.Duration) { walkinWait = w }(walkinWait)
	walkinWait = 50 * time.Millisecond
	g = walkinGame(t)
	g.Join(testClient(), "Bo")
	for end := time.Now().Add(2 * time.Second); ; time.Sleep(10 * time.Millisecond) {
		g.mu.Lock()
		phase := g.phase
		g.mu.Unlock()
		if phase != phaseLobby {
			break
		}
		if time.Now().After(end) {
			t.Fatalf("startade inte efter väntetiden: %s", phase)
		}
	}
}

// När alla människor har gått från slutet går tornet tillbaka till lobbyn,
// så att det kan ta emot nya.
func TestWalkinEmptyEnd(t *testing.T) {
	g := walkinGame(t)
	g.leaveWait = 0
	a := testClient()
	g.Join(a, "Alva")
	g.ForceStart()
	g.startGame()
	g.endGame()
	g.Leave(a)
	if g.phase != phaseLobby || g.humansPresent() != 0 || g.botCount() != walkinCrowd {
		t.Fatalf("efter slutet: %s, %d människor, %d AI", g.phase, g.humansPresent(), g.botCount())
	}
}

// Utan -kliv-in är allt som förut.
func TestNotWalkin(t *testing.T) {
	g := testGame(t)
	g.syncBots(false)
	a := testClient()
	g.Join(a, "Alva")
	if g.botCount() != 0 || g.walkin != nil {
		t.Fatal("vanligt torn betedde sig som kliv in")
	}
}
