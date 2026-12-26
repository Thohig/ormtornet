package main

// Kliv in (docs/niva4.md, Kliv in): den som bara vill vandra får en plats i
// ett kliv in-torn i lobbyn, det som har väntat längst, eller i ett nytt.
// Tornet själv startar och fylls upp med AI (klivin.go). Kommer flera
// samtidigt väntar de på tornet som håller på att starta, i stället för
// att få var sitt.

import (
	"encoding/json"
	"io"
	"log"
	"net/http"
	"time"
)

// walkinSoon är hur nära starten ett kliv in-torn får vara för att någon
// ska skickas dit; annars hinner hen inte in innan vandringen börjar.
const walkinSoon = 5

// walkIn ger koden och nyckeln till ett kliv in-torn med plats. Kroppen är
// {"sprak": "sv"} eller {"sprak": "en"}.
func (v *vaktare) walkIn(w http.ResponseWriter, r *http.Request) {
	ip := clientIP(r)
	var body struct {
		Lang string `json:"sprak"`
	}
	b, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 256))
	if err == nil && len(b) > 0 {
		err = json.Unmarshal(b, &body)
	}
	if err != nil {
		vError(w, http.StatusBadRequest, errBadReq)
		return
	}
	lang := langSv
	if body.Lang == langEn {
		lang = langEn
	}

	v.mu.Lock()
	list, ok := recent(v.walkByIP[ip], time.Minute, v.cfg.WalkinPerMin)
	v.walkByIP[ip] = list
	if !ok {
		v.mu.Unlock()
		vError(w, http.StatusTooManyRequests, errTooMany)
		return
	}
	v.walkByIP[ip] = append(v.walkByIP[ip], time.Now())
	for {
		if t := v.pickWalkin(lang); t != nil {
			reply := v.towerReply(t)
			v.mu.Unlock()
			v.poke()
			writeJSON(w, http.StatusOK, reply)
			return
		}
		wait := v.walkOpen
		if wait == nil {
			break
		}
		v.mu.Unlock()
		select {
		case <-wait:
		case <-r.Context().Done():
			return
		}
		v.mu.Lock()
	}
	if v.closed || v.reloading || len(v.towers)+v.starting >= v.cfg.MaxTowers {
		v.mu.Unlock()
		vError(w, http.StatusServiceUnavailable, errFull)
		return
	}
	// Ett torn som Kliv in öppnar räknas på adressen som ett den har
	// startat själv (create); att kliva in i ett som finns kostar inget.
	list, ok = recent(v.newByIP[ip], time.Hour, v.cfg.NewPerIPHour)
	v.newByIP[ip] = list
	if !ok || v.towersOf(ip) >= v.cfg.TowersPerIP {
		v.mu.Unlock()
		vError(w, http.StatusTooManyRequests, errTooMany)
		return
	}
	v.starting++
	v.startIP[ip]++
	v.newByIP[ip] = append(v.newByIP[ip], time.Now())
	opened := make(chan struct{})
	v.walkOpen = opened
	defer func() {
		v.mu.Lock()
		v.walkOpen = nil
		v.mu.Unlock()
		close(opened)
	}()
	nameNo := v.pickName()
	code := randomKey()
	for v.towers[code] != nil {
		code = randomKey()
	}
	v.mu.Unlock()

	settings, _ := json.Marshal(walkinSettings(lang))
	t, err := v.start(code, settings, true, nameNo)
	var status []byte
	if err == nil {
		t.ip = ip
		// Läget direkt, så att nästa kliv in kommer till samma torn.
		status, _ = askTower(t, "/moln/lage")
	}

	v.mu.Lock()
	v.starting--
	v.nameStarted(nameNo)
	if v.startIP[ip]--; v.startIP[ip] <= 0 {
		delete(v.startIP, ip)
	}
	if err == nil {
		v.towers[t.code] = t
		var s towerStatus
		if json.Unmarshal(status, &s) == nil {
			s.Free--
			s.Humans++
			t.status, _ = json.Marshal(s)
		}
		log.Printf("Ett kliv in-torn öppnades (%d torn av %d).", len(v.towers), v.cfg.MaxTowers)
	}
	v.mu.Unlock()
	if err != nil {
		log.Printf("Ett kliv in-torn startade inte: %v", err)
		vError(w, http.StatusServiceUnavailable, errStart)
		return
	}
	go v.watch(t)
	v.poke()
	writeJSON(w, http.StatusOK, v.towerReply(t))
}

// pickWalkin väljer ett kliv in-torn på språket i lobbyn med plats, det
// som har väntat längst, och räknar med den nya i läget tills tornet själv
// har svarat. v.mu är låst.
func (v *vaktare) pickWalkin(lang string) *tower {
	var best *tower
	var bestStatus towerStatus
	for _, t := range v.towers {
		if t.stopping || !t.walkin || t.status == nil {
			continue
		}
		var s towerStatus
		// Ett torn på alla språk (tvasprak.go) passar alla; ett torn från
		// en äldre version bara den med samma språk.
		if json.Unmarshal(t.status, &s) != nil || s.Phase != phaseLobby || s.Free <= 0 || (s.Lang != lang && !marked(s.Lang)) ||
			(s.StartsIn > 0 && s.StartsIn < walkinSoon) {
			continue
		}
		if best == nil || t.started.Before(best.started) {
			best, bestStatus = t, s
		}
	}
	if best != nil {
		// Räknat försiktigt: en plats mindre, fast AI-spelarna ger plats.
		bestStatus.Free--
		bestStatus.Humans++
		best.status, _ = json.Marshal(bestStatus)
	}
	return best
}
