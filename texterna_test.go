package main

import (
	"encoding/json"
	"strings"
	"testing"
)

// startThree startar en vandring med tre människor.
func startThree(t *testing.T) (*Game, [3]*Client) {
	t.Helper()
	g := testGame(t)
	cs := [3]*Client{testClient(), testClient(), testClient()}
	for i, c := range cs {
		g.Join(c, []string{"Alva", "Bo", "Cia"}[i])
	}
	for _, c := range cs {
		g.Ready(c)
	}
	if g.phase != phasePlay {
		t.Fatal("spelet startade inte")
	}
	g.resolving = true
	return g, cs
}

// Din vandring säger under vandringen inte hur många som är kvar inne
// eller har gått ut: av det gick det att räkna ut att någon har dött
// (docs/bara-det-egna.md). I slutet står talen.
func TestJourneyHidesTheOthersDuringTheWalk(t *testing.T) {
	g, cs := startThree(t)
	g.kill(cs[2].player)
	drainAll(cs[0])
	g.SendJourney(cs[0])
	var raw string
	for _, s := range drainAll(cs[0]) {
		if strings.Contains(s, `"t":"vandring"`) {
			raw = s
		}
	}
	var m journeyMsg
	if err := json.Unmarshal([]byte(raw), &m); err != nil || m.Vandring == nil {
		t.Fatalf("ingen vandring: %q (%v)", raw, err)
	}
	if m.Vandring.In != 0 || m.Vandring.Out != 0 {
		t.Errorf("under vandringen stod inne %d och ute %d", m.Vandring.In, m.Vandring.Out)
	}
	cs[1].player.Status = statusOut
	g.phase = phaseEnd
	if v := g.journeyOf(cs[0].player); v.In != 1 || v.Out != 1 {
		t.Errorf("i slutet stod inne %d och ute %d, inte 1 och 1", v.In, v.Out)
	}
}

// storyOf ger p:s guldbok på första språket, stycke för stycke.
func storyOf(t *testing.T, g *Game, p *Player) []string {
	t.Helper()
	for _, b := range g.goldBooks() {
		if b.Name == p.Name {
			var out []string
			for _, s := range b.Story {
				out = append(out, render(s.Text, languages[0]))
			}
			return out
		}
	}
	t.Fatalf("ingen bok för %s", p.Name)
	return nil
}

// Ett slag som blev en höjdpunkt tar inte bort ett annat slag i samma
// runda ur guldets väg: den som slog och blev slagen i samma runda har
// båda i sin bok.
func TestGoldBookKeepsTheOtherBlowOfTheRound(t *testing.T) {
	g, cs := startThree(t)
	a, b, c := cs[0].player, cs[1].player, cs[2].player
	g.round = 1
	a.Treasure = 20
	g.goldNote(a, "mynt", 20, "rum", "ett rum")
	hit := func(by, on *Player, gold int) {
		on.Treasure -= gold
		by.Treasure += gold
		g.goldNote(by, "slag", gold, "namn", on.Name)
		g.goldNote(on, "slagen", -gold, "namn", by.Name)
		g.chronicleHit(by, on, gold, false)
	}
	b.Treasure, c.Treasure = 10, 0
	g.round = 5
	hit(a, b, 5)
	hit(c, a, 4)
	g.round = 6
	hit(a, b, 3)
	a.Status = statusOut
	g.phase = phaseEnd
	story := strings.Join(storyOf(t, g, a), "\n")
	want := render(g.data.Text("gb_slagen", "nar", "", "namn", c.Name, "guld", "4"), languages[0])
	want = strings.TrimSpace(want)
	if !strings.Contains(story, want) {
		t.Errorf("boken säger inte att %s tog 4 guld (%q):\n%s", c.Name, want, story)
	}
	// Det som höjdpunkterna berättar står inte en gång till i vägen.
	if n := strings.Count(story, "5 guld"); n != 1 {
		t.Errorf("slaget på 5 guld står %d gånger:\n%s", n, story)
	}
}

// Tjuven får mer än den döde bar. Boken och raden på placeringen säger
// också det, så att summan går ihop.
func TestThiefsExtraGoldIsTold(t *testing.T) {
	g, a, b := startTwo(t)
	g.cfg.Classes = true
	pa, pb := a.player, b.player
	pa.classID = "tjuv"
	extra := int(20*(g.classVal(pa, "dod_guld", 1)-1) + 0.5)
	if extra <= 0 {
		t.Skip("tjuven får inget extra av de dödas guld")
	}
	r := putInRoom(g, pa, 4, 4)
	r.gold = []leftGold{{by: pb.ID, name: pb.Name, gold: 20}}
	g.pickUpGold(pa)
	if pa.Treasure != 20+extra {
		t.Fatalf("tjuven fick %d guld, inte %d", pa.Treasure, 20+extra)
	}
	more := render(g.data.Text("kronika_guld_kvar_mer", "guld", itoa(extra)), languages[0])
	if got := render(g.chron[len(g.chron)-1].text, languages[0]); !strings.Contains(got, more) {
		t.Errorf("krönikan säger inte det extra: %q", got)
	}
	pa.Status = statusOut
	g.phase = phaseEnd
	if story := strings.Join(storyOf(t, g, pa), "\n"); !strings.Contains(story, more) {
		t.Errorf("boken säger inte det extra (%q):\n%s", more, story)
	}
	for _, sp := range g.storyPersons() {
		if text := render(sp.Text, languages[0]); sp.Name == pa.Name && !strings.Contains(text, more) {
			t.Errorf("raden på placeringen säger inte det extra: %q", text)
		}
	}
	// Den som inte är tjuv får ingen sådan rad.
	g2, a2, b2 := startTwo(t)
	r2 := putInRoom(g2, a2.player, 4, 4)
	r2.gold = []leftGold{{by: b2.player.ID, name: b2.player.Name, gold: 20}}
	g2.pickUpGold(a2.player)
	if e := g2.chron[len(g2.chron)-1]; varOf(e.vars, "mer") != "" || a2.player.Treasure != 20 {
		t.Errorf("utan klass: %+v, %d guld", e.vars, a2.player.Treasure)
	}
}

// Ett föremål som ligger kvar när ett annat tas är inte nytt på
// rumskortet.
func TestItemLeftBehindIsNotNew(t *testing.T) {
	g, a, _ := startTwo(t)
	pa := a.player
	r := putInRoom(g, pa, 4, 4)
	var ids []string
	for _, it := range g.data.Foremal.Lista {
		if len(ids) < 2 {
			ids = append(ids, it.ID)
		}
	}
	r.items = []string{ids[0], ids[1]}
	rooms(a)
	g.tellRoom(pa)
	rooms(a)
	r.items = []string{ids[1]}
	g.tellRoom(pa)
	left := render(g.data.Text("har_foremal", "foremal", g.data.itemType(ids[1]).found()), languages[0])
	for _, m := range rooms(a) {
		if strings.Contains(m.Har, left) {
			t.Errorf("det som låg kvar står som en ändring: %+v", m)
		}
	}
	// Två av samma föremål har var sin nyckel.
	r.items = []string{ids[1], ids[1]}
	seen := map[string]bool{}
	for _, part := range g.hereParts(pa) {
		if seen[part.key] {
			t.Errorf("nyckeln %q står två gånger", part.key)
		}
		seen[part.key] = true
	}
}

// validate säger till när en text för något av rummens kort saknas, och
// när en varelse saknar dyker_upp.
func TestValidateKnowsEveryDeckText(t *testing.T) {
	load := func() *Data {
		d, _, err := loadData("data")
		if err != nil {
			t.Fatal(err)
		}
		return d
	}
	if errs := load().validate(); len(errs) > 0 {
		t.Fatalf("data är inte hela: %v", errs)
	}
	for _, k := range []string{"handen", "handen_tom", "rubrik_handen", "skal", "skal_tagen", "rubrik_skal",
		"nisch", "nisch_vila", "rubrik_nisch", "kartbit", "rubrik_kartbit", "bryne", "rubrik_bryne",
		"gomstalle", "gomstalle_gomt", "gomstalle_hamtat", "gomstalle_annan", "rubrik_gomstalle",
		"skinnet", "rubrik_skinnet", "ljuset", "ljuset_andra", "ljuset_inte", "rubrik_ljuset"} {
		d := load()
		delete(d.Leken.Texter, k)
		if len(d.validate()) == 0 {
			t.Errorf("validate säger inget om att texten %q saknas", k)
		}
	}
	d := load()
	d.Monster.Typer[0].DykerUpp = nil
	if len(d.validate()) == 0 {
		t.Error("validate säger inget om en varelse utan dyker_upp")
	}
}

// I mörkret står AI:n inte still: den som vill ut trevar sig tillbaka
// genom dörren den kom in, och den som inte vill ut prövar en riktning,
// men inte porten.
func TestBotGropesInTheDark(t *testing.T) {
	setup := func() (*Game, *Player) {
		g, a, _ := startTwo(t)
		p := a.player
		p.bot = &botBrain{pers: &g.data.AI.Personligheter[0]}
		// Vägen går genom dörrar: AI:n minns bara en sådan väg.
		for x := 2; x <= 4; x++ {
			g.reveal(x, 4)
		}
		for x := 2; x < 4; x++ {
			g.rooms[4][x].Doors[East], g.rooms[4][x+1].Doors[West] = true, true
		}
		putInRoom(g, p, 2, 4)
		g.botDecide(p)
		putInRoom(g, p, 3, 4)
		g.botDecide(p)
		putInRoom(g, p, 4, 4)
		p.Dark = 4
		return g, p
	}
	g, p := setup()
	p.Treasure = 30
	for range 20 {
		if act, _ := g.botDecide(p); act != "W" {
			t.Fatalf("med guld i mörkret valde AI:n %q, inte tillbaka genom dörren (W)", act)
		}
	}
	// Tillbaka i rummet före fortsätter den samma väg, inte fram igen.
	putInRoom(g, p, 3, 4)
	if act, _ := g.botDecide(p); act != "W" {
		t.Errorf("ett rum tillbaka valde AI:n %q, inte vidare samma väg (W): %v", act, p.bot.way)
	}

	g, p = setup()
	p.Treasure = 0
	g.sun = 4 * g.size
	moved := 0
	var first []string
	for range 40 {
		act, _ := g.botDecide(p)
		first = append(first, act)
		if _, ok := dirCodes[act]; ok {
			moved++
		}
	}
	if moved == 0 {
		t.Fatalf("AI:n stod still hela mörkret: %v", first)
	}
	// Den som inte vill ut prövar inte porten.
	g, p = setup()
	g.sun = 4 * g.size
	c := g.corners()[p.Corner]
	p.X, p.Y = c.x, c.y
	p.bot.way = nil
	for range 60 {
		if act, _ := g.botDecide(p); act == dirLetter[c.exit] {
			t.Fatalf("AI:n trevade ut genom porten utan att vilja ut")
		}
	}
}

// Med lite guld och hela dagen kvar trevar AI:n inte ut genom porten.
func TestBotDoesNotGropeOutEarly(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	p.bot = &botBrain{pers: &g.data.AI.Personligheter[0]}
	var x, y int
	found := false
	for yy := range g.rooms {
		for xx := range g.rooms[yy] {
			if g.rooms[yy][xx].HasExit && !found {
				x, y, found = xx, yy, true
			}
		}
	}
	if !found {
		t.Skip("inget portrum byggt")
	}
	putInRoom(g, p, x, y)
	p.Dark, p.Treasure = 4, 1
	g.sun = 4 * g.size
	exit := dirLetter[g.rooms[y][x].Exit]
	for range 60 {
		p.bot.way = nil
		if act, _ := g.botDecide(p); act == exit {
			t.Fatalf("AI:n trevade ut genom porten (%s) med 1 guld och hela dagen kvar", act)
		}
	}
}
