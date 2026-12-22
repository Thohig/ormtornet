package main

// Ormens värme (docs/bara-det-egna.md): ormens andetag känns i det egna
// rummet som värme i stenen, starkare ju närmare kammaren man står och
// utan riktning. Man letar genom att gå och känna efter. Det står bland
// det man ser på rumskortet (hereParts i here.go).

import "strings"

// warmReach är hur många rum bort från kammaren p känner värmen: två rum,
// och tre från nivå 2.
func (g *Game) warmReach(p *Player) int {
	r := 2
	if g.level >= 2 {
		r = 3
	}
	return r + g.warmBonus(p)
}

// warmBonus är hur många rum längre bort än andra p känner värmen:
// ormtjusaren ett rum (varme_langre i klassens värden), den som bär
// ormens öga två till (varme_langre i föremålets värden), och alla två
// till medan den varma vägen varar (varme_langre i händelsen).
func (g *Game) warmBonus(p *Player) int {
	n := int(g.classVal(p, "varme_langre", 0))
	if p.Skin > 0 {
		n += g.data.Leken.SkinnVarme // det ömsade skinnet (leken.go)
	}
	if g.warmRoadOn() {
		if e := g.data.towerEvent("varm"); e != nil {
			n += e.VarmeLangre
		}
	}
	for _, it := range p.items {
		if t := g.data.itemType(it.ID); t != nil {
			n += t.VarmeLangre
		}
	}
	return n
}

// warmth är hur varmt det är där p står: 1 när kammaren ligger bredvid, 2
// två rum bort och 3 längre bort men inom räckhåll, annars 0. Avståndet
// räknas i rum, rakt över, utan hänsyn till väggar och dörrar. I kammaren
// och i källarvalven känns ingen värme.
func (g *Game) warmth(p *Player) int {
	if p.Status != statusIn || p.Cellar > 0 || !g.inBounds(p.X, p.Y) {
		return 0
	}
	cx, cy := g.chamber()
	return warmAt(abs(p.X-cx)+abs(p.Y-cy), g.warmReach(p))
}

// warmAt är värmen d rum från kammaren för den som känner den reach rum.
func warmAt(d, reach int) int {
	if d < 1 || d > reach {
		return 0
	}
	return min(d, 3)
}

// warmPart är värmen som en del av rumskortet. Nyckeln har värmen i sig,
// så att en ändring står en stund under kortet som allt annat.
func (g *Game) warmPart(p *Player) (herePart, bool) {
	w := g.warmth(p)
	if w == 0 {
		return herePart{}, false
	}
	return herePart{key: "varme:" + itoa(w), kind: "annat", text: g.data.Text("har_varme_" + itoa(w)),
		gone: g.data.Text("har_varme_borta")}, true
}

// warmerAll: från nivå 2 når värmen längre ut, och alla inne utanför
// valven får veta det, utan riktning, på kortet Tornet förändras med
// raden om nivåbytet (changed, dealEchoes i reveal.go).
func (g *Game) warmerAll(changed map[*Player]string) {
	for p, line := range changed {
		if p.Cellar > 0 {
			continue
		}
		changed[p] = strings.TrimSpace(line + " " + g.data.Text("andetag_alla"))
	}
}

// warmObs är det en datorspelare kände i ett rum: värmen och hur långt den
// nådde då.
type warmObs struct{ w, reach int }

// feelWarmth låter datorspelarna minnas hur varmt det var där de står, och
// gissa var kammaren ligger av det, som en människa skulle göra.
func (g *Game) feelWarmth() {
	for _, p := range g.inside() {
		if p.bot == nil || p.Cellar > 0 || !g.inBounds(p.X, p.Y) {
			continue
		}
		if p.bot.warm == nil {
			p.bot.warm = map[pos]warmObs{}
		}
		p.bot.warm[pos{p.X, p.Y}] = warmObs{w: g.warmth(p), reach: g.warmReach(p)}
		g.botWarmHint(p)
	}
}

// botWarmHint: datorspelaren gissar att kammaren ligger i det närmaste rum
// som stämmer med allt den har känt. Har den inte känt någon värme än
// gissar den inget.
func (g *Game) botWarmHint(p *Player) {
	felt := false
	for _, o := range p.bot.warm {
		if o.w > 0 {
			felt = true
			break
		}
	}
	if !felt {
		return
	}
	best, bestD := pos{}, -1
	for y := range g.size {
		for x := range g.size {
			if !g.chamberMoved && p.known != nil && p.known[y][x] && g.rooms[y][x].Kind != "kammare" {
				// Ett rum den har varit i och som inte var kammaren. Har ormen
				// flyttat kan den ligga där nu, och bara värmen säger var.
				continue
			}
			ok := true
			for q, o := range p.bot.warm {
				if warmAt(abs(q.x-x)+abs(q.y-y), o.reach) != o.w {
					ok = false
					break
				}
			}
			if !ok {
				continue
			}
			if d := abs(p.X-x) + abs(p.Y-y); bestD < 0 || d < bestD {
				best, bestD = pos{x, y}, d
			}
		}
	}
	if bestD >= 0 {
		p.bot.hint, p.bot.hasHint = [2]int{best.x, best.y}, true
	}
}
