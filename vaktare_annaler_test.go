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
// guld först och den som kom först vid lika. En gammal vandring på en annan
// svårighet står i samma lista, märkt med svårigheten.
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

	n, _, mine := a.lists(now, langSv, id1)
	names := func(rows []annalRow) string {
		s := ""
		for _, r := range rows {
			s += fmt.Sprintf("%s:%d ", r.Name, r.Gold)
		}
		return s
	}
	if got := names(n.Ever); got != "Eva:50 Alva:30 Dag:30 Fia:5 " {
		t.Errorf("någonsin: %s", got)
	}
	if got := names(n.Week); got != "Alva:30 Dag:30 Fia:5 " {
		t.Errorf("veckan: %s", got)
	}
	if n.Count != 4 || n.Ever[1].ClassName == "" || n.Ever[1].Tower != "Mosstornet" || n.Ever[1].DiffName != "" {
		t.Errorf("listan: %+v", n)
	}
	if n.Ever[3].DiffName != "Svår" {
		t.Errorf("den svåra vandringen är inte märkt: %+v", n.Ever[3])
	}
	if len(mine) != 2 || mine[0].Name != "Alva" || mine[0].Week != 1 || mine[0].Ever != 2 || mine[1].Ever != 3 {
		t.Errorf("mina: %+v", mine)
	}
	if keep := a.keptAt(now); !keep[id1] || !keep[id2] || len(keep) != 3 {
		t.Errorf("sparas: %v", keep)
	}
}

// Ett rekord från äldre regler märks och står kvar i aldre_regler_dagar
// dagar efter att reglerna ändrades; sedan döljs det, och reprisen hålls
// inte längre kvar. Ett utfall utan version får versionen som gällde då.
func TestAnnalsOlderRules(t *testing.T) {
	loc, err := time.LoadLocation("Europe/Stockholm")
	if err != nil {
		t.Skip("ingen tidszon:", err)
	}
	a := newAnnals(t.TempDir())
	r := a.data[langSv].Regler
	if r.Version < 2 {
		t.Skip("bara en version av reglerna")
	}
	last := r.Versioner[len(r.Versioner)-1]
	prev := r.Versioner[len(r.Versioner)-2]
	changed := ruleStart(last)
	oldID, newID := newReplayID(), newReplayID()
	// Det gamla utfallet bär ingen version, men gjordes före ändringen.
	a.add(annalOutcome(t, oldID, changed.Add(-time.Hour), "normal",
		outcomePerson{Name: "Gamla", Gold: 90, Status: statusOut, Human: true}))
	b, _ := json.Marshal(outcome{ID: newID, Time: changed.Add(time.Hour), Difficulty: "normal", Lang: langSv, Rules: last.Nr,
		People: []outcomePerson{{Name: "Nya", Gold: 40, Status: statusOut, Human: true}}})
	a.add(b)
	if got := a.entries[0].Rules; got != prev.Nr {
		t.Fatalf("det gamla utfallet fick version %d, inte %d", got, prev.Nr)
	}

	soon := changed.AddDate(0, 0, r.AldreDagar).Add(-time.Minute)
	n, _, _ := a.lists(soon, langSv, "")
	if len(n.Ever) != 2 || n.Ever[0].Name != "Gamla" || !n.Ever[0].Older || n.Ever[1].Older || n.OlderDays != r.AldreDagar {
		t.Errorf("före gränsen: %+v", n)
	}
	if keep := a.keptAt(soon); !keep[oldID] {
		t.Errorf("reprisen för det gamla rekordet släpptes för tidigt")
	}

	later := changed.AddDate(0, 0, r.AldreDagar)
	if later.In(loc).Hour() != 0 {
		t.Errorf("gränsen är inte vid midnatt: %v", later.In(loc))
	}
	n, _, _ = a.lists(later, langSv, "")
	if len(n.Ever) != 1 || n.Ever[0].Name != "Nya" || n.Count != 1 {
		t.Errorf("efter gränsen: %+v", n)
	}
	if keep := a.keptAt(later); keep[oldID] || !keep[newID] {
		t.Errorf("sparas efter gränsen: %v", keep)
	}
}

// Versionerna ska stå i ordning, och den gällande ska vara den sista.
func TestRuleVersions(t *testing.T) {
	ok := Rules{Version: 2, AldreDagar: 30, Versioner: []RuleVersion{{1, "2026-12-12"}, {2, "2026-12-13"}}}
	if err := checkRuleVersions(ok); err != nil {
		t.Fatal(err)
	}
	for _, bad := range []Rules{
		{Version: 2, AldreDagar: 30},
		{Version: 1, AldreDagar: 30, Versioner: ok.Versioner},
		{Version: 2, AldreDagar: 30, Versioner: []RuleVersion{{1, "2026-12-13"}, {2, "2026-12-12"}}},
		{Version: 2, AldreDagar: 30, Versioner: []RuleVersion{{1, "2026-12-12"}, {2, "13 december"}}},
		{Version: 2, Versioner: ok.Versioner},
	} {
		if checkRuleVersions(bad) == nil {
			t.Errorf("godtogs: %+v", bad)
		}
	}
	at := func(s string) int {
		tm, _ := time.Parse(time.RFC3339, s)
		return ruleVersionAt(ok, tm)
	}
	if at("2026-11-01T12:00:00Z") != 1 || at("2026-12-12T22:59:00Z") != 1 || at("2026-12-12T23:00:00Z") != 2 {
		t.Errorf("fel version vid tiden")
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
	list := m["lista"].(map[string]any)
	if ever := list["nagonsin"].([]any); len(ever) != 1 || ever[0].(map[string]any)["namn"] != "Alva" {
		t.Errorf("Alva står inte i annalerna: %v", list)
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

// En vandring med ett valt frö räknas inte
// (docs/missbruk.md, steg 5).
func TestAnnalsSkipOwnSeed(t *testing.T) {
	a := newAnnals(t.TempDir())
	now := time.Now()
	b, _ := json.Marshal(outcome{ID: newReplayID(), Time: now, Difficulty: "normal", Lang: langSv, OwnSeed: true,
		People: []outcomePerson{{Name: "Alva", Gold: 99, Status: statusOut, Human: true}}})
	a.add(b)
	a.add(annalOutcome(t, newReplayID(), now, "normal", outcomePerson{Name: "Bo", Gold: 10, Status: statusOut, Human: true}))
	if l, _, _ := a.lists(now, langSv, ""); l.Count != 1 || l.Ever[0].Name != "Bo" {
		t.Fatalf("listan: %+v", l)
	}
}
