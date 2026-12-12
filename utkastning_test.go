package main

import (
	"strings"
	"testing"
	"time"
)

// Den som står still räknas inte i majoriteten, men alla redo behövs
// fortfarande för att börja genast (docs/missbruk.md, steg 4).
func TestVoteIgnoresStill(t *testing.T) {
	defer func(w, s time.Duration) { voteWait, lobbyStill = w, s }(voteWait, lobbyStill)
	voteWait, lobbyStill = 50*time.Millisecond, 150*time.Millisecond
	g, cs := lobbyOf(t, "Alva", "Bo")
	g.Ready(cs[0])
	if g.vote != nil || g.phase != phaseLobby {
		t.Fatal("en av två räknar ner innan den andra står still")
	}
	// När Bo har stått still räknar tornet om av sig självt, och Alva är en
	// majoritet av dem som räknas.
	eventually(t, "starten utan den som står still", func() bool { return phaseOf(g) != phaseLobby })

	// Den som gör något räknas igen.
	g2, cs2 := lobbyOf(t, "Alva", "Bo", "Cid")
	g2.mu.Lock()
	for _, c := range cs2 {
		c.player.lastDone = time.Now().Add(-time.Hour)
	}
	g2.phaseSince = time.Now().Add(-time.Hour)
	cs2[1].player.lastDone = time.Now()
	n, humans, active, ready := g2.votes()
	g2.mu.Unlock()
	if n != 3 || humans != 3 || active != 1 || ready != 0 {
		t.Fatalf("rösterna: %d %d %d %d", n, humans, active, ready)
	}
}

func sentText(c *Client, kind string) string {
	var out []string
	for len(c.send) > 0 {
		if b := string(<-c.send); strings.Contains(b, `"t":"`+kind+`"`) {
			out = append(out, b)
		}
	}
	return strings.Join(out, "\n")
}

// Spelledaren kastar ut en vandrare, som inte kommer in igen förrän nästa
// vandring har börjat.
func TestKick(t *testing.T) {
	g := testGame(t)
	host, a, b := testClient(), testClient(), testClient()
	host.local, a.addr, b.addr = true, "a", "b"
	g.Join(host, "Värd")
	host.player.vard = true
	g.Join(a, "Alva")
	g.Join(b, "Bo")
	if g.Kick(host.player.Slot) {
		t.Fatal("spelledarens egen vandrare kastades ut")
	}
	slot := a.player.Slot
	if !g.Kick(slot) {
		t.Fatal("Alva kastades inte ut")
	}
	if sentText(a, "utkastad") == "" {
		t.Fatal("Alva fick inget besked")
	}
	g.mu.Lock()
	g.Leave(a) // förbindelsen stängs
	g.mu.Unlock()

	again := testClient()
	again.addr = "a"
	g.Join(again, "")
	if again.player != nil || sentText(again, "utkastad") == "" {
		t.Fatal("den utkastade kom in igen")
	}
	// Vandringen börjar: de utkastade får komma tillbaka i slutet.
	g.mu.Lock()
	g.setPhase(phasePlay)
	g.mu.Unlock()
	if g.isBanned(again) {
		t.Fatal("utkastningen gällde efter att vandringen började")
	}
	if g.Kick(b.player.Slot) {
		t.Fatal("en vandrare kastades ut under vandringen")
	}
}
