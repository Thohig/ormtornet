package main

import (
	"encoding/json"
	"strings"
	"testing"
)

// messagesOf plockar ut meddelandena av sorten typ ur det klienten har fått.
func messagesOf[M any](c *Client, typ string) []M {
	var out []M
	for {
		select {
		case b := <-c.send:
			var head struct {
				T string `json:"t"`
			}
			var m M
			if json.Unmarshal(b, &head) == nil && head.T == typ && json.Unmarshal(b, &m) == nil {
				out = append(out, m)
			}
		default:
			return out
		}
	}
}

// Den som tar en näve får ormkortet som spelkort i rundans sammanfattning,
// med namn och text. De andra får inget kort.
func TestTakeShowsCard(t *testing.T) {
	g, a, b := startTwo(t)
	pa := a.player
	pa.X, pa.Y = g.center(), g.center()
	g.reveal(pa.X, pa.Y)
	g.deck = []string{"sover"}
	summaries(a)
	summaries(b)
	snap := g.snapshot()
	g.take(pa)
	g.summarize(snap, g.wakes)
	got := summaries(a)
	if len(got) != 1 || len(got[0].Kort) != 1 {
		t.Fatalf("rundan: %+v", got)
	}
	if c := got[0].Kort[0]; c.Slag != "ormen" || c.Bild != "sover" || c.Rubrik != "Ormen sover" || c.Text == "" {
		t.Fatalf("kortet: %+v", c)
	}
	// Bo får inte ormkortet, men hör näven och får kortet för den
	// (docs/ljuden-som-kort.md).
	for _, s := range summaries(b) {
		if len(s.Kort) != 1 || s.Kort[0].Slag != "nave" {
			t.Fatalf("Bo fick kort: %+v", s.Kort)
		}
	}
}

// När ormen vaknar får alla kortet: den i kammaren med vad den förlorade,
// den utanför med det den hörde.
func TestWakeShowsCardToAll(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	pa.X, pa.Y = g.center(), g.center()
	g.reveal(pa.X, pa.Y)
	putInRoom(g, pb, 0, 0)
	pa.Treasure, pa.HP = 40, 9
	messagesOf[wakeMsg](a, "vaknar")
	messagesOf[wakeMsg](b, "vaknar")
	g.wakeSerpent()
	ga, gb := messagesOf[wakeMsg](a, "vaknar"), messagesOf[wakeMsg](b, "vaknar")
	if len(ga) != 1 || !ga[0].Inne || ga[0].Forlust != 40-pa.Treasure || ga[0].Skada == 0 || ga[0].Namn != "Ormen vaknar" || ga[0].Text == "" {
		t.Fatalf("i kammaren: %+v", ga)
	}
	if len(gb) != 1 || gb[0].Inne || gb[0].Forlust != 0 || gb[0].Namn != "Ormen vaknar" || gb[0].Text == "" {
		t.Fatalf("utanför: %+v", gb)
	}
}

// Kortet vandraren drog är spelkortet i rundans sammanfattning, och krönikan har
// alla kort vandraren drog på raden med siffror.
func TestDrawnCardsInSummaryAndChronicle(t *testing.T) {
	g, a, _ := startTwo(t)
	pa := a.player
	pa.X, pa.Y = g.center(), g.center()
	g.reveal(pa.X, pa.Y)
	g.deck = []string{"ror_sig", "sover"}
	summaries(a)
	snap := g.snapshot()
	g.take(pa)
	g.summarize(snap, g.wakes)
	found := false
	for _, s := range summaries(a) {
		for _, c := range s.Kort {
			if c.Slag == "ormen" {
				found = true
			}
		}
	}
	if !found {
		t.Fatal("rundans kort saknar ormkortet")
	}
	g.take(pa)
	if tags := g.cardTags(pa); len(tags) != 2 || tags[0].Namn == "" {
		t.Fatalf("krönikans kort: %+v", tags)
	}
	if v := g.journeyOf(pa); len(v.Cards) != 2 {
		t.Fatalf("Din vandring: %+v", v.Cards)
	}
}

// När ormen vaknar kryper den till en ny kammare nära mitten, och den
// gamla blir ett vanligt rum med guld kvar på golvet.
func TestSerpentMovesWhenWaking(t *testing.T) {
	g, a, _ := startTwo(t)
	g.data.Ormen.Spridning = 1
	ox, oy := g.chamber()
	g.reveal(ox, oy)
	g.wakeSerpent()
	nx, ny := g.chamber()
	if nx == ox && ny == oy {
		t.Fatal("kammaren flyttade inte")
	}
	if abs(nx-g.center()) > 1 || abs(ny-g.center()) > 1 {
		t.Fatalf("den nya kammaren på %d,%d", nx, ny)
	}
	if g.rooms[ny][nx].Kind != "kammare" || g.rooms[oy][ox].Kind != "rum" || g.rooms[oy][ox].loose <= 0 {
		t.Fatalf("ny %s, gammal %s med %d guld", g.rooms[ny][nx].Kind, g.rooms[oy][ox].Kind, g.rooms[oy][ox].loose)
	}
	// Guldet tas av den som kommer dit.
	p := a.player
	p.X, p.Y, p.Treasure = ox, oy, 0
	g.pickUpGold(p)
	if p.Treasure <= 0 || g.rooms[oy][ox].loose != 0 {
		t.Fatalf("guldet togs inte: %d", p.Treasure)
	}
}

// När någon tar en näve ser den som står i kammaren det, men ingen annan
// hör det (docs/bara-det-egna.md).
func TestHandfulIsHeard(t *testing.T) {
	g, a, b := startTwo(t)
	p, o := a.player, b.player
	cx, cy := g.chamber()
	g.reveal(cx, cy)
	p.X, p.Y = cx, cy
	putInRoom(g, o, cx, 0)
	g.deck = []string{"sover", "sover"}
	logs(b) // töm det Bo redan har fått
	g.take(p)
	if got := logs(b); len(got) > 0 {
		t.Fatalf("Bo hörde näven långt bort: %q", got)
	}
	o.X, o.Y = cx, cy
	g.take(p)
	if got := logs(b); !containsPart(got, p.Name) {
		t.Fatalf("Bo såg inte näven i kammaren: %q", got)
	}
}

// Värmen från ormen känns i det egna rummet, starkare närmare kammaren och
// utan riktning, och från nivå 2 ett rum längre bort
// (docs/bara-det-egna.md).
func TestWarmth(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	g.level = 1
	cx, cy := g.chamber()
	for _, c := range []struct{ d, want int }{{1, 1}, {2, 2}, {3, 0}} {
		putInRoom(g, p, cx, cy-c.d)
		if p.Y < 0 {
			continue
		}
		if w := g.warmth(p); w != c.want {
			t.Errorf("%d rum bort: värmen %d, väntade %d", c.d, w, c.want)
		}
	}
	g.level = 2
	putInRoom(g, p, cx-2, cy-1)
	if w := g.warmth(p); w != 3 {
		t.Errorf("tre rum bort på nivå 2: värmen %d", w)
	}
	putInRoom(g, p, cx, cy-1)
	part, ok := g.warmPart(p)
	if !ok || part.text != g.data.Text("har_varme_1") {
		t.Fatalf("rumskortet: %+v", part)
	}
	if !strings.Contains(g.sayHere(g.hereParts(p)), part.text) {
		t.Fatal("värmen står inte på rumskortet")
	}
}

// Ormtjusaren känner värmen ett rum längre bort än andra.
func TestCharmerFeelsWarmthFurther(t *testing.T) {
	g, pa, pb := withClass(t, "ormtjusare")
	g.level = 1
	cx, cy := g.chamber()
	putInRoom(g, pa, cx, cy-3)
	putInRoom(g, pb, cx, cy-3)
	if pa.Y < 0 {
		t.Skip("kammaren ligger för nära kanten")
	}
	if w := g.warmth(pa); w != 3 {
		t.Errorf("ormtjusaren tre rum bort: värmen %d", w)
	}
	if w := g.warmth(pb); w != 0 {
		t.Errorf("den andra tre rum bort: värmen %d", w)
	}
}

// AI:n gissar var kammaren ligger av värmen den har känt.
func TestBotWarmHint(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	p.bot = &botBrain{pers: &g.data.AI.Personligheter[0]}
	g.level = 1
	cx, cy := g.chamber()
	putInRoom(g, p, cx, cy-1)
	g.feelWarmth()
	if !p.bot.hasHint || abs(p.bot.hint[0]-cx)+abs(p.bot.hint[1]-cy) > 2 {
		t.Fatalf("gissningen %v, kammaren (%d, %d)", p.bot.hint, cx, cy)
	}
}

// Den förste som sträcker sig efter guldet nådde kammaren först, också när
// näven väcker ormen, och den som tar guld efteråt var inte först.
func TestFirstInChamberEvenWhenWaking(t *testing.T) {
	g, a, b := startTwo(t)
	pa, pb := a.player, b.player
	pa.X, pa.Y = g.center(), g.center()
	pb.X, pb.Y = pa.X, pa.Y
	g.reveal(pa.X, pa.Y)
	g.chron = nil
	g.deck = []string{"vaknar"}
	g.take(pa)
	pb.X, pb.Y = g.chamberX, g.chamberY
	g.deck = []string{"sover"}
	g.take(pb)
	var first []string
	for _, e := range g.chron {
		if e.key == "kronika_kammaren" {
			first = append(first, e.who)
		}
	}
	if len(first) != 1 || first[0] != pa.Name {
		t.Fatalf("först i kammaren: %v", first)
	}
}
