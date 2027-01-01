package main

// Datorstyrda vandrare. En datorspelare är en vanlig spelare utan webbläsare.
// Den fattar beslut utifrån samma vy som en människa får (stateFor), så den
// ser inte okända rum, andras skatt eller ormkorten.

import (
	"math/rand/v2"
	"slices"
	"time"
)

// botBrain är datorspelarens personlighet.
type botBrain struct {
	pers *Personality
	// hint är det rum datorspelaren har hört ormen ifrån (andetagen, en
	// näve), som den letar mot; hasHint om den har hört något sedan ormen
	// senast flyttade.
	hint    [2]int
	hasHint bool
	// lures är det AI:n har hört och kan gå efter, och blocked de rasade
	// rum den har gått in i väggen av, med rundan då raset är slut
	// (ai_lockelse.go).
	lures   []botLure
	blocked map[pos]int
	// seen är var AI:n senast såg de andra vandrarna (ai_blick.go).
	seen map[int]botSeen
	// warm är värmen AI:n har känt i rummen (varme.go).
	warm map[pos]warmObs
	// way är rummen AI:n har gått genom i tur och ordning, utan slingor,
	// så att den i mörkret kan treva sig tillbaka samma väg (botGrope).
	way []pos
}

// AddBots fyller upp till n lediga platser med datorspelare, från sista
// hörnet och bakåt så att den första människan får det första hörnet.
func (g *Game) AddBots(n int) int {
	ai := &g.data.AI
	added := 0
	for added < n {
		slot := -1
		for i := maxPlayers - 1; i >= 0; i-- {
			if g.players[i] == nil {
				slot = i
				break
			}
		}
		if slot < 0 || len(ai.Personligheter) == 0 {
			break
		}
		name := ""
		for _, cand := range ai.Namn {
			if g.playerByName(cand) == nil {
				name = cand
				break
			}
		}
		if name == "" {
			break
		}
		g.nextID++
		p := &Player{
			ID: g.nextID, Name: name, Slot: slot,
			bot: &botBrain{pers: &ai.Personligheter[g.botCount()%len(ai.Personligheter)]},
		}
		g.players[slot] = p
		g.fitTower(p)
		added++
	}
	return added
}

func (g *Game) playerByName(name string) *Player {
	for _, p := range g.players {
		if p != nil && p.Name == name {
			return p
		}
	}
	return nil
}

// scheduleBots låter datorspelarna tänka en kort stund och sedan välja.
func (g *Game) scheduleBots() {
	lo, hi := 700, 2200
	if t := g.data.AI.BetanketidMs; len(t) == 2 && t[1] >= t[0] {
		lo, hi = t[0], t[1]
	}
	for _, p := range g.players {
		g.scheduleBotIn(p, lo, hi)
	}
}

// scheduleBot låter en datorspelare välja sitt drag i den pågående rundan,
// till exempel när den just har tagit över en frånvarande vandrare.
func (g *Game) scheduleBot(p *Player) {
	lo, hi := 700, 2200
	if t := g.data.AI.BetanketidMs; len(t) == 2 && t[1] >= t[0] {
		lo, hi = t[0], t[1]
	}
	g.scheduleBotIn(p, lo, hi)
}

func (g *Game) scheduleBotIn(p *Player, lo, hi int) {
	if p == nil || p.bot == nil {
		return
	}
	if p.Status != statusIn || p.Cellar > 0 {
		return
	}
	round := g.round
	delay := time.Duration(lo+rand.IntN(hi-lo+1)) * time.Millisecond
	time.AfterFunc(delay, func() {
		g.mu.Lock()
		defer g.mu.Unlock()
		g.botAct(p, round)
	})
}

// botAct fattar och lämnar datorspelarens beslut för rundan.
func (g *Game) botAct(p *Player, round int) {
	// En människa kan ha kommit tillbaka och tagit över efter att draget
	// planerades, och då finns ingen AI kvar som kan välja.
	if p.bot == nil || g.phase != phasePlay || g.round != round || p.Action != "" {
		return
	}
	if p.Status != statusIn || p.Cellar > 0 {
		return
	}
	a, m := g.botDecide(p)
	g.actPlayer(p, a, m)
	if g.phase == phasePlay && g.round == round && p.Action == "" {
		g.actPlayer(p, actWait, 0)
	}
}

type pos struct{ x, y int }

// botMap är det datorspelaren vet om tornet: kända rum, varelser och
// avstånd dit den kan gå.
type botMap struct {
	rooms    map[pos]roomView
	monsters map[pos]monsterView
	dist     map[pos]int
	first    map[pos]Dir // första steget på vägen dit
	rng      *rand.Rand
}

// places ger rummen i m i en fast ordning, så att samma frö ger samma val.
func places[V any](m map[pos]V) []pos {
	out := make([]pos, 0, len(m))
	for p := range m {
		out = append(out, p)
	}
	slices.SortFunc(out, func(a, b pos) int {
		if a.y != b.y {
			return a.y - b.y
		}
		return a.x - b.x
	})
	return out
}

// explore räknar ut avstånd från start genom kända rum. Okända rum och rum
// med varelser får ett avstånd men vägen fortsätter inte genom dem.
func explore(rng *rand.Rand, st *stateMsg, start pos) *botMap {
	bm := &botMap{
		rooms: map[pos]roomView{}, monsters: map[pos]monsterView{},
		dist: map[pos]int{start: 0}, first: map[pos]Dir{}, rng: rng,
	}
	for _, r := range st.Rooms {
		bm.rooms[pos{r.X, r.Y}] = r
	}
	for _, m := range st.Monsters {
		bm.monsters[pos{m.X, m.Y}] = m
	}
	queue := []pos{start}
	for len(queue) > 0 {
		cur := queue[0]
		queue = queue[1:]
		r, known := bm.rooms[cur]
		if !known {
			continue
		}
		if _, foe := bm.monsters[cur]; foe && cur != start {
			continue
		}
		for d := North; d <= West; d++ {
			if !r.D[d] {
				continue
			}
			n := pos{cur.x + dirDX[d], cur.y + dirDY[d]}
			if n.x < 0 || n.y < 0 || n.x >= st.Size || n.y >= st.Size {
				continue
			}
			if _, done := bm.dist[n]; done {
				continue
			}
			bm.dist[n] = bm.dist[cur] + 1
			if cur == start {
				bm.first[n] = d
			} else {
				bm.first[n] = bm.first[cur]
			}
			queue = append(queue, n)
		}
	}
	return bm
}

// dropBlocked tar bort vägarna genom rasade rum som AI:n vet om: rummen och
// allt den bara når genom dem räknas om utan dem.
func (bm *botMap) dropBlocked(blocked map[pos]int, round int) {
	skip := false
	for q, until := range blocked {
		if round < until {
			if _, ok := bm.dist[q]; ok {
				skip = true
			}
		}
	}
	if !skip {
		return
	}
	start := pos{-1, -1}
	for q, d := range bm.dist {
		if d == 0 {
			start = q
		}
	}
	dist := map[pos]int{start: 0}
	first := map[pos]Dir{}
	queue := []pos{start}
	for len(queue) > 0 {
		cur := queue[0]
		queue = queue[1:]
		r, known := bm.rooms[cur]
		if !known {
			continue
		}
		if _, foe := bm.monsters[cur]; foe && cur != start {
			continue
		}
		for d := North; d <= West; d++ {
			n := pos{cur.x + dirDX[d], cur.y + dirDY[d]}
			if !r.D[d] {
				continue
			}
			if _, done := dist[n]; done {
				continue
			}
			if until, ok := blocked[n]; ok && round < until {
				continue
			}
			if _, reach := bm.dist[n]; !reach {
				continue
			}
			dist[n] = dist[cur] + 1
			if cur == start {
				first[n] = d
			} else {
				first[n] = first[cur]
			}
			queue = append(queue, n)
		}
	}
	bm.dist, bm.first = dist, first
}

// toExit ger första steget och antalet rundor ut ur tornet, eller -1.
func (bm *botMap) toExit(start pos) (Dir, int) {
	best, step := -1, Dir(0)
	for _, p := range places(bm.rooms) {
		r := bm.rooms[p]
		if r.Exit < 0 || r.Shut {
			continue
		}
		dist, ok := bm.dist[p]
		if !ok {
			continue
		}
		if _, foe := bm.monsters[p]; foe && p != start {
			continue
		}
		total := dist + 1
		if best < 0 || total < best {
			best = total
			if p == start {
				step = Dir(r.Exit)
			} else {
				step = bm.first[p]
			}
		}
	}
	return step, best
}

// toward ger första steget mot det billigaste rum som uppfyller want.
// Kostnaden är vägens längd plus extra(rummet).
func (bm *botMap) toward(want func(pos) bool, extra func(pos) int) (Dir, bool) {
	best, step, found := 0, Dir(0), false
	for _, p := range places(bm.dist) {
		d := bm.dist[p]
		if d == 0 || !want(p) {
			continue
		}
		cost := d + extra(p)
		if !found || cost < best || (cost == best && bm.rng.IntN(2) == 0) {
			best, step, found = cost, bm.first[p], true
		}
	}
	return step, found
}

var dirLetter = [4]string{"N", "E", "S", "W"}

// botDecide väljer datorspelarens drag. Den returnerar draget och, vid
// strid mot en annan vandrare, vem den slår mot (som -id).
func (g *Game) botDecide(p *Player) (string, int) {
	st := g.stateFor(p)
	// Sjunker solen fortare räknar AI:n med rundorna som är kvar, inte
	// handsbredderna.
	st.Sun = g.sunRoundsLeft()
	pers := p.bot.pers
	here := pos{p.X, p.Y}
	if n := len(p.bot.way); n > 0 && p.bot.way[n-1] != here && !g.doorBetween(p.bot.way[n-1], here) {
		p.bot.way = nil // inte genom en dörr: en ny väg
	}
	p.bot.walked(here)
	bm := explore(g.botRng, &st, here)
	bm.dropBlocked(p.bot.blocked, g.round)
	room, known := bm.rooms[here]
	exitDir, exitDist := bm.toExit(here)
	g.botNoteOthers(p, &st)

	// Strid: slå tillbaka, eller fly om nästa slag kan döda.
	if foe, ok := bm.monsters[here]; ok {
		typ := g.data.monsterType(g.monsterTypeID(foe.ID))
		if typ != nil && typ.Stjal == 0 && st.HP <= typ.Skada+pers.FlyMarginal && foe.HP > 1 {
			if exitDist > 0 {
				return g.botFlee(p, exitDir), 0
			}
			if known {
				var doors []Dir
				for d := North; d <= West; d++ {
					if room.D[d] {
						doors = append(doors, d)
					}
				}
				if len(doors) > 0 {
					return g.botFlee(p, doors[g.botRng.IntN(len(doors))]), 0
				}
			}
		}
		return actAttack, 0
	}

	// Strid mot en annan vandrare: ibland, beroende på hur stridslysten den är.
	if foe := g.botFoe(p); foe != nil && g.botRng.Float64() < pers.Stridslust {
		return actAttack, -foe.ID
	}

	if st.HP <= g.botLifeLimit(pers.DrickVidLiv, st.MaxHP) && st.Potions > 0 {
		return actDrink, 0
	}

	// Tornet drar tillbaka (vandrarhandelser.go): ofta värt ormens blick
	// för den som ligger sist.
	if st.Dra != "" && g.botRng.Float64() < 0.6 {
		return actPull, 0
	}
	// Kistan med två lås: bänd, så länge det egna låset sitter kvar, eller
	// när någon annan står i rummet och båda låsen kan gå upp.
	if known && room.Kista && (!g.rooms[p.Y][p.X].chestBy[p.ID] || len(g.foesHere(p)) > 0) {
		return actTake, 0
	}

	// Offerskålen (leken.go): oftast tar AI:n guldet, fast ormen sover
	// lättare för det.
	if known && room.Skal && g.botRng.Float64() < 0.7 {
		return actTake, 0
	}
	// Den torra nischen (leken.go): vila där med liv att vinna.
	if r := &g.rooms[p.Y][p.X]; r.niche == p.ID && st.HP < st.MaxHP && g.monsterAt(p.X, p.Y) == nil {
		return actWait, 0
	}

	// Gå ut i tid, när väskan är full nog eller när livet tryter.
	mustLeave := exitDist >= 0 && st.Sun <= exitDist+pers.Marginal
	// Källan som porlar nära: dit först, om solen räcker.
	if !mustLeave {
		if d, ok := g.botTowardSpring(p, bm, &st); ok {
			return dirLetter[d], 0
		}
	}
	hurt := g.botHurt(p, &st, bm)
	// Ormens blick och priset på någon (ai_blick.go).
	if !mustLeave && !hurt {
		if d, ok := g.botShedGaze(p, bm); ok {
			return dirLetter[d], 0
		}
		if d, ok := g.botAfterThief(p, bm, room); ok && known {
			return dirLetter[d], 0
		}
		if a, m, ok := g.botHunt(p, bm); ok {
			return a, m
		}
	}
	// Ägget kläcks efter några rundor: gå ut med det innan dess.
	if left := g.eggRoundsLeft(p); left >= 0 && exitDist >= 0 && left <= exitDist+1 {
		mustLeave = true
	}
	if exitDist >= 0 && (mustLeave || p.Treasure >= pers.SkattMal || hurt) {
		// En kort omväg till guldet där någon dog, om rummet ligger nära
		// och solen räcker till både omvägen och vägen ut.
		const detour = 2
		if !mustLeave && !hurt && st.Sun > exitDist+2*detour+pers.Marginal {
			if d, ok := g.botTowardGold(p, bm, &st, pers, true, detour); ok {
				return dirLetter[d], 0
			}
		}
		return dirLetter[exitDir], 0
	}

	// Vilse: ingen känd väg ut, till exempel efter ett fall genom golvet.
	// Med skatt i väskan, eller när solen börjar sjunka, letar den sig ut
	// mot portarna i stället för in mot kammaren.
	if exitDist < 0 && (p.Treasure > 0 || st.Sun <= 2*g.size) {
		if d, ok := g.botTowardPorts(bm); ok {
			return dirLetter[d], 0
		}
	}

	// I kammaren: ta skatt så länge ormen sover tillräckligt djupt.
	if known && room.K == "kammare" {
		chance := g.botTakeChance(p, &st)
		// Ormtjusaren ser vakna-korten: utan något kvar i leken kan ormen
		// inte vakna av nästa näve.
		if st.WakeCards != nil && *st.WakeCards == 0 {
			chance = 1
		}
		if st.HP <= g.data.Ormen.Skada {
			chance = 0
		}
		// Ormens öga har vänt: varje näve väcker ormen mer. Har den redan
		// guld tar den inga fler.
		if g.eyeWakes(p) && p.Treasure > 0 {
			chance = 0
		}
		if g.botRng.Float64() < chance || (p.Treasure == 0 && st.HP > g.data.Ormen.Skada) {
			return actTake, 0
		}
		if exitDist >= 0 {
			return dirLetter[exitDir], 0
		}
	}

	// Leta ibland igenom rummet om det finns tid.
	plenty := exitDist < 0 || st.Sun > exitDist+pers.Marginal+6

	// Gillra en fälla bakom sig, i en gång med fler än en dörr, där andra
	// kan komma (gillret.go).
	if plenty && g.canSnare(p) && g.botRng.Float64() < 0.5 {
		return actWait, 0
	}
	// Vänd ett kort i ett okänt rum bredvid, om det finns tid och ingen
	// varelse syns där (rummens lek, leken.go).
	if plenty && g.botRng.Float64() < pers.OppnaChans {
		if d, ok := g.botOpenNeighbour(p, bm, room); ok {
			return dirLetter[d], 0
		}
	}

	// Guldet där någon dog, om skriket lät som mynt.
	if d, ok := g.botTowardGold(p, bm, &st, pers, plenty, 0); ok {
		return dirLetter[d], 0
	}

	// Det AI:n har hört: guld, en packning, en kista eller den rike.
	if d, ok := g.botTowardLure(p, bm, &st, plenty); ok {
		return dirLetter[d], 0
	}

	// Mot kammaren om vägen är känd, annars utforska närmaste okända rum.
	isChamber := func(q pos) bool { r, ok := bm.rooms[q]; return ok && r.K == "kammare" }
	none := func(pos) int { return 0 }
	if d, ok := bm.toward(isChamber, none); ok {
		return dirLetter[d], 0
	}
	// Utforska helst åt mitten till, där kammaren är.
	unknown := func(q pos) bool { _, k := bm.rooms[q]; return !k }
	// Utan något att gå efter letar den mot mitten, där kammaren oftast är
	// närmast; har den hört ormen letar den åt det hållet.
	tx, ty := g.center(), g.center()
	if p.bot.hasHint {
		tx, ty = p.bot.hint[0], p.bot.hint[1]
	}
	toCenter := func(q pos) int {
		return abs(q.x-tx) + abs(q.y-ty)
	}
	if d, ok := bm.toward(unknown, toCenter); ok {
		return dirLetter[d], 0
	}

	// I mörkret syns inga dörrar, men den som trevar kommer fram ändå.
	if p.Dark > 0 && !g.seesDoorsInDark(p) && p.Stuck == 0 {
		low := hurt || st.Sun <= 2*g.size
		return dirLetter[g.botGrope(p, low || p.Treasure > 0, low || p.Treasure >= pers.SkattMal)], 0
	}

	// Ingen väg framåt: gå åt något håll, eller vänta.
	if known {
		var doors []Dir
		for d := North; d <= West; d++ {
			if room.D[d] {
				doors = append(doors, d)
			}
		}
		if len(doors) > 0 {
			return dirLetter[doors[g.botRng.IntN(len(doors))]], 0
		}
	}
	return actWait, 0
}

// walked skriver in rummet AI:n står i på vägen den har gått. Ett rum den
// redan har på vägen kortar vägen dit, och ett rum som inte ligger intill
// det förra (ett fall, ett kast ur kammaren) börjar en ny väg.
func (b *botBrain) walked(here pos) {
	for i, q := range b.way {
		if q == here {
			b.way = b.way[:i+1]
			return
		}
	}
	if n := len(b.way); n > 0 && abs(b.way[n-1].x-here.x)+abs(b.way[n-1].y-here.y) != 1 {
		b.way = nil
	}
	b.way = append(b.way, here)
}

// doorBetween: rummen ligger intill varandra med en dörr emellan.
func (g *Game) doorBetween(a, b pos) bool {
	for d := North; d <= West; d++ {
		if a.x+dirDX[d] == b.x && a.y+dirDY[d] == b.y {
			return g.rooms[a.y][a.x].Doors[d]
		}
	}
	return false
}

// botGrope väljer en riktning i mörkret, där AI:n som en människa inte
// ser dörrarna: tillbaka genom dörren den kom in, när den vill ut och
// minns vägen (back), och annars en riktning på måfå ur fröet. Porten
// prövar bara den som skulle gå ut också i ljus (leave).
func (g *Game) botGrope(p *Player, back, leave bool) Dir {
	if n := len(p.bot.way); back && n >= 2 {
		prev := p.bot.way[n-2]
		for d := North; d <= West; d++ {
			if p.X+dirDX[d] == prev.x && p.Y+dirDY[d] == prev.y {
				return d
			}
		}
	}
	room := &g.rooms[p.Y][p.X]
	var dirs []Dir
	for d := North; d <= West; d++ {
		if !leave && room.HasExit && room.Exit == d {
			continue
		}
		dirs = append(dirs, d)
	}
	return dirs[g.botRng.IntN(len(dirs))]
}

// botTakeChance är chansen att datorspelaren tar en näve i kammaren, efter
// hur djupt ormen sover (ta_vid_somn). Den som bär lite chansar som om ormen
// sov ett steg djupare, och den som bär ormens blick som om den sov ett
// steg lättare (docs/modigare-ai.md, steg 2).
func (g *Game) botTakeChance(p *Player, st *stateMsg) float64 {
	pers := p.bot.pers
	if st.Sleep < 0 || len(pers.TaVidSomn) == 0 {
		return 0
	}
	level := st.Sleep
	if p.Treasure < pers.SkattMal/3 {
		level--
	}
	if st.Blick > 0 {
		level++
	}
	if level >= len(pers.TaVidSomn) {
		return 0
	}
	return pers.TaVidSomn[max(level, 0)]
}

// botHurt säger om datorspelaren är så skadad att den bör gå hem. Den som
// inte har tagit någon näve än och bär lite är gränsen ett liv lägre, och
// har den kammaren nära och tål ormens bett fortsätter den dit också vid
// gränsen (docs/modigare-ai.md, steg 1).
func (g *Game) botHurt(p *Player, st *stateMsg, bm *botMap) bool {
	limit := g.botLifeLimit(p.bot.pers.GaHemVidLiv, st.MaxHP)
	if p.stats.takes > 0 || p.Treasure >= p.bot.pers.SkattMal/2 {
		return st.HP <= limit
	}
	if st.HP <= limit-1 {
		return true
	}
	if st.HP > limit {
		return false
	}
	return !(g.botChamberNear(p, bm) && st.HP > g.data.Ormen.Skada)
}

// botChamberNear säger om kammaren ligger högst botNearChamber rum bort:
// på kartan, eller där datorspelaren har hört ormen.
func (g *Game) botChamberNear(p *Player, bm *botMap) bool {
	if d, ok := bm.chamberDist(); ok {
		return d <= botNearChamber
	}
	return p.bot.hasHint && abs(p.bot.hint[0]-p.X)+abs(p.bot.hint[1]-p.Y) <= botNearChamber
}

// botNearChamber är hur många rum bort kammaren får ligga för att en skadad
// datorspelare utan guld ska fortsätta dit.
const botNearChamber = 3

// chamberDist är vägen till kammaren i rum, om den är känd.
func (bm *botMap) chamberDist() (int, bool) {
	for _, q := range places(bm.rooms) {
		if bm.rooms[q].K == "kammare" {
			d, ok := bm.dist[q]
			return d, ok
		}
	}
	return 0, false
}

// botLifeLimit räknar om en livsgräns ur ai.json, som gäller för liven i
// datafilerna, till vandrarens maxliv. Med 4 liv på Mardröm går den
// försiktiga hem vid 2 liv i stället för 3, och med 8 på Lätt vid 4.
func (g *Game) botLifeLimit(limit, maxHP int) int {
	base := g.base.Regler.Liv
	if base <= 0 || maxHP <= 0 {
		return limit
	}
	return (limit*maxHP + base/2) / base
}

// botTowardPorts ger första steget mot det okända rum som ligger närmast
// en port. Var portarna sitter vet alla vandrare, så det kräver inga rum
// som AI-spelaren inte har sett.
func (g *Game) botTowardPorts(bm *botMap) (Dir, bool) {
	unknown := func(q pos) bool { _, k := bm.rooms[q]; return !k }
	toPort := func(q pos) int {
		best := -1
		for _, c := range g.corners() {
			if d := abs(q.x-c.x) + abs(q.y-c.y); best < 0 || d < best {
				best = d
			}
		}
		return best
	}
	return bm.toward(unknown, toPort)
}

func (g *Game) monsterTypeID(id int) string {
	if m := g.monsterByID(id); m != nil {
		return m.Type
	}
	return ""
}

func abs(v int) int {
	if v < 0 {
		return -v
	}
	return v
}

// botFlee flyr åt hållet d. Rökpulvret verkar av sig självt.
func (g *Game) botFlee(p *Player, d Dir) string {
	return dirLetter[d]
}
