package main

// Varje vandrare sitt språk (docs/utan-spelledare.md, Språket): tornet har
// inget språk. Det läser datafilerna på alla språk och lägger ihop dem till
// en Data där varje text som skiljer sig står på alla språk på en gång, som
// en markör:
//
//	\x02svensk text\x1fengelsk text\x03
//
// Spelets kod arbetar med texterna som förut: väljer, fyller i och lägger
// ihop dem. När något skickas till en vandrare väljs hens språk ur varje
// markör (renderJSON i g.send). Det som sparas (utfallen och repriserna)
// behåller markörerna, och tornväktaren väljer läsarens språk när den
// lämnar ut dem. Tester och simuleringen läser ett språk och ser inga
// markörer.

import (
	"bytes"
	"reflect"
	"strings"
)

const (
	markStart = '\x02'
	markSep   = '\x1f'
	markEnd   = '\x03'
)

// bi ger texten på alla språk, i samma ordning som languages. Är de lika
// blir det texten som den är.
func bi(texts ...string) string {
	same := true
	for _, t := range texts[1:] {
		same = same && t == texts[0]
	}
	if same {
		return texts[0]
	}
	var b strings.Builder
	b.WriteByte(markStart)
	for i, t := range texts {
		if i > 0 {
			b.WriteByte(markSep)
		}
		b.WriteString(t)
	}
	b.WriteByte(markEnd)
	return b.String()
}

// marked säger om s har någon markör.
func marked(s string) bool {
	return strings.IndexByte(s, markStart) >= 0
}

// langIndex är språkets plats i en markör.
func langIndex(lang string) int {
	for i, l := range languages {
		if l == lang {
			return i
		}
	}
	return 0
}

// render ger s på språket lang. Markörer inuti markörer (när en text med
// markörer har fyllts i en annan) väljs på samma sätt.
func render(s, lang string) string {
	if !marked(s) {
		return s
	}
	return string(renderBytes([]byte(s), langIndex(lang)))
}

// renderBytes väljer del idx ur varje markör i b. Saknas delen tas den
// första.
func renderBytes(b []byte, idx int) []byte {
	if bytes.IndexByte(b, markStart) < 0 {
		return b
	}
	out := make([]byte, 0, len(b))
	for i := 0; i < len(b); {
		if b[i] != markStart {
			out = append(out, b[i])
			i++
			continue
		}
		// Markörens delar på översta nivån och var den slutar.
		var parts [][]byte
		depth, from, j := 0, i+1, i
		for ; j < len(b); j++ {
			switch b[j] {
			case markStart:
				depth++
			case markSep:
				if depth == 1 {
					parts = append(parts, b[from:j])
					from = j + 1
				}
			case markEnd:
				depth--
				if depth == 0 {
					parts = append(parts, b[from:j])
				}
			}
			if depth == 0 {
				break
			}
		}
		if depth != 0 { // ingen slut: resten är markörens sista del
			parts = append(parts, b[from:])
		}
		chosen := parts[0]
		if idx < len(parts) {
			chosen = parts[idx]
		}
		out = append(out, renderBytes(chosen, idx)...)
		i = j + 1
	}
	return out
}

// Markörerna som de står i JSON.
var (
	jsonStart = []byte(`\u0002`)
	jsonSep   = []byte(`\u001f`)
	jsonEnd   = []byte(`\u0003`)
)

// renderJSON väljer språket lang i JSON-texten b, som den kom från
// json.Marshal. Delarna i en markör är redan kodade som JSON, så det räcker
// att välja bland dem.
func renderJSON(b []byte, lang string) []byte {
	if !bytes.Contains(b, jsonStart) {
		return b
	}
	return renderBytes(unescapeMarks(b), langIndex(lang))
}

// unescapeMarks gör om markörerna som json.Marshal skrev som \u0002,
// \u001f och \u0003 till sina tecken. Den följer JSON:s escapesekvenser, så
// att ett bakstreck som en spelare skrev (kodat \\) följt av u0002 förblir
// text och inte blir en markör som förstör JSON:en.
func unescapeMarks(b []byte) []byte {
	out := make([]byte, 0, len(b))
	for i := 0; i < len(b); i++ {
		if b[i] != '\\' || i+1 >= len(b) {
			out = append(out, b[i])
			continue
		}
		rest := b[i:]
		switch {
		case bytes.HasPrefix(rest, jsonStart):
			out = append(out, markStart)
			i += len(jsonStart) - 1
		case bytes.HasPrefix(rest, jsonSep):
			out = append(out, markSep)
			i += len(jsonSep) - 1
		case bytes.HasPrefix(rest, jsonEnd):
			out = append(out, markEnd)
			i += len(jsonEnd) - 1
		default: // en annan escapesekvens: båda tecknen som de är
			out = append(out, b[i], b[i+1])
			i++
		}
	}
	return out
}

// eachLang gör f på texten på varje språk och lägger ihop svaren. En text
// utan markörer blir som förut.
func eachLang(s string, f func(text, lang string) string) string {
	if !marked(s) {
		return f(s, languages[0])
	}
	out := make([]string, len(languages))
	for i, l := range languages {
		out[i] = f(render(s, l), l)
	}
	return bi(out...)
}

// stripMarks tar bort markörernas tecken ur det en spelare skickar, så att
// ingen kan lägga in egna.
func stripMarks(s string) string {
	if strings.ContainsAny(s, "\x02\x1f\x03") {
		return strings.Map(func(r rune) rune {
			if r == markStart || r == markSep || r == markEnd {
				return -1
			}
			return r
		}, s)
	}
	return s
}

// loadBilingual läser datafilerna på alla språk och ger dem som en Data
// med markörer.
func loadBilingual(dir string) (*Data, error) {
	base, _, err := loadDataLang(dir, languages[0])
	if err != nil {
		return nil, err
	}
	others := []*Data{}
	for _, l := range languages[1:] {
		d, _, err := loadDataLang(dir, l)
		if err != nil {
			return nil, err
		}
		others = append(others, d)
	}
	vals := []reflect.Value{reflect.ValueOf(base).Elem()}
	for _, d := range others {
		vals = append(vals, reflect.ValueOf(d).Elem())
	}
	mergeLangs(vals, map[uintptr]bool{})
	// Lang blir en markör också, så att Sprak i det som skickas blir
	// mottagarens språk.
	return base, nil
}

// mergeLangs lägger texterna i vals[1:] in i vals[0] som markörer. Värdena
// har samma form, eftersom översättningarna bara byter texter; en lista
// texter med olika längd paras ihop plats för plats, och den kortare börjar
// om.
func mergeLangs(vals []reflect.Value, seen map[uintptr]bool) {
	v := vals[0]
	switch v.Kind() {
	case reflect.String:
		texts := make([]string, len(vals))
		for i, x := range vals {
			texts[i] = x.String()
		}
		if s := bi(texts...); s != v.String() && v.CanSet() {
			v.SetString(s)
		}
	case reflect.Pointer:
		if v.IsNil() || seen[v.Pointer()] {
			return
		}
		seen[v.Pointer()] = true
		next := []reflect.Value{v.Elem()}
		for _, x := range vals[1:] {
			if x.IsNil() {
				return
			}
			next = append(next, x.Elem())
		}
		mergeLangs(next, seen)
	case reflect.Struct:
		for f := 0; f < v.NumField(); f++ {
			if !v.Type().Field(f).IsExported() {
				continue
			}
			next := make([]reflect.Value, len(vals))
			for i, x := range vals {
				next[i] = x.Field(f)
			}
			mergeLangs(next, seen)
		}
	case reflect.Slice, reflect.Array:
		for k := 0; k < v.Len(); k++ {
			next := []reflect.Value{v.Index(k)}
			for _, x := range vals[1:] {
				if x.Len() == 0 {
					next = append(next, v.Index(k))
				} else {
					next = append(next, x.Index(k%x.Len()))
				}
			}
			mergeLangs(next, seen)
		}
	case reflect.Map:
		for _, key := range v.MapKeys() {
			// Ett värde i en map går inte att ändra på plats: kopiera, lägg
			// ihop och sätt tillbaka.
			cp := reflect.New(v.Type().Elem()).Elem()
			cp.Set(v.MapIndex(key))
			next := []reflect.Value{cp}
			for _, x := range vals[1:] {
				o := x.MapIndex(key)
				if !o.IsValid() {
					o = v.MapIndex(key)
				}
				next = append(next, o)
			}
			mergeLangs(next, seen)
			v.SetMapIndex(key, cp)
		}
	case reflect.Interface:
		if v.IsNil() {
			return
		}
		// Ett värde i ett interface (sällsynt i datan) lämnas som det är.
	}
}
