package main

import (
	"strings"
	"testing"
	"time"
	"unicode/utf8"
)

func TestNamesFitInBothLanguages(t *testing.T) {
	for _, lang := range []string{langSv, "en"} {
		d, _, err := loadDataLang("data", lang)
		if err != nil {
			t.Fatal(err)
		}
		for _, f := range d.Vandrarnamn.Fornamn {
			for _, s := range d.Vandrarnamn.Tillnamn {
				if n := utf8.RuneCountInString(f + " " + s); n > maxNameLen {
					t.Errorf("%s: %q är %d tecken, högst %d", lang, f+" "+s, n, maxNameLen)
				}
			}
		}
	}
}

func TestJoinGivesUniqueNames(t *testing.T) {
	g := testGame(t)
	seen := map[string]bool{}
	for i := 0; i < maxPlayers; i++ {
		c := testClient()
		g.Join(c, "")
		if c.player == nil {
			t.Fatalf("vandrare %d kom inte in", i+1)
		}
		f := firstName(c.player.Name)
		if seen[f] {
			t.Fatalf("förnamnet %q kom två gånger", f)
		}
		seen[f] = true
		if !contains(logs(c), g.data.Text("namn_givet", "namn", c.player.Name)) {
			t.Fatal("loggen sa inte vad tornet kallar vandraren")
		}
	}
}

func TestJoinWithTakenNameGetsANewOne(t *testing.T) {
	g := testGame(t)
	a, b := testClient(), testClient()
	g.Join(a, "")
	g.Join(b, a.player.Name)
	if b.player == nil || b.player == a.player || firstName(b.player.Name) == firstName(a.player.Name) {
		t.Fatal("den andra fliken fick inte ett eget namn")
	}
	// I lobbyn lämnar den som tappar kontakten sin plats, men får samma
	// namn igen när sidan kommer tillbaka.
	name := a.player.Name
	g.Leave(a)
	c := testClient()
	g.Join(c, name)
	if c.player == nil || c.player.Name != name {
		t.Fatal("namnet följde inte med tillbaka")
	}
}

// Tornet tar bara emot namn det självt kunde ha gett: ett eget påhitt och
// ett förnamn som redan är taget ger ett lottat namn, och ett av tornets
// namn på engelska blir namnet på båda språken.
func TestOwnNameOnlyTowerNames(t *testing.T) {
	g := testGame(t)
	n := g.data.Vandrarnamn
	full := n.Fornamn[0] + " " + n.Tillnamn[0]
	sv, en := render(full, "sv"), render(full, "en")
	if sv == en {
		t.Skip("tillnamnet är inte översatt")
	}
	for _, name := range []string{sv, en, strings.ToUpper(en)} {
		if got := g.ownName(name); got != full {
			t.Fatalf("ownName(%q) = %q, ville ha namnet på båda språken", name, got)
		}
	}
	for _, name := range []string{"Kung Orm", n.Fornamn[0] + " Påhitt", "x"} {
		if got := g.ownName(name); got != "" {
			t.Fatalf("ownName(%q) = %q, ville ha inget", name, got)
		}
	}
	// Förnamnet är taget av en annan: ett nytt lottas.
	other := n.Fornamn[0] + " " + n.Tillnamn[1]
	a := testClient()
	g.Join(a, other)
	if got := g.ownName(sv); got != "" {
		t.Fatalf("förnamnet är taget, men ownName gav %q", got)
	}
	// Den som redan finns behåller sitt namn, för återanslutningen.
	if got := g.ownName(render(other, "en")); !sameName(other, got) {
		t.Fatalf("den som finns: ownName gav %q", got)
	}
}

// Hela vägen genom serve: sidan skickar tornets namn på engelska, och
// vandraren får namnet helt, med tillnamnet på båda språken.
func TestJoinKeepsBothLanguages(t *testing.T) {
	g := testGame(t)
	n := g.data.Vandrarnamn
	full := n.Fornamn[2] + " " + n.Tillnamn[2]
	c := newShutConn()
	defer c.Close()
	go g.serve(c)
	c.in <- []byte(`{"t":"join","name":"` + render(full, "en") + `","sprak":"en"}`)
	for end := time.Now().Add(2 * time.Second); time.Now().Before(end); time.Sleep(time.Millisecond) {
		g.mu.Lock()
		p := g.players[0]
		g.mu.Unlock()
		if p != nil {
			if p.Name != full || render(p.Name, "sv") != render(full, "sv") {
				t.Fatalf("namnet blev %q (sv %q), ville ha %q", p.Name, render(p.Name, "sv"), full)
			}
			return
		}
	}
	t.Fatal("ingen gick in")
}
