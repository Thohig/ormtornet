package main

import (
	"crypto/subtle"
	"encoding/json"
	"math"
	"math/rand/v2"
	"slices"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"
	"unicode"
	"unicode/utf8"
)

const (
	defaultSize = 9  // tornets storlek i rum, när inget annat är valt
	autoSunBase = 40 // solens rundor med automatisk sol i ett torn på defaultSize
	maxPlayers  = 8
	maxNameLen  = 16
	doorChance  = 0.55
)

// Spelets faser.
const (
	phaseLobby = "lobby"
	phasePlay  = "spel"
	phaseEnd   = "slut"
)

// En spelares läge.
const (
	statusIn   = "inne"
	statusOut  = "ute"
	statusLost = "forlorad"
	statusDead = "dod"
	statusNew  = "ny" // kom till tornet när vandringen redan var slut; med i nästa
)

// Drag en spelare kan välja under en runda.
const (
	actWait  = "vanta"
	actTake  = "ta"
	actPull  = "dra" // dra tillbaka den som har gått ut (vandrarhandelser.go)
	actDrink = "drick"
)

// Det figuren på kartan gör, utöver dragen: håller garden i en strid och
// sliter i benen när den sitter fast (playerView.Did).
const (
	didGuard = "garden"
	didStuck = "fast"
)

type Config struct {
	AI           int    // önskat antal datorspelare
	AbsentRounds int    // rundor innan AI tar över en frånvarande vandrare, 0 = aldrig
	PvP          string // strid mellan vandrare: "pa", eller "av" (tomt) i testerna
	Classes      bool   // vandrarna väljer klass; alltid i spelet, av i de flesta testerna
	SunMax       int
	TurnTime     time.Duration
	MinPlayers   int
	Difficulty   string        // id för ett förval i data/svarighet.json, tomt för standard
	Lang         string        // språket: "sv" eller "en" (se lang.go)
	Seed         uint64        // frö för första vandringen, 0 för ett slumpat
	Walkin       bool          // kliv in-torn utan spelledare (klivin.go)
	TowerName    int           // tornets nummer under dagen, för namnet i salen (tornnamn i namn.json); 0 eller mindre för inget (utfall.go)
	IdleClose    time.Duration // i molnet: stäng i lobbyn och slutet när ingen människa har gjort något så länge, 0 = aldrig (activity.go)
	MovesFile    string        // -spara-drag: filen som varje vandrings drag sparas i (spelaom.go)
}

type Dir int

const (
	North Dir = iota
	East
	South
	West
)

var (
	dirDX    = [4]int{0, 1, 0, -1}
	dirDY    = [4]int{-1, 0, 1, 0}
	dirCodes = map[string]Dir{"N": North, "E": East, "S": South, "W": West}
)

func (d Dir) Opp() Dir { return (d + 2) % 4 }

// En port: ett rum i ytterväggen med fasta dörrar inåt och en utgång.
// Portarna i hörnen har två dörrar inåt, de mitt på sidorna tre.
type corner struct {
	x, y   int
	inward []Dir
	exit   Dir
}

// corners är tornets portar, räknade från storleken: en i varje hörn, och
// i ett torn på 11 rum eller mer även en mitt på varje sida. Ordningen
// följer orden under "horn" i texter.json.
func (g *Game) corners() []corner {
	s, c := g.size-1, g.size/2
	ports := []corner{
		{0, 0, []Dir{East, South}, West},
		{s, 0, []Dir{West, South}, East},
		{0, s, []Dir{East, North}, West},
		{s, s, []Dir{West, North}, East},
	}
	if g.size >= bigTower {
		ports = append(ports,
			corner{c, 0, []Dir{South, East, West}, North},
			corner{c, s, []Dir{North, East, West}, South},
			corner{0, c, []Dir{East, North, South}, West},
			corner{s, c, []Dir{West, North, South}, East},
		)
	}
	return ports
}

// bigTower är den minsta storleken med åtta portar.
const bigTower = 11

// vandrare räknar platserna som är tagna, AI-spelare inräknade.
func (g *Game) vandrare() int {
	n := 0
	for _, p := range g.players {
		if p != nil {
			n++
		}
	}
	return n
}

// g.center() är mitten av tornet. Kammaren ligger nära den (chamber).
func (g *Game) center() int { return g.size / 2 }

// chamber är kammarens plats: ett rum nära mitten, slumpat när tornet
// byggs (placeChamber), och flyttat när ormen vaknar (moveChamber).
func (g *Game) chamber() (int, int) { return g.chamberX, g.chamberY }

// isChamber är sant för kammarens rum.
func (g *Game) isChamber(x, y int) bool { return x == g.chamberX && y == g.chamberY }

// placeChamber slumpar kammarens plats: fritt och ganska rättvist, eller
// inom spridningen från mitten (plats i ormen.json). Aldrig i ett portrum.
func (g *Game) placeChamber() {
	g.chamberMoved = false
	spots := g.chamberSpots(-1, -1)
	s := spots[g.rng.IntN(len(spots))]
	g.chamberX, g.chamberY = s[0], s[1]
}

// chamberSpots är rummen kammaren kan hamna i, utom (nx, ny).
func (g *Game) chamberSpots(nx, ny int) [][2]int {
	o := &g.data.Ormen
	c := g.center()
	var spots [][2]int
	add := func(x, y int) {
		if (x != nx || y != ny) && g.cornerIndex(x, y) < 0 {
			spots = append(spots, [2]int{x, y})
		}
	}
	if o.Plats == "fri" {
		var used []corner
		for _, p := range g.players {
			if p != nil && p.Corner >= 0 && p.Corner < len(g.corners()) {
				used = append(used, g.corners()[p.Corner])
			}
		}
		for y := 1; y < g.size-1; y++ {
			for x := 1; x < g.size-1; x++ {
				if g.fairChamber(x, y, used) {
					add(x, y)
				}
			}
		}
	}
	if len(spots) == 0 {
		s := max(0, min(o.Spridning, c-1))
		for y := c - s; y <= c+s; y++ {
			for x := c - s; x <= c+s; x++ {
				add(x, y)
			}
		}
	}
	if len(spots) == 0 {
		spots = [][2]int{{c, c}}
	}
	return spots
}

// fairChamber säger om kammaren får ligga i (x, y): minst fri_fran_port rum
// från varje port, och ingen av portarna i bruk mer än fri_skillnad rum
// närmare än snittet.
func (g *Game) fairChamber(x, y int, used []corner) bool {
	o := &g.data.Ormen
	for _, cn := range g.corners() {
		if abs(cn.x-x)+abs(cn.y-y) < o.FriFranPort {
			return false
		}
	}
	if len(used) == 0 {
		return true
	}
	sum, least := 0, 1<<30
	for _, cn := range used {
		d := abs(cn.x-x) + abs(cn.y-y)
		sum += d
		least = min(least, d)
	}
	return float64(least) >= float64(sum)/float64(len(used))-float64(o.FriSkillnad)
}

// chamberSun är de extra rundor solen får när kammaren ligger längre från
// en port i bruk än mitten gör: två för varje rum, dit och tillbaka.
func (g *Game) chamberSun() int {
	if g.cfg.SunMax != 0 {
		return 0
	}
	far := 0
	for _, p := range g.players {
		if p != nil && p.Corner >= 0 && p.Corner < len(g.corners()) {
			cn := g.corners()[p.Corner]
			far = max(far, abs(cn.x-g.chamberX)+abs(cn.y-g.chamberY))
		}
	}
	return 2 * max(0, far-(g.size-1))
}

func newGrid[T any](size int) [][]T {
	grid := make([][]T, size)
	for y := range grid {
		grid[y] = make([]T, size)
	}
	return grid
}

// towerSize är storleken på nästa torn. Automatiskt växer tornet med antalet
// vandrare: 9 rum för upp till fyra, 11 för fem eller sex och 13 för sju
// eller åtta. Storleken går inte att välja. Udda, så att kammaren står
// mitt i.
func (g *Game) towerSize() int {
	need := defaultSize
	switch n := g.vandrare(); {
	case n > 6:
		need = 13
	case n > 4:
		need = 11
	}
	return need
}

// scaledSun är solens rundor i det här tornet: automatiskt efter tornets
// storlek (autoSun) och svårigheten, eller det -sol har gett, för den som
// provar.
func (g *Game) scaledSun() int {
	if g.cfg.SunMax == 0 {
		if f := g.data.Regler.Sol; f > 0 {
			return max(4, int(math.Round(float64(autoSun(g.size))*f)))
		}
		return autoSun(g.size)
	}
	return max(4, g.cfg.SunMax)
}

// autoSun är solens rundor med automatisk sol: 40 i ett torn på 9 rum, och
// lika många fler i ett större torn som vägen till kammaren är längre
// (50 på 11, 60 på 13).
func autoSun(size int) int {
	return autoSunBase * (size - 1) / (defaultSize - 1)
}

// turnTime är längsta tid att välja drag per runda med de människor som är
// med nu. 0 i inställningen är automatiskt (autoTurn).
func (g *Game) turnTime() time.Duration {
	if g.cfg.TurnTime > 0 {
		return g.cfg.TurnTime
	}
	return autoTurn(g.humansPresent())
}

// autoTurn är turtiden med automatisk turtid: 30 sekunder för upp till fyra
// människor, 35 för fem eller sex och 40 för sju eller åtta. Datorspelare
// behöver ingen tid. Tillägget är litet, eftersom rundan avgörs så fort alla
// har valt och ett högre tak bara låter alla vänta längre på den som dröjer.
func autoTurn(humans int) time.Duration {
	return time.Duration(30+5*(max(0, humans-3)/2)) * time.Second
}

// portIndex numrerar vandrarna i platsordning, så att var och en får en
// egen port även när platserna inte följer på varandra.
func (g *Game) assignPorts() {
	i := 0
	for _, p := range g.players {
		if p != nil {
			p.Corner = i
			i++
		}
	}
}

type Room struct {
	Revealed bool
	Doors    [4]bool
	Exit     Dir
	HasExit  bool
	Kind     string // "rum", "ingang" eller "kammare"
	TypeID   string
	Event    string       // fälla som väntar på den som först går in
	Mark     string       // tecken som visar att en fälla har slagit till
	card     string       // det nedvända kortet ur rummens lek (leken.go)
	Walked   bool         // någon har gått in i rummet; en port är annars bara känd för den som började där
	trail    trail        // den som senast gick ut ur rummet, för spåren
	items    []string     // föremål som någon har lämnat här
	held     []*Item      // de av dem som någon har burit, med det de har varit med om (leaveItem)
	snare    snare        // en fälla som en vandrare har gillrat här (gillret.go)
	gold     []leftGold   // guld som döda vandrare bar, åt den som kommer efter
	fell     []string     // vandrarna som har dött här, för rumsblocket
	goldBy   int          // vandraren som senast tog upp guld här, 0 om ingen
	loose    int          // löst guld i rummet, som ormen eller tornet har lämnat
	blocked  int          // rundor kvar som rummet är rasat och inte går att gå in i
	looseKey string       // texten när någon tar det löst liggande guldet
	Shut     bool         // porten har slutit sig (tornet förändras, nivå 4)
	chest    int          // guldet i kistan med två lås, 0 om ingen kista står här
	chestBy  map[int]bool // de som har bänt upp sitt lås i kistan (docs/kistan.md)
	spring   int          // liven i källan som har porlat fram här, 0 om ingen (lattare.go)
	niche    int          // vandraren som kan vila i den torra nischen här, 0 om ingen (leken.go)
	bowl     int          // guldet i offerskålen här, 0 om ingen (leken.go)
	hide     bool         // gömstället, en lös sten i golvet (leken.go)
	hideBy   int          // vandraren som har gömt guld här, 0 om ingen
	hideGold int          // guldet under stenen
}

// trail är spåren efter den som senast lämnade ett rum.
type trail struct {
	by    int // vandrarens id, 0 om ingen har gått här
	round int
	dir   Dir
}

type Player struct {
	ID          int
	Name        string
	Slot        int
	mark        string  // märket vandraren skapades med (ownMark)
	Corner      int     // porten vandraren börjar vid; lottas när vandrarna inte ser varandra
	classID     string  // vald klass, tom om ingen
	classRandom bool    // tornet valde klassen åt vandraren, för inträdeskortet
	wish        string  // klassen vandraren önskar i lobbyn (onskan.go)
	wishLost    string  // den som fick klassen vandraren önskade, för inträdeskortet
	items       []*Item // föremål i väskan

	lastDone  time.Time // senast människan gjorde något eller kom in (rosterna.go)
	safeDraw  bool      // nästa näve väcker inte ormen (klockslaget i tornhandelser.go)
	trapSight bool      // nästa fälla syns i tid (Fällorna visar sig, lattare.go)
	X, Y      int
	client    *Client
	Ready     bool
	aiVote    int    // vandrare i allt, med AI-spelarna, som människan röstade på; 0 är ingen röst (klivin.go)
	seedVote  uint64 // fröet människan röstade på i lobbyn, 0 för ingen röst (frovalet.go)
	Action    string
	Treasure  int
	Status    string
	Seen      map[string]bool // fällor och varelser spelaren har mött
	seenOrder []string        // samma sak i den ordning hen mötte dem (see)
	clueLevel int             // ledtrådarnas egen nivå, av det vandraren har varit med om (clueLevelOf)
	told      told            // vad vandraren senast fick veta om sitt rum (here.go)
	roundRoom *roomMsg        // rumsblocket den här rundan, för Din vandring
	heard     []string        // det vandraren har hört under rundan (sounds.go)
	trapNow   string          // fällan som slog till mot vandraren under rundan; loggen har redan sagt det (here.go)
	known     [][]bool        // rum vandraren själv har varit i, det enda den ser på kartan
	mapOnly   [][]bool        // rum hen bara har fått på kartan av kartbiten och inte stått i (mapPiece)
	described [][]bool        // rummen hen har fått beskrivna (firstLook i here.go)
	oldRoom   *roomView       // kammarens nya rum som vandraren minns det (rememberRoom)
	dowsed    map[int]bool    // rum slagrutan redan har dragit mot (dowse i items.go), y*size+x
	bot       *botBrain       // satt för datorstyrda vandrare

	awayRound int  // rundan då människan lämnade mitt i vandringen, 0 om den är här
	takenOver bool // en AI-spelare styr vandraren medan människan är borta
	exitAsked int  // rundan då porten frågade om vandraren ville ut tomhänt, 0 om den inte har frågat
	aiPlayed  bool // AI:n har styrt vandraren någon gång under vandringen

	// Tornet drar tillbaka (vandrarhandelser.go): banked är guldet som är
	// säkert ute för den som drogs tillbaka in, och pulled att det har hänt.
	// pullOffer är sista rundan vandraren kan dra tillbaka pullTarget.
	banked     int
	pulled     bool
	pullOffer  int
	pullTarget int
	still      int // rundor i rad som en ansluten människa inte har valt något drag

	target int // vandraren som ett stridsval den här rundan riktas mot
	// attackedBy är vandraren som senast gick mot den här i strid, och
	// attackedRound rundan det hände, så att tornet kan välja motståndare.
	attackedBy, attackedRound int
	met                       string // vilka andra vandrare som stod i rummet förra gången, så att det bara sägs en gång

	// did är det vandraren gjorde under rundan (anfall, parera, undan, ta,
	// sok, drick) och hit att hen blev skadad, för figuren på kartan.
	did string
	hit bool
	// robbedBy är varelsen (ID) som senast tog guld av vandraren (tjuvorm.go).
	robbedBy int
	// thrown: ormen vaknade och kastade ut vandraren den här rundan. Draget
	// gällde kammaren och görs inte i rummet hen hamnade i.
	thrown bool

	HP      int
	Potions int
	Stuck   int // rundor kvar fast (fallgaller, ormgrop, skinn)
	Cellar  int // rundor kvar i källarvalven
	Poison  int // rundor kvar med gift i kroppen
	Dark    int // rundor kvar utan ljus
	Whet    int // rundor kvar slipad (brynstenen i rummens lek)
	Skin    int // rundor kvar då värmen känns längre ut (det ömsade skinnet)

	stats    chronStats     // det krönikan räknar
	journal  []journeyRound // rundans kort, runda för runda, för krönikan på egen skärm
	death    string         // hur vandraren dog, för krönikan på egen skärm
	epilog   []chronLine    // epilogens rader för just den här vandraren
	hurtKind string         // vad som skadade vandraren senast, för krönikan
	hurtWhat string         // namnet på fällan, varelsen eller vandraren
	// Det som skadade vandraren och varelsen hen fällde under rundan, för
	// Din vandring (summary.go). Töms före varje runda.
	roundHurtKind, roundHurtWhat, roundKill string
	roundCards                              []gameCard   // spelkorten för rundan (spelkort.go)
	stepsBack                               bool         // tog tillbaka stegen från AI:n med draget (takeover.go)
	preface                                 string       // text först på nästa kort (prefaceCard i spelkort.go)
	lastCard                                *gameCard    // vandringens sista kort: ute, död eller kvar när solen gick ner
	goldTakenBy                             []int        // vandrarna som tog upp guldet den döda vandraren bar
	deaths                                  []heardDeath // dödsskrik vandraren har hört (guld.go)
	goldLog                                 []goldEntry  // varje ändring av guldet, för guldboken (guldbok.go)
}

// present är sant för en spelare som deltar just nu: en människa med öppen
// webbläsare, eller en datorspelare.
func (p *Player) present() bool { return p.client != nil || p.bot != nil }

// human är sant för en människas vandrare, också när människan är borta
// och när tornet styr åt hen (takenOver): hen har en egen Din vandring.
func (p *Player) human() bool { return p.bot == nil || p.takenOver }

type Client struct {
	conn   msgConn
	send   chan []byte
	player *Player
	closed bool
	lang   string // språket vandraren ser tornet på (tvasprak.go)
	page   string // sidans eget märke, så att den känns igen när den ansluter igen (oldSelf)
	mark   string // webbläsarens hemliga märke: bara den får vandraren tillbaka (ownMark)
	gone   bool   // förbindelsen är slut eller stängd av tornet (admit)
}

// En förbindelse utan vandrare är en sida som just har öppnat tornet och
// ännu inte har gått in, eller en som fick nej. Sidan går in genast och
// stänger själv efter ett nej, så ingen står så länge. Den som bara öppnar
// förbindelser kunde annars fylla tornväktarens gräns för tornet
// (ConnsPerTower) och stänga ute alla, också den som behöver ansluta igen
// mitt i vandringen. Tornet stänger därför den som inte har någon vandrare
// efter joinWait, och håller högst maxWaiting sådana: kommer en till får
// den äldsta ge plats.
const (
	joinWait   = 15 * time.Second
	maxWaiting = 8
)

// admit tar emot en ny förbindelse bland dem som väntar på att gå in.
func (g *Game) admit(c *Client) {
	keep := g.waiting[:0]
	for _, o := range g.waiting {
		if o.player == nil && !o.gone {
			keep = append(keep, o)
		}
	}
	g.waiting = append(keep, c)
	for len(g.waiting) > maxWaiting {
		g.shut(g.waiting[0])
		g.waiting = g.waiting[1:]
	}
	wait := joinWait
	if g.joinWait > 0 {
		wait = g.joinWait // proven väntar kortare
	}
	time.AfterFunc(wait, func() {
		g.mu.Lock()
		defer g.mu.Unlock()
		if c.player == nil {
			g.shut(c)
		}
	})
}

// shut stänger en förbindelse utan vandrare; serve märker det och slutar.
func (g *Game) shut(c *Client) {
	if !c.gone && c.conn != nil {
		c.gone = true
		c.conn.Close()
	}
}

type Game struct {
	waiting  []*Client     // förbindelser som ännu inte har någon vandrare, äldst först (admit)
	joinWait time.Duration // i proven: en kortare väntan än joinWait
	slain    map[int]int   // varelser som har fällts den här vandringen, och av vem (here.go)
	hearing  bool          // rundan avgörs, och ljuden samlas till rumsblocken (sounds.go)
	atGate   bool          // det första rumsblocket: ljuden från portarna står i blocket (tellRoom)
	// resolving: rundan avgörs, och korten samlas till rundans
	// sammanfattning. Utanför den kommer ett kort genast (lineCard).
	resolving bool
	mu        sync.Mutex
	base      *Data // datafilerna som de är
	data      *Data // datafilerna med svårighetens förval
	cfg       Config
	size      int           // tornets bredd och höjd i rum
	sunMax    int           // solens rundor i det här tornet
	turn      time.Duration // turtiden under den här vandringen
	rooms     [][]Room
	players   [maxPlayers]*Player
	nextID    int
	level     int

	phase     string
	leaveWait time.Duration // hur länge lobbyn väntar på den som har gått innan vandringen kan starta
	sun       int
	round     int
	deadline  time.Time
	timer     *time.Timer
	vote      *time.Timer // nedräkningen när en majoritet är redo (rosterna.go)
	voteAt    time.Time

	deck      []string // ormkorten som är kvar
	deckSleep int      // antal sovkort när leken byggdes
	wakes     int      // hur många gånger ormen har vaknat

	monsters      []*Monster
	fallen        []*Monster // varelserna som föll den här rundan, för kartan
	nextMonsterID int
	rng           *rand.Rand // tornets slump; samma frö ger samma torn
	classRng      *rand.Rand // klassernas egen slump, så att önskningarna inte ändrar tornet
	// botRng är AI-spelarnas slump när de väljer drag, ur samma frö. Den är
	// skild från tornets, eftersom AI:n väljer när dess tidtagare går och
	// ordningen mellan AI-spelarna beror på klockan. Så beror tornets slump
	// bara på dragen, och en vandring går att spela upp igen (spelaom.go).
	botRng   *rand.Rand
	roomDeck []string // rummens lek, det översta kortet först (leken.go)
	moves    *moveLog // vandringens drag, för att spela upp den igen (spelaom.go)
	// snareLine är raden fällans kort får när ett gillra slår till (gillret.go).
	snareLine   string
	seed        uint64 // fröet för den pågående vandringen
	nextSeed    uint64 // fröet nästa vandring får (seed.go)
	ownSeed     bool   // fröet för den pågående vandringen kom från -fro
	nextOwnSeed bool   // fröet för nästa vandring kommer från -fro eller rösterna
	votedNext   bool   // nästa frö kommer från rösterna i lobbyn (frovalet.go)
	randomNext  uint64 // det slumpade frö nästa vandring hade fått utan rösterna

	usedClues map[string]bool // ledtrådar som redan har delats ut

	lastActive time.Time          // senast en människa var ansluten eller en sida syntes på tornets dator
	lastReal   time.Time          // senast någon gjorde något eller en sida syntes
	lastDone   time.Time          // senast en människa gjorde ett drag, var redo, valde klass eller viskade (activity.go)
	phaseSince time.Time          // när fasen började (setPhase)
	stillTimer *time.Timer        // räknar rösterna igen när någon blir stilla (rosterna.go)
	leaveTimer *time.Timer        // väntan på den som har gått, bara den senaste (startAfterLeave)
	closeAt    time.Time          // när tornet stänger om ingen kommer, satt under sista minuten
	snap       map[*Player]before // rundans ögonblicksbild medan den avgörs (snapshot)

	paused    bool          // rundan står still: ingen människa är ansluten
	pauseLeft time.Duration // tid som var kvar när rundan pausades

	chron       []chronEvent  // krönikan över vandringen
	epilog      []chronLine   // epilogen som alla fick, för krönikan på egen skärm
	storyPeople []storyPerson // raden om var och en i placeringen

	keepOutcomes bool       // tornet körs i molnet och berättar om vandringarna (utfall.go)
	outcomes     []outcome  // vandringar som tornväktaren inte har hämtat än
	replayID     string     // id för den senaste vandringens repris i molnet (utfall.go)
	books        []goldBook // allas guldbok, när vandringen är slut (guldbok.go)

	graceUsed bool // porten har redan väntat på den som bär timglaset
	sunSank   int  // så mycket solen sjönk den här rundan, för händelsen Klockan stannar (runTowerEvent)
	sunFaster bool // solen sjunker fortare, eftersom många är ute eller döda (sunStep)
	// chamberX och chamberY är kammarens rum; chamberMoved att ormen har
	// flyttat den, så att rummet har de dörrar det redan hade.
	chamberX, chamberY int
	chamberMoved       bool
	// lightRounds är rundorna kvar då ljuset genom gluggarna håller mörkret
	// borta, och eventCount hur många gånger varje händelse har hänt under
	// vandringen (tornhandelser.go).
	lightRounds int
	// trapsSleep är den sista rundan då fällorna sover, och warmRoad
	// rundan då den varma vägen slutar (lattare.go).
	trapsSleep, warmRoad int
	eventCount           map[string]int
	// Händelserna mellan vandrarna (vandrarhandelser.go): vem som bär ormens
	// blick och hur länge, och vem det står ett pris på och hur länge.
	gazeOn, gazeRounds     int
	gazeFrom               int  // den som senast gav blicken vidare, 0 om ingen
	gazeFresh              bool // blicken gavs i ett drag den här rundan (pullBack)
	bountyOn, bountyRounds int
	// Reprisen (replay.go): vilka som är med, var de stod runda för runda
	// och reprisen som alla får i slutet.
	replayWho    []*Player
	replayFrames [][]replayStep
	replayDone   *replayView
	replayRooms  []replayChamber // var kammaren har legat, och från vilken runda (replay.go)
	replayWakes  []int           // rundorna då ormen vaknade (replay.go)

	portClock int // rundor sedan nivå 4 eller sedan en port stängdes
	portNext  int // porten som ska stängas, eller -1
}

func NewGame(d *Data, cfg Config) *Game {
	cfg.Difficulty = d.difficultyID(cfg.Difficulty)
	g := &Game{base: d, data: d.withDifficulty(cfg.Difficulty), cfg: cfg, level: 1, phase: phaseLobby, phaseSince: time.Now(), sun: cfg.SunMax, usedClues: map[string]bool{}, lastActive: time.Now(), lastReal: time.Now(), lastDone: time.Now(), leaveWait: leaveWait}
	g.size = g.towerSize()
	g.rooms = newGrid[Room](g.size)
	g.sunMax = g.scaledSun()
	g.sun = g.sunMax
	g.nextSeed = cfg.Seed
	g.nextOwnSeed = cfg.Seed != 0 // -fro
	if g.nextSeed == 0 {
		g.nextSeed = randomSeed()
	}
	g.reseed(g.nextSeed) // också portarna i lobbyn följer fröet
	g.placeChamber()
	return g
}

func (g *Game) inBounds(x, y int) bool { return x >= 0 && y >= 0 && x < g.size && y < g.size }

func (g *Game) cornerIndex(x, y int) int {
	for i, c := range g.corners() {
		if c.x == x && c.y == y {
			return i
		}
	}
	return -1
}

// fixedDoors ger dörrarna för rum vars form är bestämd från början.
func (g *Game) fixedDoors(x, y int) ([4]bool, bool) {
	var d [4]bool
	if g.isChamber(x, y) && !g.chamberMoved {
		return [4]bool{true, true, true, true}, true
	}
	if ci := g.cornerIndex(x, y); ci >= 0 {
		for _, dir := range g.corners()[ci].inward {
			d[dir] = true
		}
		return d, true
	}
	return d, false
}

// reveal skapar rummet om det är okänt. Dörrarna stämmer alltid med
// grannar som redan finns, så att väggarna hänger ihop.
func (g *Game) reveal(x, y int) *Room {
	return g.build(x, y, true)
}

// build skapar rummet om det är okänt. Med spawn kan en varelse dyka upp i
// det; ett rum som en varelse vandrar in i får ingen egen.
func (g *Game) build(x, y int, spawn bool) *Room {
	r := &g.rooms[y][x]
	if r.Revealed {
		return r
	}
	r.Revealed = true
	if fd, ok := g.fixedDoors(x, y); ok {
		r.Doors = fd
		if ci := g.cornerIndex(x, y); ci >= 0 {
			r.Kind, r.TypeID = "ingang", "ingang"
			r.HasExit, r.Exit = true, g.corners()[ci].exit
		} else {
			r.Kind, r.TypeID = "kammare", "skattkammare"
		}
		g.keepWayOut(x, y)
		return r
	}
	r.Kind = "rum"
	r.TypeID = g.roomTypeFor(x, y)
	var undecided []Dir
	open := 0
	for d := North; d <= West; d++ {
		nx, ny := x+dirDX[d], y+dirDY[d]
		if !g.inBounds(nx, ny) {
			continue
		}
		n := &g.rooms[ny][nx]
		if n.Revealed {
			r.Doors[d] = n.Doors[d.Opp()]
		} else if fd, ok := g.fixedDoors(nx, ny); ok {
			r.Doors[d] = fd[d.Opp()]
		} else {
			undecided = append(undecided, d)
			r.Doors[d] = g.rng.Float64() < doorChance
		}
		if r.Doors[d] {
			open++
		}
	}
	// Minst två öppningar om det går, så att gångarna sällan blir återvändsgränder.
	for open < 2 && len(undecided) > 0 {
		i := g.rng.IntN(len(undecided))
		if d := undecided[i]; !r.Doors[d] {
			r.Doors[d] = true
			open++
		}
		undecided = append(undecided[:i], undecided[i+1:]...)
	}
	g.keepWayOut(x, y)
	// Rummets kort ur rummens lek (leken.go).
	g.dealRoomCard(r, x, y, spawn)
	return r
}

// keepWayOut ser till att ingen blir instängd. Rummen byggs först när
// någon ser in i dem, och ibland pekar alla öppningar i ett nytt rum bakåt
// in i rum som redan finns, så att den del av tornet det hör till blir
// stängd. Har den delen då ingen öppning mot ett okänt rum, och når den inte
// kammaren, får det nya rummet en dörr till mot ett okänt grannrum, eller,
// om det inte har något, ett annat rum i samma del. Finns inget okänt
// grannrum alls, för att andra vandrare redan har sett allt runt omkring,
// öppnas en vägg mot ett rum som redan finns i en annan del, och den
// sammanslagna delen prövas igen.
func (g *Game) keepWayOut(x, y int) {
	for g.openWayOut(x, y) {
	}
}

// keepAllWaysOut prövar varje del av tornet, som när kammaren har flyttat
// och delar som bara nådde den gamla kammaren kan ha blivit stängda.
func (g *Game) keepAllWaysOut() {
	for y := range g.size {
		for x := range g.size {
			if g.rooms[y][x].Revealed {
				g.keepWayOut(x, y)
			}
		}
	}
}

// openWayOut gör ett försök åt keepWayOut. Den säger sant när den har
// öppnat en vägg mot en annan del som redan finns, så att den nya,
// större delen behöver prövas igen.
func (g *Game) openWayOut(x, y int) bool {
	type pos struct{ x, y int }
	seen := map[pos]bool{{x, y}: true}
	part := []pos{{x, y}}
	for i := 0; i < len(part); i++ {
		c := part[i]
		r := &g.rooms[c.y][c.x]
		if r.Kind == "kammare" {
			return false
		}
		for d := North; d <= West; d++ {
			nx, ny := c.x+dirDX[d], c.y+dirDY[d]
			if !r.Doors[d] || !g.inBounds(nx, ny) {
				continue
			}
			if !g.rooms[ny][nx].Revealed {
				return false // en öppning mot ett okänt rum: det finns en väg vidare
			}
			if n := (pos{nx, ny}); !seen[n] {
				seen[n] = true
				part = append(part, n)
			}
		}
	}
	// Delen är stängd. Öppna en vägg mot ett okänt grannrum, helst i det
	// nya rummet.
	for _, c := range part {
		r := &g.rooms[c.y][c.x]
		if r.Kind != "rum" {
			continue
		}
		var cand []Dir
		for d := North; d <= West; d++ {
			nx, ny := c.x+dirDX[d], c.y+dirDY[d]
			if r.Doors[d] || !g.inBounds(nx, ny) || g.rooms[ny][nx].Revealed {
				continue
			}
			if _, fixed := g.fixedDoors(nx, ny); fixed {
				continue
			}
			cand = append(cand, d)
		}
		if len(cand) > 0 {
			r.Doors[cand[g.rng.IntN(len(cand))]] = true
			return false
		}
	}
	// Allt runt delen finns redan. Öppna en vägg mot ett rum i en annan
	// del, helst ett som inte är rasat och helst från det nya rummet.
	for _, blockedOK := range []bool{false, true} {
		for _, c := range part {
			r := &g.rooms[c.y][c.x]
			if r.Kind != "rum" {
				continue
			}
			var cand []Dir
			for d := North; d <= West; d++ {
				nx, ny := c.x+dirDX[d], c.y+dirDY[d]
				if r.Doors[d] || !g.inBounds(nx, ny) || seen[pos{nx, ny}] {
					continue
				}
				n := &g.rooms[ny][nx]
				if n.Kind != "rum" && n.Kind != "kammare" || (n.blocked > 0 && !blockedOK) {
					continue // portarnas dörrar är fasta
				}
				cand = append(cand, d)
			}
			if len(cand) > 0 {
				d := cand[g.rng.IntN(len(cand))]
				r.Doors[d] = true
				g.rooms[c.y+dirDY[d]][c.x+dirDX[d]].Doors[d.Opp()] = true
				return true
			}
		}
	}
	return false
}

// roomTypeFor väljer rumstyp åt ett nytt rum: en av de typer som har
// använts minst hittills i tornet, och aldrig samma som ett grannrum, så att
// vandrarna kan säga till varandra vilket rum de står i.
func (g *Game) roomTypeFor(x, y int) string {
	types := g.data.Rumstyper
	used := map[string]int{}
	for yy := range g.size {
		for xx := range g.size {
			if r := &g.rooms[yy][xx]; r.Revealed && r.Kind == "rum" {
				used[r.TypeID]++
			}
		}
	}
	near := map[string]bool{}
	for d := North; d <= West; d++ {
		if nx, ny := x+dirDX[d], y+dirDY[d]; g.inBounds(nx, ny) && g.rooms[ny][nx].Revealed {
			near[g.rooms[ny][nx].TypeID] = true
		}
	}
	var pick []string
	least := -1
	for _, t := range types {
		if near[t.ID] {
			continue
		}
		switch n := used[t.ID]; {
		case least < 0 || n < least:
			least, pick = n, []string{t.ID}
		case n == least:
			pick = append(pick, t.ID)
		}
	}
	if len(pick) == 0 { // färre typer än grannar
		return types[g.rng.IntN(len(types))].ID
	}
	return pick[g.rng.IntN(len(pick))]
}

// nextToPort: rummet ligger bredvid en port.
func (g *Game) nextToPort(x, y int) bool {
	for _, c := range g.corners() {
		if abs(c.x-x)+abs(c.y-y) == 1 {
			return true
		}
	}
	return false
}

// roomShort är rummet som spelarna får det, beskrivet och utan namn: "en
// smal gång under låga valv". Rummen har namn bara på värdsidan.
func (g *Game) roomShort(r *Room) string {
	return g.data.roomType(r.TypeID).Kort
}

// describe ger spelaren en beskrivning av rummet för tornets nuvarande nivå.
func (g *Game) describe(p *Player, r *Room, x, y int) string {
	text := g.data.roomType(r.TypeID).Describe(g.level, p.Slot+x+y)
	// {horn} är riktningen mot ormen: golvet som sluttar dit.
	if cx, cy := g.chamber(); strings.Contains(text, "{horn}") && (cx != x || cy != y) {
		text = fill(text, "horn", g.hornToward(x, y, cx, cy))
	}
	return text
}

// Meddelanden till klienten.

type playerView struct {
	ID         int        `json:"id"`
	Name       string     `json:"name"`
	Slot       int        `json:"slot"`
	X          int        `json:"x"`
	Y          int        `json:"y"`
	Online     bool       `json:"online"`
	Status     string     `json:"status"`
	Ready      bool       `json:"ready"`
	AIRost     *int       `json:"aiRost,omitempty"`  // hur många AI-spelare människan röstar på i lobbyn (klivin.go)
	FroRost    uint64     `json:"froRost,omitempty"` // fröet människan röstar på i lobbyn (frovalet.go)
	Onskan     string     `json:"onskan,omitempty"`  // klassen människan önskar i lobbyn (onskan.go)
	Chosen     bool       `json:"chosen"`
	Treasure   int        `json:"treasure"` // -1 om spelaren inte får veta
	Bot        bool       `json:"bot"`
	Hidden     bool       `json:"hidden"`                // positionen är okänd för den som tittar
	AI         bool       `json:"ai"`                    // en AI-spelare styr medan människan är borta eller står still
	Class      string     `json:"klass,omitempty"`       // klassen med liten bokstav
	ClassID    string     `json:"klassId,omitempty"`     // klassens id, för figuren på kartan snett ovanifrån
	ClassModel *ModelLook `json:"klassModell,omitempty"` // färg och storlek på figuren
	Did        string     `json:"gjorde,omitempty"`      // det vandraren gjorde under rundan, för figuren
	Hit        bool       `json:"traffad,omitempty"`     // vandraren blev skadad under rundan
	// Marks är tillstånden som syns på figuren: gift, mörker, ormens blick
	// och det klingande guldet (figureMarks). Bara för den som syns.
	Marks []string `json:"tillstand,omitempty"`
}

type roomView struct {
	X     int      `json:"x"`
	Y     int      `json:"y"`
	D     [4]bool  `json:"d"`
	K     string   `json:"k"`
	Exit  int      `json:"exit"`
	Mark  string   `json:"mark,omitempty"`
	MarkI string   `json:"marki,omitempty"`  // fällans id, för modellen på kartan snett ovanifrån
	S     bool     `json:"s,omitempty"`      // genomsökt
	In    []string `json:"in,omitempty"`     // inredningen på kartan snett ovanifrån
	Shut  bool     `json:"stangd,omitempty"` // porten har slutit sig
	Kista bool     `json:"kista,omitempty"`  // kistan med två lås står här
	Skal  bool     `json:"skal,omitempty"`   // offerskålen med guld står här (leken.go)
	Gom   string   `json:"gom,omitempty"`    // gömstället: "tom" att gömma i, "ditt" med ens eget guld
	Rasat bool     `json:"rasat,omitempty"`  // rummet har rasat och går inte att gå in i
}

type resultView struct {
	Name     string `json:"name"`
	Slot     int    `json:"slot"`
	Treasure int    `json:"treasure"`
	Status   string `json:"status"`
	Winner   bool   `json:"winner"`
	AI       bool   `json:"ai"`               // AI:n spelade en del av vandringen
	Place    int    `json:"plats"`            // placeringen, 1 först; lika placering delas
	Saved    bool   `json:"sakert,omitempty"` // drogs tillbaka in och kom inte ut igen, men har guld säkert ute
}

type stateMsg struct {
	T           string     `json:"t"`
	Sprak       string     `json:"sprak"` // texternas språk; byts det hämtar sidan nya texter
	You         int        `json:"you"`
	Size        int        `json:"size"`
	Level       int        `json:"level"`
	Reveal      bool       `json:"reveal"` // alltid sant; kartan i klient/ läser det
	Phase       string     `json:"phase"`
	Sun         int        `json:"sun"`
	SunMax      int        `json:"sunMax"`
	Granser     []float64  `json:"granser"` // avslöjandets gränser, som skåror på solmätaren
	Round       int        `json:"round"`
	DeadlineMs  int64      `json:"deadlineMs"`
	MinPlayers  int        `json:"minPlayers"`
	Lobby       *lobbyView `json:"lobby,omitempty"` // tornets namn och storlek i lobbyn (docs/lobbyn.md)
	Action      string     `json:"action"`
	HP          int        `json:"hp"`
	MaxHP       int        `json:"maxHp"`
	Potions     int        `json:"potions"`
	Kraft       int        `json:"kraft"`           // Kraft i strid, med föremålen
	Forsvar     int        `json:"forsvar"`         // Försvar i strid, med föremålen
	KraftPlus   int        `json:"kraftPlus"`       // det föremålen lägger till Kraft
	ForsvarPlus int        `json:"forsvarPlus"`     // det föremålen lägger till Försvar
	Strid       *fightView `json:"strid,omitempty"` // hur striden i rummet ser ut
	Stuck       int        `json:"stuck"`
	Cellar      int        `json:"cellar"`
	Poison      int        `json:"poison"`
	Dark        int        `json:"dark"`
	DarkDoors   bool       `json:"morkerDorrar,omitempty"` // kartritaren ser dörrarna i sitt rum också i mörkret
	Sleep       int        `json:"sleep"`                  // -1 utanför kammaren
	// Lek är antalet kort kvar i rummens lek under vandringen, annars -1
	// (leken.go).
	Lek      int           `json:"lek"`
	Monsters []monsterView `json:"monsters"`
	Fallen   []monsterView `json:"fallna,omitempty"` // varelserna som föll under rundan, för kartan
	PvP      string        `json:"pvp"`              // om det går att strida mot andra vandrare här
	// Motstandare är vandraren tornet väljer om du slåss här (pickFoe).
	Motstandare string        `json:"motstandare,omitempty"`
	Paused      bool          `json:"paused,omitempty"`
	SleepText   string        `json:"sleepText,omitempty"`
	WakeCards   *int          `json:"vaknaKort,omitempty"` // vakna-korten kvar i leken, bara för ormtjusaren
	Class       *classView    `json:"klass,omitempty"`
	Items       []itemView    `json:"foremal,omitempty"`
	MaxItems    int           `json:"maxForemal,omitempty"` // så många föremål man kan bära
	Blick       int           `json:"blick,omitempty"`      // rundor kvar med ormens blick (vandrarhandelser.go)
	Skottpeng   int           `json:"skottpeng,omitempty"`  // rundor kvar med ett pris på en själv
	Slipad      int           `json:"slipad,omitempty"`     // rundor kvar slipad (brynstenen, leken.go)
	Skinnet     int           `json:"skinnet,omitempty"`    // rundor kvar med det ömsade skinnets värme
	Dra         string        `json:"dra,omitempty"`        // guldet hos den man kan dra tillbaka in i tornet, utan namn
	Offer       []*classView  `json:"erbjudande,omitempty"`
	Players     []playerView  `json:"players"`
	Rooms       []roomView    `json:"rooms"`
	Results     []resultView  `json:"results,omitempty"`
	Fro         uint64        `json:"fro,omitempty"`       // i slutet: vandringens frö (frovalet.go)
	Journey     *journeyView  `json:"vandring,omitempty"`  // den egna vandringen, för den som har dött och för alla i slutet
	Epilogue    []chronLine   `json:"epilog,omitempty"`    // epilogen, när vandringen är slut
	StoryPeople []storyPerson `json:"vandrarna,omitempty"` // raden om var och en i placeringen
	GoldBooks   []goldBook    `json:"guldbok,omitempty"`   // vandrarnas böcker, när vandringen är slut (guldbok.go)
	Replay      *replayView   `json:"repris,omitempty"`    // allas vägar runda för runda, när vandringen är slut (replay.go)
	ReplayID    string        `json:"repris_id,omitempty"` // id för att dela reprisen, i molnet (vaktare_repris.go)
}

// logMsg är ett fel till sidan, som att tornet är fullt. Loggen togs bort
// 2026-12-13 (docs/utan-loggen.md); namnet står kvar för felen.
type logMsg struct {
	T    string `json:"t"`
	Text string `json:"text"`
}

// svarMsg är svaret på ett drag som inte blev av, som en vägg. Panelen Nu
// visar det tills man väljer ett annat drag eller rundan byts. Nasta: svaret
// kommer när rundan avgörs och gäller nästa runda, tills man väljer ett
// drag (docs/utan-loggen.md).
type svarMsg struct {
	T     string `json:"t"`
	Text  string `json:"text"`
	C     string `json:"c,omitempty"`
	Nasta bool   `json:"nasta,omitempty"`
}

type soundMsg struct {
	T string `json:"t"`
	S string `json:"s"`
}

func (g *Game) send(c *Client, v any) {
	if c == nil || c.closed {
		return
	}
	b, err := json.Marshal(v)
	if err != nil {
		return
	}
	b = renderJSON(b, c.lang) // mottagarens språk (tvasprak.go)
	select {
	case c.send <- b:
	default:
		// Klienten hänger inte med. Stäng så att den kan ansluta på nytt.
		c.conn.Close()
	}
}

// answerTo svarar på ett drag som inte blev av (se logMsg.Svar).
func (g *Game) answerTo(p *Player, text, class string) {
	if p != nil && text != "" {
		g.send(p.client, svarMsg{T: "svar", Text: text, C: class})
	}
}

// noticeMsg är ett besked: något om de andra eller om tornet som inte är
// ett spelkort, som att någon lämnade. Spelarsidan visar det en stund
// överst, och i lobbyn som en rad under Redo (docs/utan-loggen.md). Kvar
// står tills nästa besked; ett tomt besked tar bort det.
type noticeMsg struct {
	T    string `json:"t"`
	Text string `json:"text"`
	C    string `json:"c,omitempty"`
	Kvar bool   `json:"kvar,omitempty"`
}

func (g *Game) noticeTo(p *Player, text, class string) {
	if p != nil {
		g.send(p.client, noticeMsg{T: "besked", Text: text, C: class})
	}
}

// greet säger vandrarens namn och hälsar hen välkommen till tornets fot.
// Raderna kommer när man går in, och igen på det nya språket när man byter
// språk i lobbyn (sidan byter då ut de gamla raderna).
func (g *Game) greet(p *Player) {
	g.noticeTo(p, g.data.Text("namn_givet", "namn", p.Name), "rost")
	g.noticeTo(p, g.data.Text("valkommen", "namn", p.Name, "horn", g.data.Horn[p.Slot]), "syn")
}

// setLang byter vandrarens språk: det nya gäller från det som skickas nu.
// I lobbyn kommer hälsningen igen på det nya språket. Anropas med låset
// taget.
func (g *Game) setLang(c *Client, lang string) {
	c.lang = langOrDefault(lang)
	if c.player == nil {
		return
	}
	g.send(c, g.stateFor(c.player))
	if g.phase == phaseLobby {
		g.greet(c.player)
	}
}

func (g *Game) noticeOthers(except *Player, text, class string) {
	for _, p := range g.players {
		if p != nil && p != except {
			g.noticeTo(p, text, class)
		}
	}
}

// noticeStay är ett besked till alla som står kvar, som att tornet snart
// stängs. Tom text tar bort det.
func (g *Game) noticeStay(text, class string) {
	for _, p := range g.players {
		if p != nil {
			g.send(p.client, noticeMsg{T: "besked", Text: text, C: class, Kvar: true})
		}
	}
}

// answerNext svarar på draget när rundan avgörs, i panelen Nu under nästa
// runda (docs/utan-loggen.md).
func (g *Game) answerNext(p *Player, text, class string) {
	if p != nil && text != "" {
		g.send(p.client, svarMsg{T: "svar", Text: text, C: class, Nasta: true})
	}
}

func (g *Game) soundTo(p *Player, s string) {
	if p != nil {
		g.send(p.client, soundMsg{T: "sound", S: s})
	}
}

func (g *Game) soundAll(s string) {
	for _, p := range g.players {
		g.soundTo(p, s)
	}
}

// soundHere spelar ljudet s för dem som står i rummet (x, y), utom skip.
// Det som händer i ett annat rum hörs inte (docs/bara-det-egna.md).
func (g *Game) soundHere(x, y int, s string, skip ...*Player) {
	for _, o := range g.players {
		if o == nil || o.Status != statusIn || o.Cellar > 0 || o.X != x || o.Y != y || slices.Contains(skip, o) {
			continue
		}
		g.soundTo(o, s)
	}
}

// sees är sant om me får veta var o är. Andra vandrare syns bara i samma rum
// (och nära lyktbäraren), och när vandringen är slut syns alla igen.
func (g *Game) sees(me, o *Player) bool {
	if g.phase == phaseEnd || g.nearLantern(me, o) {
		return true
	}
	return me.Status == statusIn && o.Status == statusIn && me.Cellar == 0 &&
		o.X == me.X && o.Y == me.Y
}

// stateFor bygger det en viss spelare får se. Andras skatt och val av drag
// hålls hemliga tills spelet är slut.
func (g *Game) stateFor(me *Player) stateMsg {
	g.noteRoom(me)
	st := stateMsg{
		T: "state", Sprak: g.base.Lang, You: me.ID, Size: g.size, Level: g.level, Reveal: true,
		Phase: g.phase, Sun: g.sun, SunMax: g.sunMax, Granser: g.data.Avslojande.Granser, Round: g.round,
		MinPlayers: g.cfg.MinPlayers, Action: me.Action,
		HP: me.HP, MaxHP: g.maxHP(me), Potions: me.Potions, MaxItems: g.data.maxItems(),
		Stuck: me.Stuck, Cellar: me.Cellar, Poison: me.Poison, Dark: me.Dark,
	}
	// I mörker ser man bara sig själv och rummet man står i, utan dess
	// dörrar och port.
	blind := g.phase == phasePlay && me.Status == statusIn && me.Dark > 0
	st.DarkDoors = blind && g.seesDoorsInDark(me)
	// Den döda ser ingenting av tornet medan hen väntar på slutet: inga
	// rum, varelser eller andra vandrare (docs/bara-det-egna.md).
	dead := g.phase == phasePlay && me.Status == statusDead
	st.Sleep, st.Lek = -1, -1
	if g.phase == phasePlay && me.Status == statusIn {
		st.Lek = g.deckLeft()
	}
	// Sömnmätaren syns i kammaren.
	if g.phase == phasePlay && me.Status == statusIn && me.Cellar == 0 && g.rooms[me.Y][me.X].Kind == "kammare" {
		st.Sleep = g.sleepLevel()
		st.SleepText = g.data.Ormen.Somn[min(st.Sleep, len(g.data.Ormen.Somn)-1)]
		if g.is(me, "ormtjusare") {
			n := g.wakeCardsLeft()
			st.SleepText += " " + g.data.Text("klass_ormtjusare_kort", "antal", itoa(n))
			st.WakeCards = &n
		}
	}
	st.Class = viewOfClass(g.classOf(me))
	st.Kraft, st.Forsvar = g.kraft(me), g.forsvar(me)
	st.KraftPlus, st.ForsvarPlus = g.itemBonus(me)
	st.KraftPlus += g.whetBonus(me)
	st.Slipad, st.Skinnet = me.Whet, me.Skin
	st.Strid = g.fightOutlook(me)
	st.Items = g.itemViews(me)
	if g.phase == phasePlay && me.Status == statusIn {
		g.curse(me, "rostkrona") // kronan syns redan första rundan
	}
	if g.phase == phasePlay {
		g.eventState(me, &st)
	}
	if at := g.startAt(); !at.IsZero() {
		st.DeadlineMs = max(0, time.Until(at).Milliseconds())
	}
	if g.phase == phaseLobby && g.cfg.Classes && me.bot == nil {
		st.Offer = g.wishCards(me) // klasskorten att önska i lobbyn (onskan.go)
	}
	if g.phase == phasePlay {
		st.DeadlineMs = max(0, time.Until(g.deadline).Milliseconds())
		if g.paused {
			st.DeadlineMs = g.pauseLeft.Milliseconds()
			st.Paused = true
		}
	}
	for _, p := range g.players {
		if p == nil || (dead && p != me) {
			continue
		}
		pv := playerView{
			ID: p.ID, Name: p.Name, Slot: p.Slot, X: p.X, Y: p.Y,
			Online: p.present(), Bot: p.bot != nil, Status: p.Status, Ready: p.Ready,
			AIRost: g.aiVoteOf(p), FroRost: g.seedVoteOf(p), Onskan: g.wishOf(p),
			Chosen: p.Action != "", Treasure: -1, AI: p.takenOver, Class: g.classLabel(p), ClassID: g.classID(p), ClassModel: g.classModel(p),
			Did: p.did, Hit: p.hit, Marks: g.figureMarks(p),
		}
		if p == me || g.phase == phaseEnd {
			pv.Treasure = p.Treasure
		}
		if p.Cellar > 0 || (blind && p != me) || (p != me && !g.sees(me, p)) {
			pv.Hidden = true
			pv.X, pv.Y = -1, -1
			pv.Did, pv.Hit, pv.Marks = "", false, nil
		}
		// Under vandringen vet man inte om den man inte ser lever, har dött
		// eller har gått ut, eller om hen har valt drag
		// (docs/bara-det-egna.md). Läget är tomt.
		if g.phase == phasePlay && p != me && pv.Hidden {
			pv.Status, pv.Chosen, pv.AI = "", false, false
		}
		st.Players = append(st.Players, pv)
	}
	st.Rooms = []roomView{}
	for y := range g.size {
		for x := range g.size {
			if dead || !g.knowsRoom(me, x, y) || (blind && (x != me.X || y != me.Y)) {
				continue
			}
			rv := g.roomViewFor(me, x, y)
			if blind && !st.DarkDoors {
				// I mörkret ser man inte dörrarna eller porten och får pröva
				// sig fram (actPlayer): kartan ritar hela murar och en svag
				// tangent vid varje vägg (ritaTangenter i klient/src/karta.ts).
				rv.D = [4]bool{}
				rv.Exit, rv.Shut = -1, false
			}
			st.Rooms = append(st.Rooms, rv)
		}
	}
	st.Monsters = []monsterView{}
	if !dead {
		st.Monsters = g.monsterViews(me, blind)
		st.Fallen = g.fallenViews(me, blind)
	}
	// I mörkret ser man inte de andra, och får då inte heller veta att
	// någon står där eller vem tornet skulle välja (meetIfNew tiger också).
	if g.phase == phasePlay && !blind {
		st.PvP = g.pvpStatus(me)
		if st.PvP == pvpYes && g.monsterAt(me.X, me.Y) == nil {
			if f := g.pickFoe(me, 0); f != nil {
				st.Motstandare = f.Name
			}
		}
	}
	if g.phase == phaseEnd {
		st.Results = g.results()
		st.Fro = g.seed
	}
	if g.phase == phaseLobby {
		st.Lobby = g.lobbyView()
	}
	if (g.phase == phasePlay && me.Status == statusDead) || (g.phase == phaseEnd && me.Status != statusNew) {
		st.Journey = g.journeyOf(me)
	}
	if g.phase == phaseEnd {
		st.Epilogue = append(slices.Clone(g.epilog), me.epilog...)
		st.StoryPeople = g.storyPeople
		st.GoldBooks = g.books
		st.Replay = g.replayDone
		if g.replayDone != nil {
			st.ReplayID = g.replayID
		}
	}
	return st
}

// roomViewFor är rummet som me ser det på sin karta. Har kammaren flyttat
// till ett rum hen känner ser hen rummet som det var tills hen går dit
// (rememberRoom i serpent.go).
func (g *Game) roomViewFor(me *Player, x, y int) roomView {
	if v := me.oldRoom; v != nil && v.X == x && v.Y == y && g.phase == phasePlay {
		return *v
	}
	r := &g.rooms[y][x]
	rv := roomView{X: x, Y: y, D: r.Doors, K: r.Kind, Exit: -1, Mark: r.Mark}
	// Ett rum som kartbiten bara har ritat: rummet, dörrarna och porten,
	// inte vad som ligger i det och inte att det är kammaren
	// (docs/fler-kort-i-leken.md).
	if me.mapOnly != nil && me.mapOnly[y][x] && g.phase == phasePlay {
		rv.Mark = ""
		if rv.K == "kammare" {
			rv.K = "rum"
		}
		rv.Rasat = r.blocked > 0
		if r.HasExit {
			rv.Exit, rv.Shut = int(r.Exit), r.Shut
		}
		return rv
	}
	if t := g.data.trapByMark(r.Mark); t != nil {
		rv.MarkI = t.ID
	}
	// Den som gillrade ser sitt gillra på kartan.
	if t := g.data.trap(r.snare.trap); t != nil && r.snare.by == me.ID && g.phase == phasePlay {
		rv.Mark, rv.MarkI = t.Tecken, t.ID
	}
	if t := g.data.roomType(r.TypeID); r.Kind == "rum" && t.Modell != nil {
		rv.In = t.Modell.Inredning
	}
	rv.Kista = r.chest > 0 && g.phase == phasePlay
	rv.Skal = r.bowl > 0 && g.phase == phasePlay
	if g.phase == phasePlay {
		rv.Gom = g.hideState(me, r)
	}
	rv.Rasat = r.blocked > 0 && g.phase == phasePlay
	if r.HasExit {
		rv.Exit = int(r.Exit)
		rv.Shut = r.Shut
	}
	return rv
}

func (g *Game) broadcastState() {
	for _, p := range g.players {
		if p != nil && p.client != nil {
			g.send(p.client, g.stateFor(p))
		}
	}
}

// results sorterar spelarna: de som kom ut med skatt först, mest skatt överst,
// sedan de som kom ut tomhänta och sist de döda och förlorade.
func (g *Game) results() []resultView {
	var res []resultView
	for _, p := range g.players {
		if p == nil || p.Status == statusNew {
			continue
		}
		rv := resultView{Name: p.Name, Slot: p.Slot, Treasure: p.Treasure, Status: p.Status, AI: p.aiPlayed}
		if p.Status != statusOut && p.banked > 0 {
			// Dragen tillbaka och inte ute igen: guldet som var säkert räknas.
			rv.Treasure, rv.Saved = p.banked, true
		}
		res = append(res, rv)
	}
	// Placeringen: först de som kom ut, efter skatt (tomhänt ger 0), sedan
	// de som blev kvar inne och sist de döda.
	score := func(r resultView) int {
		if r.Saved {
			return r.Treasure
		}
		switch r.Status {
		case statusOut:
			return r.Treasure
		case statusDead:
			return -2
		}
		return -1
	}
	sort.SliceStable(res, func(i, j int) bool { return score(res[i]) > score(res[j]) })
	// Kom ingen ut får ingen någon plats: alla förlorade lika mycket.
	anyOut := false
	for _, r := range res {
		anyOut = anyOut || r.Status == statusOut || r.Saved
	}
	for i := range res {
		if !anyOut {
			break
		}
		res[i].Place = i + 1
		if i > 0 && score(res[i]) == score(res[i-1]) {
			res[i].Place = res[i-1].Place
		}
	}
	if len(res) > 0 && score(res[0]) > 0 {
		best := score(res[0])
		for i := range res {
			res[i].Winner = score(res[i]) == best
		}
	}
	return res
}

func cleanName(s string) string {
	s = strings.Map(func(r rune) rune {
		if unicode.IsControl(r) || r == '<' || r == '>' {
			return -1
		}
		return r
	}, s)
	s = strings.Join(strings.Fields(s), " ")
	for utf8.RuneCountInString(s) > maxNameLen {
		_, size := utf8.DecodeLastRuneInString(s)
		s = s[:len(s)-size]
	}
	return strings.TrimSpace(s)
}

func (g *Game) placeAtCorner(p *Player) {
	cn := g.corners()[p.Corner]
	p.X, p.Y = cn.x, cn.y
	p.Status = statusIn
	p.Treasure = 0
	p.Action = ""
	p.Ready = p.bot != nil // datorspelare är alltid redo
	p.HP = g.maxHP(p)
	p.Seen, p.seenOrder, p.clueLevel = map[string]bool{}, nil, 0
	p.Potions, p.Stuck, p.Cellar, p.Poison, p.Dark, p.Whet, p.Skin = 0, 0, 0, 0, 0, 0, 0
	p.known, p.described, p.mapOnly = newGrid[bool](g.size), newGrid[bool](g.size), nil
	p.items = nil
	p.safeDraw, p.trapSight = false, false
	p.banked, p.pulled, p.pullOffer, p.pullTarget = 0, false, 0, 0
	p.attackedBy, p.attackedRound = 0, 0 // förra vandringens anfall gäller inte (pickFoe)
	// Tornet är nytt: slagrutans rum, det kartan minns och det figuren gjorde
	// sist hör till förra vandringen, liksom det AI:n har sett och känt.
	p.dowsed, p.oldRoom = nil, nil
	p.did, p.hit, p.thrown = "", false, false
	if p.bot != nil {
		*p.bot = botBrain{pers: p.bot.pers}
	}
	p.forgetRoom()
	g.revealPorts()
	g.noteRoom(p)
}

// noteRoom kommer ihåg att vandraren har varit i rummet den står i.
func (g *Game) noteRoom(p *Player) {
	if p.Status == statusIn && p.Cellar == 0 && g.inBounds(p.X, p.Y) {
		p.known[p.Y][p.X] = true
		if p.mapOnly != nil {
			p.mapOnly[p.Y][p.X] = false
		}
		if v := p.oldRoom; v != nil && v.X == p.X && v.Y == p.Y {
			p.oldRoom = nil // nu ser hen att det är kammaren
		}
	}
}

// knowsRoom är sant om me ser rummet på sin karta. Man ser bara rum man
// själv har varit i, och av portarna bara den man kom in genom; kartan
// växer därifrån (docs/bara-det-egna.md). När vandringen är slut syns allt.
func (g *Game) knowsRoom(me *Player, x, y int) bool {
	r := &g.rooms[y][x]
	if !r.Revealed {
		return false
	}
	if me == nil || g.phase == phaseEnd {
		return true
	}
	return me.known != nil && me.known[y][x]
}

// oldSelf är sant när vandrarens förbindelse är samma sidas förra. Bryts
// nätet utan att förbindelsen stängs, som när datorn byter nät, kan sidan
// vara tillbaka innan tornet har märkt att den gamla är död. Sidan skickar
// därför ett eget märke med join, så att den inte tas för en annan flik.
func oldSelf(p *Player, c *Client) bool {
	return p.client != nil && c.page != "" && p.client.page == c.page
}

// ownMark är sant när förbindelsen har samma hemliga märke som den som
// vandraren skapades med. Namnen syns för alla, så namnet räcker inte för
// att ta tillbaka en vandrare: webbläsaren sparar ett eget märke och
// skickar det med join (`marke`). En vandrare utan märke, från en klient
// som inte skickar något (robotarna), ges tillbaka till den som inte
// heller har något.
func ownMark(p *Player, c *Client) bool {
	return subtle.ConstantTimeCompare([]byte(p.mark), []byte(c.mark)) == 1
}

// dropOld skiljer vandraren från sin gamla förbindelse och stänger den.
// Leave för den gamla rör sedan inte vandraren.
func (g *Game) dropOld(p *Player) {
	old := p.client
	p.client, old.player = nil, nil
	if old.conn != nil {
		old.conn.Close()
	}
}

// Join släpper in förbindelsen med ett namn som det står, städat. Sidorna
// går genom serve, som bara släpper fram tornets egna namn (ownName).
func (g *Game) Join(c *Client, rawName string) {
	g.join(c, cleanName(rawName))
}

// join släpper in förbindelsen med namnet name, som är städat eller ett
// av tornets egna med tillnamnet på båda språken, eller tomt.
func (g *Game) join(c *Client, name string) {
	if c.player != nil {
		return
	}
	defer g.warnNewcomer()
	// Spelarsidan skickar namnet tornet gav den förra gången, eller inget.
	// Utan namn lottar tornet ett (names.go).
	if name == "" {
		name = g.randomName()
	}
	// Återanslutning: samma namn och samma märke tar tillbaka sin vandrare.
	// Är namnet redan upptaget, som när två flikar i samma webbläsare
	// öppnar tornet, eller är märket någon annans, får den nya ett eget namn.
	for _, p := range g.players {
		if p != nil && sameName(p.Name, name) {
			if !ownMark(p, c) {
				name = g.randomName()
				break
			}
			if oldSelf(p, c) {
				g.dropOld(p)
			}
			if p.client != nil || (p.bot != nil && !p.takenOver) {
				name = g.randomName()
				break
			}
			if p.takenOver {
				g.handBack(p, c)
				return
			}
			p.awayRound, p.still = 0, 0
			p.lastDone = time.Now()
			p.client, c.player = c, p
			g.checkAwait()
			g.broadcastState()
			g.noticeTo(p, g.data.Text("tillbaka"), "syn")
			g.retellRoom(p)
			g.noticeOthers(p, g.data.Text("atervander", "namn", p.Name), "info")
			g.recount()
			g.resolveIfChosen()
			return
		}
	}
	if g.phase == phasePlay {
		g.send(c, logMsg{T: "error", Text: g.data.Text("spel_pagar")})
		return
	}
	slot := -1
	for i, p := range g.players {
		if p == nil {
			slot = i
			break
		}
	}
	// I slutet står vandringens vandrare kvar i placeringen, också den som
	// laddar om sidan (Leave): bara den som kom efter vandringen får ge
	// plats, och ingen datorspelare kliver åt sidan förrän i lobbyn.
	if slot < 0 {
		// Alla platser tagna: en vandrare som lämnat spelet får ge plats.
		for i, p := range g.players {
			if !p.present() && (g.phase != phaseEnd || p.Status == statusNew) {
				slot = i
				break
			}
		}
	}
	if slot < 0 && g.phase != phaseEnd {
		// Utanför spelet kliver en datorspelare åt sidan för en människa.
		slot = g.removeBot()
	}
	if slot < 0 {
		g.send(c, logMsg{T: "error", Text: g.data.Text("fullt")})
		return
	}
	g.nextID++
	p := &Player{ID: g.nextID, Name: name, Slot: slot, client: c, mark: c.mark, lastDone: time.Now()}
	g.players[slot] = p
	c.player = p
	g.fitTower(p)
	if g.phase == phaseEnd {
		// Vandringen är redan slut: den nya väntar på nästa torn och står
		// inte i resultatet eller krönikan.
		p.Status = statusNew
		g.broadcastState()
		g.soundAll("ansluter")
		g.noticeTo(p, g.data.Text("namn_givet", "namn", name), "rost")
		g.noticeTo(p, g.data.Text("sen_ankomst", "namn", name), "syn")
		g.noticeOthers(p, g.data.Text("ansluter", "namn", name, "horn", g.data.Horn[slot]), "info")
		g.recount()
		return
	}
	horn := g.data.Horn[slot]

	g.broadcastState()
	g.soundAll("ansluter")
	g.greet(p)
	// Portrummet beskrivs först när vandringen börjar (atTheGate i here.go).
	// AI-vandrarna och hur man blir redo står inte i loggen: prickarna och
	// texten om Enter på kartan visar det (docs/historik/kortare-logg.md).
	g.noticeOthers(p, g.data.Text("ansluter", "namn", name, "horn", horn), "info")
	g.walkinJoined()
	g.recount()
}

func (g *Game) Leave(c *Client) {
	c.closed = true
	close(c.send)
	p := c.player
	if p == nil || p.client != c {
		return
	}
	p.client = nil
	if g.phase == phasePlay {
		p.awayRound = g.round
	}
	g.noticeOthers(p, g.data.Text("lamnar", "namn", p.Name), "dim")
	g.checkAwait()
	g.stopLostVote()
	if g.phase == phaseEnd {
		// I slutet står man kvar i resultatet och krönikan, så att den som
		// laddar om sidan, eller vars telefon somnar, kommer tillbaka till
		// sin egen vandring. Den som inte kommer tillbaka tas bort när nästa
		// torn byggs (dropAbsent). Det nya tornet väntar en stund på hen.
		g.startAfterLeave()
	} else if g.phase != phasePlay {
		// I lobbyn lämnar man sin plats helt, och en datorspelare kan ta den
		// om spelledaren vill ha fler. Vandringen startar inte genast även om
		// alla som är kvar är redo: den som laddar om sidan ska hinna tillbaka.
		g.players[p.Slot] = nil
		g.fitTower(nil)
		g.syncBots(true)
		g.startAfterLeave()
	} else if g.allChosen() && !g.paused {
		g.resolve()
		return
	}
	g.broadcastState()
}

// resolveIfChosen avgör rundan när den som kom tillbaka hävde pausen och
// alla redan har valt, så att rundan inte står tills tiden är ute.
func (g *Game) resolveIfChosen() {
	if g.phase == phasePlay && !g.paused && g.allChosen() {
		g.resolve()
	}
}

// leaveWait är hur länge lobbyn och slutet väntar på den som har gått innan
// vandringen kan starta utan hen.
const leaveWait = 10 * time.Second

// startAfterLeave startar vandringen när leaveWait har gått, om alla som är
// kvar då är redo och ingen vandring har börjat.
func (g *Game) startAfterLeave() {
	if g.leaveWait <= 0 {
		if !g.checkStart() {
			g.walkinEmptyEnd()
		}
		return
	}
	// Bara den senaste väntan gäller: den som tappar förbindelsen en gång
	// till ska få hela tiden på sig, räknat från det senaste avbrottet.
	if g.leaveTimer != nil {
		g.leaveTimer.Stop()
	}
	var t *time.Timer
	t = time.AfterFunc(g.leaveWait, func() {
		g.mu.Lock()
		defer g.mu.Unlock()
		if g.leaveTimer != t {
			return
		}
		g.leaveTimer = nil
		if g.phase == phaseLobby || g.phase == phaseEnd {
			if !g.recount() {
				g.walkinEmptyEnd()
			}
		}
	})
	g.leaveTimer = t
}

// Ready markerar att spelaren vill börja (eller spela igen).
func (g *Game) Ready(c *Client) {
	p := c.player
	if p == nil || g.phase == phasePlay || p.Ready {
		return
	}
	p.Ready = true
	// Prickarna visar vem som är redo; loggen säger det inte.
	g.soundTo(p, "val")
	if !g.checkStart() {
		g.broadcastState()
	}
}

// checkStart startar spelet när alla anslutna människor är redo, och
// räknar ner när fler än hälften är det (rosterna.go). AI-spelarna har
// inga röster, men minst en människa måste vara med.
func (g *Game) checkStart() bool {
	n, humans, active, ready := g.votes()
	if humans == 0 || n < g.leastPlayers() {
		g.voteStop()
		return false
	}
	if ready < humans {
		// Alla redo börjar genast; en majoritet av dem som inte står still
		// räknar ner (rosterna.go).
		g.voteCount(ready, active)
		g.watchStill()
		return false
	}
	g.launch()
	return true
}

// leastPlayers är hur många vandrare som måste vara här för att gå vidare.
// Från slutet går tornet till lobbyn, där AI-spelarna fyller på, så där
// räcker en människa; minsta antalet gäller för att börja vandringen.
func (g *Game) leastPlayers() int {
	if g.phase == phaseEnd && g.cfg.Classes {
		return 1
	}
	return g.cfg.MinPlayers
}

// launch går vidare från lobbyn eller slutet: in i vandringen, eller från
// slutet till ett nytt torn i lobbyn.
func (g *Game) launch() {
	g.voteStop()
	if g.phase == phaseEnd && g.cfg.Classes {
		// Nytt torn: tillbaka till lobbyn, där alla kan önska klass igen.
		g.toLobby("")
		return
	}
	if g.phase == phaseEnd {
		g.towerForNext()
	}
	g.begin()
}

// begin går från lobbyn in i vandringen. Klasserna fördelas efter
// önskningarna i lobbyn (onskan.go) när vandringen startar.
func (g *Game) begin() {
	g.voteStop()
	// De som lämnade förra vandringen och inte kom tillbaka är inte med längre.
	if g.dropAbsent() > 0 {
		g.syncBots(true) // AI-spelare kan ta de lediga platserna
	}
	g.applySeedVote() // fröet som människorna har röstat på (frovalet.go)
	g.startGame()
}

// toLobby bygger ett nytt torn efter en vandring och låter alla vänta i
// lobbyn. När alla är redo igen väljer de nya klasser. why är en textnyckel
// som står före raden om det nya tornet, eller tom.
func (g *Game) toLobby(why string) {
	g.voteStop()
	g.setPhase(phaseLobby)
	g.level = 1 // tornet i lobbyn har inte börjat avslöja något
	g.dropAbsent()
	g.syncBots(true) // de som lämnade, eller ett nytt antal AI-spelare
	g.resetClasses()
	for _, p := range g.players {
		if p != nil {
			p.Ready = false // newTower behåller den som var redo
		}
	}
	g.towerForNext()
	g.sun = g.sunMax
	// Spelarsidan börjar en ny logg med den här raden (docs/historik/kortare-logg.md),
	// när den vet att lobbyn har börjat: tillståndet först.
	g.broadcastState()
	// Raderna står i lobbyn, som sidan visar när den vet att lobbyn har
	// börjat (docs/utan-loggen.md).
	if why != "" {
		g.noticeOthers(nil, g.data.Text(why), "syn")
	}
	g.noticeOthers(nil, g.data.Text("nytt_torn"), "syn")
}

// newTower bygger ett nytt torn och ställer alla vid sina portar.
func (g *Game) newTower() {
	g.buildTower(g.towerSize())
}

// buildTower bygger ett torn med size × size rum. Storleken följer annars
// antalet vandrare (towerSize); testerna väljer den själva.
func (g *Game) buildTower(size int) {
	g.size = size
	g.rooms = newGrid[Room](g.size)
	g.sunMax = g.scaledSun()
	if g.phase != phasePlay {
		g.sun = g.sunMax
	}
	g.monsters = nil
	g.fallen = nil
	g.assignPorts()
	g.placeChamber()
	for _, p := range g.players {
		if p != nil {
			ready := p.Ready // den som redan är redo förblir det
			g.placeAtCorner(p)
			p.Ready = ready || p.bot != nil
		}
	}
	g.revealPorts()
}

// revealPorts låter portrummen finnas från början. Var och en känner bara
// sin egen tills någon går in i en annans (se knowsRoom).
func (g *Game) revealPorts() {
	for _, cn := range g.corners() {
		g.reveal(cn.x, cn.y)
	}
}

// drawCorners lottar vid vilken port var och en börjar, så att ordningen i
// listan och färgen inte avslöjar något. Var och en får veta sin egen port.
func (g *Game) drawCorners() {
	order := g.rng.Perm(len(g.corners()))
	i := 0
	for _, p := range g.players {
		if p == nil {
			continue
		}
		p.Corner = order[i]
		i++
		cn := g.corners()[p.Corner]
		p.X, p.Y = cn.x, cn.y
		p.known, p.described, p.mapOnly = newGrid[bool](g.size), newGrid[bool](g.size), nil
		g.reveal(cn.x, cn.y)
	}
}

func (g *Game) startGame() {
	g.paused = false
	g.seedWandering()
	g.startMoves()  // före klasserna, som tar av tornets slump (spelaom.go)
	g.grantWishes() // önskningarna från lobbyn, efter fröet (onskan.go)
	g.ensureClasses()
	if g.towerSize() != g.size {
		g.newTower() // fler eller färre vandrare än när tornet byggdes
	}
	g.setPhase(phasePlay)
	g.sunMax = g.scaledSun()
	g.sun = g.sunMax
	g.turn = g.turnTime() // ligger fast under vandringen
	g.round = 1
	g.wakes = 0
	g.lightRounds = 0
	g.trapsSleep, g.warmRoad = 0, 0
	g.eventCount = map[string]int{}
	g.gazeOn, g.gazeRounds, g.gazeFrom, g.bountyOn, g.bountyRounds = 0, 0, 0, 0, 0
	g.gazeFresh = false
	g.portClock, g.portNext = 0, -1
	g.buildDeck()
	g.shuffleRoomDeck()
	g.level = 1
	g.graceUsed = false
	g.sunFaster = false
	g.usedClues = map[string]bool{}
	g.resetChronicle()
	g.slain = map[int]int{}
	for _, p := range g.players {
		if p != nil {
			p.Ready = p.bot != nil
			p.Action = ""
			p.HP = g.maxHP(p) // svårigheten kan ha ändrats sedan tornet byggdes
			p.Potions = g.startPotions(p)
			p.awayRound, p.exitAsked, p.still = 0, 0, 0
			if p.bot == nil && p.client == nil {
				p.awayRound = 1 // lämnade innan vandringen började: borta från första rundan
			}
			p.aiPlayed = false
		}
	}
	g.soundAll("start")
	g.revealPorts()
	g.drawCorners()
	// Kammaren efter portarna, så att platsen blir ganska rättvis, och
	// efter vandringens frö, så att samma frö ger samma kammare.
	g.placeChamber()
	g.sunMax += g.chamberSun()
	g.sun = g.sunMax
	for _, p := range g.players {
		if p != nil {
			g.noteRoom(p) // efter klasserna: kartritaren ser in i grannrummen
			p.forgetRoom()
			g.atGate = true // inget kort med ljud före inträdeskortet (tellRoom)
			g.tellRoom(p)
			g.atGate = false
			g.entryCard(p)
		}
	}
	g.replayStart()
	g.startRound()
}

func (g *Game) startRound() {
	wait := g.turn
	if wait == 0 {
		wait = g.turnTime()
	}
	if g.onlyCellar() {
		// De anslutna ligger alla i källaren och kan inte välja: gå vidare snabbt.
		wait = min(wait, 2*time.Second)
	}
	g.armTimer(wait)
	g.autoTakeOver()
	g.scheduleBots()
	g.broadcastState()
}

// armTimer sätter rundans tidsgräns. När tiden är slut avgörs rundan, om
// inte spelledaren har pausat.
func (g *Game) armTimer(wait time.Duration) {
	g.deadline = time.Now().Add(wait)
	round := g.round
	if g.timer != nil {
		g.timer.Stop()
	}
	// En tidtagare som redan har gått ut och väntar på låset när rundan får
	// ny tid, som när någon kommer tillbaka från AI:n (graceForReturn), går
	// inte att stoppa: den känner igen att den är ersatt och gör ingenting.
	var tm *time.Timer
	tm = time.AfterFunc(wait, func() {
		g.mu.Lock()
		defer g.mu.Unlock()
		if g.timer == tm && g.phase == phasePlay && g.round == round && !g.paused {
			g.resolve()
		}
	})
	g.timer = tm
}

// onlyCellar är sant om alla anslutna spelare i tornet ligger i källaren.
func (g *Game) onlyCellar() bool {
	cellar := false
	for _, p := range g.players {
		if p == nil || p.Status != statusIn || !p.present() {
			continue
		}
		if p.Cellar == 0 {
			return false
		}
		cellar = true
	}
	return cellar
}

// allChosen är sant när alla anslutna spelare i tornet har valt drag.
func (g *Game) allChosen() bool {
	any := false
	for _, p := range g.players {
		if p == nil || !p.present() {
			continue
		}
		if p.Status != statusIn || p.Cellar > 0 {
			continue
		}
		if p.Action == "" {
			return false
		}
		any = true
	}
	return any
}

// Act tar emot spelarens val för rundan. Valet kan ändras tills rundan utförs.
// Styr tornet vandraren för att människan stod still, får hen tillbaka den.
func (g *Game) Act(c *Client, a string, monsterID int) {
	if p := c.player; p != nil && p.takenOver && p.client == c {
		g.reclaim(p)
	}
	g.actPlayer(c.player, a, monsterID)
}

// actPlayer tar emot ett val från en människa eller en datorspelare.
func (g *Game) actPlayer(p *Player, a string, monsterID int) {
	if p == nil || g.phase != phasePlay || p.Status != statusIn || p.Cellar > 0 {
		return
	}
	room := &g.rooms[p.Y][p.X]
	switch a {
	case actAttack:
		if g.monsterAt(p.X, p.Y) == nil {
			// Ingen varelse: kanske en annan vandrare. Tornet väljer vem;
			// en datorspelare kan peka ut någon med ett negativt id.
			switch g.pvpStatus(p) {
			case pvpYes:
				p.target = g.pickFoe(p, -monsterID).ID
			case pvpPeace:
				g.answerTo(p, g.data.Text("pvp_fredat"), "dim")
				return
			default:
				g.answerTo(p, g.data.MonsterText("inget_monster_har"), "dim")
				return
			}
		}
	case "N", "E", "S", "W", actWait:
		// Mot en vägg: avvisas direkt, som ett rum som redan är genomsökt,
		// så att ett feltryck inte kostar rundan. I mörkret ser man inte
		// dörrarna och får pröva sig fram som förut.
		if d, ok := dirCodes[a]; ok && (p.Dark == 0 || g.seesDoorsInDark(p)) && !(room.HasExit && room.Exit == d) && !room.Doors[d] {
			g.soundTo(p, "vagg")
			g.answerTo(p, g.data.Text("vagg", "riktning", g.data.Riktningar[d]), "dim")
			return
		}
		if g.askEmptyExit(p, room, a) {
			return
		}
	case actPull:
		if !g.canPull(p) {
			g.answerTo(p, g.data.Text("handelse_tillbaka_inte"), "dim")
			return
		}
	case actTake:
		if room.Kind != "kammare" && room.chest == 0 && room.bowl == 0 && g.hideState(p, room) == "" {
			g.answerTo(p, g.data.Text("ingen_skatt_har"), "dim")
			return
		}
	case actDrink:
		if p.Potions <= 0 {
			g.answerTo(p, g.data.Text("ingen_dryck"), "dim")
			return
		}
	default:
		return
	}
	p.Action = a
	g.soundTo(p, "val")
	if g.allChosen() && !g.paused {
		g.resolve()
		return
	}
	g.broadcastState()
}

// askEmptyExit: en människa som går mot en öppen port utan guld får först en
// fråga, så att ingen råkar gå ut tomhänt med ett enda tryck. Går hen mot
// porten igen samma eller nästa runda går hen ut. Svarar true när draget blev en fråga.
func (g *Game) askEmptyExit(p *Player, room *Room, a string) bool {
	d, ok := dirCodes[a]
	if !ok || p.bot != nil || p.Stuck > 0 || !room.HasExit || room.Exit != d || room.Shut {
		return false
	}
	// Frågan gäller också nästa runda, om rundan hann ta slut före svaret.
	if p.Treasure+g.itemGold(p) > 0 || (p.exitAsked > 0 && g.round-p.exitAsked <= 1) {
		return false
	}
	p.exitAsked = g.round
	g.answerTo(p, g.data.Text("port_tomhant"), "varn")
	return true
}

// resolve utför alla drag på en gång och låter solen sjunka.
func (g *Game) resolve() {
	if g.timer != nil {
		g.timer.Stop()
	}
	g.noteMoves() // dragen som de står, för att spela upp vandringen igen
	sunBefore := g.sun
	snap, wakes := g.snapshot(), g.wakes
	g.resolving = true
	g.hearing = true // ljuden samlas till rumsblocken
	g.clearMoves()
	g.wanderMonsters()
	var active []*Player
	for _, p := range g.players {
		if p != nil && p.Status == statusIn {
			active = append(active, p)
			if p.Cellar == 0 && (isCombatAction(p.Action) || p.Action == actTake || p.Action == actDrink) {
				p.did = p.Action
			} else if p.Cellar == 0 && p.Stuck > 0 {
				p.did = didStuck // sliter i benen (docs/vandrarnas-grafik.md)
			} else if p.Cellar == 0 && p.Action == actWait && g.monsterAt(p.X, p.Y) != nil {
				p.did = didGuard // håller garden mot varelsen
			}
		}
	}
	g.countStill(active)
	g.rng.Shuffle(len(active), func(i, j int) { active[i], active[j] = active[j], active[i] })
	g.resolveFights(active)
	for _, p := range active {
		if p.Status == statusIn {
			g.playTurn(p)
		}
		p.Action = ""
	}
	// Den som står kvar där någon har dött tar guldet som ligger där.
	for _, p := range active {
		g.pickUpGold(p)
	}
	g.openChests(active)
	g.thievesFlee()
	for _, p := range g.players {
		if p != nil {
			g.meetIfNew(p)
		}
	}
	g.feelWarmth()
	g.tellRooms()
	g.hearing = false

	before := g.sun
	g.sun = max(0, g.sun-g.sunStep())
	g.sunSank = before - g.sun
	g.towerEventTick()
	g.sunSank = 0
	g.replayNote()
	g.summarize(snap, wakes)
	g.snap = nil
	g.resolving = false
	g.soundAll("runda")
	inside := 0
	for _, p := range g.players {
		if p != nil && p.Status == statusIn {
			inside++
		}
	}
	switch {
	case inside == 0:
		g.endGame()
	case g.sun <= 0 && !g.graceUsed && g.anyGracedInside():
		text := g.data.Text("solnedgang")
		g.bigCardAll(gameCard{Slag: "sol", Bild: "sol", Rubrik: g.data.Text("kort_sol"), Text: text})
		g.soundAll("solnedgang")
		g.portGrace()
		g.round++
		g.startRound()
	case g.sun <= 0:
		if !g.graceUsed {
			g.noticeOthers(nil, g.data.Text("solnedgang"), "varn")
			g.soundAll("solnedgang")
		}
		g.endGame()
	default:
		g.sunWarning(sunBefore)
		g.updateLevel()
		g.closePorts()
		g.round++
		g.startRound()
	}
}

// sunStep är hur många handsbredder solen sjunker den här rundan: fler
// när minst sol_fortare_andel av vandrarna är ute eller döda och minst en
// av dem är en människa som väntar, men aldrig in i de tre sista rundorna.
// Första gången får de som är kvar inne veta det.
func (g *Game) sunStep() int {
	r := g.data.Regler
	if r.SolFortareAndel <= 0 || r.SolFortareSteg <= 1 || g.sun <= 3 {
		return 1
	}
	all, gone, human := 0, 0, false
	for _, p := range g.players {
		if p == nil || p.Status == statusNew {
			continue
		}
		all++
		if p.Status == statusOut || p.Status == statusDead {
			gone++
			human = human || p.bot == nil
		}
	}
	if !human || float64(gone) < r.SolFortareAndel*float64(all) {
		// Solen sjunker inte fortare längre, som när Tornet drar tillbaka
		// har fört in någon som var ute: sunRoundsLeft räknar då med ett
		// steg igen, och kortet visas på nytt om det händer en gång till.
		g.sunFaster = false
		return 1
	}
	if !g.sunFaster {
		g.sunFaster = true
		for _, p := range g.inside() {
			g.lineCard(p, "sol", "sol", g.data.Text("kort_sol"), g.data.Text("sol_fortare"), "varn", false)
		}
	}
	return min(r.SolFortareSteg, g.sun-3)
}

// sunRoundsLeft är hur många rundor solen räcker, när den sjunker fortare
// räknat med det snabbare steget ner till de tre sista rundorna.
func (g *Game) sunRoundsLeft() int {
	step := g.data.Regler.SolFortareSteg
	if !g.sunFaster || step <= 1 || g.sun <= 3 {
		return g.sun
	}
	return 3 + (g.sun-3+step-1)/step
}

// sunWarning varnar när solen har tre rundor kvar. Resten visar
// solmätaren (docs/historik/kortare-logg.md). Klockfällan kan få solen att hoppa
// över gränsen, därför jämförs före och efter.
func (g *Game) sunWarning(before int) {
	key := ""
	if before > 3 && g.sun <= 3 {
		key = "sol_snart"
	}
	if key == "sol_snart" && g.sun == 1 {
		key = "sol_snart_en" // klockfällan kan hoppa ända ner till en runda
	}
	if key != "" {
		text := g.data.Text(key, "sol", strconv.Itoa(g.sun))
		g.soundAll("solvarning")
		// Också när solen hoppar ända ner till en runda kommer det stora
		// kortet (docs/fler-spelkort.md).
		g.bigCardAll(gameCard{Slag: "sol", Bild: "sol", Rubrik: g.data.Text("kort_sol"), Text: text})
	}
}

func (g *Game) endGame() {
	g.setPhase(phaseEnd)
	g.paused = false
	if g.timer != nil {
		g.timer.Stop()
	}
	g.releaseTakenOver()
	for _, p := range g.players {
		if p == nil {
			continue
		}
		p.Ready = p.bot != nil
		p.Action = ""
		if p.Status == statusIn {
			p.Status = statusLost
			g.chronicle("kronika_forlorad", "namn", p.Name)
			text := g.data.Text("forlorad_du")
			g.endCard(p, gameCard{Slag: "forlorad", Bild: "sol", Rubrik: g.data.Text("kort_forlorad"), Text: text, Stor: true})
		}
	}
	g.replayEnd()
	res := g.results()
	// Vinnaren, de som blev kvar, epilogen och hur man vandrar igen står på
	// slutskärmen, inte i loggen. Där får var och en bara sin placering
	// (docs/historik/kortare-logg.md).
	g.epilogue()
	g.goldEpilogue()
	g.buildStory()
	g.endMoves()
	g.noteOutcome(res)
	g.soundAll("slut")
	g.broadcastState()
	if g.cfg.Walkin && g.humansPresent() == 0 {
		// Den sista människan gick under vandringen: tornet blir lobby
		// igen, om hen inte är tillbaka om en stund.
		g.startAfterLeave()
	}
}

// playTurn utför en spelares drag för rundan, och räknar ner det som
// pågår (gift, mörker, fastklämd, källaren).
func (g *Game) playTurn(p *Player) {
	if p.Cellar > 0 {
		p.Cellar--
		if p.Cellar == 0 {
			g.leaveCellar(p)
		}
		// Att man är kvar i källarvalven står i panelen Nu (state.cellar).
		return
	}
	wasStuck, wasPoisoned, wasDark, wasWhet, wasSkin := p.Stuck > 0, p.Poison > 0, p.Dark > 0, p.Whet > 0, p.Skin > 0
	a := p.Action
	if a == "" {
		a = actWait
		if p.client != nil {
			g.answerNext(p, g.data.Text("tvekade"), "dim")
		}
	}
	switch {
	case p.thrown:
		// Ormen vaknade före hens tur: draget gällde rummet hen kastades ut ur.
	case g.combatTurn(p, a):
		if a == actTake {
			p.did = "" // varelsen kom emellan, och kistan rörs inte (openChests)
		}
	case isCombatAction(a):
		// Striden mot en annan vandrare är redan avgjord i resolveFights.
	case a == actWait:
		if p.Action == actWait {
			g.laySnare(p)    // bara den som väntar med flit (gillret.go)
			g.restInNiche(p) // den torra nischen (leken.go)
		}
	case a == actTake:
		g.take(p)
		if !p.thrown {
			g.takeHere(p) // offerskålen och gömstället (leken.go)
		}
	case a == actPull:
		g.pullBack(p)
	case a == actDrink:
		g.drink(p)
	case p.Status != statusIn:
	default:
		if p.Stuck > 0 {
			// Svaret på draget, inte ett kort: tillståndskortet fast står
			// redan bland tecknen.
			g.answerNext(p, g.data.Text("fast"), "dim")
		} else {
			g.move(p, dirCodes[a], 0)
		}
	}
	if p.Status != statusIn || p.Cellar > 0 {
		return
	}
	if wasStuck && p.Stuck > 0 {
		p.Stuck--
	}
	if wasPoisoned && p.Poison > 0 {
		p.Poison--
		text := g.data.Text("gift", "liv", strconv.Itoa(max(0, p.HP-1)))
		if p.Poison == 0 && p.HP > 1 {
			// Det sista bettet och att giftet släpper står på samma kort.
			g.lineCard(p, "gift", "dimma", g.data.Text("kort_gift_slut"), text+" "+g.data.Text("gift_slut"), "varn", false)
		} else {
			g.lineCard(p, "gift", "dimma", g.data.Text("kort_gift"), text, "varn", false)
		}
		p.hurt("gift", "")
		g.damage(p, 1, false)
	}
	if wasWhet && p.Whet > 0 {
		p.Whet--
	}
	if wasSkin && p.Skin > 0 {
		p.Skin--
	}
	if wasDark && p.Dark > 0 {
		p.Dark--
		if p.Dark == 0 {
			g.lineCard(p, "morker", "fackla", g.data.Text("kort_morker_slut"), g.data.Text("morker_slut"), "info", true)
		}
	}
	if p.Status == statusIn {
		g.ageItems(p)
	}
}

// move flyttar spelaren ett rum, eller ut genom porten. depth hindrar att
// roterande rum kastar runt spelaren i all oändlighet.
func (g *Game) move(p *Player, d Dir, depth int) {
	room := &g.rooms[p.Y][p.X]
	if room.HasExit && room.Exit == d && room.Shut {
		g.soundTo(p, "vagg")
		g.lineCard(p, "port", "port", g.data.Text("kort_port_stangd"), g.data.Text("port_stangd_har"), "varn", false)
		return
	}
	if room.HasExit && room.Exit == d || room.Doors[d] {
		room.trail = trail{by: p.ID, round: g.round, dir: d}
	}
	if room.HasExit && room.Exit == d {
		p.Status = statusOut
		if gold := g.itemGold(p); gold > 0 {
			p.Treasure += gold
			g.goldNote(p, "foremal", gold)
			g.prefaceCard(p, g.data.Text("foremal_guld", "antal", strconv.Itoa(gold))) // på kortet Ute
		}
		if p.banked > 0 {
			p.Treasure += p.banked // det som redan var säkert ute (Tornet drar tillbaka)
			g.goldNote(p, "ute_igen", p.banked)
			p.banked = 0
		}
		if p.Treasure > 0 {
			g.chronicle("kronika_ut", "namn", p.Name, "guld", strconv.Itoa(p.Treasure))
		} else {
			g.chronicle("kronika_ut_tom", "namn", p.Name)
		}
		var text string
		if p.Treasure > 0 {
			text = g.data.Text("ut_med_skatt", "skatt", strconv.Itoa(p.Treasure))
		} else {
			text = g.data.Text("ut_utan_skatt")
		}
		g.endCard(p, gameCard{Slag: "ut", Bild: "ut", Rubrik: g.data.Text("kort_ut"), Text: text, Stor: true})
		g.soundTo(p, "ut")
		// Bara den som står i porten ser någon gå ut genom den.
		for _, o := range g.players {
			if o != nil && o != p && o.Status == statusIn && o.Cellar == 0 && o.X == p.X && o.Y == p.Y {
				g.lineCard(o, "andra_ut", "ut", p.Name, g.data.Text("andra_ut", "namn", p.Name), "info", true)
			}
		}
		return
	}
	if !room.Doors[d] {
		g.soundTo(p, "vagg")
		g.answerNext(p, g.data.Text("vagg", "riktning", g.data.Riktningar[d]), "dim")
		return
	}
	nx, ny := p.X+dirDX[d], p.Y+dirDY[d]
	target := &g.rooms[ny][nx]
	if target.blocked > 0 {
		g.soundTo(p, "vagg")
		g.lineCard(p, "handelse", "ras", g.data.Text("kort_ras"), g.data.Text("ras_stangt"), "dim", true)
		// Den som har gått in i raset ser stenarna på kartan (docs/smasakerna.md).
		g.reveal(nx, ny)
		p.known[ny][nx] = true
		g.botBlocked(p, nx, ny)
		return
	}
	// Ett rum som någon bara har sett in i är fortfarande nytt. Porten man
	// kom in genom är inte det: den beskrevs när vandringen började. Den
	// märks inte som gången, så att de andra inte ser den på kartan.
	isNew := !target.Walked && g.cornerIndex(nx, ny) != p.Corner
	g.reveal(nx, ny)
	target.Walked = true
	p.X, p.Y = nx, ny
	g.noteRoom(p)
	if p.Dark > 0 {
		g.darkRoom(p) // också ett känt rum är mörkt
	}

	if isNew {
		g.newRoomSound(p)
		if target.Event != "" {
			ev := target.Event
			target.Event = ""
			if g.trapsAsleep() {
				g.lineCard(p, "falla", "fallor_somnar", g.data.Text("kort_somnar_falla"), g.data.Text("falla_sover"), "dim", true)
			} else {
				g.trigger(p, g.data.trap(ev), depth)
			}
		}
	} else {
		g.soundTo(p, "steg")
		g.noticeTrail(p) // i ett nytt rum har ingen gått förut
	}
	// Den som går in först vänder rummets kort (leken.go).
	if isNew && p.X == nx && p.Y == ny && p.Status == statusIn {
		g.flipRoomCard(p)
	}
	// Ett gillra slår till på den som går in, i ett nytt rum eller ett känt.
	if p.X == nx && p.Y == ny && p.Status == statusIn {
		g.springSnare(p)
	}
	// En fälla kan ha flyttat spelaren; varelsen gäller rummet spelaren står i nu.
	if p.X == nx && p.Y == ny {
		g.drinkSpring(p)
		g.pickUp(p)
		g.announceMonster(p)
		g.dowse(p)
	}
}

type clientMsg struct {
	T     string `json:"t"`
	Name  string `json:"name"`
	A     string `json:"a"`
	M     int    `json:"m"`
	Sprak string `json:"sprak"` // med join och sprak: vandrarens språk
	Sida  string `json:"sida"`  // med join: sidans eget märke (oldSelf)
	Marke string `json:"marke"` // med join: webbläsarens hemliga märke (ownMark)
}

// serve sköter en websocket-anslutning tills den stängs.
// msgConn är en anslutning till en spelarsida, en websocket (ws.go).
type msgConn interface {
	ReadMessage() ([]byte, error)
	WriteText([]byte) error
	Close() error
}

func (g *Game) serve(conn msgConn) {
	c := &Client{conn: conn, send: make(chan []byte, 64), lang: languages[0]}
	if b, err := json.Marshal(versionMsg()); err == nil {
		c.send <- b // först av allt: vilken version tornet är
	}
	go func() {
		for b := range c.send {
			if err := conn.WriteText(b); err != nil {
				conn.Close()
				for range c.send {
				}
				return
			}
		}
	}()
	g.mu.Lock()
	g.admit(c)
	g.mu.Unlock()
	var limit msgLimit
	for {
		raw, err := conn.ReadMessage()
		if err != nil {
			break
		}
		if ok, flood := limit.allow(time.Now()); flood {
			break // tio sekunder i sträck med för många meddelanden (takt.go)
		} else if !ok {
			continue
		}
		var m clientMsg
		if json.Unmarshal(raw, &m) != nil {
			continue
		}
		m.Name = stripMarks(m.Name) // ingen får lägga in egna markörer (tvasprak.go)
		g.mu.Lock()
		g.seen() // en spelare gör något, eller säger att sidan syns (puls)
		switch m.T {
		case "act", "ready", "ai", "fro", "onska":
			// En puls eller en ny förbindelse räknas inte (activity.go,
			// rosterna.go).
			g.lastDone = time.Now()
			if c.player != nil {
				c.player.lastDone = g.lastDone
			}
		}
		switch m.T {
		case "join":
			if m.Sprak != "" {
				c.lang = langOrDefault(m.Sprak)
			}
			c.page = m.Sida
			c.mark = m.Marke
			g.join(c, g.ownName(m.Name)) // bara namn som tornet ger (names.go)
		case "sprak":
			g.setLang(c, m.Sprak)
		case "act":
			g.Act(c, m.A, m.M)
		case "ready":
			g.Ready(c)
		case "ai":
			g.VoteAI(c, m.M)
		case "fro":
			g.VoteSeed(c, m.M)
		case "vandring":
			g.SendJourney(c)
		case "onska":
			g.Wish(c, m.Name)
		}
		g.mu.Unlock()
	}
	g.mu.Lock()
	g.Leave(c)
	c.gone = true
	g.mu.Unlock()
	conn.Close()
}

// fitTower håller tornet i lobbyn lagom stort och ger alla en egen port
// när någon kommer eller går. Under en vandring får den som kommer sin port
// utan att någon annan flyttas.
func (g *Game) fitTower(p *Player) {
	if g.phase == phaseLobby {
		g.newTower()
		return
	}
	if p != nil {
		used := map[int]bool{}
		for _, o := range g.players {
			if o != nil && o != p {
				used[o.Corner] = true
			}
		}
		for i := range g.corners() {
			if !used[i] {
				p.Corner = i
				break
			}
		}
		g.placeAtCorner(p)
	}
}

// newRoomSound spelar ljudet för ett nytt rum, bara för den som gick in.
func (g *Game) newRoomSound(p *Player) {
	g.soundTo(p, "nyttrum")
}

// visibilityKey är texten om synligheten när vandringen börjar, likadan
// för alla: kartan visar bara de egna rummen.
func (g *Game) visibilityKey(p *Player) string {
	return "synlighet_egen"
}

// figureMarks är tillstånden som syns på vandrarens figur på kartan (steg 4
// i docs/vandrarnas-grafik.md): gift, mörker, ormens blick och det
// klingande guldet. Livet syns aldrig.
func (g *Game) figureMarks(p *Player) []string {
	if g.phase != phasePlay || p.Status != statusIn {
		return nil
	}
	var out []string
	if p.Poison > 0 {
		out = append(out, "gift")
	}
	if p.Dark > 0 {
		out = append(out, "morker")
	}
	if g.gazeOn == p.ID && g.gazeRounds > 0 {
		out = append(out, "blick")
	}
	if g.bountyOn == p.ID && g.bountyRounds > 0 {
		out = append(out, "guld")
	}
	return out
}
