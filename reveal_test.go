package main

import (
	"encoding/json"
	"strings"
	"testing"
)

// Den som har dött när tornet når nivå 4 får förklaringen av det hen har
// varit med om som kortet Du förstår, och i Din vandring, inte bara som
// ett besked.
func TestExplainAllDeadGetsCard(t *testing.T) {
	g := testGame(t)
	a, b := testClient(), testClient()
	g.Join(a, "Alva")
	g.Join(b, "Bo")
	g.Ready(a)
	g.Ready(b)
	pa := a.player
	pa.Seen["dimma"] = true
	pa.Status = statusDead
	drain(a)

	g.level = 4
	g.explainAll(pa)

	var card *cardMsg
	for _, raw := range drain(a) {
		var head struct{ T string }
		_ = json.Unmarshal(raw, &head)
		if head.T == "besked" {
			t.Fatalf("den döda fick ett besked: %s", raw)
		}
		if head.T == "kort" {
			var c cardMsg
			if err := json.Unmarshal(raw, &c); err != nil {
				t.Fatal(err)
			}
			card = &c
		}
	}
	want := g.data.Avslojande.Forklaringar["dimma"]
	if card == nil || !strings.Contains(card.Kort.Text, want) || card.Kort.Rubrik != upperFirst(g.data.Text("kort_forklaring")) {
		t.Fatalf("inget kort Du förstår med förklaringen: %+v", card)
	}
	found := false
	for _, r := range pa.journal {
		for _, c := range r.Cards {
			if strings.Contains(c.Text, want) {
				found = true
			}
		}
	}
	if !found {
		t.Fatal("kortet står inte i Din vandring")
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
