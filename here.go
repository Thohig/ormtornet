package main

import (
	"slices"
	"strconv"
	"strings"
)

// Rummet i krönikan: när en vandrare kommer in i ett rum får hen ett
// rumsblock med rummets namn, beskrivningen när rummet är nytt och en mening
// om vad som finns där just nu. Står vandraren kvar kommer ett nytt block
// bara när det som finns i rummet har ändrats. Blocken skickas i slutet av
// rundan, så att en fälla som flyttar vandraren hinner göra det först, och
// spelarsidan ställer dem överst i rundan.

// roomMsg är ett rumsblock till spelarsidan. Rummet har inget namn: det är
// beskrivningen och det man ser och hör.
type roomMsg struct {
	T    string `json:"t"`
	Text string `json:"text,omitempty"` // beskrivningen, bara när rummet är nytt
	Har  string `json:"har,omitempty"`  // det som finns i rummet
	Kvar bool   `json:"kvar,omitempty"` // vandraren står kvar och något har ändrats
	Hor  string `json:"hor,omitempty"`  // det vandraren hörde under rundan
	// Nu är allt man ser i rummet just nu, när man står kvar (Kvar) och Har
	// bara säger det som har ändrats. Rumskortet visar det
	// (docs/utan-loggen.md).
	Nu string `json:"nu,omitempty"`
	// Mork: vandraren ser inget, i mörkret. Rumskortet säger det.
	Mork bool `json:"mork,omitempty"`
}

// told är vad en vandrare senast fick veta om sitt rum.
type told struct {
	ok    bool
	x, y  int
	parts map[string]herePart // det som syntes, på nyckel
	desc  bool                // beskrivningen står på kortet
	stale bool                // hen har inte sett rummet sedan dess (mörkret, källarvalven)
}

// herePart är en sak man ser i rummet: en varelse, en vandrare eller
// något annat. gone är vad som sägs när den har försvunnit, för varelser
// och vandrare.
type herePart struct {
	key, kind, name, text, gone string
}

// firstLook ger rummets beskrivning första gången p ser det, också när
// andra har varit där före, och sedan inget.
func (g *Game) firstLook(p *Player) string {
	if p.described[p.Y][p.X] {
		return ""
	}
	p.described[p.Y][p.X] = true
	return g.describe(p, &g.rooms[p.Y][p.X], p.X, p.Y)
}

// tellRooms skickar rumsblocken i slutet av en runda.
func (g *Game) tellRooms() {
	for _, p := range g.players {
		if p != nil {
			g.tellRoom(p)
		}
	}
}

// tellRoom skickar ett rumsblock till vandraren om hen har kommit till ett
// annat rum eller om det som syns i rummet har ändrats. Står hen kvar säger
// blocket bara det som har ändrats: det som har kommit och det som har
// gått. I mörkret och i källarvalven ser vandraren inget, och då väntar
// blocket; slocknar ljuset i rummet hen just gick in i säger kortet det.
func (g *Game) tellRoom(p *Player) {
	// Rundans spår står på kortet Spåren, efter rumsblocket
	// (docs/ljuden-som-kort.md).
	heard := p.heard
	p.heard = nil
	if !g.atGate {
		defer g.heardCard(p, heard)
	}
	if p.Status != statusIn || p.Cellar > 0 || !g.inBounds(p.X, p.Y) {
		p.told.stale = p.told.ok
		return
	}
	if p.Dark > 0 {
		if p.told.ok && (p.told.x != p.X || p.told.y != p.Y) {
			g.darkRoom(p) // annars stod förra rummet kvar på kortet
		}
		p.told.stale = p.told.ok
		return
	}
	if p.told.stale {
		// Hen har inte sett rummet på en stund (mörkret, källarvalven): det
		// hen såg då är inte en ändring nu. Blocket börjar om, så att ingen
		// "har gått" som gick för flera rundor sedan.
		p.told = told{}
	}
	all := g.hereParts(p)
	now := map[string]herePart{}
	var cur []herePart
	for _, part := range all {
		now[part.key] = part
		// Spåret efter en fälla som nyss slog till mot vandraren står inte
		// i blocket: loggen har redan sagt vad som hände, och blocket står
		// överst i rundan, före den raden.
		if p.trapNow == "" || part.key != "falla:"+p.trapNow {
			cur = append(cur, part)
		}
	}
	p.trapNow = ""
	moved := !p.told.ok || p.told.x != p.X || p.told.y != p.Y
	msg := roomMsg{T: "rum", Kvar: !moved}
	described := !moved && p.told.desc
	vanished := false // något man såg finns inte längre
	if g.atGate {
		// Portarna man hör de andra gå in genom hör till inträdet.
		msg.Hor = strings.Join(heard, " ")
	}
	if moved {
		msg.Text = g.firstLook(p)
		described = msg.Text != ""
		msg.Har = g.sayHere(cur)
		if msg.Text == "" && onlyWarmth(cur) {
			// Ett känt, tomt rum: en kort rad om var vandraren står, och
			// värmen efter.
			msg.Har = g.sayKnown(p, msg.Har)
		}
	} else {
		var added []herePart
		for _, part := range cur {
			if _, ok := p.told.parts[part.key]; !ok {
				added = append(added, part)
			}
		}
		var gone []string
		warmNow := slices.ContainsFunc(cur, func(h herePart) bool { return strings.HasPrefix(h.key, "varme:") })
		for key, part := range p.told.parts {
			if _, ok := now[key]; ok {
				continue
			}
			vanished = true
			if part.gone == "" {
				continue
			}
			if strings.HasPrefix(key, "varme:") && warmNow {
				continue // värmen har ändrats, inte försvunnit
			}
			if part.kind == "varelse" {
				// En fälld varelse är inte borta: den som fällde den har
				// redan läst det i loggen, och de andra ser den ligga där.
				id, _ := strconv.Atoi(strings.TrimPrefix(key, "varelse:"))
				if by, ok := g.slain[id]; ok {
					if by != p.ID {
						gone = append(gone, g.data.Text("har_varelse_falld", "varelse", upperFirst(part.name)))
					}
					continue
				}
			}
			if part.kind == "vandrare" {
				if _, ok := now["fall:"+part.name]; ok {
					continue // hen dog här, och det säger rummet
				}
				id, _ := strconv.Atoi(strings.TrimPrefix(key, "vandrare:"))
				if o := g.playerByID(id); o != nil && o.Cellar > 0 && o.X == p.X && o.Y == p.Y {
					gone = append(gone, g.data.Text("har_vandrare_foll", "namn", part.name))
					continue
				}
			}
			gone = append(gone, part.gone)
		}
		if len(added) == 0 && !vanished {
			return
		}
		slices.Sort(gone)
		msg.Har = strings.TrimSpace(strings.Join(append(gone, g.sayHere(added)), " "))
		msg.Nu = g.sayHere(cur)
		if !described && onlyWarmth(cur) {
			msg.Nu = g.sayKnown(p, msg.Nu) // rummet blev tomt
		}
	}
	p.told = told{ok: true, x: p.X, y: p.Y, parts: now, desc: described}
	// Har kan vara tomt: den som själv fällde varelsen eller tog skålen vet
	// det redan, och bara det som syns nu är nytt.
	g.send(p.client, msg)
	if msg.Text != "" || msg.Har != "" || msg.Hor != "" {
		p.roundRoom = &msg
	}
}

// sayKnown är raden för ett känt, tomt rum, med värmen efter.
func (g *Game) sayKnown(p *Player, warmth string) string {
	return strings.TrimSpace(g.data.Text("har_igen", "rum", g.roomShort(&g.rooms[p.Y][p.X])) + " " + warmth)
}

// darkRoom säger på rumskortet att vandraren inte ser något, när hen går
// in i ett rum i mörkret. Nästa block, när mörkret lättar, börjar om.
func (g *Game) darkRoom(p *Player) {
	har := g.data.Text("morker_nytt")
	if g.seesDoorsInDark(p) {
		har += " " + g.data.Text("klass_kartritare_morker")
	}
	// Värmen känns också i mörkret.
	if w, ok := g.warmPart(p); ok {
		har += " " + w.text
	}
	g.send(p.client, roomMsg{T: "rum", Har: har, Mork: true})
	p.told = told{}
}

// heardCard lägger rundans spår i rummet på kortet Spåren.
func (g *Game) heardCard(p *Player, heard []string) {
	if len(heard) == 0 {
		return
	}
	if p.Status != statusIn {
		return // den som är ute eller död hör inte tornet (docs/utan-loggen.md)
	}
	g.cardLog(p, gameCard{Slag: "spar", Bild: "spar", Rubrik: g.data.Text("kort_spar"), Text: strings.Join(heard, " ")})
}

// retellRoom skickar rummet vandraren står i en gång till, när hen kommer
// tillbaka mitt i vandringen efter att ha laddat om sidan: loggen börjar
// om, och utan blocket vet hen inte var hen är.
func (g *Game) retellRoom(p *Player) {
	if g.phase != phasePlay || p.Status != statusIn || p.Cellar > 0 || p.Dark > 0 || !g.inBounds(p.X, p.Y) {
		return
	}
	r := &g.rooms[p.Y][p.X]
	msg := roomMsg{T: "rum", Text: g.describe(p, r, p.X, p.Y), Har: g.sayHere(g.hereParts(p))}
	g.send(p.client, msg)
	p.described[p.Y][p.X] = true
	p.told.desc = true
}

// atTheGate är början av vandringen för inträdeskortet: vid vilken port
// vandraren kliver in. Man vet bara sin egen port (docs/bara-det-egna.md).
func (g *Game) atTheGate(p *Player) string {
	return g.data.Text("start_port", "horn", g.data.Horn[p.Corner])
}

// entryMsg är inträdeskortet, ett stort kort när vandringen börjar
// (docs/utan-loggen.md). Forsta är synligheten, som sidan lägger till på
// kortet bara första gången i webbläsaren; den står i boken.
type entryMsg struct {
	T          string   `json:"t"`
	Kort       gameCard `json:"kort"`
	Forsta     string   `json:"forsta,omitempty"`
	ForstaText string   `json:"forstaText,omitempty"`
}

// entryCard visar inträdeskortet: klassen (och att tornet valde den) och
// porten vandraren kliver in genom. Det står först i Din vandring, under
// Vandringen börjar.
func (g *Game) entryCard(p *Player) {
	parts := []string{}
	if p.wishLost != "" {
		// Någon annan fick klassen vandraren önskade (onskan.go).
		if cl := g.data.class(p.wish); cl != nil {
			parts = append(parts, g.data.Text("klass_onskan_tagen", "klass", upperFirst(cl.Kort), "namn", p.wishLost))
		}
		p.wishLost = ""
	}
	if p.classRandom {
		parts = append(parts, g.data.Text("klass_slump"))
		p.classRandom = false
	}
	parts = append(parts, g.classLine(p), g.atTheGate(p))
	c := gameCard{Slag: "intrade", Bild: "fackla", Rubrik: upperFirst(g.data.Text("kort_intrade")), Stor: true}
	c.Text = strings.TrimSpace(strings.Join(parts, " "))
	if cl := g.data.class(p.classID); cl != nil {
		c.Bild = cl.ID
	}
	if p.client == nil {
		return
	}
	p.journal = append(p.journal, journeyRound{Round: 0, Lines: []summaryLine{}, Cards: []gameCard{c}})
	key := g.visibilityKey(p)
	g.send(p.client, entryMsg{T: "intrade", Kort: c, Forsta: key, ForstaText: g.data.Text(key)})
}

// forgetRoom gör att nästa rumsblock börjar om, som när vandraren ställs vid
// en port.
func (p *Player) forgetRoom() {
	p.told = told{}
}

// hereParts är det vandraren ser i sitt rum, beskrivet och inte förklarat:
// varelsens egen text, de andra vandrarna, guldet i kammaren, porten,
// spåret efter en fälla och föremål som någon har lämnat. Ett tomt rum
// säger ingenting. Texterna är har_* i data/texter.json och spar_efter i
// data/fallor.json.
func (g *Game) hereParts(p *Player) []herePart {
	r := &g.rooms[p.Y][p.X]
	var parts []herePart
	other := func(key, text string) {
		if text != "" {
			parts = append(parts, herePart{key: key, kind: "annat", text: text})
		}
	}
	if m := g.monsterAt(p.X, p.Y); m != nil {
		if t := g.data.monsterType(m.Type); t != nil && len(t.DykerUpp) > 0 {
			// Samma text så länge varelsen står kvar, så att blocket inte
			// tror att något har ändrats.
			parts = append(parts, herePart{key: "varelse:" + strconv.Itoa(m.ID), kind: "varelse", name: t.KortBestamd,
				text: t.DykerUpp[m.ID%len(t.DykerUpp)], gone: g.data.Text("har_varelse_borta", "varelse", upperFirst(t.KortBestamd))})
		}
	}
	for _, o := range g.players {
		if o != nil && o != p && o.X == p.X && o.Y == p.Y && o.Cellar == 0 && g.sees(p, o) {
			parts = append(parts, herePart{key: "vandrare:" + strconv.Itoa(o.ID), kind: "vandrare", name: o.Name,
				gone: g.data.Text("har_vandrare_borta", "namn", o.Name)})
		}
	}
	if r.Kind == "kammare" {
		other("kammare", g.data.Text("har_kammare"))
	}
	if r.HasExit {
		if r.Shut {
			other("port_stangd", g.data.Text("har_port_stangd"))
		} else {
			other("port", g.data.Text("har_port"))
		}
	}
	if r.Mark != "" {
		if t := g.data.trapByMark(r.Mark); t != nil && len(t.SparEfter) > 0 {
			other("falla:"+t.ID, t.SparEfter[0])
		}
	}
	// Kistan med två lås, och om ett av låsen redan är uppbänt.
	if r.chest > 0 && r.Kind == "rum" {
		if len(r.chestBy) > 0 {
			other("kista_halv", g.data.Text("har_kista_halv"))
		} else {
			other("kista", g.data.Text("har_kista"))
		}
	}
	// Offerskålen och gömstället (leken.go).
	if r.bowl > 0 && r.Kind == "rum" {
		other("skal", g.data.Text("har_skal"))
	}
	switch g.hideState(p, r) {
	case "ditt":
		other("gom_ditt:"+itoa(r.hideGold), g.data.Text("har_gom_ditt", "antal", itoa(r.hideGold)))
	case "tom":
		other("gom", g.data.Text("har_gom"))
	}
	// Den torra nischen, för den som hittade den (leken.go).
	if r.niche == p.ID && r.Kind == "rum" {
		other("nisch", g.data.Text("har_nisch"))
	}
	// Där någon har dött syns det, och att guldet är taget.
	for _, name := range r.fell {
		other("fall:"+name, g.data.Text("har_fall", "namn", name))
	}
	if r.goldBy != 0 && r.goldBy != p.ID && len(r.gold) == 0 {
		other("guld_taget", g.data.Text("har_guld_taget"))
	}
	// Nyckeln är föremålet och vilket i ordningen av samma slag det är,
	// inte platsen i listan: tas ett annat föremål ligger det här kvar
	// och är inte nytt.
	same := map[string]int{}
	for _, id := range r.items {
		if t := g.data.itemType(id); t != nil {
			other("foremal:"+id+":"+strconv.Itoa(same[id]), g.data.Text("har_foremal", "foremal", t.found()))
			same[id]++
		}
	}
	// Värmen från ormen står sist (varme.go).
	if w, ok := g.warmPart(p); ok {
		parts = append(parts, w)
	}
	return parts
}

// onlyWarmth säger om delarna bara är värmen, så att ett känt rum ändå
// får raden Du känner igen rummet.
func onlyWarmth(parts []herePart) bool {
	for _, part := range parts {
		if !strings.HasPrefix(part.key, "varme:") {
			return false
		}
	}
	return true
}

// sayHere skriver delarna som löpande text: varelsen först, sedan
// vandrarna i en mening och sist resten.
func (g *Game) sayHere(parts []herePart) string {
	var out, names []string
	for _, part := range parts {
		if part.kind == "varelse" {
			out = append(out, part.text)
		}
	}
	for _, part := range parts {
		if part.kind == "vandrare" {
			names = append(names, part.name)
		}
	}
	switch len(names) {
	case 0:
	case 1:
		out = append(out, g.data.Text("har_vandrare", "namn", names[0]))
	default:
		out = append(out, g.data.Text("har_vandrare_flera", "namn", strings.Join(names[:len(names)-1], ", "), "sista", names[len(names)-1]))
	}
	for _, part := range parts {
		if part.kind == "annat" {
			out = append(out, part.text)
		}
	}
	return strings.Join(out, " ")
}
