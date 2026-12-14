package main

import "testing"

// Kartan får veta vad vandraren och varelsen gjorde under rundan, och den
// varelse som föll står i fallna rundan den föll, men inte rundan efter.
func TestMovesAndFallenForTheMap(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	typ := g.data.Monster.Typer[0]
	m := &Monster{ID: 77, Type: typ.ID, X: p.X, Y: p.Y, HP: 1}
	g.monsters = append(g.monsters, m)
	for i := 0; i < 40 && m.HP > 0; i++ {
		// Varelsen står kvar i rummet och tål ett slag.
		m.X, m.Y, m.HP = p.X, p.Y, 1
		p.HP, p.Action = 50, actAttack
		g.resolve()
		if p.Status != statusIn {
			t.Fatal("vandraren är inte kvar i tornet")
		}
	}
	if m.HP > 0 {
		t.Fatal("varelsen föll aldrig")
	}
	st := g.stateFor(p)
	if me := viewOf(st, p); me.Did != actAttack {
		t.Fatalf("gjorde = %q", me.Did)
	}
	if len(st.Fallen) != 1 || st.Fallen[0].ID != 77 || !st.Fallen[0].Hit {
		t.Fatalf("fallna = %+v", st.Fallen)
	}
	for _, v := range st.Monsters {
		if v.ID == 77 {
			t.Fatal("den fallna står bland varelserna")
		}
	}
	p.Action = actWait
	g.resolve()
	st = g.stateFor(p)
	if len(st.Fallen) != 0 || viewOf(st, p).Did != "" {
		t.Fatalf("rundan efter: fallna %+v, gjorde %q", st.Fallen, viewOf(st, p).Did)
	}
}

// Kartan får veta att vandraren håller garden när hen väntar mot en
// varelse, och att hen sliter i benen när hen sitter fast.
func TestGuardAndStuckForTheMap(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	typ := g.data.Monster.Typer[0]
	m := &Monster{ID: 78, Type: typ.ID, X: p.X, Y: p.Y, HP: 99}
	g.monsters = append(g.monsters, m)
	m.X, m.Y = p.X, p.Y
	p.HP, p.Action = 50, actWait
	g.resolve()
	if p.Status == statusIn && m.X == p.X && m.Y == p.Y {
		if did := viewOf(g.stateFor(p), p).Did; did != didGuard {
			t.Fatalf("med varelsen i rummet: gjorde = %q", did)
		}
	}
	g.monsters = nil
	p.HP, p.Action, p.Stuck = 50, actWait, 2
	g.resolve()
	if did := viewOf(g.stateFor(p), p).Did; did != didStuck {
		t.Fatalf("fast: gjorde = %q", did)
	}
	p.Stuck = 0
	p.Action = actWait
	g.resolve()
	if did := viewOf(g.stateFor(p), p).Did; did != "" {
		t.Fatalf("utan varelse: gjorde = %q", did)
	}
}

// En varelse som dök upp när någon gick in i rummet är ny rundan efter,
// men inte rundan därpå.
func TestNewMonsterForTheMap(t *testing.T) {
	g, a, _ := startTwo(t)
	p := a.player
	typ := g.data.Monster.Typer[0]
	g.addMonster(&typ, p.X, p.Y)
	m := g.monsters[len(g.monsters)-1]
	m.born = g.round
	g.round++
	ny := func() bool {
		for _, v := range g.stateFor(p).Monsters {
			if v.ID == m.ID {
				return v.New
			}
		}
		t.Fatal("varelsen syns inte")
		return false
	}
	if !ny() {
		t.Fatal("varelsen är inte ny rundan efter")
	}
	g.round++
	if ny() {
		t.Fatal("varelsen är fortfarande ny")
	}
}

// Kartan får se gift, mörker, blicken och det klingande guldet på
// vandraren, men inte på den som inte syns.
func TestFigureMarks(t *testing.T) {
	g, a, b := startTwo(t)
	p, q := a.player, b.player
	p.Poison, p.Dark = 2, 1
	g.gazeOn, g.gazeRounds = p.ID, 3
	g.bountyOn, g.bountyRounds = p.ID, 3
	got := viewOf(g.stateFor(p), p).Marks
	want := []string{"gift", "morker", "blick", "guld"}
	if len(got) != len(want) {
		t.Fatalf("tillstånd = %v", got)
	}
	for i := range want {
		if got[i] != want[i] {
			t.Fatalf("tillstånd = %v", got)
		}
	}
	if v := viewOf(g.stateFor(q), p); v.Hidden && len(v.Marks) > 0 {
		t.Fatalf("den dolda visar %v", v.Marks)
	}
}
