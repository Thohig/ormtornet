package main

import (
	"io"
	"sync"
	"testing"
	"time"
)

// shutConn är en anslutning i minnet som går att stänga, för game.serve.
type shutConn struct {
	in   chan []byte
	done chan struct{}
	once sync.Once
}

func newShutConn() *shutConn {
	return &shutConn{in: make(chan []byte, 4), done: make(chan struct{})}
}

func (c *shutConn) ReadMessage() ([]byte, error) {
	select {
	case b := <-c.in:
		return b, nil
	case <-c.done:
		return nil, io.EOF
	}
}
func (c *shutConn) WriteText([]byte) error { return nil }
func (c *shutConn) Close() error           { c.once.Do(func() { close(c.done) }); return nil }

func (c *shutConn) isShut(d time.Duration) bool {
	select {
	case <-c.done:
		return true
	default:
	}
	select {
	case <-c.done:
		return true
	case <-time.After(d):
		return false
	}
}

// Den som öppnar en förbindelse och aldrig går in blir inte stående:
// tornet stänger den efter joinWait. Den som har gått in står kvar.
func TestConnWithoutPlayerIsShut(t *testing.T) {
	g := testGame(t)
	g.joinWait = 80 * time.Millisecond
	empty, alva := newShutConn(), newShutConn()
	go g.serve(empty)
	go g.serve(alva)
	alva.in <- []byte(`{"t":"join","name":"Alva"}`)
	if !empty.isShut(2 * time.Second) {
		t.Fatal("förbindelsen utan vandrare stängdes inte")
	}
	if alva.isShut(200 * time.Millisecond) {
		t.Fatal("den som gick in stängdes också")
	}
	alva.Close()
}

// Hur många tomma förbindelser som än öppnas står högst maxWaiting kvar:
// de äldsta ger plats, så tornväktarens gräns för tornet fylls inte och
// den som kommer sist kommer in.
func TestEmptyConnsDoNotFillTower(t *testing.T) {
	g := testGame(t)
	var all []*shutConn
	for i := 0; i < 30; i++ {
		c := newShutConn()
		all = append(all, c)
		go g.serve(c)
		// Vänta tills tornet har tagit emot den, så att ordningen står fast.
		for end := time.Now().Add(2 * time.Second); time.Now().Before(end); time.Sleep(time.Millisecond) {
			g.mu.Lock()
			n := len(g.waiting)
			in := n > 0 && g.waiting[n-1].conn == msgConn(c)
			g.mu.Unlock()
			if in {
				break
			}
		}
	}
	open := 0
	for i, c := range all {
		shut := c.isShut(0)
		if !shut {
			open++
		}
		if want := i < len(all)-maxWaiting; shut != want {
			t.Fatalf("förbindelse %d: stängd %v, väntat %v", i, shut, want)
		}
	}
	if open != maxWaiting {
		t.Fatalf("%d tomma förbindelser står kvar, väntat %d", open, maxWaiting)
	}
	// Den som går in räknas inte längre bland dem som väntar.
	last := all[len(all)-1]
	last.in <- []byte(`{"t":"join","name":"Alva"}`)
	for end := time.Now().Add(2 * time.Second); time.Now().Before(end); time.Sleep(time.Millisecond) {
		g.mu.Lock()
		in := g.players[0] != nil
		g.mu.Unlock()
		if in {
			break
		}
	}
	for i := 0; i < maxWaiting+2; i++ {
		c := newShutConn()
		all = append(all, c)
		go g.serve(c)
		time.Sleep(5 * time.Millisecond)
	}
	if last.isShut(50 * time.Millisecond) {
		t.Fatal("den som hade gått in fick ge plats åt tomma förbindelser")
	}
	for _, c := range all {
		c.Close()
	}
}
