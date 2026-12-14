package main

import (
	"strings"
	"testing"
)

// classGame ger ett torn med klasser i lobbyn och två anslutna vandrare.
func classGame(t *testing.T) (*Game, *Client, *Client) {
	t.Helper()
	g := testGame(t)
	g.cfg.Classes = true
	a, b := testClient(), testClient()
	g.Join(a, "Alva")
	g.Join(b, "Bo")
	return g, a, b
}

// withClass startar en vandring där Alva har klassen id.
func withClass(t *testing.T, id string) (*Game, *Player, *Player) {
	t.Helper()
	g, a, b := classGame(t)
	g.Ready(a)
	g.Ready(b)
	if g.phase != phaseChoose {
		t.Fatalf("klassvalet började inte, fasen är %q", g.phase)
	}
	g.ChooseClass(a, id)
	if a.player.classID != id {
		t.Fatalf("kunde inte välja %s", id)
	}
	g.startGame()
	if g.phase != phasePlay {
		t.Fatal("spelet startade inte")
	}
	return g, a.player, b.player
}

func TestClassChoosing(t *testing.T) {
	g, a, b := classGame(t)
	pa, pb := a.player, b.player
	// I lobbyn är korten till för att önska (onskan.go), inte för att välja.
	if st := g.stateFor(pa); len(st.Offer) != len(g.data.Klasser) || st.Offer[0].Tagen != "" {
		t.Fatalf("korten i lobbyn: %+v", st.Offer)
	}
	g.ChooseClass(a, "tjuv")
	if pa.classID != "" {
		t.Fatal("klass vald i lobbyn")
	}
	g.Ready(a)
	g.Ready(b)
	if g.phase != phaseChoose {
		t.Fatalf("fasen är %q, inte klassval", g.phase)
	}
	st := g.stateFor(pa)
	if len(st.Offer) != len(g.data.Klasser) || st.DeadlineMs <= 0 {
		t.Fatalf("%d kort, %d ms kvar", len(st.Offer), st.DeadlineMs)
	}
	id := g.data.Klasser[0].ID
	g.ChooseClass(a, id)
	if pa.classID != id || pa.HP != g.maxHP(pa) {
		t.Fatalf("valet gick inte igenom: %q, %d liv", pa.classID, pa.HP)
	}
	// Alva kan inte byta, och Bo kan inte ta samma kort.
	g.ChooseClass(a, g.data.Klasser[1].ID)
	g.ChooseClass(b, id)
	if pa.classID != id || pb.classID != "" || g.phase != phaseChoose {
		t.Fatalf("Alva %q, Bo %q, fasen %q", pa.classID, pb.classID, g.phase)
	}
	if v := g.stateFor(pb).Offer[0]; v.Tagen != "Alva" || v.Din {
		t.Fatalf("kortet visar inte vem som tog det: %+v", v)
	}
	// När alla har valt börjar vandringen.
	g.ChooseClass(b, g.data.Klasser[2].ID)
	if g.phase != phasePlay || pb.classID != g.data.Klasser[2].ID {
		t.Fatalf("fasen %q, Bo %q", g.phase, pb.classID)
	}
	if v := viewOf(g.stateFor(pa), pb); v.Class == "" {
		t.Fatal("klassen syns inte i listan")
	}
}

func TestClassChoosingTimesOut(t *testing.T) {
	g, a, b := classGame(t)
	g.Ready(a)
	g.Ready(b)
	g.ChooseClass(a, "tjuv")
	// Tiden är slut: Bo får ett av de lediga korten.
	g.startGame()
	if b.player.classID == "" || b.player.classID == "tjuv" {
		t.Fatalf("Bo fick %q", b.player.classID)
	}
}

func TestClassesOff(t *testing.T) {
	g := testGame(t)
	a := testClient()
	g.Join(a, "Alva")
	g.begin()
	if g.phase != phasePlay || g.classOf(a.player) != nil {
		t.Fatalf("fasen %q, klass %v fast klasserna är av", g.phase, g.classOf(a.player))
	}
}

// AI-spelaren väntar tills människan har valt och tar sedan den lediga
// klass den helst vill ha.
func TestBotPicksPreferredClass(t *testing.T) {
	g := testGame(t)
	g.cfg.Classes = true
	g.AddBots(1)
	a := testClient()
	g.Join(a, "Alva")
	g.Ready(a)
	var bot *Player
	for _, p := range g.players {
		if p != nil && p.bot != nil {
			bot = p
		}
	}
	if bot == nil {
		t.Fatal("ingen AI-spelare")
	}
	if bot.classID != "" {
		t.Fatalf("AI-spelaren valde %q före människan", bot.classID)
	}
	want := bot.bot.pers.Klasser
	if len(want) < 2 {
		t.Skip("personligheten har för få önskade klasser")
	}
	// Alva tar AI-spelarens favorit, så den får nöja sig med nästa.
	g.ChooseClass(a, want[0])
	if a.player.classID != want[0] {
		t.Fatalf("Alva fick %q, inte %q", a.player.classID, want[0])
	}
	if bot.classID != want[1] {
		t.Fatalf("AI-spelaren valde %q, inte %q", bot.classID, want[1])
	}
	if g.phase != phasePlay {
		t.Fatalf("fasen är %q efter att alla valt", g.phase)
	}
}

// När tiden tar slut får människan sitt kort före AI-spelarna.
func TestBotWaitsWhenTimeRunsOut(t *testing.T) {
	g := testGame(t)
	g.cfg.Classes = true
	g.AddBots(2)
	a := testClient()
	g.Join(a, "Alva")
	g.Ready(a)
	g.startGame()
	for _, p := range g.players {
		if p != nil && p.classID == "" {
			t.Fatalf("%s fick ingen klass", p.Name)
		}
	}
}

func TestLegoknektStrong(t *testing.T) {
	g, pa, pb := withClass(t, "legoknekt")
	if pa.HP != g.data.Regler.Liv {
		t.Fatalf("legoknekten har %d liv", pa.HP)
	}
	if g.kraft(pa) != 3 || g.forsvar(pa) != 2 {
		t.Fatalf("legoknekten har Kraft %d och Försvar %d", g.kraft(pa), g.forsvar(pa))
	}
	if g.kraft(pb) >= g.kraft(pa) {
		t.Fatal("den andra klassen slår lika hårt")
	}
}

// Kartritaren som flyr blir alltid träffad när varelsen anfaller.
func TestKartritareFleeAlwaysHit(t *testing.T) {
	g, pa, _ := withClass(t, "kartritare")
	sureHits(g)
	putInRoom(g, pa, 4, 3)
	g.rooms[3][4].Doors[North] = true
	g.reveal(4, 2)
	typ := &g.data.Monster.Typer[0]
	typ.Kraft, typ.Lynne = 0, 100 // träffar annars aldrig
	g.monsters = append(g.monsters, &Monster{ID: 50, Type: typ.ID, X: 4, Y: 3, HP: 10})
	hp := pa.HP
	g.actPlayer(pa, "N", 0)
	g.playTurn(pa)
	if pa.HP >= hp {
		t.Fatal("kartritaren kom undan")
	}
}

func TestOrtkvinna(t *testing.T) {
	g, pa, _ := withClass(t, "ortkvinna")
	if pa.Potions != 2 {
		t.Fatalf("%d drycker", pa.Potions)
	}
	putInRoom(g, pa, 4, 3)
	g.trigger(pa, g.data.trap("dimma"), 0)
	if pa.Poison != 0 {
		t.Fatal("giftet bet")
	}
	hp := pa.HP
	g.drink(pa)
	if pa.HP != min(g.maxHP(pa), hp+3) {
		t.Fatalf("drycken gav %d liv", pa.HP-hp)
	}
}

func TestThiefLootAndPilgrimPeace(t *testing.T) {
	g, pa, pb := withClass(t, "tjuv")
	pb.Treasure = 100
	if got := g.loot(pa, pb); got != 50 {
		t.Fatalf("tjuven tog %d", got)
	}
	if got := g.loot(pb, pa); got != 0 {
		t.Fatalf("utan skatt: %d", got)
	}

	g2, pilgrim, other := withClass(t, "pilgrim")
	other.Treasure = 90
	putInRoom(g2, pilgrim, 4, 3)
	putInRoom(g2, other, 4, 3)
	pilgrim.Action = actAttack
	hp := other.HP
	g2.ambush(pilgrim, other)
	if other.HP != hp || other.Treasure != 90 {
		t.Fatal("pilgrimen slog")
	}
}

func TestKartritareSeesAll(t *testing.T) {
	g, pa, pb := withClass(t, "kartritare")
	putInRoom(g, pb, 6, 6)
	if !hasRoom(g.stateFor(pa), 6, 6) {
		t.Fatal("kartritaren ser inte rummet")
	}
	// Kartritaren ger inte bort sin karta när de möts.
	putInRoom(g, pa, 6, 6)
	pb.met = ""
	g.reveal(2, 2).Walked = true
	g.meetIfNew(pb)
	if pb.known[2][2] {
		t.Fatal("Bo fick kartritarens karta")
	}
}

// Kartritaren ser genom dörrarna in i grannrummen, men de räknas inte som
// hittade: ingen annan ser dem, och fällan där väntar på den som går in.
func TestKartritarePeeks(t *testing.T) {
	{
		g, pa, pb := withClass(t, "kartritare")
		r := putInRoom(g, pa, 4, 4)
		r.Doors = [4]bool{false, true, false, false}
		g.noteRoom(pa)
		if !hasRoom(g.stateFor(pa), 5, 4) {
			t.Fatal("kartritaren ser inte in i rummet åt öster")
		}
		if hasRoom(g.stateFor(pa), 3, 4) {
			t.Fatal("kartritaren ser genom väggen")
		}
		if hasRoom(g.stateFor(pb), 5, 4) {
			t.Fatal("Bo ser rummet kartritaren bara tittade in i")
		}
		n := &g.rooms[4][5]
		n.Kind, n.Event = "rum", g.data.Fallor[0].ID
		n.Doors[West] = true
		putInRoom(g, pb, 4, 4)
		pb.HP = 50
		g.move(pb, East, 0)
		if n.Event != "" {
			t.Fatal("fällan gick inte av för Bo")
		}
		if !hasRoom(g.stateFor(pa), 5, 4) {
			t.Fatal("rummet försvann från kartritarens karta")
		}
	}
}

// Ormtjusaren ser i kammaren hur många vakna-kort som är kvar, också som
// ett tal för korten på sömnmätaren. Andra ser bara hur djupt ormen sover.
func TestOrmtjusareSeesWakeCards(t *testing.T) {
	g, pa, pb := withClass(t, "ormtjusare")
	pa.X, pa.Y, pb.X, pb.Y = g.center(), g.center(), g.center(), g.center()
	g.reveal(g.center(), g.center())
	if st := g.stateFor(pa); st.WakeCards == nil || *st.WakeCards != g.wakeCardsLeft() || st.Sleep < 0 {
		t.Fatalf("ormtjusaren: sömn %d, vakna-kort %v", st.Sleep, st.WakeCards)
	}
	if st := g.stateFor(pb); st.WakeCards != nil || st.Sleep < 0 {
		t.Fatalf("den andra: sömn %d, vakna-kort %v", st.Sleep, st.WakeCards)
	}
}

func TestOrmtjusareLessDamage(t *testing.T) {
	g, pa, _ := withClass(t, "ormtjusare")
	pa.X, pa.Y = g.center(), g.center()
	g.reveal(g.center(), g.center())
	hp := pa.HP
	g.wakeSerpent()
	if want := hp - max(0, g.data.Ormen.Skada-int(g.classVal(pa, "ormskada", 0))); pa.HP != want {
		t.Fatalf("liv %d, ville ha %d", pa.HP, want)
	}
}

// Nytt torn leder tillbaka till lobbyn och sedan till ett nytt klassval.
func TestNewTowerOffersNewClasses(t *testing.T) {
	g, a, b := classGame(t)
	g.Ready(a)
	g.Ready(b)
	g.startGame()
	if g.phase != phasePlay || a.player.classID == "" {
		t.Fatal("vandringen startade inte med klasser")
	}
	g.level = 3
	g.endGame()
	g.Ready(a)
	g.Ready(b)
	if g.level != 1 {
		t.Fatalf("lobbyn har kvar nivå %d från förra vandringen", g.level)
	}
	if g.phase != phaseLobby {
		t.Fatalf("nytt torn ledde till %q, inte lobbyn", g.phase)
	}
	for _, c := range []*Client{a, b} {
		p := c.player
		if p.Ready || p.Status != statusIn || p.Treasure != 0 {
			t.Fatalf("%s står inte redo att börja om vid porten", p.Name)
		}
	}
	g.Ready(a)
	g.Ready(b)
	if g.phase != phaseChoose || a.player.classID != "" || b.player.classID != "" {
		t.Fatalf("fasen %q, klasser %q %q", g.phase, a.player.classID, b.player.classID)
	}
	g.ChooseClass(a, "tjuv")
	g.ChooseClass(b, "kartritare")
	if g.phase != phasePlay {
		t.Fatal("nästa vandring startade inte efter klassvalet")
	}
}

// Den som laddar om sidan under klassvalet behåller sin plats, och
// vandringen väntar på hen fast de andra redan har valt.
func TestReloadDuringClassChoosing(t *testing.T) {
	g, a, b := classGame(t)
	g.Ready(a)
	g.Ready(b)
	g.ChooseClass(a, "tjuv")
	pb := b.player
	g.Leave(b)
	if g.phase != phaseChoose {
		t.Fatalf("fasen är %q: vandringen började utan Bo", g.phase)
	}
	b2 := testClient()
	g.Join(b2, "Bo")
	if b2.player != pb {
		t.Fatal("Bo fick inte tillbaka sin plats")
	}
	g.ChooseClass(b2, "pilgrim")
	if g.phase != phasePlay || pb.classID != "pilgrim" {
		t.Fatalf("fasen är %q, Bo har %q", g.phase, pb.classID)
	}
}

// Är hen fortfarande borta när tiden är slut följer hen med som frånvarande
// och kan komma in igen under vandringen.
func TestAbsentWhenClassChoosingEnds(t *testing.T) {
	g, a, b := classGame(t)
	g.Ready(a)
	g.Ready(b)
	g.ChooseClass(a, "tjuv")
	pb := b.player
	g.Leave(b)
	g.startGame() // tiden är slut
	if g.players[pb.Slot] != pb || pb.classID == "" || pb.awayRound != 1 {
		t.Fatalf("Bo är inte med som frånvarande: klass %q, borta sedan runda %d", pb.classID, pb.awayRound)
	}
	b2 := testClient()
	g.Join(b2, "Bo")
	if b2.player != pb || pb.awayRound != 0 {
		t.Fatal("Bo kom inte tillbaka in i vandringen")
	}
}

// Klassvalet står på inträdeskortet när vandringen börjar: ens egen klass
// och de andras, med klassens bild (docs/utan-loggen.md). Synligheten
// följer med för att visas bara första gången.
func TestClassLineWhenWalkStarts(t *testing.T) {
	g, a, b := classGame(t)
	g.Ready(a)
	g.Ready(b)
	messagesOf[logMsg](a, "log")
	g.ChooseClass(a, "tjuv")
	g.ChooseClass(b, "ortkvinna")
	if g.phase != phasePlay {
		t.Fatalf("fasen är %q", g.phase)
	}
	tjuv, ort := g.data.class("tjuv"), g.data.class("ortkvinna")
	want := g.data.Text("klass_vald", "klass", tjuv.Kort, "andra", ort.Kort)
	cards := messagesOf[entryMsg](a, "intrade")
	if len(cards) != 1 {
		t.Fatalf("%d inträdeskort, inte 1", len(cards))
	}
	c := cards[0]
	if !strings.HasPrefix(c.Kort.Text, want) || c.Kort.Bild != "tjuv" || !c.Kort.Stor {
		t.Errorf("inträdeskortet är %+v, väntade att det började med %q", c.Kort, want)
	}
	if c.Forsta == "" || c.ForstaText == "" {
		t.Error("synligheten följde inte med inträdeskortet")
	}
	if j := a.player.journal; len(j) == 0 || j[0].Round != 0 || len(j[0].Cards) != 1 {
		t.Errorf("inträdeskortet står inte först i Din vandring: %+v", j)
	}
}

// Med fler vandrare än klasser är alla klasser lediga igen när alla har
// tagits en gång: den sjunde väljer fritt.
func TestClassesRepeatWhenAllTaken(t *testing.T) {
	g := testGame(t)
	g.cfg.Classes = true
	var cs []*Client
	for i := 0; i < len(g.data.Klasser)+1; i++ {
		c := testClient()
		g.Join(c, "")
		cs = append(cs, c)
	}
	for _, c := range cs {
		g.Ready(c)
	}
	if g.phase != phaseChoose {
		t.Fatalf("fasen är %q", g.phase)
	}
	last := cs[len(cs)-1]
	g.ChooseClass(last, g.data.Klasser[0].ID)
	if last.player.classID != g.data.Klasser[0].ID {
		t.Fatal("kunde inte välja det första kortet")
	}
	g.ChooseClass(cs[0], g.data.Klasser[0].ID)
	if cs[0].player.classID != "" {
		t.Fatal("tog ett kort som var taget fast inte alla var tagna")
	}
	for i, k := range g.data.Klasser[1:] {
		g.ChooseClass(cs[i], k.ID)
	}
	g.ChooseClass(cs[len(cs)-2], g.data.Klasser[0].ID)
	if got := cs[len(cs)-2].player.classID; got != g.data.Klasser[0].ID {
		t.Fatalf("den sjunde fick %q, inte %q", got, g.data.Klasser[0].ID)
	}
}

// Pilgrimen får ett varsel mitt emellan de vanliga, så att varslen blir
// dubbelt så många.
func TestPilgrimOmens(t *testing.T) {
	g, pa, pb := withClass(t, "pilgrim")
	putInRoom(g, pa, g.center(), g.center())
	putInRoom(g, pb, 0, 0)
	n := g.data.Avslojande.LedtradVarNRunda
	g.level, g.clueDeals, g.round = 2, 1, n/2
	if g.levelFor(g.sun) > g.level {
		t.Skip("solen står för lågt")
	}
	g.updateLevel()
	got := map[string]bool{}
	for _, o := range g.omens {
		got[o.To] = true
	}
	if !got[pa.Name] || got[pb.Name] {
		t.Fatalf("varsel till %v", got)
	}
}

// Korten visar inte att de är tagna när alla är tagna och man själv inte
// har valt.
func TestClassCardsFreeWhenAllTaken(t *testing.T) {
	g := testGame(t)
	g.cfg.Classes = true
	var cs []*Client
	for i := 0; i < len(g.data.Klasser)+1; i++ {
		c := testClient()
		g.Join(c, "")
		cs = append(cs, c)
	}
	for _, c := range cs {
		g.Ready(c)
	}
	for i, k := range g.data.Klasser {
		g.ChooseClass(cs[i], k.ID)
	}
	for _, v := range g.classCards(cs[len(cs)-1].player) {
		if v.Tagen != "" {
			t.Fatalf("kortet %s är taget av %s", v.ID, v.Tagen)
		}
	}
}
