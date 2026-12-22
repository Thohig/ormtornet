# Berättelsen i guldboken

Förslag 2026-12-13. Allt är byggt (2026-12-13).

Användaren vill att berättelsen om vandringen ska ligga i varje
vandrares guldbok, så att man måste klicka på en vandrares namn i
placeringen för att få höra om hens vandring. Den gemensamma
berättelsen under placeringen försvinner då.

## Så är det nu

Slutskärmen har två berättelser:

- **Berättelsen om vandringen** (`berattelse.go`, docs/berattelsen.md)
  är gemensam för alla. Den har inträdet, högst sju höjdpunkter med var
  sitt spelkort och slutet.
- **Guldboken** (`guldbok.go`, docs/guldboken.md) finns för var och en
  och öppnas med ett klick i placeringen. Den har tre stycken om hur
  vandraren fick sitt guld, och raderna runda för runda bakom en knapp.

Höjdpunkterna väljs bland hela tornets händelser, och de flesta handlar
om en eller två vandrare. Det som bara handlar om tornet är få händelser:
att ormen vaknar, att en port sluter sig och att solen går ner.

## Förslaget

### 1. Guldboken blir vandrarens bok

En bok för var och en, i placeringens ordning, med fyra stycken:

1. **Inträdet**: vem hen var och hur det gick. Det är dagens `gb_in_*`
   och klassens kort. Porten hen gick in genom kom inte med i steg 1;
   inträdeskortets text är skriven till den som går in (`atTheGate` i
   `here.go`), och boken behöver en egen.
2. **Höjdpunkterna**: de tyngsta händelserna i krönikan som handlar om
   vandraren, som `vem`, som offer eller som namn i texten. Var och en har
   sitt spelkort, med samma vikter som i dag. Det blir högst fyra
   (`per_vandrare` under `spelkort.berattelse`), i den ordning de hände,
   med `{nar}` räknat från den förra.
3. **Guldets väg**: dagens andra stycke i guldboken. En guldändring i
   samma runda och av samma slag som en höjdpunkt som redan är berättad
   hoppas över, så att en näve ur kammaren inte berättas två gånger.
4. **Slutet**: dagens tredje stycke, med vad porten lade till, vem som
   tog upp guldet, summan och placeringen.

Raderna runda för runda står kvar bakom sin knapp.

Texterna för höjdpunkterna är dagens `ber_*`. De är skrivna med namnet
först, och i den egna boken står det namnet. Det fungerar som i dag:
"Två rundor senare fällde Ingrid en grönaktig skepnad."

### 2. Tornets egna händelser

Att en port sluter sig och tornets slumpade händelser handlar inte om
någon. De kommer med i boken hos den som var inne i tornet just då, med
en lägre vikt, så att de bara tar en plats när vandraren inte har mycket
eget. Att ormen vaknar handlar om den som tog näven, och står bara i hens
bok.

### 3. Slutskärmen

1. Placeringen. En rad för var och en, som i dag, med titeln och den
   största stunden. Raden över säger att man klickar för att läsa
   vandrarens vandring (`slut_valj` får en ny text).
2. Ett klick öppnar vandrarens bok under raden. Spelkorten vänds upp ett
   i taget när boken öppnas, som berättelsens kort gör i dag.
3. Epilogen, som i dag, för den som blev kvar i tornet och den som kom ut.
4. Visa din vandring, reprisen, fröet, annalerna och knapparna, som i dag.

Rubriken Berättelsen om vandringen, `renderStory` och `berattelse` i
tillståndet försvinner. Allt annat i `berattelse.go` står kvar och
används av boken: titlarna, den största stunden, vikterna, `{nar}` och
texternas varianter.

Vem som vann och vilka som kom ut står redan i placeringen, så slutet av
den gemensamma berättelsen behövs inte. Kortet Vinnaren hamnar i
vinnarens bok, som höjdpunkten i slutet.

## Att bestämma

- **Den egna boken**: ska ens egen bok vara öppen när slutskärmen visas,
  eller ska alla böcker vara stängda tills man klickar? Förslaget är
  stängda, som användaren beskrev, men med ens egen rad markerad.
- **Hur många höjdpunkter**: fyra per vandrare blir upp till 32 kort med
  åtta vandrare, men man läser bara en bok i taget. Fyra är förslaget.
- **Samma händelse i två böcker**: ett slag mellan två vandrare står i
  båda böckerna, med samma text. Ska offrets bok berätta det från hens
  håll ("blev slagen av …")? Det kräver nya texter för varje slag mellan
  vandrare. Förslaget är att börja med samma text och se hur det läses.
- **AI-spelarna**: deras böcker blir likadana som människornas.

## Stegen

1. **Boken med höjdpunkterna** (byggt 2026-12-13): `goldBooks` får höjdpunkterna med kort
   för var och en, guldets väg hoppar över det som redan är berättat, och
   spelarsidan ritar korten i boken. Den gemensamma berättelsen tas bort
   från slutskärmen. Texterna på båda språken, robotarna skriver
   höjdpunkterna i provloggen, och webbläsarprovet öppnar en bok med kort.
2. **Tornets händelser** i böckerna hos dem som var inne (byggt
   2026-12-13).
3. **Docs** (byggt 2026-12-13): berattelsen.md och guldboken.md skrivs om, README under
   "Vad en spelare ser", och CLAUDE.md under krönikan.

## Så blev steg 1

- `goldStory` i `guldbok.go` ger bokens stycken som `storyPart` med
  `del`: `in`, `mitt` för höjdpunkterna, `vag` för guldets väg och
  `slut`. `storyHighlights` i `berattelse.go` tar bara händelser där
  vandraren är `namn` eller står bland textens variabler (`involves`).
  Vikten för den första av sitt slag räknas i hela tornet, och texterna
  med `flera` ("Den natten vaknade ormen tre gånger") räknar också hela
  tornet.
- `guld` under varje slag i `spelkort.berattelse` säger vilka av
  guldbokens slag höjdpunkten redan berättar i samma runda: slaget med
  byte (`slag`, `slagen`), den dödes guld (`dod_guld`), löst guld
  (`lost`, `lost_orm`) och döden när den döda bar guld (`tappade`). För
  slaget och den dödes guld gäller det bara raden med samma motpart
  (`goldTold`): den som slog och blev slagen i samma runda har båda i
  boken. Fick tjuven mer än den döde bar säger höjdpunkten det också
  (`kronika_guld_kvar_mer`). Har
  allt guld redan berättats står inget stycke om guldets väg, och inte
  heller "Hen hittade aldrig något guld".
- `berattelse` i tillståndet, `storyIntro`, `storyEnd`, rubriken
  Berättelsen om vandringen och texterna `ber_in`, `ber_slut_*`,
  `ber_tyst` och `ber_tornet_vann` är borttagna. `antal` heter
  `per_vandrare` och är 4.
- Robotarna skriver bokens stycken som `GULDBOK namn del [kortets rubrik,
  runda]: text`, och webbläsarprovet kräver ett kort vid varje
  höjdpunkt i boken det öppnar.

## Så blev steg 2

- `chronicle` i `chronicle.go` sparar vilka som var inne i tornet
  (`inside`) när en händelse utan vandrare skrivs: en port som sluter sig
  (`kronika_port`) och tornets händelser (`kronika_handelse_*`).
  `involves` i `berattelse.go` tar med dem i böckerna hos dem, och de
  väger `tornet` (3) mindre där. En port (5, och 1 till för den första)
  blir då 3, och en av tornets händelser 0, så de tar bara en plats när
  vandraren har färre än fyra egna.
- Testet `TestStoryTowerEvents`: porten står hos den som var inne men
  inte hos den som redan hade gått ut, och fyra egna händelser som väger
  mer tar alla platserna.

## Att prova

- Ormens hög berättas både som höjdpunkt ("hade tagit 108 guld ur
  ormens hög") och i guldets väg ("tog tre nävar … 108 guld i allt").
  Ska högen hoppa över nävarna i guldets väg?
- Läses guldets väg bra efter höjdpunkterna, när den börjar om från en
  tidigare runda?
- Tornets händelser står hos alla som var inne, också "drog sig en
  varelse undan mitt i striden" hos den som inte var i striden. Ska de
  bara stå hos dem som var nära, eller hos dem som träffades
  (`hit` i `tornhandelser.go`)?
- Slutet hos vinnaren kan bli bara "Det räckte till plats 1 av 4."
  bredvid kortet Vinnaren. Räcker det?
