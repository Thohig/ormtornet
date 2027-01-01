package main

// Rundans sammanfattning: efter varje runda får var och en ett kort över
// vad som hände just henom, byggt av skillnaden mellan före och efter.
// Det farliga står först. Texterna står i data/texter.json under "sam_".

import "slices"

// before är det som behövs för att se vad rundan ändrade.
type before struct {
	x, y, hp, treasure, potions int
	stuck, poison, dark, cellar int
	status, action              string
	items                       []string
	draws                       int    // ormkort dragna före rundan
	foe                         string // vandraren som stridsvalet riktades mot
	tower                       bool   // tornet (AI:n) styrde vandraren
	pulled                      bool   // drogs tillbaka in under rundan: bara kortet (pullBack)
}

type summaryLine struct {
	Text string `json:"text"`
	C    string `json:"c,omitempty"` // "varn", "gold" eller tomt
	// Ormkort är id:t på ormkortet vandraren drog, för bilden bredvid raden.
	Ormkort string `json:"ormkort,omitempty"`
	// journey: raden står bara i Din vandring, inte på kortet, eftersom
	// loggen redan har sagt det (att man inte valde något drag, eller
	// vilken varelse man fällde).
	journey bool
	// why är raden i Din vandring när den säger mer än kortet: vad som
	// skadade eller dödade vandraren.
	why string
}

type summaryMsg struct {
	T     string        `json:"t"`
	Round int           `json:"round"`
	Lines []summaryLine `json:"lines"`
	Kort  []gameCard    `json:"kort,omitempty"` // spelkorten, det viktigaste först (spelkort.go)
}

// snapshot sparar allas läge innan rundan avgörs.
func (g *Game) snapshot() map[*Player]before {
	m := map[*Player]before{}
	for _, p := range g.players {
		// En människa som är borta får också sina rundor i Din vandring,
		// de första innan tornet tar över och sedan med märket tornet
		// styrde.
		if p == nil || (p.client == nil && !p.human()) || p.Status != statusIn {
			continue
		}
		g.snapOne(m, p)
	}
	g.snap = m
	return m
}

// snapOne lägger p i rundans ögonblicksbild m. Den som dras tillbaka in mitt
// i rundan läggs till då (pullBack), så att kortet kommer fram.
func (g *Game) snapOne(m map[*Player]before, p *Player) {
	var items []string
	for _, it := range p.items {
		items = append(items, it.ID)
	}
	m[p] = before{
		x: p.X, y: p.Y, hp: p.HP, treasure: p.Treasure, potions: p.Potions,
		stuck: p.Stuck, poison: p.Poison, dark: p.Dark, cellar: p.Cellar,
		status: p.Status, action: p.Action, items: items, draws: len(p.stats.draws),
		foe: g.foeName(p), tower: p.takenOver,
	}
	p.roundHurtKind, p.roundHurtWhat, p.roundKill = "", "", ""
	p.roundCards = nil
	p.preface = ""
	if p.stepsBack {
		p.stepsBack = false
		g.addCard(p, gameCard{Slag: "ai", Bild: "ai", Rubrik: g.data.Text("kort_ai_tillbaka"), Text: g.data.Text("stilla_tillbaka")})
	}
}

// foeName är namnet på vandraren som p:s stridsval riktas mot, eller tomt
// om p slåss mot en varelse eller inte slåss alls.
func (g *Game) foeName(p *Player) string {
	if !isCombatAction(p.Action) || g.monsterAt(p.X, p.Y) != nil || g.pvpStatus(p) != pvpYes {
		return ""
	}
	if foe := g.playerByID(p.target); foe != nil && foe != p && foe.Status == statusIn && foe.X == p.X && foe.Y == p.Y {
		return foe.Name
	}
	return ""
}

// summarize skickar rundans sammanfattning till var och en som var i tornet.
func (g *Game) summarize(snap map[*Player]before, wakesBefore int) {
	for p, b := range snap {
		if p.bot != nil && !p.takenOver && p.client == nil {
			continue // en datorspelare behöver ingen krönika på skärmen
		}
		lines := g.summaryFor(p, b, g.wakes > wakesBefore)
		if b.pulled {
			lines = nil // kortet Tornet drar tillbaka säger allt; hen valde inget drag
		}
		room := p.roundRoom
		p.roundRoom = nil
		// Utan rumsblock säger Din vandring vart vandraren gick, som kortet
		// gör i mörkret, så att rundan inte står tom.
		if _, step := dirCodes[b.action]; room == nil && step && p.Status == statusIn && b.cellar == 0 && p.Dark == 0 && (p.X != b.x || p.Y != b.y) {
			l := g.actionLine(p, b, true, g.roomShort(&g.rooms[p.Y][p.X]), func(key string, vars ...string) summaryLine {
				return summaryLine{Text: g.data.Text(key, vars...)}
			})
			l.journey = true
			lines = append(lines, l)
		}
		cards := g.roundCardsOf(p)
		p.roundCards = nil
		// Det som inte fick något kort i rundan glöms (prefaceCard), också
		// för den som dog i den och inte är med i nästa runda.
		p.preface = ""
		g.addJourney(p, lines, room, b.tower, b.stuck > 0, cards...)
		var card []summaryLine
		for _, l := range lines {
			if !l.journey {
				card = append(card, l)
			}
		}
		if p.client != nil && (len(card) > 0 || len(cards) > 0) {
			g.send(p.client, summaryMsg{T: "runda", Round: g.round, Lines: card, Kort: cards})
		}
	}
}

func (g *Game) summaryFor(p *Player, b before, woke bool) []summaryLine {
	var danger, rest []summaryLine
	t := func(key string, vars ...string) summaryLine {
		return summaryLine{Text: g.data.Text(key, vars...)}
	}
	add := func(l summaryLine, c string) {
		l.C = c
		if c == "varn" {
			danger = append(danger, l)
		} else {
			rest = append(rest, l)
		}
	}
	room := ""
	if g.inBounds(p.X, p.Y) {
		room = g.roomShort(&g.rooms[p.Y][p.X])
	}
	moved := p.X != b.x || p.Y != b.y

	// Vad vandraren gjorde, eller vad som hände med henom.
	switch {
	case p.Status == statusOut:
		add(t("sam_ute", "skatt", itoa(p.Treasure)), "gold")
	case p.Status == statusDead && b.status != statusDead:
		l := t("sam_dod")
		if w := g.hurtBy(p); w != "" {
			l.why = g.data.Text("sam_dod_av", "Vad", w)
		}
		add(l, "varn")
	case p.Cellar > 0 && b.cellar == 0:
		add(t("sam_kallare"), "varn")
	case b.cellar > 0 && p.Cellar == 0:
		add(t("sam_upp", "rum", room), "")
	case b.cellar > 0:
		add(t("sam_i_kallaren"), "")
	default:
		// Vart vandraren gick står i rumsblocket. Kortet säger det bara
		// när steget inte gick som tänkt eller i mörkret, där inget
		// rumsblock kommer. Striden står kvar, eftersom tornet väljer
		// motståndaren, och att man inte valde något.
		_, step := dirCodes[b.action]
		switch {
		case b.action == "":
			l := g.actionLine(p, b, moved, room, t)
			l.journey = !moved
			add(l, "")
		case step && (!moved || p.Dark > 0), isCombatAction(b.action):
			add(g.actionLine(p, b, moved, room, t), "")
		}
	}
	if p.Status == statusIn || p.Status == statusDead {
		if d := p.HP - b.hp; d < 0 && p.Status != statusDead {
			l := t("sam_liv_minus", "antal", itoa(-d), "liv", itoa(max(0, p.HP)))
			if w := g.hurtBy(p); w != "" {
				l.why = g.data.Text("sam_liv_minus_av", "Vad", w, "antal", itoa(-d), "liv", itoa(max(0, p.HP)))
			}
			add(l, "varn")
		} else if d > 0 {
			add(t("sam_liv_plus", "antal", itoa(d), "liv", itoa(p.HP)), "")
		}
	}
	// Ormkortet vandraren drog i kammaren, före guldet.
	for _, id := range p.stats.draws[min(b.draws, len(p.stats.draws)):] {
		if c := g.data.card(id); c != nil {
			l := t("sam_ormkort", "kort", c.Namn)
			l.Ormkort = c.ID
			class := ""
			if c.Vaknar {
				class = "varn"
			} else {
				l.journey = true // spelkortet visar det; Din vandring har raden
			}
			add(l, class)
		}
	}
	if p.roundKill != "" {
		l := t("sam_falde", "varelse", p.roundKill)
		l.journey = true
		add(l, "")
	}
	if p.Status != statusOut {
		if d := p.Treasure - b.treasure; d > 0 {
			add(t("sam_guld_plus", "antal", itoa(d), "skatt", itoa(p.Treasure)), "gold")
		} else if d < 0 && p.Status != statusDead {
			// Den döda tappar guldet i rummet; kortet om döden säger det.
			add(t("sam_guld_minus", "antal", itoa(-d), "skatt", itoa(p.Treasure)), "varn")
		}
	}
	if p.Potions > b.potions {
		if n := p.Potions - b.potions; n > 1 {
			add(t("sam_dryck_flera", "antal", itoa(n)), "")
		} else {
			add(t("sam_dryck", "antal", itoa(n)), "")
		}
	}
	for _, it := range p.items {
		if !slices.Contains(b.items, it.ID) {
			ty := g.data.itemType(it.ID)
			switch {
			case ty == nil || g.leftOf(b.items, it.ID):
				// Det som blev kvar av ett föremål är inget nytt fynd.
			case len(ty.Av) > 0:
				add(t("sam_fogade", "foremal", ty.Kort), "gold")
			default:
				add(t("sam_foremal", "foremal", ty.Kort), "gold")
			}
		}
	}
	if p.Status == statusIn {
		if p.Stuck > 0 && b.stuck == 0 {
			if p.Stuck == 1 {
				add(t("sam_fast_en"), "varn")
			} else {
				add(t("sam_fast", "antal", itoa(p.Stuck)), "varn")
			}
		}
		if p.Poison > 0 && b.poison == 0 {
			add(t("sam_gift"), "varn")
		}
		if p.Dark > 0 && b.dark == 0 {
			add(t("sam_morker"), "varn")
		}
	}
	if woke {
		add(t("sam_ormen"), "varn")
	}
	return append(danger, rest...)
}

// actionLine säger vad vandraren valde och hur det gick.
func (g *Game) actionLine(p *Player, b before, moved bool, room string, t func(string, ...string) summaryLine) summaryLine {
	a := b.action
	if d, ok := dirCodes[a]; ok {
		dir := g.data.Riktningar[d] // texterna böjer själva, till exempel "{riktning}ut"
		switch {
		case moved && p.Dark > 0:
			return t("sam_gick_morker", "riktning", dir)
		case moved:
			return t("sam_gick", "riktning", dir, "rum", room)
		default:
			return t("sam_stod_kvar", "riktning", dir)
		}
	}
	if moved {
		return t("sam_hamnade", "rum", room)
	}
	switch a {
	case "":
		return t("sam_inget")
	case actAttack:
		if b.foe != "" {
			return t("sam_"+a+"_vandrare", "namn", b.foe)
		}
		return t("sam_" + a)
	case actWait, actTake, actDrink:
		return t("sam_" + a)
	}
	return t("sam_vanta")
}

// hurtBy säger vad som skadade vandraren under rundan, med stor bokstav,
// eller tomt om det inte är känt.
func (g *Game) hurtBy(p *Player) string {
	switch p.roundHurtKind {
	case "falla", "varelse", "vandrare", "foremal":
		return upperFirst(p.roundHurtWhat)
	case "gift", "ormen":
		return g.data.Text("sam_orsak_" + p.roundHurtKind)
	}
	return ""
}

// addJourney lägger rundan till Din vandring. Rader med en orsak (why)
// får den texten. En runda där inget hände, eller där vandraren bara stod
// kvar, slås ihop med en sådan runda just före: "Runda 10–12".
// Rundans spelkort står som minikort, med sin text för den som klickar.
// stuck: vandraren satt fast när rundan började, så att en tyst runda säger
// "Du satt fast" och inte att vandraren stod kvar.
func (g *Game) addJourney(p *Player, lines []summaryLine, room *roomMsg, tower, stuck bool, cards ...gameCard) {
	// Ett kort som kom medan rundan avgjordes, som uppvaknandet, har redan
	// lagt rundan i Din vandring (journeyCard). Den slås ihop med den här.
	var early []gameCard
	if n := len(p.journal); n > 0 && p.journal[n-1].Round == g.round && !p.journal[n-1].quiet {
		early = p.journal[n-1].Cards
		p.journal = p.journal[:n-1]
	}
	cards = append(slices.Clone(cards), early...)
	quiet := room == nil && len(cards) == 0
	for _, l := range lines {
		if !l.journey || l.why != "" || l.Text != g.data.Text("sam_inget") {
			quiet = false
		}
	}
	if quiet {
		n := len(p.journal)
		if n > 0 {
			last := &p.journal[n-1]
			end := max(last.Round, last.To)
			if last.quiet && last.Tower == tower && last.stuck == stuck && end == g.round-1 {
				last.To = g.round
				return
			}
		}
		key := "sam_tyst"
		if stuck {
			key = "sam_tyst_fast"
		}
		p.journal = append(p.journal, journeyRound{Round: g.round, Tower: tower, quiet: true, stuck: stuck,
			Lines: []summaryLine{{Text: g.data.Text(key)}}})
		return
	}
	// Lines är aldrig nil, så att spelarsidan alltid får en lista.
	jr := journeyRound{Round: g.round, Tower: tower, Lines: []summaryLine{}}
	for _, l := range lines {
		if l.why != "" {
			l.Text = l.why
		}
		jr.Lines = append(jr.Lines, l)
	}
	if room != nil {
		jr.Room, jr.Here, jr.Heard = room.Text, room.Har, room.Hor
	}
	jr.Cards = append(jr.Cards, cards...)
	p.journal = append(p.journal, jr)
}
