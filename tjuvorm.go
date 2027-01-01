package main

// Tjuvormen: varelsen som tar guld i stället för liv (stjal i
// data/monster.json, docs/fem-ideer.md). Den anfaller bara den som bär
// guld, och när den har tagit något flyr den genom en dörr i slutet av
// rundan. Den som fäller den får allt den har tagit, också från andra.

import "strconv"

// steal låter varelsen ta guld ur p:s väska och svarar med raden om det.
func (g *Game) steal(p *Player, m *Monster, t *MonsterType) string {
	n := min(t.Stjal, p.Treasure)
	if n <= 0 {
		return ""
	}
	p.Treasure -= n
	p.hit = true // figuren rycker till
	p.robbedBy = m.ID
	m.loot += n
	m.flees = true
	g.goldNote(p, "stulet", -n, "varelse", t.Kort)
	return g.data.MonsterText("stjal", "antal", strconv.Itoa(n), "skatt", strconv.Itoa(p.Treasure))
}

// thievesFlee låter varelserna som har stulit under rundan fly till ett
// rum bredvid där ingen vandrare står. Det sker när alla har gjort sina
// drag, så att den som slår mot den i samma runda inte slår i tomma luften.
// Den som ser den fly får veta åt vilket håll. Finns ingen väg står den kvar.
func (g *Game) thievesFlee() {
	for _, m := range g.monsters {
		if !m.flees {
			continue
		}
		m.flees = false
		var dirs []Dir
		for d := North; d <= West; d++ {
			if g.canMonsterGo(m, d) && !g.playerIn(m.X+dirDX[d], m.Y+dirDY[d]) {
				dirs = append(dirs, d)
			}
		}
		if len(dirs) == 0 {
			continue
		}
		d := dirs[g.rng.IntN(len(dirs))]
		for _, p := range g.players {
			if p != nil && p.Status == statusIn && p.Cellar == 0 && p.Dark == 0 && p.X == m.X && p.Y == m.Y {
				g.hearTo(p, g.data.MonsterText("flyr", g.monsterVars(m, p, "riktning", g.data.Riktningar[d])...), "varn")
			}
		}
		g.stepMonster(m, d)
	}
}

// botAfterThief: den som har blivit av med guld går efter varelsen som tog
// det, så länge den syns i rummet bredvid.
func (g *Game) botAfterThief(p *Player, bm *botMap, room roomView) (Dir, bool) {
	if p.robbedBy == 0 {
		return 0, false
	}
	for d := North; d <= West; d++ {
		if !room.D[d] {
			continue
		}
		if m, ok := bm.monsters[pos{p.X + dirDX[d], p.Y + dirDY[d]}]; ok && m.ID == p.robbedBy {
			return d, true
		}
	}
	return 0, false
}
