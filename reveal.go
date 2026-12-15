package main

// Avslöjandet. Tornet visar gradvis vad det är, i fyra nivåer som följer
// solen. Alla texter ligger i data/avslojande.json och i rumsbeskrivningarna
// i data/texter.json. Spelarna får olika ledtrådar. Tornets hemlighet med
// ormens namn togs bort 2026-12-13 (docs/utan-hemligheten.md); det som är
// kvar är tornet som vaknar.

import (
	"strconv"
	"strings"
)

// levelFor räknar ut nivån för ett visst solvärde.
func (g *Game) levelFor(sun int) int {
	frac := float64(sun) / float64(g.sunMax)
	level := 1
	for _, limit := range g.data.Avslojande.Granser {
		if frac <= limit {
			level++
		}
	}
	return min(level, 4)
}

// updateLevel körs efter varje runda: höjer nivån när solen har sjunkit
// tillräckligt och delar ut nya ledtrådar med jämna mellanrum.
func (g *Game) updateLevel() {
	next := g.levelFor(g.sun)
	if next > g.level {
		for g.level < next {
			g.level++
			g.darkenDeck(g.level) // de mörka korten i rummens lek
		}
		g.onLevelUp()
		return
	}
	n := g.data.Avslojande.LedtradVarNRunda
	if g.level == 1 && g.round == n {
		g.dealEchoes(nil)
	}
	switch {
	case g.round%n == 0:
		// Från nivå 2 är varannan ledtråd ett varsel om ett rum i närheten.
		g.clueDeals++
		if g.level >= 2 && g.clueDeals%2 == 0 {
			g.dealOmens()
			return
		}
		g.dealClues(g.data.Avslojande.Ledtradar, "ledtrad", "info")
	case g.round%n == n/2:
		// Pilgrimen får ledtrådar och varsel dubbelt så ofta: mitt emellan
		// får hen det som inte kom sist, så att varslen blir dubbelt så många.
		pilgrim := func(p *Player) bool { return g.is(p, "pilgrim") }
		if g.level >= 2 && g.clueDeals%2 == 1 {
			g.dealOmensTo(pilgrim)
			return
		}
		g.dealCluesTo(g.data.Avslojande.Ledtradar, "ledtrad", "info", pilgrim)
	}
}

func (g *Game) onLevelUp() {
	g.soundAll("niva")
	g.dealEchoes(g.pickClues(g.data.Avslojande.Nivabyte, "nivabyte", everyone))
	g.dealClues(g.data.Avslojande.Ledtradar, "ledtrad", "info")
	if g.level == 2 {
		g.breathForAll()
	}
	for _, p := range g.players {
		if p != nil && p.Status == statusIn && g.is(p, "pilgrim") {
			p.Potions++
			g.lineCard(p, "dryck", "dryck", g.data.Text("kort_dryck_hittad"), g.data.Text("klass_pilgrim_dryck"), "syn", false)
		}
	}
}

// dealClues ger varje spelare i tornet en text för nivån. Alla drar ur
// samma texter, var och en ur sin egen lek, så att ingen behöver de andra
// för att förstå. När ens lek är slut blandas den om.
func (g *Game) dealClues(pool map[string][]string, kind, class string) map[*Player]string {
	return g.dealCluesTo(pool, kind, class, func(*Player) bool { return true })
}

// dealCluesTo delar ut ledtrådar bara till dem som want godkänner, och
// ger texten var och en fick.
func (g *Game) dealCluesTo(pool map[string][]string, kind, class string, want func(*Player) bool) map[*Player]string {
	got := g.pickClues(pool, kind, want)
	for p, text := range got {
		g.lineCard(p, "ledtrad", "eko", g.data.Text("kort_ledtrad"), text, class, false)
	}
	return got
}

// everyone godkänner alla, för pickClues.
func everyone(*Player) bool { return true }

// pickClues drar en text ur nivåns lek för var och en som want godkänner,
// utan att skriva den i loggen.
func (g *Game) pickClues(pool map[string][]string, kind string, want func(*Player) bool) map[*Player]string {
	list := pool[strconv.Itoa(g.level)]
	if len(list) == 0 {
		return nil
	}
	got := map[*Player]string{}
	for _, p := range g.players {
		// Ledtrådarna går bara till människor; datorspelare behöver dem inte.
		if p == nil || p.Status != statusIn || p.bot != nil || !want(p) {
			continue
		}
		key := func(i int) string {
			return strconv.Itoa(p.ID) + ":" + kind + ":" + strconv.Itoa(g.level) + ":" + strconv.Itoa(i)
		}
		var free []int
		for i := range list {
			if !g.usedClues[key(i)] {
				free = append(free, i)
			}
		}
		if len(free) == 0 {
			for i := range list {
				delete(g.usedClues, key(i))
				free = append(free, i)
			}
		}
		i := free[g.rng.IntN(len(free))]
		g.usedClues[key(i)] = true
		got[p] = list[i]
	}
	return got
}

// dealEchoes ger varje människa i tornet nivåns eko, en röst från någon som
// var här förut. Det kommer en gång för varje nivå: nivå 1 med den första
// ledtråden och de andra när nivån byts. Ekona tog över brevens texter
// 2026-12-13. Var och en får ett spelkort med ekot, som också står i Din
// vandring: Tornet förändras med raden om nivåbytet först (changed, det
// var och en fick), och på nivå 1, när changed är nil, Ett eko.
func (g *Game) dealEchoes(changed map[*Player]string) {
	a := &g.data.Avslojande
	var echoes map[*Player]string
	if len(a.Ekon[strconv.Itoa(g.level)]) > 0 {
		echoes = g.pickClues(a.Ekon, "eko", everyone)
	}
	// Utan eko står raden om nivåbytet i loggen som förut.
	for p, line := range changed {
		if echoes[p] == "" {
			g.nowCard(p, gameCard{Slag: "nivabyte", Bild: "andas", Rubrik: g.data.Text("kort_forandras"), Text: line})
		}
	}
	// Ekot och raden om nivåbytet står på kortet, och i loggen står
	// kortraden (docs/historik/kort-och-loggen.md).
	for p, echo := range echoes {
		c := gameCard{Slag: "nivabyte", Bild: "andas", Rubrik: g.data.Text("kort_eko"), Text: echo}
		if line := changed[p]; line != "" {
			c.Rubrik, c.Text = g.data.Text("kort_forandras"), line+" "+echo
		}
		g.sendCard(p, c)
		g.journeyCard(p, c)
	}
}

// see minns att p har mött id (en fälla, en varelse eller ormen), i den
// ordning hen mötte dem, för förklaringarna i slutet.
func (p *Player) see(id string) {
	if p.Seen[id] {
		return
	}
	p.Seen[id] = true
	p.seenOrder = append(p.seenOrder, id)
}

// explanations är förklaringarna av det p har mött: ormen först, sedan
// varelserna och fällorna i den ordning hen mötte dem. De står i
// epilogen, på kortet Sanningen (docs/du-forstar-och-sanningen.md).
func (g *Game) explanations(p *Player) []string {
	var lines []string
	if p.Seen["ormen"] {
		if text := g.data.Avslojande.Forklaringar["ormen"]; text != "" {
			lines = append(lines, text)
		}
	}
	for _, id := range p.seenOrder {
		if text := g.data.Avslojande.Forklaringar[id]; id != "ormen" && text != "" {
			lines = append(lines, text)
		}
	}
	return lines
}

// epilogue säger hemligheten rakt ut när spelet är slut.
func (g *Game) epilogue() {
	g.level = 4
	a := &g.data.Avslojande
	// Epilogen står på krönikans skärm (epilog i tillståndet), inte i
	// loggen (docs/historik/kortare-logg.md).
	all := func(text, class string) {
		g.epilog = append(g.epilog, chronLine{Text: text, Class: class})
	}
	to := func(p *Player, text, class string) {
		p.epilog = append(p.epilog, chronLine{Text: text, Class: class})
	}
	truth := pick(a.Epilog)
	all(truth, "syn")
	for _, p := range g.players {
		if p == nil {
			continue
		}
		// Det vandraren har mött, förklarat: raderna med klassen forstar,
		// som sidan lägger på kortet Sanningen (högst fyra) och i krönikan.
		text := truth
		if lines := g.explanations(p); len(lines) > 0 {
			to(p, a.ForklaringRubrik, "forstar")
			for _, l := range lines {
				to(p, l, "forstar")
			}
			text += "\n\n" + a.ForklaringRubrik + " " + strings.Join(lines, " ")
		}
		own := ""
		switch p.Status {
		case statusOut:
			own = pick(a.EpilogUte)
			to(p, own, "info")
		case statusLost:
			own = pick(a.EpilogForlorad)
			to(p, own, "varn")
		case statusDead:
			own = pick(a.EpilogDod)
			to(p, own, "varn")
		}
		if own != "" {
			text += "\n\n" + own
		}
		// Kortet Sanningen står också sist i Din vandring, med alla
		// förklaringarna.
		g.journeyCard(p, gameCard{Slag: "epilog", Bild: "vaknar", Rubrik: g.data.Text("kort_sanningen"), Text: text})
	}
}
