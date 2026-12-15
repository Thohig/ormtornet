package main

// Spela upp igen: tornet skriver ner varje runda vilka drag vandrarna
// gjorde, så att en vandring kan spelas om på den egna datorn och samma
// sak hända igen (docs/bygg-forst.md, punkt 3). Ett fel som någon såg en
// kväll går då att se igen, och en ändring i reglerna kan prövas på en
// vandring som verkligen spelades.
//
// Tornets slump (g.rng) beror bara på fröet och dragen. AI-spelarna väljer
// med en egen slump (g.botRng), eftersom de väljer när deras tidtagare går.
// Därför skrivs varje vandrares slutliga drag ner när rundan avgörs, också
// AI-spelarnas, och uppspelningen behöver ingen AI.
//
//	./ormtornet -torn-flaggor "-spara-drag /tmp/drag.json"   (go run . sparar)
//	./ormtornet -spela-om /tmp/drag.json
//
// I molnet står dragen i utfallet bredvid reprisen (fältet drag), och
// tornväktaren sparar dem i reprisens fil men lämnar inte ut dem
// (vaktare_repris.go). -spela-om läser både en sådan fil, packad eller inte,
// och en fil från -spara-drag.

import (
	"bytes"
	"compress/gzip"
	"encoding/json"
	"fmt"
	"io"
	"os"
	"strings"
	"time"
)

// moveLog är en hel vandring: det som behövs för att bygga samma torn med
// samma vandrare, och dragen runda för runda.
type moveLog struct {
	Version    string       `json:"version"` // tornets version (version.go)
	Rules      int          `json:"regler"`  // reglernas version (regelversion.go)
	Seed       uint64       `json:"fro"`
	Difficulty string       `json:"svarighet,omitempty"`
	SunMax     int          `json:"sol,omitempty"`
	PvP        string       `json:"pvp,omitempty"`
	Classes    bool         `json:"klasser,omitempty"`
	People     []movePerson `json:"vandrare"`
	Rounds     [][]move     `json:"rundor"`
	End        []moveEnd    `json:"slut,omitempty"`
}

// movePerson är en vandrare som den stod i lobbyn när vandringen började.
type movePerson struct {
	ID   int    `json:"id"`
	Slot int    `json:"slot"`
	Name string `json:"namn"`
	Wish string `json:"onskan,omitempty"`
	// Pers och Klasser: personligheten för en AI-spelare och klasserna den
	// vill ha, som avgör vilken klass den får. Tomma för en människa.
	Pers    string   `json:"ai,omitempty"`
	Klasser []string `json:"ai_klasser,omitempty"`
}

// move är en vandrares drag en runda, som det stod när rundan avgjordes.
type move struct {
	ID     int    `json:"id"`
	Act    string `json:"drag,omitempty"`
	Target int    `json:"mal,omitempty"` // vandraren ett anfall riktades mot
	AI     bool   `json:"ai,omitempty"`  // AI:n styrde en människas vandrare
}

// moveEnd är hur det gick för en vandrare, för att jämföra med uppspelningen.
type moveEnd struct {
	Name   string `json:"namn"`
	Status string `json:"status"`
	Gold   int    `json:"guld"`
	X      int    `json:"x"`
	Y      int    `json:"y"`
}

// startMoves börjar skriva ner en vandring. Den körs när vandringen börjar,
// efter fröet och före klasserna.
func (g *Game) startMoves() {
	ml := &moveLog{Version: version, Rules: g.base.Regler.Version, Seed: g.seed,
		Difficulty: g.cfg.Difficulty, SunMax: g.cfg.SunMax, PvP: g.cfg.PvP, Classes: g.cfg.Classes}
	for _, p := range g.players {
		if p == nil {
			continue
		}
		mp := movePerson{ID: p.ID, Slot: p.Slot, Name: p.Name, Wish: p.wish}
		if p.bot != nil && !p.takenOver && p.bot.pers != nil {
			mp.Pers = p.bot.pers.ID
			mp.Klasser = append([]string{}, p.bot.pers.Klasser...)
		}
		ml.People = append(ml.People, mp)
	}
	g.moves = ml
}

// noteMoves skriver ner rundans drag. Den körs först när rundan avgörs.
func (g *Game) noteMoves() {
	if g.moves == nil || g.phase != phasePlay {
		return
	}
	// Alla vandrare, också de som har gått ut eller dött: att AI:n styr en
	// människas vandrare spelar roll för solen (sunStep) också då.
	var round []move
	for _, p := range g.players {
		if p == nil {
			continue
		}
		m := move{ID: p.ID, Act: p.Action, AI: p.takenOver}
		if p.Action == actAttack {
			m.Target = p.target
		}
		round = append(round, m)
	}
	g.moves.Rounds = append(g.moves.Rounds, round)
}

// endMoves skriver ner hur det gick, och sparar vandringen i filen från
// -spara-drag.
func (g *Game) endMoves() {
	if g.moves == nil {
		return
	}
	g.moves.End = g.moveEnds()
	if g.cfg.MovesFile == "" {
		return
	}
	b, err := json.MarshalIndent(g.moves, "", " ")
	if err == nil {
		err = os.WriteFile(g.cfg.MovesFile, append(b, '\n'), 0o644)
	}
	if err != nil {
		fmt.Fprintf(os.Stderr, "Kunde inte spara dragen: %v\n", err)
	}
}

// moveEnds är hur det står till med varje vandrare.
func (g *Game) moveEnds() []moveEnd {
	var out []moveEnd
	for _, p := range g.players {
		if p != nil {
			out = append(out, moveEnd{Name: p.Name, Status: p.Status, Gold: p.Treasure, X: p.X, Y: p.Y})
		}
	}
	return out
}

// readMoveLog läser en vandring från -spara-drag, eller ett utfall från
// tornväktaren med dragen i, packat med gzip eller inte.
func readMoveLog(path string) (*moveLog, error) {
	b, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}
	if len(b) > 2 && b[0] == 0x1f && b[1] == 0x8b {
		zr, err := gzip.NewReader(bytes.NewReader(b))
		if err != nil {
			return nil, err
		}
		if b, err = io.ReadAll(zr); err != nil {
			return nil, err
		}
	}
	var wrap struct {
		Drag *moveLog `json:"drag"`
	}
	if err := json.Unmarshal(b, &wrap); err == nil && wrap.Drag != nil {
		return wrap.Drag, nil
	}
	ml := &moveLog{}
	if err := json.Unmarshal(b, ml); err != nil {
		return nil, err
	}
	if len(ml.People) == 0 {
		return nil, fmt.Errorf("%s har inga vandrare och inga drag", path)
	}
	return ml, nil
}

// replayMoves spelar vandringen ml en gång till med datan d och ger
// tornet som det står efteråt. out får en rad för varje vandrare och runda,
// eller inget om out är nil.
func replayMoves(d *Data, ml *moveLog, out io.Writer) (*Game, error) {
	cfg := Config{Seed: ml.Seed, Difficulty: ml.Difficulty, SunMax: ml.SunMax, PvP: ml.PvP,
		Classes: ml.Classes, MinPlayers: 1, TurnTime: time.Hour, Lang: langSv}
	g := NewGame(d, cfg)
	// Tornets och AI-spelarnas tidtagare väntar på låset och hinner aldrig
	// gå medan vandringen spelas här, och efteråt är vandringen slut.
	g.mu.Lock()
	defer g.mu.Unlock()
	byID := map[int]*Player{}
	pers := map[int]*Personality{}
	for _, mp := range ml.People {
		if mp.Slot < 0 || mp.Slot >= maxPlayers || g.players[mp.Slot] != nil {
			return nil, fmt.Errorf("vandraren %s har en plats som inte går: %d", mp.Name, mp.Slot)
		}
		p := &Player{ID: mp.ID, Name: mp.Name, Slot: mp.Slot, wish: mp.Wish}
		if mp.Pers != "" {
			ps := g.personality(mp.Pers)
			ps.Klasser = mp.Klasser
			p.bot = &botBrain{pers: ps}
		}
		pers[p.ID] = g.personality(mp.Pers)
		g.players[mp.Slot] = p
		g.nextID = max(g.nextID, p.ID)
		byID[p.ID] = p
		g.fitTower(p)
	}
	g.nextSeed, g.nextOwnSeed = ml.Seed, true
	g.startGame()
	for i, round := range ml.Rounds {
		if g.phase != phasePlay {
			return g, fmt.Errorf("vandringen tog slut efter %d rundor, men det finns %d", i, len(ml.Rounds))
		}
		for _, m := range round {
			p := byID[m.ID]
			if p == nil {
				return g, fmt.Errorf("runda %d: ingen vandrare med id %d", g.round, m.ID)
			}
			// En människa som AI:n tog över, eller som tog tillbaka sin vandrare.
			if p.takenOver != m.AI && (p.bot == nil || p.takenOver) {
				p.takenOver = m.AI
				p.bot = nil
				if m.AI {
					p.bot = &botBrain{pers: pers[p.ID]}
					p.aiPlayed = true
				}
			}
			p.Action, p.target = m.Act, m.Target
		}
		if out != nil {
			g.printMoves(out, round, byID)
		}
		g.resolve()
	}
	if out != nil {
		fmt.Fprintf(out, "\nEfter %d rundor (%s):\n", len(ml.Rounds), g.phase)
		for _, e := range g.moveEnds() {
			fmt.Fprintf(out, "  %-10s %-6s guld %3d  (%d,%d)\n", e.Name, e.Status, e.Gold, e.X, e.Y)
		}
	}
	return g, nil
}

// personality ger en kopia av AI-personligheten med id:t, eller den första.
func (g *Game) personality(id string) *Personality {
	list := g.data.AI.Personligheter
	if len(list) == 0 {
		return &Personality{}
	}
	ps := list[0]
	for _, o := range list {
		if o.ID == id {
			ps = o
		}
	}
	return &ps
}

// printMoves skriver rundans drag och hur vandrarna står före dem.
func (g *Game) printMoves(out io.Writer, round []move, byID map[int]*Player) {
	fmt.Fprintf(out, "Runda %d\n", g.round)
	for _, m := range round {
		p := byID[m.ID]
		if p.Status != statusIn {
			continue
		}
		act := m.Act
		if act == "" {
			act = "–"
		}
		extra := ""
		if m.AI {
			extra = "  (AI:n styr)"
		}
		fmt.Fprintf(out, "  %-10s (%d,%d) liv %d guld %3d  %s%s\n", p.Name, p.X, p.Y, p.HP, p.Treasure, act, extra)
	}
}

// diffMoveEnds jämför hur det gick med hur det gick när vandringen spelades.
func diffMoveEnds(want, got []moveEnd) []string {
	var diff []string
	if len(want) != len(got) {
		return []string{fmt.Sprintf("%d vandrare i slutet, men %d när den spelades", len(got), len(want))}
	}
	for i := range want {
		if want[i] != got[i] {
			diff = append(diff, fmt.Sprintf("%s: %+v, men %+v när den spelades", got[i].Name, got[i], want[i]))
		}
	}
	return diff
}

// runReplayMoves är -spela-om: spela vandringen i filen och säg om det gick
// som när den spelades.
func runReplayMoves(dataPath, path string, out io.Writer) error {
	ml, err := readMoveLog(path)
	if err != nil {
		return err
	}
	d, err := loadBilingual(dataPath)
	if err != nil {
		return err
	}
	if ml.Version != version {
		fmt.Fprintf(out, "OBS: vandringen spelades med tornets version %s, det här är %s.\n", ml.Version, version)
	}
	if ml.Rules != d.Regler.Version {
		fmt.Fprintf(out, "OBS: vandringen spelades med regler %d, data/ har regler %d. Det kan gå annorlunda.\n", ml.Rules, d.Regler.Version)
	}
	fmt.Fprintf(out, "Frö %d, %d vandrare, %d rundor.\n\n", ml.Seed, len(ml.People), len(ml.Rounds))
	g, err := replayMoves(d, ml, out)
	if err != nil {
		return err
	}
	if len(ml.End) == 0 {
		fmt.Fprintln(out, "\nVandringen tog inte slut när den spelades; det finns inget att jämföra med.")
		return nil
	}
	if diff := diffMoveEnds(ml.End, g.moveEnds()); len(diff) > 0 {
		fmt.Fprintln(out, "\nDet gick inte som när vandringen spelades:")
		fmt.Fprintln(out, "  "+strings.Join(diff, "\n  "))
		return fmt.Errorf("uppspelningen skiljer sig")
	}
	fmt.Fprintln(out, "\nDet gick som när vandringen spelades.")
	return nil
}
