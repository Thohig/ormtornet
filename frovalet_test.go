package main

import "testing"

// Människorna röstar om fröet i lobbyn. Fler än hälften på samma frö ger
// vandringen det, och den räknas inte i annalerna. Samma frö och samma
// antal vandrare ger samma torn.
func TestSeedVote(t *testing.T) {
	rooms := func(seed uint64) [][]Room {
		g := walkinGame(t)
		a, b := testClient(), testClient()
		g.Join(a, "Alva")
		g.Join(b, "Bo")
		g.VoteSeed(a, int(seed))
		if s := g.stateFor(a.player).Lobby.Fro; s != 0 {
			t.Fatalf("en av två röstade, och fröet är %d", s)
		}
		g.VoteSeed(b, int(seed))
		if s := g.stateFor(a.player).Lobby.Fro; s != seed {
			t.Fatalf("båda röstade, och fröet är %d", s)
		}
		if v := g.stateFor(b.player).Players[0].FroRost; v != seed {
			t.Fatalf("Alvas röst syns som %d", v)
		}
		start(g)
		if g.seed != seed || !g.ownSeed {
			t.Fatalf("vandringen fick fröet %d (eget %v)", g.seed, g.ownSeed)
		}
		// Rösten gäller en vandring: nästa lobby börjar utan den.
		for _, p := range g.players {
			if p != nil && p.seedVote != 0 {
				t.Fatalf("%s röstar fortfarande på %d", p.Name, p.seedVote)
			}
		}
		return g.rooms
	}
	r1, r2 := rooms(4711), rooms(4711)
	for y := range r1 {
		for x := range r1[y] {
			if r1[y][x].Kind != r2[y][x].Kind || r1[y][x].Event != r2[y][x].Event {
				t.Fatalf("rummet %d,%d skiljer sig", x, y)
			}
		}
	}
}

// Utan en majoritet får vandringen ett slumpat frö som vanligt, och den som
// ångrar sig tar tillbaka sin röst.
func TestSeedVoteWithoutMajority(t *testing.T) {
	g := walkinGame(t)
	a, b := testClient(), testClient()
	g.Join(a, "Alva")
	g.Join(b, "Bo")
	g.VoteSeed(a, 4711)
	g.VoteSeed(b, 4711)
	g.VoteSeed(b, 0)
	start(g)
	if g.seed == 4711 || g.ownSeed {
		t.Fatalf("fröet blev %d (eget %v)", g.seed, g.ownSeed)
	}
	// I slutet står vandringens frö.
	g.endGame()
	if st := g.stateFor(a.player); st.Fro != g.seed {
		t.Fatalf("slutet visar fröet %d, inte %d", st.Fro, g.seed)
	}
}

// start börjar vandringen, genom klassvalet om det finns.
func start(g *Game) {
	g.ForceStart()
	if g.phase == phaseChoose {
		g.startGame()
	}
}
