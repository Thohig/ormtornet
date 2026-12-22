package main

import (
	"log"
	"math/rand/v2"
)

// Fröet: samma frö och samma drag ger samma rum, fällor, varelser och
// utfall. Tornet vet alltid vilket frö nästa vandring får, så att
// spelledaren kan se det, skriva in ett eget eller slumpa ett nytt på
// värdsidan (avsnittet Fröet). -fro ger det första.

// maxSeed är det största fröet som går att skriva in.
const maxSeed = 999999999

// randomSeed ger ett slumpat frö, 1–maxSeed.
func randomSeed() uint64 {
	return 1 + rand.Uint64()%maxSeed
}

// reseed ger tornet en ny slump med fröet seed.
func (g *Game) reseed(seed uint64) {
	g.seed = seed
	g.rng = rand.New(rand.NewPCG(seed, seed^0x9e3779b97f4a7c15))
	g.classRng = rand.New(rand.NewPCG(seed^0x3c6ef372, seed+0x1b873593a5a5a5a5))
	g.botRng = rand.New(rand.NewPCG(seed^0x5bd1e995, seed+0x2545f4914f6cdd1d))
}

// seedWandering tar nästa frö när en vandring börjar och slumpar ett nytt
// till vandringen efter.
func (g *Game) seedWandering() {
	seed := g.nextSeed
	if seed == 0 {
		seed = randomSeed()
	}
	// Ett frö från -fro räknas inte i annalerna (docs/missbruk.md, steg 5).
	g.ownSeed, g.nextOwnSeed, g.votedNext = g.nextOwnSeed, false, false
	// Rösten om fröet gäller en vandring; nästa gång i lobbyn börjar den om
	// (frovalet.go). Rösten om AI-spelarna står kvar.
	for _, p := range g.players {
		if p != nil {
			p.seedVote = 0
		}
	}
	g.nextSeed = randomSeed()
	g.reseed(seed)
	log.Printf("Vandringen börjar. Frö: %d (starta med -fro %d för samma torn)", seed, seed)
}

// towerForNext bygger ett nytt torn efter en vandring med nästa frö, så att
// också portarna blir desamma som när vandringen spelades förut.
func (g *Game) towerForNext() {
	g.reseed(g.nextSeed)
	g.newTower()
}
