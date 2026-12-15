package main

// Programmet har fyra lägen (docs/utan-spelledare.md, docs/server.md):
//
//   - tornväktaren (-vaktare) på servern, som startar tornen och skickar
//     spelarna dit,
//   - ett torn (-moln), som tornväktaren startar,
//   - utvecklingen (inga flaggor): en tornväktare på den egna datorn som
//     också visar sidorna, så att introt, salen och tornen går att prova
//     på http://localhost:8080/ utan servern. Det är inget sätt att spela,
//   - verktygen: -kontrollera, -sida, -simulera och -version.
//
// Tornen finns bara i molnet. Det går inte att spela på ett lokalt nätverk
// sedan 2026-12-13.

import (
	"embed"
	"flag"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"path/filepath"
	"strings"
	"sync"
	"syscall"
	"time"
)

//go:embed web
var webFS embed.FS

func main() {
	addr := flag.String("addr", "127.0.0.1:8080", "adress och port att lyssna på (för ett torn: unix:/sökväg)")
	dataPath := flag.String("data", "data", "mapp med rum, fällor och texter")
	sun := flag.Int("sol", 0, "antal rundor innan solen går ner (0 = automatiskt: 40, 50 eller 60 efter tornets storlek)")
	turn := flag.Duration("turtid", 0, "längsta tid att välja drag per runda (0 = automatiskt: 30–40 sekunder efter antalet människor)")
	minPlayers := flag.Int("min", defaultMin, "minsta antal vandrare för att börja, AI-spelare inräknade (för att prova; förval 2)")
	bots := flag.Int("ai", 4, "med -simulera: antal AI-spelare")
	seed := flag.Uint64("fro", 0, "frö för första vandringen; samma frö och samma drag ger samma torn (0 = slumpat)")
	difficulty := flag.String("svarighet", "", "med -simulera: svårighet, latt, normal, svar eller mardrom (förvalen står i data/svarighet.json)")
	lang := flag.String("sprak", langSv, "med -simulera: språket, sv eller en")
	autostop := flag.Duration("autostopp", 10*time.Minute, "stäng tornet när ingen spelare är ansluten så här länge (0 = aldrig)")
	abandoned := flag.Duration("autostopp-max", 12*time.Hour, "stäng tornet när ingen har gjort något så här länge, även om flikar står öppna (0 = aldrig)")
	idleClose := flag.Duration("autostopp-lobby", 30*time.Minute, "stäng tornet i lobbyn och slutet när ingen människa har gjort något så här länge, även om förbindelser står öppna (0 = aldrig)")
	simulate := flag.Int("simulera", 0, "spela så många vandringar med bara AI-spelare (-ai, förval 4) och skriv hur det gick, utan att öppna tornet")
	check := flag.Bool("kontrollera", false, "kontrollera datafilerna och avsluta")
	site := flag.String("sida", "", "skriv sidorna för GitHub Pages till mappen och avsluta (verktyg/bygg-sida.sh)")
	towerName := flag.Int("tornnamn", -1, "med -moln: tornets nummer under dagen, för namnet i salen (tornväktaren räknar)")
	cloud := flag.Bool("moln", false, "kör ett torn åt tornväktaren (docs/server.md): inställningarna som JSON på stdin, raden redo på stdout")
	saveMoves := flag.String("spara-drag", "", "spara varje vandrings drag i filen, för -spela-om (för ett torn: -torn-flaggor \"-spara-drag fil\")")
	replayFile := flag.String("spela-om", "", "spela vandringen i filen (från -spara-drag, eller en repris från tornväktaren) en gång till och säg om det går likadant")
	showVersion := flag.Bool("version", false, "skriv tornets version och avsluta")
	vaktareMode := flag.Bool("vaktare", false, "kör tornväktaren, som startar tornen i molnläge och skickar /ormtornet/<kod>/ dit (docs/server.md)")
	origins := flag.String("origins", "https://thohig.github.io", "tornväktaren: webbplatserna som får använda tornen, med komma emellan")
	socketDir := flag.String("uttag", "", "tornväktaren: mappen för tornens uttag (standard: RUNTIME_DIRECTORY från systemd, annars en tillfällig mapp)")
	stateDir := flag.String("tillstand", "", "tornväktaren: mappen för utfallen och repriserna (standard: STATE_DIRECTORY från systemd, annars en tillfällig mapp)")
	maxTowers := flag.Int("max-torn", 20, "tornväktaren: högst så många torn samtidigt")
	lifetime := flag.Duration("livslangd", 24*time.Hour, "tornväktaren: ett torn stängs senast efter så lång tid")
	towerFlags := flag.String("torn-flaggor", "", "tornväktaren: fler flaggor till tornen, som \"-sol 12 -turtid 3s -min 1\" (för den som provar)")
	flag.Parse()
	if *showVersion {
		fmt.Println(version)
		return
	}
	dataSet := false
	flag.Visit(func(f *flag.Flag) { dataSet = dataSet || f.Name == "data" })

	if *vaktareMode {
		args := []string{"-autostopp", autostop.String(), "-autostopp-max", abandoned.String(), "-autostopp-lobby", idleClose.String()}
		if dataSet {
			args = append(args, "-data", absPath(*dataPath))
		}
		sock := socketDirFor(*socketDir)
		runVaktare(*addr, vaktareConfig{
			Origins: strings.Split(*origins, ","), SocketDir: sock, StateDir: stateDirFor(*stateDir, sock),
			MaxTowers: *maxTowers, Lifetime: *lifetime,
			TowerArgs: append(args, strings.Fields(*towerFlags)...),
		}, nil)
		return
	}

	if *check {
		_, src, err := loadDataLang(*dataPath, langSv)
		if err != nil {
			log.Fatalf("kunde inte läsa datafilerna: %v", err)
		}
		fmt.Println("Datafilerna är i ordning:", src)
		for _, l := range languages[1:] {
			if err := printTranslationStatus(*dataPath, l); err != nil {
				log.Fatalf("översättningen till %s: %v", l, err)
			}
		}
		return
	}
	if *replayFile != "" {
		if err := runReplayMoves(*dataPath, *replayFile, os.Stdout); err != nil {
			log.Fatalf("spela om: %v", err)
		}
		return
	}
	if *site != "" {
		if err := writeSiteFrom(*dataPath, *site); err != nil {
			log.Fatalf("sidorna: %v", err)
		}
		fmt.Println("Sidorna är skrivna till", *site)
		return
	}

	// Det som bara gäller den som provar: solen, turtiden och minsta
	// antalet vandrare.
	cfg := newConfig()
	flag.Visit(func(f *flag.Flag) {
		switch f.Name {
		case "sol":
			cfg.SunMax = *sun
		case "turtid":
			if t := turn.Round(time.Second); t > 0 {
				cfg.TurnTime = max(3*time.Second, min(10*time.Minute, t))
			}
		case "min":
			cfg.MinPlayers = max(1, min(maxPlayers, *minPlayers))
		}
	})
	cfg.Seed = *seed
	cfg.TowerName = -1
	cfg.MovesFile = *saveMoves

	if *simulate > 0 {
		cfg = Settings{AI: *bots, Franvaro: 2, Svarighet: *difficulty, Sprak: *lang}.applyTo(cfg)
		data, _, err := loadDataLang(*dataPath, cfg.Lang)
		if err != nil {
			log.Fatalf("kunde inte läsa datafilerna: %v", err)
		}
		if err := runSimulation(data, cfg, *simulate, cfg.AI, *seed, os.Stdout); err != nil {
			log.Fatalf("simuleringen: %v", err)
		}
		return
	}

	if !*cloud {
		runDev(*addr, *dataPath, *towerFlags)
		return
	}

	// Ett torn åt tornväktaren. Servern har ingen data/ och sparar inga
	// inställningar; alla torn har samma, och bara språket kommer på stdin
	// (klivin.go). Tornet har ingen spelledare (docs/utan-spelledare.md).
	if !dataSet {
		*dataPath = ""
	}
	// Efter ett versionsbyte är tornväktarens ände av stdout stängd. Utan
	// det här skulle tornet dö av SIGPIPE nästa gång det skriver något, till
	// exempel när det stänger.
	signal.Ignore(syscall.SIGPIPE)
	settings, err := readSettings(os.Stdin)
	if err != nil {
		fmt.Printf("Kunde inte läsa inställningarna (%v). Använder standard.\n", err)
	}
	// Tornet har inget språk: var och en ser det på sitt (tvasprak.go).
	cfg = walkinSettings(langOrDefault(settings.Sprak)).applyTo(cfg)
	cfg.Walkin = true
	cfg.IdleClose = max(0, *idleClose)
	cfg.TowerName = *towerName

	data, err := loadBilingual(*dataPath)
	if err != nil {
		log.Fatalf("kunde inte läsa datafilerna: %v", err)
	}
	game := NewGame(data, cfg)
	game.syncBots(false)

	mux := http.NewServeMux()
	mux.HandleFunc("/ws", func(w http.ResponseWriter, r *http.Request) {
		conn, err := wsUpgrade(w, r)
		if err != nil {
			return
		}
		game.serve(conn)
	})
	addPageRoutes(mux, game)
	game.keepOutcomes = true
	addCloudRoutes(mux, game)

	ln, err := listen(*addr)
	if err != nil {
		log.Fatalf("kan inte lyssna på %s: %v", *addr, err)
	}
	// Tornet stänger på samma sätt av sig självt och på SIGTERM: spelarna
	// får ett meddelande och sedan avslutas programmet.
	closeTower := sync.OnceFunc(func() {
		game.Close()
		time.Sleep(1500 * time.Millisecond) // låt meddelandet nå fram
		if isUnixAddr(*addr) {
			// Lyssnaren får vara kvar tills programmet slutar (annars
			// avslutar http.Serve med ett fel), men uttaget städas bort.
			os.Remove(strings.TrimPrefix(*addr, "unix:"))
		}
		os.Exit(0)
	})
	sigs := make(chan os.Signal, 2)
	signal.Notify(sigs, os.Interrupt, syscall.SIGTERM)
	go func() {
		<-sigs
		go closeTower()
		<-sigs // en andra signal stänger direkt
		os.Exit(1)
	}()
	autoClose(game, *autostop, *abandoned, closeTower)
	// Tornväktaren väntar på den här raden innan den skickar någon hit.
	fmt.Println(readyLine())
	log.Fatal(http.Serve(ln, mux))
}

// absPath ger sökvägen som en hel sökväg, eller som den är om det inte går.
func absPath(p string) string {
	if a, err := filepath.Abs(p); err == nil {
		return a
	}
	return p
}

// socketDirFor ger mappen för tornens uttag: den som är given, samma som
// förut efter ett versionsbyte (vaktare_byte.go), RUNTIME_DIRECTORY från
// systemd eller en ny tillfällig mapp.
func socketDirFor(dir string) string {
	for _, d := range []string{dir, os.Getenv("ORMTORNET_VAKTARE_UTTAG"), os.Getenv("RUNTIME_DIRECTORY")} {
		if d != "" {
			return d
		}
	}
	tmp, err := os.MkdirTemp("", "ormtornet")
	if err != nil {
		log.Fatal(err)
	}
	return tmp
}

// stateDirFor ger mappen för utfallen och repriserna: den som är given,
// STATE_DIRECTORY från systemd eller en mapp bredvid uttagen (inte i deras
// mapp, som ska vara tom när tornväktaren har stängt).
func stateDirFor(dir, sockets string) string {
	if dir != "" {
		return dir
	}
	if d := os.Getenv("STATE_DIRECTORY"); d != "" {
		return d
	}
	return filepath.Clean(sockets) + "-tillstand"
}

// autoClose stänger tornet när det har stått tomt i empty eller ingen har
// gjort något på abandoned (0 = regeln gäller inte).
func autoClose(game *Game, empty, abandoned time.Duration, closeTower func()) {
	idle := game.cfg.IdleClose
	if empty <= 0 && abandoned <= 0 && idle <= 0 {
		return
	}
	every := 15 * time.Second
	for _, d := range []time.Duration{empty, abandoned, idle} {
		if d > 0 {
			every = min(every, d/4)
		}
	}
	go func() {
		for range time.Tick(every) {
			if game.ShouldClose(empty, abandoned) {
				closeTower()
			}
		}
	}()
}
