package main

import (
	"testing"
)

// Ett torn som Kliv in öppnar räknas på adressen som öppnade det, mot
// TowersPerIP och NewPerIPHour; att kliva in i ett torn som redan finns
// kostar inget. Förut kunde en adress fylla servern med kliv in.
func TestVaktareWalkinCountsOpenedTowers(t *testing.T) {
	v, srv := testVaktare(t, vaktareConfig{MaxTowers: 20, TowersPerIP: 2, NewPerIPHour: 5, WalkinPerMin: 1000})
	walk := func(ip string) (int, string) {
		t.Helper()
		c, m := do(t, srv, vReq{method: "POST", path: "/ormtornet/kliv-in", body: `{"sprak":"sv"}`,
			header: map[string]string{"X-Forwarded-For": ip}})
		code, _ := m["kod"].(string)
		return c, code
	}
	towers := func() (n int) {
		v.mu.Lock()
		defer v.mu.Unlock()
		return len(v.towers)
	}
	c, first := walk("10.1.1.1")
	if c != 200 {
		t.Fatalf("första kliv in: %d", c)
	}
	v.mu.Lock()
	if tw := v.towers[first]; tw == nil || tw.ip != "10.1.1.1" {
		t.Error("tornet som Kliv in öppnade har inte adressen")
	}
	v.mu.Unlock()
	// En annan adress kliver in i samma torn, och det kostar den inget.
	if c, code := walk("10.2.2.2"); c != 200 || code != first {
		t.Fatalf("kliv in i tornet som finns: %d %q", c, code)
	}
	v.mu.Lock()
	if n := len(v.newByIP["10.2.2.2"]); n != 0 || v.towersOf("10.2.2.2") != 0 {
		t.Errorf("att kliva in i ett torn som finns räknades: %d nya, %d torn", n, v.towersOf("10.2.2.2"))
	}
	v.mu.Unlock()
	// Samma adress om och om igen: varje anrop tar en plats i det sparade
	// läget, så nya torn öppnas, men aldrig fler än adressen får ha.
	stopped := false
	for i := 0; i < 300 && !stopped; i++ {
		c, _ := walk("10.1.1.1")
		if n := towers(); n > 2 {
			t.Fatalf("adressen öppnade %d torn, gränsen är 2", n)
		}
		switch c {
		case 200:
		case 429:
			stopped = true
		default:
			t.Fatalf("kliv in %d: %d", i, c)
		}
	}
	if !stopped || towers() != 2 {
		t.Fatalf("gränsen slog inte till: stopp %v, %d torn", stopped, towers())
	}
	v.mu.Lock()
	if n := len(v.newByIP["10.1.1.1"]); n != 2 {
		t.Errorf("%d nya torn räknade på adressen, ska vara 2", n)
	}
	v.mu.Unlock()
	// Starta ett nytt torn räknar kliv in-tornen också.
	if c, _ := do(t, srv, vReq{method: "POST", path: "/ormtornet/nytt", body: `{"sprak":"sv"}`,
		header: map[string]string{"X-Forwarded-For": "10.1.1.1"}}); c != 429 {
		t.Errorf("nytt torn från adressen med två kliv in-torn: %d", c)
	}
}

// Gränsen per timme gäller också torn som Kliv in öppnar.
func TestVaktareWalkinNewPerHour(t *testing.T) {
	v, srv := testVaktare(t, vaktareConfig{MaxTowers: 20, TowersPerIP: 10, NewPerIPHour: 1, WalkinPerMin: 1000})
	hdr := map[string]string{"X-Forwarded-For": "10.3.3.3"}
	createTower(t, srv, `{"sprak":"sv"}`) // från testets egen adress, inget kliv in-torn
	c, m := do(t, srv, vReq{method: "POST", path: "/ormtornet/kliv-in", body: `{"sprak":"sv"}`, header: hdr})
	if c != 200 {
		t.Fatalf("kliv in: %d %v", c, m)
	}
	// Tornet är fullt i det sparade läget, så nästa kliv in vill öppna ett nytt.
	v.mu.Lock()
	for _, tw := range v.towers {
		tw.status = nil
	}
	v.mu.Unlock()
	if c, _ := do(t, srv, vReq{method: "POST", path: "/ormtornet/kliv-in", body: `{"sprak":"sv"}`, header: hdr}); c != 429 {
		t.Fatalf("andra kliv in: %d", c)
	}
	v.mu.Lock()
	n := 0
	for _, tw := range v.towers {
		if tw.ip == "10.3.3.3" {
			n++
		}
	}
	v.mu.Unlock()
	if n != 1 {
		t.Errorf("adressen öppnade %d torn på en timme, gränsen är 1", n)
	}
}
