package main

// Spelkorten: allt som händer en vandrare under en runda blir ett kort ur
// samma lek som ormkorten (docs/spelkort.md). Händelserna lägger sina kort
// här medan rundan avgörs, och rundans sammanfattning skickar dem med
// rundans rader. Klienten vänder upp det första och visar resten som
// minikort. Bilderna ritas av klienten (web/kort.js) efter motivet i bild.

import (
	"slices"
	"strings"
)

// CardData styr spelkorten (spelkort i data/texter.json).
type CardData struct {
	// Ordning är korten efter hur viktiga de är; det första vänds upp.
	Ordning []string `json:"ordning"`
	// Berattelse styr berättelsens höjdpunkter i slutet (berattelse.go).
	Berattelse StoryData `json:"berattelse"`
}

// gameCard är ett spelkort. Slag är sorten, för ordningen (falla, varelse,
// foremal …), Bild motivet och Rubrik det som står överst. Fällor och
// varelser har sin korta beskrivning som rubrik, aldrig namnet.
type gameCard struct {
	Slag   string `json:"slag"`
	Bild   string `json:"bild"`
	Rubrik string `json:"rubrik"`
	Text   string `json:"text,omitempty"`
	// Svag: kortet visar något som inte hände, till exempel en fälla man
	// klev förbi. Bilden tonas ned.
	Svag bool `json:"svag,omitempty"`
	// Forbannad: ett föremål som visar sin baksida. Kortet vänds en gång
	// till och blir mörkt.
	Forbannad bool `json:"forbannad,omitempty"`
	// Mot: väderstrecket det man hör kommer ifrån (n, no, o, so, s, sv, v,
	// nv), som en pil i kortets hörn (docs/ljuden-som-kort.md).
	Mot string `json:"mot,omitempty"`
	// Fallen: en varelse som vandraren fällde. Bilden är överkorsad.
	Fallen bool `json:"fallen,omitempty"`
	// Stor: kortet vänds upp stort mitt på kartan, som uppvaknandet.
	Stor bool `json:"stor,omitempty"`
}

// addCard lägger ett kort till vandrarens runda.
func (g *Game) addCard(p *Player, c gameCard) {
	if p == nil || p.client == nil {
		return // ingen skärm att visa kortet på
	}
	c.Rubrik = upperFirst(c.Rubrik)
	c.Text = p.withPreface(c.Text)
	p.roundCards = append(p.roundCards, c)
}

// prefaceCard lägger text som ska stå först på vandrarens nästa kort, för
// det som händer just före kortet: slaget som fäller varelsen, sökets
// fälla, näven som väcker ormen (docs/utan-loggen.md). Det som inte har
// fått något kort när rundan är slut glöms.
func (g *Game) prefaceCard(p *Player, text string) {
	if p != nil && text != "" {
		p.preface = strings.TrimSpace(p.preface + " " + text)
	}
}

// withPreface sätter det som väntar (prefaceCard) före text.
func (p *Player) withPreface(text string) string {
	if p.preface == "" {
		return text
	}
	text = strings.TrimSpace(p.preface + " " + text)
	p.preface = ""
	return text
}

// cardMsg är ett spelkort som kommer mellan rundorna, till exempel ett
// varsel eller viskningen. Klienten visar det som ett eget spelkort, efter
// det som står uppe.
type cardMsg struct {
	T     string   `json:"t"`
	Round int      `json:"round"`
	Kort  gameCard `json:"kort"`
}

// sendCard visar ett spelkort genast, utanför rundans sammanfattning.
func (g *Game) sendCard(p *Player, c gameCard) {
	if p == nil || p.client == nil {
		return
	}
	c.Rubrik = upperFirst(c.Rubrik)
	g.send(p.client, cardMsg{T: "kort", Round: g.round, Kort: c})
}

// cardLine skickar kortraden till loggen: ett minikort och kortets rubrik,
// i stället för texten som står på kortet. Ett klick på raden visar kortet
// stort. Så står texten bara på ett ställe, och lådan med hela loggen och
// telefonen, som inte hinner visa alla kort, tappar ändå inget
// (docs/kort-och-loggen.md).
func (g *Game) cardLine(p *Player, c gameCard) {
	if p == nil || p.client == nil {
		return
	}
	c.Rubrik = upperFirst(c.Rubrik)
	g.send(p.client, logMsg{T: "log", Text: c.Rubrik, C: "kortlinje", Kort: &c})
}

// cardLog lägger kortet bland rundans kort och kortraden i loggen, i
// stället för att skriva texten i loggen också (docs/kort-och-loggen.md).
//
// Efter rundans sammanfattning, som när nivån byts och alla hör
// andetagen, kommer kortet genast och står i Din vandring i rundan som
// just avgjordes (resolving).
func (g *Game) cardLog(p *Player, c gameCard) {
	if !g.resolving {
		g.nowCard(p, c)
		return
	}
	g.addCard(p, c)
	g.cardLine(p, c)
}

// soundCard är ett kort för något vandraren hör (docs/ljuden-som-kort.md):
// den som är inne får det bland rundans kort och kortraden i loggen, och
// den som är ute eller död, som också hör tornet, får texten som en rad.
// mot är väderstrecket, eller "" när det inte finns något.
func (g *Game) soundCard(p *Player, slag, rubrik, text, class, mot string) {
	if p.Status != statusIn {
		g.logTo(p, text, class)
		return
	}
	g.cardLog(p, gameCard{Slag: slag, Bild: slag, Rubrik: g.data.Text(rubrik), Text: text, Mot: mot})
}

// lineCard är ett kort för något som förut bara var en rad i loggen
// (docs/fler-spelkort.md). Bild är Slag när den saknas, och rubriken är en
// nyckel i texterna. Den som inte är kvar i tornet får texten som en rad.
func (g *Game) lineCard(p *Player, slag, bild, rubrik, text, class string, svag bool) {
	if p == nil {
		return
	}
	if p.Status != statusIn {
		g.logTo(p, text, class)
		return
	}
	if bild == "" {
		bild = slag
	}
	g.cardLog(p, gameCard{Slag: slag, Bild: bild, Rubrik: rubrik, Text: text, Svag: svag})
}

// nowCard visar ett kort genast, utanför rundan, till exempel när tornet
// tar över en vandrare: stort som spelkortet, i Din vandring och som
// kortrad i loggen.
func (g *Game) nowCard(p *Player, c gameCard) {
	if c.Bild == "" {
		c.Bild = c.Slag
	}
	c.Text = p.withPreface(c.Text)
	g.sendCard(p, c)
	g.journeyCard(p, c)
	g.cardLine(p, c)
}

// searchCard är ett svagt kort för ett sök som inte gav något.
func (g *Game) searchCard(p *Player, text string) {
	g.lineCard(p, "sok", "fackla", g.data.Text("kort_sok"), text, "dim", true)
}

// classCard är ett kort med klassens bild och namn.
func (g *Game) classCard(p *Player, text string) {
	if cl := g.classOf(p); cl != nil {
		g.lineCard(p, "klass", cl.ID, cl.Namn, text, "info", false)
		return
	}
	g.logTo(p, text, "info")
}

// dirMot är väderstrecket för en riktning, för Mot.
func dirMot(d Dir) string {
	return [...]string{"n", "o", "s", "v"}[d]
}

// hornMot är väderstrecket från (fx, fy) mot (tx, ty), för Mot, i samma
// ordning som hornToward.
func hornMot(fx, fy, tx, ty int) string {
	return map[[2]int]string{{-1, -1}: "nv", {1, -1}: "no", {-1, 1}: "sv", {1, 1}: "so", {0, -1}: "n", {0, 1}: "s", {-1, 0}: "v", {1, 0}: "o"}[[2]int{sign(tx - fx), sign(ty - fy)}]
}

// journeyCard lägger ett kort som kom mellan rundorna (sendCard) i Din
// vandring, i den runda som just har avgjorts.
func (g *Game) journeyCard(p *Player, c gameCard) {
	if p == nil || p.client == nil {
		return
	}
	c.Rubrik = upperFirst(c.Rubrik)
	if n := len(p.journal); n > 0 {
		last := &p.journal[n-1]
		switch {
		case last.Round == g.round:
			// Rundan har nu något att visa och slås inte ihop med fler.
			last.quiet = false
			last.Cards = append(last.Cards, c)
			return
		case last.quiet && last.To == g.round:
			// Rundan bryts ut ur de tysta rundorna före den.
			last.To--
			if last.To == last.Round {
				last.To = 0
			}
		}
	}
	p.journal = append(p.journal, journeyRound{Round: g.round, Tower: p.takenOver, Lines: []summaryLine{}, Cards: []gameCard{c}})
}

// bigMsg är ett stort kort mitt på kartan för alla som är kvar inne, som
// uppvaknandet: en port som stängs eller solen som går ner.
type bigMsg struct {
	T    string   `json:"t"`
	Kort gameCard `json:"kort"`
}

// bigCardInside visar kortet stort för alla som är kvar i tornet.
func (g *Game) bigCardInside(c gameCard) {
	c.Rubrik = upperFirst(c.Rubrik)
	c.Stor = true
	for _, p := range g.players {
		if p != nil && p.Status == statusIn {
			g.send(p.client, bigMsg{T: "storkort", Kort: c})
			// Kortet står i Din vandring, och kortraden i loggen
			// (docs/kort-och-loggen.md).
			g.journeyCard(p, c)
			g.cardLine(p, c)
		}
	}
}

// bigCardAll visar kortet stort för alla, också de som är ute eller döda;
// i Din vandring står det bara för dem som är kvar inne (bigCardInside).
func (g *Game) bigCardAll(c gameCard) {
	g.bigCardInside(c)
	c.Rubrik = upperFirst(c.Rubrik)
	c.Stor = true
	for _, p := range g.players {
		if p != nil && p.Status != statusIn {
			g.send(p.client, bigMsg{T: "storkort", Kort: c})
		}
	}
}

// endCard är vandringens sista kort: ute, död eller kvar när solen gick
// ner. Det står överst i Din vandring, och den som kommer ut ser det stort
// på kartan.
func (g *Game) endCard(p *Player, c gameCard) {
	c.Rubrik = upperFirst(c.Rubrik)
	p.lastCard = &c
	if p.Status == statusOut || p.Status == statusDead || (p.Status == statusLost && g.phase == phasePlay) {
		g.cardLog(p, c)
		return
	}
	// Den som är kvar när vandringen tar slut får kortet bara i Din
	// vandring, så texten står i loggen. Blir hen kvar medan någon annan
	// vandrar vidare med timglaset kommer kortet som för den som dör.
	g.logTo(p, c.Text, "varn")
}

// roundCardsOf ger rundans kort i ordningen ur data, det viktigaste först.
// Kort av en sort som ordningen inte känner kommer sist.
func (g *Game) roundCardsOf(p *Player) []gameCard {
	cards := slices.Clone(p.roundCards)
	rank := func(slag string) int {
		if i := slices.Index(g.data.Spelkort.Ordning, slag); i >= 0 {
			return i
		}
		return len(g.data.Spelkort.Ordning)
	}
	slices.SortStableFunc(cards, func(a, b gameCard) int { return rank(a.Slag) - rank(b.Slag) })
	return cards
}

// cardImages är motiven web/kort.js kan rita (BILDER i kort.js). Ett
// motiv i data/ som inte finns här ritas som facklan; kontrollen av
// datafilerna säger till (validate.go).
var cardImages = []string{
	"fackla", "sover", "ror_sig", "vaknar",
	"fallgaller", "rasande_golv", "roterande", "pilar", "dimma", "ormgrop", "skinn", "klocka", "morker", "eko",
	"krypare", "yngel", "fjallvakt", "gallgast", "benvaktare", "vandrare",
	"rep", "amulett", "veke", "skold", "vaska", "kompass", "rokpulver", "spegel", "kastkniv", "benlur",
	"flojt", "timglas", "svart_parla", "mynt_hal", "rostkrona", "dryck", "guld",
	"svard", "brynja", "tarst_svard", "pendel", "ljusspegel", "fjallmantel", "pipa", "krona_parla",
	"ormens_oga", "agg", "kniv_minns", "glodmask",
	"andas", "spricka", "gluggar", "ormskinn", "ras", "doden", "klockslag",
	"klocka_stilla", "klirrar", "packning", "yngel_vagg",
	"drom", "tillbaka", "blick", "skottpeng", "skata", "vagg_faller", "kista", "vrider",
	"kalla", "fallor_somnar", "fallor_visar", "varm_vag", "gang", "undan",
	"kallare", "varsel",
	"andetag", "nave", "skrik", "ljud", "ai",
	"ut", "dod", "sol", "port",
	"legoknekt", "tjuv", "ortkvinna", "kartritare", "ormtjusare", "pilgrim",
}

// cardImage är motivet för innehåll i data/: fältet bild, annars id:t.
func cardImage(bild, id string) string {
	if strings.TrimSpace(bild) != "" {
		return bild
	}
	return id
}
