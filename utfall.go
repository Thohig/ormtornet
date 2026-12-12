package main

// Utfallet: det som ett torn i molnet berättar för tornväktaren, om sitt
// läge och om vandringar som har tagit slut (docs/niva4.md, Från tornet
// till tornväktaren). Tornväktaren frågar genom uttaget, GET /moln/lage och
// GET /moln/utfall, så att det tål ett versionsbyte. Inget här har
// IP-adresser, nycklar eller fri text; namnen är de som tornet gav.

import (
	"math"
	"time"
)

// maxOutcomes är hur många vandringar tornet håller innan tornväktaren har
// hämtat dem. Fler än så tar bort de äldsta.
const maxOutcomes = 20

// outcomePerson är en vandrare i utfallet.
type outcomePerson struct {
	Name      string `json:"namn"`
	Slot      int    `json:"slot"`
	Class     string `json:"klass,omitempty"`
	Gold      int    `json:"guld"`
	Status    string `json:"status"`
	Title     string `json:"titel,omitempty"`
	Place     int    `json:"plats"`
	Human     bool   `json:"manniska"`
	AI        bool   `json:"ai,omitempty"` // AI:n spelade en del av vandringen
	Initiated bool   `json:"invigd,omitempty"`
}

// outcome är en vandring som har tagit slut, med reprisen.
type outcome struct {
	Time       time.Time       `json:"tid"`
	Seed       uint64          `json:"fro"`
	Difficulty string          `json:"svarighet"`
	Lang       string          `json:"sprak"`
	Rounds     int             `json:"rundor"`
	People     []outcomePerson `json:"vandrare"`
	Replay     *replayView     `json:"repris,omitempty"`
}

// towerStatus är tornets läge, för listan över öppna torn.
type towerStatus struct {
	Name       string `json:"namn,omitempty"` // tornets namn i salen
	Phase      string `json:"fas"`
	Humans     int    `json:"manniskor"`
	AI         int    `json:"ai"`
	Free       int    `json:"lediga"`
	Difficulty string `json:"svarighet"`
	DiffName   string `json:"svarighet_namn"` // på tornets språk
	Lang       string `json:"sprak"`
	Round      int    `json:"runda"`
	StartsIn   int    `json:"start_om,omitempty"` // sekunder tills ett kliv in-torn startar (klivin.go)
}

// noteOutcome skriver ner vandringen som just tog slut, när tornet körs i
// molnet. res är placeringen.
func (g *Game) noteOutcome(res []resultView) {
	if !g.keepOutcomes {
		return
	}
	titles := map[string]string{}
	for _, sp := range g.storyPeople {
		titles[sp.Name] = sp.Title
	}
	o := outcome{Time: time.Now().UTC(), Seed: g.seed, Difficulty: g.cfg.Difficulty, Lang: g.base.Lang,
		Rounds: g.round, Replay: g.replayDone}
	for _, r := range res {
		op := outcomePerson{Name: r.Name, Slot: r.Slot, Gold: r.Treasure, Status: r.Status,
			Title: titles[r.Name], Place: r.Place, AI: r.AI}
		if p := g.playerByName(r.Name); p != nil {
			op.Class = g.classID(p)
			op.Human = p.bot == nil
			op.Initiated = p.initiated
		}
		o.People = append(o.People, op)
	}
	g.outcomes = append(g.outcomes, o)
	if len(g.outcomes) > maxOutcomes {
		g.outcomes = g.outcomes[len(g.outcomes)-maxOutcomes:]
	}
}

// TakeOutcomes ger vandringarna som har tagit slut sedan förra gången, och
// glömmer dem.
func (g *Game) TakeOutcomes() []outcome {
	g.mu.Lock()
	defer g.mu.Unlock()
	list := g.outcomes
	g.outcomes = nil
	if list == nil {
		list = []outcome{}
	}
	return list
}

// Status ger tornets läge.
func (g *Game) Status() towerStatus {
	g.mu.Lock()
	defer g.mu.Unlock()
	n, bots := g.vandrare(), g.botCount()
	s := towerStatus{Phase: g.phase, Humans: n - bots, AI: bots, Free: max(0, maxPlayers-n),
		Difficulty: g.cfg.Difficulty, Lang: g.base.Lang, Round: g.round}
	if at := g.startAt(); !at.IsZero() && g.phase == phaseLobby {
		s.StartsIn = int(math.Ceil(time.Until(at).Seconds()))
	}
	if names := g.base.Tornnamn; g.cfg.TowerName >= 0 && len(names) > 0 {
		s.Name = names[g.cfg.TowerName%len(names)]
	}
	if d := g.base.difficulty(g.cfg.Difficulty); d != nil {
		s.DiffName = d.Namn
	}
	return s
}
