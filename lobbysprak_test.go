package main

import (
	"strings"
	"testing"
	"time"
)

// Den som byter språk i lobbyn får hälsningen igen på det nya språket, så
// att raderna under Redo inte står kvar på det gamla. Under vandringen
// kommer ingen hälsning.
func TestLanguageSwitchGreetsAgainInLobby(t *testing.T) {
	d, err := loadBilingual("data")
	if err != nil {
		t.Fatal(err)
	}
	g := NewGame(d, Config{SunMax: 10, TurnTime: time.Hour, MinPlayers: 2, TowerName: 3})
	a, b := testClient(), testClient()
	g.Join(a, "")
	g.Join(b, "")
	drainAll(a)

	g.mu.Lock()
	g.setLang(a, langEn)
	g.mu.Unlock()
	text := strings.Join(drainAll(a), "\n")
	if !strings.Contains(text, `"sprak":"en"`) {
		t.Errorf("läget efter bytet är inte på engelska")
	}
	if n := strings.Count(text, `"t":"besked"`); n != 2 {
		t.Errorf("efter språkbytet i lobbyn kom %d besked, väntade hälsningens två: %.400s", n, text)
	}
	if strings.Contains(text, "Tornet kallar dig") {
		t.Errorf("hälsningen kom på svenska efter bytet till engelska: %.400s", text)
	}

	g.Ready(a)
	g.Ready(b)
	drainAll(a)
	g.mu.Lock()
	g.setLang(a, langSv)
	g.mu.Unlock()
	if text := strings.Join(drainAll(a), "\n"); strings.Contains(text, `"t":"besked"`) {
		t.Errorf("under vandringen kom ett besked efter språkbytet: %.300s", text)
	}
}
