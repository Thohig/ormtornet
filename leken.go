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
)

// deckKinds är korten i den ordning de räknas fram; tomma fyller ut.
var deckKinds = []string{cardMonster, cardTrap, cardGold, cardItem, cardPotion, cardPassage}

// isDanger är sant för kort som rummen vid portarna aldrig får.
func isDanger(card string) bool {
	return card == cardMonster || card == cardTrap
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
	n := g.deckSize()
	var deck []string
	for _, k := range deckKinds {
		c := int(math.Round(g.data.Leken.Andelar[k] * float64(n)))
		for range min(c, n-len(deck)) {
			deck = append(deck, k)
		}
	}
	for len(deck) < n {
		deck = append(deck, cardEmpty)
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
	case cardEmpty:
	default:
		r.card = card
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
	p.stats.flipped++
	switch card {
	case cardGold:
		lo, hi := g.data.Leken.MyntMin, g.data.Leken.MyntMax
		n := lo + g.rng.IntN(max(1, hi-lo+1))
		n = max(1, int(float64(n)*g.classVal(p, "sok_guld", 1)))
		p.Treasure += n
		g.goldNote(p, "mynt", n, "rum", g.roomShort(room))
		g.soundTo(p, "skatt")
		text := g.data.DeckText("mynt", "antal", strconv.Itoa(n), "skatt", strconv.Itoa(p.Treasure))
		g.cardLog(p, gameCard{Slag: "guld", Bild: "guld", Rubrik: g.data.Text("kort_guld"), Text: text})
	case cardPotion:
		if g.classVal(p, "inga_drycker", 0) > 0 {
			// Den som aldrig tar drycker låter den stå; kortet läggs underst.
			g.returnRoomCard(card)
			g.lineCard(p, "dryck", "dryck", g.data.Text("kort_dryck_hittad"), g.data.DeckText("dryck_inte"), "dim", true)
			return
		}
		p.Potions++
		g.soundTo(p, "hitta")
		g.cardLog(p, gameCard{Slag: "dryck", Bild: "dryck", Rubrik: g.data.Text("kort_dryck_hittad"), Text: g.data.DeckText("dryck")})
	case cardPassage:
		if d, ok := g.secretPassage(p.X, p.Y); ok {
			g.soundAll("gang")
			g.lineCard(p, "gang", "gang", g.data.Text("kort_gang"), g.data.DeckText("gang", "riktning", g.data.Riktningar[d]), "syn", false)
		}
	case cardItem:
		g.findItem(p)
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
		if r, known := bm.rooms[n]; known && (!r.Other || r.K != "rum") {
			continue
		}
		doors = append(doors, d)
	}
	if len(doors) == 0 {
		return 0, false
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
