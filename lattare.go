package main

// Händelserna som gör vägen till kammaren lite lättare
// (docs/lattare-handelser.md): källan, fällorna som somnar och fällorna
// som visar sig. Händelserna själva står i tornhandelser.go.

import "strconv"

// ---- Källan ----

// springSpot är den inne som har minst liv kvar, utanför valven och med
// liv att vinna, och ett rum nära hen där källan kan porla fram: högst
// avstand dörrar bort genom rum som finns, inte hens eget rum, kammaren,
// en port eller ett rum med en varelse, en annan vandrare eller en källa.
// Lika lite liv avgörs av slumpen.
func (g *Game) springSpot() (*Player, int, int, bool) {
	e := g.data.towerEvent("kalla")
	if e == nil {
		return nil, 0, 0, false
	}
	var low []*Player
	for _, p := range g.inside() {
		if p.Cellar > 0 || p.HP >= g.maxHP(p) {
			continue
		}
		switch {
		case len(low) == 0 || p.HP < low[0].HP:
			low = []*Player{p}
		case p.HP == low[0].HP:
			low = append(low, p)
		}
	}
	if len(low) == 0 {
		return nil, 0, 0, false
	}
	p := low[g.rng.IntN(len(low))]
	far := max(1, e.Avstand)
	start := pos{p.X, p.Y}
	dist := map[pos]int{start: 0}
	queue := []pos{start}
	var near []pos
	best := 0
	for len(queue) > 0 {
		c := queue[0]
		queue = queue[1:]
		if dist[c] >= far {
			continue
		}
		r := &g.rooms[c.y][c.x]
		for d := North; d <= West; d++ {
			n := pos{c.x + dirDX[d], c.y + dirDY[d]}
			if !r.Doors[d] || !g.inBounds(n.x, n.y) {
				continue
			}
			if _, seen := dist[n]; seen {
				continue
			}
			nr := &g.rooms[n.y][n.x]
			if !nr.Revealed || nr.blocked > 0 {
				continue
			}
			dist[n] = dist[c] + 1
			queue = append(queue, n)
			if nr.Kind != "rum" || nr.spring > 0 || g.monsterAt(n.x, n.y) != nil || g.playerIn(n.x, n.y) {
				continue
			}
			// Närmast först: källan ska ligga där hen hinner dit.
			switch {
			case len(near) == 0 || dist[n] < best:
				near, best = []pos{n}, dist[n]
			case dist[n] == best:
				near = append(near, n)
			}
		}
	}
	if len(near) == 0 {
		return nil, 0, 0, false
	}
	s := near[g.rng.IntN(len(near))]
	return p, s.x, s.y, true
}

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
	if e := g.data.towerEvent("kalla"); e != nil {
		g.cardLog(p, gameCard{Slag: "handelse", Bild: e.Bild, Rubrik: e.Rubrik, Text: text})
	} else {
		g.lineCard(p, "handelse", "kalla", "", text, "syn", false)
	}
	g.chronicle("kronika_kalla", "namn", p.Name)
}

// ---- Fällorna somnar ----

// trapsAsleep är sant de rundor fällorna sover: den som går in i ett nytt
// rum med en fälla hör den klicka, men inget händer, och fällan är borta.
func (g *Game) trapsAsleep() bool {
	return g.phase == phasePlay && g.round <= g.trapsSleep
}

// ---- Fällorna visar sig ----

// hiddenTraps är rummen bakom dörrarna från vandraren p där en fälla
// väntar och inget tecken syns än.
func (g *Game) hiddenTraps(p *Player) []pos {
	if p.Status != statusIn || p.Cellar > 0 {
		return nil
	}
	var traps []pos
	r := &g.rooms[p.Y][p.X]
	for d := North; d <= West; d++ {
		nx, ny := p.X+dirDX[d], p.Y+dirDY[d]
		if !r.Doors[d] || !g.inBounds(nx, ny) {
			continue
		}
		n := &g.rooms[ny][nx]
		if n.Revealed && n.Event != "" && n.Mark == "" {
			traps = append(traps, pos{nx, ny})
		}
	}
	return traps
}

// unwalkedDoors är rummen bakom dörrarna från vandraren p som ingen har
// gått in i. De kanske inte finns än: ett rum skapas först när någon ser in
// i det eller går dit.
func (g *Game) unwalkedDoors(p *Player) []pos {
	if p.Status != statusIn || p.Cellar > 0 {
		return nil
	}
	var rooms []pos
	r := &g.rooms[p.Y][p.X]
	for d := North; d <= West; d++ {
		nx, ny := p.X+dirDX[d], p.Y+dirDY[d]
		if r.Doors[d] && g.inBounds(nx, ny) && !g.rooms[ny][nx].Walked {
			rooms = append(rooms, pos{nx, ny})
		}
	}
	return rooms
}

// trapsCanShow säger om Fällorna visar sig kan hända: någon inne har en
// fälla utan tecken bakom en dörr, eller ett rum bakom en dörr som ingen
// har gått in i och där en fälla kan vänta.
func (g *Game) trapsCanShow() bool {
	if g.anyHiddenTrap() {
		return true
	}
	for _, p := range g.inside() {
		if len(g.unwalkedDoors(p)) > 0 {
			return true
		}
	}
	return false
}

// revealBehindDoors skapar rummen bakom allas dörrar, som när Kartritaren
// ser in i dem: innehållet bestäms nu, men rummen kommer inte med på
// någons karta (peekNeighbors i classes.go).
func (g *Game) revealBehindDoors() {
	for _, p := range g.inside() {
		for _, q := range g.unwalkedDoors(p) {
			g.reveal(q.x, q.y)
		}
	}
}

// anyHiddenTrap säger om någon inne har en fälla utan tecken bakom en av
// sina dörrar.
func (g *Game) anyHiddenTrap() bool {
	for _, p := range g.inside() {
		if len(g.hiddenTraps(p)) > 0 {
			return true
		}
	}
	return false
}

// showTraps ger fällorna bakom allas dörrar sina tecken. Rummen kommer med
// på kartan hos den som står bredvid, och fällan väntar fortfarande på den
// som går in. AI-spelarna går runt dem som runt ett varsel om en fälla.
func (g *Game) showTraps() {
	seen := map[*Player][]pos{}
	for _, p := range g.inside() {
		seen[p] = g.hiddenTraps(p)
	}
	for p, traps := range seen {
		for _, q := range traps {
			r := &g.rooms[q.y][q.x]
			if t := g.data.trap(r.Event); t != nil {
				r.Mark = t.Tecken
			}
			p.known[q.y][q.x] = true
			if p.bot != nil {
				if p.bot.omens == nil {
					p.bot.omens = map[pos]string{}
				}
				p.bot.omens[q] = "falla"
			}
		}
	}
}

// ---- Den varma vägen ----

// warmFeelers är de som känner golvet bli varmt: inne, utanför valven och
// inte i kammaren. Bara före nivå 2, då andetagen börjar höras för alla.
func (g *Game) warmFeelers() []*Player {
	if g.level >= 2 {
		return nil
	}
	var w []*Player
	for _, p := range g.inside() {
		if p.Cellar == 0 && !g.isChamber(p.X, p.Y) {
			w = append(w, p)
		}
	}
	return w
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
