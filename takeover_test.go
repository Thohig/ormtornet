package main

import (
	"encoding/json"
	"strings"
	"testing"
	"time"
)

// twoPlaying startar en vandring med Alva och Bo.
func twoPlaying(t *testing.T, absentRounds int) (*Game, *Client, *Client) {
	t.Helper()
	g := testGame(t)
	g.cfg.AbsentRounds = absentRounds
	a, b := testClient(), testClient()
	g.Join(a, "Alva")
	g.Join(b, "Bo")
	g.Ready(a)
	g.Ready(b)
	if g.phase != phasePlay {
		t.Fatal("vandringen startade inte")
	}
	return g, a, b
}

func TestAITakesOverAfterRounds(t *testing.T) {
	g, a, b := twoPlaying(t, 2)
	bo := b.player
	g.Leave(b) // Bo går i runda 1
	g.Act(a, actWait, 0)
	if g.round != 2 || bo.takenOver {
		t.Fatalf("runda %d, övertagen %v: för tidigt", g.round, bo.takenOver)
	}
	g.Act(a, actWait, 0)
	if g.round != 3 || !bo.takenOver || bo.bot == nil {
		t.Fatalf("runda %d: AI:n tog inte över Bo efter två rundor", g.round)
	}

	// Bo kommer tillbaka och får sina steg.
	b2 := testClient()
	g.Join(b2, "Bo")
	if b2.player != bo || bo.bot != nil || bo.takenOver || bo.client != b2 {
		t.Fatal("Bo fick inte tillbaka sin vandrare")
	}
}

// Rundorna då tornet styrde står i Din vandring, med märket.
func TestTakenOverRoundsInJourney(t *testing.T) {
	g, a, b := twoPlaying(t, 2)
	bo := b.player
	g.Leave(b)
	for range 4 {
		g.Act(a, actWait, 0)
	}
	if !bo.takenOver {
		t.Fatal("AI:n tog inte över Bo")
	}
	// Tornet väljer Bos drag, och rundan avgörs.
	round := g.round
	g.mu.Lock()
	g.botAct(bo, round)
	g.mu.Unlock()
	if g.round == round {
		t.Fatal("rundan avgjordes inte")
	}
	tower := 0
	for _, r := range bo.journal {
		if r.Tower {
			tower++
		}
	}
	if tower == 0 {
		t.Fatalf("Din vandring har inga rundor då tornet styrde: %+v runda %d", bo.journal, g.round)
	}
}

func TestNoTakeOverWhenOff(t *testing.T) {
	g, a, b := twoPlaying(t, 0)
	bo := b.player
	g.Leave(b)
	for range 4 {
		g.Act(a, actWait, 0)
	}
	if bo.takenOver {
		t.Fatal("AI:n tog över fast inställningen var av")
	}
}

// takeOverNow låter AI:n ta över vandraren på en gång, som när hen har
// varit borta i flera rundor.
func takeOverNow(g *Game, p *Player) bool {
	g.mu.Lock()
	defer g.mu.Unlock()
	if !g.canTakeOver(p) {
		return false
	}
	g.takeOver(p)
	return true
}

func TestTakeOverNow(t *testing.T) {
	g, a, b := twoPlaying(t, 0)
	if takeOverNow(g, a.player) {
		t.Fatal("AI:n tog över en spelare som är här")
	}
	bo := b.player
	g.Leave(b)
	if !takeOverNow(g, bo) || !bo.takenOver {
		t.Fatal("AI:n tog inte över")
	}
	if takeOverNow(g, bo) {
		t.Fatal("AI:n tog över två gånger")
	}
}

func TestTakenOverAtEndAndNextTower(t *testing.T) {
	g, _, b := twoPlaying(t, 0)
	bo := b.player
	g.Leave(b)
	takeOverNow(g, bo)
	g.endGame()
	if bo.takenOver || bo.bot != nil {
		t.Fatal("AI:n släppte inte Bo när vandringen var slut")
	}
	found := false
	for _, r := range g.results() {
		if r.Name == "Bo" && r.AI {
			found = true
		}
	}
	if !found {
		t.Fatal("resultatet visar inte att AI:n spelade åt Bo")
	}
	if !g.ForceStart() {
		t.Fatal("nästa vandring startade inte")
	}
	for _, p := range g.players {
		if p != nil && p.Name == "Bo" {
			t.Fatal("Bo, som aldrig kom tillbaka, är med i nästa vandring")
		}
	}
}

// En AI-spelare som har planerat ett drag får inte krascha tornet när
// människan kommer tillbaka innan draget hinner väljas.
func TestHandBackBeforeBotActs(t *testing.T) {
	g, _, b := twoPlaying(t, 0)
	bo := b.player
	g.Leave(b)
	if !takeOverNow(g, bo) {
		t.Fatal("AI:n tog inte över Bo")
	}
	round := g.round
	g.Join(testClient(), "Bo")
	if bo.bot != nil {
		t.Fatal("Bo fick inte tillbaka sin vandrare")
	}
	g.mu.Lock()
	defer g.mu.Unlock()
	g.botAct(bo, round) // timern från övertagandet löser ut
	if bo.Action != "" {
		t.Fatalf("en AI som inte finns valde %q åt Bo", bo.Action)
	}
}

// När ingen människa är ansluten väntar tornet, så att rundorna inte rusar
// i väg. Det fortsätter när någon kommer tillbaka.
func TestTowerWaitsWhenAllAreGone(t *testing.T) {
	g, a, b := twoPlaying(t, 1)
	g.Leave(a)
	if g.paused {
		t.Fatal("tornet väntade fast Bo är kvar")
	}
	g.Leave(b)
	if !g.paused {
		t.Fatal("tornet väntar inte när alla har gått")
	}
	g.Join(testClient(), "Bo")
	if g.paused {
		t.Fatal("tornet fortsatte inte när Bo kom tillbaka")
	}
	if left := time.Until(g.deadline); left <= 0 {
		t.Fatal("rundan fick ingen tid kvar")
	}
}

// Den som är kvar men står still i två rundor får AI:n som styr, och tar
// tillbaka sina steg med nästa drag.
func TestAITakesOverStandingStill(t *testing.T) {
	g, a, b := twoPlaying(t, 2)
	bo := b.player
	g.Act(a, actWait, 0)
	g.resolve() // tiden går ut, Bo valde inget
	if g.round != 2 || bo.takenOver {
		t.Fatalf("runda %d, övertagen %v: för tidigt", g.round, bo.takenOver)
	}
	g.Act(a, actWait, 0)
	g.resolve()
	if g.round != 3 || !bo.takenOver || bo.bot == nil || bo.client != b {
		t.Fatalf("runda %d: AI:n tog inte över Bo som stod still", g.round)
	}
	g.Act(b, actWait, 0)
	if bo.takenOver || bo.bot != nil || bo.still != 0 {
		t.Fatal("Bo fick inte tillbaka sina steg med sitt drag")
	}
}

// Den som väljer Vänta har valt ett drag, och räkningen börjar om.
func TestWaitIsNotStandingStill(t *testing.T) {
	g, a, b := twoPlaying(t, 2)
	bo := b.player
	g.Act(a, actWait, 0)
	g.resolve() // Bo står still
	g.Act(a, actWait, 0)
	g.Act(b, actWait, 0) // Bo väntar
	g.Act(a, actWait, 0)
	g.resolve() // Bo står still igen
	if bo.takenOver || bo.still != 1 {
		t.Fatalf("övertagen %v, stod still %d rundor: Vänta räknades inte som ett drag", bo.takenOver, bo.still)
	}
}

func TestNoTakeOverStandingStillWhenOff(t *testing.T) {
	g, a, b := twoPlaying(t, 0)
	for range 4 {
		g.Act(a, actWait, 0)
		g.resolve()
	}
	if b.player.takenOver {
		t.Fatal("AI:n tog över fast inställningen var av")
	}
}

// Den som stod still och väljer ett drag får kortet Dina steg igen bland
// rundans kort, en gång. Skickades det för sig ersattes det av rundans kort
// innan det syntes, när alla andra var AI-spelare.
func TestStepsBackAmongRoundCards(t *testing.T) {
	g, a, b := twoPlaying(t, 2)
	bo := b.player
	g.mu.Lock()
	g.takeOver(bo)
	g.mu.Unlock()
	round := g.round
	g.Act(a, actWait, 0)
	drain(b)
	g.Act(b, actWait, 0)
	if bo.takenOver || g.round != round+1 {
		t.Fatalf("Bo fick inte sina steg, eller rundan avgjordes inte (runda %d)", g.round)
	}
	rubrik := g.data.Text("kort_ai_tillbaka")
	count := func() (alone, among int) {
		for _, raw := range drain(b) {
			var m struct {
				T    string          `json:"t"`
				Kort json.RawMessage `json:"kort"`
			}
			if json.Unmarshal(raw, &m) != nil || !strings.Contains(string(m.Kort), rubrik) {
				continue
			}
			switch m.T {
			case "kort":
				alone++
			case "runda":
				among++
			}
		}
		return
	}
	if alone, among := count(); alone != 0 || among != 1 {
		t.Fatalf("Dina steg igen: %d för sig och %d bland rundans kort", alone, among)
	}
	g.Act(a, actWait, 0)
	g.Act(b, actWait, 0)
	if alone, among := count(); alone+among != 0 {
		t.Fatal("kortet kom en gång till")
	}
}
