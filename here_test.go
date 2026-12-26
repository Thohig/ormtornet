package main

import (
	"encoding/json"
	"strconv"
	"strings"
	"testing"
)

// rooms ger rumsblocken som klienten har fått.
func rooms(c *Client) []roomMsg {
	var out []roomMsg
	for {
		select {
		case b := <-c.send:
			var m roomMsg
			if json.Unmarshal(b, &m) == nil && m.T == "rum" {
				out = append(out, m)
			}
		default:
			return out
		}
	}
}

func TestRoomBlockAtStart(t *testing.T) {
	g := testGame(t)
	a, b := testClient(), testClient()
	g.Join(a, "Alva")
	g.Join(b, "Bo")
	rooms(a)
	g.Ready(a)
	g.Ready(b)
	var got []roomMsg
	var entry []entryMsg
	for {
		var b []byte
		select {
		case b = <-a.send:
		default:
		}
		if b == nil {
			break
		}
		var head struct {
			T string `json:"t"`
		}
		json.Unmarshal(b, &head)
		switch head.T {
		case "rum":
			var m roomMsg
			json.Unmarshal(b, &m)
			got = append(got, m)
		case "intrade":
			var m entryMsg
			json.Unmarshal(b, &m)
			entry = append(entry, m)
		}
	}
	if len(got) != 1 || got[0].Text == "" || got[0].Kvar {
		t.Fatalf("vid starten väntades ett rumsblock med beskrivning, fick %+v", got)
	}
	// Början av vandringen står på inträdeskortet: bara den egna porten,
	// inte de andras (docs/bara-det-egna.md). Solen står bara i
	// solmätaren (docs/utan-loggen.md).
	if len(entry) != 1 {
		t.Fatalf("%d inträdeskort, inte 1", len(entry))
	}
	port := g.data.Text("start_port", "horn", g.data.Horn[a.player.Corner])
	if !strings.HasSuffix(entry[0].Kort.Text, port) {
		t.Errorf("inträdeskortet slutar inte med porten: %q", entry[0].Kort.Text)
	}
	if strings.Contains(got[0].Text, port) {
		t.Errorf("porten stod i rummet också: %q", got[0].Text)
	}
	if strings.Contains(got[0].Text+got[0].Har, strconv.Itoa(g.sun)+" ") {
		t.Errorf("solen stod i blocket: %+v", got[0])
	}
}

func TestRoomBlockTellsWhatIsHere(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	putInRoom(g, pa, 4, 4)
	putInRoom(g, pb, 4, 4)
	rooms(a)

	g.tellRoom(pa)
	got := rooms(a)
	want := g.data.Text("har_vandrare", "namn", "Bo")
	if len(got) != 1 || got[0].Kvar || got[0].Har != want {
		t.Fatalf("väntade ett block med %q, fick %+v", want, got)
	}

	g.tellRoom(pa)
	if got := rooms(a); len(got) != 0 {
		t.Fatalf("inget har ändrats, men fick %+v", got)
	}

	pb.X = 5
	g.tellRoom(pa)
	got = rooms(a)
	want = g.data.Text("har_vandrare_borta", "namn", "Bo")
	if len(got) != 1 || !got[0].Kvar || got[0].Text != "" || got[0].Har != want {
		t.Fatalf("väntade bara %q, fick %+v", want, got)
	}

	// Varelsen beskrivs med sin egen text, och samma text så länge den
	// står kvar.
	typ := g.data.Monster.Typer[0]
	g.monsters = append(g.monsters, &Monster{ID: 1, Type: typ.ID, X: 4, Y: 4, HP: 1})
	g.tellRoom(pa)
	got = rooms(a)
	want = typ.DykerUpp[1%len(typ.DykerUpp)]
	if len(got) != 1 || got[0].Har != want {
		t.Fatalf("väntade %q, fick %+v", want, got)
	}
	g.tellRoom(pa)
	if got := rooms(a); len(got) != 0 {
		t.Fatalf("varelsen står kvar, men fick %+v", got)
	}
}

// Ett känt, tomt rum säger bara att man känner igen det, och en fälla som
// har slagit till syns som ett spår utan sitt namn.
func TestRoomBlockShowsNotTells(t *testing.T) {
	g, a, _ := startTwo(t)
	pa := a.player
	r := putInRoom(g, pa, 3, 3)
	pa.told = told{}
	pa.described[3][3] = true
	rooms(a)
	g.tellRoom(pa)
	want := g.data.Text("har_igen", "rum", g.roomShort(r))
	if w, ok := g.warmPart(pa); ok {
		want += " " + w.text // rummet ligger nära kammaren
	}
	if got := rooms(a); len(got) != 1 || got[0].Har != want || got[0].Text != "" {
		t.Fatalf("ett känt, tomt rum ska ge %q, fick %+v", want, got)
	}
	g.tellRoom(pa)
	if got := rooms(a); len(got) != 0 {
		t.Fatalf("den som står kvar i ett tomt rum ska inte få något block, fick %+v", got)
	}
	trap := g.data.trap("roterande")
	r.Mark = trap.Tecken
	g.tellRoom(pa)
	got := rooms(a)
	if len(got) != 1 || got[0].Har != trap.SparEfter[0] {
		t.Fatalf("väntade spåret %q, fick %+v", trap.SparEfter[0], got)
	}
}

func TestRoomBlockWaitsInTheDark(t *testing.T) {
	g, a, _ := startTwo(t)
	pa := a.player
	putInRoom(g, pa, 4, 4)
	pa.Dark = 2
	rooms(a)
	g.tellRoom(pa)
	if got := rooms(a); len(got) != 1 || !got[0].Mork || got[0].Text != "" {
		t.Fatalf("i mörkret ska kortet bara säga att man inte ser, fick %+v", got)
	}
	g.tellRoom(pa)
	if got := rooms(a); len(got) != 0 {
		t.Fatalf("i mörkret ska inget mer block komma, fick %+v", got)
	}
	// När ljuset är tillbaka beskrivs rummet, som hen aldrig har sett.
	pa.Dark = 0
	g.tellRoom(pa)
	if got := rooms(a); len(got) != 1 || got[0].Text == "" || strings.Contains(got[0].Har, "känner igen") {
		t.Fatalf("när ljuset är tillbaka: %+v", got)
	}
}

func TestJourneyRoundHasRoom(t *testing.T) {
	g, a, b := startTwo(t)
	pa := a.player
	putInRoom(g, pa, 4, 4)
	putInRoom(g, b.player, 2, 2)
	step(g, a, b, actWait, actWait)
	if len(pa.journal) == 0 {
		t.Fatal("ingen runda i vandringen")
	}
	last := pa.journal[len(pa.journal)-1]
	if last.Room == "" {
		t.Fatalf("rundan i vandringen saknar rummet: %+v", last)
	}
}

// Spåren vandraren märker under rundan står på kortet Spåren, en gång
// var, och inte som egna rader eller i rumsblocket
// (docs/ljuden-som-kort.md, docs/bara-det-egna.md).
func TestRoomBlockCarriesWhatIsHeard(t *testing.T) {
	g, a, _ := startTwo(t)
	pa := a.player
	putInRoom(g, pa, 3, 3)
	pa.told = told{}
	g.tellRoom(pa)
	rooms(a)
	g.hearing = true
	g.hearTo(pa, "Färska fotspår leder åt norr.", "dim")
	g.hearTo(pa, "Färska fotspår leder åt norr.", "dim")
	g.hearing = false
	if l := logs(a); len(l) != 0 {
		t.Fatalf("ljudet kom som egna rader: %v", l)
	}
	pa.roundCards = nil
	g.tellRoom(pa)
	if got := rooms(a); len(got) != 0 {
		t.Fatalf("ljudet gav ett rumsblock: %+v", got)
	}
	cards := g.roundCardsOf(pa)
	if len(cards) != 1 || cards[0].Slag != "spar" || cards[0].Text != "Färska fotspår leder åt norr." {
		t.Fatalf("väntade kortet med ljudet en gång, fick %+v", cards)
	}
}

// Rummen har inga namn för spelarna: rumsblocket och texterna har bara
// beskrivningen, och varje rum har en kort beskrivning på båda språken.
func TestRoomsHaveNoNamesForPlayers(t *testing.T) {
	g := testGame(t)
	types := append([]RoomType{g.data.Ingang, g.data.Skattkammare}, g.data.Rumstyper...)
	for _, rt := range types {
		if rt.Kort == "" {
			t.Errorf("rummet %q har ingen kort beskrivning", rt.ID)
		}
	}
	a, b := testClient(), testClient()
	g.Join(a, "Alva")
	g.Join(b, "Bo")
	g.Ready(a)
	g.Ready(b)
	for _, raw := range drainAll(a) {
		for _, rt := range types {
			if rt.Namn != "" && strings.Contains(raw, rt.Namn) {
				t.Errorf("spelarsidan fick rummets namn %q: %s", rt.Namn, raw)
			}
		}
	}
}

// drainAll ger allt klienten har fått, som text.
func drainAll(c *Client) []string {
	var out []string
	for {
		select {
		case b := <-c.send:
			out = append(out, string(b))
		default:
			return out
		}
	}
}

// Fällorna har inga namn för spelarna: den som går i en fälla får texten
// om vad som händer, men aldrig fällans namn.
func TestTrapsHaveNoNamesForPlayers(t *testing.T) {
	for _, trap := range testGame(t).data.Fallor {
		g, a, _ := startTwo(t)
		if trap.Kort == "" {
			t.Errorf("fällan %q har ingen kort beskrivning", trap.ID)
		}
		p := a.player
		p.HP = 99
		putInRoom(g, p, 4, 4)
		drainAll(a)
		g.trigger(p, g.data.trap(trap.ID), 0)
		g.broadcastState()
		for _, raw := range drainAll(a) {
			// Fällans egna texter får använda vanliga ord som "mörkret".
			own := false
			for _, text := range trap.Texter {
				own = own || strings.Contains(raw, text)
			}
			if own {
				continue
			}
			if strings.Contains(raw, trap.Namn) || strings.Contains(raw, lowerFirst(trap.Namn)) {
				t.Errorf("spelarsidan fick fällans namn %q: %s", trap.Namn, raw)
			}
		}
	}
}

// Varelserna har inga namn för spelarna: varken i rumsblocket, striden,
// när de dör eller i tillståndet.
func TestMonstersHaveNoNamesForPlayers(t *testing.T) {
	for _, mt := range testGame(t).data.Monster.Typer {
		g, a, b := startTwo(t)
		if mt.Kort == "" || mt.KortBestamd == "" {
			t.Errorf("varelsen %q saknar kort beskrivning", mt.ID)
		}
		p := a.player
		p.HP = 99
		putInRoom(g, p, 4, 2)
		putInRoom(g, b.player, 1, 1)
		m := &Monster{ID: 77, Type: mt.ID, X: 4, Y: 2, HP: 1}
		g.monsters = append(g.monsters, m)
		drainAll(a)
		g.tellRoom(p)
		for range 6 {
			if g.monsterAt(4, 2) == nil {
				break
			}
			g.Act(a, actAttack, m.ID)
			g.Act(b, actWait, 0)
		}
		for _, raw := range drainAll(a) {
			if strings.Contains(raw, mt.Namn) || strings.Contains(raw, lowerFirst(mt.Namn)) {
				t.Errorf("spelarsidan fick varelsens namn %q: %s", mt.Namn, raw)
			}
		}
	}
}

// Spåret efter en fälla som nyss slog till mot vandraren står inte i
// blocket, eftersom blocket står före loggens rad om fällan.
func TestRoomBlockSkipsTrapThatJustHit(t *testing.T) {
	g, a, _ := startTwo(t)
	pa := a.player
	pa.HP = 99
	putInRoom(g, pa, 3, 3)
	pa.told = told{}
	trap := g.data.trap("roterande")
	g.trigger(pa, trap, 0)
	rooms(a)
	g.tellRoom(pa)
	for _, m := range rooms(a) {
		if strings.Contains(m.Har, trap.SparEfter[0]) {
			t.Fatalf("spåret stod i blocket samma runda: %+v", m)
		}
	}
	// Nästa runda har inget ändrats, och spåret sägs inte i efterhand.
	g.tellRoom(pa)
	if got := rooms(a); len(got) != 0 {
		t.Fatalf("spåret kom i efterhand: %+v", got)
	}
}

// En fälld varelse är inte "borta": den som fällde den får inget, de
// andra i rummet ser den ligga där.
func TestRoomBlockSlainMonster(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	putInRoom(g, pa, 4, 4)
	putInRoom(g, pb, 4, 4)
	m := &Monster{ID: 5, Type: g.data.Monster.Typer[0].ID, X: 4, Y: 4, HP: 1}
	g.monsters = append(g.monsters, m)
	g.tellRoom(pa)
	g.tellRoom(pb)
	rooms(a)
	rooms(b)
	g.defeat(pa, m)
	g.tellRoom(pa)
	g.tellRoom(pb)
	mt := g.data.monsterType(m.Type)
	borta := g.data.Text("har_varelse_borta", "varelse", upperFirst(mt.KortBestamd))
	for _, got := range rooms(a) {
		if strings.Contains(got.Har, borta) {
			t.Errorf("den som fällde varelsen fick %q", got.Har)
		}
	}
	want := g.data.Text("har_varelse_falld", "varelse", upperFirst(mt.KortBestamd))
	got := rooms(b)
	if len(got) != 1 || got[0].Har != want {
		t.Errorf("den andra väntades se %q, fick %+v", want, got)
	}
}

// En strid i grannrummet hörs inte: bara det egna rummet märks
// (docs/bara-det-egna.md).
func TestFightNextDoorNotHeard(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	putInRoom(g, pa, 2, 2)
	putInRoom(g, pb, 3, 2)
	m := &Monster{ID: 72, Type: g.data.Monster.Typer[0].ID, X: 3, Y: 2, HP: 9}
	g.monsters = append(g.monsters, m)
	g.tellRoom(pa)
	rooms(a)
	logs(a)
	g.duel(pb, m)
	pa.roundCards = nil
	g.tellRoom(pa)
	for _, c := range pa.roundCards {
		if c.Slag == "spar" {
			t.Fatalf("en strid i grannrummet hördes: %q", c.Text)
		}
	}
	if got := logs(a); len(got) > 0 {
		t.Fatalf("en strid i grannrummet hördes: %q", got)
	}
}

// Varelsen beskrivs helt första stridsrundan och kort rundorna efter.
func TestMonsterShortAfterFirstRound(t *testing.T) {
	g, a, _ := startTwo(t)
	for _, mt := range g.data.Monster.Typer {
		if mt.KortIgen == "" {
			t.Errorf("varelsen %q saknar kort_igen", mt.ID)
		}
	}
	m := &Monster{ID: 9, Type: g.data.Monster.Typer[0].ID}
	mt := g.data.monsterType(m.Type)
	if v := g.monsterVars(m, a.player); v[3] != mt.KortBestamd {
		t.Fatalf("första rundan väntades %q, fick %q", mt.KortBestamd, v[3])
	}
	if v := g.monsterVars(m, a.player); v[3] != mt.KortBestamd {
		t.Fatalf("samma runda väntades %q, fick %q", mt.KortBestamd, v[3])
	}
	g.round++
	if v := g.monsterVars(m, a.player); v[3] != mt.KortIgen {
		t.Fatalf("rundan efter väntades %q, fick %q", mt.KortIgen, v[3])
	}
}

// Porten man kom in genom beskrevs när vandringen började. Den som går ut
// ur den och tillbaka får bara raden om att hen känner igen rummet.
func TestOwnGateIsKnown(t *testing.T) {
	for try := 0; try < 20; try++ {
		g, a, _ := startTwo(t)
		p := a.player
		gx, gy := p.X, p.Y
		for d := Dir(0); d < 4; d++ {
			g.move(p, d, 0)
			if p.Status != statusIn || (p.X == gx && p.Y == gy) {
				continue
			}
			if r := &g.rooms[p.Y][p.X]; r.Event != "" || g.monsterAt(p.X, p.Y) != nil {
				break
			}
			g.tellRoom(p)
			rooms(a)
			g.move(p, d.Opp(), 0)
			if p.X != gx || p.Y != gy {
				break
			}
			g.tellRoom(p)
			got := rooms(a)
			if len(got) != 1 || got[0].Text != "" {
				t.Fatalf("tillbaka i porten: %+v", got)
			}
			return
		}
	}
	t.Skip("hittade ingen väg ut ur porten och tillbaka")
}

// En varelse man har fällt och en skål man har tömt står inte kvar på
// rumskortet, fast ingen text säger att de är borta.
func TestRoomCardForgetsWhatIsGone(t *testing.T) {
	g, a, _ := startTwo(t)
	pa := a.player
	r := putInRoom(g, pa, 4, 4)
	r.bowl = 30
	m := &Monster{ID: 5, Type: g.data.Monster.Typer[0].ID, X: 4, Y: 4, HP: 1}
	g.monsters = []*Monster{m}
	g.tellRoom(pa)
	rooms(a)
	bowl := g.data.Text("har_skal")
	g.defeat(pa, m)
	g.tellRoom(pa)
	if got := rooms(a); len(got) != 1 || !got[0].Kvar || got[0].Har != "" || !strings.HasPrefix(got[0].Nu, bowl) {
		t.Fatalf("efter segern: %+v", got)
	}
	pa.roundRoom = nil
	g.takeHere(pa)
	g.tellRoom(pa)
	if got := rooms(a); len(got) != 1 || strings.Contains(got[0].Nu, bowl) {
		t.Fatalf("efter skålen: %+v", got)
	}
	if pa.roundRoom != nil && pa.roundRoom.Har == "" {
		t.Fatal("Din vandring fick ett tomt rum")
	}
	g.tellRoom(pa)
	if got := rooms(a); len(got) != 0 {
		t.Fatalf("inget har ändrats: %+v", got)
	}
}

// Ett rum andra har gått i är nytt för den som kommer dit första gången,
// och känt nästa gång. Blir ett känt rum tomt säger kortet var man står.
func TestRoomIsNewToEachWanderer(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	putInRoom(g, pa, 4, 4)
	g.tellRoom(pa)
	pa.X = 3
	r := putInRoom(g, pb, 4, 4)
	rooms(b)
	g.tellRoom(pb)
	if got := rooms(b); len(got) != 1 || got[0].Text == "" || strings.Contains(got[0].Har, "känner igen") {
		t.Fatalf("Bo har aldrig varit här: %+v", got)
	}
	// Alva kommer tillbaka och möter Bo, som sedan går.
	pa.told, pa.X = told{ok: true}, 4
	rooms(a)
	g.tellRoom(pa)
	if got := rooms(a); len(got) != 1 || got[0].Text != "" {
		t.Fatalf("Alva har varit här: %+v", got)
	}
	pb.X = 5
	g.tellRoom(pa)
	known := g.data.Text("har_igen", "rum", g.roomShort(r))
	if got := rooms(a); len(got) != 1 || !strings.HasPrefix(got[0].Nu, known) || got[0].Har != g.data.Text("har_vandrare_borta", "namn", "Bo") {
		t.Fatalf("när Bo har gått: %+v", got)
	}
}

// En fälla som kastar en vidare tar inte med sig förra rummets beskrivning.
func TestTurningRoomKeepsDescriptionsApart(t *testing.T) {
	for range 20 {
		g, a, _ := startTwo(t)
		pa := a.player
		openRoom(g, pa, 4, 3)
		g.monsters = nil
		g.tellRoom(pa)
		for d := North; d <= West; d++ {
			pa.described[3+dirDY[d]][4+dirDX[d]] = true
		}
		target := &g.rooms[2][4]
		target.Doors = [4]bool{false, false, true, false} // bara vägen tillbaka
		target.Walked, target.Event = false, "roterande"
		pa.described[2][4] = false
		rooms(a)
		g.move(pa, North, 0)
		g.tellRoom(pa)
		if pa.X == 4 && pa.Y == 2 {
			continue // tillbaka i det nya rummet
		}
		for _, m := range rooms(a) {
			if m.Text != "" {
				t.Fatalf("ett känt rum fick beskrivningen %q", m.Text)
			}
		}
		if pa.described[2][4] {
			t.Fatal("rummet hen kastades ut ur räknas som sett")
		}
	}
}

// Den som dör eller faller genom golvet har inte gått.
func TestGoneIsNotAlwaysLeft(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	left := g.data.Text("har_vandrare_borta", "namn", "Bo")
	meet := func() {
		putInRoom(g, pa, 4, 4)
		putInRoom(g, pb, 4, 4)
		pa.told = told{}
		g.tellRoom(pa)
		rooms(a)
	}
	meet()
	pb.Cellar = 2
	g.tellRoom(pa)
	if got := rooms(a); len(got) != 1 || got[0].Har != g.data.Text("har_vandrare_foll", "namn", "Bo") || strings.Contains(got[0].Nu, "Bo") {
		t.Fatalf("Bo föll genom golvet: %+v", got)
	}
	pb.Cellar = 0
	meet()
	g.kill(pb)
	g.tellRoom(pa)
	if got := rooms(a); len(got) != 1 || strings.Contains(got[0].Har, left) || !strings.Contains(got[0].Har, "Här föll Bo") {
		t.Fatalf("Bo dog: %+v", got)
	}
}

// Den som stod kvar medan det var mörkt får inte veta som en nyhet att
// någon har gått, när hen gick för flera rundor sedan: när ljuset är
// tillbaka står det som syns nu.
func TestRoomBlockStartsOverAfterDark(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	putInRoom(g, pa, 4, 4)
	putInRoom(g, pb, 4, 4)
	g.tellRoom(pa)
	rooms(a)

	pa.Dark = 2
	pb.X = 5 // Bo går medan Alva inte ser
	g.tellRoom(pa)
	g.tellRoom(pa)
	rooms(a)
	pa.Dark = 0
	g.tellRoom(pa)
	left := g.data.Text("har_vandrare_borta", "namn", "Bo")
	for _, m := range rooms(a) {
		if strings.Contains(m.Har, left) || strings.Contains(m.Nu, left) || m.Kvar {
			t.Fatalf("efter mörkret står att Bo har gått, som en ändring: %+v", m)
		}
	}
}
