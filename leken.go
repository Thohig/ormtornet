package main

// Rummens lek (docs/rummens-lek.md): ett kort för varje rum utom portarna
// och kammaren. Leken blandas ur fröet när vandringen börjar, med andelarna
// i data/leken.json, och när ett slag är slut är det slut. Varje rum drar
// sitt kort när det byggs (build i game.go): en varelse står där från
// början, en fälla ligger nedvänd som rummets Event, och det andra ligger
// nedvänt tills någon går in och vänder det (flipRoomCard). Rummen bredvid
// portarna drar det översta kortet som inte är en fara. Sökandet finns
// inte längre.

import (
	"math"
	"slices"
	"strconv"
)

// RoomDeck är rummens lek i data/leken.json: andelen av rummen som får
// varje slag av kort (resten blir tomma), guldet på ett myntkort och
// texterna när ett kort vänds.
type RoomDeck struct {
	Andelar map[string]float64  `json:"andelar"`
	MyntMin int                 `json:"mynt_min"`
	MyntMax int                 `json:"mynt_max"`
	Texter  map[string][]string `json:"texter"`
	Bok     map[string]DeckBook `json:"bok"`
	// Fasta är kort som leken alltid har så många av, i stället för tomma.
	Fasta map[string]int `json:"fasta"`
	// Morka är de mörka korten som byts mot tomma när tornet når nivån.
	Morka       map[string]map[string]int `json:"morka"`
	KallanLiv   int                       `json:"kallan_liv"`
	KistaMin    int                       `json:"kista_min"`
	KistaMax    int                       `json:"kista_max"`
	KallaGuldet int                       `json:"kalla_guldet"`
	// De nya korten (docs/fler-kort-i-leken.md).
	KartbitRing int `json:"kartbit_ring"` // hur många rum ut kartbiten visar
	NischLiv    int `json:"nisch_liv"`    // liven den torra nischen ger
	BryneKraft  int `json:"bryne_kraft"`  // Kraften brynstenen ger
	BryneRundor int `json:"bryne_rundor"` // rundorna den varar
	SkalMin     int `json:"skal_min"`     // guldet i offerskålen
	SkalMax     int `json:"skal_max"`
	HandMin     int `json:"hand_min"` // guldet handen i väggen tar
	HandMax     int `json:"hand_max"`
	SkinnRundor int `json:"skinn_rundor"` // rundorna det ömsade skinnet varar
	SkinnVarme  int `json:"skinn_varme"`  // hur många rum längre ut värmen känns
	LjusetSol   int `json:"ljuset_sol"`   // solen sjunker inte in i så här många sista rundor
}

// DeckBook är ett kort i rummens lek som boken visar det.
type DeckBook struct {
	Rubrik string `json:"rubrik"`
	Om     string `json:"om"`
	Bild   string `json:"bild"`
}

// bookDeckSize är rummen boken räknar med: ett torn med 9 × 9 rum, fyra
// portar och kammaren.
const bookDeckSize = 9*9 - 4 - 1

// deckCountsFor räknar korten i en lek för n rum, som shuffleRoomDeck.
func (d *Data) deckCountsFor(n int) map[string]int {
	out := map[string]int{}
	left := n
	for _, k := range deckKinds {
		c := min(int(math.Round(d.Leken.Andelar[k]*float64(n))), left)
		out[k] = c
		left -= c
	}
	for _, k := range fixedKinds {
		c := min(d.Leken.Fasta[k], left)
		out[k] = c
		left -= c
	}
	out[cardEmpty] = left
	return out
}

// Korten i rummens lek. En varelse och en fälla får sitt slag när rummet
// byggs, så att tornets förändring gäller fällorna i leken.
const (
	cardMonster = "varelse"
	cardTrap    = "falla"
	cardGold    = "mynt"
	cardItem    = "foremal"
	cardPotion  = "dryck"
	cardPassage = "gang"
	cardEmpty   = "tomt"
	// Fasta kort.
	cardSpring = "kallan"
	cardChest  = "kistan"
	cardScale  = "fjall"
	cardMap    = "kartbit"
	cardNiche  = "nisch"
	cardWhet   = "bryne"
	cardBowl   = "skal"
	cardHide   = "gomstalle"
	// De mörka korten.
	cardNest     = "boet"
	cardHatch    = "fallucka"
	cardStone    = "sten"
	cardColdGold = "kalla_guldet"
	cardHand     = "handen"
	cardSkin     = "skinnet"
	cardDusk     = "ljuset"
)

// fixedKinds och darkKinds är korten i fasta och morka.
var (
	fixedKinds = []string{cardSpring, cardChest, cardScale, cardMap, cardNiche, cardWhet, cardBowl, cardHide}
	darkKinds  = []string{cardNest, cardHatch, cardStone, cardColdGold, cardHand, cardSkin, cardDusk}
)

// deckKinds är korten i den ordning de räknas fram; tomma fyller ut.
var deckKinds = []string{cardMonster, cardTrap, cardGold, cardItem, cardPotion, cardPassage}

// isDanger är sant för kort som rummen vid portarna aldrig får.
func isDanger(card string) bool {
	return card == cardMonster || card == cardTrap || card == cardNest || card == cardHatch
}

// DeckText väljer en text för ett vänt kort.
func (d *Data) DeckText(key string, vars ...string) string {
	return fill(pick(d.Leken.Texter[key]), vars...)
}

// deckSize är antalet rum som drar ett kort: alla utom portarna och
// kammaren.
func (g *Game) deckSize() int {
	return max(0, g.size*g.size-len(g.corners())-1)
}

// shuffleRoomDeck lägger rummens lek och blandar den ur fröet.
func (g *Game) shuffleRoomDeck() {
	var deck []string
	counts := g.data.deckCountsFor(g.deckSize())
	for _, k := range slices.Concat(deckKinds, fixedKinds, []string{cardEmpty}) {
		for range counts[k] {
			deck = append(deck, k)
		}
	}
	g.rng.Shuffle(len(deck), func(i, j int) { deck[i], deck[j] = deck[j], deck[i] })
	g.roomDeck = deck
}

// drawRoomCard tar det översta kortet som skip inte säger nej till. Är
// leken tom, eller finns inget sådant kort, blir rummet tomt.
func (g *Game) drawRoomCard(skip func(string) bool) string {
	for i, c := range g.roomDeck {
		if skip != nil && skip(c) {
			continue
		}
		g.roomDeck = append(g.roomDeck[:i], g.roomDeck[i+1:]...)
		return c
	}
	return cardEmpty
}

// returnRoomCard lägger ett kort underst i leken, som när rummet det låg i
// blev kammaren.
func (g *Game) returnRoomCard(card string) {
	if card != "" && card != cardEmpty {
		g.roomDeck = append(g.roomDeck, card)
	}
}

// dealRoomCard drar kortet för rummet (x, y) när det byggs. withMonster är
// falskt när en vandrande varelse eller kammaren bygger rummet: då dras
// ingen ny varelse.
func (g *Game) dealRoomCard(r *Room, x, y int, withMonster bool) {
	card := g.drawRoomCard(func(c string) bool {
		return (isDanger(c) && g.nextToPort(x, y)) || (c == cardMonster && !withMonster)
	})
	g.placeRoomCard(r, x, y, card)
}

// placeRoomCard lägger kortet i rummet: en varelse ställs dit, en fälla
// läggs som rummets Event och resten ligger nedvänt.
func (g *Game) placeRoomCard(r *Room, x, y int, card string) {
	switch card {
	case cardMonster:
		if t := g.randomMonsterType(); t != nil && g.monsterAt(x, y) == nil {
			g.addMonster(t, x, y)
			g.monsters[len(g.monsters)-1].born = g.round
		}
	case cardTrap:
		if t := g.randomTrap(); t != nil {
			r.Event = t.ID
		}
	default:
		r.card = card // ett tomt kort också, så att tjuven och delarna märker det
	}
}

// randomMonsterType väljer en varelse efter vikt.
func (g *Game) randomMonsterType() *MonsterType {
	w := map[string]int{}
	for _, t := range g.data.Monster.Typer {
		w[t.ID] = t.Vikt
	}
	return g.data.monsterType(weighted(g.rng, w))
}

// flipRoomCard vänder det nedvända kortet i rummet p just gick in i.
func (g *Game) flipRoomCard(p *Player) {
	room := &g.rooms[p.Y][p.X]
	card := room.card
	if card == "" || room.Kind != "rum" {
		return
	}
	room.card = ""
	if card != cardEmpty {
		p.stats.flipped++
	}
	// Kartritaren letar efter en hemlig gång innan kortet vänds, så att
	// kortet inte tar det som står först på rummets nästa kort (källan).
	if card != cardPassage {
		g.mapmakerPassage(p)
	}
	g.turnCard(p, room, card, true)
}

// turnCard gör det kortet säger åt p i rummet. first är falskt för ett
// kort som dras efter ett tomt: då dras inget mer.
func (g *Game) turnCard(p *Player, room *Room, card string, first bool) {
	switch card {
	case cardEmpty:
		if first {
			g.emptyCard(p, room)
		}
	case cardMonster:
		// Bara tjuven drar ett kort direkt ur leken: varelsen kryper fram.
		if t := g.randomMonsterType(); t != nil && g.monsterAt(p.X, p.Y) == nil {
			g.addMonster(t, p.X, p.Y)
			g.monsters[len(g.monsters)-1].born = g.round
		}
	case cardTrap:
		// Tjuven drar en fälla direkt ur leken: sover fällorna klickar den bara.
		if g.trapsAsleep() {
			g.lineCard(p, "falla", "fallor_somnar", g.data.Text("kort_somnar_falla"), g.data.Text("falla_sover"), "dim", true)
		} else if t := g.randomTrap(); t != nil {
			g.trigger(p, t, 0)
		}
	case cardGold:
		lo, hi := g.data.Leken.MyntMin, g.data.Leken.MyntMax
		n := lo + g.rng.IntN(max(1, hi-lo+1))
		n = max(1, int(float64(n)*g.classVal(p, "mynt_guld", 1)))
		p.Treasure += n
		g.goldNote(p, "mynt", n, "rum", g.roomShort(room))
		g.soundTo(p, "skatt")
		text := g.data.DeckText("mynt", "antal", strconv.Itoa(n), "skatt", strconv.Itoa(p.Treasure))
		g.cardLog(p, gameCard{Slag: "guld", Bild: "guld", Rubrik: g.data.Text("kort_guld"), Text: text})
		g.flipSeen(p, "guld", "guld", g.data.Text("kort_guld"), "lek_annan_mynt")
	case cardPotion:
		if g.classVal(p, "inga_drycker", 0) > 0 {
			// Den som aldrig tar drycker låter den stå; kortet läggs underst.
			g.returnRoomCard(card)
			g.lineCard(p, "dryck", "dryck", g.data.Text("kort_dryck_hittad"), g.data.DeckText("dryck_inte"), "dim", true)
			return
		}
		p.Potions++
		g.soundTo(p, "hitta")
		text := g.data.DeckText("dryck")
		// Örtkvinnan känner igen örterna: bara doften ger ett liv.
		if n := int(g.classVal(p, "dryck_kort_liv", 0)); n > 0 && p.HP < g.maxHP(p) {
			p.HP = min(g.maxHP(p), p.HP+n)
			text += " " + g.data.DeckText("dryck_doft")
		}
		g.cardLog(p, gameCard{Slag: "dryck", Bild: "dryck", Rubrik: g.data.Text("kort_dryck_hittad"), Text: text})
		g.flipSeen(p, "dryck", "dryck", g.data.Text("kort_dryck_hittad"), "lek_annan_dryck")
	case cardPassage:
		if d, ok := g.secretPassage(p.X, p.Y); ok {
			g.soundHere(p.X, p.Y, "gang")
			g.lineCard(p, "gang", "gang", g.data.Text("kort_gang"), g.data.DeckText("gang", "riktning", g.data.Riktningar[d]), "syn", false)
			g.flipSeen(p, "gang", "gang", g.data.Text("kort_gang"), "lek_annan_gang", "riktning", g.data.Riktningar[d])
		}
	case cardSpring:
		room.spring = max(1, g.data.Leken.KallanLiv)
		if p.HP < g.maxHP(p) {
			g.prefaceCard(p, g.data.DeckText("kallan")) // drinkSpring dricker strax efter
		} else {
			g.lineCard(p, "handelse", "kalla", g.data.DeckText("rubrik_kallan"), g.data.DeckText("kallan"), "syn", false)
		}
	case cardChest:
		lo, hi := g.data.Leken.KistaMin, g.data.Leken.KistaMax
		room.chest = lo + g.rng.IntN(max(1, hi-lo+1))
		g.soundTo(p, "skatt")
		g.lineCard(p, "handelse", "kista", g.data.DeckText("rubrik_kista"), g.data.DeckText("kista"), "syn", false)
		g.flipSeen(p, "handelse", "kista", g.data.DeckText("rubrik_kista"), "lek_annan_kista")
	case cardScale:
		g.calmSerpent()
		g.lineCard(p, "ormen", "ormskinn", g.data.DeckText("rubrik_fjall"), g.data.DeckText("fjall"), "syn", false)
		g.charmerFeels(false)
	case cardMap:
		g.mapPiece(p)
	case cardNiche:
		room.niche = p.ID
		g.lineCard(p, "handelse", "nisch", g.data.DeckText("rubrik_nisch"), g.data.DeckText("nisch"), "syn", false)
	case cardWhet:
		p.Whet = max(1, g.data.Leken.BryneRundor)
		g.soundTo(p, "hitta")
		g.lineCard(p, "handelse", "bryne", g.data.DeckText("rubrik_bryne"), g.data.DeckText("bryne"), "syn", false)
	case cardBowl:
		lo, hi := g.data.Leken.SkalMin, g.data.Leken.SkalMax
		room.bowl = max(1, lo+g.rng.IntN(max(1, hi-lo+1)))
		g.lineCard(p, "handelse", "skal", g.data.DeckText("rubrik_skal"), g.data.DeckText("skal", "antal", strconv.Itoa(room.bowl)), "syn", false)
	case cardHide:
		room.hide = true
		g.lineCard(p, "handelse", "gomstalle", g.data.DeckText("rubrik_gomstalle"), g.data.DeckText("gomstalle"), "syn", false)
	case cardHand:
		g.wallHand(p, room)
	case cardSkin:
		p.Skin = max(1, g.data.Leken.SkinnRundor)
		g.lineCard(p, "handelse", "ormskinn", g.data.DeckText("rubrik_skinnet"), g.data.DeckText("skinnet"), "varn", false)
	case cardDusk:
		g.sinkingLight(p)
	case cardStone:
		g.stirSerpent()
		g.lineCard(p, "ormen", "spricka", g.data.DeckText("rubrik_sten"), g.data.DeckText("sten"), "varn", false)
		g.charmerFeels(true)
	case cardColdGold:
		n := max(1, g.data.Leken.KallaGuldet)
		p.Treasure += n
		g.goldNote(p, "mynt", n, "rum", g.roomShort(room))
		g.soundHere(p.X, p.Y, "skatt")
		text := g.data.DeckText("kalla_guldet", "antal", strconv.Itoa(n))
		g.cardLog(p, gameCard{Slag: "guld", Bild: "guld", Rubrik: g.data.DeckText("rubrik_kalla_guldet"), Text: text})
		// Bara den som står i rummet ser mynten (docs/bara-det-egna.md).
		g.flipSeen(p, "guld", "guld", g.data.DeckText("rubrik_kalla_guldet"), "lek_annan_mynt")
	case cardNest:
		// Boet: en varelse kryper ur väggen och anfaller första rundan.
		// Står det redan en där blir den rasande i stället.
		if m := g.monsterAt(p.X, p.Y); m != nil {
			m.rage = g.round + 1
			g.prefaceCard(p, g.data.DeckText("boet_arg"))
		} else if t := g.randomMonsterType(); t != nil {
			g.addMonster(t, p.X, p.Y)
			m := g.monsters[len(g.monsters)-1]
			m.born, m.rage = g.round, g.round+1
			g.prefaceCard(p, g.data.DeckText("boet"))
		}
	case cardHatch:
		if g.useItem(p, "rep") {
			g.lineCard(p, "kallare", "kallare", g.data.DeckText("rubrik_fallucka"), g.data.DeckText("fallucka_rep"), "syn", false)
			return
		}
		p.Cellar, p.Stuck = 2, 0
		g.soundTo(p, "rasande_golv")
		g.cardLog(p, gameCard{Slag: "kallare", Bild: "kallare", Rubrik: g.data.DeckText("rubrik_fallucka"), Text: g.data.DeckText("fallucka")})
	case cardItem:
		before := len(p.items)
		g.findItem(p)
		if len(p.items) > before {
			g.flipSeen(p, "foremal", "vandrare", g.data.Text("lek_rubrik_foremal"), "lek_annan_foremal")
		}
	}
}

// emptyCard: ett tomt kort. Den som bär ena delen av en kombination ser
// nästa kort, och är det den andra delen tar hen den; annars ligger det
// kvar överst. Tjuven letar vidare och vänder nästa kort, vad det än är,
// en gång per rum.
func (g *Game) emptyCard(p *Player, room *Room) {
	if len(g.roomDeck) > 0 && g.roomDeck[0] == cardItem && g.carriesPart(p) {
		if id := g.data.randomItemFor(g.rng, p); id != "" && g.data.comboWith(id, p) != nil {
			g.roomDeck = g.roomDeck[1:]
			p.stats.flipped++
			if t := g.data.itemType(id); t != nil {
				g.prefaceCard(p, g.data.DeckText("del", "foremal", t.found()))
			}
			g.findItemID(p, id)
			return
		}
	}
	if g.classVal(p, "dra_vid_tomt", 0) > 0 && len(g.roomDeck) > 0 {
		card := g.drawRoomCard(func(c string) bool { return isDanger(c) && g.nextToPort(p.X, p.Y) })
		if card != cardEmpty {
			p.stats.flipped++
			g.prefaceCard(p, g.data.DeckText("tjuv"))
			g.turnCard(p, room, card, false)
			return
		}
	}
	// Rummet är tomt: pendeln svänger över guldet under golvet.
	g.pendulum(p, room)
}

// carriesPart är sant när p bär ena delen av en kombination.
func (g *Game) carriesPart(p *Player) bool {
	for _, t := range g.data.Foremal.Lista {
		if t.Vikt > 0 && g.data.comboWith(t.ID, p) != nil {
			return true
		}
	}
	return false
}

// flipSeen låter de andra i rummet som ser p få veta vad p vände: kortets
// rubrik, som "Sigge hittar en dryck", på ett svagt kort.
func (g *Game) flipSeen(p *Player, slag, bild, rubrik, key string, vars ...string) {
	for _, o := range g.players {
		if o == nil || o == p || o.Status != statusIn || o.Cellar > 0 || o.X != p.X || o.Y != p.Y || !g.sees(o, p) {
			continue
		}
		g.lineCard(o, slag, bild, rubrik, g.data.Text(key, append([]string{"namn", p.Name}, vars...)...), "dim", true)
	}
}

// deckLeft är antalet kort kvar i rummens lek.
func (g *Game) deckLeft() int {
	return len(g.roomDeck)
}

// botOpenNeighbour väljer en dörr till ett rum bredvid som AI:n inte har
// gått i och där ingen varelse syns, för att vända dess kort.
func (g *Game) botOpenNeighbour(p *Player, bm *botMap, room roomView) (Dir, bool) {
	var doors []Dir
	for d := North; d <= West; d++ {
		if !room.D[d] {
			continue
		}
		n := pos{p.X + dirDX[d], p.Y + dirDY[d]}
		if !g.inBounds(n.x, n.y) {
			continue
		}
		if _, foe := bm.monsters[n]; foe {
			continue
		}
		if _, known := bm.rooms[n]; known {
			continue
		}
		doors = append(doors, d)
	}
	if len(doors) == 0 {
		return 0, false
	}
	// Ett rum som slagrutan drog mot, och som AI:n vill till, går först.
	for _, d := range doors {
		if g.botLureAt(p, p.X+dirDX[d], p.Y+dirDY[d]) {
			return d, true
		}
	}
	return doors[g.botRng.IntN(len(doors))], true
}

// sumShares är andelarna i rummens lek tillsammans.
func sumShares(m map[string]float64) float64 {
	t := 0.0
	for _, v := range m {
		t += v
	}
	return t
}

// charmerFeels: ormtjusaren känner när ormens lek ändras, ett kort till
// som väcker eller som låter den sova.
func (g *Game) charmerFeels(wake bool) {
	key := "ormtjusare_sova"
	if wake {
		key = "ormtjusare_vakna"
	}
	for _, o := range g.inside() {
		if o.Cellar == 0 && g.is(o, "ormtjusare") {
			g.classCard(o, g.data.DeckText(key))
		}
	}
}

// darkenDeck byter tomma kort i resten av rummens lek mot nivåns mörka
// kort och blandar om. Kort som redan ligger i rum byts inte.
func (g *Game) darkenDeck(level int) {
	add := g.data.Leken.Morka[strconv.Itoa(level)]
	if len(add) == 0 {
		return
	}
	for _, k := range darkKinds {
		for range add[k] {
			i := slices.Index(g.roomDeck, cardEmpty)
			if i < 0 {
				break
			}
			g.roomDeck[i] = k
		}
	}
	g.rng.Shuffle(len(g.roomDeck), func(i, j int) { g.roomDeck[i], g.roomDeck[j] = g.roomDeck[j], g.roomDeck[i] })
}

// mapPiece: kartbiten visar rummen runt p, en ring ut och också snett, på
// hens egen karta. Bara rummen och dörrarna; det som ligger i dem vänds
// först när någon går in (docs/fler-kort-i-leken.md).
func (g *Game) mapPiece(p *Player) {
	ring := max(1, g.data.Leken.KartbitRing)
	for dy := -ring; dy <= ring; dy++ {
		for dx := -ring; dx <= ring; dx++ {
			x, y := p.X+dx, p.Y+dy
			// Kammaren visar kartbiten inte: den får man hitta genom värmen.
			if (dx == 0 && dy == 0) || !g.inBounds(x, y) || g.isChamber(x, y) {
				continue
			}
			g.reveal(x, y)
			if !p.known[y][x] {
				// Rummet är bara ritat: varelserna där ser hen först när
				// hen själv har stått i det (seesMonsterAt).
				if p.mapOnly == nil {
					p.mapOnly = newGrid[bool](g.size)
				}
				p.mapOnly[y][x] = true
			}
			p.known[y][x] = true
		}
	}
	g.lineCard(p, "handelse", "kartbit", g.data.DeckText("rubrik_kartbit"), g.data.DeckText("kartbit"), "syn", false)
}

// restInNiche: den som väntar (mellanslag) i den torra nischen hen själv hittade
// får ett liv, en gång, om ingen varelse står i rummet.
func (g *Game) restInNiche(p *Player) {
	r := &g.rooms[p.Y][p.X]
	if r.niche != p.ID || g.monsterAt(p.X, p.Y) != nil || p.HP >= g.maxHP(p) {
		return
	}
	r.niche = 0
	n := max(1, g.data.Leken.NischLiv)
	p.HP = min(g.maxHP(p), p.HP+n)
	g.lineCard(p, "handelse", "nisch", g.data.DeckText("rubrik_nisch"), g.data.DeckText("nisch_vila"), "info", false)
}

// whetBonus är Kraften brynstenen ger medan p är slipad.
func (g *Game) whetBonus(p *Player) int {
	if p.Whet > 0 {
		return g.data.Leken.BryneKraft
	}
	return 0
}

// hideState är gömstället i r som p ser det: "tom" när p kan gömma halva
// sitt guld där, "ditt" när p:s guld ligger under stenen, och annars inget.
func (g *Game) hideState(p *Player, r *Room) string {
	switch {
	case p == nil || !r.hide || r.Kind != "rum":
		return ""
	case r.hideBy == 0 && p.Treasure >= 2:
		return "tom"
	case r.hideBy == p.ID && r.hideGold > 0:
		return "ditt"
	}
	return ""
}

// takeHere: S i ett vanligt rum. Ur offerskålen tar man guldet, och ett
// vakna-kort läggs i ormens lek. Vid gömstället gömmer man halva sitt guld
// under stenen, eller tar fram det man har gömt (docs/fler-kort-i-leken.md).
func (g *Game) takeHere(p *Player) {
	if p.Status != statusIn || p.Cellar > 0 {
		return
	}
	r := &g.rooms[p.Y][p.X]
	if r.Kind != "rum" {
		return
	}
	if n := r.bowl; n > 0 {
		r.bowl = 0
		p.Treasure += n
		g.goldNote(p, "skal", n, "rum", g.roomShort(r))
		g.soundTo(p, "skatt")
		g.stirSerpent()
		g.cardLog(p, gameCard{Slag: "guld", Bild: "skal", Rubrik: g.data.DeckText("rubrik_skal"), Text: g.data.DeckText("skal_tagen", "antal", strconv.Itoa(n))})
		g.flipSeen(p, "guld", "skal", g.data.DeckText("rubrik_skal"), "lek_annan_skal")
		g.charmerFeels(true)
		return
	}
	switch g.hideState(p, r) {
	case "tom":
		n := p.Treasure / 2
		p.Treasure -= n
		r.hideBy, r.hideGold = p.ID, n
		g.goldNote(p, "gomt", -n, "rum", g.roomShort(r))
		g.lineCard(p, "handelse", "gomstalle", g.data.DeckText("rubrik_gomstalle"), g.data.DeckText("gomstalle_gomt", "antal", strconv.Itoa(n), "skatt", strconv.Itoa(p.Treasure)), "info", false)
	case "ditt":
		n := r.hideGold
		r.hideBy, r.hideGold = 0, 0
		p.Treasure += n
		g.goldNote(p, "hamtat", n, "rum", g.roomShort(r))
		g.soundTo(p, "skatt")
		g.cardLog(p, gameCard{Slag: "guld", Bild: "gomstalle", Rubrik: g.data.DeckText("rubrik_gomstalle"), Text: g.data.DeckText("gomstalle_hamtat", "antal", strconv.Itoa(n), "skatt", strconv.Itoa(p.Treasure))})
	}
}

// deadsHiddenGold: den som kliver in där en död vandrare har gömt guld
// hittar det under stenen.
func (g *Game) deadsHiddenGold(p *Player) {
	r := &g.rooms[p.Y][p.X]
	if r.hideGold == 0 || r.hideBy == p.ID {
		return
	}
	if o := g.playerByID(r.hideBy); o == nil || o.Status != statusDead {
		return
	}
	n := r.hideGold
	r.hideBy, r.hideGold = 0, 0
	p.Treasure += n
	g.goldNote(p, "gomt_annan", n, "rum", g.roomShort(r))
	g.soundTo(p, "skatt")
	g.cardLog(p, gameCard{Slag: "guld", Bild: "gomstalle", Rubrik: g.data.DeckText("rubrik_gomstalle"), Text: g.data.DeckText("gomstalle_annan", "antal", strconv.Itoa(n))})
}

// wallHand: en hand ur väggen tar guld ur p:s väska, och guldet blir löst
// guld i kammaren, åt den som kliver in där härnäst.
func (g *Game) wallHand(p *Player, room *Room) {
	lo, hi := g.data.Leken.HandMin, g.data.Leken.HandMax
	n := min(p.Treasure, lo+g.rng.IntN(max(1, hi-lo+1)))
	if n <= 0 {
		g.lineCard(p, "handelse", "hand", g.data.DeckText("rubrik_handen"), g.data.DeckText("handen_tom"), "varn", false)
		return
	}
	p.Treasure -= n
	g.goldNote(p, "hand", -n, "rum", g.roomShort(room))
	cx, cy := g.chamber()
	g.spillGold(cx, cy, n, "hand_guld")
	g.lineCard(p, "handelse", "hand", g.data.DeckText("rubrik_handen"), g.data.DeckText("handen", "antal", strconv.Itoa(n), "skatt", strconv.Itoa(p.Treasure)), "varn", false)
}

// sinkingLight: solen sjunker en runda för alla, men aldrig in i de sista
// rundorna (ljuset_sol). Solen hör till hela tornet, så alla inne får
// kortet (docs/bara-det-egna.md).
func (g *Game) sinkingLight(p *Player) {
	rubrik := g.data.DeckText("rubrik_ljuset")
	if g.sunRoundsLeft() <= g.data.Leken.LjusetSol {
		g.lineCard(p, "sol", "sol", rubrik, g.data.DeckText("ljuset_inte"), "dim", false)
		return
	}
	g.sun--
	for _, o := range g.inside() {
		key := "ljuset_andra"
		if o == p {
			key = "ljuset"
		}
		g.lineCard(o, "sol", "sol", rubrik, g.data.DeckText(key), "varn", false)
	}
}
