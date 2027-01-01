package main

// Kontroll av datafilerna. Ett felstavat fält eller en hänvisning till
// något som inte finns ska synas när tornet startar, inte mitt i en vandring.

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"regexp"
	"slices"
	"sort"
	"strconv"
	"strings"
)

// decodeStrict läser JSON och nekar fält som inte finns i strukturen.
// Fält som börjar med _ är kommentarer och hoppas över.
func decodeStrict(raw []byte, v any) error {
	var tree any
	if err := json.Unmarshal(raw, &tree); err != nil {
		return explainJSON(raw, err)
	}
	clean, err := json.Marshal(dropComments(tree))
	if err != nil {
		return err
	}
	dec := json.NewDecoder(bytes.NewReader(clean))
	dec.DisallowUnknownFields()
	if err := dec.Decode(v); err != nil {
		return explainJSON(nil, err)
	}
	return nil
}

// dropComments tar bort alla fält som börjar med _.
func dropComments(v any) any {
	switch t := v.(type) {
	case map[string]any:
		for k, e := range t {
			if strings.HasPrefix(k, "_") {
				delete(t, k)
			} else {
				t[k] = dropComments(e)
			}
		}
	case []any:
		for i, e := range t {
			t[i] = dropComments(e)
		}
	}
	return v
}

// explainJSON gör JSON-felen begripliga, med rad där det går.
func explainJSON(raw []byte, err error) error {
	msg := err.Error()
	if field, ok := strings.CutPrefix(msg, "json: unknown field "); ok {
		return fmt.Errorf("okänt fält %s (felstavat, eller på fel ställe?)", field)
	}
	var syn *json.SyntaxError
	if errors.As(err, &syn) {
		return fmt.Errorf("rad %d: %s", lineAt(raw, syn.Offset), msg)
	}
	var typ *json.UnmarshalTypeError
	if errors.As(err, &typ) {
		return fmt.Errorf("fältet %s har fel sorts värde (%s, inte %s)", typ.Field, typ.Value, typ.Type)
	}
	return err
}

func lineAt(raw []byte, offset int64) int {
	if offset > int64(len(raw)) {
		offset = int64(len(raw))
	}
	return bytes.Count(raw[:offset], []byte("\n")) + 1
}

// validate letar efter hänvisningar som inte går ihop och värden utanför
// det tillåtna. Den ger en rad för varje problem.
// hexColor är en färg som #rrggbb.
var hexColor = regexp.MustCompile(`^#[0-9a-fA-F]{6}$`)

func (d *Data) validate() []string {
	var out []string
	bad := func(file, format string, args ...any) {
		out = append(out, file+": "+fmt.Sprintf(format, args...))
	}
	chance := func(file, name string, v float64) {
		if v < 0 || v > 1 {
			bad(file, "%s ska vara mellan 0 och 1, inte %v", name, v)
		}
	}
	unique := func(file, what string, ids []string) map[string]bool {
		seen := map[string]bool{}
		for _, id := range ids {
			if id == "" {
				bad(file, "%s utan id", what)
			} else if seen[id] {
				bad(file, "%s %q finns två gånger", what, id)
			}
			seen[id] = true
		}
		return seen
	}

	// cardImageOK: spelkortets motiv måste vara ett som web/kort.js kan rita.
	cardImageOK := func(file, what, bild string) {
		if !slices.Contains(cardImages, bild) {
			bad(file, "%s: bilden %q finns inte; spelkortet kan rita %s", what, bild, strings.Join(cardImages, ", "))
		}
	}

	var ids []string
	for _, r := range d.Rumstyper {
		ids = append(ids, r.ID)
		if r.Modell == nil {
			continue
		}
		for _, f := range r.Modell.Inredning {
			if !slices.Contains(furnitureNames, f) {
				bad("texter.json", "rumstypen %q: inredningen %q finns inte; kartan kan rita %s", r.ID, f, strings.Join(furnitureNames, ", "))
			}
		}
	}
	unique("texter.json", "rumstypen", ids)

	// Titlarna på raden om var och en: måttet måste finnas och texten också.
	for _, t := range d.Spelkort.Berattelse.Titlar {
		if titleMeasures[t.Matt] == nil {
			bad("texter.json", "berättelsens titel %q: måttet %q finns inte", t.Text, t.Matt)
		}
		if len(d.Texter[t.Text]) == 0 {
			bad("texter.json", "berättelsens titel: texten %q finns inte", t.Text)
		}
	}
	// Berättelsens höjdpunkter: motiven, rubrikerna, krönikans nycklar och
	// berättelsens text för varje nyckel måste finnas.
	for _, k := range d.Spelkort.Berattelse.Slag {
		cardImageOK("texter.json", "berättelsens slag "+k.ID, k.Bild)
		if len(d.Texter[k.Rubrik]) == 0 {
			bad("texter.json", "berättelsens slag %q: rubriken %q finns inte bland texterna", k.ID, k.Rubrik)
		}
		if k.Flera != "" && len(d.Texter[k.Flera]) == 0 {
			bad("texter.json", "berättelsens slag %q: texten %q finns inte", k.ID, k.Flera)
		}
		for _, n := range k.Nycklar {
			if len(d.Texter[n]) == 0 {
				bad("texter.json", "berättelsens slag %q: krönikans nyckel %q finns inte bland texterna", k.ID, n)
			}
			if len(d.Texter[storyKey(n)]) == 0 {
				bad("texter.json", "berättelsens slag %q: berättelsens text %q finns inte", k.ID, storyKey(n))
			}
		}
	}

	ids = nil
	for _, t := range d.Fallor {
		ids = append(ids, t.ID)
		cardImageOK("fallor.json", "fällan "+t.ID, cardImage(t.Bild, t.ID))
		if strings.TrimSpace(t.Bok) == "" {
			bad("fallor.json", "fällan %q: bok, vad den gör för Vandrarens bok, saknas", t.ID)
		}
	}
	unique("fallor.json", "fällan", ids)
	chance("leken.json", "andelarna tillsammans", min(1, sumShares(d.Leken.Andelar)))
	if sumShares(d.Leken.Andelar) > 1 {
		bad("leken.json", "andelarna är tillsammans mer än 1")
	}
	for k := range d.Leken.Andelar {
		if !slices.Contains(deckKinds, k) {
			bad("leken.json", "andelar: okänt kort %q", k)
		}
	}
	if d.Leken.MyntMin <= 0 || d.Leken.MyntMax < d.Leken.MyntMin {
		bad("leken.json", "mynt_min och mynt_max ska vara positiva, med mynt_max minst mynt_min")
	}
	for k := range d.Leken.Fasta {
		if !slices.Contains(fixedKinds, k) {
			bad("leken.json", "fasta: okänt kort %q", k)
		}
	}
	for lvl, cards := range d.Leken.Morka {
		if n, err := strconv.Atoi(lvl); err != nil || n < 2 || n > 4 {
			bad("leken.json", "morka: nivån %q ska vara 2, 3 eller 4", lvl)
		}
		for k := range cards {
			if !slices.Contains(darkKinds, k) {
				bad("leken.json", "morka: okänt kort %q", k)
			}
		}
	}
	if d.Leken.KallanLiv <= 0 || d.Leken.KistaMin <= 0 || d.Leken.KistaMax < d.Leken.KistaMin || d.Leken.KallaGuldet <= 0 {
		bad("leken.json", "kallan_liv, kista_min, kista_max och kalla_guldet ska vara positiva, med kista_max minst kista_min")
	}
	for _, k := range slices.Concat(deckKinds, fixedKinds, []string{cardEmpty}, darkKinds) {
		b, ok := d.Leken.Bok[k]
		if !ok || b.Rubrik == "" || b.Om == "" {
			bad("leken.json", "bok: kortet %q saknar rubrik eller om", k)
			continue
		}
		cardImageOK("leken.json", "kortet "+k, b.Bild)
	}
	for _, k := range []string{"mynt", "dryck", "dryck_inte", "dryck_doft", "gang", "del", "tjuv",
		"rubrik_kallan", "kallan", "rubrik_kista", "kista", "rubrik_fjall", "fjall", "rubrik_sten", "sten",
		"rubrik_kalla_guldet", "kalla_guldet", "rubrik_boet", "boet", "boet_arg",
		"rubrik_fallucka", "fallucka", "fallucka_rep", "ormtjusare_vakna", "ormtjusare_sova",
		"rubrik_handen", "handen", "handen_tom", "rubrik_skal", "skal", "skal_tagen",
		"rubrik_nisch", "nisch", "nisch_vila", "rubrik_kartbit", "kartbit", "rubrik_bryne", "bryne",
		"rubrik_gomstalle", "gomstalle", "gomstalle_gomt", "gomstalle_hamtat", "gomstalle_annan",
		"rubrik_skinnet", "skinnet", "rubrik_ljuset", "ljuset", "ljuset_andra", "ljuset_inte"} {
		if len(d.Leken.Texter[k]) == 0 {
			bad("leken.json", "texter: %q saknas", k)
		}
	}

	// Modellerna på kartan snett ovanifrån: en färg som #rrggbb och en
	// storlek som går att se.
	model := func(file, what, id string, m *ModelLook) {
		if m == nil {
			return
		}
		if m.Farg != "" && !hexColor.MatchString(m.Farg) {
			bad(file, "%s %q: modell.farg ska skrivas som #rrggbb, inte %q", what, id, m.Farg)
		}
		if m.Storlek != 0 && (m.Storlek < 0.5 || m.Storlek > 2) {
			bad(file, "%s %q: modell.storlek ska vara mellan 0,5 och 2, inte %v", what, id, m.Storlek)
		}
	}

	ids = nil
	for _, c := range d.Klasser {
		ids = append(ids, c.ID)
		model("klasser.json", "klassen", c.ID, c.Modell)
		cardImageOK("klasser.json", "klassen "+c.ID, cardImage(c.Bild, c.ID))
	}
	classes := unique("klasser.json", "klassen", ids)

	ids = nil
	for _, it := range d.Foremal.Lista {
		cardImageOK("foremal.json", "föremålet "+it.ID, cardImage(it.Bild, it.ID))
		ids = append(ids, it.ID)
		if it.Tecken == "" {
			bad("foremal.json", "föremålet %q saknar tecken (det står framför namnet i väskan)", it.ID)
		}
	}
	unique("foremal.json", "föremålet", ids)
	validateCombos(d, bad)

	ids = nil
	for _, c := range d.Ormen.Kort {
		ids = append(ids, c.ID)
		if strings.TrimSpace(c.Bok) == "" {
			bad("ormen.json", "ormkortet %q: bok, vad det gör för Vandrarens bok, saknas", c.ID)
		}
	}
	unique("ormen.json", "ormkortet", ids)

	m := &d.Monster
	chance("monster.json", "vandra_chans", m.VandraChans)
	if r := m.Traff; r.Min < 0 || r.Max > 100 || r.Min > r.Max {
		bad("monster.json", "traff: min och max ska vara 0–100, min först")
	}
	ids = nil
	for _, t := range m.Typer {
		model("monster.json", "varelsen", t.ID, t.Modell)
		cardImageOK("monster.json", "varelsen "+t.ID, cardImage(t.Bild, t.ID))
		ids = append(ids, t.ID)
		if t.Vandrar != nil {
			chance("monster.json", t.ID+": vandrar", *t.Vandrar)
		}
		if t.Lynne < 0 || t.Lynne > 100 {
			bad("monster.json", "%s: lynne ska vara 0–100", t.ID)
		}
		if t.Stjal < 0 || (t.Stjal > 0 && t.Skada > 0) {
			bad("monster.json", "%s: stjal ska vara minst 0, och en varelse som stjäl gör ingen skada", t.ID)
		}
		if t.Liv <= 0 {
			bad("monster.json", "%s: liv ska vara minst 1", t.ID)
		}
	}
	unique("monster.json", "varelsen", ids)

	ids = nil
	for _, e := range d.Handelser.Lista {
		ids = append(ids, e.ID)
		cardImageOK("handelser.json", "händelsen "+e.ID, e.Bild)
		if strings.TrimSpace(e.Bok) == "" {
			bad("handelser.json", "händelsen %q: bok, vad den gör för Vandrarens bok, saknas", e.ID)
		}
		if e.Varelse != "" && d.monsterType(e.Varelse) == nil {
			bad("handelser.json", "%s: varelsen %q finns inte i monster.json", e.ID, e.Varelse)
		}
		if len(e.Text) == 0 && len(e.Har) == 0 {
			bad("handelser.json", "%s: text och har saknas", e.ID)
		}
	}
	unique("handelser.json", "händelsen", ids)
	chance("handelser.json", "chans", d.Handelser.Chans)

	for _, p := range d.AI.Personligheter {
		chance("ai.json", p.ID+": oppna_chans", p.OppnaChans)
		chance("ai.json", p.ID+": stridslust", p.Stridslust)
		chance("ai.json", p.ID+": guldlust", p.Guldlust)
		for _, c := range p.Klasser {
			if len(d.Klasser) > 0 && !classes[c] {
				bad("ai.json", "%s: klassen %q finns inte i klasser.json", p.ID, c)
			}
		}
	}
	if len(d.AI.Personligheter) == 0 {
		bad("ai.json", "inga personligheter")
	}

	ids = nil
	for _, s := range d.Svarighet.Nivaer {
		ids = append(ids, s.ID)
		for name, v := range map[string]*float64{"fallchans": s.Fallchans, "varelsechans": s.Varelsechans, "skatt_forlust": s.SkattForlust} {
			if v != nil {
				chance("svarighet.json", s.ID+": "+name, *v)
			}
		}
	}
	a := &d.Avslojande
	for _, t := range d.Monster.Typer {
		if strings.TrimSpace(t.Bok) == "" {
			bad("monster.json", "varelsen %q: bok, hur den är för Vandrarens bok, saknas", t.ID)
		}
		// Utan dyker_upp står varelsen inte på rumskortet (hereParts).
		if len(t.DykerUpp) == 0 {
			bad("monster.json", "varelsen %q: dyker_upp saknas", t.ID)
		}
	}
	for lvl, w := range a.Forandring.Fallvikter {
		for id := range w {
			if d.trap(id) == nil {
				bad("avslojande.json", "forandring: fallvikter %s: fällan %q finns inte", lvl, id)
			}
		}
	}
	// Ledtrådarna om det vandraren har varit med om hör till en fälla, en
	// varelse eller ormen, en var, på nivå 1–4.
	lived := map[string]bool{}
	for _, c := range a.Upplevt {
		switch {
		case c.ID != "ormen" && d.trap(c.ID) == nil && d.monsterType(c.ID) == nil:
			bad("avslojande.json", "upplevt: %q är ingen fälla, varelse eller ormen", c.ID)
		case lived[c.ID]:
			bad("avslojande.json", "upplevt: %q står två gånger", c.ID)
		case c.Niva < 1 || c.Niva > 4:
			bad("avslojande.json", "upplevt: %q ska ha niva 1–4", c.ID)
		case strings.TrimSpace(c.Text) == "":
			bad("avslojande.json", "upplevt: %q saknar text", c.ID)
		}
		lived[c.ID] = true
	}
	// Kortet Sanningen förklarar allt vandraren har mött (explanations i
	// reveal.go), så varje fälla och varelse behöver en förklaring.
	for _, t := range d.Fallor {
		if strings.TrimSpace(a.Forklaringar[t.ID]) == "" {
			bad("avslojande.json", "forklaringar: fällan %q saknar förklaring", t.ID)
		}
	}
	for _, t := range d.Monster.Typer {
		if strings.TrimSpace(a.Forklaringar[t.ID]) == "" {
			bad("avslojande.json", "forklaringar: varelsen %q saknar förklaring", t.ID)
		}
	}
	if a.Forandring.PortStangsVar < 1 {
		bad("avslojande.json", "forandring: port_stangs_var ska vara minst 1")
	}
	levels := unique("svarighet.json", "förvalet", ids)
	if d.Svarighet.Standard != "" && !levels[d.Svarighet.Standard] {
		bad("svarighet.json", "standard %q är inget av förvalen", d.Svarighet.Standard)
	}
	return out
}

// keys ger nycklarna i en tabell, för felmeddelanden.
func keys[V any](m map[string]V) string {
	var out []string
	for k := range m {
		out = append(out, k)
	}
	sort.Strings(out)
	return strings.Join(out, ", ")
}

// validateCombos kontrollerar kombinationerna i foremal.json: två delar som
// finns, delar som verkar vidare och verkar hela vandringen, och inte två
// kombinationer av samma par.
func validateCombos(d *Data, bad func(file, format string, args ...any)) {
	pairs := map[[2]string]string{}
	for _, it := range d.Foremal.Lista {
		if it.Kvar != "" && d.itemType(it.Kvar) == nil {
			bad("foremal.json", "föremålet %q blir %q när det är slut, och det finns inte", it.ID, it.Kvar)
		}
		if len(it.Av) == 0 {
			if len(it.Behaller) > 0 {
				bad("foremal.json", "föremålet %q har behaller men inget av", it.ID)
			}
			continue
		}
		if len(it.Av) != 2 || it.Av[0] == it.Av[1] {
			bad("foremal.json", "föremålet %q ska fogas av två olika föremål", it.ID)
			continue
		}
		for _, part := range it.Av {
			if t := d.itemType(part); t == nil || len(t.Av) > 0 {
				bad("foremal.json", "föremålet %q fogas av %q, som inte är ett föremål man bär", it.ID, part)
			}
		}
		for _, k := range it.Behaller {
			if !slices.Contains(it.Av, k) {
				bad("foremal.json", "föremålet %q behåller %q, som inte är en av delarna", it.ID, k)
			} else if t := d.itemType(k); t != nil && t.Anvandningar != 0 {
				bad("foremal.json", "föremålet %q behåller %q, som bara verkar några gånger", it.ID, k)
			}
		}
		if it.Vikt != 0 {
			bad("foremal.json", "föremålet %q fogas ihop och ska ha vikt 0", it.ID)
		}
		key := [2]string{min(it.Av[0], it.Av[1]), max(it.Av[0], it.Av[1])}
		if o, ok := pairs[key]; ok {
			bad("foremal.json", "%q och %q fogas ihop till både %q och %q", it.Av[0], it.Av[1], o, it.ID)
		}
		pairs[key] = it.ID
	}
}
