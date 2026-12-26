package main

import "slices"

// AI-spelarna och händelserna mellan vandrarna (docs/smasakerna.md, steg
// 6): den som bär ormens blick söker upp en annan vandrare för att bli av
// med den, och den stridslystna jagar den som har ett pris på sig. AI:n
// vet bara var de andra är när den har sett dem, och minns det några
// rundor.

// botSeen är var AI:n senast såg en annan vandrare, vilken runda, och om
// det klingande guldet syntes på hen.
type botSeen struct {
	x, y, round int
	gold        bool
}

// botSeenRounds är hur länge AI:n litar på var den såg någon.
const botSeenRounds = 6

// botBold är stridslusten som räcker för att jaga den med ett pris på sig.
const botBold = 0.5

// botNoteOthers minns var AI:n ser de andra vandrarna den här rundan.
func (g *Game) botNoteOthers(p *Player, st *stateMsg) {
	if p.bot.seen == nil {
		p.bot.seen = map[int]botSeen{}
	}
	for _, o := range st.Players {
		if o.ID != p.ID && !o.Hidden && o.Status == statusIn && o.X >= 0 {
			p.bot.seen[o.ID] = botSeen{o.X, o.Y, g.round, slices.Contains(o.Marks, "guld")}
		}
	}
}

// botTowardSeen ger första steget mot där AI:n senast såg vandraren id,
// om det var nyss och den känner vägen dit.
func (g *Game) botTowardSeen(p *Player, bm *botMap, id int) (Dir, bool) {
	s, ok := p.bot.seen[id]
	if !ok || g.round-s.round > botSeenRounds || (s.x == p.X && s.y == p.Y) {
		return 0, false
	}
	want := func(q pos) bool { return q.x == s.x && q.y == s.y }
	return bm.toward(want, func(pos) int { return 0 })
}

// botShedGaze: med ormens blick går AI:n mot den vandrare den senast såg,
// men inte tillbaka till den som just gav den blicken.
func (g *Game) botShedGaze(p *Player, bm *botMap) (Dir, bool) {
	if g.gazeOn != p.ID || g.gazeRounds <= 1 {
		return 0, false
	}
	best, bestRound := 0, -1
	for _, o := range g.players { // i ordning, så att samma frö ger samma val
		if o == nil || o.ID == g.gazeFrom || o.Status != statusIn {
			continue
		}
		if s, ok := p.bot.seen[o.ID]; ok && s.round > bestRound {
			best, bestRound = o.ID, s.round
		}
	}
	if best == 0 {
		return 0, false
	}
	return g.botTowardSeen(p, bm, best)
}

// botHunt: den stridslystna går mot den som har ett pris på sig, och
// anfaller hen när de står i samma rum. Svarar med draget och vem.
func (g *Game) botHunt(p *Player, bm *botMap) (string, int, bool) {
	if g.bountyOn == 0 || g.bountyOn == p.ID || p.bot.pers.Stridslust < botBold || g.is(p, "pilgrim") {
		return "", 0, false
	}
	h := g.playerByID(g.bountyOn)
	if h == nil || h.Status != statusIn {
		return "", 0, false
	}
	if g.pvpStatus(p) == pvpYes && p.Dark == 0 { // i mörkret syns ingen
		for _, o := range g.foesHere(p) {
			if o == h {
				return actAttack, -h.ID, true
			}
		}
	}
	if !p.bot.seen[h.ID].gold {
		return "", 0, false // AI:n har inte sett att hen har guldet
	}
	if d, ok := g.botTowardSeen(p, bm, h.ID); ok {
		return dirLetter[d], 0, true
	}
	return "", 0, false
}
