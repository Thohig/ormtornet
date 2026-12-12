package main

// Rösterna (docs/salen.md, När vandringen börjar): Redo är en röst. När
// alla människor är redo börjar vandringen genast. När fler än hälften är
// det räknar tornet ner voteWait, så att de andra hinner, och sedan följer
// de som inte var redo med. AI-spelarna har inga röster.

import (
	"strconv"
	"time"
)

// voteWait är nedräkningen när en majoritet är redo. En variabel, så att
// testerna kan korta den.
var voteWait = 10 * time.Second

// votes räknar vandrarna som är här, människorna och de som är redo.
func (g *Game) votes() (n, humans, ready int) {
	for _, p := range g.players {
		if p == nil || !p.present() {
			continue
		}
		n++
		if p.bot == nil {
			humans++
			if p.Ready {
				ready++
			}
		}
	}
	return n, humans, ready
}

// majority är sant när fler än hälften av människorna är redo.
func majority(ready, humans int) bool { return humans > 0 && 2*ready > humans }

// voteCount startar nedräkningen när en majoritet är redo, och stoppar den
// när det inte längre finns någon.
func (g *Game) voteCount(ready, humans int) {
	if !majority(ready, humans) {
		g.voteStop()
		return
	}
	if g.vote != nil {
		return
	}
	g.voteAt = time.Now().Add(voteWait)
	key := "majoritet_redo"
	if g.phase == phaseEnd {
		key = "majoritet_nytt"
	}
	for _, p := range g.players {
		if p != nil && p.client != nil {
			g.logTo(p, g.data.Text(key, "sek", strconv.Itoa(int(voteWait.Seconds()))), "info")
		}
	}
	var t *time.Timer
	t = time.AfterFunc(voteWait, func() {
		g.mu.Lock()
		defer g.mu.Unlock()
		if g.vote != t {
			return
		}
		g.vote = nil
		if g.phase != phaseLobby && g.phase != phaseEnd {
			return
		}
		n, humans, ready := g.votes()
		if n >= g.cfg.MinPlayers && majority(ready, humans) {
			g.launch()
		} else {
			g.broadcastState()
		}
	})
	g.vote = t
}

// voteStop stoppar nedräkningen.
func (g *Game) voteStop() {
	if g.vote != nil {
		g.vote.Stop()
		g.vote = nil
	}
}

// recount räknar rösterna igen när någon har kommit, så att nedräkningen
// stannar om det inte längre är en majoritet.
func (g *Game) recount() {
	if g.phase == phaseLobby || g.phase == phaseEnd {
		g.checkStart()
	}
}

// startAt är när vandringen (eller nästa torn) börjar av sig självt: den
// närmaste av nedräkningen och kliv in-tornets väntetid, eller noll.
func (g *Game) startAt() time.Time {
	var at time.Time
	if g.vote != nil {
		at = g.voteAt
	}
	if g.walkin != nil && g.phase == phaseLobby && (at.IsZero() || g.deadline.Before(at)) {
		at = g.deadline
	}
	return at
}
