package main

import (
	"encoding/json"
	"strings"
	"testing"
)

// Utfallet skrivs bara ner i molnet, med placeringen, klasserna och
// reprisen, och glöms när det har hämtats.
func TestOutcomeNoted(t *testing.T) {
	g, a, b := startTwo(t)
	g.keepOutcomes = true
	b.player.Treasure = 12
	g.endGame()
	list := g.TakeOutcomes()
	if len(list) != 1 {
		t.Fatalf("%d vandringar", len(list))
	}
	o := list[0]
	if len(o.People) != 2 || o.Replay == nil || o.Seed == 0 || o.Lang == "" || o.Time.IsZero() {
		t.Fatalf("utfallet: %+v", o)
	}
	byName := map[string]outcomePerson{}
	for _, p := range o.People {
		byName[p.Name] = p
	}
	// Ingen kom ut, så ingen har någon placering.
	if p := byName[b.player.Name]; p.Gold != 12 || !p.Human || p.Place != 0 || p.Status != statusLost {
		t.Errorf("%s: %+v", b.player.Name, p)
	}
	if p := byName[a.player.Name]; !p.Human || p.AI {
		t.Errorf("%s: %+v", a.player.Name, p)
	}
	// Id:t går att dela från slutskärmen.
	if !validReplayID(o.ID) || o.ID != g.replayID {
		t.Errorf("id: %q (tornet har %q)", o.ID, g.replayID)
	}
	if again := g.TakeOutcomes(); len(again) != 0 {
		t.Errorf("hämtades två gånger: %d", len(again))
	}
	// Inga nycklar eller adresser följer med.
	raw, _ := json.Marshal(o)
	for _, bad := range []string{"nyckel", "ip", "addr"} {
		if strings.Contains(string(raw), `"`+bad+`"`) {
			t.Errorf("utfallet har %s", bad)
		}
	}
}

// Utanför molnet skrivs inget ner, och tornet håller högst maxOutcomes.
func TestOutcomeLimits(t *testing.T) {
	g, _, _ := startTwo(t)
	g.endGame()
	if n := len(g.TakeOutcomes()); n != 0 {
		t.Fatalf("utan molnet: %d", n)
	}
	if g.replayID != "" {
		t.Errorf("id utan molnet: %q", g.replayID)
	}
	g.keepOutcomes = true
	for range maxOutcomes + 5 {
		g.noteOutcome(nil)
	}
	if n := len(g.TakeOutcomes()); n != maxOutcomes {
		t.Fatalf("%d vandringar, vill ha %d", n, maxOutcomes)
	}
}

// Läget räknar människor, AI-spelare och lediga platser.
func TestTowerStatus(t *testing.T) {
	g, _, _ := startTwo(t)
	s := g.Status()
	if s.Phase != phasePlay || s.Humans != 2 || s.Free != maxPlayers-2-s.AI || s.Round != g.round {
		t.Fatalf("läget: %+v", s)
	}
	// Under vandringen står vandrarna inte i läget, bara i lobbyn och i
	// slutet (docs/salen-och-lobbyn.md).
	if len(s.People) != 0 {
		t.Fatalf("vandrarna under vandringen: %+v", s.People)
	}
	g.mu.Lock()
	g.phase = phaseLobby
	g.mu.Unlock()
	s = g.Status()
	humans := 0
	for _, p := range s.People {
		if p.Name == "" {
			t.Fatalf("en vandrare utan namn: %+v", s.People)
		}
		if !p.AI {
			humans++
		}
	}
	if humans != 2 || len(s.People) != 2+s.AI {
		t.Fatalf("vandrarna i lobbyn: %+v", s.People)
	}

}
