package main

// Varslen. Från nivå 2 är varannan ledtråd ett varsel: tornet förråder ett
// rum som ingen har varit i, två eller tre steg från vandraren. Rummets kort
// dras ur rummens lek när varslet ges (leken.go), och det blir så när någon
// går in. Varslet säger aldrig var kammaren ligger.

import (
	"strings"
)

// omenNote är ett varsel som har getts i vandringen.
type omenNote struct {
	X, Y  int
	What  string // "falla:id", "varelse:id", "kort:slag" eller "tomt"
	To    string // vandraren som fick det
	Round int
}

// rollOmen drar rummets kort ur rummens lek redan när varslet ges, och
// bestämmer vilken varelse eller fälla det blir: "varelse:id", "falla:id",
// "kort:slag" för ett kort som inte är en fara, eller "tomt".
func (g *Game) rollOmen(x, y int) string {
	card := g.drawRoomCard(func(c string) bool { return isDanger(c) && g.nextToPort(x, y) })
	switch card {
	case cardMonster:
		if t := g.randomMonsterType(); t != nil {
			return "varelse:" + t.ID
		}
	case cardTrap:
		if t := g.randomTrap(); t != nil {
			return "falla:" + t.ID
		}
	case cardEmpty:
	default:
		return "kort:" + card
	}
	return "tomt"
}

// fulfilOmen gör det varslet lovade när rummet byggs.
func (g *Game) fulfilOmen(r *Room, x, y int) {
	kind, id, _ := strings.Cut(r.omen, ":")
	switch kind {
	case "falla":
		r.Event = id
	case "varelse":
		if t := g.data.monsterType(id); t != nil && g.monsterAt(x, y) == nil {
			g.addMonster(t, x, y)
		}
	case "kort":
		r.card = id
	case "tomt":
		r.card = cardEmpty
	}
}

// omenRoom väljer ett rum som ingen har varit i, två eller tre steg från p,
// som inte är en port eller kammaren och inte redan har ett varsel.
func (g *Game) omenRoom(p *Player) (int, int, bool) {
	var cands [][2]int
	for y := range g.size {
		for x := range g.size {
			d := abs(x-p.X) + abs(y-p.Y)
			if d < 2 || d > 3 {
				continue
			}
			r := &g.rooms[y][x]
			if r.Revealed || r.omen != "" {
				continue
			}
			if _, fixed := g.fixedDoors(x, y); fixed {
				continue
			}
			cands = append(cands, [2]int{x, y})
		}
	}
	if len(cands) == 0 {
		return 0, 0, false
	}
	c := cands[g.rng.IntN(len(cands))]
	return c[0], c[1], true
}

// dealOmens ger varje vandrare i tornet ett varsel om sin omgivning. Den som
// inte har något rum att få varsel om får en vanlig ledtråd. AI-spelarna
// minns varslen och går helst runt det som väntar (docs/modigare-ai.md,
// steg 4).
func (g *Game) dealOmens() {
	g.dealOmensTo(func(*Player) bool { return true })
}

// dealOmensTo ger ett varsel till var och en som who säger ja till.
func (g *Game) dealOmensTo(who func(*Player) bool) {
	v := &g.data.Avslojande.Varsel
	for _, p := range g.players {
		if p == nil || p.Status != statusIn || !who(p) {
			continue
		}
		x, y, ok := g.omenRoom(p)
		if !ok || p.Cellar > 0 {
			g.dealCluesTo(g.data.Avslojande.Ledtradar, "ledtrad", "info", func(o *Player) bool { return o == p })
			continue
		}
		r := &g.rooms[y][x]
		r.omen = g.rollOmen(x, y)
		kind, id, _ := strings.Cut(r.omen, ":")
		list := v.Tomt
		switch kind {
		case "falla":
			list = v.Fallor[id]
		case "varelse":
			list = v.Varelser[id]
		}
		dist := abs(x-p.X) + abs(y-p.Y)
		avstand := ""
		if i := dist - 2; i >= 0 && i < len(v.Avstand) {
			avstand = v.Avstand[i]
		}
		text := strings.NewReplacer("{avstand}", avstand, "{riktning}", g.data.Horn[hornIndex(x-p.X, y-p.Y)]).Replace(pick(list))
		// Varslet står på kortet och i Din vandring, och kortraden i loggen
		// (docs/historik/kort-och-loggen.md).
		c := gameCard{Slag: "varsel", Bild: "varsel", Rubrik: g.data.Text("kort_varsel"), Text: text}
		g.sendCard(p, c)
		g.journeyCard(p, c)
		g.omens = append(g.omens, omenNote{X: x, Y: y, What: r.omen, To: p.Name, Round: g.round})
		if p.bot != nil {
			if p.bot.omens == nil {
				p.bot.omens = map[pos]string{}
			}
			p.bot.omens[pos{x, y}] = kind
		}
	}
}

// hornIndex är väderstrecket åt (dx, dy), som index i horn.
func hornIndex(dx, dy int) int {
	return map[[2]int]int{{-1, -1}: 0, {1, -1}: 1, {-1, 1}: 2, {1, 1}: 3, {0, -1}: 4, {0, 1}: 5, {-1, 0}: 6, {1, 0}: 7}[[2]int{sign(dx), sign(dy)}]
}
