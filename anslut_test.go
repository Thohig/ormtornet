package main

import (
	"bufio"
	"encoding/json"
	"io"
	"net"
	"strings"
	"testing"
	"time"
)

// lastState är det senaste läget klienten har fått.
func lastState(t *testing.T, c *Client) stateMsg {
	t.Helper()
	var st stateMsg
	for {
		select {
		case b := <-c.send:
			var m stateMsg
			if json.Unmarshal(b, &m) == nil && m.T == "state" {
				st = m
			}
		default:
			return st
		}
	}
}

// Sidan som tappade nätet får sin vandrare tillbaka fast tornet inte har
// märkt att den gamla förbindelsen är död. En annan flik får det inte.
func TestSamePageTakesOver(t *testing.T) {
	g := testGame(t)
	a, b := testClient(), testClient()
	a.page, b.page = "sida-a", "sida-b"
	g.Join(a, "Alva")
	g.Join(b, "Bo")
	g.Ready(a)
	g.Ready(b)
	if g.phase != phasePlay {
		t.Fatal("vandringen började inte")
	}
	alva := a.player

	for _, page := range []string{"", "annan"} {
		c := testClient()
		c.page = page
		g.Join(c, "Alva")
		if c.player != nil || alva.client != a {
			t.Fatalf("sidan %q tog över en vandrare som någon spelar", page)
		}
	}

	again := testClient()
	again.page = "sida-a"
	g.Join(again, "Alva")
	if again.player != alva || alva.client != again || a.player != nil {
		t.Fatal("samma sida fick inte tillbaka sin vandrare")
	}
	g.Leave(a) // den gamla förbindelsen dör till slut
	if alva.client != again {
		t.Fatal("den gamla förbindelsen tog med sig vandraren")
	}
}

// Också när AI:n har tagit över för att den döda förbindelsen stod still.
func TestSamePageTakesOverFromAI(t *testing.T) {
	g := testGame(t)
	a, b := testClient(), testClient()
	a.page = "sida-a"
	g.Join(a, "Alva")
	g.Join(b, "Bo")
	g.Ready(a)
	g.Ready(b)
	alva := a.player
	alva.bot, alva.takenOver = &botBrain{}, true
	again := testClient()
	again.page = "sida-a"
	g.Join(again, "Alva")
	if again.player != alva || alva.bot != nil || alva.takenOver {
		t.Fatal("vandraren kom inte tillbaka från AI:n")
	}
}

// Sidorna får veta när nedräkningen stannar och när den börjar.
func TestVoteChangeIsSent(t *testing.T) {
	g, cs := lobbyOf(t, "Alva", "Bo", "Cid")
	g.Ready(cs[0])
	g.Ready(cs[1])
	if lastState(t, cs[2]).DeadlineMs <= 0 {
		t.Fatal("nedräkningen syns inte")
	}
	d := testClient()
	g.Join(d, "Disa") // två av fyra
	if st := lastState(t, cs[2]); g.vote != nil || st.DeadlineMs > 0 {
		t.Fatalf("nedräkningen står kvar på sidan: %d ms", st.DeadlineMs)
	}

	g.mu.Lock()
	g.leaveWait = 20 * time.Millisecond
	g.Leave(d) // två av tre igen, när väntan är över
	started := g.vote != nil
	g.mu.Unlock()
	if started {
		t.Fatal("nedräkningen väntade inte på den som kan ladda om")
	}
	eventually(t, "nedräkningen", func() bool { g.mu.Lock(); defer g.mu.Unlock(); return g.vote != nil })
	if lastState(t, cs[2]).DeadlineMs <= 0 {
		t.Fatal("sidan fick inte veta att nedräkningen började")
	}
}

// Går en av dem som var redo stannar nedräkningen genast.
func TestVoteStopsWhenReadyLeaves(t *testing.T) {
	g, cs := lobbyOf(t, "Alva", "Bo", "Cid")
	g.mu.Lock()
	defer g.mu.Unlock()
	g.Ready(cs[0])
	g.Ready(cs[1])
	g.Leave(cs[0])
	if st := lastState(t, cs[2]); g.vote != nil || st.DeadlineMs > 0 {
		t.Fatalf("nedräkningen fortsatte utan majoritet: %d ms", st.DeadlineMs)
	}
}

// En förbindelse som är tyst stängs, och en som svarar på ping lever.
func TestSilentConnectionCloses(t *testing.T) {
	defer func(p, s time.Duration) { wsPing, wsSilence = p, s }(wsPing, wsSilence)
	wsPing, wsSilence = 20*time.Millisecond, 150*time.Millisecond
	for _, answers := range []bool{false, true} {
		srv, cli := net.Pipe()
		c := &wsConn{conn: srv, br: bufio.NewReader(srv), done: make(chan struct{})}
		stopped := make(chan struct{})
		go func() { c.keepAlive(wsPing); close(stopped) }()
		go func() {
			var hdr [2]byte
			for {
				if _, err := io.ReadFull(cli, hdr[:]); err != nil {
					return
				}
				if hdr[0] == 0x89 && answers {
					cli.Write([]byte{0x8A, 0})
				}
			}
		}()
		read := make(chan error, 1)
		go func() { _, err := c.ReadMessage(); read <- err }()
		select {
		case <-read:
			if answers {
				t.Error("förbindelsen som svarar stängdes")
			}
		case <-time.After(500 * time.Millisecond):
			if !answers {
				t.Error("den tysta förbindelsen lever kvar")
			}
		}
		c.Close()
		c.Close() // två gånger går bra
		<-stopped // ingen ping efter att den stängts
		if answers {
			<-read
		}
		cli.Close()
	}
}

// frame är en maskad ram från en webbläsare.
func frame(first byte, payload []byte) []byte {
	b := []byte{first}
	if n := len(payload); n < 126 {
		b = append(b, 0x80|byte(n))
	} else {
		b = append(b, 0x80|126, byte(n>>8), byte(n))
	}
	return append(append(b, 0, 0, 0, 0), payload...)
}

// Tornet svarar på en vanlig ping, men stänger för den som skickar stora,
// delade eller alltför många, så att ingen kan dra trafik med dem.
func TestPingLimits(t *testing.T) {
	read := func(in []byte) (pongs int, err error) {
		srv, cli := net.Pipe()
		c := &wsConn{conn: srv, br: bufio.NewReader(srv), done: make(chan struct{})}
		count := make(chan int)
		go func() {
			n := 0
			var hdr [2]byte
			for {
				if _, err := io.ReadFull(cli, hdr[:]); err != nil {
					count <- n
					return
				}
				io.CopyN(io.Discard, cli, int64(hdr[1]&0x7f))
				if hdr[0] == 0x8A {
					n++
				}
			}
		}()
		go cli.Write(in)
		_, err = c.ReadMessage()
		c.Close()
		return <-count, err
	}
	text := frame(0x81, []byte("hej"))
	if n, err := read(append(frame(0x89, []byte("x")), text...)); n != 1 || err != nil {
		t.Errorf("en vanlig ping: %d svar, %v", n, err)
	}
	if n, err := read(append(frame(0x89, make([]byte, 126)), text...)); n != 0 || err == nil {
		t.Errorf("en stor ping: %d svar, %v", n, err)
	}
	if n, err := read(append(frame(0x09, nil), text...)); n != 0 || err == nil {
		t.Errorf("en delad ping: %d svar, %v", n, err)
	}
	var many []byte
	for range 500 {
		many = append(many, frame(0x89, nil)...)
	}
	if n, err := read(append(many, text...)); n > 2*msgBurst || err != nil {
		t.Errorf("500 ping på en gång: %d svar, %v", n, err)
	}
}

// Den som kommer in under tornets sista minut får veta att det stänger.
func TestNewcomerIsWarned(t *testing.T) {
	g := walkinGame(t)
	g.cfg.IdleClose = 30 * time.Minute
	a, b := testClient(), testClient()
	g.Join(a, "Alva")
	g.phaseSince = time.Now().Add(-29*time.Minute - 30*time.Second)
	g.lastDone = g.phaseSince
	g.ShouldClose(0, 0)
	for len(a.send) > 0 {
		<-a.send
	}
	g.Join(b, "Bo")
	for name, c := range map[string]*Client{"Alva": a, "Bo": b} {
		last := ""
		for len(c.send) > 0 {
			var m noticeMsg
			if json.Unmarshal(<-c.send, &m) == nil && m.T == "besked" {
				last = m.Text
			}
		}
		if last != g.data.Text("stanger_snart_stilla") {
			t.Errorf("%s fick sist %q", name, last)
		}
	}
	// I en vanlig lobby kommer ingen varning.
	g.lastDone = time.Now()
	g.ShouldClose(0, 0)
	c := testClient()
	g.Join(c, "Cid")
	for _, raw := range drainAll(c) {
		if strings.Contains(raw, g.data.Text("stanger_snart_stilla")) {
			t.Error("varningen kom fast tornet inte stänger")
		}
	}
}
