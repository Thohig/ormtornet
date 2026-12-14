package main

// Klasser: varje vandrare kan vara något, med en egen styrka och en svaghet.
// Namn, texter och siffror står i data/klasser.json. Här står vad varje
// klass gör, styrt av dess id, och hur man väljer klass efter lobbyn.

import (
	"slices"
	"strconv"
	"time"
)

type Class struct {
	ID          string             `json:"id"`
	Namn        string             `json:"namn"`
	Kort        string             `json:"kort"`   // med liten bokstav, för listan och texterna
	Tecken      string             `json:"tecken"` // klassens tecken på kartan
	Bild        string             `json:"bild"`   // klasskortets motiv (web/kort.js); utan bild gäller id:t
	Beskrivning string             `json:"beskrivning"`
	Styrka      string             `json:"styrka"`
	Svaghet     string             `json:"svaghet"`
	Liv         int                `json:"liv"` // läggs till svårighetens antal liv
	Drycker     int                `json:"drycker"`
	Kraft       int                `json:"kraft"`   // hur lätt vandraren träffar i strid
	Forsvar     int                `json:"forsvar"` // hur svår vandraren är att träffa
	Varden      map[string]float64 `json:"varden"`
	Modell      *ModelLook         `json:"modell,omitempty"` // färgen på det klassen bär och storleken, på kartan snett ovanifrån
}

// classView är det klienten får veta om en klass.
type classView struct {
	ID          string `json:"id"`
	Namn        string `json:"namn"`
	Tecken      string `json:"tecken,omitempty"`
	Bild        string `json:"bild"`
	Beskrivning string `json:"beskrivning"`
	Styrka      string `json:"styrka"`
	Svaghet     string `json:"svaghet"`
	Liv         int    `json:"liv,omitempty"`
	Drycker     int    `json:"drycker,omitempty"`
	Kraft       int    `json:"kraft"`
	Forsvar     int    `json:"forsvar"`
	Tagen       string `json:"tagen,omitempty"`  // vem som har valt klassen, under klassvalet
	Din         bool   `json:"din,omitempty"`    // klassen är den egna, eller ens önskan i lobbyn
	Onskas      int    `json:"onskas,omitempty"` // hur många som önskar klassen i lobbyn (onskan.go)
}

func viewOfClass(c *Class) *classView {
	if c == nil {
		return nil
	}
	return &classView{ID: c.ID, Namn: c.Namn, Tecken: c.Tecken, Bild: cardImage(c.Bild, c.ID), Beskrivning: c.Beskrivning, Styrka: c.Styrka, Svaghet: c.Svaghet, Liv: c.Liv, Drycker: c.Drycker, Kraft: c.Kraft, Forsvar: c.Forsvar}
}

func (d *Data) class(id string) *Class {
	for i := range d.Klasser {
		if d.Klasser[i].ID == id {
			return &d.Klasser[i]
		}
	}
	return nil
}

// classOf ger vandrarens klass, eller nil när klasserna är avstängda.
func (g *Game) classOf(p *Player) *Class {
	if p == nil || !g.cfg.Classes || p.classID == "" {
		return nil
	}
	return g.data.class(p.classID)
}

// is är sant när vandraren har klassen id.
func (g *Game) is(p *Player, id string) bool {
	c := g.classOf(p)
	return c != nil && c.ID == id
}

// classVal ger ett värde ur klassens "varden", eller def.
func (g *Game) classVal(p *Player, key string, def float64) float64 {
	if c := g.classOf(p); c != nil {
		if v, ok := c.Varden[key]; ok {
			return v
		}
	}
	return def
}

// maxHP är vandrarens liv: svårighetens liv och klassens tillägg.
func (g *Game) maxHP(p *Player) int {
	n := g.data.Regler.Liv
	if c := g.classOf(p); c != nil {
		n += c.Liv
	}
	return max(1, n)
}

func (g *Game) startPotions(p *Player) int {
	if c := g.classOf(p); c != nil {
		return c.Drycker
	}
	return 0
}

// takenClasses är klasserna som andra redan har valt, med vem som valde.
// När alla klasser är tagna, med fler vandrare än klasser, är alla lediga
// igen: den sjunde och åttonde väljer fritt (docs/utan-hemligheten.md).
func (g *Game) takenClasses(p *Player) map[string]*Player {
	taken := map[string]*Player{}
	for _, o := range g.players {
		if o != nil && o != p && o.classID != "" {
			taken[o.classID] = o
		}
	}
	if len(taken) >= len(g.data.Klasser) {
		return map[string]*Player{}
	}
	return taken
}

// freeClasses är klasserna som ingen annan än p har valt.
func (g *Game) freeClasses(p *Player) []string {
	taken := g.takenClasses(p)
	var free []string
	for _, c := range g.data.Klasser {
		if taken[c.ID] == nil {
			free = append(free, c.ID)
		}
	}
	return free
}

// Klassvalet: när alla är redo i lobbyn lägger tornet fram ett kort för
// varje klass. Var och en väljer ett kort som ingen annan har tagit, tills
// alla är tagna.
// Människorna väljer först; AI-spelarna tar sina kort när alla människor har
// valt. Den som inte har valt när tiden är slut får ett av de lediga korten,
// och vandringen börjar när alla har en klass.
func (g *Game) startChoosing() {
	g.setPhase(phaseChoose)
	g.resetClasses()
	g.chooseGen++
	gen := g.chooseGen
	wait := g.chooseTime()
	g.deadline = time.Now().Add(wait)
	if g.timer != nil {
		g.timer.Stop()
	}
	g.timer = time.AfterFunc(wait, func() {
		g.mu.Lock()
		defer g.mu.Unlock()
		if g.phase == phaseChoose && g.chooseGen == gen {
			g.startGame()
		}
	})
	// Klassvalet har sin egen skärm; loggen säger inget förrän alla har
	// valt (classLine).
	g.soundAll("val")
	if !g.checkChosen() {
		g.broadcastState()
	}
}

// checkChosen startar vandringen när alla som är med har valt klass, också
// den som har tappat anslutningen under klassvalet: hen väntar tornet på
// tills tiden är slut. Svarar true om den startade.
func (g *Game) checkChosen() bool {
	if g.phase != phaseChoose {
		return false
	}
	g.botsChoose()
	for _, p := range g.players {
		if p != nil && p.classID == "" && g.cfg.Classes {
			return false
		}
	}
	g.startGame()
	return true
}

// ChooseClass tar emot spelarens val av klass under klassvalet.
func (g *Game) ChooseClass(c *Client, id string) {
	p := c.player
	if p == nil || g.phase != phaseChoose || p.classID != "" {
		return
	}
	if g.chooseClass(p, id) {
		g.soundTo(p, "val")
	}
	if !g.checkChosen() {
		g.broadcastState()
	}
}

func (g *Game) chooseClass(p *Player, id string) bool {
	if !g.cfg.Classes {
		return false
	}
	cl := g.data.class(id)
	if cl == nil {
		return false
	}
	if g.takenClasses(p)[id] != nil {
		g.noticeTo(p, g.data.Text("klass_upptagen", "klass", cl.Kort), "varn")
		return false
	}
	p.classID = id
	p.HP = g.maxHP(p)
	return true
}

// classLine är raden i loggen när vandringen börjar: ens egen klass och de
// andras, på en rad. Det klassen gör står på klasskortet
// (docs/historik/kortare-logg.md).
func (g *Game) classLine(p *Player) string {
	cl := g.data.class(p.classID)
	if cl == nil {
		return ""
	}
	var others []string
	for _, b := range g.players {
		if b != nil && b != p {
			if o := g.data.class(b.classID); o != nil {
				others = append(others, o.Kort)
			}
		}
	}
	if len(others) == 0 {
		return g.data.Text("klass_vald_ensam", "klass", cl.Kort)
	}
	return g.data.Text("klass_vald", "klass", cl.Kort, "andra", g.andList(others))
}

// botsChoose låter AI-spelarna välja klass när alla människor som är med
// har valt, så att människorna får välja först.
func (g *Game) botsChoose() {
	for _, p := range g.players {
		if p != nil && p.bot == nil && p.client != nil && p.classID == "" {
			return
		}
	}
	for _, p := range g.players {
		if p != nil && p.bot != nil {
			g.botChooseClass(p)
		}
	}
}

// botChooseClass: AI-spelaren väljer den lediga klass dess personlighet
// helst vill ha, annars någon av de lediga.
func (g *Game) botChooseClass(p *Player) {
	if !g.cfg.Classes || p.classID != "" {
		return
	}
	free := g.freeClasses(p)
	if len(free) == 0 {
		return
	}
	pick := free[g.rng.IntN(len(free))]
	if p.bot != nil && p.bot.pers != nil {
		for _, want := range p.bot.pers.Klasser {
			if slices.Contains(free, want) {
				pick = want
				break
			}
		}
	}
	g.chooseClass(p, pick)
}

// ensureClasses ger alla som inte har valt en klass när vandringen börjar
// ett av de lediga korten. Människorna får sina först, sedan väljer
// AI-spelarna bland det som är kvar.
func (g *Game) ensureClasses() {
	if !g.cfg.Classes {
		return
	}
	for _, p := range g.players {
		if p == nil || p.classID != "" || p.bot != nil {
			continue
		}
		free := g.freeClasses(p)
		if len(free) == 0 {
			continue
		}
		if p.bot == nil && p.wishLost == "" {
			p.classRandom = true // står på inträdeskortet
		}
		g.chooseClass(p, free[g.rng.IntN(len(free))])
	}
	g.botsChoose()
}

// resetClasses tar bort allas klasser inför ett nytt klassval.
func (g *Game) resetClasses() {
	for _, p := range g.players {
		if p != nil {
			p.classID = ""
			p.wishLost = ""
		}
	}
}

// classCards är korten under klassvalet: alla klasser, och vem som har tagit
// vilken. När de andra har tagit alla är alla kort lediga för me igen.
func (g *Game) classCards(me *Player) []*classView {
	var cards []*classView
	taken := g.takenClasses(me)
	for i := range g.data.Klasser {
		c := &g.data.Klasser[i]
		v := viewOfClass(c)
		for _, o := range g.players {
			if o != nil && o.classID == c.ID && (o == me || taken[c.ID] != nil) {
				v.Tagen = o.Name
				v.Din = o == me
			}
		}
		cards = append(cards, v)
	}
	return cards
}

// classLabel är klassen i listan över vandrare, till exempel "kartritaren".
func (g *Game) classLabel(p *Player) string {
	if c := g.classOf(p); c != nil {
		return c.Kort
	}
	return ""
}

// classModel ger färgen och storleken på vandrarens figur, eller nil.
func (g *Game) classModel(p *Player) *ModelLook {
	if c := g.classOf(p); c != nil {
		return c.Modell
	}
	return nil
}

// classID ger id för vandrarens klass, eller tomt.
func (g *Game) classID(p *Player) string {
	if c := g.classOf(p); c != nil {
		return c.ID
	}
	return ""
}

// wakeCardsLeft räknar vakna-korten i ormleken, för ormtjusaren.
func (g *Game) wakeCardsLeft() int {
	n := 0
	for _, id := range g.deck {
		if c := g.data.card(id); c != nil && c.Vaknar {
			n++
		}
	}
	return n
}

// peekNeighbors: kartritaren ser genom dörrarna in i rummen bredvid det
// hen står i, och de kommer med på hens karta. Rummen räknas inte som
// hittade, så ingen annan ser dem, och en fälla där väntar fortfarande.
func (g *Game) peekNeighbors(p *Player) {
	if g.phase != phasePlay || !g.is(p, "kartritare") || p.Dark > 0 {
		return
	}
	r := &g.rooms[p.Y][p.X]
	for d := North; d <= West; d++ {
		nx, ny := p.X+dirDX[d], p.Y+dirDY[d]
		if r.Doors[d] && g.inBounds(nx, ny) {
			g.reveal(nx, ny)
			p.known[ny][nx] = true
		}
	}
}

// nearLantern är sant när o lyser, som kronan av rost och glödmasken som
// har vänt, och står i ett grannrum till me.
func (g *Game) nearLantern(me, o *Player) bool {
	if !(o.has("rostkrona") != nil || g.glowing(o)) || o.Status != statusIn || o.Cellar > 0 {
		return false
	}
	_, ok := g.nextTo(me, o.X, o.Y)
	return ok
}

func itoa(n int) string { return strconv.Itoa(n) }

// darkRounds är hur länge mörkret varar för p (morker_ganger i klassens värden).
func (g *Game) darkRounds(p *Player, n int) int {
	return int(float64(n)*g.classVal(p, "morker_ganger", 1) + 0.5)
}

// anyDoor ger en dörr ut ur rummet där p står, för AI-spelaren.
func (g *Game) anyDoor(p *Player) (Dir, bool) {
	for _, d := range g.rng.Perm(4) {
		if _, _, ok := g.neighbor(p, Dir(d)); ok {
			return Dir(d), true
		}
	}
	return 0, false
}

// chooseTime är hur länge klassvalet får ta: klassval_sekunder, och några
// sekunder till för varje kort utöver åtta, så att alla hinner läsa dem.
func (g *Game) chooseTime() time.Duration {
	secs := g.data.KlassvalSekunder
	if secs <= 0 {
		secs = 30
	}
	secs += g.data.KlassvalExtra * max(0, len(g.data.Klasser)-8)
	return time.Duration(secs) * time.Second
}
