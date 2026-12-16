package main

import (
	"slices"
	"strings"
	"testing"
)

// Förklaringarna av det man har mött står i epilogen, för alla, också
// den som gick ut och den som dog: ormen först, sedan resten i den
// ordning man mötte det. Kortet Sanningen står sist i Din vandring
// (docs/du-forstar-och-sanningen.md).
func TestEpilogueExplainsForEveryone(t *testing.T) {
	g := testGame(t)
	a, b, c := testClient(), testClient(), testClient()
	g.Join(a, "Alva")
	g.Join(b, "Bo")
	g.Join(c, "Cia")
	g.Ready(a)
	g.Ready(b)
	g.Ready(c)
	pa, pb, pc := a.player, b.player, c.player
	pa.see("dimma")
	pa.see("fallgaller")
	pa.see("ormen")
	pa.Status = statusOut
	pb.see("fallgaller")
	pb.Status = statusDead
	pc.Status = statusLost

	g.epilogue()

	ex := g.data.Avslojande.Forklaringar
	forstar := func(p *Player) []string {
		var got []string
		for _, l := range p.epilog {
			if l.Class == "forstar" {
				got = append(got, l.Text)
			}
		}
		return got
	}
	rubrik := g.data.Avslojande.ForklaringRubrik
	if got, want := forstar(pa), []string{rubrik, ex["ormen"], ex["dimma"], ex["fallgaller"]}; !slices.Equal(got, want) {
		t.Fatalf("den som gick ut: %q, inte %q", got, want)
	}
	if got, want := forstar(pb), []string{rubrik, ex["fallgaller"]}; !slices.Equal(got, want) {
		t.Fatalf("den döda: %q, inte %q", got, want)
	}
	if got := forstar(pc); len(got) != 0 {
		t.Fatalf("den som inte mött något: %q", got)
	}
	// Ens egen mening kommer efter förklaringarna.
	if last := pa.epilog[len(pa.epilog)-1]; last.Class != "info" {
		t.Fatalf("sista raden: %+v", last)
	}
	for _, p := range []*Player{pa, pb, pc} {
		n := len(p.journal)
		if n == 0 {
			t.Fatalf("%s: ingen Din vandring", p.Name)
		}
		cards := p.journal[n-1].Cards
		card := cards[len(cards)-1]
		if card.Slag != "epilog" || card.Rubrik != upperFirst(g.data.Text("kort_sanningen")) {
			t.Fatalf("%s: sista kortet %+v", p.Name, card)
		}
	}
	last := pa.journal[len(pa.journal)-1].Cards
	if text := last[len(last)-1].Text; !strings.Contains(text, ex["ormen"]) || !strings.Contains(text, ex["fallgaller"]) {
		t.Fatalf("kortet saknar förklaringarna: %q", text)
	}
}

// Under vandringen förklarar nivå 4 ingenting längre: förklaringarna
// väntar till slutet.
func TestLevelFourDoesNotExplain(t *testing.T) {
	g, a, _ := startTwo(t)
	a.player.see("fallgaller")
	logs(a)
	g.sun = 1
	g.updateLevel()
	if containsPart(logs(a), g.data.Avslojande.Forklaringar["fallgaller"]) {
		t.Fatal("förklaringen kom på nivå 4")
	}
}

// Det som skulle ha stått först på nästa kort (prefaceCard) glöms när
// rundan är slut, också för den som dog i den. Annars kom det fram på ett
// senare kort, som Du förstår.
func TestPrefaceForgottenWhenDead(t *testing.T) {
	g := testGame(t)
	a, b := testClient(), testClient()
	g.Join(a, "Alva")
	g.Join(b, "Bo")
	g.Ready(a)
	g.Ready(b)
	pa := a.player
	snap := g.snapshot()
	g.prefaceCard(pa, "Ni träffar varandra samtidigt.")
	pa.Status = statusDead
	g.summarize(snap, g.wakes)
	if pa.preface != "" {
		t.Fatalf("resten står kvar: %q", pa.preface)
	}
}

// Ledtrådarnas egen nivå (docs/ledtradarna.md): den som känner värmen från
// kammaren får genast en ledtråd från nivå 2, fast tornet är på nivå 1,
// och den som står i kammaren en från nivå 3. Rumsbeskrivningarna följer
// tornet.
func TestClueLevelFollowsTheWalker(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	cx, cy := g.chamber()
	g.monsters = nil
	near := func(x, y int) bool { return g.inBounds(x, y) && g.rooms[y][x].Kind == "rum" }
	x, y := cx+1, cy
	if !near(x, y) {
		x = cx - 1
	}
	putInRoom(g, pa, x, y)
	putInRoom(g, pb, g.size-1, g.size-1)
	if g.warmth(pa) == 0 || g.warmth(pb) != 0 {
		t.Fatalf("värmen: Alva %d, Bo %d", g.warmth(pa), g.warmth(pb))
	}
	logs(a)
	logs(b)
	g.round = 1
	g.updateLevel()
	in := func(lines []string, level string) bool {
		for _, c := range g.data.Avslojande.Ledtradar[level] {
			if containsPart(lines, c) {
				return true
			}
		}
		return false
	}
	if g.level != 1 || !in(logs(a), "2") {
		t.Fatal("Alva fick ingen ledtråd från nivå 2 när hon kände värmen")
	}
	if in(logs(b), "1") || in(logs(b), "2") {
		t.Fatal("Bo fick en ledtråd utan att ha känt något")
	}
	// Samma nivå igen ger inget nytt kort.
	g.round = 2
	g.updateLevel()
	if in(logs(a), "2") {
		t.Fatal("Alva fick en ledtråd till på samma nivå")
	}
	// Den vanliga ledtråden var fjärde runda dras ur hennes nivå.
	g.round = g.data.Avslojande.LedtradVarNRunda
	g.updateLevel()
	if !in(logs(a), "2") || !in(logs(b), "1") {
		t.Fatal("ledtråden var fjärde runda följer inte den egna nivån")
	}
	pa.X, pa.Y = cx, cy
	g.round++
	g.updateLevel()
	if !in(logs(a), "3") {
		t.Fatal("Alva fick ingen ledtråd från nivå 3 i kammaren")
	}
	if g.clueLevelOf(pb) != 1 {
		t.Fatal("Bo har en egen nivå")
	}
}

// Ledtrådarna om det vandraren har varit med om (upplevt, docs/ledtradarna.md)
// kommer före de vanliga när nivån räcker, en gång var, och bara till den
// som har varit med om det.
func TestLivedClues(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	lived := map[string]string{}
	for _, c := range g.data.Avslojande.Upplevt {
		lived[c.ID] = c.Text
	}
	if lived["dimma"] == "" || lived["fallgaller"] == "" {
		t.Fatal("dimman och gallret saknar ledtrådar")
	}
	pa.see("fallgaller") // nivå 4
	pa.see("dimma")      // nivå 2
	putInRoom(g, pa, 0, 4)
	putInRoom(g, pb, 8, 4)
	logs(a)
	logs(b)
	n := g.data.Avslojande.LedtradVarNRunda
	g.round = n
	g.updateLevel() // nivå 1: dimmans ledtråd är för tidig
	if la := logs(a); containsPart(la, lived["dimma"]) || containsPart(la, lived["fallgaller"]) {
		t.Fatal("en ledtråd om det upplevda kom för tidigt")
	}
	g.level = 2
	g.round = 2 * n
	g.updateLevel()
	if !containsPart(logs(a), lived["dimma"]) {
		t.Fatal("Alva fick ingen ledtråd om dimman på nivå 2")
	}
	if containsPart(logs(b), lived["dimma"]) {
		t.Fatal("Bo fick Alvas ledtråd")
	}
	g.round = 3 * n
	g.updateLevel()
	if containsPart(logs(a), lived["dimma"]) {
		t.Fatal("dimmans ledtråd kom två gånger")
	}
	g.level = 4
	g.round = 4 * n
	g.updateLevel()
	if !containsPart(logs(a), lived["fallgaller"]) {
		t.Fatal("Alva fick ingen ledtråd om gallret på nivå 4")
	}
}
