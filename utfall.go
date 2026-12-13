package main

// Utfallet: det som ett torn i molnet berättar för tornväktaren, om sitt
// läge och om vandringar som har tagit slut (docs/niva4.md, Från tornet
// till tornväktaren). Tornväktaren frågar genom uttaget, GET /moln/lage och
// GET /moln/utfall, så att det tål ett versionsbyte. Inget här har
// IP-adresser, nycklar eller fri text; namnen är de som tornet gav.

import (
	"crypto/rand"
	"math"
	"strconv"
	"strings"
	"time"
)

// maxOutcomes är hur många vandringar tornet håller innan tornväktaren har
// hämtat dem. Fler än så tar bort de äldsta.
const maxOutcomes = 20

// outcomePerson är en vandrare i utfallet.
type outcomePerson struct {
	Name   string `json:"namn"`
	Slot   int    `json:"slot"`
	Class  string `json:"klass,omitempty"`
	Gold   int    `json:"guld"`
	Status string `json:"status"`
	Title  string `json:"titel,omitempty"`
	Place  int    `json:"plats"`
	Human  bool   `json:"manniska"`
	AI     bool   `json:"ai,omitempty"` // AI:n spelade en del av vandringen
}

// outcome är en vandring som har tagit slut, med reprisen. ID är reprisens
// id, som tornväktaren sparar den under och som Dela reprisen ger en länk
// till (vaktare_repris.go).
type outcome struct {
	ID         string          `json:"id"`
	Tower      string          `json:"torn,omitempty"`   // tornets namn i salen
	Daily      string          `json:"dagens,omitempty"` // datumet, för dagens torn (dagens.go)
	Time       time.Time       `json:"tid"`
	Seed       uint64          `json:"fro,omitempty"`      // inte för dagens torn, så att dagens frö inte står i reprisen
	OwnSeed    bool            `json:"eget_fro,omitempty"` // spelledaren valde fröet; räknas inte i annalerna
	Difficulty string          `json:"svarighet"`
	Lang       string          `json:"sprak"`
	Rounds     int             `json:"rundor"`
	Rules      int             `json:"regler,omitempty"` // reglernas version (regelversion.go); saknas i utfall före 2026-12-13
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
	Daily      string `json:"dagens,omitempty"`   // datumet, för dagens torn (dagens.go)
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
	g.replayID = newReplayID()
	o := outcome{ID: g.replayID, Tower: g.towerName(), Daily: g.cfg.Daily, Time: time.Now().UTC(), Seed: g.seed, Difficulty: g.cfg.Difficulty, Lang: g.base.Lang,
		Rounds: g.round, Replay: g.replayDone, OwnSeed: g.ownSeed, Rules: g.base.Regler.Version}
	if g.cfg.Daily != "" {
		o.Seed = 0 // dagens frö ska inte gå att läsa ut ur reprisen (dagens.go)
	}
	for _, r := range res {
		op := outcomePerson{Name: r.Name, Slot: r.Slot, Gold: r.Treasure, Status: r.Status,
			Title: titles[r.Name], Place: r.Place, AI: r.AI}
		if p := g.playerByName(r.Name); p != nil {
			op.Class = g.classID(p)
			op.Human = p.bot == nil
		}
		o.People = append(o.People, op)
	}
	g.outcomes = append(g.outcomes, o)
	if len(g.outcomes) > maxOutcomes {
		g.outcomes = g.outcomes[len(g.outcomes)-maxOutcomes:]
	}
}

// towerName är tornets namn i salen, Torn 1, Torn 2 …, med båda språken,
// eller tomt utanför molnet (vaktare_nummer.go).
func (g *Game) towerName() string {
	if g.cfg.TowerName > 0 && g.base.Tornnamn != "" {
		return strings.ReplaceAll(g.base.Tornnamn, "{nr}", strconv.Itoa(g.cfg.TowerName))
	}
	return ""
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
		Difficulty: g.cfg.Difficulty, Lang: g.base.Lang, Round: g.round, Daily: g.cfg.Daily}
	if g.cfg.Daily != "" {
		s.Free = max(0, walkinCrowd-s.Humans) // AI-spelarna ger plats (dagens.go)
	} else if g.cfg.Walkin {
		s.Free = max(0, maxPlayers-s.Humans) // AI-spelarna ger plats (klivin.go)
	}
	if at := g.startAt(); !at.IsZero() && g.phase == phaseLobby {
		s.StartsIn = int(math.Ceil(time.Until(at).Seconds()))
	}
	s.Name = g.towerName()
	if d := g.base.difficulty(g.cfg.Difficulty); d != nil {
		s.DiffName = d.Namn
	}
	return s
}

// replayAlphabet och replayIDLength gör reprisens id: 12 tecken, så att
// reprisen inte går att gissa (docs/niva4.md, Delade repriser).
const (
	replayAlphabet = "abcdefghijklmnopqrstuvwxyz0123456789"
	replayIDLength = 12
)

// newReplayID ger ett slumpat id för en repris.
func newReplayID() string {
	b := make([]byte, replayIDLength)
	rand.Read(b)
	for i := range b {
		b[i] = replayAlphabet[int(b[i])%len(replayAlphabet)]
	}
	return string(b)
}

// validReplayID säger om id ser ut som ett id från newReplayID.
func validReplayID(id string) bool {
	if len(id) != replayIDLength {
		return false
	}
	for i := 0; i < len(id); i++ {
		c := id[i]
		if (c < 'a' || c > 'z') && (c < '0' || c > '9') {
			return false
		}
	}
	return true
}
