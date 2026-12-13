package main

// Tornets annaler (docs/niva4.md, Annalerna): de bästa vandringarna i
// molnet, mest guld den här veckan och någonsin, per svårighet. Bara
// människor som kom ut och spelade hela vandringen själva räknas. Annalerna
// räknas fram ur utfall.jsonl när tornväktaren startar och hålls sedan i
// minnet (vaktare_repris.go sparar utfallen). GET /ormtornet/annaler ger
// listorna; med ?id=<id> också platserna för vandrarna i den vandringen,
// för raden på slutskärmen.
//
// Ett rekord från en äldre version av reglerna (regelversion.go) märks
// "äldre regler" och döljs aldre_regler_dagar dagar efter att reglerna
// ändrades. Utfallet står kvar i utfall.jsonl; bara listorna glömmer det.

import (
	"bufio"
	"cmp"
	"encoding/json"
	"net/http"
	"os"
	"path/filepath"
	"slices"
	"sync"
	"time"
)

// annalTop är hur många som står i varje lista.
const annalTop = 10

// annalEntry är en vandrare i annalerna.
type annalEntry struct {
	ID         string    `json:"id"` // reprisens id
	Time       time.Time `json:"tid"`
	Name       string    `json:"namn"`
	Class      string    `json:"klass,omitempty"` // klassens id
	Gold       int       `json:"guld"`
	Title      string    `json:"titel,omitempty"`
	Tower      string    `json:"torn,omitempty"`
	Lang       string    `json:"sprak"`
	Difficulty string    `json:"-"`
	Daily      string    `json:"-"` // datumet, för dagens torn (dagens.go)
	Rules      int       `json:"-"` // reglernas version
}

// annalRow är en rad i en lista, med klassens namn på det språk som
// frågades efter, och svårigheten för en vandring från tiden då tornen
// hade olika (före 2026-12-13, docs/utan-spelledare.md).
type annalRow struct {
	annalEntry
	ClassName string `json:"klass_namn,omitempty"`
	DiffName  string `json:"svarighet_namn,omitempty"`
	Older     bool   `json:"aldre_regler,omitempty"` // gjord med äldre regler än tornens
}

// annalList är annalernas lista: alla torn har samma svårighet sedan
// 2026-12-13.
type annalList struct {
	Week  []annalRow `json:"vecka"`
	Ever  []annalRow `json:"nagonsin"`
	Count int        `json:"antal"` // alla som räknas, någonsin
	// OlderDays är hur många dagar ett rekord från äldre regler står kvar.
	OlderDays int `json:"aldre_regler_dagar,omitempty"`
}

// annalMine är en vandrares plats, för raden på slutskärmen. 0 är ingen
// plats.
type annalMine struct {
	Name  string `json:"namn"`
	Week  int    `json:"vecka"`
	Ever  int    `json:"nagonsin"`
	Daily int    `json:"dagens,omitempty"` // platsen i dagens torn
}

// annalDaily är listan för dagens torn: mest guld i dag.
type annalDaily struct {
	Day   string     `json:"datum"`
	Rows  []annalRow `json:"rader"`
	Count int        `json:"antal"`
}

type annals struct {
	mu      sync.Mutex
	entries []annalEntry
	data    map[string]*Data // klasserna och svårigheterna på varje språk
}

// newAnnals läser annalerna ur utfallen i mappen dir.
func newAnnals(dir string) *annals {
	a := &annals{data: map[string]*Data{}}
	for _, l := range languages {
		if d, _, err := loadDataLang("", l); err == nil {
			a.data[l] = d
		}
	}
	f, err := os.Open(filepath.Join(dir, outcomesFile))
	if err != nil {
		return a
	}
	defer f.Close()
	sc := bufio.NewScanner(f)
	sc.Buffer(make([]byte, 64<<10), 4<<20)
	for sc.Scan() {
		a.add(sc.Bytes())
	}
	return a
}

// add lägger till de vandrare i ett utfall som räknas.
func (a *annals) add(raw []byte) {
	var o outcome
	if json.Unmarshal(raw, &o) != nil || !validReplayID(o.ID) || o.OwnSeed {
		return // ett valt frö räknas inte (docs/missbruk.md, steg 5)
	}
	a.mu.Lock()
	defer a.mu.Unlock()
	rules := o.Rules
	if rules == 0 {
		if d := a.data[langSv]; d != nil {
			rules = ruleVersionAt(d.Regler, o.Time)
		}
	}
	for _, p := range o.People {
		if !p.Human || p.AI || p.Status != statusOut {
			continue
		}
		a.entries = append(a.entries, annalEntry{ID: o.ID, Time: o.Time, Name: p.Name, Class: p.Class, Gold: p.Gold,
			Title: p.Title, Tower: o.Tower, Lang: o.Lang, Difficulty: o.Difficulty, Daily: o.Daily, Rules: rules})
	}
}

// weekStart är måndagen klockan noll i Sverige, den vecka now ligger i.
func weekStart(now time.Time) time.Time {
	loc, err := time.LoadLocation("Europe/Stockholm")
	if err != nil {
		loc = time.UTC
	}
	t := now.In(loc)
	days := (int(t.Weekday()) + 6) % 7 // måndag är 0
	return time.Date(t.Year(), t.Month(), t.Day()-days, 0, 0, 0, 0, loc)
}

// better sorterar mest guld först, och den som kom först vid lika.
func better(a, b annalEntry) int {
	if c := cmp.Compare(b.Gold, a.Gold); c != 0 {
		return c
	}
	return a.Time.Compare(b.Time)
}

// older säger om e gjordes med äldre regler än de som gäller nu.
func (a *annals) older(e annalEntry) bool {
	d := a.data[langSv]
	return d != nil && e.Rules > 0 && e.Rules < d.Regler.Version
}

// hidden säger om e är från äldre regler som ersattes för mer än
// aldre_regler_dagar sedan, så att annalerna inte längre visar det.
func (a *annals) hidden(e annalEntry, now time.Time) bool {
	if !a.older(e) {
		return false
	}
	r := a.data[langSv].Regler
	replaced := ruleReplaced(r, e.Rules)
	return !replaced.IsZero() && !now.Before(replaced.AddDate(0, 0, r.AldreDagar))
}

// ranked ger vandrarna i ordning vid tiden now, alla och den här veckan.
func (a *annals) ranked(now, since time.Time) (ever, week []annalEntry) {
	for _, e := range a.entries {
		if a.hidden(e, now) {
			continue
		}
		ever = append(ever, e)
		if !e.Time.Before(since) {
			week = append(week, e)
		}
	}
	slices.SortStableFunc(ever, better)
	slices.SortStableFunc(week, better)
	return ever, week
}

// daily ger dagens torn för datumet day i ordning vid tiden now.
func (a *annals) daily(now time.Time, day string) []annalEntry {
	var list []annalEntry
	for _, e := range a.entries {
		if e.Daily == day && !a.hidden(e, now) {
			list = append(list, e)
		}
	}
	slices.SortStableFunc(list, better)
	return list
}

// lists ger listorna på språket lang, dagens torn och platserna för
// vandringen id.
func (a *annals) lists(now time.Time, lang, id string) (annalList, annalDaily, []annalMine) {
	d := a.data[lang]
	if d == nil {
		d = a.data[langSv]
	}
	day := dayOf(now)
	if d == nil {
		return annalList{Week: []annalRow{}, Ever: []annalRow{}}, annalDaily{Day: day, Rows: []annalRow{}}, nil
	}
	since := weekStart(now)
	a.mu.Lock()
	defer a.mu.Unlock()
	today := a.daily(now, day)
	dl := annalDaily{Day: day, Rows: a.rows(d, today), Count: len(today)}
	ever, week := a.ranked(now, since)
	out := annalList{Week: a.rows(d, week), Ever: a.rows(d, ever), Count: len(ever), OlderDays: d.Regler.AldreDagar}
	var mine []annalMine
	if id != "" {
		for _, e := range ever {
			if e.ID != id {
				continue
			}
			m := annalMine{Name: e.Name}
			m.Ever = 1 + slices.IndexFunc(ever, func(x annalEntry) bool { return x.ID == id && x.Name == e.Name })
			m.Week = 1 + slices.IndexFunc(week, func(x annalEntry) bool { return x.ID == id && x.Name == e.Name })
			m.Daily = 1 + slices.IndexFunc(today, func(x annalEntry) bool { return x.ID == id && x.Name == e.Name })
			mine = append(mine, m)
		}
	}
	return out, dl, mine
}

// rows ger de första i listan, med klassens namn.
func (a *annals) rows(d *Data, list []annalEntry) []annalRow {
	out := []annalRow{}
	for _, e := range list[:min(annalTop, len(list))] {
		r := annalRow{annalEntry: e, Older: a.older(e)}
		if c := d.class(e.Class); c != nil {
			r.ClassName = c.Namn
		}
		if e.Difficulty != "" && e.Difficulty != walkinDifficulty {
			if s := d.difficulty(e.Difficulty); s != nil {
				r.DiffName = s.Namn
			}
		}
		out = append(out, r)
	}
	return out
}

// kept säger om reprisen id står i någon lista över de bästa någonsin. De
// reprisen sparas längre än 30 dagar (vaktare_repris.go). Ett rekord som
// annalerna har dolt håller inte längre kvar sin repris.
func (a *annals) kept() map[string]bool {
	return a.keptAt(time.Now())
}

// keptAt är kept vid tiden now.
func (a *annals) keptAt(now time.Time) map[string]bool {
	keep := map[string]bool{}
	d := a.data[langSv]
	if d == nil {
		return keep
	}
	a.mu.Lock()
	defer a.mu.Unlock()
	ever, _ := a.ranked(now, time.Time{})
	for _, e := range ever[:min(annalTop, len(ever))] {
		keep[e.ID] = true
	}
	// Dagens torn i dag, så att reprisen finns kvar när listan visas.
	today := a.daily(now, dayOf(now))
	for _, e := range today[:min(annalTop, len(today))] {
		keep[e.ID] = true
	}
	return keep
}

// annalsReply svarar på GET /ormtornet/annaler.
func (v *vaktare) annalsReply(w http.ResponseWriter, r *http.Request) {
	if v.annals == nil {
		vError(w, http.StatusNotFound, "okant")
		return
	}
	q := r.URL.Query()
	lang := q.Get("sprak")
	if !slices.Contains(languages, lang) {
		lang = langSv
	}
	id := q.Get("id")
	if !validReplayID(id) {
		id = ""
	}
	list, daily, mine := v.annals.lists(time.Now(), lang, id)
	reply := map[string]any{"lista": list, "veckan": weekStart(time.Now())}
	if dailyOpen {
		reply["dagens"] = daily
	}
	if id != "" {
		if mine == nil {
			mine = []annalMine{}
		}
		reply["mina"] = mine
	} else {
		w.Header().Set("Cache-Control", "public, max-age=2")
	}
	// Namnen, titlarna och tornen står på alla språk (tvasprak.go).
	writeJSONLang(w, r, http.StatusOK, reply)
}
