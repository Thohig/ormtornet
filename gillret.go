package main

// Gillret: en fälla man lägger själv (docs/bygg-forst.md, punkt 6). Den
// som bär gillret och väntar (mellanslag) i ett vanligt rum utan varelse, fälla
// eller gillra gillrar det där, och föremålet är förbrukat, som alla
// föremål av sig självt. Fällan är en av de vanliga, lottad ur fröet, och
// slår till på den som går in i rummet härnäst, vem det än är, utom den som
// gillrade. Medan fällorna sover (lattare.go) sover gillret också, och
// ligger kvar. Rummet ska ha minst två dörrar. Hen ser den på sin karta och
// får veta när den slår igen, och åt vilket håll.

// snare är ett gillrat rum: fällan och vem som gillrade den.
type snare struct {
	trap string
	by   int // vandrarens id
}

// laySnare gillrar en fälla där p väntar, om p bär gillret och rummet går.
func (g *Game) laySnare(p *Player) {
	if !g.canSnare(p) {
		return
	}
	r := &g.rooms[p.Y][p.X]
	t := g.snareTrap()
	if t == nil {
		return
	}
	if !g.useItem(p, "gillret", "falla", t.Kort) {
		return
	}
	r.snare = snare{trap: t.ID, by: p.ID}
}

// snareTrap lottar fällan för ett gillra. Klockan, som tar av allas sol,
// går inte att gillra.
func (g *Game) snareTrap() *Trap {
	for range 8 {
		if t := g.randomTrap(); t != nil && t.ID != "klocka" {
			return t
		}
	}
	return g.data.trap("fallgaller")
}

// springSnare låter gillret i rummet slå till mot p, som just gick in.
func (g *Game) springSnare(p *Player) {
	r := &g.rooms[p.Y][p.X]
	s := r.snare
	if s.trap == "" || s.by == p.ID || g.trapsAsleep() {
		return // sover fällorna ligger gillret kvar tills någon går in efteråt
	}
	r.snare = snare{}
	t := g.data.trap(s.trap)
	if t == nil {
		return
	}
	owner := g.playerByID(s.by)
	g.snareLine = g.data.Text("gillrad_har")
	g.trigger(p, t, 0)
	g.snareLine = ""
	if owner == nil {
		return
	}
	g.chronicle("kronika_gillret", "namn", owner.Name, "offer", p.Name, "falla", t.Kort)
	if owner.Status == statusIn && owner.Cellar == 0 {
		text := g.data.Text("gillret_slog", "falla", t.Kort, "riktning", g.hornToward(owner.X, owner.Y, p.X, p.Y))
		if owner.X == p.X && owner.Y == p.Y {
			text = g.data.Text("gillret_slog_har", "falla", t.Kort)
		}
		g.lineCard(owner, "falla", "gillret", g.data.Text("kort_gillret"), text, "info", false)
	}
}

// canSnare säger om p kan gillra en fälla där hen står: hen bär gillret,
// och rummet är ett vanligt rum utan varelse, fälla eller gillra, med minst
// två dörrar, så att någon annan kan komma in.
func (g *Game) canSnare(p *Player) bool {
	if p.has("gillret") == nil || p.Status != statusIn || p.Cellar > 0 {
		return false
	}
	r := &g.rooms[p.Y][p.X]
	if r.Kind != "rum" || r.Event != "" || r.snare.trap != "" || g.monsterAt(p.X, p.Y) != nil {
		return false
	}
	doors := 0
	for _, d := range r.Doors {
		if d {
			doors++
		}
	}
	return doors >= 2
}
