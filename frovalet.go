package main

// Fröet som människorna röstar om i lobbyn (docs/lobbyn.md): var och en
// kan skriva in ett frö, och när fler än hälften av människorna har röstat
// på samma frö får vandringen det. Samma frö och samma antal vandrare ger
// samma torn, så den som vill spela ett torn igen kan göra det. En sådan
// vandring räknas inte i annalerna, som ett frö från -fro (seed.go). I
// slutet står vandringens frö, utom i Dagens torn.

// VoteSeed är människans röst om fröet, 0 för ingen röst. Den gäller bara
// i lobbyn i molnet, och inte i Dagens torn.
func (g *Game) VoteSeed(c *Client, seed int) {
	p := c.player
	if p == nil || p.bot != nil || !g.seedVoting() || g.phase != phaseLobby || seed < 0 || seed > maxSeed {
		return
	}
	p.seedVote = uint64(seed)
	g.soundTo(p, "val")
	if !g.checkStart() {
		g.broadcastState()
	}
}

// seedVoting är sant när människorna får rösta om fröet.
func (g *Game) seedVoting() bool {
	return g.cfg.Walkin && g.cfg.Daily == ""
}

// votedSeed är fröet som fler än hälften av människorna som är här har
// röstat på, eller 0.
func (g *Game) votedSeed() uint64 {
	if !g.seedVoting() {
		return 0
	}
	count := map[uint64]int{}
	humans := 0
	for _, p := range g.players {
		if p == nil || p.bot != nil || !p.present() {
			continue
		}
		humans++
		if p.seedVote != 0 {
			count[p.seedVote]++
		}
	}
	for s, n := range count {
		if majority(n, humans) {
			return s
		}
	}
	return 0
}

// applySeedVote ger nästa vandring det frö som människorna har röstat på,
// och bygger tornet med det, när vandringen ska börja (begin). Utan en
// majoritet får den ett slumpat frö som vanligt.
func (g *Game) applySeedVote() {
	s := g.votedSeed()
	switch {
	case s != 0:
		if !g.votedNext {
			g.randomNext, g.votedNext = g.nextSeed, true
		}
		g.nextSeed, g.nextOwnSeed = s, true
		g.towerForNext()
	case g.votedNext:
		g.nextSeed, g.nextOwnSeed, g.votedNext = g.randomNext, false, false
		g.towerForNext()
	}
}

// seedVoteOf är människans röst om fröet i lobbyn, eller 0.
func (g *Game) seedVoteOf(p *Player) uint64 {
	if !g.seedVoting() || g.phase != phaseLobby || p.bot != nil {
		return 0
	}
	return p.seedVote
}
