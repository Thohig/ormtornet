package main

// Dagens torn (docs/niva4.md, Dagens torn): samma torn för alla under en
// dag. Varje dag har ett frö, räknat från datumet i Sverige och ett salt
// som bara servern känner (daySalt). Den som väljer
// Dagens torn i salen får ett kliv in-torn med dagens frö, Normal och fyra
// vandrare, så att tornet blir detsamma för alla (vaktare_klivin.go).
// Tornet startas med -dagens <datum> och behåller fröet från vandring till
// vandring, och annalerna har en egen lista för dagen
// (vaktare_annaler.go).

import (
	"hash/fnv"
	"os"
	"path/filepath"
	"strings"
	"time"
)

// dailyOpen säger om Dagens torn går att välja. Det är parkerat sedan
// 2026-12-12: salen visar inte knappen, Kliv in med dagens ger ett vanligt
// kliv in-torn och annalerna har ingen lista för dagen. Koden ligger kvar;
// sätt true för att öppna det igen.
var dailyOpen = false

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

// daySeed är fröet för dagen day, 1–maxSeed. Det beror på datumet och
// daySalt.
func daySeed(day string) uint64 {
	h := fnv.New64a()
	if daySalt == "" {
		h.Write([]byte("ormtornet-dagens:" + day))
	} else {
		h.Write([]byte("ormtornet-dagens:" + daySalt + ":" + day))
	}
	return 1 + h.Sum64()%maxSeed
}

// daySalt är ett salt som bara servern känner (docs/missbruk.md, steg 5).
// Utan det går dagens frö att räkna ut ur koden, och hela dagens torn att
// simulera i förväg. Tornväktaren har det i en fil i sin mapp och ger det
// till dagens torn i miljön (daySaltEnv). Tomt på den egna datorn.
var daySalt string

const (
	daySaltEnv  = "ORMTORNET_DAGSALT"
	daySaltFile = "dagens-salt"
)

// loadDaySalt läser saltet i mappen dir, och skapar det första gången.
// Utan mapp blir det ett nytt för varje start.
func loadDaySalt(dir string) (string, error) {
	if dir == "" {
		return randomKey() + randomKey(), nil
	}
	path := filepath.Join(dir, daySaltFile)
	if b, err := os.ReadFile(path); err == nil && validKey(strings.TrimSpace(string(b))) {
		return strings.TrimSpace(string(b)), nil
	}
	salt := randomKey() + randomKey()
	if err := os.MkdirAll(dir, 0o700); err != nil {
		return "", err
	}
	return salt, os.WriteFile(path, []byte(salt+"\n"), 0o600)
}
