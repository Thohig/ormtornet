package main

// Tornväktaren frågar tornen om deras läge och om vandringar som har tagit
// slut (docs/niva4.md, Från tornet till tornväktaren; tornets sida står i
// utfall.go). Frågorna går genom uttaget, så de tål ett versionsbyte: den
// nya tornväktaren tar över tornen och frågar dem som förut, och tornet
// håller vandringarna tills någon frågar. Sedan glömmer det dem: kommer
// svaret inte fram, eller går det inte att spara, är de borta.

import (
	"context"
	"encoding/json"
	"io"
	"log"
	"net/http"
	"time"
)

// maxRecent är hur många vandringar tornväktaren håller i minnet.
const maxRecent = 50

// poke ber tornväktaren fråga tornen så snart som möjligt, till exempel när
// någon har kommit in eller gått.
func (v *vaktare) poke() {
	select {
	case v.pollNow <- struct{}{}:
	default:
	}
}

// poll frågar tornen med jämna mellanrum och när poke ber om det.
func (v *vaktare) poll() {
	t := time.NewTicker(v.cfg.Poll)
	defer t.Stop()
	for {
		select {
		case <-v.stopTick:
			return
		case <-t.C:
		case <-v.pollNow:
			// Flera ändringar i rad blir en fråga.
			time.Sleep(200 * time.Millisecond)
		}
		v.pollAll()
	}
}

// pollAll frågar alla torn, ett i taget.
func (v *vaktare) pollAll() {
	v.mu.Lock()
	list := make([]*tower, 0, len(v.towers))
	for _, t := range v.towers {
		if !t.stopping {
			list = append(list, t)
		}
	}
	v.mu.Unlock()
	for _, t := range list {
		v.pollTower(t, false)
	}
}

// pollTower hämtar läget och utfallet från ett torn. Tornet glömmer
// vandringarna när de är hämtade, så en fråga som har börjat ska hinna
// spara dem: ett versionsbyte och Close väntar på den (waitPolls). Under
// ett byte eller när tornväktaren stänger börjar bara den sista frågan
// till ett torn som stängs (last).
func (v *vaktare) pollTower(t *tower, last bool) {
	v.mu.Lock()
	if (v.closed || v.reloading) && !last {
		v.mu.Unlock()
		return
	}
	v.polling++
	v.mu.Unlock()
	defer func() {
		v.mu.Lock()
		v.polling--
		v.mu.Unlock()
	}()
	if status, ok := askTower(t, "/moln/lage"); ok && json.Valid(status) {
		v.mu.Lock()
		t.status = status
		t.statusAt = time.Now()
		v.mu.Unlock()
	}
	body, ok := askTower(t, "/moln/utfall")
	if !ok {
		return
	}
	var list []json.RawMessage
	if json.Unmarshal(body, &list) != nil {
		return
	}
	for _, o := range list {
		v.mu.Lock()
		v.finished++
		v.recent = append(v.recent, o)
		if len(v.recent) > maxRecent {
			v.recent = v.recent[len(v.recent)-maxRecent:]
		}
		save := v.onResult
		v.mu.Unlock()
		log.Printf("En vandring tog slut (%d sedan start).", v.finishedCount())
		if save != nil {
			save(o)
		}
	}
}

// waitPolls väntar, högst limit, på frågorna om utfall som pågår.
func (v *vaktare) waitPolls(limit time.Duration) {
	for end := time.Now().Add(limit); time.Now().Before(end); time.Sleep(20 * time.Millisecond) {
		v.mu.Lock()
		n := v.polling
		v.mu.Unlock()
		if n == 0 {
			return
		}
	}
}

// finishedCount är antalet vandringar som har tagit slut sedan start.
func (v *vaktare) finishedCount() int {
	v.mu.Lock()
	defer v.mu.Unlock()
	return v.finished
}

// askTower gör en fråga till tornet genom uttaget, med tornväktarens huvud.
func askTower(t *tower, path string) ([]byte, bool) {
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()
	req, _ := http.NewRequestWithContext(ctx, "GET", "http://torn"+path, nil)
	req.Header.Set(vaktareHeader, "1")
	resp, err := (&http.Client{Transport: t.transport}).Do(req)
	if err != nil {
		return nil, false
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, false
	}
	// En repris är några tiotal kB; tornet håller högst 20 vandringar.
	b, err := io.ReadAll(io.LimitReader(resp.Body, 16<<20))
	return b, err == nil
}
