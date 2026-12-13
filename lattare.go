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
		g.logTo(p, g.data.Text("kalla_full"), "dim")
		return
	}
	before := p.HP
	p.HP = min(g.maxHP(p), p.HP+r.spring)
	r.spring = 0
	text := g.data.Text("kalla_dricker", "liv", strconv.Itoa(p.HP-before))
	g.logTo(p, text, "syn")
	g.soundTo(p, "drick")
	if e := g.data.towerEvent("kalla"); e != nil {
		g.addCard(p, gameCard{Slag: "handelse", Bild: e.Bild, Rubrik: e.Rubrik, Text: text})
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
