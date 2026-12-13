package main

// Lobbyn vid tornets fot (docs/lobbyn.md): det spelarsidan visar om tornet
// innan vandringen börjar.

// lobbyView är tornets namn från salen, svårigheten och hur många rundor
// solen räcker. Namnet är tomt utanför molnet.
// I molnet också hur många AI-spelare som är med och högst kan vara det,
// för rösten om dem (klivin.go).
type lobbyView struct {
	Torn      string `json:"torn,omitempty"`
	Svarighet string `json:"svarighet,omitempty"`
	SolRundor int    `json:"solRundor"`
	AIRost    bool   `json:"aiRost,omitempty"`  // människorna röstar om AI-spelarna
	FroRost   bool   `json:"froRost,omitempty"` // människorna röstar om fröet (frovalet.go)
	Fro       uint64 `json:"fro,omitempty"`     // fröet som fler än hälften har röstat på
	AI        int    `json:"ai"`
	AIMax     int    `json:"aiMax"`
}

func (g *Game) lobbyView() *lobbyView {
	v := &lobbyView{Torn: g.towerName(), SolRundor: g.sunMax, AIRost: g.cfg.Walkin,
		AI: g.botCount(), AIMax: max(0, maxPlayers-g.humansPresent()),
		FroRost: g.seedVoting(), Fro: g.votedSeed()}
	if d := g.base.difficulty(g.cfg.Difficulty); d != nil {
		v.Svarighet = d.Namn
	}
	return v
}
