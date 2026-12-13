package main

import (
	"strings"
	"testing"
	"time"
)

// Lobbyn får tornets namn, svårigheten och solen på vandrarens språk
// (docs/lobbyn.md).
func TestLobbyViewOwnLanguage(t *testing.T) {
	d, err := loadBilingual("data")
	if err != nil {
		t.Fatal(err)
	}
	g := NewGame(d, Config{SunMax: 10, TurnTime: time.Hour, MinPlayers: 2, TowerName: 0})
	a, b := testClient(), testClient()
	b.lang = langEn
	g.Join(a, "")
	g.Join(b, "")
	last := func(c *Client) string {
		s := ""
		for len(c.send) > 0 {
			if m := string(<-c.send); strings.Contains(m, `"t":"state"`) {
				s = m
			}
		}
		return s
	}
	sv, en := last(a), last(b)
	if !strings.Contains(sv, `"torn":"Kråktornet"`) || !strings.Contains(sv, `"svarighet":"Normal"`) || !strings.Contains(sv, `"solRundor":`) {
		t.Errorf("på svenska: %.300s", sv[strings.Index(sv, `"lobby"`):])
	}
	if !strings.Contains(en, `"torn":"Crow Tower"`) {
		t.Errorf("på engelska: %.300s", en[strings.Index(en, `"lobby"`):])
	}
	g.Ready(a)
	g.Ready(b)
	if st := g.stateFor(g.players[0]); st.Lobby != nil {
		t.Error("lobbyn står kvar i klassvalet")
	}
}
