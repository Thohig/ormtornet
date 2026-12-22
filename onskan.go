package main

// Önskan (docs/klassen-i-lobbyn.md): i lobbyn önskar varje människa en
// klass, och alla ser vad de andra önskar. När vandringen börjar fördelar
// tornet klasserna: den som ensam önskade en klass får den, en krock
// avgörs med lott, och den som förlorade eller inte önskade något får en
// klass som ingen har fått. AI-vandrarna får sina sist. Lotten dras ur
// vandringens frö, så samma frö och samma önskningar ger samma klasser.

// Wish sparar vandrarens önskan, ett klass-id, eller tar bort den med "".
func (g *Game) Wish(c *Client, id string) {
	p := c.player
	if p == nil || p.bot != nil || g.phase != phaseLobby || !g.cfg.Classes {
		return
	}
	if id != "" && g.data.class(id) == nil {
		return
	}
	if p.wish == id {
		return
	}
	p.wish = id
	g.soundTo(p, "val")
	g.broadcastState()
}

// wishOf är vandrarens önskan för de andra i lobbyn, eller "".
func (g *Game) wishOf(p *Player) string {
	if g.phase != phaseLobby || p.bot != nil {
		return ""
	}
	return p.wish
}

// wishCards är klasskorten i lobbyn, med ens egen önskan och hur många
// som önskar varje klass.
func (g *Game) wishCards(me *Player) []*classView {
	count := map[string]int{}
	for _, p := range g.players {
		if p != nil && p.bot == nil && p.present() && p.wish != "" {
			count[p.wish]++
		}
	}
	var cards []*classView
	for i := range g.data.Klasser {
		c := &g.data.Klasser[i]
		v := viewOfClass(c)
		v.Din = me.wish == c.ID
		v.Onskas = count[c.ID]
		cards = append(cards, v)
	}
	return cards
}

// grantWishes ger människorna de klasser de önskade, när vandringen
// börjar. Den som redan har en klass behåller den. Krockar avgörs med
// tornets slump; den som förlorade får veta vem som fick klassen
// (wishLost, för inträdeskortet).
func (g *Game) grantWishes() {
	if !g.cfg.Classes {
		return
	}
	for i := range g.data.Klasser {
		id := g.data.Klasser[i].ID
		var want []*Player
		for _, p := range g.players {
			if p != nil && p.bot == nil && p.classID == "" && p.wish == id {
				want = append(want, p)
			}
		}
		if len(want) == 0 {
			continue
		}
		// Klassen kan redan vara tagen, av någon som valde den på annat sätt.
		if o := g.takenClasses(want[0])[id]; o != nil {
			for _, p := range want {
				p.wishLost = o.Name
			}
			continue
		}
		win := want[0]
		if len(want) > 1 {
			win = want[g.classRng.IntN(len(want))]
		}
		g.chooseClass(win, id)
		for _, p := range want {
			if p != win {
				p.wishLost = win.Name
			}
		}
	}
}
