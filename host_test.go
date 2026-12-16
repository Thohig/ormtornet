package main

import (
	"strings"
	"testing"
	"time"
)

func TestCloseTellsPlayers(t *testing.T) {
	g := testGame(t)
	a := testClient()
	g.Join(a, "Alva")
	for len(a.send) > 0 {
		<-a.send
	}
	g.Close()
	got := false
	for len(a.send) > 0 {
		if string(<-a.send) == `{"t":"stangt"}` {
			got = true
		}
	}
	if !got {
		t.Fatal("Alva fick inte veta att tornet stänger")
	}
}

func TestAutostop(t *testing.T) {
	const empty, abandoned = 10 * time.Minute, 12 * time.Hour
	g := testGame(t)
	hourAgo := time.Now().Add(-time.Hour)

	g.lastActive, g.lastReal = hourAgo, hourAgo
	if !g.ShouldClose(empty, abandoned) {
		t.Fatal("ett tomt torn stängde inte")
	}

	// En ansluten spelare håller tornet öppet, men inte i all evighet om
	// ingen gör något.
	a := testClient()
	g.Join(a, "Alva")
	g.lastActive = hourAgo
	if g.ShouldClose(empty, abandoned) {
		t.Fatal("tornet stängde fast en spelare är ansluten")
	}
	g.lastReal = time.Now().Add(-13 * time.Hour)
	if !g.ShouldClose(empty, abandoned) {
		t.Fatal("tornet stängde inte fast ingen har gjort något på 13 timmar")
	}
}

func TestAutostopWarnsAMinuteBefore(t *testing.T) {
	g := testGame(t)
	a := testClient()
	g.Join(a, "Alva")
	for len(a.send) > 0 {
		<-a.send
	}
	g.lastReal = time.Now().Add(-12*time.Hour + 30*time.Second)
	if g.ShouldClose(10*time.Minute, 12*time.Hour) {
		t.Fatal("stängde för tidigt")
	}
	warned := false
	for len(a.send) > 0 {
		if strings.Contains(string(<-a.send), "en minut") {
			warned = true
		}
	}
	if !warned || g.closeAt.IsZero() {
		t.Fatal("ingen varning en minut innan")
	}
	g.Touch()
	if g.ShouldClose(10*time.Minute, 12*time.Hour) || !g.closeAt.IsZero() {
		t.Fatal("varningen släpptes inte när någon kom tillbaka")
	}
	cleared := false
	for len(a.send) > 0 {
		m := string(<-a.send)
		if strings.Contains(m, `"besked"`) && strings.Contains(m, `"kvar":true`) && !strings.Contains(m, "en minut") {
			cleared = true
		}
	}
	if !cleared {
		t.Fatal("beskedet som tar bort varningen kom inte")
	}
}

func TestIntroRumors(t *testing.T) {
	g := testGame(t)
	if v := g.Intro(); len(v.Rykten) == 0 {
		t.Fatalf("inga rykten: %+v", v)
	}
}

// I molnet stänger lobbyn och slutet när ingen människa har gjort något,
// också om förbindelser står öppna (docs/missbruk.md, steg 2).
func TestAutostopIdleLobby(t *testing.T) {
	const empty, abandoned = 10 * time.Minute, 12 * time.Hour
	g := testGame(t)
	g.cfg.IdleClose = 30 * time.Minute
	a := testClient()
	g.Join(a, "Alva")
	ago := func(m int) time.Time { return time.Now().Add(-time.Duration(m) * time.Minute) }
	g.phaseSince, g.lastDone = ago(60), ago(31)
	if !g.ShouldClose(empty, abandoned) {
		t.Fatal("en lobby där ingen har gjort något på 31 minuter stängde inte")
	}
	g.lastDone = ago(20)
	if g.ShouldClose(empty, abandoned) {
		t.Fatal("lobbyn stängde efter 20 minuter")
	}
	// Under vandringen gäller regeln inte, och en ny fas börjar om räkningen.
	g.setPhase(phasePlay)
	g.lastDone = ago(60)
	if g.ShouldClose(empty, abandoned) {
		t.Fatal("tornet stängde under vandringen")
	}
	g.setPhase(phaseEnd)
	if g.ShouldClose(empty, abandoned) {
		t.Fatal("slutet började inte räkna om")
	}
	g.phaseSince = ago(31)
	if !g.ShouldClose(empty, abandoned) {
		t.Fatal("slutet stängde inte")
	}
	// Utan inställningen gäller den inte.
	g.cfg.IdleClose = 0
	if g.ShouldClose(empty, abandoned) {
		t.Fatal("stängde utan autostopp-lobby")
	}
}
