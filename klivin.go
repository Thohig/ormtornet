package main

// Tornen i molnet (docs/utan-spelledare.md, docs/niva4.md, Kliv in): alla
// torn i molnet är likadana och har ingen spelledare. De har fasta
// inställningar, fylls upp med AI-spelare till fyra vandrare och väntar
// tills fler än hälften av människorna är redo (rosterna.go). En människa
// ensam är en majoritet.

// walkinCrowd är hur många vandrare AI-spelare fyller upp till.
const walkinCrowd = 4

// walkinDifficulty är alla tornens svårighet.
const walkinDifficulty = "normal"

// walkinSettings är tornens inställningar; språket kommer från sidan.
func walkinSettings(lang string) Settings {
	return Settings{AI: 0, Franvaro: 2, Svarighet: walkinDifficulty, Sprak: lang}
}

// walkinJoined körs när en människa har kommit in: AI-spelarna ger plats.
func (g *Game) walkinJoined() {
	if !g.cfg.Walkin || g.phase != phaseLobby {
		return
	}
	g.syncBots(true)
	g.broadcastState()
}

// walkinEmptyEnd tar tornet tillbaka till lobbyn när alla människor har
// gått från slutet, så att det kan ta emot nya.
func (g *Game) walkinEmptyEnd() {
	if g.cfg.Walkin && g.phase == phaseEnd && g.humansPresent() == 0 {
		g.toLobby("")
	}
}
