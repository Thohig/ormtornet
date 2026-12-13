package main

// Lobbyn vid tornets fot (docs/lobbyn.md): det spelarsidan visar om tornet
// innan vandringen börjar.

// lobbyView är tornets namn från salen, svårigheten och hur många rundor
// solen räcker. Namnet är tomt utanför molnet.
type lobbyView struct {
	Torn      string `json:"torn,omitempty"`
	Svarighet string `json:"svarighet,omitempty"`
	SolRundor int    `json:"solRundor"`
}

func (g *Game) lobbyView() *lobbyView {
	v := &lobbyView{Torn: g.towerName(), SolRundor: g.sunMax}
	if d := g.base.difficulty(g.cfg.Difficulty); d != nil {
		v.Svarighet = d.Namn
	}
	return v
}
