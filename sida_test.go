package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestWithVersion(t *testing.T) {
	in := `<link rel="stylesheet" href="../style.css"><script src="iso/iso.js"></script>` +
		`<a href="spelledare.html">x</a><a href="./?spela">y</a><a href="https://a.b/c.js">z</a>`
	want := `<link rel="stylesheet" href="../style.css?v=abc"><script src="iso/iso.js?v=abc"></script>` +
		`<a href="spelledare.html">x</a><a href="./?spela">y</a><a href="https://a.b/c.js">z</a>`
	if got := withVersion(in, "abc"); got != want {
		t.Errorf("withVersion:\n%s\nvill ha\n%s", got, want)
	}
}

func TestWriteSiteVersions(t *testing.T) {
	t.Setenv("GITHUB_SHA", "0123456789abcdef")
	data, _, err := loadDataLang("data", langSv)
	if err != nil {
		t.Fatal(err)
	}
	en, _, err := loadDataLang("data", langEn)
	if err != nil {
		t.Fatal(err)
	}
	dir := t.TempDir()
	if err := writeSite(dir, data, en); err != nil {
		t.Fatal(err)
	}
	// Spelarsidans texter på engelska, för en delad repris från ett
	// engelskt torn (web/repris-sida.js).
	if b, err := os.ReadFile(filepath.Join(dir, "texter", "spelarsidan.en.js")); err != nil || !strings.Contains(string(b), `"sprak":"en"`) {
		t.Errorf("texter/spelarsidan.en.js: %v %.80s", err, b)
	}
	// Vandrarens bok för salen, på båda språken, med alla klasser.
	for _, lang := range []string{"sv", "en"} {
		b, err := os.ReadFile(filepath.Join(dir, "texter", "bok."+lang+".json"))
		if err != nil {
			t.Fatal(err)
		}
		var v bookView
		if err := json.Unmarshal(b, &v); err != nil || v.Sprak != lang || len(v.Klasser) != len(data.Klasser) || len(v.Foremal) == 0 {
			t.Errorf("texter/bok.%s.json: %v, %s, %d klasser", lang, err, v.Sprak, len(v.Klasser))
		}
	}
	// Det som sökmotorer och delade länkar läser står färdigt i sidan,
	// på båda språken, och bilden finns med.
	if b, err := os.ReadFile(filepath.Join(dir, "index.html")); err != nil {
		t.Fatal(err)
	} else {
		for _, want := range []string{
			`<meta name="description" content="` + data.Spelarsidan["meta_beskrivning"] + " " + en.Spelarsidan["meta_beskrivning"] + `">`,
			`<meta property="og:title" content="` + data.Spelarsidan["meta_titel"] + ` (The Serpent Tower)">`,
			`<meta property="og:image" content="https://thohig.github.io/ormtornet/bilder/delning.png">`,
			`<meta property="og:locale:alternate" content="en_GB">`,
			`<meta name="twitter:card" content="summary_large_image">`,
		} {
			if !strings.Contains(string(b), want) {
				t.Errorf("index.html saknar %s", want)
			}
		}
	}
	if _, err := os.Stat(filepath.Join(dir, "bilder", "delning.png")); err != nil {
		t.Errorf("bilden för delning: %v", err)
	}
	for _, page := range []string{"index.html", "repris.html"} {
		b, err := os.ReadFile(filepath.Join(dir, page))
		if err != nil {
			t.Fatal(err)
		}
		if !strings.Contains(string(b), `texter.js?v=01234567"`) {
			t.Errorf("%s har inte versionen på texter.js", page)
		}
	}
}
