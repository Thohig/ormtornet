package main

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

// annalOutcome gör ett utfall med vandrarna people.
func annalOutcome(t *testing.T, id string, at time.Time, diff string, people ...outcomePerson) []byte {
	t.Helper()
	b, err := json.Marshal(outcome{ID: id, Time: at, Difficulty: diff, Lang: langSv, Tower: "Mosstornet", People: people})
	if err != nil {
		t.Fatal(err)
	}
	return b
}

// Bara människor som kom ut och spelade själva räknas, och listan är mest
// guld först och den som kom först vid lika.
func TestAnnalsCount(t *testing.T) {
	a := newAnnals(t.TempDir())
	now := time.Date(2026, 12, 12, 12, 0, 0, 0, time.UTC) // en lördag
	id1, id2 := newReplayID(), newReplayID()
	a.add(annalOutcome(t, id1, now.Add(-time.Hour), "normal",
		outcomePerson{Name: "Alva", Gold: 30, Status: statusOut, Human: true, Class: "tjuv"},
		outcomePerson{Name: "Bot", Gold: 90, Status: statusOut},
		outcomePerson{Name: "Bert", Gold: 80, Status: statusOut, Human: true, AI: true},
		outcomePerson{Name: "Cia", Gold: 70, Status: statusDead, Human: true},
		outcomePerson{Name: "Dag", Gold: 30, Status: statusOut, Human: true},
	))
	a.add(annalOutcome(t, id2, now.Add(-10*24*time.Hour), "normal",
		outcomePerson{Name: "Eva", Gold: 50, Status: statusOut, Human: true}))
	a.add(annalOutcome(t, newReplayID(), now, "svar",
		outcomePerson{Name: "Fia", Gold: 5, Status: statusOut, Human: true}))
	a.add([]byte(`{"id":"inte ett id","vandrare":[]}`))

	lists, _, mine := a.lists(now, langSv, id1)
	byID := map[string]annalList{}
	for _, l := range lists {
		byID[l.ID] = l
	}
	n := byID["normal"]
	names := func(rows []annalRow) string {
		s := ""
		for _, r := range rows {
			s += fmt.Sprintf("%s:%d ", r.Name, r.Gold)
		}
		return s
	}
	if got := names(n.Ever); got != "Eva:50 Alva:30 Dag:30 " {
		t.Errorf("någonsin: %s", got)
	}
	if got := names(n.Week); got != "Alva:30 Dag:30 " {
		t.Errorf("veckan: %s", got)
	}
	if n.Count != 3 || n.Name == "" || n.Ever[1].ClassName == "" || n.Ever[1].Tower != "Mosstornet" {
		t.Errorf("normal: %+v", n)
	}
	if got := names(byID["svar"].Ever); got != "Fia:5 " {
		t.Errorf("svår: %s", got)
	}
	if len(mine) != 2 || mine[0].Name != "Alva" || mine[0].Week != 1 || mine[0].Ever != 2 || mine[1].Ever != 3 {
		t.Errorf("mina: %+v", mine)
	}
	if keep := a.kept(); !keep[id1] || !keep[id2] || len(keep) != 3 {
		t.Errorf("sparas: %v", keep)
	}
}

// Veckan börjar på måndagen klockan noll i Sverige.
func TestAnnalsWeekStart(t *testing.T) {
	loc, err := time.LoadLocation("Europe/Stockholm")
	if err != nil {
		t.Skip("ingen tidszon:", err)
	}
	for _, c := range []struct{ now, want time.Time }{
		{time.Date(2026, 12, 12, 12, 0, 0, 0, loc), time.Date(2026, 12, 7, 0, 0, 0, 0, loc)},
		{time.Date(2026, 12, 7, 0, 30, 0, 0, loc), time.Date(2026, 12, 7, 0, 0, 0, 0, loc)},
		{time.Date(2026, 12, 6, 23, 30, 0, 0, loc), time.Date(2026, 11, 30, 0, 0, 0, 0, loc)},
	} {
		if got := weekStart(c.now); !got.Equal(c.want) {
			t.Errorf("%v: %v, vill ha %v", c.now, got, c.want)
		}
	}
}

// Annalerna läses ur utfall.jsonl när tornväktaren startar, och repriser
// som står i dem tas inte bort när de blir gamla.
func TestAnnalsFromFileKeepReplays(t *testing.T) {
	dir := t.TempDir()
	s, err := openReplayStore(dir)
	if err != nil {
		t.Fatal(err)
	}
	best, other := newReplayID(), newReplayID()
	at := time.Now().Add(-40 * 24 * time.Hour)
	if err := s.save(annalOutcome(t, best, at, "normal", outcomePerson{Name: "Alva", Gold: 9, Status: statusOut, Human: true})); err != nil {
		t.Fatal(err)
	}
	if err := s.save(annalOutcome(t, other, at, "normal", outcomePerson{Name: "Bot", Gold: 9, Status: statusOut})); err != nil {
		t.Fatal(err)
	}
	for _, id := range []string{best, other} {
		os.Chtimes(s.replayPath(id), at, at)
	}
	v, srv := testVaktare(t, vaktareConfig{StateDir: dir})
	if _, err := os.Stat(s.replayPath(best)); err != nil {
		t.Errorf("reprisen i annalerna togs bort: %v", err)
	}
	if _, err := os.Stat(s.replayPath(other)); err == nil {
		t.Error("den gamla reprisen ligger kvar")
	}
	c, m := do(t, srv, vReq{path: "/ormtornet/annaler?sprak=en&id=" + best})
	if c != 200 {
		t.Fatalf("annaler: %d %v", c, m)
	}
	lists := m["svarigheter"].([]any)
	if len(lists) == 0 {
		t.Fatal("inga listor")
	}
	found := false
	for _, x := range lists {
		l := x.(map[string]any)
		if l["id"] == "normal" {
			ever := l["nagonsin"].([]any)
			found = len(ever) == 1 && ever[0].(map[string]any)["namn"] == "Alva"
		}
	}
	if !found {
		t.Errorf("Alva står inte i annalerna: %v", lists)
	}
	if mine := m["mina"].([]any); len(mine) != 1 {
		t.Errorf("mina: %v", mine)
	}
	// En vandring som tar slut nu kommer med direkt.
	v.onResult(annalOutcome(t, newReplayID(), time.Now(), "normal", outcomePerson{Name: "Bo", Gold: 20, Status: statusOut, Human: true}))
	_, m = do(t, srv, vReq{path: "/ormtornet/annaler"})
	b, _ := json.Marshal(m)
	if !strings.Contains(string(b), `"Bo"`) || !strings.Contains(string(b), `"Alva"`) {
		t.Errorf("efter en ny vandring: %s", b)
	}
	if _, err := os.Stat(filepath.Join(dir, outcomesFile)); err != nil {
		t.Error(err)
	}
}

// Dagens torn har en egen lista med dagens vandringar, och platsen i den.
func TestAnnalsDaily(t *testing.T) {
	a := newAnnals(t.TempDir())
	now := time.Date(2026, 12, 12, 12, 0, 0, 0, time.UTC)
	today, yesterday := dayOf(now), dayOf(now.Add(-24*time.Hour))
	daily := func(id, day string, at time.Time, people ...outcomePerson) []byte {
		b, _ := json.Marshal(outcome{ID: id, Time: at, Difficulty: "normal", Lang: langSv, Daily: day, People: people})
		return b
	}
	id1 := newReplayID()
	a.add(daily(id1, today, now.Add(-time.Hour), outcomePerson{Name: "Alva", Gold: 20, Status: statusOut, Human: true}))
	a.add(daily(newReplayID(), today, now, outcomePerson{Name: "Bo", Gold: 40, Status: statusOut, Human: true}))
	a.add(daily(newReplayID(), yesterday, now.Add(-20*time.Hour), outcomePerson{Name: "Cia", Gold: 90, Status: statusOut, Human: true}))
	a.add(annalOutcome(t, newReplayID(), now, "normal", outcomePerson{Name: "Dag", Gold: 99, Status: statusOut, Human: true}))

	_, d, mine := a.lists(now, langSv, id1)
	got := ""
	for _, r := range d.Rows {
		got += fmt.Sprintf("%s:%d ", r.Name, r.Gold)
	}
	if d.Day != today || got != "Bo:40 Alva:20 " || d.Count != 2 {
		t.Errorf("dagens: %s %q %d", d.Day, got, d.Count)
	}
	if len(mine) != 1 || mine[0].Daily != 2 {
		t.Errorf("mina: %+v", mine)
	}
}

// En vandring med ett frö som spelledaren valde räknas inte
// (docs/missbruk.md, steg 5).
func TestAnnalsSkipOwnSeed(t *testing.T) {
	a := newAnnals(t.TempDir())
	now := time.Now()
	b, _ := json.Marshal(outcome{ID: newReplayID(), Time: now, Difficulty: "normal", Lang: langSv, OwnSeed: true,
		People: []outcomePerson{{Name: "Alva", Gold: 99, Status: statusOut, Human: true}}})
	a.add(b)
	a.add(annalOutcome(t, newReplayID(), now, "normal", outcomePerson{Name: "Bo", Gold: 10, Status: statusOut, Human: true}))
	lists, _, _ := a.lists(now, langSv, "")
	for _, l := range lists {
		if l.ID == "normal" && (l.Count != 1 || l.Ever[0].Name != "Bo") {
			t.Fatalf("normal: %+v", l)
		}
	}
}
