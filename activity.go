package main

// Autostopp: tornet stänger av sig självt när ingen längre är där, så att en
// bortglömd server inte håller datorn vaken.
//
// Två regler gäller:
//   - Ingen spelare är ansluten och ingen sida är synlig på tornets dator
//     (introt eller värdsidan): tornet stänger efter autostopp, 10 min.
//   - Ingen har gjort något alls, inte ens med en flik som står öppen men
//     gömd: tornet stänger efter autostopp-max, 12 timmar.
//   - I molnet, i lobbyn och i slutet: ingen människa har gjort ett drag,
//     tryckt Redo, valt klass eller viskat. Tornet stänger efter
//     autostopp-lobby, 30 minuter, också om förbindelser står öppna, så att
//     ingen kan hålla platser på servern med förbindelser som inte gör
//     något (docs/missbruk.md, steg 2).
//
// En minut innan får alla som är anslutna en varning.

import "time"

const closeWarning = time.Minute

// seen säger att någon är där på riktigt: en spelare som gör något, eller en
// sida som syns på skärmen. Anropas med låset taget. Varningen släpps i
// ShouldClose, som också skickar beskedet som tar bort den.
func (g *Game) seen() {
	now := time.Now()
	g.lastActive = now
	g.lastReal = now
}

// Touch är seen för den som inte redan har låset.
func (g *Game) Touch() {
	g.mu.Lock()
	defer g.mu.Unlock()
	g.seen()
}

// warnNewcomer säger igen att tornet stänger snart, när någon kommer in
// under den sista minuten: att komma in räknas inte som att göra något
// (docs/missbruk.md, steg 2), och beskedet om den nya ersatte varningen.
func (g *Game) warnNewcomer() {
	if g.cfg.IdleClose <= 0 || g.closeAt.IsZero() || (g.phase != phaseLobby && g.phase != phaseEnd) {
		return
	}
	if g.cfg.IdleClose-time.Since(later(g.lastDone, g.phaseSince)) <= closeWarning {
		g.noticeStay(g.data.Text("stanger_snart_stilla"), "varn")
	}
}

// ShouldClose säger om tornet ska stänga nu. empty är tiden utan spelare och
// synliga sidor, abandoned tiden utan någon aktivitet alls (0 = regeln gäller
// inte). En minut innan varnas alla som är anslutna.
func (g *Game) ShouldClose(empty, abandoned time.Duration) bool {
	g.mu.Lock()
	defer g.mu.Unlock()
	now := time.Now()
	if g.humansPresent() > 0 {
		g.lastActive = now
	}
	left := time.Duration(-1)
	warning := "stanger_snart"
	consider := func(limit time.Duration, since time.Time, text string) {
		if limit <= 0 {
			return
		}
		if l := limit - now.Sub(since); left < 0 || l < left {
			left = max(0, l)
			warning = text
		}
	}
	consider(empty, g.lastActive, "stanger_snart")
	consider(abandoned, g.lastReal, "stanger_snart")
	if g.phase == phaseLobby || g.phase == phaseEnd {
		// En ny fas börjar om räkningen.
		consider(g.cfg.IdleClose, later(g.lastDone, g.phaseSince), "stanger_snart_stilla")
	}
	switch {
	case left < 0:
		return false
	case left == 0:
		return true
	case left <= closeWarning:
		if g.closeAt.IsZero() {
			g.closeAt = now.Add(left)
			g.noticeStay(g.data.Text(warning), "varn")
		}
	default:
		if !g.closeAt.IsZero() {
			g.noticeStay("", "") // någon gjorde något: beskedet tas bort
		}
		g.closeAt = time.Time{}
	}
	return false
}
