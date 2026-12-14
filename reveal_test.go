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
