package main

// Det AI-spelaren hör och går efter (docs/modigare-ai.md, steg 3): guldet
// ur sprickan, den glömda packningen, kistan med två lås och klirret från
// den som bär mest. Som med den dödes guld (guld.go) vet AI:n bara åt
// vilket håll det låg, alltså tornets del, om den inte stod nära.

// botLure är något AI-spelaren har hört och kan gå efter.
type botLure struct {
	x, y   int    // rummet, om AI:n stod högst botLureNear rum bort; annars -1
	region string // tornets del
	kind   string // händelsens id: guld, packning, kista, klirrar eller kalla
	round  int

	// Om AI:n går dit (1), inte går (-1) eller inte har bestämt sig (0), och
	// rummen den har stått i sedan den hörde det.
	chase   int
	checked map[pos]bool
}

// botLureNear är hur nära AI:n ska ha stått för att veta vilket rum det var.
const botLureNear = 2

// botLureKinds är händelserna AI:n går efter.
var botLureKinds = map[string]bool{"guld": true, "klirrar": true, "kalla": true}

// botHears: AI-spelaren p hörde händelsen id i rummet (x, y).
func (g *Game) botHears(p *Player, id string, x, y int) {
	if p.bot == nil || !botLureKinds[id] || !g.inBounds(x, y) {
		return
	}
	l := botLure{x: -1, y: -1, region: g.data.region(x, y, g.size), kind: id, round: g.round}
	if abs(x-p.X)+abs(y-p.Y) <= botLureNear {
		l.x, l.y = x, y
	}
	p.bot.lures = append(p.bot.lures, l)
}

// botLureAt är sant om AI:n har hört något i just rummet (x, y), som när
// slagrutan drog dit, och inte har bestämt sig för att låta bli.
func (g *Game) botLureAt(p *Player, x, y int) bool {
	if p.bot == nil {
		return false
	}
	for _, l := range p.bot.lures {
		if l.x == x && l.y == y && l.chase >= 0 && l.kind != "kalla" && g.round-l.round <= botChaseRounds {
			return true
		}
	}
	return false
}

// botBlocked: AI-spelaren gick in i väggen av ett rasat rum, och minns det
// lika länge som raset varar.
func (g *Game) botBlocked(p *Player, x, y int) {
	if p.bot == nil {
		return
	}
	if p.bot.blocked == nil {
		p.bot.blocked = map[pos]int{}
	}
	p.bot.blocked[pos{x, y}] = g.round + g.rooms[y][x].blocked
}

// botLureWanted är chansen att AI:n går efter det den hörde: guldlusten för
// guld och föremål, och stridslusten för den rike, dubbelt så stor när det
// står ett pris på hen.
func (g *Game) botLureWanted(p *Player, l *botLure) float64 {
	pers := p.bot.pers
	if l.kind == "klirrar" {
		if g.bountyOn != 0 {
			return min(1, 2*pers.Stridslust)
		}
		return pers.Stridslust
	}
	return pers.Guldlust
}

// botTowardLure ger första steget mot något AI:n har hört, om den vill dit
// och har liv och tid.
func (g *Game) botTowardLure(p *Player, bm *botMap, st *stateMsg, plenty bool) (Dir, bool) {
	here := pos{p.X, p.Y}
	var target *botLure
	for i := range p.bot.lures {
		l := &p.bot.lures[i]
		if l.chase < 0 || l.kind == "kalla" {
			continue
		}
		if l.checked == nil {
			l.checked = map[pos]bool{}
		}
		l.checked[here] = true
		if g.round-l.round > botChaseRounds || (l.x == p.X && l.y == p.Y) {
			l.chase = -1
			continue
		}
		if l.chase == 0 {
			l.chase = -1
			if g.botRng.Float64() < g.botLureWanted(p, l) {
				l.chase = 1
			}
		}
		if l.chase > 0 && target == nil {
			target = l
		}
	}
	if target == nil || !plenty || st.HP*2 < st.MaxHP {
		return 0, false
	}
	want := func(q pos) bool {
		if until, ok := p.bot.blocked[q]; ok && g.round < until {
			return false
		}
		if target.x >= 0 {
			return q.x == target.x && q.y == target.y
		}
		return !target.checked[q] && g.data.region(q.x, q.y, g.size) == target.region
	}
	d, ok := bm.toward(want, func(pos) int { return 0 })
	if !ok {
		target.chase = -1 // ingen väg dit som AI:n känner till
	}
	return d, ok
}

// botTowardSpring ger första steget mot källan AI:n har hört porla, så
// länge den har liv att vinna. Källan går före vägen hem, för det är dit
// den skadade ska (lattare.go).
func (g *Game) botTowardSpring(p *Player, bm *botMap, st *stateMsg) (Dir, bool) {
	if st.HP >= st.MaxHP {
		return 0, false
	}
	for i := range p.bot.lures {
		l := &p.bot.lures[i]
		if l.kind != "kalla" || l.chase < 0 || l.x < 0 {
			continue
		}
		if g.round-l.round > botChaseRounds || (l.x == p.X && l.y == p.Y) || g.rooms[l.y][l.x].spring == 0 {
			l.chase = -1
			continue
		}
		want := func(q pos) bool { return q.x == l.x && q.y == l.y }
		if d, ok := bm.toward(want, func(pos) int { return 0 }); ok {
			return d, true
		}
		l.chase = -1 // ingen väg dit som AI:n känner till
	}
	return 0, false
}
