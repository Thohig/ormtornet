package main

import (
	"encoding/json"
	"strings"
	"testing"
	"time"
)

func TestRenderMarks(t *testing.T) {
	s := "A " + bi("hund", "dog") + " och " + bi("katt", "cat") + "."
	if got := render(s, langSv); got != "A hund och katt." {
		t.Errorf("sv: %q", got)
	}
	if got := render(s, langEn); got != "A dog och cat." {
		t.Errorf("en: %q", got)
	}
	if bi("samma", "samma") != "samma" {
		t.Error("lika texter ska inte bli en markör")
	}
	// En markör i en markör väljs på samma sätt.
	nested := bi("Hej "+bi("Ekfot", "Oakfoot"), "Hi "+bi("Ekfot", "Oakfoot"))
	if render(nested, langSv) != "Hej Ekfot" || render(nested, langEn) != "Hi Oakfoot" {
		t.Errorf("i varandra: %q %q", render(nested, langSv), render(nested, langEn))
	}
	// Ifyllt: mallen och värdet har båda markörer.
	got := fill(bi("{namn} går in.", "{namn} goes in."), "namn", "Dagny "+bi("Ekfot", "Oakfoot"))
	if render(got, langSv) != "Dagny Ekfot går in." || render(got, langEn) != "Dagny Oakfoot goes in." {
		t.Errorf("fill: %q", got)
	}
	if strings.Count(got, string(markStart)) != 1 {
		t.Errorf("fill lade markörer i varandra: %q", got)
	}
	if u := upperFirst(bi("ett torn", "a tower")); render(u, langSv) != "Ett torn" || render(u, langEn) != "A tower" {
		t.Errorf("upperFirst: %q", u)
	}
}

func TestRenderJSON(t *testing.T) {
	b, _ := json.Marshal(map[string]any{"text": "\"" + bi("Två <b>", "Two <b>") + "\"", "n": 3})
	var en map[string]any
	if err := json.Unmarshal(renderJSON(b, langEn), &en); err != nil || en["text"] != "\"Two <b>\"" || en["n"] != 3.0 {
		t.Errorf("en: %v %v", err, en)
	}
	var m map[string]any
	if err := json.Unmarshal(renderJSON(b, langSv), &m); err != nil || m["text"] != `"Två <b>"` {
		t.Errorf("sv: %v %v", err, m)
	}
	if got := renderJSON([]byte(`{"a":"b"}`), langEn); string(got) != `{"a":"b"}` {
		t.Errorf("utan markörer: %s", got)
	}
	// Ett namn med ett bakstreck före u0002 är text, inte en markör.
	name := `a\u0002b`
	b, _ = json.Marshal(map[string]any{"namn": name, "text": bi("hej", "hi")})
	var n map[string]any
	if err := json.Unmarshal(renderJSON(b, langEn), &n); err != nil || n["namn"] != name || n["text"] != "hi" {
		t.Errorf("bakstreck i namnet: %v %v", err, n)
	}
}

// Den tvåspråkiga datan har båda språken, och en markör väljer samma
// variant på båda.
func TestLoadBilingual(t *testing.T) {
	d, err := loadBilingual("data")
	if err != nil {
		t.Fatal(err)
	}
	sv, _, _ := loadDataLang("data", langSv)
	en, _, _ := loadDataLang("data", langEn)
	if render(d.Lang, langSv) != langSv || render(d.Lang, langEn) != langEn {
		t.Errorf("språket: %q", d.Lang)
	}
	if render(d.Spelarsidan["sidans_titel"], langEn) != en.Spelarsidan["sidans_titel"] ||
		render(d.Spelarsidan["sidans_titel"], langSv) != sv.Spelarsidan["sidans_titel"] {
		t.Errorf("titeln: %q", d.Spelarsidan["sidans_titel"])
	}
	for i, c := range d.Klasser {
		if render(c.Namn, langEn) != en.Klasser[i].Namn || c.ID != sv.Klasser[i].ID {
			t.Errorf("klassen %s: %q", c.ID, c.Namn)
		}
	}
	if render(d.Tornnamn, langEn) != en.Tornnamn {
		t.Errorf("tornnamnet: %q", d.Tornnamn)
	}
	// Siffrorna är de svenska filernas.
	if d.Regler.Liv != sv.Regler.Liv {
		t.Error("reglerna ändrades")
	}
}

// En vandring i ett tvåspråkigt torn: var och en får sitt språk, och inget
// som skickas har kvar en markör.
func TestEachWandererOwnLanguage(t *testing.T) {
	d, err := loadBilingual("data")
	if err != nil {
		t.Fatal(err)
	}
	g := NewGame(d, Config{SunMax: 10, TurnTime: time.Hour, MinPlayers: 2, TowerName: 3})
	a, b := testClient(), testClient()
	b.lang = langEn
	g.Join(a, "")
	g.Join(b, "")
	for _, c := range []*Client{a, b} {
		g.Wish(c, "legoknekt")
	}
	g.Ready(a)
	g.Ready(b)
	for range 4 {
		g.Act(a, "N", 0)
		g.Act(b, "W", 0)
	}
	g.endGame()
	check := func(c *Client, want string) {
		var all []string
		for len(c.send) > 0 {
			msg := string(<-c.send)
			if strings.ContainsAny(msg, "\x02\x1f\x03") || strings.Contains(msg, `\u0002`) {
				t.Fatalf("en markör till %s: %.300s", want, msg)
			}
			all = append(all, msg)
		}
		text := strings.Join(all, "\n")
		if !strings.Contains(text, `"sprak":"`+want+`"`) {
			t.Errorf("%s fick inte sitt språk i läget", want)
		}
		if want == langEn && strings.Contains(text, "Solen") {
			t.Errorf("engelska fick svenska: %.400s", text)
		}
	}
	check(a, langSv)
	check(b, langEn)
	// Namnet tornet gav går att ge tillbaka på båda språken.
	p := b.player
	if !sameName(p.Name, render(p.Name, langEn)) || !sameName(p.Name, render(p.Name, langSv)) {
		t.Errorf("namnet %q känns inte igen", p.Name)
	}
}
