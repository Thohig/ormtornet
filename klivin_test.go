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

// Människorna röstar om AI-spelarna i lobbyn. Tornet tar mitten av
// rösterna, och en människa som kommer in tar en AI-spelares plats.
func TestWalkinAIVote(t *testing.T) {
	g := walkinGame(t)
	a, b, c := testClient(), testClient(), testClient()
	g.Join(a, "Alva")
	size := g.size
	g.VoteAI(a, 0)
	if n := g.botCount(); n != 0 {
		t.Fatalf("Alva röstade på 0: %d AI", n)
	}
	if g.size > size {
		t.Errorf("tornet växte när AI-spelarna gick: %d till %d", size, g.size)
	}
	g.VoteAI(a, 5)
	if n := g.botCount(); n != 5 {
		t.Fatalf("Alva röstade på 5: %d AI", n)
	}
	if g.size < size {
		t.Errorf("tornet krympte när AI-spelarna kom: %d till %d", size, g.size)
	}
	// Bo tar en AI-spelares plats, och Alvas röst räknas om.
	g.Join(b, "Bo")
	if n := g.botCount(); n != 4 {
		t.Fatalf("Bo kom in: %d AI", n)
	}
	if v := g.stateFor(b.player).Players[0].AIRost; v == nil || *v != 4 {
		t.Fatalf("Alvas röst syns som %v", v)
	}
	// Två röster: den lägre av de två i mitten.
	g.VoteAI(b, 1)
	if n := g.botCount(); n != 1 {
		t.Fatalf("Alva 4 och Bo 1: %d AI", n)
	}
	g.Join(c, "Cia")
	g.VoteAI(c, 2) // fem vandrare
	if n := g.botCount(); n != 2 {
		t.Fatalf("tre röster om 6, 3 och 5 vandrare: %d AI, väntade 2", n)
	}
	// Den som går tar sin röst med sig.
	g.Leave(c)
	if n := g.botCount(); n != 1 {
		t.Fatalf("efter att Cia gick: %d AI", n)
	}
	// Ingen kan rösta på fler än det finns plats för.
	g.VoteAI(a, 99)
	g.VoteAI(b, 99)
	if n := g.botCount(); n != maxPlayers-2 {
		t.Fatalf("för många: %d AI", n)
	}
	// Utanför lobbyn gäller rösten inte.
	g.ForceStart()
	g.VoteAI(a, 0)
	if g.aiVoteOf(a.player) != nil {
		t.Error("rösten syns utanför lobbyn")
	}
}

// Den sista människan i slutet kommer vidare till lobbyn när de andra har
// gått, också i ett torn helt utan AI-spelare: minsta antalet vandrare
// gäller för att börja vandringen, inte för att lämna slutet.
func TestLastHumanLeavesEnd(t *testing.T) {
	g, a, b := startTwo(t)
	g.cfg.Walkin, g.cfg.Classes = true, true
	g.leaveWait = 0
	g.endGame()
	if g.phase != phaseEnd {
		t.Fatalf("fas %s", g.phase)
	}
	g.Ready(a)
	g.Leave(b)
	if g.phase != phaseLobby {
		t.Fatalf("den sista som är kvar står i fasen %s", g.phase)
	}
	// Och tvärtom: den som går sist i ordningen.
	g, a, b = startTwo(t)
	g.cfg.Walkin, g.cfg.Classes = true, true
	g.leaveWait = 0
	g.endGame()
	g.Leave(b)
	g.Ready(a)
	if g.phase != phaseLobby {
		t.Fatalf("redo efter att den andra gick: fas %s", g.phase)
	}
}

// Går den sista människan medan AI-spelarna vandrar blir tornet lobby när
// vandringen tar slut.
func TestLastHumanLeftBeforeEnd(t *testing.T) {
	g := walkinGame(t)
	g.leaveWait = 0
	a := testClient()
	g.Join(a, "Alva")
	g.ForceStart()
	g.startGame()
	a.player.Status = statusDead
	g.Leave(a)
	if g.phase == phasePlay {
		g.endGame()
	}
	if g.phase != phaseLobby || g.humansPresent() != 0 {
		t.Fatalf("efter slutet: %s, %d människor", g.phase, g.humansPresent())
	}
}
