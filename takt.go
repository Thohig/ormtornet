package main

// Takten (docs/missbruk.md, steg 3): en hink som fylls med rate polletter i
// sekunden och rymmer burst. Tornväktaren har en hink per adress för
// förfrågningarna, och tornet en per förbindelse för meddelandena.

import "time"

type bucket struct {
	tokens float64
	last   time.Time
}

// refill fyller på hinken fram till now.
func (b *bucket) refill(now time.Time, rate, burst float64) {
	if b.last.IsZero() {
		b.tokens = burst
	} else {
		b.tokens = min(burst, b.tokens+now.Sub(b.last).Seconds()*rate)
	}
	b.last = now
}

// take tar en pollett om det finns någon.
func (b *bucket) take(now time.Time, rate, burst float64) bool {
	b.refill(now, rate, burst)
	if b.tokens < 1 {
		return false
	}
	b.tokens--
	return true
}

// left är sant när hinken inte är tom, för en budget som dras efteråt
// (spend): ett svar får gå så länge det finns något kvar.
func (b *bucket) left(now time.Time, rate, burst float64) bool {
	b.refill(now, rate, burst)
	return b.tokens > 0
}

// spend drar n från hinken, också under noll, så att ett stort svar betalas
// av med tiden.
func (b *bucket) spend(now time.Time, rate, burst, n float64) {
	b.refill(now, rate, burst)
	b.tokens -= n
}

// full är sant när hinken har hunnit fyllas igen och kan glömmas.
func (b *bucket) full(now time.Time, rate, burst float64) bool {
	return b.tokens+now.Sub(b.last).Seconds()*rate >= burst
}

// Meddelandena från en spelarsida: 20 i sekunden, med plats för 40. Det
// som kommer fortare kastas, och förbindelsen stängs när det har hållit på
// i tio sekunder i sträck. En sida skickar några få i sekunden, också när
// någon håller in en piltangent.
const (
	msgRate     = 20
	msgBurst    = 40
	msgFloodFor = 10 * time.Second
)

// msgLimit är takten för en förbindelse.
type msgLimit struct {
	b        bucket
	over     time.Time // när det började komma för mycket, noll när det inte gör det
	lastDrop time.Time
}

// allow säger om meddelandet ska tas emot, och om förbindelsen ska stängas.
func (l *msgLimit) allow(now time.Time) (ok, closeConn bool) {
	if l.b.take(now, msgRate, msgBurst) {
		if !l.over.IsZero() && now.Sub(l.lastDrop) > time.Second {
			l.over = time.Time{}
		}
		return true, false
	}
	if l.over.IsZero() || now.Sub(l.lastDrop) > time.Second {
		l.over = now
	}
	l.lastDrop = now
	return false, now.Sub(l.over) >= msgFloodFor
}
