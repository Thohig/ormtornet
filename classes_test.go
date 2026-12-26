package main

import (
	"math/rand/v2"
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

// withClass startar en vandring där Alva har önskat och fått klassen id.
func withClass(t *testing.T, id string) (*Game, *Player, *Player) {
	t.Helper()
	g, a, b := classGame(t)
	g.Wish(a, id)
	g.Ready(a)
	g.Ready(b)
	if g.phase != phasePlay {
		t.Fatalf("spelet startade inte, fasen är %q", g.phase)
	}
	if a.player.classID != id {
		t.Fatalf("Alva fick %q, inte %s", a.player.classID, id)
	}
	return g, a.player, b.player
}

// Klasskorten står i lobbyn att önska, och när alla är redo börjar
// vandringen direkt med en klass var (docs/klassen-i-lobbyn.md).
func TestClassesFromLobby(t *testing.T) {
	g, a, b := classGame(t)
	pa, pb := a.player, b.player
	if st := g.stateFor(pa); len(st.Offer) != len(g.data.Klasser) {
		t.Fatalf("%d kort i lobbyn", len(st.Offer))
	}
	id := g.data.Klasser[0].ID
	g.Wish(a, id)
	if pa.classID != "" {
		t.Fatal("klassen gavs redan i lobbyn")
	}
	g.Ready(a)
	g.Ready(b)
	if g.phase != phasePlay {
		t.Fatalf("fasen är %q, inte vandringen", g.phase)
	}
	if pa.classID != id || pa.HP != g.maxHP(pa) || pb.classID == "" || pb.classID == id {
		t.Fatalf("Alva %q (%d liv), Bo %q", pa.classID, pa.HP, pb.classID)
	}
	if v := viewOf(g.stateFor(pa), pb); v.Class == "" {
		t.Fatal("klassen syns inte i listan")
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

// AI-spelaren får sin klass efter människorna: den lediga klass den helst
// vill ha.
func TestBotPicksPreferredClass(t *testing.T) {
	g := testGame(t)
	g.cfg.Classes = true
	g.AddBots(1)
	a := testClient()
	g.Join(a, "Alva")
	var bot *Player
	for _, p := range g.players {
		if p != nil && p.bot != nil {
			bot = p
		}
	}
	if bot == nil {
		t.Fatal("ingen AI-spelare")
	}
	want := bot.bot.pers.Klasser
	if len(want) < 2 {
		t.Skip("personligheten har för få önskade klasser")
	}
	// Alva önskar AI-spelarens favorit, så den får nöja sig med nästa.
	g.Wish(a, want[0])
	g.Ready(a)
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

// Den som inte önskade något får en klass, och AI-spelarna också.
func TestEveryoneGetsAClass(t *testing.T) {
	g := testGame(t)
	g.cfg.Classes = true
	g.AddBots(2)
	a := testClient()
	g.Join(a, "Alva")
	g.Ready(a)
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
	// Rummet norrut är tomt, så att källan inte läker slaget i ryggen.
	n := g.reveal(4, 2)
	n.card, n.Event = cardEmpty, ""
	for _, m := range g.monsters {
		if m.X == 4 && m.Y == 2 {
			g.removeMonster(m)
		}
	}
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

// Kartritaren ser bara sina egna rum, som alla andra (docs/bara-det-egna.md).
func TestKartritareSeesOnlyOwn(t *testing.T) {
	g, pa, pb := withClass(t, "kartritare")
	putInRoom(g, pb, 6, 6)
	if hasRoom(g.stateFor(pa), 6, 6) {
		t.Fatal("kartritaren ser Bos rum")
	}
	r := putInRoom(g, pa, 4, 4)
	r.Doors = [4]bool{false, true, false, false}
	g.reveal(5, 4)
	g.noteRoom(pa)
	if hasRoom(g.stateFor(pa), 5, 4) {
		t.Fatal("kartritaren ser in i rummet bredvid")
	}
}

// Kartritaren ser dörrarna i sitt rum också i mörkret, och går inte in i
// en vägg; andra trevar sig fram.
func TestKartritareDoorsInDark(t *testing.T) {
	g, pa, pb := withClass(t, "kartritare")
	r := putInRoom(g, pa, 4, 4)
	r.Doors = [4]bool{false, true, false, false}
	pa.Dark = 2
	st := g.stateFor(pa)
	rv := roomViewAt(st, 4, 4)
	if !st.DarkDoors || rv == nil || !rv.D[East] {
		t.Fatalf("kartritaren ser inte dörren i mörkret: %+v", rv)
	}
	g.actPlayer(pa, "N", 0)
	if pa.Action != "" {
		t.Fatal("kartritaren gick mot väggen i mörkret")
	}
	q := putInRoom(g, pb, 2, 2)
	q.Doors = [4]bool{false, true, false, false}
	pb.Dark = 2
	st = g.stateFor(pb)
	if rv := roomViewAt(st, 2, 2); st.DarkDoors || rv == nil || rv.D[East] {
		t.Fatal("Bo ser dörrarna i mörkret")
	}
}

// Kartritaren hittar ibland en hemlig gång i ett nytt rum, utöver rummens
// lek; andra gör det aldrig utan gångens kort.
func TestKartritarePassage(t *testing.T) {
	found := func(class string) int {
		n := 0
		for i := range 200 {
			g, pa, _ := withClass(t, class)
			g.rng = rand.New(rand.NewPCG(uint64(i), 7))
			r := putInRoom(g, pa, 4, 4)
			r.Doors = [4]bool{}
			r.card = cardEmpty
			g.flipRoomCard(pa)
			if r.Doors != [4]bool{} {
				n++
			}
		}
		return n
	}
	if n := found("kartritare"); n < 20 || n > 90 {
		t.Fatalf("kartritaren hittade %d gångar av 200", n)
	}
	if n := found("legoknekt"); n != 0 {
		t.Fatalf("legoknekten hittade %d gångar", n)
	}
}

// Källans första mening står på källans kort, inte på kartritarens gång.
func TestKartritarePassageBeforeSpring(t *testing.T) {
	for i := range 200 {
		g, pa, _ := withClass(t, "kartritare")
		g.rng = rand.New(rand.NewPCG(uint64(i), 7))
		pa.HP = 1
		r := putInRoom(g, pa, 4, 4)
		r.Doors = [4]bool{}
		r.card = cardSpring
		g.resolving = true
		g.flipRoomCard(pa)
		if r.Doors == [4]bool{} {
			continue
		}
		if pa.preface == "" {
			t.Fatal("gångens kort tog källans mening")
		}
		return
	}
	t.Fatal("ingen gång på 200 försök")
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

// Den ormen inte skadar får inte läsa "Du får 0 sår": kortet säger att
// hen är oskadd, på båda språken.
func TestOrmtjusareWakeTextWithoutWounds(t *testing.T) {
	g, pa, _ := withClass(t, "ormtjusare")
	if g.data.Ormen.Skada-int(g.classVal(pa, "ormskada", 0)) > 0 {
		t.Skip("ormen skadar ormtjusaren")
	}
	pa.X, pa.Y = g.center(), g.center()
	g.reveal(g.center(), g.center())
	pa.Treasure = 40
	g.wakeSerpent()
	found := false
	for _, r := range pa.journal {
		for _, c := range r.Cards {
			for _, l := range languages {
				text := render(c.Text, l)
				if strings.Contains(text, "0 sår") || strings.Contains(text, "costs you 0") {
					t.Fatalf("kortet säger noll sår (%s): %s", l, text)
				}
				found = found || strings.Contains(text, "oskadd") || strings.Contains(text, "skadar dig inte") || strings.Contains(text, "unharmed") || strings.Contains(text, "does not harm")
			}
		}
	}
	for _, c := range pa.roundCards {
		for _, l := range languages {
			text := render(c.Text, l)
			if strings.Contains(text, "0 sår") || strings.Contains(text, "costs you 0") {
				t.Fatalf("kortet säger noll sår (%s): %s", l, text)
			}
			found = found || strings.Contains(text, "oskadd") || strings.Contains(text, "skadar dig inte") || strings.Contains(text, "unharmed") || strings.Contains(text, "does not harm")
		}
	}
	if !found {
		t.Fatal("inget kort säger att ormen inte skadade hen")
	}
}

// Nytt torn leder tillbaka till lobbyn, och nästa vandring får nya klasser.
func TestNewTowerOffersNewClasses(t *testing.T) {
	g, a, b := classGame(t)
	g.Ready(a)
	g.Ready(b)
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
	if a.player.classID != "" || b.player.classID != "" {
		t.Fatalf("klasserna står kvar i lobbyn: %q %q", a.player.classID, b.player.classID)
	}
	g.Wish(a, "tjuv")
	g.Wish(b, "kartritare")
	g.Ready(a)
	g.Ready(b)
	if g.phase != phasePlay || a.player.classID != "tjuv" || b.player.classID != "kartritare" {
		t.Fatalf("fasen %q, klasser %q %q", g.phase, a.player.classID, b.player.classID)
	}
}

// Klasserna står på inträdeskortet när vandringen börjar: ens egen klass
// och de andras, med klassens bild (docs/utan-loggen.md). Synligheten
// följer med för att visas bara första gången.
func TestClassLineWhenWalkStarts(t *testing.T) {
	g, a, b := classGame(t)
	g.Wish(a, "tjuv")
	g.Wish(b, "ortkvinna")
	messagesOf[logMsg](a, "log")
	g.Ready(a)
	g.Ready(b)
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
// tagits en gång: alla sex finns med, och den sjunde får också en.
func TestClassesRepeatWhenAllTaken(t *testing.T) {
	g := testGame(t)
	g.cfg.Classes = true
	var cs []*Client
	for i := 0; i < len(g.data.Klasser)+1; i++ {
		c := testClient()
		g.Join(c, "")
		cs = append(cs, c)
	}
	for i, c := range cs {
		g.Wish(c, g.data.Klasser[i%len(g.data.Klasser)].ID)
	}
	for _, c := range cs {
		g.Ready(c)
	}
	if g.phase != phasePlay {
		t.Fatalf("fasen är %q", g.phase)
	}
	got := map[string]int{}
	for _, c := range cs {
		if c.player.classID == "" {
			t.Fatalf("%s fick ingen klass", c.player.Name)
		}
		got[c.player.classID]++
	}
	if len(got) != len(g.data.Klasser) {
		t.Fatalf("klasserna: %v", got)
	}
}

// Pilgrimen håller garden bättre än de andra, och får inga extra
// ledtrådar mitt emellan de vanliga.
func TestPilgrimGuard(t *testing.T) {
	g, pa, pb := withClass(t, "pilgrim")
	garden := g.data.Monster.Traff.Garden
	if got := g.guardMod(pb, actWait); got != garden {
		t.Fatalf("garden för en annan klass: %d, vill ha %d", got, garden)
	}
	if got := g.guardMod(pa, actWait); got >= garden {
		t.Fatalf("pilgrimens garde %d är inte starkare än %d", got, garden)
	}
	if g.guardMod(pa, actDrink) != g.guardMod(pb, actDrink) {
		t.Fatal("pilgrimen ska bara skiljas åt när hen håller garden")
	}

	// I samma rum får båda lika många ledtrådar.
	putInRoom(g, pa, 0, 0)
	putInRoom(g, pb, 0, 0)
	n := g.data.Avslojande.LedtradVarNRunda
	g.level, g.round = 2, n/2
	if g.levelFor(g.sun) > g.level {
		t.Skip("solen står för lågt")
	}
	g.resolving = true
	pa.roundCards, pb.roundCards = nil, nil
	g.updateLevel()
	clues := func(p *Player) int {
		k := 0
		for _, c := range p.roundCards {
			if c.Slag == "ledtrad" {
				k++
			}
		}
		return k
	}
	if clues(pa) != clues(pb) {
		t.Fatalf("ledtrådar till pilgrimen %d, till den andra %d", clues(pa), clues(pb))
	}
}

// Kartritaren ser fällan i sitt rum i tid och kliver förbi, men inte i
// mörkret; föremålen sparas (docs/kartritaren.md).
func TestKartritareSeesTrap(t *testing.T) {
	g, pa, pb := withClass(t, "kartritare")
	putInRoom(g, pa, 4, 4)
	g.give(pa, "spegel")
	full := pa.has("spegel").uses
	hp := pa.HP
	g.trigger(pa, g.data.trap("pilar"), 0)
	if pa.HP != hp || pa.stats.traps != 0 {
		t.Fatal("kartritaren gick i fällan")
	}
	if it := pa.has("spegel"); it == nil || it.uses != full {
		t.Fatal("spegelskärvan användes")
	}
	pa.Dark = 2
	pa.items = nil
	g.trigger(pa, g.data.trap("pilar"), 0)
	if pa.stats.traps != 1 {
		t.Fatal("kartritaren såg fällan i mörkret")
	}
	putInRoom(g, pb, 2, 2)
	g.trigger(pb, g.data.trap("pilar"), 0)
	if pb.stats.traps != 1 {
		t.Fatal("Bo kliver förbi som kartritaren")
	}
}
