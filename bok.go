package main

// Vandrarens bok (docs/vandrarens-bok.md): det spelarsidan behöver för
// bokens flikar, på tornets språk. Grundernas texter står bland sidans egna
// texter (bok_* i data/spelarsidan.json); här står det som kommer ur
// innehållet i data/. Inga namn på rum, fällor eller varelser, och inget
// som säger rakt ut vad tornet är.
// Boken visar allt från början, på samma sätt för alla.

import (
	"slices"
	"strconv"
)

type bookView struct {
	Sprak    string       `json:"sprak"`
	Klasser  []*classView `json:"klasser"`
	Foremal  []bookCard   `json:"foremal"`
	Varelser []bookCard   `json:"varelser"`
	Fallor   []bookCard   `json:"fallor"`
	// Steg 3: tornets händelser, de hopfogade föremålen och ormens kort.
	Handelser     []bookCard `json:"handelser"`
	Kombinationer []bookCard `json:"kombinationer"`
	Ormen         []bookCard `json:"ormen"`
	Leken         []bookCard `json:"leken"` // rummens lek, med antalen (leken.go)
}

// bookCard är ett kort i boken.
type bookCard struct {
	ID          string   `json:"id"`
	Bild        string   `json:"bild"`
	Rubrik      string   `json:"rubrik"`
	Text        string   `json:"text,omitempty"`
	Om          string   `json:"om,omitempty"`   // vad den gör eller hur den är, i ord
	Spar        string   `json:"spar,omitempty"` // spåret efter en fälla
	Forbannelse string   `json:"forbannelse,omitempty"`
	Vander      string   `json:"vander,omitempty"`
	Delar       []string `json:"delar,omitempty"` // det ett hopfogat föremål är gjort av
}

func first(list []string) string {
	if len(list) == 0 {
		return ""
	}
	return list[0]
}

// Book ger bokens innehåll.
func (g *Game) Book() bookView {
	g.mu.Lock()
	defer g.mu.Unlock()
	v := g.data.book()
	v.Sprak = g.base.Lang
	return v
}

// book ger bokens innehåll ur data. Det är detsamma i alla torn, så
// sidorna på Pages har det som en fil för salen (writeSite i sida.go).
func (d *Data) book() bookView {
	v := bookView{Sprak: d.Lang, Klasser: []*classView{}, Foremal: []bookCard{}, Varelser: []bookCard{}, Fallor: []bookCard{},
		Handelser: []bookCard{}, Kombinationer: []bookCard{}, Ormen: []bookCard{}, Leken: []bookCard{}}
	for i := range d.Klasser {
		v.Klasser = append(v.Klasser, viewOfClass(&d.Klasser[i]))
	}
	for _, t := range d.Foremal.Lista {
		if len(t.Av) > 0 {
			c := bookCard{ID: t.ID, Bild: cardImage(t.Bild, t.ID), Rubrik: upperFirst(t.Namn), Text: t.Beskrivning}
			for _, id := range t.Av {
				if part := d.itemType(id); part != nil {
					c.Delar = append(c.Delar, upperFirst(part.Namn))
				}
			}
			v.Kombinationer = append(v.Kombinationer, c)
			continue
		}
		c := bookCard{ID: t.ID, Bild: cardImage(t.Bild, t.ID), Rubrik: upperFirst(t.Namn), Text: t.Beskrivning, Vander: first(t.Vander)}
		if t.Forbannad {
			c.Forbannelse = first(t.Forbannelse)
		}
		v.Foremal = append(v.Foremal, c)
	}
	for _, t := range d.Monster.Typer {
		v.Varelser = append(v.Varelser, bookCard{ID: t.ID, Bild: cardImage(t.Bild, t.ID), Rubrik: upperFirst(t.Kort), Text: first(t.DykerUpp), Om: t.Bok})
	}
	for _, t := range d.Fallor {
		v.Fallor = append(v.Fallor, bookCard{ID: t.ID, Bild: cardImage(t.Bild, t.ID), Rubrik: upperFirst(t.Kort), Om: t.Bok, Spar: first(t.SparEfter)})
	}
	for _, e := range d.Handelser.Lista {
		v.Handelser = append(v.Handelser, bookCard{ID: e.ID, Bild: cardImage(e.Bild, e.ID), Rubrik: e.Rubrik, Om: e.Bok})
	}
	for _, c := range d.Ormen.Kort {
		v.Ormen = append(v.Ormen, bookCard{ID: c.ID, Bild: c.ID, Rubrik: c.Namn, Om: c.Bok})
	}
	counts := d.deckCountsFor(bookDeckSize)
	for _, lvl := range d.Leken.Morka {
		for k, n := range lvl {
			counts[k] += n
		}
	}
	for _, k := range slices.Concat(deckKinds, fixedKinds, []string{cardEmpty}, darkKinds) {
		b := d.Leken.Bok[k]
		v.Leken = append(v.Leken, bookCard{ID: k, Bild: b.Bild, Rubrik: b.Rubrik, Om: b.Om,
			Text: d.Text("bok_leken_antal", "antal", strconv.Itoa(counts[k]), "rum", strconv.Itoa(bookDeckSize))})
	}
	return v
}

// wakeCardID är id:t för kortet som väcker ormen.
func (d *Data) wakeCardID() string {
	for _, c := range d.Ormen.Kort {
		if c.Vaknar {
			return c.ID
		}
	}
	return ""
}
