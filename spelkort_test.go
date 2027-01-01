package main

import (
	"encoding/json"
	"path/filepath"
	"slices"
	"strings"
	"testing"
)

// web/kortmotiv.js har alla motiv servern känner (cardImages), och inga
// fler, och varje motiv och ikon har sin källa i modeller/kort/.
func TestCardImagesDrawn(t *testing.T) {
	raw, err := webFS.ReadFile("web/kortmotiv.js")
	if err != nil {
		t.Fatal(err)
	}
	_, obj, _ := strings.Cut(string(raw), "const KortMotiv = ")
	var motiv struct{ Bilder, Ikoner map[string]string }
	if err := json.Unmarshal([]byte(strings.TrimSuffix(strings.TrimSpace(obj), ";")), &motiv); err != nil {
		t.Fatal(err)
	}
	var drawn, want []string
	for b, s := range motiv.Bilder {
		if s == "" {
			t.Errorf("motivet %q är tomt", b)
		}
		drawn = append(drawn, b)
		want = append(want, b+".svg")
	}
	for b := range motiv.Ikoner {
		want = append(want, "ikon_"+b+".svg")
	}
	files, err := filepath.Glob("modeller/kort/*.svg")
	if err != nil {
		t.Fatal(err)
	}
	for i := range files {
		files[i] = filepath.Base(files[i])
	}
	slices.Sort(files)
	slices.Sort(want)
	if !slices.Equal(files, want) {
		t.Error("web/kortmotiv.js stämmer inte med modeller/kort/: kör python3 verktyg/rensa-motiv.py")
	}
	for _, b := range cardImages {
		if !slices.Contains(drawn, b) {
			t.Errorf("web/kortmotiv.js har inte %q", b)
		}
	}
	for _, b := range drawn {
		if !slices.Contains(cardImages, b) {
			t.Errorf("web/kortmotiv.js har %q, som inte står i cardImages", b)
		}
	}
}

// Rundans kort kommer i ordningen ur data: det viktigaste först.
func TestRoundCardsInOrder(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	g.addCard(p, gameCard{Slag: "dryck", Bild: "fackla", Rubrik: "en dryck"})
	g.addCard(p, gameCard{Slag: "falla", Bild: "pilar", Rubrik: "pilar ur små hål i väggen"})
	g.addCard(p, gameCard{Slag: "okand", Bild: "fackla", Rubrik: "x"})
	cards := g.roundCardsOf(p)
	if len(cards) != 3 || cards[0].Slag != "falla" || cards[1].Slag != "dryck" || cards[2].Slag != "okand" {
		t.Fatalf("ordningen: %+v", cards)
	}
	if cards[0].Rubrik != "Pilar ur små hål i väggen" {
		t.Errorf("rubriken ska börja med stor bokstav: %q", cards[0].Rubrik)
	}
}

// En fälla som slår till ger ett spelkort med den korta beskrivningen som
// rubrik, och en fälla som amuletten tar ett svagt kort. Namnet syns aldrig.
func TestTrapCard(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	putInRoom(g, p, 4, 4)
	tr := g.data.trap("pilar")
	g.trigger(p, tr, 0)
	cards := g.roundCardsOf(p)
	if len(cards) != 1 || cards[0].Slag != "falla" || cards[0].Bild != "pilar" || cards[0].Svag || cards[0].Text == "" {
		t.Fatalf("fällans kort: %+v", cards)
	}
	if cards[0].Rubrik == tr.Namn || cards[0].Rubrik != upperFirst(tr.Kort) {
		t.Errorf("rubriken: %q", cards[0].Rubrik)
	}
	p.roundCards = nil
	p.HP = 9
	g.give(p, "amulett")
	g.trigger(p, tr, 0)
	cards = g.roundCardsOf(p)
	if len(cards) != 1 || !cards[0].Svag {
		t.Fatalf("amuletten: %+v", cards)
	}
}

// En varelse som dyker upp ger ett kort med den korta beskrivningen och
// samma text som rumsblocket. En varelse man fäller ger ett överkorsat kort.
func TestMonsterCards(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	putInRoom(g, p, 4, 4)
	typ := g.data.monsterType("krypare")
	m := &Monster{ID: 3, Type: typ.ID, X: 4, Y: 4, HP: 1}
	g.monsters = []*Monster{m}
	g.announceMonster(p)
	cards := g.roundCardsOf(p)
	if len(cards) != 1 || cards[0].Slag != "varelse" || cards[0].Bild != "krypare" || cards[0].Rubrik != upperFirst(typ.Kort) || cards[0].Text != typ.DykerUpp[3%len(typ.DykerUpp)] {
		t.Fatalf("när den dyker upp: %+v", cards)
	}
	p.roundCards = nil
	g.defeat(p, m)
	cards = g.roundCardsOf(p)
	if len(cards) != 1 || !cards[0].Fallen || cards[0].Rubrik != upperFirst(typ.KortBestamd) {
		t.Fatalf("när den faller: %+v", cards)
	}
	// I mörkret syns varelsen inte.
	p.roundCards = nil
	p.Dark = 2
	g.monsters = []*Monster{{ID: 4, Type: typ.ID, X: 4, Y: 4, HP: 1}}
	g.announceMonster(p)
	if cards := g.roundCardsOf(p); len(cards) != 0 {
		t.Fatalf("i mörkret: %+v", cards)
	}
}

// Ett slag mellan vandrare ger båda ett kort med den andras namn, och
// texten säger inte siffrorna; de står på kortets rader.
func TestPvpCards(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	putInRoom(g, pa, 4, 4)
	putInRoom(g, pb, 4, 4)
	pa.HP, pb.HP, pb.Treasure = 9, 9, 30
	g.hit(pa, pb, 10, false)
	ca, cb := g.roundCardsOf(pa), g.roundCardsOf(pb)
	if len(ca) != 1 || ca[0].Slag != "vandrare" || ca[0].Rubrik != pb.Name {
		t.Fatalf("den som slog: %+v", ca)
	}
	if len(cb) != 1 || cb[0].Rubrik != pa.Name || strings.Contains(cb[0].Text, "liv") {
		t.Fatalf("den som blev slagen: %+v", cb)
	}
}

// Ett föremål man tar ger ett kort med namnet, hur man fick det och vad
// det gör, och i loggen står kortraden. Ett förbannat föremål som visar sin baksida ger ett
// förbannat kort. En dryck man dricker ger ett kort utan siffror.
func TestItemCards(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	r := putInRoom(g, p, 4, 4)
	r.items = []string{"slagruta"}
	g.pickUp(p)
	cards := g.roundCardsOf(p)
	typ := g.data.itemType("slagruta")
	// Kortet säger först hur man fick föremålet och sedan vad det gör.
	if len(cards) != 1 || cards[0].Slag != "foremal" || cards[0].Rubrik != typ.Namn || !strings.HasSuffix(cards[0].Text, " "+typ.Beskrivning) || !strings.Contains(cards[0].Text, typ.found()) {
		t.Fatalf("föremålet: %+v", cards)
	}
	p.roundCards = nil
	g.give(p, "svart_parla")
	g.curse(p, "svart_parla")
	g.curse(p, "svart_parla") // baksidan visas bara en gång
	cards = g.roundCardsOf(p)
	if len(cards) != 1 || cards[0].Slag != "forbannelse" || !cards[0].Forbannad || cards[0].Bild != "svart_parla" {
		t.Fatalf("förbannelsen: %+v", cards)
	}
	p.roundCards = nil
	p.Potions, p.HP = 1, 2
	g.drink(p)
	cards = g.roundCardsOf(p)
	if len(cards) != 1 || cards[0].Slag != "dryck" || strings.ContainsAny(cards[0].Text, "0123456789") {
		t.Fatalf("drycken: %+v", cards)
	}
}

// drain tar alla meddelanden som väntar hos c.
func drain(c *Client) [][]byte {
	var out [][]byte
	for {
		select {
		case b := <-c.send:
			out = append(out, b)
		default:
			return out
		}
	}
}

// Ekot ger ett spelkort som kommer genast och står i Din vandring: Ett eko
// på nivå 1 och Tornet förändras, med raden om nivåbytet, när nivån byts.
// Datorspelarna får inget.
// onlySlag ger korten av sorten slag.
func onlySlag(list []cardMsg, slag string) []cardMsg {
	var out []cardMsg
	for _, m := range list {
		if m.Kort.Slag == slag {
			out = append(out, m)
		}
	}
	return out
}

func TestLevelChangeCard(t *testing.T) {
	g, a, b := startTwo(t)
	p := a.player
	b.player.bot = &botBrain{}
	messagesOf[cardMsg](a, "kort")
	messagesOf[cardMsg](b, "kort")
	g.round = g.data.Avslojande.LedtradVarNRunda
	g.updateLevel()
	// Ledtråden kommer som ett eget kort (ledtrad), också genast.
	got := onlySlag(messagesOf[cardMsg](a, "kort"), "nivabyte")
	if len(got) != 1 || got[0].Kort.Slag != "nivabyte" || got[0].Kort.Rubrik != g.data.Text("kort_eko") || !contains(g.data.Avslojande.Ekon["1"], got[0].Kort.Text) {
		t.Fatalf("ekot på nivå 1: %+v", got)
	}
	g.round++
	g.sun = g.sunMax / 2
	g.updateLevel()
	got = onlySlag(messagesOf[cardMsg](a, "kort"), "nivabyte")
	if len(got) != 1 || got[0].Kort.Rubrik != g.data.Text("kort_forandras") {
		t.Fatalf("nivåbytet: %+v", got)
	}
	var line, echo string
	for _, l := range g.data.Avslojande.Nivabyte["2"] {
		if strings.HasPrefix(got[0].Kort.Text, l+" ") {
			line = l
		}
	}
	for _, e := range g.data.Avslojande.Ekon["2"] {
		if strings.HasSuffix(got[0].Kort.Text, " "+e) {
			echo = e
		}
	}
	if line == "" || echo == "" {
		t.Fatalf("kortets text: %q", got[0].Kort.Text)
	}
	if n := len(p.journal); n < 2 || p.journal[n-1].Round != g.round || p.journal[n-1].Cards[0].Slag != "nivabyte" {
		t.Fatalf("Din vandring: %+v", p.journal)
	}
	if got := messagesOf[cardMsg](b, "kort"); len(got) != 0 {
		t.Fatalf("datorspelaren fick %+v", got)
	}
}

// Den som faller ner i källarvalven får bara fällans kort, och den som
// kommer upp får ett kort om det.
func TestCellarCards(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	putInRoom(g, p, 4, 4)
	p.HP = 9
	g.trigger(p, g.data.trap("rasande_golv"), 0)
	cards := g.roundCardsOf(p)
	if len(cards) != 1 || cards[0].Slag != "falla" || p.Cellar == 0 {
		t.Fatalf("ner i källaren: %+v", cards)
	}
	p.roundCards = nil
	g.leaveCellar(p)
	// Rummets eget kort kan vändas samtidigt och stå först (reglerna_test.go).
	up := false
	for _, c := range g.roundCardsOf(p) {
		up = up || (c.Slag == "kallare" && c.Text != "")
	}
	if !up {
		t.Fatalf("upp ur källaren: %+v", g.roundCardsOf(p))
	}
}

// Den som dör eller går ut får vandringens sista kort, stort och överst i
// Din vandring. En ny vandring börjar utan det.
func TestEndCards(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	putInRoom(g, pa, 4, 4)
	g.kill(pa)
	cards := g.roundCardsOf(pa)
	if len(cards) != 1 || cards[0].Slag != "dod" || !cards[0].Stor {
		t.Fatalf("döden: %+v", cards)
	}
	if v := g.journeyOf(pa); v.Last == nil || v.Last.Slag != "dod" {
		t.Fatalf("Din vandring: %+v", v.Last)
	}
	c := g.corners()[pb.Slot%len(g.corners())]
	pb.X, pb.Y = c.x, c.y
	room := g.reveal(pb.X, pb.Y)
	g.move(pb, room.Exit, 0)
	if pb.Status != statusOut {
		t.Fatalf("Bo kom inte ut: %s", pb.Status)
	}
	if pb.lastCard == nil || pb.lastCard.Slag != "ut" || !pb.lastCard.Stor {
		t.Fatalf("ute: %+v", pb.lastCard)
	}
	g.resetChronicle()
	if pa.lastCard != nil {
		t.Fatal("det sista kortet blev kvar till nästa vandring")
	}
}

// En port som stängs och solen som snart går ner visas stort för alla som
// är kvar inne.
func TestBigCardsInside(t *testing.T) {
	g, a, b := startTwo(t)
	messagesOf[bigMsg](a, "storkort")
	messagesOf[bigMsg](b, "storkort")
	g.sun = 3
	g.sunWarning(4)
	ga, gb := messagesOf[bigMsg](a, "storkort"), messagesOf[bigMsg](b, "storkort")
	if len(ga) != 1 || len(gb) != 1 || ga[0].Kort.Bild != "sol" || !ga[0].Kort.Stor || ga[0].Kort.Text == "" {
		t.Fatalf("solen: %+v %+v", ga, gb)
	}
}

// Din vandring får rundans spelkort som minikort, med texten, och en
// runda med bara ett kort slås inte ihop med de tysta rundorna.
func TestJourneyCards(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	putInRoom(g, p, 4, 4)
	p.HP = 9
	snap := g.snapshot()
	g.give(p, "amulett")
	g.trigger(p, g.data.trap("pilar"), 0)
	g.summarize(snap, g.wakes)
	v := g.journeyOf(p)
	last := v.Rounds[len(v.Rounds)-1]
	if len(last.Cards) != 1 || last.Cards[0].Bild != "pilar" || last.Cards[0].Text == "" || last.quiet {
		t.Fatalf("Din vandring: %+v", last)
	}
}

// bookOf är vandrarens bok med namnet name.
func bookOf(t *testing.T, g *Game, name string) goldBook {
	t.Helper()
	for _, bk := range g.books {
		if bk.Name == name {
			return bk
		}
	}
	t.Fatalf("ingen bok för %s", name)
	return goldBook{}
}

// bookText är bokens stycken, ett per rad.
func bookText(bk goldBook) string {
	var out []string
	for _, p := range bk.Story {
		out = append(out, p.Text)
	}
	return strings.Join(out, "\n")
}

// Berättelsen i vandrarens bok: inträdet först, de tyngsta händelserna som
// handlar om vandraren som höjdpunkter i den ordning de hände, högst två
// av samma slag, och slutet med kortet Vinnaren för den som vann. Att gå
// ut blir ingen höjdpunkt, och varje höjdpunkt säger när den hände.
func TestStory(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	pa.Status, pa.Treasure = statusOut, 50
	pb.Status, pb.Treasure = statusDead, 0
	g.chron = nil
	for r, ev := range []struct{ key, who string }{
		{"kronika_varelse", pb.Name},
		{"kronika_kammaren", pa.Name},
		{"kronika_vaknade", pa.Name},
		{"kronika_vaknade", pa.Name},
		{"kronika_vaknade", pa.Name},
		{"kronika_dod", pb.Name},
		{"kronika_ut", pa.Name},
	} {
		g.round = r + 2
		g.chronicle(ev.key, "namn", ev.who, "varelse", "något", "guld", "1")
	}
	g.buildStory()
	slagOf := func(bk goldBook) (dels, slag []string) {
		for _, p := range bk.Story {
			dels = append(dels, p.Del)
			if p.Kort != nil {
				slag = append(slag, p.Kort.Slag)
			}
		}
		return
	}
	ba, bb := bookOf(t, g, pa.Name), bookOf(t, g, pb.Name)
	dels, slag := slagOf(ba)
	if dels[0] != "in" || dels[len(dels)-1] != "slut" {
		t.Fatalf("delarna: %v", dels)
	}
	if want := []string{"kammaren", "vaknade", "vaknade", "vinnare"}; !slices.Equal(slag, want) {
		t.Fatalf("vinnarens kort: %v, ville ha %v", slag, want)
	}
	if _, slag := slagOf(bb); !slices.Equal(slag, []string{"varelse", "dod"}) {
		t.Fatalf("den dödas kort: %v", slag)
	}
	if strings.Contains(bookText(ba), pb.Name) || strings.Contains(bookText(bb), g.data.Text("stund_vaknade")) {
		t.Fatalf("en bok berättar om den andra:\n%s\n\n%s", bookText(ba), bookText(bb))
	}
	for _, bk := range g.books {
		for _, p := range bk.Story {
			if strings.Contains(p.Text, "{") || strings.Contains(p.Text, "[") {
				t.Fatalf("trasig text: %q", p.Text)
			}
		}
	}
	// Ormen vaknade tre gånger; det sägs en gång, efter det sista
	// uppvaknandet som berättas.
	s := ba.Story
	if strings.Contains(s[2].Text, g.data.Text("tal_3")) || !strings.Contains(s[3].Text, g.data.Text("tal_3")) {
		t.Fatalf("antalet uppvaknanden: %q och %q", s[2].Text, s[3].Text)
	}
	if s[1].Round != 3 || !strings.Contains(s[1].Text, "3") {
		t.Fatalf("när det hände: %+v", s[1])
	}
}

// Ett slag mellan två vandrare står i bådas böcker, och guldet som slaget
// tog står inte en gång till i guldets väg.
func TestStoryBothBooksNoGoldTwice(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	pa.Status, pb.Status = statusOut, statusOut
	g.chron = nil
	g.round = 4
	pb.Treasure = 30
	g.goldNote(pb, "mynt", 30, "rum", "ett kallt rum")
	g.round = 7
	pa.Treasure, pb.Treasure = 12, 18
	g.goldNote(pa, "slag", 12, "namn", pb.Name)
	g.goldNote(pb, "slagen", -12, "namn", pa.Name)
	g.chronicle("kronika_slag_byte", "namn", pa.Name, "offer", pb.Name, "guld", "12")
	g.buildStory()
	ba, bb := bookOf(t, g, pa.Name), bookOf(t, g, pb.Name)
	for _, bk := range []goldBook{ba, bb} {
		cards := 0
		for _, p := range bk.Story {
			if p.Kort != nil && p.Kort.Slag == "slag" {
				cards++
			}
			if p.Del == "vag" && strings.Contains(p.Text, "12") {
				t.Fatalf("slaget berättas två gånger i %s bok:\n%s", bk.Name, bookText(bk))
			}
		}
		if cards != 1 {
			t.Fatalf("slaget i %s bok %d gånger:\n%s", bk.Name, cards, bookText(bk))
		}
	}
	// Angriparen fick allt sitt guld i slaget; boken säger inte att hen
	// aldrig fick något.
	for _, v := range g.data.Texter["gb_aldrig"] {
		if strings.Contains(bookText(ba), v) {
			t.Fatalf("angriparen fick aldrig något guld:\n%s", bookText(ba))
		}
	}
	// Den slagnas guld från sökandet står kvar.
	if !strings.Contains(bookText(bb), "ett kallt rum") {
		t.Fatalf("den slagnas väg:\n%s", bookText(bb))
	}
}

// Raden om var och en: titeln går till den som ensam har mest, ingen får
// två, lika mycket ger ingen titel, och den som dog får inte "kom aldrig
// ut" efter sin död.
func TestStoryPeople(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	pa.Status, pa.Treasure = statusOut, 50
	pb.Status, pb.Treasure = statusDead, 0
	pa.stats.takeGold, pa.stats.kills = 40, 5
	pb.stats.kills = 2
	pa.stats.traps, pb.stats.traps = 1, 1
	g.chron = nil
	g.round = 3
	g.chronicle("kronika_kammaren", "namn", pa.Name)
	g.chronicle("kronika_dod", "namn", pb.Name)
	g.buildStory()
	ps := g.storyPeople
	if len(ps) != 2 || ps[0].Name != pa.Name {
		t.Fatalf("raderna: %+v", ps)
	}
	if ps[0].Title != g.data.Text("ber_titel_kammaren") {
		t.Fatalf("vinnarens titel: %q", ps[0].Title)
	}
	// Jägaren går till pb, eftersom pa redan har en titel; fällorna är lika.
	if ps[1].Title != g.data.Text("ber_titel_varelser") {
		t.Fatalf("den andras titel: %q", ps[1].Title)
	}
	if !strings.Contains(ps[0].Text, "50") || strings.Contains(ps[1].Text, g.data.Text("ber_vem_dod")) {
		t.Fatalf("raderna: %q / %q", ps[0].Text, ps[1].Text)
	}
	// Den som dog med mest guld ur kammaren blir inte den girigaste.
	pb.stats.takeGold = 90
	g.buildStory()
	if ps := g.storyPeople; ps[0].Title != g.data.Text("ber_titel_kammaren") {
		t.Fatalf("den girigaste: %+v", ps)
	}
}

// Den som klättrar upp ur källaren hamnar aldrig i ett rasat rum
// (provspelet 2026-11-26).
func TestCellarNotIntoCaveIn(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	putInRoom(g, p, 4, 4)
	for y := range g.size {
		for x := range g.size {
			if g.cornerIndex(x, y) < 0 && !g.isChamber(x, y) && (x != 2 || y != 2) {
				g.rooms[y][x].blocked = 3
			}
		}
	}
	for range 20 {
		putInRoom(g, p, 4, 4)
		g.leaveCellar(p)
		if p.X != 2 || p.Y != 2 {
			t.Fatalf("upp i (%d, %d), som är rasat", p.X, p.Y)
		}
	}
}

// Den som blev kvar med guld får guldet nämnt i sin bok och på sin rad,
// den som tog mest ur ormens hög blir en höjdpunkt i sin bok, och den dödes guld säger
// att hen föll när döden inte är berättad (provspelet 2026-11-26).
func TestStoryLostGoldAndHoard(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	pa.Status, pa.Treasure = statusLost, 193
	pb.Status, pb.Treasure = statusOut, 20
	g.chron = nil
	g.round = 4
	g.goldNote(pa, "kammaren", 77, "kort", "Ormen sover")
	pa.stats.takeGold = 157
	g.round = 5
	g.goldNote(pa, "kammaren", 80, "kort", "Ormen sover")
	g.round = 9
	g.chronicle("kronika_guld_kvar", "namn", pb.Name, "dod", "Cecilia", "guld", "25")
	g.round = 30
	g.buildStory()
	g.buildStory() // en gång till skriver inte in högen två gånger

	all := bookText(bookOf(t, g, pa.Name)) + "\n" + bookText(bookOf(t, g, pb.Name))
	hoard := 0
	for _, bk := range g.books {
		for _, p := range bk.Story {
			if p.Kort != nil && p.Kort.Slag == "hogen" {
				hoard++
				if p.Round != 5 {
					t.Fatalf("högen i runda %d, ville ha 5", p.Round)
				}
			}
		}
	}
	if hoard != 1 {
		t.Fatalf("högen som höjdpunkt %d gånger:\n%s", hoard, all)
	}
	for _, want := range []string{
		g.data.Text("gb_kvar_slut", "guld", "193"),
		"157", "Cecilia", "25",
	} {
		if !strings.Contains(all, want) {
			t.Fatalf("böckerna saknar %q:\n%s", want, all)
		}
	}
	fallen := false
	for _, v := range g.data.Texter["ber_guld_kvar_fallen"] {
		head, _, _ := strings.Cut(v, "{dod}")
		_, head, _ = strings.Cut(head, "{namn}")
		fallen = fallen || strings.Contains(all, head)
	}
	if !fallen {
		t.Fatalf("den dödes guld säger inte att hen föll:\n%s", all)
	}
	for _, p := range g.storyPeople {
		if p.Name == pa.Name && !strings.Contains(p.Text, "193") && !strings.Contains(p.Text, "157") {
			t.Fatalf("raden om den förlorade: %q", p.Text)
		}
	}
}

// Den som klättrar upp ur källaren kommer upp högst kallare_upp_inom rum
// från där hen föll, bredvid ett rum hen har varit i (provspelet
// 2026-11-26: en vandrare med 193 guld hittade aldrig ut).
func TestCellarComesUpNear(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	within := g.data.Regler.KallareUppInom
	if within <= 0 {
		t.Fatal("kallare_upp_inom saknas")
	}
	for range 50 {
		putInRoom(g, p, 4, 4)
		p.known[4][4] = true // hen gick in i rummet där golvet gav efter
		g.leaveCellar(p)
		if d := abs(p.X-4) + abs(p.Y-4); d > within || d == 0 {
			t.Fatalf("upp i (%d, %d), %d rum bort", p.X, p.Y, d)
		}
		beside := false
		for d := North; d <= West; d++ {
			nx, ny := p.X+dirDX[d], p.Y+dirDY[d]
			if g.inBounds(nx, ny) && p.known[ny][nx] {
				beside = true
			}
		}
		if !beside {
			t.Fatalf("upp i (%d, %d), inte bredvid något känt rum", p.X, p.Y)
		}
	}
}

// Ett stort kort, som porten som stängs, står i Din vandring. Kommer det
// medan rundan avgörs slås det ihop med rundan och blir inte en runda till
// (docs/historik/kort-och-loggen.md).
func TestBigCardLineAndJourney(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	drain(a)
	c := gameCard{Slag: "port", Bild: "port", Rubrik: "Porten", Text: "En port stängs."}
	g.bigCardInside(c)
	var big *bigMsg
	for _, b := range drain(a) {
		var m bigMsg
		if json.Unmarshal(b, &m) == nil && m.T == "storkort" {
			big = &m
		}
	}
	if big == nil || big.Kort.Text != c.Text {
		t.Fatalf("det stora kortet: %+v", big)
	}
	g.addJourney(p, nil, nil, false, false)
	n := 0
	for _, jr := range p.journal {
		if jr.Round == g.round {
			n++
			if len(jr.Cards) != 1 || jr.Cards[0].Text != c.Text {
				t.Fatalf("rundan i Din vandring: %+v", jr)
			}
		}
	}
	if n != 1 {
		t.Fatalf("rundan står %d gånger i Din vandring", n)
	}
}

// Det man hör blir spelkort (docs/ljuden-som-kort.md): skriket när någon
// dör i samma rum. Texten står på kortet.
func TestSoundCards(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	putInRoom(g, pa, 3, 3)
	putInRoom(g, pb, 3, 3)
	pa.roundCards = nil
	drain(a)
	g.kill(pb)
	cards := g.roundCardsOf(pa)
	if len(cards) != 1 || cards[0].Slag != "skrik" || cards[0].Bild != "skrik" || !strings.Contains(cards[0].Text, pb.Name) {
		t.Fatalf("skriket: %+v", cards)
	}
}

// Det som förut bara var en rad blir ett kort (docs/fler-spelkort.md):
// porten som är stängd, och ett föremål som verkar och tar slut på samma
// kort.
func TestLineCards(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	room := putInRoom(g, p, 4, 4)
	room.HasExit, room.Exit, room.Shut = true, North, true
	g.move(p, North, 0)
	cards := g.roundCardsOf(p)
	if len(cards) != 1 || cards[0].Slag != "port" || cards[0].Text == "" {
		t.Fatalf("porten: %+v", cards)
	}
	room.HasExit, room.Shut = false, false
	p.roundCards = nil
	g.give(p, "skold")
	p.has("skold").uses = 1
	g.useItem(p, "skold")
	cards = g.roundCardsOf(p)
	if len(cards) != 1 || cards[0].Slag != "foremal" || cards[0].Bild != "skold" || !strings.Contains(cards[0].Text, "faller i bitar") {
		t.Fatalf("skölden: %+v", cards)
	}
}

// Ett kort som kommer efter rundans sammanfattning, som skriket när
// någon dör i rummet, visas genast och står i Din vandring (cardLog).
func TestCardAfterSummary(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	putInRoom(g, p, 1, 1)
	g.resolving = false
	messagesOf[cardMsg](a, "kort")
	g.soundCard(p, "skrik", "kort_skrik", "Ett skrik.", "varn", "")
	if got := onlySlag(messagesOf[cardMsg](a, "kort"), "skrik"); len(got) != 1 {
		t.Fatalf("kortet kom inte genast: %+v", got)
	}
	if len(p.roundCards) != 0 {
		t.Fatalf("kortet hamnade bland rundans kort: %+v", p.roundCards)
	}
	v := g.journeyOf(p)
	last := v.Rounds[len(v.Rounds)-1]
	if len(last.Cards) != 1 || last.Cards[0].Slag != "skrik" {
		t.Fatalf("Din vandring: %+v", last)
	}
}

// Tornets egna händelser står i böckerna hos dem som var inne när de
// hände, inte hos den som redan hade gått ut, och de ger plats åt
// vandrarens egna höjdpunkter.
func TestStoryTowerEvents(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	g.chron = nil
	pa.Status, pb.Status = statusIn, statusOut
	g.round = 6
	g.chronicle("kronika_port", "horn", "söder")
	pa.Status = statusOut
	g.buildStory()
	hasPort := func(bk goldBook) bool {
		for _, p := range bk.Story {
			if p.Kort != nil && p.Kort.Slag == "port" {
				return true
			}
		}
		return false
	}
	if !hasPort(bookOf(t, g, pa.Name)) || hasPort(bookOf(t, g, pb.Name)) {
		t.Fatalf("porten:\n%s\n\n%s", bookText(bookOf(t, g, pa.Name)), bookText(bookOf(t, g, pb.Name)))
	}
	// Fyra egna händelser som väger mer tar alla platserna.
	for r, key := range []string{"kronika_kammaren", "kronika_klocka", "kronika_klocka", "kronika_varelse"} {
		g.round = 8 + r
		g.chronicle(key, "namn", pa.Name, "varelse", "något")
	}
	g.buildStory()
	if hasPort(bookOf(t, g, pa.Name)) {
		t.Fatalf("porten tog en plats från vandrarens egna:\n%s", bookText(bookOf(t, g, pa.Name)))
	}
}

// Från nivå 2 står att värmen når längre ut på kortet Tornet förändras,
// inte på ett eget kort (docs/bara-det-egna.md).
func TestWarmerOnTheLevelCard(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	putInRoom(g, p, 1, 1)
	g.resolving = false
	messagesOf[cardMsg](a, "kort")
	g.level = 2
	g.onLevelUp()
	cards := messagesOf[cardMsg](a, "kort")
	if got := onlySlag(cards, "andetag"); len(got) != 0 {
		t.Fatalf("ett eget kort om andetagen: %+v", got)
	}
	level := onlySlag(cards, "nivabyte")
	if len(level) != 1 || !strings.Contains(level[0].Kort.Text, g.data.Text("andetag_alla")) {
		t.Fatalf("nivåkortet: %+v", level)
	}
}

// Någon som dör eller går ut i rummet står strax under mötet med en
// vandrare, över fällor och guld, och spåren står sist.
func TestCardOrderOwnRoom(t *testing.T) {
	g := testGame(t)
	o := g.data.Spelkort.Ordning
	at := func(s string) int { return slices.Index(o, s) }
	if !(at("vandrare") < at("skrik") && at("skrik") < at("andra_ut") && at("andra_ut") < at("falla") && at("guld") > at("skrik")) {
		t.Fatalf("ordningen: %v", o)
	}
	if o[len(o)-1] != "spar" || at("ljud") >= 0 || at("andetag") >= 0 {
		t.Fatalf("ordningen: %v", o)
	}
}

// En människa som är borta får rundans kort i Din vandring, både innan
// tornet tar över och medan det styr. En AI-vandrare får inga.
func TestAbsentHumanKeepsCards(t *testing.T) {
	g, a, b := twoPlaying(t, 0)
	alva, bo := a.player, b.player
	card := gameCard{Slag: "falla", Rubrik: "fällan", Text: "Golvet ger vika."}

	alva.client = nil // borta, tornet har inte tagit över än
	g.addCard(alva, card)
	if len(alva.roundCards) != 1 {
		t.Fatalf("den som är borta fick %d kort", len(alva.roundCards))
	}
	if _, ok := g.snapshot()[alva]; !ok {
		t.Fatal("den som är borta står inte i rundans ögonblicksbild")
	}
	alva.bot, alva.takenOver = &botBrain{}, true // tornet styr
	g.addCard(alva, card)
	n := len(alva.journal)
	g.journeyCard(alva, card)
	if len(alva.roundCards) != 1 || len(alva.journal) != n+1 && len(alva.journal[len(alva.journal)-1].Cards) == 0 {
		t.Fatalf("den tornet styr fick %d kort i rundan och %d rundor i vandringen", len(alva.roundCards), len(alva.journal))
	}

	bo.client, bo.bot = nil, &botBrain{} // en AI-vandrare
	g.addCard(bo, card)
	if len(bo.roundCards) != 0 {
		t.Fatal("AI-vandraren fick ett kort")
	}
	if _, ok := g.snapshot()[bo]; ok {
		t.Fatal("AI-vandraren står i rundans ögonblicksbild")
	}
}
