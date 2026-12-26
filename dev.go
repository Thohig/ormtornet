package main

// Utvecklingen (docs/utan-spelledare.md, Det lokala läget): go run . utan
// flaggor startar en tornväktare på den egna datorn som också visar
// sidorna, byggda som för GitHub Pages med tornväktarens adress. Introt,
// salen och tornen fungerar då som på länken, och robotarna och
// webbläsarprovet kan spela mot den (verktyg/). Det är inget sätt att
// spela; tornen finns bara i molnet.

import (
	"fmt"
	"log"
	"net"
	"net/http"
	"os"
	"strings"
)

// runDev kör tornväktaren och sidorna på addr. Tornen läser datafilerna i
// dataPath, så att en ändring där gäller i nästa torn som startar.
func runDev(addr, dataPath, towerFlags string) {
	host, port, err := net.SplitHostPort(addr)
	if err != nil {
		log.Fatalf("adressen %s: %v", addr, err)
	}
	if host == "" || host == "0.0.0.0" || host == "::" {
		host = "localhost"
	}
	origins := []string{"http://localhost:" + port, "http://127.0.0.1:" + port}
	if host != "localhost" && host != "127.0.0.1" {
		origins = append(origins, "http://"+net.JoinHostPort(host, port))
	}
	base := "http://" + net.JoinHostPort(host, port)
	pages, err := os.MkdirTemp("", "ormtornet-sidor")
	if err != nil {
		log.Fatal(err)
	}
	os.Setenv("ORMTORNET_MOLN", base+vaktarePrefix)
	err = writeSiteFrom(dataPath, pages)
	os.Unsetenv("ORMTORNET_MOLN")
	if err != nil {
		log.Fatalf("sidorna: %v", err)
	}
	sock := socketDirFor("")
	args := []string{"-autostopp", "10m", "-autostopp-max", "12h", "-autostopp-lobby", "30m"}
	if fi, err := os.Stat(dataPath); err == nil && fi.IsDir() {
		args = append(args, "-data", absPath(dataPath))
	}
	fmt.Println("Ormtornet för utveckling (tornen finns annars bara i molnet).")
	fmt.Printf("Öppna %s/ i en webbläsare. Stäng med Ctrl+C.\n", base)
	files := http.FileServer(http.Dir(pages))
	runVaktare(addr, vaktareConfig{
		Origins: origins, SocketDir: sock, StateDir: stateDirFor("", sock),
		TowerArgs: append(args, strings.Fields(towerFlags)...),
		// Den egna datorn: inga gränser per adress som stör den som provar.
		NewPerIPHour: 1000, TowersPerIP: 1000, WalkinPerMin: 1000, ReqPerSec: 1000, ReqBurst: 1000,
		WSPerSec: 1000, WSBurst: 1000, BytesPerSec: 1 << 30, BytesBurst: 1 << 30, BadPerIPMin: 1000,
		// Sidorna skrevs till en tillfällig mapp, som inte ska bli kvar
		// efter varje start.
		OnClose: func() { os.RemoveAll(pages) },
	}, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		files.ServeHTTP(w, r)
	}))
}
