package main

// Berättelsen: när vandringen är slut berättar tornet vad som hände med
// var och en, i vandrarens bok (guldbok.go). Höjdpunkterna är de
// viktigaste händelserna i krönikan som handlar om vandraren, med var sitt
// spelkort. Vilka händelser som räknas, hur mycket de väger och hur många
// som tas med står under spelkort.berattelse i data/texter.json. Varje
// händelse berättas med en egen text, ber_ och krönikans nyckel utan
// kronika_, med {nar} först (docs/berattelsen.md,
// docs/berattelsen-i-guldboken.md). Här står också titlarna och den
// största stunden på raden om var och en.

import (
	"math/rand/v2"
	"slices"
	"sort"
	"strconv"
	"strings"
)

// StoryData styr berättelsens höjdpunkter.
type StoryData struct {
	PerVandrare int          `json:"per_vandrare"` // så många höjdpunkter som mest i en vandrares bok
	PerSlag     int          `json:"per_slag"`     // så många av samma slag
	Vinnare     int          `json:"vinnare"`      // det här mycket mer väger en händelse om den som vann
	Tornet      int          `json:"tornet"`       // det här mycket mindre väger tornets egna händelser i en bok
	Slag        []StoryKind  `json:"slag"`
	Titlar      []StoryTitle `json:"titlar"` // titlarna på raden om var och en, den viktigaste först
}

// StoryTitle är en titel som den får som har mest av något (Matt), till
// exempel guld ur kammaren. Text är titeln, en nyckel bland texterna.
type StoryTitle struct {
	Matt string `json:"matt"`
	Text string `json:"text"`
}

// titleMeasures är det titlarna kan mätas i, från vandrarens siffror.
var titleMeasures = map[string]func(p *Player) int{
	// Den girigaste är den som tog mest ur kammaren och kom ut med det.
	"kammaren": func(p *Player) int {
		if p.Status != statusOut {
			return 0
		}
		return p.stats.takeGold
	},
	"stulet":   func(p *Player) int { return p.stats.stolen },
	"traffar":  func(p *Player) int { return p.stats.hits },
	"varelser": func(p *Player) int { return p.stats.kills },
	"fallor":   func(p *Player) int { return p.stats.traps },
	"kort":     func(p *Player) int { return p.stats.flipped },
	"foremal":  func(p *Player) int { return p.stats.items },
	"ormkort":  func(p *Player) int { return len(p.stats.draws) },
	"rum": func(p *Player) int {
		n := 0
		for _, row := range p.known {
			for _, k := range row {
				if k {
					n++
				}
			}
		}
		return n
	},
}

// StoryKind är ett slags höjdpunkt: krönikans nycklar som hör dit, hur
// mycket den väger, motivet och rubriken på kortet, och en text som säger
// hur många gånger det hände, när det hände mer än en gång.
type StoryKind struct {
	ID      string   `json:"id"`
	Nycklar []string `json:"nycklar"`
	Vikt    int      `json:"vikt"`
	Forst   int      `json:"forst,omitempty"` // det här mycket mer väger den första av sitt slag
	Bild    string   `json:"bild"`
	Rubrik  string   `json:"rubrik"`
	Flera   string   `json:"flera,omitempty"` // text med {antal}, när slaget hände flera gånger
	// Guld är guldbokens slag som höjdpunkten redan berättar, i samma
	// runda; de står inte en gång till i guldets väg (guldbok.go).
	Guld []string `json:"guld,omitempty"`
}

// storyPerson är raden om en vandrare under berättelsen: titeln, om hen
// fick någon, hens största stund och hur det slutade.
type storyPerson struct {
	Name  string `json:"namn"`
	Slot  int    `json:"slot"`
	Title string `json:"titel,omitempty"`
	Text  string `json:"text"`
	Stund string `json:"stund,omitempty"` // bara den största stunden, för slutskärmens lista
}

// storyPart är ett stycke i vandrarens bok: inträdet (in), en höjdpunkt
// (mitt), guldets väg (vag) eller slutet (slut), med ett spelkort bredvid
// när det finns.
type storyPart struct {
	Del   string    `json:"del"`
	Text  string    `json:"text"`
	Round int       `json:"runda,omitempty"`
	Kort  *gameCard `json:"kort,omitempty"`
}

// storyKey är berättelsens text för krönikans nyckel key.
func storyKey(key string) string {
	return "ber_" + strings.TrimPrefix(key, "kronika_")
}

// tal skriver ett litet tal med bokstäver (tal_2 till tal_10), annars med
// siffror.
func (g *Game) tal(n int) string {
	if k := "tal_" + strconv.Itoa(n); len(g.data.Texter[k]) > 0 {
		return g.data.Text(k)
	}
	return strconv.Itoa(n)
}

// andList sätter ihop namnen: "A", "A och B", "A, B och C".
func (g *Game) andList(names []string) string {
	switch len(names) {
	case 0:
		return ""
	case 1:
		return names[0]
	}
	return g.data.Text("ber_lista", "namn", strings.Join(names[:len(names)-1], ", "), "sista", names[len(names)-1])
}

// buildStory skriver böckerna och raden om var och en när vandringen är
// slut. Den skrivs en gång, så att texterna inte byter variant varje gång
// tillståndet skickas.
func (g *Game) buildStory() {
	g.noteHoard()
	g.storyPeople = g.storyPersons()
	g.books = g.goldBooks()
}

// storyKind är händelsens slag i berättelsen, -1 när den inte räknas.
func (g *Game) storyKind(e chronEvent) int {
	return slices.IndexFunc(g.data.Spelkort.Berattelse.Slag, func(k StoryKind) bool { return slices.Contains(k.Nycklar, e.key) })
}

// storyTitles delar ut titlarna: var och en går till den som ensam har
// mest av sitt mått, om den inte redan har en titel. Ingen får två, och
// lika mycket ger ingen titel.
func (g *Game) storyTitles(people []*Player) map[*Player]string {
	out := map[*Player]string{}
	for _, t := range g.data.Spelkort.Berattelse.Titlar {
		measure := titleMeasures[t.Matt]
		if measure == nil {
			continue
		}
		var best *Player
		most, tie := 0, false
		for _, p := range people {
			if out[p] != "" {
				continue
			}
			switch n := measure(p); {
			case n > most:
				best, most, tie = p, n, false
			case n == most && n > 0:
				tie = true
			}
		}
		if best != nil && !tie {
			out[best] = g.data.Text(t.Text)
		}
	}
	return out
}

// storyPersons skriver raden om var och en, i placeringens ordning: titeln,
// den tyngsta händelsen som handlar om hen och hur det slutade. Var hens
// största stund att dö säger den redan hur det slutade.
func (g *Game) storyPersons() []storyPerson {
	sd := g.data.Spelkort.Berattelse
	var people []*Player
	for _, r := range g.results() {
		if p := g.playerByName(r.Name); p != nil {
			people = append(people, p)
		}
	}
	titles := g.storyTitles(people)
	var out []storyPerson
	for _, p := range people {
		best, weight := -1, 0
		for i, e := range g.chron {
			k := g.storyKind(e)
			if k < 0 || e.who != p.Name || sd.Slag[k].Vikt <= weight {
				continue
			}
			best, weight = i, sd.Slag[k].Vikt
		}
		var parts []string
		var moment string
		ended := false
		if best >= 0 {
			// Raden börjar redan med namnet: "Sigge. Fällde en grönaktig
			// skepnad." Krönikans texter börjar med namnet och verbet.
			e := g.chron[best]
			text := eachLang(e.text, func(t, lang string) string {
				if rest, ok := strings.CutPrefix(t, render(p.Name, lang)+" "); ok {
					return upperFirst(rest)
				}
				return t
			})
			parts = append(parts, text)
			moment = text
			ended = sd.Slag[g.storyKind(e)].ID == "dod"
		}
		if !ended {
			switch {
			case p.Status == statusOut && p.Treasure > 0:
				parts = append(parts, g.data.Text("ber_vem_ute", "guld", strconv.Itoa(p.Treasure)))
			case p.Status == statusOut:
				parts = append(parts, g.data.Text("ber_vem_tom"))
			case p.Status == statusDead:
				parts = append(parts, g.data.Text("ber_vem_dod"))
			case p.Treasure > 0:
				parts = append(parts, g.data.Text("ber_vem_kvar_guld", "guld", strconv.Itoa(p.Treasure)))
			default:
				parts = append(parts, g.data.Text("ber_vem_kvar"))
			}
		}
		out = append(out, storyPerson{Name: p.Name, Slot: p.Slot, Title: titles[p], Text: strings.Join(parts, " "), Stund: moment})
	}
	return out
}

// involves säger om krönikans händelse står i p:s bok: hen gjorde det,
// eller står bland textens variabler, som offret eller den som dödade.
// Tornets egna händelser, som inte handlar om någon, står hos dem som var
// inne i tornet när de hände; då är own falskt.
func involves(e chronEvent, p *Player) (in, own bool) {
	if e.who == p.Name {
		return true, true
	}
	for i := 1; i < len(e.vars); i += 2 {
		if e.vars[i] == p.Name {
			return true, true
		}
	}
	return e.who == "" && slices.Contains(e.inside, p.Name), false
}

// storyHighlights väljer de viktigaste händelserna i krönikan som handlar
// om p: varje händelse väger sitt slags vikt, mer om den är den första av
// sitt slag i tornet eller handlar om den som vann, och mindre om det är
// tornets egen händelse och inte vandrarens. De tyngsta tas med,
// högst PerSlag av varje och PerVandrare i allt, och berättas i den
// ordning de hände, med när de hände räknat från den förra. told får
// guldbokens slag och rundor som höjdpunkterna redan har berättat.
func (g *Game) storyHighlights(p *Player, told map[goldTold]bool) []storyPart {
	sd := g.data.Spelkort.Berattelse
	winners := map[string]bool{}
	for _, r := range g.results() {
		if r.Winner {
			winners[r.Name] = true
		}
	}
	type pick struct {
		kind, order, weight int
	}
	var all []pick
	count := map[int]int{}
	for i, e := range g.chron {
		k := g.storyKind(e)
		if k < 0 {
			continue
		}
		w := sd.Slag[k].Vikt
		if count[k] == 0 {
			w += sd.Slag[k].Forst
		}
		if e.who != "" && winners[e.who] {
			w += sd.Vinnare
		}
		count[k]++
		if in, own := involves(e, p); in {
			if !own {
				w -= sd.Tornet
			}
			all = append(all, pick{k, i, w})
		}
	}
	sort.SliceStable(all, func(a, b int) bool { return all[a].weight > all[b].weight })
	var chosen []pick
	per := map[int]int{}
	for _, c := range all {
		if len(chosen) >= sd.PerVandrare {
			break
		}
		if sd.PerSlag > 0 && per[c.kind] >= sd.PerSlag {
			continue
		}
		per[c.kind]++
		chosen = append(chosen, c)
	}
	sort.SliceStable(chosen, func(a, b int) bool { return chosen[a].order < chosen[b].order })

	var out []storyPart
	// Antalet av ett slag ("Till slut hade två portar slutit sig") står
	// efter den sista av slaget som berättas, inte före de andra
	// (provspelet 2026-11-25, tredje).
	lastOf := map[int]int{}
	for i, c := range chosen {
		lastOf[c.kind] = i
	}
	said := map[string]bool{}
	dead := map[string]bool{} // de vars död redan är berättad
	last := 0
	for ci, c := range chosen {
		e := g.chron[c.order]
		k := sd.Slag[c.kind]
		if k.ID == "dod" {
			dead[e.who] = true
		}
		// Samma slags händelse berättas inte med samma ord två gånger: av
		// textens varianter tas, i slumpad ordning, den första som inte
		// redan är sagd. Det som jämförs är texten utan namnen och talen.
		nar := g.when(e.round, last)
		vars := append([]string{"nar", nar}, e.vars...)
		var text, shape string
		list := g.data.Texter[storyKey(e.key)]
		// Den dödes guld innan döden är berättad säger att hen föll
		// (provspelet 2026-11-26).
		if dod := varOf(e.vars, "dod"); e.key == "kronika_guld_kvar" && dod != "" && !dead[dod] {
			list = g.data.Texter["ber_guld_kvar_fallen"]
			dead[dod] = true
		}
		for _, i := range rand.Perm(len(list)) {
			text = upperFirst(fill(list[i], vars...))
			// Formen jämförs på första språket (tvasprak.go).
			shape = strings.Replace(render(text, languages[0]), render(upperFirst(nar), languages[0]), "", 1)
			for j := 1; j < len(e.vars); j += 2 {
				if e.vars[j] != "" {
					shape = strings.ReplaceAll(shape, render(e.vars[j], languages[0]), "")
				}
			}
			if !said[shape] {
				break
			}
		}
		said[shape] = true
		guld := k.Guld
		// Tjuven fick mer än den döde bar (pickUpGold).
		if mer := varOf(e.vars, "mer"); mer != "" {
			text += " " + g.data.Text("kronika_guld_kvar_mer", "guld", mer)
		}
		if burit := varOf(e.vars, "burit"); burit != "" {
			text += " " + g.data.Text("ber_dod_guld", "guld", burit)
		} else if k.ID == "dod" {
			guld = nil // döden säger inget om guldet utan burit
		}
		for _, kind := range guld {
			// Höjdpunkten berättar bara p:s egen rad med den andra i
			// händelsen: slaget hen slog eller slaget hen fick, inte ett
			// annat slag i samma runda.
			var other string
			switch kind {
			case "slag":
				if e.who != p.Name {
					continue
				}
				other = varOf(e.vars, "offer")
			case "slagen":
				if varOf(e.vars, "offer") != p.Name {
					continue
				}
				other = e.who
			case "dod_guld":
				other = varOf(e.vars, "dod")
			}
			told[goldTold{e.round, kind, other}] = true
		}
		if k.Flera != "" && count[c.kind] > 1 && lastOf[c.kind] == ci {
			text += " " + g.data.Text(k.Flera, "antal", g.tal(count[c.kind]))
		}
		bild := k.Bild
		if e.bild != "" {
			bild = e.bild
		}
		c := gameCard{Slag: k.ID, Bild: bild, Rubrik: upperFirst(g.data.Text(k.Rubrik)), Fallen: k.ID == "varelse"}
		out = append(out, storyPart{Del: "mitt", Text: text, Round: e.round, Kort: &c})
		last = e.round
	}
	return out
}

// when säger när något hände, räknat från rundan last då det förra
// hände (0 för det första).
func (g *Game) when(round, last int) string {
	switch {
	case round == g.round && last > 0 && round-last > 1:
		return g.data.Text("ber_nar_sist")
	case last == 0:
		return g.data.Text("ber_nar_runda", "runda", strconv.Itoa(round))
	case round == last:
		return g.data.Text("ber_nar_samma")
	case round == last+1:
		return g.data.Text("ber_nar_efter")
	case round-last > 10:
		return g.data.Text("ber_nar_langt")
	}
	return g.data.Text("ber_nar_senare", "antal", g.tal(round-last))
}

// varOf ger värdet för nyckeln key bland textens variabler.
func varOf(vars []string, key string) string {
	for i := 0; i+1 < len(vars); i += 2 {
		if vars[i] == key {
			return vars[i+1]
		}
	}
	return ""
}

// noteHoard skriver in i krönikan vem som tog mest ur ormens hög, när en
// ensam har tagit mest, så att berättelsen kan ta med det som en
// höjdpunkt också när hen aldrig kom ut. Händelsen står i krönikan där
// hens sista näve togs. Den skrivs bara en gång.
func (g *Game) noteHoard() {
	for _, e := range g.chron {
		if e.key == "kronika_hogen" {
			return
		}
	}
	var best *Player
	most, tie := 0, false
	for _, p := range g.players {
		if p == nil || p.Status == statusNew {
			continue
		}
		switch n := p.stats.takeGold; {
		case n > most:
			best, most, tie = p, n, false
		case n == most && n > 0:
			tie = true
		}
	}
	if best == nil || tie {
		return
	}
	round := 0
	for _, e := range best.goldLog {
		if e.kind == "kammaren" {
			round = e.round
		}
	}
	if round == 0 {
		return
	}
	vars := []string{"namn", best.Name, "guld", strconv.Itoa(most)}
	e := chronEvent{round: round, text: g.data.Text("kronika_hogen", vars...), key: "kronika_hogen", who: best.Name, vars: vars}
	at := len(g.chron)
	for i, o := range g.chron {
		if o.round > round {
			at = i
			break
		}
	}
	g.chron = slices.Insert(g.chron, at, e)
}
