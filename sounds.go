package main

// Spåren i rummet. Det som händer i ett annat rum hörs inte
// (docs/bara-det-egna.md), men färska fotspår i det egna rummet syns.

import "slices"

// hearTo låter o höra text. Under rundan samlas ljuden på kortet Ljud
// genom väggarna (heardCard i here.go), en gång var; annars blir de ett
// eget sådant kort. Den som är ute eller död hör dem inte.
func (g *Game) hearTo(o *Player, text, class string) {
	if o == nil || text == "" {
		return
	}
	if g.hearing {
		if !slices.Contains(o.heard, text) {
			o.heard = append(o.heard, text)
		}
		return
	}
	if o.Status == statusIn {
		g.cardLog(o, gameCard{Slag: "ljud", Bild: "ljud", Rubrik: g.data.Text("kort_ljud"), Text: text})
	}
}

// nextTo ger riktningen från o till rummet (x, y) när o står i ett grannrum.
func (g *Game) nextTo(o *Player, x, y int) (Dir, bool) {
	if o.Status != statusIn || o.Cellar > 0 {
		return 0, false
	}
	for d := North; d <= West; d++ {
		if o.X+dirDX[d] == x && o.Y+dirDY[d] == y {
			return d, true
		}
	}
	return 0, false
}

// noticeTrail berättar för p om färska spår i rummet den just kom in i.
func (g *Game) noticeTrail(p *Player) {
	if p.Status != statusIn || p.Cellar > 0 || p.Dark > 0 {
		return
	}
	room := &g.rooms[p.Y][p.X]
	t := room.trail
	rounds := g.data.Regler.SparRundor
	if t.by == 0 || t.by == p.ID || rounds <= 0 || g.round-t.round > rounds {
		return
	}
	for _, o := range g.players {
		if o != nil && o.ID == t.by && o.Status == statusIn && o.X == p.X && o.Y == p.Y {
			return // den som lämnade spåren står här, och då ser man den
		}
	}
	// Spåren står med ljuden på kortet Ljud genom väggarna (hearTo).
	if room.HasExit && room.Exit == t.dir {
		g.hearTo(p, g.data.Text("spar_ut"), "dim")
	} else {
		g.hearTo(p, g.data.Text("spar", "riktning", g.data.Riktningar[t.dir]), "dim")
	}
}

// hornToward är väderstrecket från (fx, fy) mot (tx, ty), som ett av orden
// under "horn" i texter.json.
func (g *Game) hornToward(fx, fy, tx, ty int) string {
	// Samma ordning som "horn": nordväst, nordöst, sydväst, sydöst, norr, söder, väster, öster.
	idx := map[[2]int]int{{-1, -1}: 0, {1, -1}: 1, {-1, 1}: 2, {1, 1}: 3, {0, -1}: 4, {0, 1}: 5, {-1, 0}: 6, {1, 0}: 7}[[2]int{sign(tx - fx), sign(ty - fy)}]
	return g.data.Horn[idx]
}
