package main

// Föremål: saker vandrarna hittar när de söker igenom ett rum och bär med
// sig, högst några stycken. Namn, texter och siffror står i
// data/foremal.json. Här står vad varje föremål gör, styrt av dess id.

import (
	"math/rand/v2"
	"slices"
	"strconv"
	"strings"
)

type ItemType struct {
	ID           string   `json:"id"`
	Namn         string   `json:"namn"`
	Tecken       string   `json:"tecken"` // står framför namnet i väskan
	Bild         string   `json:"bild"`   // spelkortets motiv (web/kort.js); utan bild gäller id:t
	Kort         string   `json:"kort"`   // med liten bokstav, för texterna
	Hittad       string   `json:"hittad"` // obestämd form för texterna: "en extra veke"
	Beskrivning  string   `json:"beskrivning"`
	Vikt         int      `json:"vikt"`
	Anvandningar int      `json:"anvandningar"` // 0 = verkar hela vandringen
	Verkar       []string `json:"verkar"`
	Slut         []string `json:"slut"`
	Forbannad    bool     `json:"forbannad"` // ser värdefullt ut, men har en baksida
	Varde        int      `json:"varde"`     // guld det är värt när man kommer ut
	Forbannelse  []string `json:"forbannelse"`
	Kraft        int      `json:"kraft"`   // läggs till vandrarens Kraft så länge hen bär föremålet
	Forsvar      int      `json:"forsvar"` // läggs till vandrarens Försvar
	// KraftVarelser läggs till Kraft bara mot varelser (glödmasken).
	KraftVarelser int `json:"kraft_varelser"`
	// HittarGuld är guldet, från och med till, som pendeln hittar under
	// golvet i ett tomt rum.
	HittarGuld []int `json:"hittar_guld"`
	// VarmeLangre är hur många rum längre bort ormens värme känns så
	// länge man bär föremålet (ormens öga, varme.go).
	VarmeLangre int `json:"varme_langre"`
	// Kombinationer (docs/kombinationer.md): ett föremål med av blir till
	// när någon bär de två föremålen samtidigt. behaller är de av delarna
	// som verkar vidare i det nya föremålet, med sina förbannelser; de
	// verkar hela vandringen. kvar är föremålet det blir när
	// användningarna är slut, i stället för att försvinna.
	Av       []string `json:"av"`
	Behaller []string `json:"behaller"`
	Kvar     string   `json:"kvar"`
	Fogas    []string `json:"fogas"` // texten när de två fogas ihop
	// Föremål med två sidor (docs/tva-sidor.md): de vänder när avslöjandet
	// når vander_niva, eller när de har burits i vander_rundor rundor, och
	// vander är texten när det händer.
	VanderNiva   int      `json:"vander_niva"`
	VanderRundor int      `json:"vander_rundor"`
	Vander       []string `json:"vander"`
}

// found är föremålet i obestämd form, som texterna säger att någon hittar.
func (t *ItemType) found() string {
	if t.Hittad != "" {
		return t.Hittad
	}
	return lowerFirst(t.Namn)
}

type ItemData struct {
	MaxBara int `json:"max_bara"`
	// DelVikt gånger vikten får den andra delen av en kombination när
	// den som söker redan bär den ena (docs/kombinationer.md).
	DelVikt int        `json:"del_vikt"`
	Lista   []ItemType `json:"lista"`
}

// Item är ett föremål i en väska. uses är hur många gånger det verkar till,
// 0 för föremål som verkar hela vandringen.
type Item struct {
	ID     string
	uses   int
	keeps  []string        // delar som verkar vidare i ett hopfogat föremål
	cursed map[string]bool // förbannelserna som har visat sig, efter id
	rounds int             // rundor som föremålet har burits i tornet
	turned bool            // ett föremål med två sidor har vänt
	kills  int             // kniven som minns: dödanden medan den bars
}

// newItem ger ett föremål av sorten t, med alla sina användningar.
func newItem(t *ItemType) *Item {
	return &Item{ID: t.ID, uses: t.Anvandningar, keeps: t.Behaller}
}

type itemView struct {
	ID          string `json:"id"`
	Tecken      string `json:"tecken,omitempty"`
	Namn        string `json:"namn"`
	Beskrivning string `json:"beskrivning"`
	Kvar        int    `json:"kvar,omitempty"`
	// Föremålskortet i väskan (docs/nya-kortsorter.md): bilden, Kraft och
	// Försvar, om förbannelsen eller den andra sidan har visat sig, och
	// rundorna tills ett föremål med två sidor vänder.
	Bild      string `json:"bild"`
	Kraft     int    `json:"kraft,omitempty"`
	Forsvar   int    `json:"forsvar,omitempty"`
	Forbannad bool   `json:"forbannad,omitempty"`
	Rundor    int    `json:"rundor,omitempty"`
}

func (d *Data) itemType(id string) *ItemType {
	for i := range d.Foremal.Lista {
		if d.Foremal.Lista[i].ID == id {
			return &d.Foremal.Lista[i]
		}
	}
	return nil
}

func (d *Data) maxItems() int {
	if d.Foremal.MaxBara > 0 {
		return d.Foremal.MaxBara
	}
	return 3
}

// randomItem drar ett föremål efter vikterna, eller "" om det inte finns några.
func (d *Data) randomItem(rng *rand.Rand) string {
	return d.randomItemFor(rng, nil)
}

// randomItemFor drar ett föremål åt p: den andra delen av en kombination
// som p bär ena delen av väger del_vikt gånger mer.
func (d *Data) randomItemFor(rng *rand.Rand, p *Player) string {
	w := map[string]int{}
	for _, t := range d.Foremal.Lista {
		if t.Vikt > 0 {
			w[t.ID] = t.Vikt
			if p != nil && d.Foremal.DelVikt > 1 && d.comboWith(t.ID, p) != nil {
				w[t.ID] = t.Vikt * d.Foremal.DelVikt
			}
		}
	}
	if len(w) == 0 {
		return ""
	}
	return weighted(rng, w)
}

// has ger föremålet id i vandrarens väska, eller nil. Ett hopfogat
// föremål räknas som de delar som verkar vidare i det.
func (p *Player) has(id string) *Item {
	for _, it := range p.items {
		if it.ID == id || slices.Contains(it.keeps, id) {
			return it
		}
	}
	return nil
}

// give lägger föremålet i väskan. Den är falsk när väskan redan är full,
// utom när föremålet fogas ihop med något vandraren bär (combine).
func (g *Game) give(p *Player, id string) bool {
	t := g.data.itemType(id)
	if t == nil {
		return false
	}
	return g.giveItem(p, newItem(t))
}

// giveItem ger p föremålet it som det är, om det får plats.
func (g *Game) giveItem(p *Player, it *Item) bool {
	t := g.data.itemType(it.ID)
	if t == nil {
		return false
	}
	if len(p.items) >= g.data.maxItems() && g.data.comboWith(it.ID, p) == nil {
		return false
	}
	p.items = append(p.items, it)
	p.stats.items++
	g.chronicle("kronika_foremal", "namn", p.Name, "foremal", t.found(), "bild", cardImage(t.Bild, t.ID))
	return true
}

// catchItem: vandraren får ett föremål som någon annan bar (skatan), med
// allt det har varit med om: ett ägg som har kläckts är fortfarande kläckt.
// Är väskan full blir det kvar i rummet.
func (g *Game) catchItem(p *Player, it *Item) {
	t := g.data.itemType(it.ID)
	if t == nil {
		return
	}
	if len(p.items) >= g.data.maxItems() && g.data.comboWith(it.ID, p) == nil {
		g.rooms[p.Y][p.X].leaveItem(it)
		g.itemLeft(p, t, g.data.Text("foremal_ligger_full", "foremal", t.found()))
		return
	}
	p.items = append(p.items, it)
	p.stats.items++
	g.chronicle("kronika_foremal", "namn", p.Name, "foremal", t.found(), "bild", cardImage(t.Bild, t.ID))
	g.itemCard(p, t, "")
	g.combine(p)
}

// findItem: vandraren hittar ett föremål när den söker. Är väskan full blir
// föremålet kvar i rummet, åt den som kommer efter.
func (g *Game) findItem(p *Player) {
	g.findItemID(p, g.data.randomItemFor(g.rng, p))
}

// findItemID ger p föremålet id, som findItem.
func (g *Game) findItemID(p *Player, id string) {
	t := g.data.itemType(id)
	if t == nil {
		return
	}
	g.soundTo(p, "hitta")
	room := &g.rooms[p.Y][p.X]
	if t.Forbannad && g.is(p, "pilgrim") {
		// Pilgrimen känner att något är fel och låter det ligga.
		room.items = append(room.items, id)
		g.itemLeft(p, t, g.data.Text("pilgrim_forbannad", "foremal", t.found()))
		return
	}
	if g.give(p, id) {
		g.itemCard(p, t, g.data.Text("foremal_hittar", "foremal", t.found(), "beskrivning", t.Beskrivning))
		g.combine(p)
		return
	}
	room.items = append(room.items, id)
	g.itemLeft(p, t, g.data.Text("foremal_full", "foremal", t.found(), "max", strconv.Itoa(g.data.maxItems())))
}

// pickUp: den som kommer in i ett rum där något ligger tar det, om det får
// plats i väskan.
func (g *Game) pickUp(p *Player) {
	if p.Status != statusIn || p.Cellar > 0 {
		return
	}
	g.pickUpGold(p)
	g.deadsHiddenGold(p)
	room := &g.rooms[p.Y][p.X]
	var left []string
	for _, id := range room.items {
		t := g.data.itemType(id)
		if t == nil {
			continue
		}
		if t.Forbannad && g.is(p, "pilgrim") {
			left = append(left, id)
			g.itemLeft(p, t, g.data.Text("pilgrim_forbannad", "foremal", t.found()))
			continue
		}
		// Ett föremål som någon har burit tas upp som det är.
		it := room.heldItem(id)
		if it == nil {
			it = newItem(t)
		}
		if g.giveItem(p, it) {
			room.held = slices.DeleteFunc(room.held, func(h *Item) bool { return h == it })
			g.itemCard(p, t, g.data.Text("foremal_ligger", "foremal", t.found(), "beskrivning", t.Beskrivning))
			g.combine(p)
		} else {
			left = append(left, id)
			g.itemLeft(p, t, g.data.Text("foremal_ligger_full", "foremal", t.found()))
		}
	}
	room.items = left
}

// useItem förbrukar en användning av föremålet id, om vandraren har det, och
// berättar vad som händer. Föremål som verkar hela vandringen förbrukas inte.
// Det föremålet säger blir ett kort med föremålets bild
// (docs/fler-spelkort.md).
// När föremålet tar slut står det på samma kort.
func (g *Game) useItem(p *Player, id string, vars ...string) bool {
	var said, ended string
	used := g.useItemWith(p, id, func(text string) { said = text }, func(text string) { ended = text }, vars...)
	text := strings.TrimSpace(said + " " + ended)
	if t := g.data.itemType(id); used && t != nil && text != "" {
		g.lineCard(p, "foremal", cardImage(t.Bild, t.ID), t.Namn, text, "info", said == "")
	}
	return used
}

// useItemSay är useItem, men det föremålet säger när det verkar går till
// say i stället för till loggen, till exempel till ett spelkort.
func (g *Game) useItemSay(p *Player, id string, say func(string), vars ...string) bool {
	return g.useItemWith(p, id, say, func(text string) {
		if t := g.data.itemType(id); t != nil {
			g.lineCard(p, "foremal", cardImage(t.Bild, t.ID), t.Namn, text, "dim", true)
		}
	}, vars...)
}

// useItemWith är useItem med det föremålet säger när det verkar till say
// och när det tar slut till end.
func (g *Game) useItemWith(p *Player, id string, say, end func(string), vars ...string) bool {
	it := p.has(id)
	if it == nil {
		return false
	}
	t := g.data.itemType(id)
	if t != nil {
		if text := pick(t.Verkar); text != "" {
			say(fill(text, vars...))
		}
	}
	// Bara föremålets egna användningar räknas ner, inte de delar som
	// verkar vidare i ett hopfogat föremål.
	if it.uses > 0 && it.ID == id {
		it.uses--
		if it.uses == 0 {
			if t != nil {
				if text := pick(t.Slut); text != "" {
					end(text)
				}
			}
			if left := g.data.itemType(kvarOf(t)); left != nil {
				// Det som blir kvar tar föremålets plats i väskan.
				g.replaceItem(p, newItemFrom(left, it), it)
			} else {
				g.dropItem(p, it)
			}
		}
	}
	return true
}

// kvarOf är det föremål t blir när användningarna är slut, eller "".
func kvarOf(t *ItemType) string {
	if t == nil {
		return ""
	}
	return t.Kvar
}

// newItemFrom ger ett föremål av sorten t som tar över förbannelserna som
// redan har visat sig hos delarna, för de delar som verkar vidare.
func newItemFrom(t *ItemType, parts ...*Item) *Item {
	it := newItem(t)
	for _, part := range parts {
		for id := range part.cursed {
			if id == t.ID || slices.Contains(it.keeps, id) {
				if it.cursed == nil {
					it.cursed = map[string]bool{}
				}
				it.cursed[id] = true
			}
		}
	}
	return it
}

// replaceItem byter ut föremålet på samma plats i väskan, det första av
// old som finns där. De andra i old tas bort.
func (g *Game) replaceItem(p *Player, it *Item, old ...*Item) {
	if len(old) == 0 {
		return
	}
	i := slices.Index(p.items, old[0])
	if i < 0 {
		return
	}
	p.items[i] = it
	for _, o := range old[1:] {
		g.dropItem(p, o)
	}
}

// comboWith ger det föremål som id blir tillsammans med något i p:s väska,
// eller nil.
func (d *Data) comboWith(id string, p *Player) *ItemType {
	for i := range d.Foremal.Lista {
		t := &d.Foremal.Lista[i]
		if len(t.Av) != 2 || !slices.Contains(t.Av, id) {
			continue
		}
		other := t.Av[0]
		if other == id {
			other = t.Av[1]
		}
		for _, it := range p.items {
			if it.ID == other {
				return t
			}
		}
	}
	return nil
}

// leftOf svarar om id är det som blir kvar av något av föremålen ids.
func (g *Game) leftOf(ids []string, id string) bool {
	for _, o := range ids {
		if t := g.data.itemType(o); t != nil && t.Kvar == id {
			return true
		}
	}
	return false
}

// combine fogar ihop föremålen i väskan som hör ihop. Det nya föremålet
// tar den förstas plats, och den andras plats blir ledig.
func (g *Game) combine(p *Player) {
	for {
		t, a, b := g.comboIn(p)
		if t == nil {
			return
		}
		g.replaceItem(p, newItemFrom(t, a, b), a, b)
		g.soundTo(p, "hitta")
		g.itemCard(p, t, pick(t.Fogas))
	}
}

// comboIn ger det första föremål som två föremål i väskan blir tillsammans,
// och de två.
func (g *Game) comboIn(p *Player) (*ItemType, *Item, *Item) {
	for i := range g.data.Foremal.Lista {
		t := &g.data.Foremal.Lista[i]
		if len(t.Av) != 2 {
			continue
		}
		var a, b *Item
		for _, it := range p.items {
			switch {
			case a == nil && it.ID == t.Av[0]:
				a = it
			case b == nil && it.ID == t.Av[1]:
				b = it
			}
		}
		if a != nil && b != nil {
			return t, a, b
		}
	}
	return nil, nil, nil
}

func (g *Game) dropItem(p *Player, it *Item) {
	for i, o := range p.items {
		if o == it {
			p.items = append(p.items[:i], p.items[i+1:]...)
			return
		}
	}
}

// hidden halverar en förlust för den som bär väskan med dubbel botten.
func (g *Game) hiddenShare(p *Player, loss int) int {
	if loss <= 0 || p.has("vaska") == nil {
		return loss
	}
	kept := loss / 2
	if kept == 0 {
		return loss // ett enda guld går inte att dela
	}
	g.useItem(p, "vaska", "antal", strconv.Itoa(kept))
	return loss - kept
}

// shieldWear: skölden ger Försvar tills den har tagit tre träffar från
// varelser.
func (g *Game) shieldWear(p *Player) {
	if p.has("skold") != nil {
		g.useItem(p, "skold")
	}
}

// itemBonus är det föremålen i väskan lägger till vandrarens Kraft och
// Försvar.
func (g *Game) itemBonus(p *Player) (kraft, forsvar int) {
	for _, it := range p.items {
		if t := g.data.itemType(it.ID); t != nil {
			kraft += t.Kraft
			forsvar += t.Forsvar
		}
		if it.ID == "kniv_minns" {
			kraft += min(it.kills, knifeMax)
		}
	}
	return kraft, forsvar
}

// slowFeet: den som flyr blir alltid träffad av slaget mot ryggen, om hen
// är kartritaren eller bär brynjan.
func (g *Game) slowFeet(p *Player) bool {
	return g.is(p, "kartritare") || p.has("brynja") != nil
}

// thirst: svärdet som törstar tar ett liv varje runda i strid då
// vandraren inte anfaller.
func (g *Game) thirst(p *Player) {
	if p.has("tarst_svard") == nil || p.Status != statusIn {
		return
	}
	g.curse(p, "tarst_svard")
	t := g.data.itemType("tarst_svard")
	g.lineCard(p, "forbannelse", cardImage(t.Bild, t.ID), t.Namn, g.data.Text("tarst_tar"), "varn", false)
	p.hurt("foremal", t.Kort)
	g.damage(p, 1, false)
}

// dowse: slagrutan drar nedåt när det ligger guld i ett rum bakom en av
// dörrarna i rummet vandraren just gick in i, och ingen har öppnat det
// rummet än. Den läser det nedvända kortet ur rummens lek (leken.go) och
// bygger grannrummen som kartbiten gör, utan att de syns på kartan. Varje
// rum drar den bara en gång för samma vandrare, och den förbrukar en
// användning när den drar. En AI-spelare får rummet som något den har hört
// och kan gå efter.
func (g *Game) dowse(p *Player) {
	if p.has("slagruta") == nil || p.Status != statusIn || p.Cellar > 0 {
		return
	}
	var dirs []Dir
	for d := North; d <= West; d++ {
		x, y, ok := g.neighbor(p, d)
		if !ok || g.isChamber(x, y) || (p.dowsed != nil && p.dowsed[y*g.size+x]) {
			continue
		}
		r := g.reveal(x, y)
		if r.Walked || !goldCard(r.card) {
			continue
		}
		dirs = append(dirs, d)
	}
	if len(dirs) == 0 {
		return
	}
	if p.dowsed == nil {
		p.dowsed = map[int]bool{}
	}
	for _, d := range dirs {
		x, y := p.X+dirDX[d], p.Y+dirDY[d]
		p.dowsed[y*g.size+x] = true
		g.botHears(p, "guld", x, y) // AI:n går dit om guldlusten vill (ai_lockelse.go)
	}
	key := "slagruta_en"
	if len(dirs) > 1 {
		key = "slagruta_flera"
	}
	text := g.data.Text(key, "riktning", g.data.Riktningar[dirs[0]])
	var ended string
	g.useItemWith(p, "slagruta", func(string) {}, func(t string) { ended = t })
	g.itemLine(p, "slagruta", strings.TrimSpace(text+" "+ended))
}

// goldCard är sant för de kort i rummens lek som har guld: mynten, kistan,
// offerskålen och det kalla guldet.
func goldCard(card string) bool {
	return card == cardGold || card == cardChest || card == cardBowl || card == cardColdGold
}

// pendulum: pendeln svänger över dolt guld i rummet vandraren står i. I
// ett nytt rum där rummets kort var tomt hittar hen guld under golvet,
// hittar_guld, tre gånger (pendelns användningar). Sedan nöts repet av
// och myntet blir kvar (kvar i foremal.json).
func (g *Game) pendulum(p *Player, room *Room) {
	t := g.data.itemType("pendel")
	if p.has("pendel") == nil || p.Status != statusIn || p.Cellar > 0 || t == nil || len(t.HittarGuld) != 2 {
		return
	}
	lo, hi := t.HittarGuld[0], t.HittarGuld[1]
	n := lo + g.rng.IntN(max(1, hi-lo+1))
	if n <= 0 {
		return
	}
	var said, ended string
	g.useItemWith(p, "pendel", func(text string) { said = text }, func(text string) { ended = text }, "guld", strconv.Itoa(n))
	p.Treasure += n
	g.goldNote(p, "pendel", n, "rum", g.roomShort(room))
	g.soundTo(p, "skatt")
	g.itemLine(p, "pendel", strings.TrimSpace(said+" "+ended))
	g.combine(p) // myntet som blir kvar kan höra ihop med något i väskan
}

func sign(v int) int {
	switch {
	case v > 0:
		return 1
	case v < 0:
		return -1
	}
	return 0
}

func (g *Game) itemViews(p *Player) []itemView {
	var out []itemView
	for _, it := range p.items {
		if t := g.data.itemType(it.ID); t != nil {
			v := itemView{ID: t.ID, Tecken: t.Tecken, Namn: t.Namn, Beskrivning: t.Beskrivning, Kvar: it.uses,
				Bild: cardImage(t.Bild, t.ID), Kraft: t.Kraft, Forsvar: t.Forsvar,
				Forbannad: len(it.cursed) > 0 || it.turned}
			if it.ID == "kniv_minns" {
				v.Kraft += min(it.kills, knifeMax)
			}
			if t.VanderRundor > 0 && !it.turned {
				v.Rundor = max(1, t.VanderRundor-it.rounds)
			}
			out = append(out, v)
		}
	}
	return out
}

// itemIDs är id för vandrarens föremål, för figuren på spelledarens karta.
func (g *Game) itemIDs(p *Player) []string {
	var out []string
	for _, it := range p.items {
		out = append(out, it.ID)
	}
	return out
}

// Föremålen som förr användes med 1–3 verkar nu av sig själva, som de
// andra: rökpulvret när vandraren lämnar en strid, spegelskärvan när hen
// kommer in i ett nytt rum, kastkniven när en varelse dyker upp och
// timglaset när solen är nästan nere. Kritan togs bort 2026-11-22.

// neighbor ger rummet åt hållet d, om det finns en dörr dit.
func (g *Game) neighbor(p *Player, d Dir) (int, int, bool) {
	if !g.rooms[p.Y][p.X].Doors[d] {
		return 0, 0, false
	}
	x, y := p.X+dirDX[d], p.Y+dirDY[d]
	return x, y, g.inBounds(x, y)
}

// smoke: den som flyr ur en strid med rökpulver i väskan kommer undan utan
// att varelsen hinner slå. Svarar true när pulvret verkade.
func (g *Game) smoke(p *Player, d Dir) bool {
	if p.has("rokpulver") == nil {
		return false
	}
	// Den som sitter fast eller möts av ett ras kommer ingenstans, och då
	// blir pulvret kvar.
	x, y, ok := g.neighbor(p, d)
	if !ok || p.Stuck > 0 || g.rooms[y][x].blocked > 0 {
		return false
	}
	return g.useItem(p, "rokpulver", "riktning", g.data.Riktningar[d])
}

// mirror: kliver vandraren in i en fälla ser hen den i spegelskärvan i
// tid och kliver förbi, tre gånger (docs/bara-det-egna.md). Ljusspegeln
// gör samma sak. I mörkret syns ingenting i skärvan. Texten går till
// say, så att den står på fällans kort.
func (g *Game) mirror(p *Player, t *Trap, say func(string)) bool {
	if p.Dark > 0 {
		return false
	}
	for _, id := range []string{"ljusspegel", "spegel"} {
		if p.has(id) == nil {
			continue
		}
		var said, ended string
		g.useItemWith(p, id, func(text string) { said = text }, func(text string) { ended = text }, "falla", t.Kort)
		say(strings.TrimSpace(said + " " + ended))
		return true
	}
	return false
}

// keepsLight: den som bär ljusspegeln eller glödmasken blir aldrig utan
// ljus.
func (g *Game) keepsLight(p *Player) bool {
	switch {
	case p.has("ljusspegel") != nil:
		g.itemLine(p, "ljusspegel", g.data.Text("ljusspegel_morker"))
	case p.has("glodmask") != nil:
		g.itemLine(p, "glodmask", g.data.Text("glodmask_morker"))
	default:
		return false
	}
	return true
}

// knife: när en varelse dyker upp kastar den som har en kastkniv den
// först, och varelsen tar en skada innan striden börjar.
func (g *Game) knife(p *Player, m *Monster) {
	if p.has("kastkniv") == nil {
		return
	}
	mt := g.data.monsterType(m.Type)
	// Kniven och träffen på samma kort (docs/utan-loggen.md).
	var said, ended string
	g.useItemWith(p, "kastkniv", func(text string) { said = text }, func(text string) { ended = text }, "varelse", mt.KortBestamd)
	g.itemLine(p, "kastkniv", strings.TrimSpace(said+" "+g.data.Text("kniv_traff", "varelse", mt.KortBestamd)+" "+ended))
	m.HP -= g.data.Monster.Spelarskada
	if m.HP <= 0 {
		g.defeat(p, m)
	}
}

// flute: den sövande flöjten låter den som drar ett vakna-kort dra om.
func (g *Game) flute(p *Player, i int) int {
	if c := g.data.card(g.deck[i]); c == nil || !c.Vaknar || !g.useItem(p, "flojt") {
		return i
	}
	return g.rng.IntN(len(g.deck))
}

// itemCard lägger föremålets spelkort, med namnet och vad det gör, och
// kortraden i loggen. lead är hur vandraren fick det (under en sten, två
// som fogades ihop) och står först på kortet (docs/historik/kort-och-loggen.md).
func (g *Game) itemCard(p *Player, t *ItemType, lead string) {
	text := t.Beskrivning
	if lead != "" {
		text = lead + " " + text
	}
	g.cardLog(p, gameCard{Slag: "foremal", Bild: cardImage(t.Bild, t.ID), Rubrik: t.Namn, Text: text})
}

// itemLeft är ett svagt kort för ett föremål man inte tar: väskan är full,
// eller Pilgrimen låter det ligga.
func (g *Game) itemLeft(p *Player, t *ItemType, text string) {
	g.lineCard(p, "foremal", cardImage(t.Bild, t.ID), t.Namn, text, "dim", true)
}

// itemLine är ett kort med föremålets bild och namn och text.
func (g *Game) itemLine(p *Player, id, text string) {
	if t := g.data.itemType(id); t != nil {
		g.lineCard(p, "foremal", cardImage(t.Bild, t.ID), t.Namn, text, "info", false)
		return
	}
	g.noticeTo(p, text, "info")
}

// curse: ett förbannat föremål visar sin baksida första gången den verkar.
func (g *Game) curse(p *Player, id string) bool {
	it := p.has(id)
	if it == nil {
		return false
	}
	if !it.cursed[id] {
		if it.cursed == nil {
			it.cursed = map[string]bool{}
		}
		it.cursed[id] = true
		if t := g.data.itemType(id); t != nil {
			text := pick(t.Forbannelse)
			g.cardLog(p, gameCard{Slag: "forbannelse", Bild: cardImage(t.Bild, t.ID), Rubrik: t.Namn, Text: text, Forbannad: true})
		}
	}
	return true
}

// itemGold är guldet föremålen i väskan är värda när vandraren kommer ut.
func (g *Game) itemGold(p *Player) int {
	n := 0
	for _, it := range p.items {
		if t := g.data.itemType(it.ID); t != nil {
			n += t.Varde
		}
	}
	return n
}

// dropAll: den som dör tappar sina föremål i rummet, åt den som kommer efter.
func (g *Game) dropAll(p *Player) {
	if len(p.items) == 0 || !g.inBounds(p.X, p.Y) {
		return
	}
	r := &g.rooms[p.Y][p.X]
	for _, it := range p.items {
		r.leaveItem(it)
	}
	p.items = nil
}

// leaveItem lägger föremålet it i rummet, med det det har varit med om:
// användningarna, rundorna och om det har vänt.
func (r *Room) leaveItem(it *Item) {
	r.items = append(r.items, it.ID)
	r.held = append(r.held, it)
}

// heldItem är ett föremål med id som någon har lämnat i rummet, eller nil.
func (r *Room) heldItem(id string) *Item {
	for _, it := range r.held {
		if it.ID == id {
			return it
		}
	}
	return nil
}

// ---- Föremål med två sidor (docs/tva-sidor.md) ----

// knifeMax är det mesta kniven som minns lägger till Kraft.
const knifeMax = 3

// ageItems räknar en runda till för föremålen i väskan, och vänder dem
// som ska vända: när avslöjandet når deras nivå eller när de har burits
// länge nog.
func (g *Game) ageItems(p *Player) {
	for _, it := range slices.Clone(p.items) {
		it.rounds++
		t := g.data.itemType(it.ID)
		if t == nil || it.turned {
			continue
		}
		if (t.VanderNiva > 0 && g.level >= t.VanderNiva) || (t.VanderRundor > 0 && it.rounds >= t.VanderRundor) {
			if it.ID == "agg" && !g.hatchRoom(p) {
				continue // ägget väntar på ett rum där ynglet kan krypa fram
			}
			g.turnItem(p, it, t)
		}
	}
}

// turnItem vänder föremålet: texten och kortet som när en förbannelse
// visar sig, och det som händer.
func (g *Game) turnItem(p *Player, it *Item, t *ItemType) {
	it.turned = true
	text := pick(t.Vander)
	g.cardLog(p, gameCard{Slag: "forbannelse", Bild: cardImage(t.Bild, t.ID), Rubrik: t.Namn, Text: text, Forbannad: true})
	if it.ID == "agg" {
		// Ägget kläcks: ett yngel kryper fram i rummet, och ägget är borta.
		g.dropItem(p, it)
		if mt := g.data.monsterType("yngel"); mt != nil && p.Status == statusIn && p.Cellar == 0 {
			g.addMonster(mt, p.X, p.Y)
			g.announceMonster(p)
		}
	}
}

// hatchRoom säger om ägget kan kläckas där p står: som när ett yngel
// kommer (händelsen yngel), inte i kammaren, en port, källarvalven eller
// där en varelse redan står.
func (g *Game) hatchRoom(p *Player) bool {
	return p.Status == statusIn && p.Cellar == 0 && g.inBounds(p.X, p.Y) &&
		!g.isChamber(p.X, p.Y) && g.cornerIndex(p.X, p.Y) < 0 && g.monsterAt(p.X, p.Y) == nil
}

// eggRoundsLeft är rundorna tills ägget i p:s väska kläcks, eller -1.
func (g *Game) eggRoundsLeft(p *Player) int {
	it := p.has("agg")
	t := g.data.itemType("agg")
	if it == nil || t == nil || it.turned || t.VanderRundor <= 0 {
		return -1
	}
	return max(0, t.VanderRundor-it.rounds)
}

// turnedItem svarar om vandraren bär föremålet id och det har vänt.
func (p *Player) turnedItem(id string) bool {
	it := p.has(id)
	return it != nil && it.ID == id && it.turned
}

// eyeWakes: när ormens öga har vänt lägger varje näve ett vakna-kort i
// leken, som den svarta pärlan.
func (g *Game) eyeWakes(p *Player) bool {
	return p.turnedItem("ormens_oga")
}

// knifeRemembers: den som bär kniven som minns och dödar blir starkare med
// den, högst knifeMax gånger. Första gången vänds kortet.
func (g *Game) knifeRemembers(p *Player) {
	it := p.has("kniv_minns")
	if it == nil || it.kills >= knifeMax {
		return
	}
	it.kills++
	if t := g.data.itemType(it.ID); t != nil && !it.turned {
		g.turnItem(p, it, t)
		return
	}
	g.itemLine(p, it.ID, g.data.Text("kniv_minns_mer", "kraft", strconv.Itoa(it.kills)))
}

// knifeScent är det kniven som minns lägger till varelsernas lynne.
func (g *Game) knifeScent(p *Player) int {
	if it := p.has("kniv_minns"); it != nil {
		return 10 * min(it.kills, knifeMax)
	}
	return 0
}

// glowing: glödmasken som har vänt lyser genom väskan, och ljuset lockar
// varelserna i rummet (lynne i monster.go).
func (g *Game) glowing(p *Player) bool {
	return p.turnedItem("glodmask")
}

// kraftMot är vandrarens Kraft mot en varelse: med glödmasken syns
// varelsen tydligt, och föremålens kraft_varelser läggs till.
func (g *Game) kraftMot(p *Player) int {
	n := g.kraft(p)
	for _, it := range p.items {
		if t := g.data.itemType(it.ID); t != nil {
			n += t.KraftVarelser
		}
	}
	return max(0, n)
}

// portGrace: när solen går ner håller porten sig öppen en runda till för
// den som bär timglaset. De andra är förlorade. Sant om vandringen ska
// fortsätta en runda.
func (g *Game) portGrace() bool {
	if g.graceUsed || !g.anyGracedInside() {
		return false
	}
	g.graceUsed = true
	for _, p := range g.players {
		if p == nil || p.Status != statusIn {
			continue
		}
		// Timglaset säger själv att solen står kvar för en, och bäraren
		// får ett stort kort, som solkortet (docs/smasakerna.md). Texten
		// står på kortet och i Din vandring, och kortraden i loggen
		// (docs/historik/kort-och-loggen.md).
		if g.useItemSay(p, "timglas", func(text string) {
			c := gameCard{Slag: "foremal", Bild: "timglas", Rubrik: g.data.Text("kort_timglas"), Text: text, Stor: true}
			g.sendCard(p, c)
			g.journeyCard(p, c)
		}) {
			continue
		}
		p.Status = statusLost
		g.chronicle("kronika_forlorad", "namn", p.Name)
		// Vandringen går vidare för den som bär timglaset, så den som blev
		// kvar får sitt sista kort nu, med kortraden i loggen, som den som
		// dör (endCard).
		g.endCard(p, gameCard{Slag: "forlorad", Bild: "sol", Rubrik: g.data.Text("kort_forlorad"), Text: g.data.Text("forlorad_du"), Stor: true})
	}
	return true
}

// anyGracedInside är sant när någon som är kvar inne bär timglaset.
func (g *Game) anyGracedInside() bool {
	for _, p := range g.players {
		if p != nil && p.Status == statusIn && p.has("timglas") != nil {
			return true
		}
	}
	return false
}
