package main

// Kliv in-torn (docs/niva4.md, Kliv in): torn i molnet utan spelledare.
// Tornväktaren startar dem med -kliv-in. De har fasta inställningar, fylls
// upp med AI-spelare till fyra vandrare och startar självt när alla
// människor är redo, eller walkinWait efter att den första kom.

import "time"

// walkinCrowd är hur många vandrare AI-spelare fyller upp till.
const walkinCrowd = 4

// walkinWait är tiden från den första människan i lobbyn till starten. En
// variabel, så att testerna kan korta den.
var walkinWait = 30 * time.Second

// walkinSettings är kliv in-tornens inställningar; språket kommer från sidan.
func walkinSettings(lang string) Settings {
	return Settings{AI: 0, Franvaro: 2, Svarighet: "normal", Sprak: lang}
}

// walkinJoined körs när en människa har kommit in: AI-spelarna ger plats,
// och väntetiden börjar om den inte redan har gjort det.
func (g *Game) walkinJoined() {
	if !g.cfg.Walkin || g.phase != phaseLobby {
		return
	}
	g.syncBots(true)
	g.walkinArm()
	g.broadcastState()
}

// walkinArm startar väntetiden i lobbyn när det finns människor där, och
// stoppar den när alla har gått.
func (g *Game) walkinArm() {
	if !g.cfg.Walkin {
		return
	}
	if g.phase != phaseLobby || g.humansPresent() == 0 {
		g.walkinStop()
		return
	}
	if g.walkin != nil {
		return
	}
	g.deadline = time.Now().Add(walkinWait)
	var t *time.Timer
	t = time.AfterFunc(walkinWait, func() {
		g.mu.Lock()
		defer g.mu.Unlock()
		if g.walkin != t {
			return
		}
		g.walkin = nil
		if g.phase == phaseLobby && g.humansPresent() > 0 {
			g.begin()
		}
	})
	g.walkin = t
}

// walkinStop stoppar väntetiden.
func (g *Game) walkinStop() {
	if g.walkin != nil {
		g.walkin.Stop()
		g.walkin = nil
	}
}

// walkinEmptyEnd tar ett kliv in-torn tillbaka till lobbyn när alla
// människor har gått från slutet, så att det kan ta emot nya.
func (g *Game) walkinEmptyEnd() {
	if g.cfg.Walkin && g.phase == phaseEnd && g.humansPresent() == 0 {
		g.toLobby("")
	}
}
