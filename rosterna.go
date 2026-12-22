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

// lobbyStill är hur länge en människa får stå still i lobbyn och slutet
// innan hen inte räknas i majoriteten (docs/missbruk.md, steg 4). Den som
// står still kan alltså inte hindra de andra från att börja. En variabel,
// så att testerna kan korta den.
var lobbyStill = 2 * time.Minute

// votes räknar vandrarna som är här, människorna, de som räknas i
// majoriteten (inte står still) och de som är redo.
func (g *Game) votes() (n, humans, active, ready int) {
	now := time.Now()
	for _, p := range g.players {
		if p == nil || !p.present() {
			continue
		}
		n++
		if p.bot == nil {
			humans++
			if p.Ready || !g.isStill(p, now) {
				active++
			}
			if p.Ready {
				ready++
			}
		}
	}
	return n, humans, active, ready
}

// isStill är sant när människan inte har gjort något sedan fasen började
// eller hen kom in, på lobbyStill.
func (g *Game) isStill(p *Player, now time.Time) bool {
	return now.Sub(later(p.lastDone, g.phaseSince)) >= lobbyStill
}

// later är den senare av två tider.
func later(a, b time.Time) time.Time {
	if a.After(b) {
		return a
	}
	return b
}

// setPhase byter fas och minns när.
func (g *Game) setPhase(phase string) {
	g.phase = phase
	g.phaseSince = time.Now()
}

// watchStill räknar rösterna igen när nästa människa som inte är redo blir
// stilla, om någon är redo, så att majoriteten kan räcka utan hen.
func (g *Game) watchStill() {
	if g.stillTimer != nil {
		g.stillTimer.Stop()
		g.stillTimer = nil
	}
	if g.phase != phaseLobby && g.phase != phaseEnd {
		return
	}
	now := time.Now()
	var next time.Time
	anyReady := false
	for _, p := range g.players {
		if p == nil || !p.present() || p.bot != nil {
			continue
		}
		if p.Ready {
			anyReady = true
			continue
		}
		if g.isStill(p, now) {
			continue
		}
		if at := later(p.lastDone, g.phaseSince).Add(lobbyStill); next.IsZero() || at.Before(next) {
			next = at
		}
	}
	if !anyReady || next.IsZero() {
		return
	}
	var t *time.Timer
	t = time.AfterFunc(time.Until(next)+10*time.Millisecond, func() {
		g.mu.Lock()
		defer g.mu.Unlock()
		if g.stillTimer != t {
			return
		}
		g.stillTimer = nil
		g.recount()
	})
	g.stillTimer = t
}

// majority är sant när fler än hälften av människorna är redo.
func majority(ready, humans int) bool { return humans > 0 && 2*ready > humans }

// voteCount startar nedräkningen när en majoritet av dem som räknas
// (active) är redo, och stoppar den när det inte längre finns någon.
func (g *Game) voteCount(ready, active int) {
	if !majority(ready, active) {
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
			g.noticeTo(p, g.data.Text(key, "sek", strconv.Itoa(int(voteWait.Seconds()))), "info")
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
		n, _, active, ready := g.votes()
		if n >= g.leastPlayers() && majority(ready, active) {
			g.launch()
		} else {
			// Den som stod still gjorde något under nedräkningen: vakta
			// tills hen står still igen, annars räknar ingen om.
			g.watchStill()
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

// recount räknar rösterna igen när någon har kommit eller gått, eller har
// stått still, så att nedräkningen stannar om det inte längre är en
// majoritet och börjar om det har blivit en. Ändras nedräkningen skickas
// läget igen, så att sidorna räknar som tornet. Den svarar sant om nästa
// fas började.
func (g *Game) recount() bool {
	if g.phase != phaseLobby && g.phase != phaseEnd {
		return false
	}
	before := g.vote
	if g.checkStart() {
		return true
	}
	if g.vote != before {
		g.broadcastState()
	}
	return false
}

// stopLostVote stoppar nedräkningen när den som gick tog majoriteten med
// sig. Den startar aldrig något: det väntar på den som laddar om sidan
// (startAfterLeave).
func (g *Game) stopLostVote() {
	if _, _, active, ready := g.votes(); g.vote != nil && !majority(ready, active) {
		g.voteStop()
	}
}

// startAt är när vandringen (eller nästa torn) börjar av sig självt, när
// tornet räknar ner, eller noll.
func (g *Game) startAt() time.Time {
	var at time.Time
	if g.vote != nil {
		at = g.voteAt
	}
	return at
}
