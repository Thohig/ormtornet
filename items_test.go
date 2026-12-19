package main

import (
	"strings"
	"testing"
)

func TestCarryThreeAndLeaveInRoom(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	putInRoom(g, pa, 4, 3)
	for range 3 {
		if !g.give(pa, "veke") {
			t.Fatal("väskan tog inte tre föremål")
		}
	}
	if g.give(pa, "rep") {
		t.Fatal("väskan tog ett fjärde")
	}
	// Ett föremål som inte får plats blir kvar i rummet.
	g.data.Foremal.Lista = []ItemType{*g.data.itemType("rep")}
	g.data.Foremal.Lista[0].Vikt = 1
	g.findItem(pa)
	if r := &g.rooms[3][4]; len(r.items) != 1 || r.items[0] != "rep" {
		t.Fatalf("rummet har %v", r.items)
	}
	// Bo tar det när han kommer in.
	putInRoom(g, pb, 4, 3)
	g.pickUp(pb)
	if pb.has("rep") == nil || len(g.rooms[3][4].items) != 0 {
		t.Fatal("Bo tog inte repet")
	}
	if st := g.stateFor(pb); len(st.Items) != 1 {
		t.Fatal("klienten ser inte föremålet")
	}
}

func TestRopeAmuletWick(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	putInRoom(g, p, 4, 3)

	g.give(p, "rep")
	g.trigger(p, g.data.trap("rasande_golv"), 0)
	if p.Cellar != 0 || p.has("rep") != nil {
		t.Fatalf("källaren %d, repet kvar %v", p.Cellar, p.has("rep") != nil)
	}

	g.give(p, "amulett")
	hp := p.HP
	g.trigger(p, g.data.trap("pilar"), 0)
	if p.HP != hp || p.has("amulett") != nil {
		t.Fatal("amuletten tog inte fällan")
	}
	if g.rooms[3][4].Mark == "" {
		t.Fatal("fällans tecken syns inte")
	}

	g.give(p, "veke")
	g.trigger(p, g.data.trap("morker"), 0)
	if p.Dark != 0 {
		t.Fatal("veken räckte inte")
	}
}

func TestShieldBreaksAfterThree(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	base := g.forsvar(p)
	g.give(p, "skold")
	for i := range 3 {
		if g.forsvar(p) != base+1 {
			t.Fatalf("träff %d: Försvar %d", i+1, g.forsvar(p))
		}
		g.shieldWear(p)
	}
	if p.has("skold") != nil || g.forsvar(p) != base {
		t.Fatal("skölden höll för mer än tre träffar")
	}
}

func TestSwordAndMail(t *testing.T) {
	g, a, b := startTwo(t)
	p := a.player
	k, f := g.kraft(p), g.forsvar(p)
	g.give(p, "svard")
	g.give(p, "brynja")
	if g.kraft(p) != k+1 || g.forsvar(p) != f+2 {
		t.Fatalf("Kraft %d, Försvar %d", g.kraft(p), g.forsvar(p))
	}
	// Med brynjan träffar slaget mot ryggen alltid när man flyr.
	sureHits(g)
	openRoom(g, p, 4, 3)
	typ := &g.data.Monster.Typer[0]
	typ.Kraft, typ.Lynne = 0, 100
	g.monsters = append(g.monsters, &Monster{ID: 61, Type: typ.ID, X: 4, Y: 3, HP: 9})
	hp := p.HP
	step(g, a, b, "E", actWait)
	if p.HP >= hp {
		t.Fatal("brynjan gjorde inte flykten långsam")
	}
}

// Svärdet med rött fäste ger Kraft +2 men tar ett liv varje runda i strid
// då vandraren inte anfaller.
func TestThirstingSword(t *testing.T) {
	g, a, b := startTwo(t)
	p := a.player
	k := g.kraft(p)
	g.give(p, "tarst_svard")
	if g.kraft(p) != k+2 {
		t.Fatalf("Kraft %d", g.kraft(p))
	}
	sureHits(g)
	putInRoom(g, p, 4, 3)
	typ := &g.data.Monster.Typer[0]
	typ.Lynne = 0
	m := &Monster{ID: 62, Type: typ.ID, X: 4, Y: 3, HP: 9}
	g.monsters = append(g.monsters, m)
	hp := p.HP
	step(g, a, b, actWait, actWait)
	if p.HP != hp-1 || !p.has("tarst_svard").cursed["tarst_svard"] {
		t.Fatalf("liv %d -> %d", hp, p.HP)
	}
	typ.Kraft = 0 // varelsen träffar inte
	hp = p.HP
	step(g, a, b, actAttack, actWait)
	if p.HP != hp {
		t.Fatalf("svärdet tog liv fast vandraren anföll: %d -> %d", hp, p.HP)
	}
}

func TestDoubleBottomBag(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	g.give(pb, "vaska")
	pb.Treasure = 90
	pa.Action, pb.Action = actAttack, actWait
	putInRoom(g, pa, 4, 3)
	putInRoom(g, pb, 4, 3)
	g.hit(pa, pb, 30, false)
	if pb.Treasure != 75 || pa.Treasure != 15 {
		t.Fatalf("Bo har %d, Alva %d", pb.Treasure, pa.Treasure)
	}
	if pb.has("vaska") == nil {
		t.Fatal("väskan försvann")
	}
}

// Slagrutan drar mot guld i ett grannrum som ingen har öppnat, bara
// genom en dörr och bara en gång per rum, och förbrukar en användning när
// den drar (docs/bara-det-egna.md, leken.go).
func TestDowsingRod(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	openRoom(g, p, 4, 4)
	for d := North; d <= West; d++ {
		n := &g.rooms[4+dirDY[d]][4+dirDX[d]]
		n.Walked, n.card = false, cardEmpty
	}
	g.chamberX, g.chamberY = 0, 8
	g.rooms[4][5].card = cardGold                             // öster: drar
	g.rooms[3][4].card, g.rooms[3][4].Walked = cardBowl, true // norr: någon har redan gått där
	g.dowse(p)
	if len(g.roundCardsOf(p)) != 0 {
		t.Fatal("slagruta utan slagruta")
	}
	g.give(p, "slagruta")
	full := p.has("slagruta").uses
	g.dowse(p)
	cards := g.roundCardsOf(p)
	if len(cards) != 1 || !strings.Contains(cards[0].Text, g.data.Riktningar[East]) || p.has("slagruta").uses != full-1 {
		t.Fatalf("slagrutan: %+v, %d kvar", cards, p.has("slagruta").uses)
	}
	g.dowse(p) // samma rum drar inte igen
	if len(g.roundCardsOf(p)) != 1 || p.has("slagruta").uses != full-1 {
		t.Fatal("slagrutan drog två gånger mot samma rum")
	}
	g.rooms[4][3].card = cardChest // väster, men utan dörr
	g.rooms[4][4].Doors[West] = false
	g.dowse(p)
	if len(g.roundCardsOf(p)) != 1 {
		t.Fatal("slagrutan drog genom väggen")
	}
	g.rooms[4][4].Doors[West] = true
	g.dowse(p)
	if c := g.roundCardsOf(p); len(c) != 2 || !strings.Contains(c[1].Text, g.data.Riktningar[West]) {
		t.Fatalf("kistan: %+v", c)
	}
}

func TestItemsResetWithNewTower(t *testing.T) {
	g, a, _ := startTwo(t)
	g.give(a.player, "rep")
	g.newTower()
	if len(a.player.items) != 0 {
		t.Fatal("föremålen följde med till nästa torn")
	}
}

// openRoom ställer p i ett rum med dörrar åt alla håll och tomma grannrum.
func openRoom(g *Game, p *Player, x, y int) {
	r := putInRoom(g, p, x, y)
	r.Doors = [4]bool{true, true, true, true}
	for d := North; d <= West; d++ {
		n := g.reveal(x+dirDX[d], y+dirDY[d])
		n.Kind, n.Event, n.Walked = "rum", "", true
		n.Doors[d.Opp()] = true
	}
}

func TestSmokeFleesWithoutBlow(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	openRoom(g, p, 4, 3)
	typ := &g.data.Monster.Typer[0]
	typ.Lynne = 100
	g.monsters = append(g.monsters, &Monster{ID: 60, Type: typ.ID, X: 4, Y: 3, HP: 9})
	g.give(p, "rokpulver")
	hp := p.HP
	g.actPlayer(p, "E", 0)
	g.playTurn(p)
	if p.HP != hp || p.X != 5 || p.has("rokpulver") != nil {
		t.Fatalf("liv %d av %d, står på %d", p.HP, hp, p.X)
	}
}

func TestItemActionsAreGone(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	g.give(p, "slagruta")
	g.actPlayer(p, "f1E", 0)
	if p.Action != "" {
		t.Fatalf("draget med föremål togs emot: %q", p.Action)
	}
}

// Spegelskärvan visar fällan i tid, och man kliver förbi, tre gånger
// (docs/bara-det-egna.md). Den visar inga andra rum.
func TestMirrorShowsTheTrapInTime(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	openRoom(g, p, 4, 3)
	p.known = newGrid[bool](g.size)
	p.known[3][4] = true
	g.give(p, "spegel")
	hp := p.HP
	for i := range 3 {
		logs(a)
		g.trigger(p, g.data.trap("pilar"), 0)
		if p.HP != hp {
			t.Fatalf("fälla %d slog till fast skärvan fanns", i+1)
		}
		if !containsPart(logs(a), g.data.trap("pilar").Kort) {
			t.Fatal("fällans kort saknas")
		}
	}
	if p.has("spegel") != nil {
		t.Fatal("skärvan finns kvar efter tre fällor")
	}
	for d := North; d <= West; d++ {
		if p.known[3+dirDY[d]][4+dirDX[d]] {
			t.Fatal("skärvan visade ett grannrum")
		}
	}
	g.trigger(p, g.data.trap("pilar"), 0)
	if p.HP == hp {
		t.Fatal("den fjärde fällan slog inte till")
	}
}

// I mörkret syns ingenting i skärvan.
func TestMirrorBlindInTheDark(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	openRoom(g, p, 4, 3)
	g.give(p, "spegel")
	p.Dark = 2
	hp := p.HP
	g.trigger(p, g.data.trap("pilar"), 0)
	if p.HP == hp || p.has("spegel").uses != 3 {
		t.Fatal("skärvan verkade i mörkret")
	}
}

func TestKnifeAndHourglass(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player

	openRoom(g, p, 4, 3)
	g.monsters = append(g.monsters, &Monster{ID: 61, Type: g.data.Monster.Typer[0].ID, X: 4, Y: 3, HP: 1})
	g.give(p, "kastkniv")
	gold := p.Treasure
	g.announceMonster(p)
	if g.monsterAt(4, 3) != nil || p.Treasure <= gold || p.has("kastkniv") != nil {
		t.Fatal("kniven fällde inte varelsen")
	}

	p.items = nil

}

// Timglaset håller porten öppen en runda till efter solnedgången, bara för
// den som bär det.
func TestHourglassGraceOnlyForBearer(t *testing.T) {
	g, a, b := startTwo(t)
	p, o := a.player, b.player
	g.give(p, "timglas")
	g.sun = 0
	if !g.anyGracedInside() || !g.portGrace() {
		t.Fatal("porten väntade inte")
	}
	if p.Status != statusIn || p.has("timglas") != nil {
		t.Fatalf("bäraren: %s, timglaset kvar %v", p.Status, p.has("timglas") != nil)
	}
	if o.Status != statusLost {
		t.Fatalf("den andra: %s", o.Status)
	}
	// Den som blev kvar får sitt sista kort nu, med kortraden i loggen.
	if o.lastCard == nil || o.lastCard.Slag != "forlorad" {
		t.Fatalf("den andra fick inget sista kort: %+v", o.lastCard)
	}
	if cards := g.roundCardsOf(o); len(cards) == 0 || cards[0].Slag != "forlorad" {
		t.Fatalf("kortet står inte bland rundans kort: %+v", cards)
	}
}

func TestFluteRedraws(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	g.give(p, "flojt")
	wake := -1
	for i, id := range g.deck {
		if c := g.data.card(id); c != nil && c.Vaknar {
			wake = i
		}
	}
	g.flute(p, wake)
	if p.has("flojt") != nil {
		t.Fatal("flöjten användes inte")
	}
}

func TestCursedItems(t *testing.T) {
	g, a, b := startTwo(t)
	p, o := a.player, b.player

	// Pärlan: varje näve lägger ett vakna-kort i leken. Värd 40 guld ute.
	g.give(p, "svart_parla")
	p.X, p.Y = g.center(), g.center()
	g.reveal(p.X, p.Y)
	for i, id := range g.deck { // dra ett sovkort
		if c := g.data.card(id); c != nil && !c.Vaknar {
			g.deck[0], g.deck[i] = g.deck[i], g.deck[0]
			break
		}
	}
	g.deck = g.deck[:1]
	g.take(p)
	if g.wakeCardsLeft() != 1 {
		t.Fatalf("%d vakna-kort efter en näve med pärlan", g.wakeCardsLeft())
	}
	if g.itemGold(p) != 40 {
		t.Fatalf("pärlan är värd %d", g.itemGold(p))
	}

	// Kronan: syns från grannrummet.
	p.items = nil
	g.give(p, "rostkrona")
	putInRoom(g, p, 4, 3)
	putInRoom(g, o, 5, 3)
	if v := viewOf(g.stateFor(o), p); v.Hidden {
		t.Fatal("kronan syns inte från grannrummet")
	}
}

func TestPilgrimLeavesCursed(t *testing.T) {
	g, p, _ := withClass(t, "pilgrim")
	putInRoom(g, p, 4, 3)
	g.rooms[3][4].items = []string{"mynt_hal"}
	g.pickUp(p)
	if p.has("mynt_hal") != nil || len(g.rooms[3][4].items) != 1 {
		t.Fatal("pilgrimen tog det förbannade myntet")
	}
}

func TestDeathDrop(t *testing.T) {
	g, a, b := startTwo(t)
	p, o := a.player, b.player
	putInRoom(g, p, 4, 3)
	// Den som dör tappar sina föremål i rummet, och nästa tar dem.
	g.give(p, "rep")
	g.give(p, "veke")
	g.damage(p, 99, false)
	if len(g.rooms[3][4].items) != 2 {
		t.Fatalf("rummet har %v", g.rooms[3][4].items)
	}
	putInRoom(g, o, 4, 3)
	g.pickUp(o)
	if o.has("rep") == nil || o.has("veke") == nil {
		t.Fatal("Bo tog inte det Alva tappade")
	}
}

// Kartritaren har ingen egen dryck utöver den alla börjar med sedan
// 2026-12-13 (docs/smasakerna.md).
func TestMapMakerHasNoPotion(t *testing.T) {
	_, p, _ := withClass(t, "kartritare")
	if p.Potions != 1 {
		t.Fatalf("kartritaren har %d drycker", p.Potions)
	}
}
