package main

import "time"

// Frånvarande vandrare: när en människa har lämnat mitt i en vandring kan en
// AI-spelare ta över vandraren, med dess plats, skatt, liv och tillstånd.
// Kommer människan tillbaka med samma namn får den genast tillbaka sina steg.
// Detsamma gäller den som är kvar men står still, utan att välja något drag,
// i lika många rundor; den får tillbaka sina steg med nästa drag.

// canTakeOver är sant för en vandrare vars människa är borta och som
// fortfarande har något att göra i tornet.
func (g *Game) canTakeOver(p *Player) bool {
	return g.phase == phasePlay && p != nil && p.client == nil && p.bot == nil &&
		p.Status == statusIn
}

func (g *Game) takeOver(p *Player) {
	pers := g.data.AI.Personligheter
	if len(pers) == 0 {
		return
	}
	p.bot = &botBrain{pers: &pers[p.Slot%len(pers)]}
	p.takenOver = true
	p.stepsBack = false
	p.aiPlayed = true
	p.still = 0
	if p.client != nil {
		g.nowCard(p, gameCard{Slag: "ai", Rubrik: g.data.Text("kort_ai"), Text: g.data.Text("stilla_tar_over")})
	}
	g.scheduleBot(p)
}

// autoTakeOver körs när en runda börjar och låter AI:n ta över dem som har
// varit borta, eller stått still, i så många hela rundor som spelledaren har valt.
func (g *Game) autoTakeOver() {
	if g.cfg.AbsentRounds <= 0 {
		return
	}
	for _, p := range g.players {
		if g.canTakeOver(p) && p.awayRound > 0 && g.round-p.awayRound >= g.cfg.AbsentRounds {
			g.takeOver(p)
		} else if g.standsStill(p) {
			g.takeOver(p)
		}
	}
}

// countStill körs när rundan avgörs och räknar hur många rundor i rad varje
// ansluten människa har låtit tiden gå ut utan att välja något drag. Den som
// ligger i källaren kan inte välja och räknas inte.
func (g *Game) countStill(active []*Player) {
	for _, p := range active {
		switch {
		case p.client == nil || p.bot != nil || p.Cellar > 0:
		case p.Action == "":
			p.still++
		default:
			p.still = 0
		}
	}
}

// standsStill är sant för en ansluten människa som har stått still så länge
// att AI:n ska ta över.
func (g *Game) standsStill(p *Player) bool {
	return g.phase == phasePlay && p != nil && p.client != nil && p.bot == nil &&
		p.Status == statusIn && p.still >= g.cfg.AbsentRounds
}

// reclaim ger tillbaka vandraren till människan som stod still, när hen
// själv väljer ett drag. Kortet Dina steg igen kommer bland rundans kort
// (snapOne i summary.go): är alla andra AI-spelare avgör draget rundan
// genast, och ett kort för sig ersattes då av rundans innan det syntes.
func (g *Game) reclaim(p *Player) {
	p.bot = nil
	p.takenOver = false
	p.still = 0
	p.stepsBack = true
	g.broadcastState()
}

// returnGrace är den tid den som kommer tillbaka efter AI:n minst får på
// sig att byta drag, om rundan inte har mer kvar.
const returnGrace = 8 * time.Second

// handBack ger tillbaka vandraren till människan som kom tillbaka. Draget
// som AI:n valde åt hen ligger kvar, men rundan avgörs inte för det: hen
// får hinna byta. Den avgörs när hen själv väljer ett drag eller när tiden
// är ute, och då spelas AI:ns drag om hen inte valde något annat.
func (g *Game) handBack(p *Player, c *Client) {
	p.bot = nil
	p.takenOver = false
	p.awayRound, p.still = 0, 0
	p.stepsBack = false
	p.client, c.player = c, p
	g.checkAwait()
	g.graceForReturn(p)
	g.broadcastState()
	text := "tillbaka"
	if g.canChoose(p) && p.Action != "" {
		text = "tillbaka_drag" // draget står i Nu, och går att byta
	}
	g.nowCard(p, gameCard{Slag: "ai", Rubrik: g.data.Text("kort_ai_tillbaka"), Text: g.data.Text(text)})
	g.retellRoom(p)
	g.noticeOthers(p, g.data.Text("atervander", "namn", p.Name), "info")
	if !g.canChoose(p) {
		// Den som inte kan välja (död, ute eller i källarvalven) håller
		// inte rundan.
		g.resolveIfChosen()
	}
}

// canChoose är sant för den som väljer ett drag den här rundan.
func (g *Game) canChoose(p *Player) bool {
	return g.phase == phasePlay && p.Status == statusIn && p.Cellar == 0
}

// graceForReturn ser till att rundan har minst returnGrace kvar, eller
// hela turtiden om den är kortare, när någon får tillbaka sin vandrare
// från AI:n.
func (g *Game) graceForReturn(p *Player) {
	if g.paused || !g.canChoose(p) {
		return
	}
	want := g.turn
	if want == 0 {
		want = g.turnTime()
	}
	want = min(want, returnGrace)
	if time.Until(g.deadline) < want {
		g.armTimer(want)
	}
}

// releaseTakenOver körs när vandringen är slut: AI:n släpper de vandrare den
// har tagit över, så att platserna blir lediga om människorna inte kommer tillbaka.
func (g *Game) releaseTakenOver() {
	for _, p := range g.players {
		if p != nil && p.takenOver {
			p.bot = nil
			p.takenOver = false
		}
	}
}

// dropAbsent tar bort människor som lämnade under förra vandringen och inte
// har kommit tillbaka, innan en ny vandring börjar. Den säger hur många.
func (g *Game) dropAbsent() int {
	n := 0
	for i, p := range g.players {
		if p != nil && p.bot == nil && p.client == nil {
			g.players[i] = nil
			n++
		}
	}
	return n
}

// shouldAwait är sant när ingen människa är ansluten men någon människas
// vandrare fortfarande är kvar i tornet. Utan någon som ser på skulle
// rundorna annars gå så fort AI:n hinner välja. En vandring med bara
// AI-spelare, som spelledaren kan leda, går som vanligt.
func (g *Game) shouldAwait() bool {
	if g.phase != phasePlay {
		return false
	}
	waiting := false
	for _, p := range g.players {
		if p == nil {
			continue
		}
		if p.client != nil {
			return false
		}
		if (p.bot == nil || p.takenOver) && p.Status == statusIn {
			waiting = true
		}
	}
	return waiting
}

// checkAwait pausar rundan när den sista människan har gått, och låter den
// fortsätta när någon kommer tillbaka.
func (g *Game) checkAwait() {
	switch should := g.shouldAwait(); {
	case should && !g.paused:
		g.paused = true
		g.pauseLeft = max(time.Second, time.Until(g.deadline))
		if g.timer != nil {
			g.timer.Stop()
		}
	case !should && g.paused:
		g.paused = false
		g.armTimer(g.pauseLeft)
	}
}
