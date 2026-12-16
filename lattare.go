package main

// Händelserna som gör vägen till kammaren lite lättare
// (docs/lattare-handelser.md): källan, fällorna som somnar, fällorna som
// visar sig och den varma vägen. Händelserna själva står i
// tornhandelser.go.

import "strconv"

// ---- Källan ----

// drinkSpring: den som går in i ett rum med en källa dricker, om hen har
// liv att vinna. Annars porlar källan kvar åt den som kommer efter.
func (g *Game) drinkSpring(p *Player) {
	r := &g.rooms[p.Y][p.X]
	if r.spring <= 0 || p.Status != statusIn || p.Cellar > 0 {
		return
	}
	if p.HP >= g.maxHP(p) {
		g.answerNext(p, g.data.Text("kalla_full"), "dim")
		return
	}
	before := p.HP
	p.HP = min(g.maxHP(p), p.HP+r.spring)
	r.spring = 0
	text := g.data.Text("kalla_dricker", "liv", strconv.Itoa(p.HP-before))
	g.soundTo(p, "drick")
	g.cardLog(p, gameCard{Slag: "handelse", Bild: "kalla", Rubrik: g.data.DeckText("rubrik_kallan"), Text: text})
	g.chronicle("kronika_kalla", "namn", p.Name)
}

// ---- Fällorna somnar ----

// trapsAsleep är sant de rundor fällorna sover: den som går in i ett nytt
// rum med en fälla hör den klicka, men inget händer, och fällan är borta.
func (g *Game) trapsAsleep() bool {
	return g.phase == phasePlay && g.round <= g.trapsSleep
}

// ---- Fällorna visar sig ----

// trapSeers är de som får se nästa fälla i tid: inne, utanför valven, och
// som inte redan väntar på en.
func (g *Game) trapSeers() []*Player {
	var w []*Player
	for _, p := range g.inside() {
		if p.Cellar == 0 && !p.trapSight {
			w = append(w, p)
		}
	}
	return w
}

// sightOfTrap: den som har fått se nästa fälla i tid kliver förbi den, en
// gång (docs/bara-det-egna.md). Texten går till say, så att den står på
// fällans kort.
func (g *Game) sightOfTrap(p *Player, t *Trap, say func(string)) bool {
	if !p.trapSight {
		return false
	}
	p.trapSight = false
	say(g.data.Text("visar_forbi", "falla", t.Kort))
	return true
}

// ---- Den varma vägen ----

// warmFeelers är de som känner golvet bli varmt: inne, utanför valven och
// inte i kammaren.
func (g *Game) warmFeelers() []*Player {
	var w []*Player
	for _, p := range g.inside() {
		if p.Cellar == 0 && !g.isChamber(p.X, p.Y) {
			w = append(w, p)
		}
	}
	return w
}

// warmRoadOn är sant de rundor den varma vägen varar.
func (g *Game) warmRoadOn() bool {
	return g.phase == phasePlay && g.round < g.warmRoad
}

// ---- Gången mot kammaren ----

// passage är en vandrare och en dörr som kan öppna sig från hens rum åt
// kammarens håll.
type passage struct {
	p *Player
	d Dir
}

// passageSpots är vägg åt kammarens håll från rummen där någon står, där
// en ny dörr kan öppna sig: inte i valven eller kammaren, och inte mot en
// port eller ett rasat rum.
func (g *Game) passageSpots() []passage {
	cx, cy := g.chamber()
	var spots []passage
	for _, p := range g.inside() {
		if p.Cellar > 0 || g.isChamber(p.X, p.Y) {
			continue
		}
		r := &g.rooms[p.Y][p.X]
		for d := North; d <= West; d++ {
			nx, ny := p.X+dirDX[d], p.Y+dirDY[d]
			if r.Doors[d] || !g.inBounds(nx, ny) || abs(nx-cx)+abs(ny-cy) >= abs(p.X-cx)+abs(p.Y-cy) {
				continue
			}
			if n := &g.rooms[ny][nx]; n.blocked > 0 || g.cornerIndex(nx, ny) >= 0 || (n.Revealed && n.Kind == "ingang") {
				continue
			}
			spots = append(spots, passage{p, d})
		}
	}
	return spots
}

// openPassage öppnar dörren: rummet bakom byggs om ingen har sett in i det.
func (g *Game) openPassage(s passage) {
	nx, ny := s.p.X+dirDX[s.d], s.p.Y+dirDY[s.d]
	g.reveal(nx, ny)
	g.rooms[s.p.Y][s.p.X].Doors[s.d] = true
	g.rooms[ny][nx].Doors[s.d.Opp()] = true
}

// ---- Varelsen drar sig undan ----

// wearyMonster är en varelse som någon har stridit mot i minst rundor
// rundor i rad, till och med den här, och ett rum ingen har gått i där
// den kan ta vägen: ett rum som finns, utan vandrare eller varelse, inte
// en port eller kammaren.
func (g *Game) wearyMonster(rounds int) (*Monster, int, int, bool) {
	var ms []*Monster
	for _, m := range g.monsters {
		// Striden pågår: någon stred mot den den här rundan eller förra,
		// och står kvar i rummet.
		if m.lastFight >= g.round-1 && m.fightRounds >= rounds && g.playerIn(m.X, m.Y) {
			ms = append(ms, m)
		}
	}
	if len(ms) == 0 {
		return nil, 0, 0, false
	}
	var spots []pos
	for y := range g.size {
		for x := range g.size {
			r := &g.rooms[y][x]
			if r.Revealed && !r.Walked && r.Kind == "rum" && g.cornerIndex(x, y) < 0 && !g.isChamber(x, y) &&
				g.monsterAt(x, y) == nil && !g.playerIn(x, y) {
				spots = append(spots, pos{x, y})
			}
		}
	}
	if len(spots) == 0 {
		return nil, 0, 0, false
	}
	s := spots[g.rng.IntN(len(spots))]
	return ms[g.rng.IntN(len(ms))], s.x, s.y, true
}

// monsterWithdraws flyttar varelsen m till rummet (x, y). Striden är slut,
// och varelsen har kvar sina sår.
func (g *Game) monsterWithdraws(m *Monster, x, y int) {
	m.X, m.Y = x, y
	m.fightRounds, m.lastFight = 0, 0
	m.did, m.hit = "", false
}
