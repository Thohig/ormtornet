package main

import (
	"encoding/json"
	"strings"
	"testing"
)

// Testerna här kommer från provspelet 2026-11-22 (docs/provspel/provspel-2026-11-22.md).

// Den som gick ut tomhänt står före de döda och förlorade i resultatet.
func TestResultsEmptyHandedBeforeDead(t *testing.T) {
	g := testGame(t)
	for _, n := range []string{"Död", "Förlorad", "Tomhänt", "Rik"} {
		g.Join(testClient(), n)
	}
	status := map[string]string{"Död": statusDead, "Förlorad": statusLost, "Tomhänt": statusOut, "Rik": statusOut}
	for _, p := range g.players {
		if p != nil {
			p.Status = status[p.Name]
			if p.Name == "Rik" || p.Name == "Död" {
				p.Treasure = 30
			}
		}
	}
	var order []string
	for _, r := range g.results() {
		order = append(order, r.Name)
	}
	if got := strings.Join(order, " "); got != "Rik Tomhänt Förlorad Död" {
		t.Fatalf("ordningen blev %s", got)
	}
}

// Varje föremål har en obestämd form för texterna, på båda språken, så att
// det inte står "Sigge hittade extra veke".
func TestItemsHaveIndefiniteForm(t *testing.T) {
	for _, lang := range []string{langSv, langEn} {
		d, _, err := loadDataLang("data", lang)
		if err != nil {
			t.Fatal(err)
		}
		for _, it := range d.Foremal.Lista {
			if it.Hittad == "" {
				t.Errorf("%s: %s saknar hittad", lang, it.ID)
			}
		}
	}
}

// Svaret på ett drag mot en vägg är märkt, så att spelarsidan lägger det i
// rundan som står i bild.
func TestWallReplyIsMarked(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	room := &g.rooms[p.Y][p.X]
	wall := Dir(-1)
	for d := North; d <= West; d++ {
		if !room.Doors[d] && !(room.HasExit && room.Exit == d) {
			wall = d
			break
		}
	}
	if wall < 0 {
		t.Skip("rummet har ingen vägg")
	}
	for len(a.send) > 0 {
		<-a.send
	}
	g.Act(a, "NESW"[wall:wall+1], 0)
	found := false
	for len(a.send) > 0 {
		var m svarMsg
		if json.Unmarshal(<-a.send, &m) == nil && m.T == "svar" {
			found = true
		}
	}
	if !found {
		t.Fatal("svaret om väggen var inte märkt")
	}
}

// En runda fast säger "en runda", inte "1 rundor".
func TestStuckOneRound(t *testing.T) {
	g := testGame(t)
	if txt := g.data.Text("sam_fast_en"); txt == "" || strings.Contains(txt, "rundor") {
		t.Fatalf("sam_fast_en: %q", txt)
	}
	if txt := g.data.Text("sol_snart_en"); txt == "" || strings.Contains(txt, "rundor") {
		t.Fatalf("sol_snart_en: %q", txt)
	}
}

// Hoppar solen ner till en runda (klockfällan) säger varningen "en
// runda", inte "1 rundor".
func TestSunWarningOneRound(t *testing.T) {
	g, a, _ := startTwo(t)
	for len(a.send) > 0 {
		<-a.send
	}
	g.sun = 1
	g.sunWarning(4)
	found := false
	for len(a.send) > 0 {
		raw := <-a.send
		var b bigMsg
		if json.Unmarshal(raw, &b) == nil && b.T == "storkort" {
			if strings.Contains(b.Kort.Text, "1 rundor") {
				t.Fatalf("varningen säger %q", b.Kort.Text)
			}
			found = found || strings.Contains(b.Kort.Text, "En runda kvar")
		}
	}
	if !found {
		t.Fatal("varningen om en runda kom inte")
	}
}

// Med en kort sol (provspel med -sol 4) kommer ingen varning om halva
// vägen efter varningen om att solen nästan nuddar horisonten.
func TestShortSunWarningsInOrder(t *testing.T) {
	g, a, _ := startTwo(t)
	g.sunMax = 4
	var got []string
	for before := 4; before > 1; before-- {
		for len(a.send) > 0 {
			<-a.send
		}
		g.sun = before - 1
		g.sunWarning(before)
		for len(a.send) > 0 {
			var m bigMsg
			if json.Unmarshal(<-a.send, &m) == nil && m.T == "storkort" {
				// Inne i tornet är varningen det stora kortet.
				if text := m.Kort.Text; strings.Contains(text, "Solen") {
					got = append(got, text)
				}
			}
		}
	}
	if len(got) != 1 || !strings.Contains(got[0], "nuddar") {
		t.Fatalf("varningarna: %q", got)
	}
}

// Den som laddar om sidan i slutet står kvar i resultatet och kommer
// tillbaka till sin egen vandring, inte som en nykomling.
func TestReloadOnEndScreenKeepsResult(t *testing.T) {
	g, a, b := startTwo(t)
	g.leaveWait = 0
	pa := a.player
	pa.X, pa.Y = 0, 0
	g.endGame()
	g.Leave(a)
	named := func() bool {
		for _, r := range g.results() {
			if r.Name == "Alva" {
				return true
			}
		}
		return false
	}
	if !named() {
		t.Fatal("Alva försvann ur resultatet när sidan laddades om")
	}
	// Bo trycker Enter medan Alva är borta: det nya tornet väntar inte på
	// den som har gått, men Alva står kvar tills tornet byggs.
	a2 := testClient()
	g.Join(a2, "Alva")
	if a2.player != pa || pa.Status == statusNew {
		t.Fatalf("Alva kom tillbaka som en ny vandrare: %+v", a2.player)
	}
	if st := g.stateFor(pa); st.Journey == nil {
		t.Fatal("Alva fick inte tillbaka sin vandring")
	}
	g.Ready(a2)
	g.Ready(b)
	if g.phase == phaseEnd {
		t.Fatal("nästa torn startade inte")
	}
}

// Den som lämnar i slutet och inte kommer tillbaka är inte med i nästa torn.
func TestLeftOnEndScreenDroppedFromNextTower(t *testing.T) {
	g, a, b := startTwo(t)
	g.leaveWait = 0
	g.cfg.MinPlayers = 1
	g.endGame()
	g.Leave(a)
	g.Ready(b)
	for _, p := range g.players {
		if p != nil && p.Name == "Alva" {
			t.Fatalf("Alva är kvar i fas %s", g.phase)
		}
	}
}

// Den som laddar om sidan mitt i vandringen får rummet hen står i igen.
func TestReloadMidGameRetellsRoom(t *testing.T) {
	g, a, _ := startTwo(t)
	pa := a.player
	g.Leave(a)
	a2 := testClient()
	g.Join(a2, "Alva")
	if a2.player != pa {
		t.Fatal("Alva fick inte tillbaka sin vandrare")
	}
	found := false
	for len(a2.send) > 0 {
		var m roomMsg
		if json.Unmarshal(<-a2.send, &m) == nil && m.T == "rum" && m.Text != "" {
			found = true
		}
	}
	if !found {
		t.Fatal("rummet skickades inte igen")
	}
}

// I mörkret ser man inte dörrarna eller porten i rummet man står i, så
// kartan visar inga tangenter; ett steg mot en vägg kostar rundan.
func TestDarkHidesDoors(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	room := &g.rooms[p.Y][p.X]
	if !room.HasExit {
		t.Fatal("vandraren står inte i portrummet")
	}
	p.Dark = 2
	st := g.stateFor(p)
	if len(st.Rooms) != 1 {
		t.Fatalf("i mörkret ska bara det egna rummet synas, inte %d", len(st.Rooms))
	}
	rv := st.Rooms[0]
	if rv.D != [4]bool{} || rv.Exit != -1 {
		t.Fatalf("dörrarna eller porten syns i mörkret: %+v", rv)
	}
	p.Dark = 0
	if rv := g.stateFor(p).Rooms; len(rv) == 0 || rv[0].Exit < 0 {
		t.Fatal("porten syns inte i ljuset")
	}
}

// Dricker, flyr eller väntar man medan en varelse inte anfaller står det
// att den låter en vara, och man förlorar inget.
func TestFreeAttackCalmWhenNotAttacking(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	typ := g.data.Monster.Typer[0]
	calm, hit := 0, 0
	for i := 0; i < 60; i++ {
		for len(a.send) > 0 {
			<-a.send
		}
		m := &Monster{ID: 90 + i, Type: typ.ID, X: p.X, Y: p.Y, HP: 2}
		p.HP = 50
		key := []string{"inte_beredd", "fly", "garden"}[i%3]
		p.roundCards = nil
		g.freeAttack(p, m, key, 0, false)
		for _, c := range p.roundCards {
			text := c.Text // texten står på kortet
			if strings.Contains(text, "försöker") {
				t.Fatalf("fritt drag: %q", text)
			}
			if strings.Contains(text, "låter dig vara") || strings.Contains(text, "följer inte efter") || strings.Contains(text, "väntar också") || strings.Contains(text, "inte rör sig") {
				calm++
				if p.HP != 50 {
					t.Fatalf("skadad fast varelsen inte anföll: %d", p.HP)
				}
			}
		}
		if p.HP < 50 {
			hit++
		}
	}
	if calm == 0 || hit == 0 {
		t.Fatalf("lugna %d, träffar %d", calm, hit)
	}
}

// När hälften är ute eller döda och en människa väntar sjunker solen två
// handsbredder per runda, men aldrig in i de tre sista rundorna, och de
// som är kvar inne får veta det en gång (provspelet 2026-11-26).
func TestSunFasterWhenHalfGone(t *testing.T) {
	g, a, b := startTwo(t)
	g.sun = 10
	if n := g.sunStep(); n != 1 {
		t.Fatalf("alla inne: solen sjönk %d", n)
	}
	a.player.Status = statusDead
	logs(b)
	if n := g.sunStep(); n != 2 {
		t.Fatalf("hälften döda: solen sjönk %d", n)
	}
	want := g.data.Text("sol_fortare")
	if !containsPart(logs(b), want) {
		t.Fatalf("den som är kvar fick inte veta det")
	}
	g.sunStep()
	if containsPart(logs(b), want) {
		t.Fatalf("raden kom två gånger")
	}
	g.sun = 10
	if n := g.sunRoundsLeft(); n != 3+4 {
		t.Fatalf("med 10 handsbredder och dubbel takt räcker solen %d rundor", n)
	}
	g.sun = 4
	if n := g.sunStep(); n != 1 {
		t.Fatalf("med fyra kvar sjönk solen %d", n)
	}
	// Bara AI-spelare ute: ingen människa väntar.
	g.sun = 10
	a.player.bot = &botBrain{}
	if n := g.sunStep(); n != 1 {
		t.Fatalf("bara en AI-spelare ute: solen sjönk %d", n)
	}
}

// Kommer någon in igen (Tornet drar tillbaka) sjunker solen ett steg igen,
// och då räknar också sunRoundsLeft med ett steg. Blir hälften borta en
// gång till får de som är inne veta det på nytt.
func TestSunFasterEndsWhenSomeoneReturns(t *testing.T) {
	g, a, b := startTwo(t)
	g.sun = 10
	a.player.Status = statusOut
	if n := g.sunStep(); n != 2 || g.sunRoundsLeft() != 3+4 {
		t.Fatalf("hälften ute: steg %d, solen räcker %d rundor", n, g.sunRoundsLeft())
	}
	a.player.Status = statusIn // dragen in igen
	if n := g.sunStep(); n != 1 {
		t.Fatalf("alla inne igen: solen sjönk %d", n)
	}
	if n := g.sunRoundsLeft(); n != 10 {
		t.Fatalf("alla inne igen: solen räcker %d rundor, inte 10", n)
	}
	a.player.Status = statusOut
	logs(b)
	if n := g.sunStep(); n != 2 || !containsPart(logs(b), g.data.Text("sol_fortare")) {
		t.Fatalf("hälften ute igen: steg %d, och kortet ska komma en gång till", n)
	}
}
