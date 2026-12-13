package main

// Avslöjandet. Tornet visar gradvis vad det är, i fyra nivåer som följer
// solen. Alla texter ligger i data/avslojande.json och i rumsbeskrivningarna
// i data/texter.json. Spelarna får olika ledtrådar. Tornets hemlighet med
// ormens namn togs bort 2026-12-13 (docs/utan-hemligheten.md); det som är
// kvar är tornet som vaknar.

import "strconv"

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
		}
		g.onLevelUp()
		return
	}
	n := g.data.Avslojande.LedtradVarNRunda
	if g.level == 1 && g.round == n {
		g.dealEchoes()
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
	g.dealClues(g.data.Avslojande.Nivabyte, "nivabyte", "syn")
	g.dealEchoes()
	g.dealClues(g.data.Avslojande.Ledtradar, "ledtrad", "info")
	if g.level == 2 {
		g.breathForAll()
	}
	for _, p := range g.players {
		if p != nil && p.Status == statusIn && g.is(p, "pilgrim") {
			p.Potions++
			g.logTo(p, g.data.Text("klass_pilgrim_dryck"), "syn")
		}
	}
	if g.level == 4 {
		for _, p := range g.players {
			if p != nil && p.Status != statusOut {
				g.explainAll(p)
			}
		}
	}
}

// dealClues ger varje spelare i tornet en text för nivån. Alla drar ur
// samma texter, var och en ur sin egen lek, så att ingen behöver de andra
// för att förstå. När ens lek är slut blandas den om.
func (g *Game) dealClues(pool map[string][]string, kind, class string) {
	g.dealCluesTo(pool, kind, class, func(*Player) bool { return true })
}

// dealCluesTo delar ut ledtrådar bara till dem som want godkänner.
func (g *Game) dealCluesTo(pool map[string][]string, kind, class string, want func(*Player) bool) {
	list := pool[strconv.Itoa(g.level)]
	if len(list) == 0 {
		return
	}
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
		g.logTo(p, list[i], class)
	}
}

// dealEchoes ger varje människa i tornet nivåns eko, en röst från någon som
// var här förut. Det kommer en gång för varje nivå: nivå 1 med den första
// ledtråden och de andra när nivån byts. Ekona tog över brevens texter
// 2026-12-13.
func (g *Game) dealEchoes() {
	a := &g.data.Avslojande
	if len(a.Ekon[strconv.Itoa(g.level)]) == 0 {
		return
	}
	for _, p := range g.players {
		if p != nil && p.Status == statusIn && p.bot == nil {
			g.logTo(p, a.EkoIntro, "syn")
		}
	}
	g.dealClues(a.Ekon, "eko", "rost")
}

// explainNow ger den nya förklaringen direkt när något händer på nivå 4.
func (g *Game) explainNow(p *Player, id string) {
	if g.level < 4 {
		return
	}
	if text := g.data.Avslojande.Forklaringar[id]; text != "" {
		g.logTo(p, text, "syn")
	}
}

// explainAll förklarar allt spelaren har varit med om, när nivå 4 nås.
func (g *Game) explainAll(p *Player) {
	var lines []string
	for id, seen := range p.Seen {
		if text := g.data.Avslojande.Forklaringar[id]; seen && text != "" {
			lines = append(lines, text)
		}
	}
	if len(lines) == 0 {
		return
	}
	g.rng.Shuffle(len(lines), func(i, j int) { lines[i], lines[j] = lines[j], lines[i] })
	g.logTo(p, g.data.Avslojande.ForklaringRubrik, "dim")
	for _, l := range lines {
		g.logTo(p, l, "syn")
	}
}

// epilogue säger hemligheten rakt ut när spelet är slut.
func (g *Game) epilogue() {
	g.level = 4
	a := &g.data.Avslojande
	// Epilogen står på krönikans skärm (epilog i tillståndet), inte i
	// loggen (docs/kortare-logg.md).
	all := func(text, class string) {
		g.epilog = append(g.epilog, chronLine{Text: text, Class: class})
	}
	to := func(p *Player, text, class string) {
		p.epilog = append(p.epilog, chronLine{Text: text, Class: class})
	}
	all(pick(a.Epilog), "syn")
	for _, p := range g.players {
		if p == nil {
			continue
		}
		switch p.Status {
		case statusOut:
			to(p, pick(a.EpilogUte), "info")
		case statusLost:
			to(p, pick(a.EpilogForlorad), "varn")
		case statusDead:
			to(p, pick(a.EpilogDod), "varn")
		}
	}
}
