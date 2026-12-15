package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"testing"
	"time"
)

// playForReplay spelar en vandring med tre AI-spelare och en människa utan
// webbläsare, som går själv de första rundorna, sedan låter AI:n ta över
// och sist tar tillbaka sin vandrare. Den ger tornet efteråt.
func playForReplay(t *testing.T, d *Data, seed uint64) *Game {
	t.Helper()
	cfg := Config{Seed: seed, MinPlayers: 1, TurnTime: time.Hour, Classes: true, PvP: "pa"}
	g := NewGame(d, cfg)
	g.mu.Lock()
	defer g.mu.Unlock()
	human := &Player{ID: 100, Name: "Människan", Slot: 0, wish: d.Klasser[0].ID}
	g.players[0] = human
	g.nextID = 100
	g.fitTower(human)
	if g.AddBots(3) != 3 {
		t.Fatal("fick inte plats för AI-spelarna")
	}
	g.startGame() // begin tog bort en människa utan webbläsare
	if g.phase != phasePlay {
		t.Fatalf("vandringen började inte (%s)", g.phase)
	}
	dirs := []string{"N", "E", "S", "W"}
	for guard := 0; g.phase == phasePlay; guard++ {
		if guard > 20*g.sunMax {
			t.Fatalf("frö %d: vandringen tog aldrig slut", seed)
		}
		round := g.round
		switch round {
		case 4:
			g.takeOver(human)
		case 9:
			g.reclaim(human)
		}
		if human.bot == nil {
			for i := range dirs {
				if human.Action != "" {
					break
				}
				g.actPlayer(human, dirs[(round+i)%4], 0)
			}
		}
		for _, p := range g.players {
			if p != nil && p.bot != nil {
				g.botAct(p, round)
			}
		}
		if g.phase == phasePlay && g.round == round {
			g.resolve()
		}
	}
	return g
}

// TestReplayMovesSame: en vandring som spelas upp igen med samma drag går
// precis som när den spelades, också när den går via en fil.
func TestReplayMovesSame(t *testing.T) {
	d, err := loadBilingual("data")
	if err != nil {
		t.Fatal(err)
	}
	d.AI.BetanketidMs = []int{3600000, 3600000}
	for seed := uint64(1); seed <= 200; seed++ {
		g := playForReplay(t, d, seed)
		ml := g.moves
		if ml == nil || len(ml.End) == 0 || len(ml.Rounds) == 0 {
			t.Fatalf("frö %d: dragen skrevs inte ner", seed)
		}
		// Via JSON, som från en fil.
		b, err := json.Marshal(outcome{ID: "x", Moves: ml})
		if err != nil {
			t.Fatal(err)
		}
		path := filepath.Join(t.TempDir(), "utfall.json")
		if err := os.WriteFile(path, b, 0o600); err != nil {
			t.Fatal(err)
		}
		read, err := readMoveLog(path)
		if err != nil {
			t.Fatal(err)
		}
		r, err := replayMoves(d, read, nil)
		if err != nil {
			t.Fatalf("frö %d: %v", seed, err)
		}
		if r.phase != phaseEnd {
			t.Errorf("frö %d: uppspelningen tog inte slut (%s)", seed, r.phase)
		}
		if diff := diffMoveEnds(ml.End, r.moveEnds()); len(diff) > 0 {
			t.Errorf("frö %d: %v", seed, diff)
		}
		if r.round != g.round {
			t.Errorf("frö %d: %d rundor, men %d när den spelades", seed, r.round, g.round)
		}
	}
}

// TestReplayServedWithoutMoves: tornväktaren lämnar inte ut dragen med
// reprisen.
func TestReplayServedWithoutMoves(t *testing.T) {
	raw := []byte(`{"id":"x","repris":{},"drag":{"fro":3}}`)
	out := string(withoutMoves(raw))
	if out != `{"id":"x","repris":{}}` {
		t.Errorf("fick %s", out)
	}
}
