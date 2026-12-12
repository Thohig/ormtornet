package main

import (
	"testing"
	"time"
)

func lobbyOf(t *testing.T, names ...string) (*Game, []*Client) {
	t.Helper()
	g := testGame(t)
	var cs []*Client
	for _, n := range names {
		c := testClient()
		g.Join(c, n)
		cs = append(cs, c)
	}
	return g, cs
}

func phaseOf(g *Game) string {
	g.mu.Lock()
	defer g.mu.Unlock()
	return g.phase
}

// Fler än hälften räknar ner, och sedan följer de som inte var redo med.
func TestVoteMajority(t *testing.T) {
	defer func(w time.Duration) { voteWait = w }(voteWait)
	voteWait = 50 * time.Millisecond
	g, cs := lobbyOf(t, "Alva", "Bo", "Cid")
	g.Ready(cs[0])
	if g.vote != nil {
		t.Fatal("en av tre räknar ner")
	}
	g.Ready(cs[1])
	if g.vote == nil || g.phase != phaseLobby {
		t.Fatalf("två av tre: %s, nedräkning %v", g.phase, g.vote != nil)
	}
	if st := g.stateFor(cs[2].player); st.DeadlineMs <= 0 {
		t.Error("sidan ser inte nedräkningen")
	}
	eventually(t, "starten", func() bool { return phaseOf(g) != phaseLobby })
	if cs[2].player.Status != statusIn {
		t.Errorf("den som inte var redo följde inte med: %s", cs[2].player.Status)
	}
}

// Två behöver båda, och alla redo börjar genast.
func TestVoteTwoAndAll(t *testing.T) {
	g, cs := lobbyOf(t, "Alva", "Bo")
	g.Ready(cs[0])
	if g.vote != nil || g.phase != phaseLobby {
		t.Fatal("en av två räcker inte")
	}
	g.Ready(cs[1])
	if g.phase == phaseLobby || g.vote != nil {
		t.Fatalf("båda redo: %s", g.phase)
	}
}

// Den som kommer kan ta bort majoriteten, och då stannar nedräkningen.
func TestVoteLostByNewcomer(t *testing.T) {
	g, cs := lobbyOf(t, "Alva", "Bo", "Cid")
	g.Ready(cs[0])
	g.Ready(cs[1])
	if g.vote == nil {
		t.Fatal("ingen nedräkning")
	}
	g.Join(testClient(), "Dag")
	if g.vote != nil {
		t.Error("två av fyra räknar ner")
	}
}

// AI-spelarna har inga röster.
func TestVoteBotsDoNotVote(t *testing.T) {
	g, cs := lobbyOf(t, "Alva", "Bo", "Cid")
	g.cfg.AI = 4
	g.syncBots(false)
	g.Ready(cs[0])
	if g.vote != nil {
		t.Fatal("AI-spelarna röstade")
	}
	g.Ready(cs[1])
	if g.vote == nil {
		t.Fatal("två av tre människor räknar inte ner")
	}
}

// I slutet röstar man om nästa torn på samma sätt.
func TestVoteAtTheEnd(t *testing.T) {
	defer func(w time.Duration) { voteWait = w }(voteWait)
	voteWait = 50 * time.Millisecond
	g, cs := lobbyOf(t, "Alva", "Bo", "Cid")
	for _, c := range cs {
		g.Ready(c)
	}
	g.endGame()
	g.cfg.Classes = true
	g.Ready(cs[0])
	g.Ready(cs[1])
	if g.vote == nil || g.phase != phaseEnd {
		t.Fatalf("slutet: %s, nedräkning %v", g.phase, g.vote != nil)
	}
	eventually(t, "lobbyn", func() bool { return phaseOf(g) == phaseLobby })
}

// eventually väntar högst två sekunder på att ok blir sant.
func eventually(t *testing.T, what string, ok func() bool) {
	t.Helper()
	for end := time.Now().Add(2 * time.Second); !ok(); time.Sleep(10 * time.Millisecond) {
		if time.Now().After(end) {
			t.Fatalf("väntade förgäves på %s", what)
		}
	}
}
