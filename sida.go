package main

// Sidorna för GitHub Pages (docs/github-pages.md). writeSite skriver web/
// till en mapp, med det som en vanlig webbserver behöver för att visa
// sidorna utan tornets program: sidornas texter som färdiga skript. Tornen
// ligger på servern (docs/server.md, docs/salen.md).
//
// GitHub Pages låter webbläsaren spara filerna en stund. För att en ny
// version ska slå igenom på en gång får sidornas skript, stilar och bilder
// ett versionsnummer i adressen (?v=...), och skripten hämtar det de själva
// laddar med samma nummer (ORMTORNET_V i web/texter.js).

import (
	"encoding/json"
	"fmt"
	"html"
	"io/fs"
	"net/url"
	"os"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
	"time"
)

// writeSiteFrom läser datafilerna i dir på båda språken och skriver
// sidorna till mappen out.
func writeSiteFrom(dir, out string) error {
	sv, _, err := loadDataLang(dir, langSv)
	if err != nil {
		return err
	}
	en, _, err := loadDataLang(dir, langEn)
	if err != nil {
		return err
	}
	return writeSite(out, sv, en)
}

// writeSite skriver sidorna med texterna i data. Språken i other får
// spelarsidans texter bredvid, som texter/spelarsidan.<språk>.js, för
// sidan repris.html (web/repris-sida.js) och språkvalet i introt och
// salen (PageLang i web/app.js).
func writeSite(dir string, data *Data, other ...*Data) error {
	sub, err := fs.Sub(webFS, "web")
	if err != nil {
		return err
	}
	if err := os.CopyFS(dir, sub); err != nil {
		return err
	}
	// Texterna på svenska. Byter tornet språk hämtar sidorna nya texter
	// från tornet. ORMTORNET_SIDA säger åt web/natet.js att sidorna kommer
	// från Pages och att tornet körs i webbläsaren. ORMTORNET_PROTOKOLL är
	// sidornas protokoll (version.go), och ORMTORNET_MOLN serverns adress
	// för tornet i molnet, från miljön när sidan byggs (docs/server.md).
	extra := fmt.Sprintf("window.ORMTORNET_PROTOKOLL = %d;\n", protocol)
	moln := cloudURL()
	if moln != "" {
		b, _ := json.Marshal(moln)
		extra += fmt.Sprintf("window.ORMTORNET_MOLN = %s;\n", b)
	}
	// Introt visas innan något torn finns, så det som introt annars får
	// från tornet (/intro) står i spelarsidans texter, på varje språk.
	introFor := func(d *Data) (string, error) {
		if moln == "" {
			return "", nil
		}
		b, err := json.Marshal(introInfo{Sprak: d.Lang, Rykten: d.Texter["rykten"], Vanta: d.Intro.Vanta,
			Ljud: d.Text("intro_ljud"), Version: version, Protokoll: protocol})
		if err != nil {
			return "", err
		}
		return fmt.Sprintf("window.ORMTORNET_INTRO = %s;\n", b), nil
	}
	intro, err := introFor(data)
	if err != nil {
		return err
	}
	{
		b, err := json.Marshal(map[string]any{"sprak": data.Lang, "texter": data.Spelarsidan})
		if err != nil {
			return err
		}
		js := fmt.Sprintf("window.UI = %s;\nwindow.ORMTORNET_SIDA = true;\n%s", b, extra) + intro
		if err := writeFile(filepath.Join(dir, "texter", "spelarsidan.js"), []byte(js)); err != nil {
			return err
		}
	}
	for _, d := range other {
		b, err := json.Marshal(map[string]any{"sprak": d.Lang, "texter": d.Spelarsidan})
		if err != nil {
			return err
		}
		in, err := introFor(d)
		if err != nil {
			return err
		}
		js := fmt.Sprintf("window.UI = %s;\n", b) + in
		if err := writeFile(filepath.Join(dir, "texter", "spelarsidan."+d.Lang+".js"), []byte(js)); err != nil {
			return err
		}
	}
	// Vandrarens bok i salen, innan man är i ett torn: bokens innehåll är
	// detsamma i alla torn (book i bok.go), så det står som en fil på
	// varje språk (hamta i web/bok.js).
	for _, d := range append([]*Data{data}, other...) {
		b, err := json.Marshal(d.book())
		if err != nil {
			return err
		}
		b = append(renderJSON(b, d.Lang), '\n')
		if err := writeFile(filepath.Join(dir, "texter", "bok."+d.Lang+".json"), b); err != nil {
			return err
		}
	}
	if err := addMetaTags(filepath.Join(dir, "index.html"), data, other...); err != nil {
		return err
	}
	return versionPages(dir, siteVersion())
}

// siteURL är spelarsidans adress på GitHub Pages, som sökmotorer och
// delade länkar ska peka på.
const siteURL = "https://thohig.github.io/ormtornet/"

// metaTags är det som sökmotorer och delade länkar läser om spelarsidan:
// beskrivningen, och titeln, texten och bilden (web/bilder/delning.png)
// för ett kort i en chatt eller på ett socialt nätverk. De läser inte
// skripten, så taggarna står färdiga i sidan. Texterna är meta_titel och
// meta_beskrivning i data/spelarsidan.json; sidan har en enda adress för
// båda språken, så beskrivningen står på tornets språk först och sedan på
// de andra.
func metaTags(data *Data, other ...*Data) string {
	var desc []string
	for _, d := range append([]*Data{data}, other...) {
		if s := d.Spelarsidan["meta_beskrivning"]; s != "" {
			desc = append(desc, s)
		}
	}
	title := data.Spelarsidan["meta_titel"]
	for _, d := range other {
		if s := d.Spelarsidan["sidans_titel"]; s != "" && !strings.Contains(title, s) {
			title += " (" + s + ")"
		}
	}
	locale := map[string]string{langSv: "sv_SE", langEn: "en_GB"}
	var b strings.Builder
	tag := func(attr, name, content string) {
		fmt.Fprintf(&b, "<meta %s=\"%s\" content=\"%s\">\n", attr, name, html.EscapeString(content))
	}
	tag("name", "description", strings.Join(desc, " "))
	fmt.Fprintf(&b, "<link rel=\"canonical\" href=\"%s\">\n", siteURL)
	tag("property", "og:type", "website")
	tag("property", "og:site_name", data.Spelarsidan["sidans_titel"])
	tag("property", "og:title", title)
	tag("property", "og:description", strings.Join(desc, " "))
	tag("property", "og:url", siteURL)
	tag("property", "og:image", siteURL+"bilder/delning.png")
	tag("property", "og:image:width", "1280")
	tag("property", "og:image:height", "640")
	tag("property", "og:image:alt", data.Spelarsidan["intro_bild"])
	tag("property", "og:locale", locale[data.Lang])
	for _, d := range other {
		tag("property", "og:locale:alternate", locale[d.Lang])
	}
	tag("name", "twitter:card", "summary_large_image")
	return b.String()
}

// addMetaTags lägger metaTags sist i sidans huvud.
func addMetaTags(path string, data *Data, other ...*Data) error {
	raw, err := os.ReadFile(path)
	if err != nil {
		return err
	}
	page := string(raw)
	if !strings.Contains(page, "</head>") {
		return fmt.Errorf("%s har inget </head>", path)
	}
	page = strings.Replace(page, "</head>", metaTags(data, other...)+"</head>", 1)
	return os.WriteFile(path, []byte(page), 0o644)
}

// siteVersion är versionsnumret för bygget: början av commiten på GitHub
// (GITHUB_SHA), annars tiden.
func siteVersion() string {
	if sha := os.Getenv("GITHUB_SHA"); len(sha) >= 8 {
		return sha[:8]
	}
	return strconv.FormatInt(time.Now().Unix(), 36)
}

// localRef är en relativ adress till ett skript, en stil eller en bild.
var localRef = regexp.MustCompile(`((?:src|href)=")([^"?#:]+\.(?:js|css|png|svg|ico))"`)

// withVersion lägger till versionsnumret på sidans egna filer.
func withVersion(html, version string) string {
	return localRef.ReplaceAllString(html, `${1}${2}?v=`+version+`"`)
}

// versionPages ger alla sidor i mappen versionsnumret.
func versionPages(dir, version string) error {
	return filepath.WalkDir(dir, func(path string, d fs.DirEntry, err error) error {
		if err != nil || d.IsDir() || !strings.HasSuffix(path, ".html") {
			return err
		}
		b, err := os.ReadFile(path)
		if err != nil {
			return err
		}
		return os.WriteFile(path, []byte(withVersion(string(b), version)), 0o644)
	})
}

func writeFile(path string, b []byte) error {
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		return err
	}
	return os.WriteFile(path, b, 0o644)
}

// cloudURL är serverns adress för tornet i molnet, som
// https://<namn>/ormtornet, från ORMTORNET_MOLN. Bara http och https
// räknas; annars, eller utan den, har sidan ingen molnväg.
func cloudURL() string {
	raw := strings.TrimRight(strings.TrimSpace(os.Getenv("ORMTORNET_MOLN")), "/")
	u, err := url.Parse(raw)
	if raw == "" || err != nil || (u.Scheme != "http" && u.Scheme != "https") || u.Host == "" {
		return ""
	}
	return raw
}
