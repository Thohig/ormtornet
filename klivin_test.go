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

// Ett torn i molnet fylls upp med AI-spelare till fyra, som ger plats för
// människorna.
func TestWalkinFillsUp(t *testing.T) {
	g := walkinGame(t)
	if n := g.botCount(); n != walkinCrowd {
		t.Fatalf("tomt torn: %d AI", n)
	}
	a, b := testClient(), testClient()
	g.Join(a, "Alva")
	g.Join(b, "Bo")
	if n := g.botCount(); n != walkinCrowd-2 {
		t.Fatalf("med två människor: %d AI", n)
	}
	if s := g.Status(); s.Free != maxPlayers-2 {
		t.Errorf("lediga platser: %d", s.Free)
	}
	g.Leave(a)
	g.Leave(b)
	if n := g.botCount(); n != walkinCrowd {
		t.Errorf("efter att alla gick: %d AI", n)
	}
}

// Det startar när alla är redo, och väntar annars så länge det behövs: det
// finns ingen väntetid som startar det ändå (docs/utan-spelledare.md).
func TestWalkinStarts(t *testing.T) {
	g := walkinGame(t)
	a := testClient()
	g.Join(a, "Alva")
	g.Ready(a)
	if g.phase == phaseLobby {
		t.Fatalf("alla redo: %s", g.phase)
	}

	g = walkinGame(t)
	b := testClient()
	g.Join(b, "Bo")
	time.Sleep(50 * time.Millisecond)
	if g.phase != phaseLobby || !g.startAt().IsZero() {
		t.Fatalf("startade utan att någon var redo: %s", g.phase)
	}
	if st := g.stateFor(b.player); st.DeadlineMs > 0 {
		t.Error("sidan ser en väntetid")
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
	if g.botCount() != 0 {
		t.Fatal("vanligt torn betedde sig som kliv in")
	}
}
