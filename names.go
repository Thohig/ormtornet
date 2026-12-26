package main

import (
	"math/rand/v2"
	"strings"
	"unicode/utf8"
)

// Namnen: vandrarna skriver inte sina namn, tornet ger dem ett förnamn och
// ett tillnamn ur namn.json. Två vandrare får aldrig samma förnamn, så att
// det går att skilja dem åt i loggen.

// NameData är listorna i namn.json.
type NameData struct {
	Fornamn  []string `json:"fornamn"`
	Tillnamn []string `json:"tillnamn"`
}

// sameName säger om name, som sidan skickar, är namnet tornet gav: på
// något av språken, eftersom tillnamnen är översatta.
func sameName(given, name string) bool {
	for _, l := range languages {
		if strings.EqualFold(render(given, l), name) {
			return true
		}
	}
	return false
}

// ownName gör om namnet som sidan skickar med join till ett som tornet
// själv kunde ha gett. Sidan sparar sitt namn i tolv timmar och skickar
// det till nästa torn, på sitt eget språk, och en ändrad sida kunde
// skicka vad som helst:
//
//   - en vandrare med det namnet finns redan: namnet lämnas som det är,
//     och Join avgör om hen får tillbaka den (ownMark);
//   - det är ett av tornets namn och förnamnet är ledigt: namnet med
//     tillnamnet på båda språken;
//   - annars "", och Join lottar ett.
func (g *Game) ownName(name string) string {
	name = cleanName(name)
	if name == "" {
		return ""
	}
	used := map[string]bool{}
	for _, p := range g.players {
		if p != nil {
			if sameName(p.Name, name) {
				return name
			}
			used[firstName(p.Name)] = true
		}
	}
	n := g.data.Vandrarnamn
	for _, f := range n.Fornamn {
		if used[strings.ToLower(f)] || firstName(name) != strings.ToLower(f) {
			continue
		}
		if strings.EqualFold(f, name) {
			return f
		}
		for _, t := range n.Tillnamn {
			if full := f + " " + t; sameName(full, name) && nameLen(full) <= maxNameLen {
				return full
			}
		}
	}
	return ""
}

// firstName är det första ordet i ett namn, i små bokstäver.
func firstName(name string) string {
	f, _, _ := strings.Cut(name, " ")
	return strings.ToLower(f)
}

// nameLen är namnets längd på det språk där det är längst. Tillnamnen är
// översatta och står som markörer (tvasprak.go).
func nameLen(name string) int {
	n := 0
	for _, l := range languages {
		n = max(n, utf8.RuneCountInString(render(name, l)))
	}
	return n
}

// randomName lottar ett namn vars förnamn ingen annan vandrare har. Namnen
// lottas med en egen slump, inte tornets: en join som avvisas mitt i
// vandringen får inte ändra vandringen (seed.go, spelaom.go).
func (g *Game) randomName() string {
	used := map[string]bool{}
	for _, p := range g.players {
		if p != nil {
			used[firstName(p.Name)] = true
		}
	}
	n := g.data.Vandrarnamn
	for _, i := range rand.Perm(len(n.Fornamn)) {
		f := n.Fornamn[i]
		if used[strings.ToLower(f)] {
			continue
		}
		for _, j := range rand.Perm(len(n.Tillnamn)) {
			if name := f + " " + n.Tillnamn[j]; nameLen(name) <= maxNameLen {
				return name
			}
		}
		return f
	}
	return n.Fornamn[rand.IntN(len(n.Fornamn))] // fler vandrare än förnamn: händer inte med 8
}
