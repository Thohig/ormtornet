package main

// Fällor, sökande och drycker. Texter och siffror kommer från data/fallor.json;
// här står bara vad varje fälla gör.

import (
	"strconv"
	"strings"
)

type pingMsg struct {
	T    string `json:"t"`
	X    int    `json:"x"`
	Y    int    `json:"y"`
	Slot int    `json:"slot"`
}

// damage drar liv. Når livet noll dör spelaren.
func (g *Game) damage(p *Player, n int, announce bool) {
	if n <= 0 || p.Status != statusIn {
		return
	}
	p.HP = max(0, p.HP-n)
	p.hit = true
	g.soundTo(p, "skada")
	if p.HP == 0 {
		g.kill(p)
	}
}

func (g *Game) kill(p *Player) {
	g.dropAll(p)
	p.Status = statusDead
	g.chronicleDeath(p)
	p.Stuck, p.Cellar, p.Poison, p.Dark = 0, 0, 0, 0
	p.Action = ""
	text := g.data.Text("dod")
	if p.Treasure > 0 && g.inBounds(p.X, p.Y) {
		// Guldet blir kvar där hen föll (dropGold), och det står på kortet.
		text += " " + g.data.Text("guld_kvar_du", "guld", strconv.Itoa(p.Treasure))
	}
	g.endCard(p, gameCard{Slag: "dod", Bild: "dod", Rubrik: g.data.Text("kort_dod"), Text: text, Stor: true})
	g.announceDeath(p)
	g.dropGold(p)
	g.soundAll("dod")
}

// trigger låter en fälla slå till mot spelaren.
func (g *Game) trigger(p *Player, t *Trap, depth int) {
	if t == nil || p.Status != statusIn {
		return
	}
	room := &g.rooms[p.Y][p.X]
	region := g.data.region(p.X, p.Y, g.size)
	roomName := g.roomShort(room)
	room.Mark = t.Tecken
	// Fjällamuletten tar nästa fälla. Tecknet syns ändå.
	// Amulettens text står på fällans kort, inte på ett eget.
	saved := ""
	if g.useItemSay(p, "amulett", func(text string) { saved = text }, "falla", t.Kort) {
		if saved == "" {
			saved = g.data.Text("kort_forbi")
		}
		g.trapCard(p, t, saved, true)
		return
	}
	p.see(t.ID)
	p.trapNow = t.ID
	p.stats.traps++
	p.hurt("falla", t.Kort)

	// Fällan har inget namn för spelarna: texten säger vad som händer.
	text := pick(t.Texter)
	g.trapCard(p, t, text, false)
	general := ""
	if other := pick(t.Andra); other != "" {
		general = fill(other, "namn", p.Name, "region", region, "rum", roomName)
	}
	if t.ID == "eko" || t.ID == "klocka" {
		// Ekot och klockan hörs lika i hela tornet.
		if general != "" {
			g.hearOthers(p, general, "info")
		}
	} else {
		g.hear(p.X, p.Y, "ljud_falla", general, "info", p)
	}

	// Ljud som hörs i hela tornet, eller bara för den som drabbas.
	switch t.ID {
	case "klocka", "eko", "fallgaller", "rasande_golv":
		g.soundAll(t.ID)
	default:
		g.soundTo(p, t.ID)
	}

	switch t.ID {
	case "fallgaller", "skinn":
		p.Stuck = max(p.Stuck, t.Rundor)
	case "ormgrop", "tander":
		p.Stuck = max(p.Stuck, t.Rundor)
		g.damage(p, t.Skada, true)
	case "sur_pol":
		// Guldet fräts bort och hamnar hos ingen. Väskan med dubbel botten
		// skyddar hälften, som när ormen vaknar.
		if lost := g.hiddenShare(p, int(float64(p.Treasure)*t.Andel+0.5)); lost > 0 {
			p.Treasure -= lost
			g.goldNote(p, "pol", -lost)
		}
	case "pilar":
		g.damage(p, t.Skada, true)
	case "dimma":
		if g.is(p, "ortkvinna") {
			g.classCard(p, g.data.Text("klass_ortkvinna_gift"))
		} else {
			p.Poison = max(p.Poison, t.Rundor)
		}
		g.damage(p, t.Skada, true)
	case "rasande_golv":
		g.damage(p, t.Skada, true)
		if p.Status == statusIn && !g.useItem(p, "rep") {
			p.Cellar = max(1, t.Rundor)
			p.Stuck = 0
			// Fällans kort säger att man faller ner; tillståndskortet
			// källarvalven står sedan bland tecknen.
		}
	case "roterande":
		var doors []Dir
		for d := North; d <= West; d++ {
			if room.Doors[d] {
				doors = append(doors, d)
			}
		}
		if len(doors) > 0 && depth < 2 {
			g.move(p, doors[g.rng.IntN(len(doors))], depth+1)
		}
	case "klocka":
		g.sun -= max(1, t.Sol)
		g.chronicle("kronika_klocka", "namn", p.Name)
	case "morker":
		if g.lightRounds > 0 {
			g.lineCard(p, "morker", "gluggar", g.data.Text("kort_morker_slut"), g.data.Text("ljus_morker"), "info", true)
		} else if !g.keepsLight(p) && !g.useItem(p, "veke") {
			p.Dark = max(p.Dark, g.darkRounds(p, t.Rundor))
		}
	case "eko":
		for _, o := range g.players {
			if o != nil {
				g.send(o.client, pingMsg{T: "ping", X: p.X, Y: p.Y, Slot: p.Slot})
			}
		}
	}
}

// trapCard lägger fällans spelkort, med den korta beskrivningen som
// rubrik. svag är en fälla vandraren klev förbi.
// En fälla som slog till står som kortrad i loggen; amuletten som tog den
// har redan sagt det i loggen.
func (g *Game) trapCard(p *Player, t *Trap, text string, svag bool) {
	if g.snareLine != "" {
		text = strings.TrimSpace(text + " " + g.snareLine)
	}
	c := gameCard{Slag: "falla", Bild: cardImage(t.Bild, t.ID), Rubrik: t.Kort, Text: text, Svag: svag}
	if svag {
		g.addCard(p, c)
		return
	}
	g.cardLog(p, c)
}

// besideKnown är sant när ett rum bredvid (x, y) finns på p:s egen karta.
func (g *Game) besideKnown(p *Player, x, y int) bool {
	if p.known == nil {
		return false
	}
	for d := North; d <= West; d++ {
		nx, ny := x+dirDX[d], y+dirDY[d]
		if g.inBounds(nx, ny) && p.known[ny][nx] {
			return true
		}
	}
	return false
}

// leaveCellar låter spelaren klättra upp i ett slumpat rum, aldrig ett
// rasat. Rummet ligger högst kallare_upp_inom rum från där hen föll, och
// helst bredvid ett rum hen själv har varit i, så att hen hittar en väg
// hem (provspelet 2026-11-26).
func (g *Game) leaveCellar(p *Player) {
	var spots, near, homely [][2]int
	within := g.data.Regler.KallareUppInom
	for y := range g.size {
		for x := range g.size {
			if g.cornerIndex(x, y) >= 0 || g.isChamber(x, y) || (x == p.X && y == p.Y) || g.rooms[y][x].blocked > 0 {
				continue
			}
			spots = append(spots, [2]int{x, y})
			if within > 0 && abs(x-p.X)+abs(y-p.Y) > within {
				continue
			}
			near = append(near, [2]int{x, y})
			if g.besideKnown(p, x, y) {
				homely = append(homely, [2]int{x, y})
			}
		}
	}
	switch {
	case len(homely) > 0:
		spots = homely
	case len(near) > 0:
		spots = near
	}
	s := spots[g.rng.IntN(len(spots))]
	p.X, p.Y = s[0], s[1]
	room := g.reveal(p.X, p.Y)
	room.Event = "" // ingen ny fälla direkt efter källaren
	room.Walked = true
	g.noteRoom(p)
	g.newRoomSound(p)
	text := g.data.Text("kallare_ut", "rum", g.roomShort(room))
	g.cardLog(p, gameCard{Slag: "kallare", Bild: "kallare", Rubrik: g.data.Text("kort_kallare_upp"), Text: text})
	g.describeLater(p, room, p.X, p.Y)
	g.noticeTrail(p)
	g.pickUp(p)
	g.hornListen(p)
	// De andra hör luckan, utan namn, på kortet Ljud genom väggarna.
	g.hearOthers(p, g.data.Text("kallare_ut_andra", "region", g.data.region(p.X, p.Y, g.size)), "info")
	g.announceMonster(p)
}

// search letar igenom rummet. Varje rum kan bara genomsökas en gång.
func (g *Game) search(p *Player) {
	room := &g.rooms[p.Y][p.X]
	if room.Kind != "rum" || room.Searched {
		return
	}
	room.Searched = true
	p.stats.searched++
	outcome := weighted(g.rng, g.data.Sok.Vikter)
	if outcome == "inget" && g.rng.Float64() < g.classVal(p, "foremal_i_stallet", 0) {
		outcome = "foremal" // tjuven hittar oftare något
	}
	switch outcome {
	case "skatt":
		lo, hi := g.data.Regler.SokSkattMin, g.data.Regler.SokSkattMax
		n := lo + g.rng.IntN(max(1, hi-lo+1))
		n = max(1, int(float64(n)*g.classVal(p, "sok_guld", 1)))
		p.Treasure += n
		g.goldNote(p, "sok", n, "rum", g.roomShort(room))
		g.soundTo(p, "skatt")
		text := g.data.SearchText("skatt", "antal", strconv.Itoa(n), "skatt", strconv.Itoa(p.Treasure))
		g.cardLog(p, gameCard{Slag: "guld", Bild: "guld", Rubrik: g.data.Text("kort_guld"), Text: text})
	case "dryck":
		if g.classVal(p, "inga_drycker", 0) > 0 {
			g.soundTo(p, "inget")
			g.searchCard(p, g.data.SearchText("inget"))
			return
		}
		p.Potions++
		g.soundTo(p, "hitta")
		text := g.data.SearchText("dryck")
		g.cardLog(p, gameCard{Slag: "dryck", Bild: "dryck", Rubrik: g.data.Text("kort_dryck_hittad"), Text: text})
	case "gang":
		if d, ok := g.secretPassage(p.X, p.Y); ok {
			g.soundAll("gang")
			g.lineCard(p, "gang", "gang", g.data.Text("kort_gang"), g.data.SearchText("gang", "riktning", g.data.Riktningar[d]), "syn", false)
		} else {
			g.soundTo(p, "inget")
			g.searchCard(p, g.data.SearchText("gang_ingen"))
		}
	case "foremal":
		g.findItem(p)
	case "falla":
		g.prefaceCard(p, g.data.SearchText("falla"))
		g.trigger(p, g.data.randomTrap(g.rng), 0)
	default:
		// Kartritaren hittar alltid en hemlig gång om det går att göra en.
		if g.is(p, "kartritare") {
			if d, ok := g.secretPassage(p.X, p.Y); ok {
				g.soundAll("gang")
				g.lineCard(p, "gang", "gang", g.data.Text("kort_gang"), g.data.SearchText("gang", "riktning", g.data.Riktningar[d]), "syn", false)
				return
			}
		}
		g.soundTo(p, "inget")
		g.searchCard(p, g.data.SearchText("inget"))
	}
}

// secretPassage öppnar en vägg mot ett grannrum. Hörn och kammare har fasta
// dörrar och deras grannar har redan öppningar mot dem.
func (g *Game) secretPassage(x, y int) (Dir, bool) {
	room := &g.rooms[y][x]
	var cand []Dir
	for d := North; d <= West; d++ {
		nx, ny := x+dirDX[d], y+dirDY[d]
		if room.Doors[d] || !g.inBounds(nx, ny) {
			continue
		}
		if _, fixed := g.fixedDoors(nx, ny); fixed {
			continue
		}
		cand = append(cand, d)
	}
	if len(cand) == 0 {
		return 0, false
	}
	d := cand[g.rng.IntN(len(cand))]
	room.Doors[d] = true
	if n := &g.rooms[y+dirDY[d]][x+dirDX[d]]; n.Revealed {
		n.Doors[d.Opp()] = true
	}
	return d, true
}

func (g *Game) drink(p *Player) {
	if p.Potions <= 0 {
		return
	}
	p.Potions--
	p.HP = min(g.maxHP(p), p.HP+int(g.classVal(p, "dryck_helar", float64(g.data.Regler.DryckHelar))))
	g.soundTo(p, "drick")
	text := g.data.Text("drick", "liv", strconv.Itoa(p.HP))
	if p.Poison > 0 {
		p.Poison = 0
		text += " " + g.data.Text("drick_gift")
	}
	g.cardLog(p, gameCard{Slag: "dryck", Bild: "dryck", Rubrik: g.data.Text("kort_drack"), Text: text})
	g.hear(p.X, p.Y, "ljud_drick", "", "dim", p)
}
