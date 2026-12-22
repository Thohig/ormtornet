package main

// Krönikan: vad som hände under vandringen, berättat för alla när den är
// slut. Under vandringen skrivs händelserna ner här. Texterna står i
// data/texter.json under kronika_*.

import (
	"strconv"
	"strings"
)

// chronEvent är en händelse i krönikan, redan skriven som text. key är
// textens nyckel, who vandraren den handlar om och bild ett motiv som
// händelsen själv bär (en varelse eller ett föremål), för berättelsen om
// vandringen (berattelse.go).
type chronEvent struct {
	round int
	text  string
	key   string
	who   string
	bild  string
	vars  []string // textens variabler, så att berättelsen kan skriva om händelsen (berattelse.go)
	// inside är de som var inne i tornet när en händelse utan vandrare
	// hände (en port som sluter sig, tornets händelser), så att den kan stå
	// i deras böcker (berattelse.go).
	inside []string
}

// chronStats räknar det som bara blir en siffra per vandrare i krönikan.
type chronStats struct {
	takes    int      // nävar ur kammaren
	takeGold int      // guld ur kammaren
	traps    int      // fällor som slog till
	kills    int      // varelser som vandraren har fällt
	flipped  int      // kort som vandraren har vänt i rummens lek (leken.go)
	items    int      // föremål som vandraren har hittat
	hits     int      // slag som träffade en annan vandrare
	stolen   int      // guld som vandraren har tagit från andra vandrare
	draws    []string // ormkorten vandraren har dragit, i tur och ordning
}

// cardTag är ett ormkort i krönikan: id:t för bilden och namnet.
type cardTag struct {
	ID   string `json:"id"`
	Namn string `json:"namn"`
}

// cardTags gör vandrarens dragna kort till krönikans kort.
func (g *Game) cardTags(p *Player) []cardTag {
	var out []cardTag
	for _, id := range p.stats.draws {
		if c := g.data.card(id); c != nil {
			out = append(out, cardTag{ID: c.ID, Namn: c.Namn})
		}
	}
	return out
}

// chronicle skriver ner en händelse från den här rundan. Bland vars kan
// "namn" säga vem den handlar om och "bild" dess motiv på spelkortet.
func (g *Game) chronicle(key string, vars ...string) {
	e := chronEvent{round: g.round, text: g.data.Text(key, vars...), key: key, vars: vars}
	for i := 0; i+1 < len(vars); i += 2 {
		switch vars[i] {
		case "namn":
			e.who = vars[i+1]
		case "bild":
			e.bild = vars[i+1]
		}
	}
	if e.who == "" {
		for _, p := range g.inside() {
			e.inside = append(e.inside, p.Name)
		}
	}
	g.chron = append(g.chron, e)
}

// hurt säger vad som skadar vandraren, så att krönikan vet vad som dödade
// den om skadan blir den sista. kind är falla, varelse, vandrare, ormen,
// gift eller tornet.
func (p *Player) hurt(kind, what string) {
	p.hurtKind, p.hurtWhat = kind, what
	p.roundHurtKind, p.roundHurtWhat = kind, what
}

// chronicleDeath skriver ner hur vandraren dog.
func (g *Game) chronicleDeath(p *Player) {
	key := "kronika_dod"
	if p.hurtKind != "" {
		key += "_" + p.hurtKind
	}
	if len(g.data.Texter[key]) == 0 {
		key = "kronika_dod"
	}
	g.chronicle(key, "namn", p.Name, "vad", p.hurtWhat)
	if p.Treasure > 0 {
		// Guldet den döda bar ligger kvar; det hör till samma händelse.
		e := &g.chron[len(g.chron)-1]
		e.text += " " + g.data.Text("kronika_dod_guld", "guld", strconv.Itoa(p.Treasure))
		e.vars = append(e.vars, "burit", strconv.Itoa(p.Treasure))
	}
	p.death = g.data.Text("kronika_rad", "runda", strconv.Itoa(g.round), "text", g.chron[len(g.chron)-1].text)
}

// resetChronicle börjar en ny krönika inför en vandring.
func (g *Game) resetChronicle() {
	g.chron = nil
	g.epilog = nil
	g.storyPeople, g.books = nil, nil
	g.replayWho, g.replayFrames, g.replayDone = nil, nil, nil
	g.replayID = ""
	for _, p := range g.players {
		if p != nil {
			p.stats = chronStats{}
			p.hurt("", "")
			p.journal, p.death, p.epilog, p.lastCard = nil, "", nil, nil
			p.goldTakenBy, p.deaths, p.goldLog = nil, nil, nil
		}
	}
}

// chronLine är en rad i krönikan, med sin klass i loggen.
type chronLine struct {
	Text  string    `json:"text"`
	Class string    `json:"c,omitempty"`
	Kort  []cardTag `json:"kort,omitempty"` // ormkorten vandraren drog, på raden med siffror
}

// chronicleLines är krönikan som text: rubriken, händelserna i tur och ordning och
// sedan en rad för varje vandrare. Slutskärmen visar den inte sedan
// 2026-11-24; där står berättelsen och guldböckerna (guldbok.go).
func (g *Game) chronicleLines() []chronLine {
	lines := []chronLine{{Text: g.data.Text("kronika_rubrik"), Class: "rubrik"}}
	for _, e := range g.chron {
		lines = append(lines, chronLine{Text: g.data.Text("kronika_rad", "runda", strconv.Itoa(e.round), "text", e.text)})
	}
	for _, p := range g.players {
		if p != nil && p.Status != statusNew {
			lines = append(lines, chronLine{Text: g.statsLine(p), Class: "dim", Kort: g.cardTags(p)})
		}
	}
	return lines
}

// statsLine är vandrarens rad med siffror i krönikan. Bara det som inte är
// noll står med, så att raden blir kort.
func (g *Game) statsLine(p *Player) string {
	s := p.stats
	var parts []string
	part := func(n int, key string, vars ...string) {
		if n > 0 {
			parts = append(parts, g.data.Text(key, append([]string{"antal", strconv.Itoa(n)}, vars...)...))
		}
	}
	if s.takes == 1 {
		part(s.takes, "kronika_del_kammaren_en", "guld", strconv.Itoa(s.takeGold))
	} else {
		part(s.takes, "kronika_del_kammaren", "guld", strconv.Itoa(s.takeGold))
	}
	part(s.kills, "kronika_del_varelser")
	part(s.traps, "kronika_del_fallor")
	part(s.flipped, "kronika_del_kort")
	part(s.hits, "kronika_del_traffar")
	part(s.stolen, "kronika_del_stulet")
	if len(parts) == 0 {
		return g.data.Text("kronika_vandrare_inget", "namn", p.Name)
	}
	return g.data.Text("kronika_vandrare", "namn", p.Name, "delar", strings.Join(parts, " · "))
}

// journeyRound är det som hände vandraren under en runda: rundans kort.
type journeyRound struct {
	Round int           `json:"runda"`
	Lines []summaryLine `json:"rader"`
	Cards []gameCard    `json:"kort,omitempty"`   // rundans spelkort, utan texten, som minikort
	Room  string        `json:"rum,omitempty"`    // rummets beskrivning, när ett nytt rum kom den rundan
	Here  string        `json:"har,omitempty"`    // vad som fanns där
	Heard string        `json:"hor,omitempty"`    // vad vandraren hörde
	To    int           `json:"till,omitempty"`   // sista rundan, när tysta rundor har slagits ihop
	Tower bool          `json:"tornet,omitempty"` // tornet (AI:n) styrde vandraren
	quiet bool          // inget hände, eller vandraren stod bara kvar
	stuck bool          // en tyst runda då vandraren satt fast
}

// journeyView är vandrarens egen vandring, som den som har dött ser på en
// egen skärm: rundans kort runda för runda, hur hen dog och siffrorna. Den
// berättar inget om de andra utom hur många som är kvar, så att den döda
// inte kan avslöja något för de levande. När vandringen är slut får alla
// sin vandring, bredvid hela krönikan.
// journeyMsg är Din vandring för lådan under vandringen, som sidan ber om
// när lådan öppnas (docs/fler-spelkort.md): loggen visar bara rundan som
// pågår, och lådan rundans kort runda för runda.
type journeyMsg struct {
	T        string       `json:"t"`
	Vandring *journeyView `json:"vandring"`
}

// SendJourney skickar Din vandring till den som ber om den.
func (g *Game) SendJourney(c *Client) {
	if c == nil || c.player == nil || g.phase == phaseLobby {
		return
	}
	g.send(c, journeyMsg{T: "vandring", Vandring: g.journeyOf(c.player)})
}

type journeyView struct {
	Rounds []journeyRound `json:"rundor"`
	Death  string         `json:"dod,omitempty"`
	Stats  string         `json:"siffror"`
	Cards  []cardTag      `json:"kort,omitempty"`     // ormkorten vandraren har dragit
	Last   *gameCard      `json:"slutkort,omitempty"` // vandringens sista kort: ute, död eller kvar
	In     int            `json:"inne"`               // vandrare kvar i tornet, bara i slutet
	Out    int            `json:"ute"`                // vandrare som har gått ut, bara i slutet
}

func (g *Game) journeyOf(me *Player) *journeyView {
	if me == nil {
		return nil
	}
	v := &journeyView{Rounds: me.journal, Death: me.death, Stats: g.statsLine(me), Cards: g.cardTags(me), Last: me.lastCard}
	if v.Rounds == nil {
		v.Rounds = []journeyRound{}
	}
	// Under vandringen vet man inte vilka av de andra som lever eller har
	// gått ut (docs/bara-det-egna.md): talen står bara i slutet.
	if g.phase != phaseEnd {
		return v
	}
	for _, p := range g.players {
		if p == nil {
			continue
		}
		switch p.Status {
		case statusIn:
			v.In++
		case statusOut:
			v.Out++
		}
	}
	return v
}
