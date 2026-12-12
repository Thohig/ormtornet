package main

// Dagens torn (docs/niva4.md, Dagens torn): samma torn för alla under en
// dag. Varje dag har ett frö, räknat från datumet i Sverige. Den som väljer
// Dagens torn i salen får ett kliv in-torn med dagens frö, Normal och fyra
// vandrare, så att tornet blir detsamma för alla (vaktare_klivin.go).
// Tornet startas med -dagens <datum> och behåller fröet från vandring till
// vandring, och annalerna har en egen lista för dagen
// (vaktare_annaler.go).

import (
	"hash/fnv"
	"time"
)

// dayLayout är hur ett datum skrivs: 2026-12-12.
const dayLayout = "2006-01-02"

// swedenTime ger tiden i Sverige, eller UTC om tidszonen saknas.
func swedenTime(t time.Time) time.Time {
	if loc, err := time.LoadLocation("Europe/Stockholm"); err == nil {
		return t.In(loc)
	}
	return t.UTC()
}

// dayOf är datumet i Sverige vid tiden t.
func dayOf(t time.Time) string {
	return swedenTime(t).Format(dayLayout)
}

// validDay säger om day är ett datum som dayOf skriver det.
func validDay(day string) bool {
	_, err := time.Parse(dayLayout, day)
	return err == nil && len(day) == len(dayLayout)
}

// daySeed är fröet för dagen day, 1–maxSeed. Det beror bara på datumet.
func daySeed(day string) uint64 {
	h := fnv.New64a()
	h.Write([]byte("ormtornet-dagens:" + day))
	return 1 + h.Sum64()%maxSeed
}
