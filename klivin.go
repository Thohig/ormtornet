package main

// Tornen i molnet (docs/utan-spelledare.md, docs/niva4.md, Kliv in): alla
// torn i molnet är likadana och har ingen spelledare. De har fasta
// inställningar, fylls upp med AI-spelare till fyra vandrare och väntar
// tills fler än hälften av människorna är redo (rosterna.go). En människa
// ensam är en majoritet.
//
// Människorna i lobbyn röstar om hur många AI-spelare som ska vara med,
// som de röstar Redo. En röst gäller vandrarna i allt: den som röstar på
// två AI när hen är ensam vill ha tre vandrare. Tornet tar mitten av
// rösterna (den lägre när de är jämnt många), så att en människa som kommer
// in alltid tar en AI-spelares plats. Tornets storlek följer antalet
// (fitTower). Ingen röst ger fyra vandrare.

import "slices"

// walkinCrowd är hur många vandrare AI-spelare fyller upp till när ingen
// har röstat.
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

// aiCrowd är hur många vandrare tornet ska ha med AI-spelarna: mitten av
// rösterna från människorna som är här, eller walkinCrowd.
func (g *Game) aiCrowd() int {
	var votes []int
	for _, p := range g.players {
		if p != nil && p.bot == nil && p.present() && p.aiVote > 0 {
			votes = append(votes, p.aiVote)
		}
	}
	if len(votes) == 0 {
		return walkinCrowd
	}
	slices.Sort(votes)
	return min(maxPlayers, votes[(len(votes)-1)/2])
}

// aiWanted är hur många AI-spelare som ska vara med just nu.
func (g *Game) aiWanted() int {
	return max(0, g.aiCrowd()-g.humansPresent())
}

// VoteAI är människans röst om hur många AI-spelare som ska vara med, n
// räknat med de människor som är här nu. Den gäller bara i lobbyn.
func (g *Game) VoteAI(c *Client, n int) {
	p := c.player
	if p == nil || p.bot != nil || !g.cfg.Walkin || g.phase != phaseLobby {
		return
	}
	humans := g.humansPresent()
	p.aiVote = humans + max(0, min(n, maxPlayers-humans))
	g.soundTo(p, "val")
	g.syncBots(true)
	if !g.checkStart() {
		g.broadcastState()
	}
}

// aiVoteOf är det människans röst betyder nu, i AI-spelare, eller nil om
// hen inte har röstat.
func (g *Game) aiVoteOf(p *Player) *int {
	if !g.cfg.Walkin || g.phase != phaseLobby || p.bot != nil || p.aiVote == 0 {
		return nil
	}
	n := max(0, p.aiVote-g.humansPresent())
	return &n
}
