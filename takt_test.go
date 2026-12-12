package main

import (
	"testing"
	"time"
)

func TestBucket(t *testing.T) {
	var b bucket
	now := time.Now()
	for i := range 3 {
		if !b.take(now, 1, 3) {
			t.Fatalf("pollett %d", i)
		}
	}
	if b.take(now, 1, 3) {
		t.Fatal("en fjärde på en gång")
	}
	if b.full(now, 1, 3) || !b.full(now.Add(3*time.Second), 1, 3) {
		t.Fatal("full")
	}
	if !b.take(now.Add(time.Second), 1, 3) {
		t.Fatal("efter en sekund")
	}
}

// En sida som skickar lagom får allt fram; den som översvämmar får sina
// meddelanden kastade och förbindelsen stängd efter tio sekunder.
func TestMsgLimit(t *testing.T) {
	var l msgLimit
	now := time.Now()
	for i := range 200 { // tio i sekunden i tjugo sekunder
		if ok, c := l.allow(now.Add(time.Duration(i) * 100 * time.Millisecond)); !ok || c {
			t.Fatalf("lagom takt, meddelande %d: %v %v", i, ok, c)
		}
	}
	var f msgLimit
	dropped, closed := 0, false
	for i := 0; i < 100*12 && !closed; i++ { // hundra i sekunden
		ok, c := f.allow(now.Add(time.Duration(i) * 10 * time.Millisecond))
		if !ok {
			dropped++
		}
		closed = c
	}
	if dropped == 0 || !closed {
		t.Fatalf("översvämning: %d kastade, stängd %v", dropped, closed)
	}
	// Ett kort utbrott stänger inget.
	var s msgLimit
	for i := range 60 {
		if _, c := s.allow(now); c {
			t.Fatalf("utbrott, meddelande %d", i)
		}
	}
	if ok, _ := s.allow(now.Add(3 * time.Second)); !ok {
		t.Fatal("efter utbrottet")
	}
}
