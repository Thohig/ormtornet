# Ändringar

Det som har ändrats i spelet, nyast först. README beskriver hur allt
fungerar. Här står vad som är nytt och vad det betyder för den som
spelar.

## 2026-12-26

### Tre fel kring utläggningen

Rättade efter ägarens klartecken, eftersom de rör utläggningen.

- **Salen efter ett versionsbyte:** den nya tornväktaren tog över tornen
  utan att fråga efter deras läge, så salen var tom i upp till fem
  sekunder, och ett Kliv in då öppnade ett nytt torn i stället för det
  som redan väntade. Nu frågar den genast (`adopt` i `vaktare_byte.go`).
- **Utläggningens väntan:** `deploy/ormtornet-deploy` väntade 15 sekunder
  på den nya versionen, men versionsbytet får ta upp till 52 när torn
  startar eller stängs just då. Då gav utläggningen upp och lade tillbaka
  den förra versionen mitt i bytet. Väntan är nu 60 sekunder, och slutar
  som förut så snart den nya versionen svarar.
- **En andra omladdning mitt i bytet** kunde döda den nya tornväktaren
  innan den hade börjat ta emot signaler, och med den alla torn. Den tar
  nu emot signalerna från början (`runVaktare` i `vaktare.go`).
- **`deploy/ormtornet.service`** har fått `KillMode=mixed`. Vid
  `systemctl stop` och `restart` fick varje torn annars två SIGTERM, en
  från systemd och en från tornväktaren, och den andra avslutar tornet
  genast utan stängningstiden.

Tornväktarens del följer med nästa utläggning. Skriptet och
tjänstefilen ligger på servern och byts bara när ägaren installerar dem
där (`deploy/installera.sh`, eller filerna för hand och `systemctl
daemon-reload`).

`TestVaktareReload` kontrollerar nu att tornet står i salen direkt efter
bytet. Skriptet är bara kontrollerat med `sh -n`, och tjänstefilen är
inte provad mot systemd; ingen av dem är körd på servern.

### Två småsaker i tornväktaren

- En förfrågan till ett torn kunde ha en kropp av vilken storlek som
  helst, som tornväktaren skickade vidare. Tornen läser inga kroppar, så
  högst 4 kB går nu vidare (`maxTowerBody` i `vaktare.go`).
- Utvecklingsläget (`go run .`) skrev sidorna till en ny tillfällig mapp
  vid varje start och tog aldrig bort den. Den tas nu bort när
  tornväktaren stängs med Ctrl+C (`OnClose` i `dev.go`).

Det här var det sista i genomgången efter buggar. Kvar, i väntan på
ägarens klartecken eftersom de rör utläggningen: att salen är tom i upp
till fem sekunder efter ett versionsbyte (`adopt` i `vaktare_byte.go`),
att `deploy/ormtornet-deploy` väntar kortare än versionsbytet får ta, och
att `deploy/ormtornet.service` saknar `KillMode=mixed`. Regelversionen är
inte uppräknad. Go-testerna, robotarna på båda språken och
webbläsarprovet gick igenom med allt på plats.

### Tre småfel i tornet och tornväktaren

- **Ormtjusaren**, som ormen inte skadar, fick läsa "Du får 0 sår" när
  ormen vaknade. Kortet säger nu att hen är oskadd, med två nya texter
  på svenska och engelska (`kastas_ut_oskadd` i `data/ormen.json`).
- **Rundans tid:** kom någon tillbaka från AI:n i samma ögonblick som
  rundans tid gick ut, avgjordes rundan genast med AI:ns drag fast hen
  just hade fått åtta sekunder. En tidtagare som har ersatts gör nu
  ingenting (`armTimer` i `game.go`).
- **Tornens nummer:** ett torn som fortfarande startade när dagen byttes
  kunde få samma nummer som nästa. Numret hålls nu upptaget medan tornet
  startar (`pickName` och `nameStarted` i `vaktare_nummer.go`).

Nya tester: `TestOrmtjusareWakeTextWithoutWounds` och tre rader i
`TestVaktarePickName`.

### Proven är skarpare

Tre av proven kunde gå igenom fast något var trasigt.

- **Webbläsarprovet** (`verktyg/webbprov.mjs`):
  - Ett torn som dog under provet skrevs bara som en rad, och provet
    slutade med "inga fynd". Nu är det ett fynd. Dör tornet redan i
    starten, som när porten är upptagen av ett kvarglömt torn, avbryts
    provet i stället för att köras mot det gamla.
  - Dör provet utanför vandringen, som när webbläsaren inte startar,
    stängs tornet ändå.
  - Datorns och den lilla datorns drag kontrolleras nu mot läget, som
    telefonens: en tangent eller ett klick som inte väljer draget är ett
    fynd.
  - Den lilla datorn och telefonen måste ha valt minst ett drag på en
    tangent vid en dörr. Förut föll de tyst tillbaka på tangentbordet
    och Vänta om tangenterna inte syntes.
- **Textkontrollen** (`verktyg/textkontroll.mjs`) prövade bara den första
  ettan i en text, så "Kraft +1 mot varelser i 1 rundor" gick igenom. Nu
  prövas varje. En text som bara är en platshållare eller ett värde som
  saknas kontrolleras också, fast den inte har något mellanslag.
- **Roboten** som fick nej av tornet hängde för alltid. Det löstes av att
  tornet stänger förbindelser utan vandrare efter 15 sekunder.

Webbläsarprovet gick igenom tre gånger på svenska och en på engelska
utan fynd, textkontrollens eget prov har tre nya fel som den hittar, och
robotarna spelade sex vandringar på varje språk utan misstänkta rader.

### Ljudet, zoomen och fyra småsaker i kartan

- **Ljudet:** medan webbläsaren spärrar ljudet, innan någon har tryckt,
  lades tornets dunk och andra ljud på hög och spelades alla på en gång
  vid första trycket. Nu hoppas de över så länge (`awake` och
  `heartbeat` i `web/audio.js`).
- **Zoomen:** långsam rullning på en styrplatta fastnade på de hela
  nivåerna Nära, Mellan och Långt, eftersom varje litet steg drogs
  tillbaka till nivån. Stegen läggs nu ihop (`zoomBy` i `web/map.js`).
- **Guldljuset** blixtrade i kammarens gamla rum när ormen vaknade och
  kammaren hade flyttat, och följde med till nästa torn. Det lyser nu
  bara när kammaren står på ens karta.
- **Kameran** gled in från förra tornets plats i den första bildrutan i
  ett nytt torn. Nu börjar den på rätt plats.
- **Skärpan** följer med när webbläsaren zoomas eller fönstret flyttas
  till en annan skärm; förut behövdes en omladdning.
- **Bildspärren** hoppade över varannan bildruta på skärmar med 70–75
  Hz. Gränsen är vidare.

De fyra sista är i `klient/src/karta.ts`, och `web/iso/iso.js` är byggd
om. Webbläsarprovet gav inga fynd. Ljudet i en spärrad webbläsare,
styrplattan och skärmar med annan takt går inte att prova här.

### Fyra småfel på spelarsidan

- **Tidigare rundor** stod kvar öppna med förra tornets rundor i nästa
  torn, när man lämnade mitt i vandringen (tornet stängde eller sa nej).
  De fälls nu ihop och töms när man lämnar tornet (`dropTower` i
  `web/app.js`).
- **Tangenter under ett kort som visas stort:** L, Z, K, T och ? gick
  igenom till spelet bakom kortet. Nu gör de ingenting medan kortet
  visas; pilarna, mellanslag, S, D och A lägger som förut undan kortet
  och väljs.
- **B under reprisen** öppnade boken ovanpå den. Nu gäller bara
  reprisens egna knappar (`web/bok.js`).
- **Namnen i färg** (`paintNames`) använde ett uttryck som Safari på iOS
  äldre än 16.4 inte kan, och där skrevs då varken rumskortet eller
  beskeden. Uttrycket är omskrivet utan det.

Provat i Chromium: efter att tornet stängde mitt i vandringen stod
Tidigare rundor hopfällda och tomma i nästa torn. Webbläsarprovet gav
inga fynd, och kortvisning och tangenter i `verktyg/klientjakt.mjs` gick
som förut. Äldre Safari finns inte här och är inte provad.

### Tornet tar bara emot sina egna namn

Sidan sparar namnet tornet gav i tolv timmar och skickar det till nästa
torn. Tornet tog namnet som det stod, och då kunde två vandrare få samma
förnamn, en engelsk spelare se sitt svenska tillnamn (Vindögd i stället
för Windeye), och en ändrad sida välja vilket namn som helst.

- `ownName` i `names.go` gör om namnet från sidan: ett av tornets namn
  med ledigt förnamn blir namnet med tillnamnet på båda språken, och
  allt annat ger ett lottat namn. Den som redan har en vandrare med
  namnet får som förut tillbaka den, med sitt märke.
- Robotarna (`verktyg/provspelare.mjs`) får nu också namn av tornet. De
  läser sitt namn ur läget, skriver det på en rad som börjar med `NAMN`
  och skickar det när de ansluter igen. Raderna i loggen börjar som förut
  med robotens eget namn. Förnamnen översätts inte, så roboten räknar
  inte Åsa som svenska bokstäver i en engelsk text.

Två nya tester, `TestOwnNameOnlyTowerNames` och
`TestJoinKeepsBothLanguages`. Robotarna spelade sex vandringar på varje
språk utan misstänkta rader och utan avbrott, och kom tillbaka till sina
vandrare efter att ha varit borta. Webbläsarprovet gav inga fynd, och
omladdning, flikar och avbrott i `verktyg/klientjakt.mjs` gick som
förut.

### Rumskortet börjar om när ljuset är tillbaka

Den som stod kvar i ett rum medan det var mörkt, eller föll ned i
källarvalven och kom tillbaka, fick rumskortet jämfört med det hen såg
innan: "Bo har gått" stod som en ändring just nu, fast Bo gick för flera
rundor sedan.

- När hen ser rummet igen börjar rumskortet om och säger det som syns
  nu (`stale` i `told`, `tellRoom` i `here.go`), som när man kommer in i
  ett känt rum.

Ett nytt test, `TestRoomBlockStartsOverAfterDark`. Texterna är inte
ändrade, så robotarna och webbläsarprovet är inte körda för det här
steget.

### Två texter som lovade för mycket

- **Guldboken** öppnade ibland vinnarens bok med att hen bar ut "mer än
  någon annan". Med två vinnare på samma summa stod det i bådas böcker,
  och stämde inte för någon. Nu står "och ingen bar ut mer", som stämmer
  också vid oavgjort (`gb_in_vinnare`).
- Den som fällde en annan vandrare fick läsa "Du tar allt som fanns i
  packningen", också när den fallna bar väskan med dubbel botten och
  hälften blev kvar i rummet. Nu står bara guldet man tar: "Du tar 20
  guld ur packningen" (`pvp_dodar`).

Båda är ändrade på svenska och engelska. Robotarna spelade fyra
vandringar på varje språk utan misstänkta rader och utan avbrott, med
alla rättningar från i dag. Webbläsarprovet är inte kört för de här två
texterna.

### Din vandring har korten också från rundorna man var borta

En människa som tappade förbindelsen, eller som AI:n tog över, fick
rundorna i Din vandring med märket "tornet styrde" men utan korten:
fällan, varelsen, föremålet och näven saknades. De två rundorna innan
AI:n tar över saknades helt.

- Tornet hoppade över korten för alla utan förbindelse. Det var tänkt
  för AI-vandrarna, men träffade också människan som var borta. Nu
  skiljer `human` i `game.go` på dem: en människas vandrare får sina
  kort och rundor också när hon är borta (`addCard` och `journeyCard` i
  `spelkort.go`, `snapshot` i `summary.go`).
- Det syns när man kommer tillbaka, i Tidigare rundor, och i slutet
  under Hela vandringen.

Ett nytt test, `TestAbsentHumanKeepsCards`. Texterna och spelarsidan är
inte ändrade, så robotarna och webbläsarprovet är inte körda.

### I mörkret får man inte veta vem som står i rummet

Den som stod i mörkret såg inte de andra på kartan, men läget som tornet
skickade sa ändå att det gick att strida och vem tornet skulle välja,
med namn. En AI-vandrare i mörkret anföll också den hon inte såg.

- Läget till den som är i mörkret säger inte längre att någon står där
  eller vem (`stateFor` i `game.go`), som rumskortet redan teg om
  (`meetIfNew`).
- AI:n väljer ingen motståndare i mörkret (`botFoe` i `pvp.go`, `botHunt`
  i `ai_blick.go`).
- Reglerna är som förut: den som slår i mörkret (A) träffar den tornet
  väljer, om någon står där, och den som ser kan slå den som inte ser.

Ett nytt test, `TestDarkHidesTheFoe`. Texterna och spelarsidan är inte
ändrade, så robotarna och webbläsarprovet är inte körda.

### Solen räknas rätt när den slutar sjunka fortare

Solen sjunker två handsbredder när minst hälften är ute eller döda. När
Tornet drar tillbaka förde in någon igen sjönk solen åter ett steg, men
tornet räknade resten av vandringen som om den sjönk två: AI-vandrarna
gick ut för tidigt, ett nytt Tornet drar tillbaka nekades för tidigt,
och kortet om ljuset i rummens lek räknade fel.

- `sunStep` i `game.go` släcker nu `sunFaster` när villkoret inte längre
  gäller, så `sunRoundsLeft` räknar med ett steg igen.
- Blir hälften borta en gång till får de som är inne kortet om solen på
  nytt. Det finns ingen text som säger att solen har saktat in.

Ett nytt test, `TestSunFasterEndsWhenSomeoneReturns`. Texterna och
spelarsidan är inte ändrade, så robotarna och webbläsarprovet är inte
körda.

### Båda håller sig till samma motståndare efter en ömsesidig strid

När två vandrare slog mot varandra mindes tornet bara för den ena att
hen hade blivit anfallen: den som råkade stå sist i rundans ordning.
Stod en tredje vandrare i rummet kunde den andra nästa runda få hen som
motståndare, på motståndarkortet och i sitt anfall, fast hen bara stod
bredvid.

- Nu räknas båda som anfallna (`resolveFights` i `pvp.go`), så tornet
  håller båda vid varandra nästa runda. Pilgrimen, som aldrig slår,
  räknas som förut inte som den som anföll.

Ett nytt test, `TestMutualFightKeepsBothFoes`, går igenom båda
ordningarna. Regeln gäller bara strider mellan vandrare med en tredje i
rummet, och texterna och spelarsidan är inte ändrade, så robotarna och
webbläsarprovet är inte körda.

### Tomma förbindelser låser inte ett torn

Tornväktaren släpper in högst 30 förbindelser i ett torn, och räknade
också dem som aldrig gick in. Den som bara öppnade förbindelser från ett
par adresser kunde fylla tornet, och då fick alla andra nej, också den
som behövde ansluta igen mitt i vandringen.

- Tornet stänger nu en förbindelse som inte har någon vandrare efter 15
  sekunder, och håller högst åtta sådana: kommer en till får den äldsta
  ge plats (`admit`, `joinWait` och `maxWaiting` i `game.go`). Med åtta
  vandrare blir det högst sexton förbindelser, så gränsen på 30 nås inte.
- För den som spelar är inget annorlunda. Sidan går in genast när den
  har anslutit, och stänger själv efter ett nej.
- En robot som får nej av tornet blir nu frånkopplad efter 15 sekunder i
  stället för att stå kvar för alltid.

Provat mot en tornväktare på den egna datorn: av 30 tomma förbindelser
stod åtta kvar och ingen efter 15 sekunder, och spelaren som laddade om
sidan under tiden kom tillbaka till sin vandrare. Förut stod de kvar så
länge de ville. Webbläsarprovet gav en gång två fynd, att raden med
spelkort låg över tangenterna ArrowUp och ArrowRight vid dörren i runda
8 på den lilla datorn, och inga fynd de två gånger det kördes om. Det
rör inte förbindelserna och är inte undersökt. Robotarna är inte körda.

### Enter efter ett klick är Redo igen

Klickade man på en knapp och tryckte sedan Enter eller mellanslag trycktes
knappen en gång till, i stället för att Enter betydde Redo eller Till
salen: ett klick på Önska och sedan Enter tog bort önskan. Samma sak
gällde − och + för AI-rösten, raderna i salen och knapparna i slutet.

- Sidan tog reda på om knappen hade fått fokus med Tab genom att fråga
  efter `:focus-visible`, men webbläsaren räknar fokus som synligt så
  snart en tangent trycks. Nu minns sidan själv knappen som fick fokus av
  ett klick eller ett tryck (`clickedButton` och `tabbedButton` i
  `web/app.js`): den släpper fokus och trycks inte igen, och Enter är
  Redo eller Till salen. Mellanslag gör som förut ingenting utanför
  vandringen.
- En knapp man har gått till med Tab trycks som förut av Enter och
  mellanslag. Introt gör likadant med boken och språket.

Provat i Chromium mot den gamla och den nya sidan: efter ett klick på
Önska skickade Enter förut att önskan togs bort, och nu Redo.
Webbläsarprovet gav inga fynd, och fallen enter och tangenter i
`verktyg/klientjakt.mjs` gick som förut. Firefox och Safari är inte
provade.

### Spelskärmen låser sig inte när tornet försvinner

Försvann tornet mitt i vandringen utan att hinna säga att det stängde,
som när det dog eller när telefonen sov förbi stängningen, stod
spelskärmen kvar med "förbindelsen bröts, försöker igen" för alltid,
utan väg till salen. Bara en omladdning hjälpte.

- När tornväktaren svarar att tornet inte finns längre slutar sidan
  försöka (`towerSeen` i `web/natet.js`, `ws.onclose` i `web/app.js`)
  och gör som när tornet stänger: under vandringen skärmen "Tornet har
  stängt. Vandringen är över." med Tillbaka till salen, och i lobbyn
  salen med ett besked. Tornets dunk tystnar.

Provat genom att döda ett torn i runda 1: skärmen med Tillbaka stod där
inom tre sekunder. Webbläsarprovet gav första gången samma fynd som
tidigare i dag, att ett tryck på telefonen inte valde draget W i runda 8
(draget var E), och inga fynd när det kördes om. Det fyndet fanns före
ändringen och är fortfarande inte undersökt.

### Bara man själv får tillbaka sin vandrare

Den som tappade förbindelsen under vandringen kunde bli av med sin
vandrare: tornet gav tillbaka henne till den som skickade hennes namn,
och namnen syns för alla i lobbyn och i slutet. Den riktiga spelaren
fick sedan "Vandringen har redan börjat" och stod utanför.

- Webbläsaren har nu ett eget hemligt märke, sparat bredvid namnet, som
  följer med när sidan ansluter (`marke` i `join`, `browserMark` i
  `web/app.js`). Vandraren minns märket hon skapades med, och bara
  samma märke får henne tillbaka (`ownMark` i `game.go`). En annan som
  skickar namnet får ett eget namn, och under vandringen nej.
- För den som spelar är inget annorlunda: omladdning, ett nätavbrott och
  att komma tillbaka från AI:n fungerar som förut i samma webbläsare.
  Den som byter webbläsare eller rensar dess minne mitt i vandringen
  kommer inte tillbaka till sin vandrare.
- En klient som inte skickar något märke (robotarna) får som förut
  tillbaka en vandrare som skapades utan märke.

Felet hittades i en genomgång av koden efter buggar. Webbläsarprovet gav
inga fynd, och avbrott, omladdning och flikar i `verktyg/klientjakt.mjs`
gick som förut. Robotarna är inte körda; de skickar inget märke.

### Två boktexter och gamla kommentarer rättade

- **Vandrarens bok** sa om serpentkortet där ormen rör sig att alla i
  tornet märker det. Det gör bara de som står i kammaren, och så står
  det nu.
- Boken sa om en varelse att ingen vandrar mer. Två andra vandrar
  oftare; nu står att den vandrar ofta.
- Händelserna mellan vandrarna är fem (kistan med två lås är ett kort i
  rummens lek): rättat i CLAUDE.md och i kommentaren i
  `vandrarhandelser.go`. Kommentaren i `data/handelser.json` nämner inte
  längre guldet ur sprickan, kistan och källan som händelser.
- Kommentaren i `pvp.go` beskrev parering och undanmanöver, och
  annalerna stod som "per svårighet" i `vaktare_annaler.go` och
  `docs/niva4.md`; det är en lista för veckan och en för alltid.

Robotarna spelade fyra vandringar utan misstänkta rader. Webbläsarprovet
gav första gången fyndet att ett tryck på telefonen inte valde draget W
i runda 8 (draget var E), och inga fynd när det kördes om. Det rör inte
texterna och är inte undersökt.

### Vänta står som mellanslag i texterna

Den torra nischen och gillret sa att man väntar med (V), men tangenten
är mellanslag och V gör ingenting. Nu står (mellanslag) och (space) på
kortet för nischen, i rummets text, på rumskortet och i gillrets
beskrivning, på båda språken.

Robotarna spelade sexton vandringar, åtta på varje språk, utan misstänkta
rader. Webbläsarprovet gav inga fynd på engelska. På svenska gav det
första gången fyndet att raden med spelkort låg över en tangent vid
dörren i runda 8 på den stora datorn, och inga fynd när det kördes om.
Det är felet från 2026-12-23 som `trimRow` skulle ta bort; det kommer
alltså fortfarande ibland.

### Den tekniska dokumentationen stämmer med koden

README och innehållslistan är jämförda med filerna som finns. Inget i
spelet är ändrat.

- **Structure i README** har filerna som saknades: tornväktarens delar
  (`vaktare.go`, salen, Kliv in, numren, utfallen, versionsbytet och
  mätningen), tornet i molnläge (`moln.go`, `utfall.go`), takten,
  versionen och regelversionen, lobbyn, önskan, namnen, fröet man röstar
  om, händelserna, den dödes guld, gillret, `spelaom.go`, mappen
  `deploy/`, molnprovet, trailerns verktyg, `modeller/`, figurerna i
  `web/iso/modeller/`, `web/trailer.js` och resten av `klient/src/`.
  `classes.go` har inte längre klassvalet, och `items.go` står en gång.
- **Flaggorna**: `-tornnamn`, som tornväktaren ger tornen, och förvalet
  för `-uttag`.
- **Datafilerna**: `namn.json`.
- **`docs/README.md`**: trailern står med, figurerna ur Blender och
  vandrarnas grafik står som byggda (där stod "Nothing is built").
- **`docs/server.md`** räknar upp salens, annalernas och reprisernas
  vägar i tabellen över vad tornväktaren gör, och kommentaren överst i
  `vaktare.go` likaså.
- **`docs/trailer.md`** säger att alla fyra stegen är byggda.

### Resten av README jämförd med koden

Avsnitten om spelet i README är lästa mot koden och `data/`, och det som
inte längre stämde är rättat. Det mesta gällde det som ändrades med bara
det egna och rummens lek.

- **Det som händer i andra rum**: README sa att man hör porten gnissla,
  skriket och var någon föll, att varelser hörs genom väggen och att
  AI-spelarna hör ormen och mynten. Inget av det finns; AI:n går efter
  värmen. Den döda ser ingenting av tornet medan hen väntar.
- **Händelserna**: guldet ur sprickan och packningen är borta, och källan
  och kistan med två lås är kort i rummens lek. Händelserna mellan
  vandrarna är fem, och ormens blick är en egen händelse.
- **Svårigheten**: andelen fällor är 25, 32, 36 och 43 %, inte 35 till
  60. Ingen får veta svårigheten när vandringen börjar; den står i lobbyn.
- **Liven**: ingen klass ger fler liv; Legoknekten har 7.
- **Föremålen**: ormens skinn står bland de förbannade.
- **Skärmen**: lobbyn står i salen och har ingen översta rad, rundans två
  nästa kort står i raden, kortet ligger kvar längre med fler kort, och
  tangenterna T, B och ? står i tabellen. Rummen vid portarna får varken
  fälla eller varelse ur leken (`trygg_vid_porten` finns inte).
- **Annalerna** har en lista för veckan och en för alltid, inte en per
  svårighet.
- **Licence**: figurerna är gjorda i Blender, inspirerade av KayKit.

## 2026-12-23

### Det som ligger öppet står i att-gora.md

Det som inte är provat, mobilvyns kända småsaker, två frågor om hur det
ska vara och det som aldrig blev belagt i buggjakten står under "Kvar
efter buggjakten och mobilvyn" i [att-gora.md](att-gora.md). Inget där
är bestämt.

### Raden med spelkort krymper när tangenterna hamnar under den

Raden till vänster om spelkortet mättes bara när den ritades. Kartan
flyttar sig efter draget, och nästa rum kan ha tangenterna vid dörrarna
längre ut, så raden kunde ligga över en tangent ändå. Nu ser sidan efter
fyra gånger i sekunden medan raden står uppe, och korten som inte längre
ryms blir minikort (`trimRow` i `web/app.js`). Raden växer inte tillbaka.
Felet fällde webbläsarprovet i Kontroll en gång (runda 8 på den stora
datorn) och kom då och då här.

Webbläsarprovet på telefonen gav fyndet "skivans knapp fällde inte ned
skivan" i Kontroll när vandringen tog slut mitt i kontrollen och ett kort
låg över knappen. Det är nu en OBS-rad och inget fynd, som provets andra
tryck som inte går fram.

Provet med två fingrar bedömer bara zoomen medan vandringen pågår. Tar
den slut mitt i ligger slutets kort över kartan och hela sidan zoomas;
det blir en OBS-rad, och sidans zoom nollställs så att provets följande
tryck träffar. Förut stod sidan kvar inzoomad, och provet gav fem fynd på
telefonen i Kontroll.

### Molnprovet säger till när något gick fel

Sex fynd i `verktyg/molnprov.mjs` ur buggjakten
([provspel-2026-12-22-2.md](provspel/provspel-2026-12-22-2.md)) är
rättade:

- **Slutkoden** är 0 och sista raden `LYCKAT` bara när allt gick. Annars
  står `MISSLYCKAT` med skälen och koden är 1: ett torn som inte
  öppnades, en robot som bröts, en misstänkt rad, ett fel från tornet,
  ett kliv in som misslyckades, en repris som inte gick att hämta, ingen
  vandring klar eller tiden ute.
- **Kliv in mot en full tornväktare** säger att det är fullt och vad man
  ändrar, och räknas som ett skäl.
- **Tornen**: provet kan inte stänga dem, men det väntar `--vanta`
  sekunder (30) på att de stänger och säger hur många som står kvar.
  Adresserna är nya för varje körning, så gränserna per adress slår inte
  till i nästa. README och `docs/server.md` startar tornväktaren med
  `-autostopp 15s`.
- **Robotarna stoppas** när tiden tar slut eller provet avbryts.
- **Vartannat torn spelas på engelska** också av roboten
  (`ORMTORNET_SPRAK`).
- **`--loggar`** med en mapp som har gamla loggar räknar bara den här
  körningens.

Den som kliver in väntar nu en stund på sällskap (`ORMTORNET_ANTAL`), och
en som ändå kommer fram efter att vandringen har börjat räknas för sig
("Kom för sent till sitt torn") och ger inte kod 1: det är en kapplöpning
i provet.

Provat mot en tornväktare på den egna datorn: fyra torn och tre som klev
in gav `LYCKAT` och kod 0, med engelska rader i de engelska tornens
loggar och alla torn stängda efteråt; en körning där tiden tog slut gav
`MISSLYCKAT`, kod 1 och inga robotar kvar. Den första körningen gav
`MISSLYCKAT` för en som kom för sent, vilket ledde till väntan på
sällskap. Inte kört: kliv in mot en full tornväktare, och 20 torn.

### Tidigare rundor: rubriken under korten syns på datorn

Rubriken under korten i **Tidigare rundor** i vandringspanelen är mörk
mot det ljusa kortet, som i krönikan; förut ärvde den panelens ljusa
färg på datorn och var svår att läsa. Regeln för krönikans bildtext
gäller nu båda (`#chron .kortlek figcaption, #logJourney .kortlek
figcaption` i `web/style.css`), och mobilvyns egen kopia är borta.
Sett på bild på datorn (1440 × 900, webbläsarprovet) och på en
telefonstor skärm (390 × 844); krönikans regel är oförändrad.

### Mobilvyn, steg 5: en telefon i webbläsarprovet

Webbläsarprovet spelar vandringen i tre webbläsare: de två datorerna
och en **telefon** (390 × 844, pekskärm), som går in från salen och
spelar med tryck på pilarna vid dörrarna och på pekknapparna, aldrig
med tangenter ([mobilvyn.md](mobilvyn.md), README "The browser test").
Den provar också styrningen (som inte får räkna upp tangenter), två
fingrar som zoomar kartan, skivan, Tidigare rundor och hela slutet till
salen. Nya fynd på telefonen: en pil eller en pekknapp som är för liten
för ett finger, ett tryck som inte väljer något drag, och en saknad
Vänta.

Därmed är mobilvyns fem steg byggda. Alla nya texter står på båda
språken.

Provet hittade en sak på spelarsidan, som är rättad: på telefonen kunde
**motståndarkortet** ligga över pilen vid en dörr, så att man inte kunde
gå ut ur en strid åt det hållet. Pilarna står nu över kortet på en smal
skärm, och döljs när skivan är uppdragen. Den engelska raden om pilarna
i styrningen heter "The arrows" (`hjalp_ga_pek`).

Provat: webbläsarprovet med telefonen gick utan fynd fyra gånger, två
på svenska och två på engelska, efter de sista ändringarna; telefonen
valde två till fem drag med tryck per vandring. Tre körningar innan dess
gav fynd som alla är åtgärdade: den engelska rubriken, och två ställen
där provet självt inte tålde att vandringen tog slut mitt i telefonens
kontroller. `go test ./...`, `-kontrollera` och salens prov går igenom.

Inte belagt: att pilen syns och går att trycka på över motståndarkortet
är inte sett på bild efter rättningen, bara att provet inte längre
hindras. Knapparna Ta skatt, Bänd, Ta mynten, Göm guld och Dra tillbaka
har inte kommit upp i någon provad vandring. Allt är provat i Chromium
som härmar en telefon, inte på en riktig telefon, och inte i Safari.

### Mobilvyn, steg 4: korten, boken och slutet

Det som ligger över och efter spelet passar en stående telefon
([mobilvyn.md](mobilvyn.md)):

- **Kortvisningen** och **det stora kortet** är bredare och har större
  text, och minikorten på spelkortet går att träffa med ett finger.
- **Vandrarens bok** fyller skärmen, med flikarna i en rad som rullar i
  sidled och korten i en kolumn.
- **Slutet:** knapparna i krönikan och guldboken är stora nog för ett
  finger, och **Till salen** ligger kvar i nederkanten medan man rullar.
- **Reprisen** och sidan med en delad repris fyller skärmen och har
  större knappar.
- På spelskärmen är frågetecknet, zoomen, skivans knapp och Tidigare
  rundor större, och rubrikerna under korten i Tidigare rundor syns.

Nya texter på båda språken: `slut_till_salen_pek` och
`slut_nytt_torn_pek`, som säger "Tryck på Till salen" i stället för
"Enter" på en pekskärm. Datorn är oförändrad.

Provat på en telefonstor pekskärm (390 × 844) på svenska och engelska
med ett eget skript som öppnade boken och alla dess flikar i salen och
under vandringen, klasskortet, ett minikort i kortvisningen, Tidigare
rundor, epilogen, placeringen, guldboken, Runda för runda, Hela
vandringen, reprisen, en delad repris på `repris.html` och Till salen.
Ingen sida var bredare än skärmen, varje lager gick att stänga med ett
tryck, och inga skriptfel kom. Samma väg på datorn (1440 × 900) gav
samma bilder som förut. Uppvaknandet som stort kort kom inte upp i de
korta vandringarna och är inte sett på telefonen; kortet delar stil med
de stora kort som är sedda.

`go test ./...`, `-kontrollera`, salens prov och webbläsarprovet på
datorns två skärmar gick utan fynd, på svenska och engelska.

Sett på vägen, inte rättat: på datorn är rubriken under korten i
Tidigare rundor ljus mot ljust och svår att läsa.

### Mobilvyn, steg 3: pekstyrningen

Det går att spela med fingret ([mobilvyn.md](mobilvyn.md)):

- **Pilarna vid dörrarna** är stora nog för ett finger (44 punkter) på en
  smal skärm och på en pekskärm, och flyttas isär i stället för att
  krympa när rummet är litet på skärmen.
- **Pekknapparna** står nere till höger på kartan, ovanför skivan: Vänta
  (Håll garden i strid), Anfall i strid, Drick med en dryck, Ta skatt i
  kammaren (och Bänd, Ta mynten, Göm guld och Ta fram guldet där det
  går) och Dra tillbaka. Det valda draget lyser.
- **Två fingrar** zoomar kartan steglöst.
- **Styrningen** bakom frågetecknet säger vad man trycker på i stället
  för tangenterna, och läget säger "Tryck på Ta skatt" i stället för
  "Tryck S".
- **Varningen** om att spelet fungerar bäst på en dator är borta från
  introt och salen (`telefon_varning`).

Nya texter på båda språken: `hjalp_*_pek` (nio rader), `tryck_knapp`,
`pek_rad`, `pek_vanta`, `pek_garden`, `pek_anfall`, `pek_drick`,
`pek_ta`, `pek_kista`, `pek_skal`, `pek_gom` och `pek_gom_ditt`. Datorn
är oförändrad: reglerna gäller en skärm som är högst 700 punkter bred
eller en pekskärm.

Provat på en telefonstor pekskärm (390 × 844) på svenska och engelska:
vandraren gick med tryck på pilarna, väntade och höll garden med
knapparna, och två fingrar zoomade från Nära till Långt och tillbaka.
En bred pekskärm (1024 × 768) och datorn (1440 × 900) är provade med
bilder. Inte provat på en riktig telefon, och inte i kammaren, vid
kistan eller med Dra tillbaka: de knapparna är bara lästa i koden.

`go test ./...`, `-kontrollera` och salens prov går igenom.
Webbläsarprovet på datorns två skärmar gick utan fynd tre gånger av
fyra (en gång på engelska, tre på svenska). Den fjärde gav fyndet att
raden med spelkort låg över en tangent vid en dörr; samma fynd kom i två
körningar av två med koden före steget, så det hör inte till
pekstyrningen och är inte rättat här.

### Mobilvyn, steg 2: spelskärmen

Spelskärmen har en layout för en stående telefon
([mobilvyn.md](mobilvyn.md)):

- **Tecknen** och väskan står som en rad över kartans överkant, och
  översta raden är en enda rad.
- **Vandringspanelen** är en skiva över nederkanten: hopfälld visar den
  nuet och rummets första rader, och knappen "mer" drar upp den.
- **Spelkortet** står uppe till höger, ett i taget. **Zoomen** står uppe
  till vänster, med knappen Karta för **minikartan**, som är dold från
  början.
- Kartan börjar på Nära, och styrningen öppnas inte av sig själv.

Nya texter på båda språken: `zoom_minikarta`, `skiva_mer` och
`skiva_mindre`. Datorn är oförändrad; reglerna gäller en skärm som är
högst 700 punkter bred. Det går ännu inte att spela med fingret: pilarna
vid dörrarna är små, och vänta, anfall och drick kräver tangentbord. Det
är steg 3.

Provat med bilder på 390 × 844 och på 1440 × 900; `go test ./...` går
igenom och webbläsarprovet gick utan fynd på svenska. Provets klick på
introt väntar inte längre en halv minut på en knapp som redan är borta
(`verktyg/webbprov.mjs`); det fällde två körningar på en belastad dator.

## 2026-12-22

### Mobilvyn, steg 1: introt, salen och lobbyn

Spelet får en vy för en stående telefon, i fem steg
([mobilvyn.md](mobilvyn.md)). Det första är byggt:

- **Språket och ljudet** står på en rad överst på en smal skärm.
- **Introt** har en knapp som är stor nog för ett finger, och säger
  "tryck för att höra stormen" på en pekskärm (`intro_ljud_tryck`, på
  båda språken).
- **Salen** står i en kolumn, och tornet man väljer rullas fram.
- **Lobbyn** står överst när man är i ett torn, med klasskorten i två
  rader om tre, större knappar och Redo kvar i nederkanten.

Provat på en telefonstor skärm (390 × 844) med bilder av introt, salen,
ett valt torn och lobbyn; `go test ./...` och salens prov går igenom.
Webbläsarprovet på datorns skärmar gick inte att få rent i kväll: två
körningar föll på tidsgränser medan datorn hade belastning 36 av annat
arbete. Bilden från den ena visar datorns lobby som förut.

Före mobilvyn spelade fyra robotar tio vandringar var på grenen, två på
svenska och två på engelska: 40 vandringar utan misstänkta rader, utan
avbrutna robotar och utan fel i tornens loggar.

Datorn är oförändrad: reglerna gäller en skärm som är högst 700 punkter
bred. Själva spelet går ännu inte att spela med fingret, och varningen
på introt och i salen står kvar till steg 3.

### Utläggningen startar en tornväktare som har stannat

Fynd 2 och 3 ur
[provspel/provspel-2026-12-22-3.md](provspel/provspel-2026-12-22-3.md),
i `deploy/ormtornet-deploy` efter ägarens klartecken:

- **Samma version igen, och tornväktaren går inte:** skriptet startar
  den och väntar på att den svarar. Förut sa det "oförändrad" och lät den
  ligga nere. Går den, händer ingenting, som förut.
- **Väntan på den nya versionen** är högst 15 sekunder på klockan. Förut
  räknades femton försök, och med en hälsa som hängde blev det 50
  sekunder.

Provat mot en tillfällig mapp med låtsad hälsa och `systemctl`: första
utläggningen, samma version med en tornväktare som går, som är nere och
som inte går att starta (fel efter 15 sekunder), en ny version, och en ny
version där hälsan hänger (tillbaka till den förra). Ändringen gäller
först när filen ligger på servern, som byts med `deploy/installera.sh`.
Servern är inte rörd.

### Genomgången av det som var kvar

Det som stod som inte belagt eller inte läst efter buggjakten:

- **Raden med spelkort** tappade ett kort när fönstret ändrade storlek
  medan raden stod uppe och ett kort till lades i den. Felet kom med
  `rowSize` tidigare i dag. Raden räknar nu med det antal den ritades med
  (`rowShown` i `web/app.js`).
- **Zoomen Allt** visar allt man känner till. Förut följde kartan
  vandraren också där, så att bortre delen av tornet hamnade utanför
  bilden när man stod i kanten, till exempel vid sin port
  (`focusRoom` i `web/map.js`). Kartan ritas då som när den inte följer
  någon, utan mörkret kring ens eget ljus.
- **Nedräkningen i salen** visade upp till fem sekunder för mycket,
  eftersom tornväktaren frågar tornen var femte sekund. Den räknas nu om
  från lägets ålder (`startsInNow` i `vaktare_salen.go`).
- **Molnprovets kommandon** i README och `docs/server.md` hade kvar
  `--ai`, som inte finns, och gick inte att köra.
- **Webbläsarprovet** ger inte längre ett fynd när vandringen tar slut
  medan Tidigare rundor är utfällda.

Återskapat men inte rättat: kortet Dina steg igen visas aldrig i ett torn
där alla andra är AI-spelare, och klasskortet bland tecknen håller
tillbaka rundans kort i tolv sekunder. Sex fynd till i molnprovet är
följda i koden men inte körda
([provspel/provspel-2026-12-22-2.md](provspel/provspel-2026-12-22-2.md)).

Provskriptet för kantfallen på spelarsidan ligger nu i repot,
`verktyg/klientjakt.mjs`: det skriver iakttagelser att läsa för hand och
hör inte till Kontroll.

Tangenterna är provade i WebKit, Safaris motor: Enter hela vägen in,
Redo efter språkknappen, och ett drag efter ett musklick på en knapp.
Firefox gick inte att starta i provmiljön.

### Åtta fynd till på spelarsidan

Fynd 5–10 och 12 ur
[provspel/provspel-2026-12-22.md](provspel/provspel-2026-12-22.md):

- **Ett torn som stänger medan man står i lobbyn** (eller i slutet i
  salen): man lämnar tornet och står i salen med beskedet "Tornet har
  stängt. Välj ett annat eller starta ett nytt." Förut stod lobbyn kvar
  med en Redo som inget gjorde, och språkknappen bytte ingenting.
- **Varningen om att tornet stänger** tas bort ur lobbyns rader när någon
  gör något (inom en kvart minut, när tornet ser efter nästa gång), och
  står aldrig två gånger.
- **Språkbytet i lobbyn:** hälsningen kommer igen på det nya språket och
  ersätter raderna på det gamla (`setLang` och `greet` i `game.go`), och
  knappen behåller inte fokus, så Enter efteråt är Redo.
- **Starta ett nytt torn** ger upp efter 15 sekunder och säger att tornet
  inte kunde öppnas, i stället för att låsa salens knappar. Frågan om
  introt till ett torn har fått en gräns på 10 sekunder.
- **"Inga torn står i dimman"** visas först när salen har fått ett svar
  som säger det.
- **Ett drag medan ett kort visas stort** lägger undan kortet, så att man
  ser att draget valdes. B lägger undan kortet innan boken öppnas.
- **En varelse i rummet med kistan med två lås** står bredvid kistan,
  inte i den (`VARELSE_KISTA` i `klient/src/karta.ts`; `web/iso/iso.js`
  är ombyggd).

Provat i en webbläsare med samma fall som hittade felen, med ett nytt
Go-prov för hälsningen, och `go test ./...` går igenom. Webbläsarprovet
gick utan fynd på svenska; på engelska gav det åter "knappen Dölj
rundorna gick inte att klicka på; #kortvisning låg över", som har kommit
då och då hela dagen när datorn är belastad, också före ändringarna.

Fynd 11, tangenterna vid dörrarna efter att fönstret ändrat storlek, är
inte rättat: det är troligen provets långsamma webbläsare och inget fel.
Fynd 9 var delvis fel beskrivet i rapporten (draget valdes, bakom
kortet); rapporten är rättad.

### Utläggningen startar inte om tornväktaren för ett trögt svar

`deploy/ormtornet-deploy`, efter ägarens klartecken (fynd 1 i
[provspel/provspel-2026-12-22-3.md](provspel/provspel-2026-12-22-3.md)).
En omstart stoppar alla torn, så den görs nu bara när tjänsten inte går
(`systemctl is-active`) eller går men inte svarar på hälsan på tre försök
om fem sekunder. Förut räckte ett svar som tog över två sekunder.

Provat mot en tillfällig mapp med låtsad hälsa och `systemctl`: första
utläggningen startar tjänsten, ett svar efter tre eller sju sekunder ger
omladdning, och en tjänst som aldrig svarar startas om.

**Gäller först när filen ligger på servern.** Skriptet där byts med
`deploy/installera.sh`, som ägaren kör; servern är inte rörd.

### Den andra buggjakten: deploy (rapport, inget ändrat)

Inget är ändrat och servern är inte rörd. `deploy/` är läst, och
utläggningsskriptet är kört mot en tillfällig mapp. Tre fynd står i
[provspel/provspel-2026-12-22-3.md](provspel/provspel-2026-12-22-3.md):

- Svarar tornväktaren trögt en enda gång när utläggningen frågar startas
  den om i stället för att laddas om, och då stoppas alla torn.
- Samma version igen startar inte en tornväktare som är nere.
- Väntan på den nya versionen kan bli 50 sekunder, inte 15 som det står.

Filerna i `deploy/` ändras bara efter ägarens klartecken. Buggjakten är
därmed klar i alla tre delarna.

### Fem fel ur verktygens buggjakt rättade

Fynden står i
[provspel/provspel-2026-12-22-2.md](provspel/provspel-2026-12-22-2.md).

- **Tillståndskorten med en runda kvar** säger nu "i 1 runda till" och
  "for 1 more round": ormens blick, det klingande guldet, skinnets värme
  och den slipade eggen har fått en egen form för en runda
  (`tecken_blick_en` med flera, på båda språken).
- **En robot vars torn dör** skriver en rad som börjar med `AVBRUTEN` och
  avslutar med kod 1. Sammanfattningen räknar raderna.
- **Webbläsarprovet** trycker igen på introt om första trycket bara
  frågade om molnet, så det stannar inte där när tornväktaren svarar
  trögt.
- **Textkontrollen** larmar inte längre på "Kraft +1 mot varelser": en
  preposition mellan ettan och pluralordet hör inte till talet.
- **Sammanfattningen** går också i en mapp med mellanslag i namnet.

### Den andra buggjakten: verktygen (rapport, inget ändrat)

Inget i spelet är ändrat. Fem fynd i `verktyg/` är återskapade och står i
[provspel/provspel-2026-12-22-2.md](provspel/provspel-2026-12-22-2.md).
Ett av dem är ett fel i spelet som proven inte ser:

- **Tillståndskorten säger "i 1 rundor till"** (och "for 1 more rounds")
  när ormens blick, det klingande guldet, skinnets värme eller den
  slipade eggen har en runda kvar.
- En robot vars torn dör avslutar med kod 0, som om provet gick bra.
- Webbläsarprovet stannar på introt om tornväktaren svarar trögt, vilket
  förklarar dagens körningar som stannade där.
- Textkontrollen larmar på glödmaskens "Kraft +1 mot varelser".
- Sammanfattningen går inte i en mapp med mellanslag i namnet.

**Webbläsarprovet efter de fyra rättningarna på spelarsidan** gick utan
fynd på engelska och, i den andra körningen, på svenska. Den första
svenska gav två tidsberoende fynd (nuet under utfällda rundor och en
kortvisning som låg över), samma som kom före rättningarna när datorn var
belastad. `deploy/` återstår.

### Fyra fel på spelarsidan rättade

De fyra största fynden ur den andra buggjakten
([provspel/provspel-2026-12-22.md](provspel/provspel-2026-12-22.md)):

- **Tornet stänger under vandringen.** Den som står i vandringen får nu
  skärmen "Tornet har stängt. Vandringen är över." med knappen Tillbaka,
  som leder till salen. Förut stod kartan kvar utan väg ut
  (`closedMidWalk` i `web/app.js`, texten `anslutning_stangt_vandring` på
  båda språken).
- **Klasskortet i lobbyn.** Ett kort som visas stort läggs undan när
  vandringen börjar, så att inträdeskortet syns (`showPhase`).
- **Minikartan.** Ett klick på ett rum byter zoomen varje gång, 12 av
  12 i provet mot 0–1 förut. Klicken tas av rutan och inte av rummen,
  som byggs om hela tiden (`web/style.css`).
- **Ditt torn i salen.** Ett torn står som "du vandrade här" först när
  det har släppt in en, och glöms om det säger nej (`inne` och `glom` i
  `web/natet.js`).

Provat i en webbläsare med samma fall som hittade felen, och
`go test ./...` går igenom. Webbläsarprovet gav inget rent svar: tre
körningar föll på olika tidsberoende ställen medan datorn var hårt
belastad av annat arbete, som tidigare under dagen.

### Den andra buggjakten: klienten (rapport, inget ändrat)

Inget i spelet är ändrat. Spelarsidan är körd i en webbläsare efter att
tre granskare hade läst var sitt område, och tolv fynd gick att
återskapa. De står i
[provspel/provspel-2026-12-22.md](provspel/provspel-2026-12-22.md) med
scenario och allvar, och väntar på ägaren. De största:

- Ett torn som stänger under vandringen lämnar en frusen karta utan väg
  till salen.
- Ett klasskort som visas stort i lobbyn ligger kvar över spelet när
  vandringen börjar.
- Klick på ett rum på minikartan tappas nästan alltid.
- Ett torn man inte kom in i står som "du vandrade här".

Åtta saker från granskarna gick inte att återskapa eller hann inte
provas; de står sist i rapporten som inte belagda. Verktygen och
`deploy/` återstår.

### Slutläget provat efter buggjakten

Inget i spelet är ändrat. Grenen är provad som den står, efter flöjten
och kartbiten:

- `go test ./...` går igenom.
- **Robotarna:** två robotar (en girig, en nyfiken) spelade tio
  vandringar var i samma torn, utan en enda misstänkt rad och utan fel i
  tornets logg. Fyra nådde kammaren och ormen vaknade tio gånger.
  Kartbiten syntes två gånger. Ingen robot bar flöjten, så flöjten som
  spelas sist är bara provad av `go test`.
- **Webbläsarprovet** gick igenom utan fynd på svenska (två gånger) och
  engelska, också efter att kammaren doldes på kartbiten. En första
  körning på svenska stannade på introt medan robotarna spelade på samma
  dator: Enter tog inte sidan till salen inom 15 sekunder. Det gick inte
  att återskapa. Troligen hann tornväktaren inte svara på introts fråga
  inom tre sekunder, och då frågar Enter bara om (`askCloud` i
  `web/app.js`, oförändrad på grenen), men det är inte belagt.
- OBS-raderna om tangenten vid dörren på den lilla datorn (`#spelkort`
  låg över) kom i två av tre körningar. De undersöks för sig.

### Salens prov är ett eget steg i Kontroll

- `verktyg/salen.prov.mjs` körs som steget Salen i
  `.github/workflows/kontroll.yml`, efter textkontrollen. Förut kördes
  det bara genom `go test`, som hoppar över det när node saknas.

### Den som kommer tillbaka efter AI:n hinner byta drag

- **Den som kommer tillbaka** efter att AI:n tog över får hinna byta
  drag. Förut avgjordes rundan genast med AI:ns drag om alla andra hade
  valt. Nu ligger AI:ns drag kvar som valt, och kortet Dina steg igen
  säger att det går att byta. Rundan avgörs när hen själv väljer ett
  drag eller när tiden är ute, och då spelas AI:ns drag om hen inte
  valde något annat. Hen räknas inte som stilla för det.
- Har rundan nästan ingen tid kvar får hen minst åtta sekunder, eller
  hela turtiden om den är kortare. De andra väntar alltså som mest så
  länge, en gång per återkomst.
- Den som kommer tillbaka med ett drag hen själv valde innan hen gick
  får rundan avgjord genast, som förut.

### Salen har en egen text när takten stoppar frågan om tornen

- **Salen** säger "För många frågor från ditt nät just nu. Salen frågar
  igen om en stund." när takten stoppar frågan om tornen (429). Förut
  stod där att man skulle vänta en minut och ladda om sidan, vilket inte
  behövs: salen frågar själv igen var femte sekund (`salen_for_manga`).
  Raden längst ner på sidan inne i ett torn har kvar sin text.

### Raden med spelkort når inte ens rum på en liten skärm

- **Raden med rundans kort** är kortare på en liten skärm. Förut låg
  den med tre kort över ens rum och tangenterna vid dörrarna på en skärm
  på 1024 × 700, i ungefär hälften av rundorna och i upp till 16
  sekunder. Nu mäter den platsen till höger om tangenterna: där står
  spelkortet och ett kort till, och resten som minikort på kortet. På
  en stor skärm står tre kort som förut.
- Det stora kortet mitt på kartan ligger kvar som förut, i fem sekunder.
- Webbläsarprovet säger till om raden ligger över en tangent vid en
  dörr. Med den gamla koden ger det fyndet på den lilla datorn.

Mätt med en ensam vandrare: raden låg över en tangent i 0 av 20 rundor
på 1024 × 700 (förut 19 av 35). Kvar, inte rört: styrningen bakom
frågetecknet, som öppnas första gången, kan ligga över en tangent.

### Tre ändringar på sidan provade i en webbläsare

Inget i spelet är ändrat. De tre ändringarna från buggjakten som bara
hade gått genom webbläsarprovet är provade för hand, mot sidan byggd som
för Pages (`verktyg/bygg-sida.sh`) och en tornväktare med molnets gränser
på en annan adress:

- **429 i salen:** när takten stoppar `GET /ormtornet/torn` står "För
  många försök från ditt nät …" i salen, och raden går bort när frågan
  går igen. Sidan får läsa svaret från en annan adress; det blir inte
  "tornen svarar inte". Fallet står nu i `verktyg/salen.prov.mjs`,
  som också provar att felet efter Starta ett nytt torn går före och
  att listan står kvar. Provet faller utan rättningen.
- **Felet efter Starta ett nytt torn** (det tredje tornet från samma
  adress) står kvar i drygt åtta sekunder, och går bort direkt när man
  väljer ett annat torn och trycker Kliv in.
- **Stormen på väg in i ett torn:** med en länk till ett torn och en
  server som dröjer fyra sekunder startar varken klick eller Enter
  stormen medan sidan ansluter. Ett klick medan sidan ännu väntar på
  tornets svar om introt startar den, och den stillas när svaret kommer.
  Med koden från main startar samma klick stormen, och ingen stillar den.

Sett på vägen, inte rättat: en server som tar emot förbindelsen men
aldrig svarar lämnar sidan på introt utan knapp, och en storm som har
startats där fortsätter (frågan om introt till tornet har ingen
tidsgräns, `web/natet.js`). Det fanns före grenen.

### Tangenten vid dörren under ett kort (undersökt, inget ändrat)

OBS-raderna i webbläsarprovet säger att tangenten vid dörren inte går
att klicka på för att `#spelkort` eller `#storkort` ligger över. Det är
mätt med en vandrare som spelar ensam med AI-spelare, 20 sekunder per
runda:

- **Det fanns före grenen.** På 1024 × 700 låg ett kort över minst en
  tangent i 10 av 20 rundor på main och i 19 av 35 på grenen. Grenen har
  inte rört stilen, sidan eller kartan.
- **På den lilla skärmen ligger raden över ens rum.** Spelkortet med
  två kort till i raden går från x 475 till 990, och ens rum står mitt
  på kartan vid x 570–620. Då ligger raden över rummet och två eller tre
  av tangenterna. Rör man ingenting står den kvar i 8 till 16 sekunder.
  På 1440 × 900 når raden inte rummet; där är det bara det stora kortet
  mitt på kartan som ligger över, i 5 sekunder.
- **För en spelare** går inget drag förlorat: pilarna på tangentbordet
  gäller hela tiden, och ett klick på kortet tar bort det, så att nästa
  klick träffar tangenten (9 av 9 gånger när kortet väl var borta). Men
  på en liten skärm ser den som spelar med musen inte sitt rum eller
  tangenterna förrän hen har klickat bort raden, och ligger ett spelkort
  bakom ett stort kort krävs två klick.

### Buggjakten (22 fel rättade)

- **Lobbyn** hänger sig inte på den som står still, gör en sak under
  nedräkningen och sedan står still igen.
- **Väntan på den som har gått** räknas från det senaste avbrottet. Två
  avbrott inom tio sekunder kunde starta vandringen utan en, eller i
  slutet ta ens placering, guldbok och repris.
- **Rundan avgörs genast** när den som kommer tillbaka redan har valt.
- **Det som händer i ett annat rum syns inte.** En varelse i ett rum du
  känner men inte står i syns bara stå där: inte att den anfaller eller
  blir träffad, inte dess liv och inte att den faller. Det gäller också
  den som är i källarvalven eller har gått ut. Kvar: en varelse som
  försvinner ur ett känt rum visar ändå att något hände (idé 21 i
  docs/ideer.md).
- **Kartbiten** ritar rummen, dörrarna och portarna runt dig. Det som
  ligger i rummen (varelser, kistan, offerskålen, gömstället, fällornas
  tecken och inredningen) syns först när du själv har stått där.
  Inte heller syns det att ett ritat rum är kammaren.
- **Golvet rycker till** efter en strid mellan vandrare bara för dem i
  rummet där det slogs.
- **Kammaren** flyttar aldrig in i ett rum där en vandrare står.
- **Den sövande flöjten** går inte åt på en näve som klockslaget redan
  har gjort säker.
- **Flöjten spelas sist:** också när ormens skinn eller ormens blick
  tvingar fram ett kort som väcker ormen får du dra om.
- **Klockan stannar** håller solen still också när den sjunker två
  handsbredder per runda.
- **Din vandring** skickar inte längre hur många som är inne och ute
  under vandringen.
- **Guldboken** har båda slagen för den som slog någon och blev slagen
  av en annan i samma runda, och tjuvens bok säger hela summan hen tog
  efter en död.
- **Rumskortet:** ett föremål som ligger kvar när någon tar ett annat
  står inte som nytt.
- **AI-spelarna står inte still i mörkret:** de trevar sig tillbaka
  samma väg när de vill ut, och prövar annars en riktning. Porten prövar
  bara den som skulle gå ut också i ljus.
- **Kontrollen av `data/`** säger till när en text saknas för rummens
  nyare kort eller när en varelse saknar `dyker_upp`.
- **Salen:** felet efter Starta ett nytt torn står kvar i åtta sekunder
  eller tills du kliver in eller försöker igen, och den som frågar för
  ofta får veta det i stället för att tornen "inte svarar".
- **Kliv in** (`POST /ormtornet/kliv-in`) räknas per adress när den
  öppnar ett torn: två samtidigt och fem i timmen.
- **Rätt språk** på felskärmen och i salen för den som öppnar en länk
  till ett torn som är borta.
- **Rundans kort** står kvar efter Ormen vaknar när draget redan är
  valt.
- **Stormen** startar inte när man klickar medan sidan går in i ett
  torn.
- **H och ?** gäller bara på spelskärmen.

Regelversionen är 5: kammaren, klockan och flöjten är de ändringar som
märks i reglerna. Rekord från förut märks äldre regler i annalerna.

### De små felen (buggrättning, steg 4)

- **Föremålen:** rökpulvret går inte åt när man sitter fast eller möter
  ett ras, kastkniven kastas också mot den döde som reser sig och ynglet
  ur ägget, myntet från en utsliten pendel fogas ihop med ett rep, och
  väskan med dubbel botten säger inte längre "0 guld ligger kvar".
- **Kistan** går inte att bända upp medan man slåss i rummet.
- **Den nya kammaren** har ingen gillrad fälla och ingen källa kvar.
- **Tornet drar tillbaka** lämnar aldrig någon i ett rum som ingen har
  gått i.
- **Fröet:** klasserna har en egen slump, så att önskningarna inte ändrar
  tornet. Ett frö från förut ger ett annat torn nu.
- **AI-spelarna** jagar det klingande guldet bara när de har sett det på
  någon, och samma frö ger samma val med ormens blick.
- **Texterna:** boken säger rätt om det kalla guldet, engelskan har fått
  komman i guldboken och "Strength" på glasburken med lysmasken, och ens
  eget gömda guld kallas inte ens största fångst.
- **Sidan:** reprisen och det stora kortet stängs när nästa lobby kommer,
  placeringen byter språk, bara nya föremål lyser i väskan, motståndaren
  ligger inte kvar osynlig, ett besked försvinner inte medan det förra
  tonar bort, den som går in i samma torn i slutet ser krönikan, Enter i
  introt gör det knappen man står på gör, och pilarna rullar sidan
  utanför vandringen.

### Servern (buggrättning, steg 4)

- **Ping:** en ping med mer än 125 byte stänger förbindelsen, och ping och
  delar av meddelanden har en egen takt. Förut skickade tornet tillbaka
  hur mycket som helst ([docs/missbruk.md](missbruk.md)).
- **Takten för nya förbindelser** gick att kringgå med en POST. Nu öppnas
  en WebSocket bara med GET till tornets `/ws`.
- **Tornet utan människor** går tillbaka till lobbyn också när den sista
  gick under vandringen. Förut stod det kvar i slutet.
- **Den som kommer in under tornets sista minut** får veta att det stänger.
- **Efter en utläggning** minns tornväktaren vilka torn som har stängt, så
  att en gammal sida får "Tornet är stängt". Det gäller från den andra
  utläggningen, eftersom den gamla versionen inte skriver ner dem.
- Robotarna i `verktyg/provspelare.mjs` kommer vidare när de var borta i
  slutet av en vandring.

### Rumskortet (buggrättning, steg 3)

- **Det som är borta står inte kvar.** En varelse man har fällt, en skål
  man har tömt och en vandrare som har gått försvinner från kortet genast.
  Förut kunde det stå "Bo står i rummet" bredvid "Bo har gått".
- **Ett rum är nytt för var och en.** Den som kommer första gången till
  ett rum där andra har varit får beskrivningen, i stället för "Du känner
  igen rummet". Det gäller också rummet man trevade sig in i, när ljuset
  kommer tillbaka, och kammaren när ormen har flyttat.
- **Rummet som vrider sig** tar inte längre med sig sin beskrivning till
  rummet man kastas ut i.
- **Slocknar ljuset** i rummet man går in i säger kortet att man inte ser,
  i stället för att visa förra rummet.
- Den som **dör** i ens rum sägs inte längre ha gått, och den som faller
  genom golvet står inte kvar på kortet: "Golvet öppnade sig under Bo."

### Reglerna (buggrättning, steg 2)

- Den som **kastas ut ur kammaren** när ormen vaknar gör inget mer den
  rundan. Förut kunde samma tryck på S också ta offerskålen, bända kistan
  eller gömma halva ens guld i rummet man hamnade i, och den som hade
  valt en dörr gick vidare därifrån.
- **Upp ur källarvalven:** kommer man upp i ett rum ingen har gått i vänder
  man rummets kort, som när man går in. Förut var kortet borta för alla.
  Är kortet en fara (boet eller falluckan) går det tillbaka i leken.
- **Kammaren som flyttar** syns inte längre på kartan för den som har varit
  i det rummet förut. Rummet ser ut som man minns det tills man går dit;
  värmen visar vägen. Den gamla kammaren blir ett vanligt rum på kartan
  genast, som förut. AI-spelarna vet inte heller var den ligger.
- **Pilgrimen** som går mot en annan vandrare väcker inte ormen, eftersom
  ingen strid blir av. AI-spelare som är pilgrimer försöker inte.
- **Fällorna somnar** gäller nu alla fällor: ett gillre ligger kvar och
  slår till när rundorna är över, och en fälla som Tjuven drar ur leken
  klickar bara.
- **AI-spelarna** börjar varje vandring utan minnen av den förra, och
  slagrutan drar mot guldet också i nästa vandring.

## 2026-12-21

### Anslutningen och lobbyn (buggrättning, steg 1)

- Den som tappar nätet får **sin vandrare tillbaka** genast, också när
  tornet inte har märkt att den gamla förbindelsen är död. Förut kunde
  man bli utelåst tills man laddade om sidan. Sidan har ett eget märke
  som den skickar när den ansluter (`oldSelf` i `game.go`), och tornet
  stänger en förbindelse som har varit tyst i en minut (`ws.go`).
- Hinner vandringen börja, eller tornet bli fullt, medan man är borta
  **säger sidan det**, med en väg tillbaka till salen. Förut stod man
  kvar i en lobby där Redo inte gjorde något.
- **Nedräkningen** i lobbyn och slutet stämmer när någon kommer eller
  går: den försvinner när det inte längre är en majoritet som är redo,
  och syns när det blir en (`recount` i `rosterna.go`).
- **Enter och mellanslag** lägger undan ett stort kort, som epilogen, i
  stället för att trycka på Till salen under det. Under reprisen gäller
  tangenterna bara reprisen, så piltangenterna flyttar nu dess reglage.

## 2026-12-19

### README på engelska

- **README** är översatt till engelska, med spelets egna engelska ord
  (the hall, Step in, Strength, Defence, The Wanderer's Book) och det
  svenska ordet där det hjälper en att hitta i koden. Koden, fälten i
  `data/` och dokumenten i `docs/` är kvar på svenska.
- **Innehållslistan** [docs/README.md](README.md) är också på engelska,
  så att den som inte läser svenska ser vad varje dokument handlar om.

### Lättare att hitta på GitHub

- Repot på GitHub har **ämnen** (game, browser-game, multiplayer,
  dungeon-crawler med flera) och en **beskrivning på engelska** som
  stämmer: 1–8 spelare i webbläsaren, inget att installera.
- **README** börjar med tornet i skymningen, länken Spela nu, en ingress
  på engelska och en bild ur trailern på skattkammaren.
- Bilden för delning ligger i `web/bilder/delning.png` (1280×640). Den
  laddas upp för hand under Settings → Social preview på GitHub.
- **Sidan på GitHub Pages** säger nu vad den är för sökmotorer och när
  länken delas: en beskrivning på svenska och engelska, och ett kort
  med titel, text och bilden på tornet i till exempel Discord och Slack
  (`metaTags` i `sida.go`). Det syns först när sidan har lagts ut.
- Spelet har **MIT-licensen** (`LICENSE`): koden, texterna och bilderna
  får användas, ändras och spridas fritt. README säger under Licens vad
  som kommer från andra (three.js, och modellerna från KayKit och
  Quaternius).

### Kartritaren och Örtkvinnan slår bättre

- **Kartritaren** och **Örtkvinnan** har Kraft 1 i stället för 0, så de
  träffar lite oftare i strid. De låg sist bland klasserna i mätningen
  och dog oftast, nästan alltid av varelser.
- I simuleringen vinner Kartritaren nu 18 % av vandringarna med sex
  AI-spelare (15 % förut) och Örtkvinnan 17 % (15 %), och de dör i 19
  och 16 % av dem (23 och 20 % förut). De andra klasserna är som förut,
  utom att Pilgrimen nu ligger sist på 13 %
  ([klasserna-efter-matningen.md](klasserna-efter-matningen.md)).

### En ny mätning

- Simuleringen är körd på nytt med dagens regler (1000 vandringar med
  fyra AI-spelare och 3000 med sex), och siffrorna står i
  [att-gora.md](att-gora.md). Balansen är som i november: 69 % kommer ut
  med skatt och 17 % dör. Klasserna vinner 14–20 % med sex, med
  Legoknekten överst och Kartritaren sist. Inget i spelet är ändrat.

### Att göra och idéerna städade

- [att-gora.md](att-gora.md) och [ideer.md](ideer.md) är genomgångna mot
  koden. Det som är byggt är struket, och idéerna som bygger på ljud
  eller varsel från andra rum (smyga eller springa, rösterna, lögnen)
  står som inaktuella sedan bara det egna. Inget i spelet är ändrat.

### Slagrutan i stället för kompassen

- **Kompass utan nord** är borta. Den visade porten du kom in genom, som
  redan står på din karta.
- **Slagrutan** tar dess plats i rummens lek: en kluven hasselkvist som
  drar nedåt mot en dörr när det ligger guld i rummet bakom den och ingen
  har öppnat det än (mynten, kistan, offerskålen eller det kalla guldet).
  Den drar bara genom dörrar, bara en gång mot samma rum och räcker åtta
  gånger. Står guld åt flera håll säger den det.
- Kompassen står inte längre bland tecknen.
- AI-spelarna går efter slagrutan: rummet den drar mot blir något de har
  hört, som guldet ur sprickan, och det rummet öppnar de först bland de
  okända grannrummen (`botLureAt` i `ai_lockelse.go`). I simuleringen är
  siffrorna desamma som förut, för slagrutan är ovanlig.

### Åtta nya kort i rummens lek

- Fem goda kort i stället för tomma: **kartbiten** visar rummen runt dig
  på din karta (inte kammaren), **den torra nischen** ger dig ett liv när
  du väntar där (V), en gång, **brynstenen** ger tillståndskortet Slipad
  (+1 Kraft i fem rundor), **offerskålen** har 25–35 guld som du tar med
  S, men då sover ormen lättare, och i **gömstället** kan du gömma halva
  ditt guld under en lös sten (S) och ta fram det igen. Gömt guld kan
  ingen ta i strid, och du tappar det inte när du dör; då tar nästa som
  kliver in det.
- Tre mörka kort: **handen i väggen** (nivå 2) tar 10–20 guld ur väskan
  och lägger dem i kammaren, **det ömsade skinnet** (nivå 3) låter dig
  känna värmen två rum längre ut i tre rundor, och **det sjunkande
  ljuset** (nivå 3) får solen att sjunka en runda för alla, men aldrig in
  i de fyra sista.
- Leken har nu 8 tomma kort på 9 × 9 i stället för 16. Faran är
  densamma i simuleringen, och guldet ur leken är 20 % (17 % förut).
- Regelversionen är 4 (docs/fler-kort-i-leken.md).

## 2026-12-17

### Pilgrimen håller garden i stället för att få fler ledtrådar

- Pilgrimen får inte längre ledtrådar dubbelt så ofta. Ledtrådarna gav
  bara berättelse och ingen fördel i spelet.
- I stället håller pilgrimen garden bättre än någon annan: när hen väntar
  i strid är det 15 procentenheter svårare att träffa henom än andra som
  håller garden (`garden` under pilgrimens `varden` i
  `data/klasser.json`, `guardMod` i `monster.go`). Det gäller både mot
  varelser och mot vandrare.

## 2026-12-16

### Buggar som rättades efter en genomgång av koden

- Ett namn med ett bakstreck kunde göra tornets svar till ogiltig JSON
  för alla i tornet (`renderJSON` i `tvasprak.go`).
- Den som dras tillbaka in får kortet Tornet drar tillbaka, och blicken
  den som drar får varar sina sex rundor. Dra tillbaka (T) blir av också
  i ett rum med en varelse, som får ett fritt slag.
- Den varma vägen varar de fyra rundor som boken säger. Efter Golvet
  vrider sig tas det som ligger i det nya rummet upp.
- Rundorna då tornet styrde står i Din vandring.
- En join som avvisas mitt i vandringen ändrar inte tornets slump, så
  samma frö och samma drag ger samma vandring.
- I molnet får vandrarna tillnamn igen, och salen visar namnen på
  läsarens språk.
- Den som kliver in i slutet tar inte en färdig vandrares plats i
  placeringen. Ett anfall från förra vandringen styr inte vem man slåss
  mot i nästa.
- Ägget kläcks inte i kammaren, en port eller där en varelse står; det
  väntar på ett rum där ynglet kan krypa fram. Ett föremål som tappas
  behåller sina användningar och rundor.
- På spelarsidan: återanslutningen följer inte med ut ur tornet, beskeden
  töms när man lämnar det, varningen Tornet stänger snart tas bort när
  någon gör något, Enter på en knapp i lobbyn och slutet trycker på
  knappen, ljudet kommer tillbaka efter ett torn som stängde, och ett sent
  svar från det förra tornet får inte det nya att se stängt ut.
- På kartan: pilarna vid kanten räknas på hela bredden, och figurernas
  effekter samlas inte i minnet.
- I tornväktaren: utfall och torn som stängs går inte förlorade vid ett
  versionsbyte, ett torn efter midnatt får inte samma nummer som ett från
  i går, och bara en WebSocket till ett torn räknas i WebSocket-takten.

### Ledtrådar om det man har varit med om

- Varje fälla och varelse, och ormen, har en ledtråd som bara kommer till
  den som har varit med om den, i stället för en vanlig ledtråd när
  vandrarens nivå räcker (`upplevt` i `avslojande.json`,
  docs/ledtradarna.md). Gallret och golvet som vred sig flyttade dit från
  de vanliga ledtrådarna på nivå 4, som fick två nya.

### En egen nivå för ledtrådarna

- Ledtrådarna dras ur tornets nivå eller vandrarens egen, om hen har
  kommit längre: 2 när hen känner värmen från kammaren, 3 i kammaren och 4
  när hen har väckt ormen. Den som går förbi tornets nivå får genast en
  ledtråd. Solen styr som förut rummen, ekona och portarna
  (docs/ledtradarna.md).

### Förklaringarna för de nya fällorna och varelserna

- Kortet Sanningen i slutet förklarar nu också den sura pölen, tänderna,
  fladdrarna, fjällhunden och ruvaren, på båda språken. De byggdes
  2026-12-15 utan förklaring.
- Kontrollen av datafilerna säger till om en fälla eller varelse saknar
  förklaring (`validate.go`).

### Ledtrådarna pekar inte mot mitten

- Kammaren ligger nästan var som helst, men fyra ledtrådar, ett nivåbyte
  och ett eko sa att lukten, värmen, golvet och fjällen pekade mot tornets
  mitt. De säger det inte längre, och ekot handlar om värmen i stället
  för andetagen, som inte hörs sedan Bara det egna (`data/avslojande.json`
  och `data/en/avslojande.json`).

### Kistan med två lås: ett lås var

- Kistan går upp utan att två möts. Den som bänder (S) ensam får upp sitt
  lås och tar hälften av guldet; nästa vandrare som kommer tar resten.
  Ingen kan bända upp båda låsen. Står två i rummet går båda låsen upp,
  och den som bänder tar allt, som förut (docs/kistan.md).
- Rumskortet säger att kistan står där, och om ett av låsen redan är
  uppbänt, men inte av vem.
- AI-spelarna bänder när de står vid kistan och deras eget lås sitter kvar.

### Kartritaren ser fällan i sitt rum

- Kliver Kartritaren in i en fälla ser hen den i tid och kliver förbi,
  varje gång utom i mörkret. Hen hade blivit den svagaste klassen efter
  bara det egna, och vinner nu lika ofta som Pilgrimen och Örtkvinnan
  (docs/kartritaren.md). Spegelskärvan och fjällamuletten sparas när
  Kartritaren ser fällan själv.

### Provspel av alla spelfunktioner

- Simuleringen, robotarna och webbläsarprovet gick igenom hela spelet
  efter bara det egna (docs/provspel/provspel-2026-12-16-2.md). Allt
  fungerar, men Kartritaren är för svag, och kistan med två lås, den döde
  som vandrar och kombinationerna av föremål händer nästan aldrig.
- Kartritarens hemliga gång tar inte längre källans första mening på sitt
  kort.

### Spelkorten efter bara det egna: Spåren, andetaget och skrikets plats

- Kortet Ljud genom väggarna heter **Spåren** och har en bild med
  fotspår i dammet. Det bar bara spåren i det egna rummet sedan ljuden
  genom väggarna togs bort (docs/bara-det-egna.md).
- Kortet **Andetagen** är borta. Att värmen i stenen når längre ut från
  nivå 2 står i stället på kortet Tornet förändras, som kom samma runda
  och sa nästan samma sak. Det dova ljudet för kortet är också borta.
- **Skriket** när någon dör i ditt rum och kortet när någon går ut genom
  porten där du står kommer nu strax under mötet med en vandrare, före
  fällor, föremål och guld. Förut låg de lägre, när de var sådant man
  hörde om de andra i hela tornet. Spåren står sist. Det finns 26 sorters
  spelkort.

### Bara det egna, steg 10: proven

- Robotarna spelade 24 vandringar på svenska och engelska, och
  webbläsarprovet gick på båda språken, efter steg 8 och 9
  (docs/provspel/provspel-2026-12-16.md). Förslaget bara det egna är
  byggt (docs/bara-det-egna.md).
- Glödmaskens engelska text säger "Might +1 when you fight a creature."
- Musikknappen i ljudvalet byter språk också när tornet byter det, så att
  den inte står kvar på svenska i en engelsk lobby.

### Bara det egna, steg 9: händelserna och inträdeskortet

- Fällorna visar sig ger inte längre tecken åt fällorna bakom allas
  dörrar, och rummen kommer inte med på kartan. I stället ser var och en
  nästa fälla hen kliver in i i tid och kliver förbi den
  (docs/bara-det-egna.md).
- Den varma vägen säger inte längre åt vilket håll kammaren ligger. I
  fyra rundor känns värmen två rum längre bort, utan riktning. Den kan
  komma också efter nivå 2.
- Gången mot kammaren och raset hörs inte längre i hela tornet. Bara den
  som står där märker dem; raset syns för de andra när de kommer dit.
- Väggen faller är borta ur tornet, boken och krönikan. Den fanns för att
  två vandrare skulle hitta varandra.
- Inträdeskortet säger bara vilken port du själv kliver in genom, inte att
  portar knarrar långt borta när de andra går in.
- AI-spelarna går inte längre runt fällor de har fått se bakom dörrarna,
  och får ingen riktning från det varma golvet.

### Bara det egna, steg 8: föremålen

- Kompass utan nord pekar mot porten du kom in genom. Har den slutit sig
  pekar den mot närmaste öppna port du själv har sett, och snurrar när
  ingen finns (docs/bara-det-egna.md).
- Pendeln drar inte längre mot guld på golven i hela tornet. Den svänger
  över dolt guld i rummet du står i: i ett tomt rum hittar du 5–10 guld
  under golvet, tre gånger. Sedan nöts repet av och myntet med hål blir
  kvar i väskan, med sin förbannelse. Guldboken berättar vad pendeln
  hittade.
- Ormens öga pekar inte mot kammaren. Så länge du bär det känns ormens
  värme två rum längre bort. Baksidan är som förut.
- Spegelskärvan och ljusspegeln visar inte rummen bakom dörrarna. Kliver
  du in i en fälla ser du den i skärvan i tid och kliver förbi, tre
  gånger, utom i mörkret. Ljusspegelns lykta slocknar fortfarande inte.
- Glödmasken visar inte varelserna i rummen bredvid. Varelsen i ditt rum
  syns tydligt i skenet: Kraft +1 mot varelser. Efter tio rundor lockar
  ljuset, och varelserna i ditt rum anfaller oftare; de andra ser dig inte
  längre från grannrummet.
- Pendeln och ögat står inte längre bland tecknen.

### Bara det egna, steg 7: Kartritaren, Ormtjusaren och Pilgrimen

- Kartritaren ser inte längre in i rummen bredvid, de andras rum eller var
  någon har dött. Hen ser i stället det dolda i sitt eget rum: i ett nytt
  rum hittar hen en hemlig gång en gång på fyra, utöver rummens lek, och
  hen ser dörrarna i sitt rum också i mörker, så att hen inte trevar
  (docs/bara-det-egna.md). Svagheten, slaget i ryggen, är som förut.
- Inträdeskortet säger samma sak om kartan till alla: den visar bara de
  egna rummen.
- Ormtjusaren känner ormens värme ett rum längre bort än de andra.
- Pilgrimen får ledtrådar dubbelt så ofta, som efter steg 6.

### Bara det egna, steg 6: varslen, benluren och ormens pipa borta

- Varslen är borta. Från nivå 2 är alla ledtrådar vanliga ledtrådar om
  tornet, och Pilgrimen får dem dubbelt så ofta (docs/bara-det-egna.md).
- Benluren, som hörde ljud två rum bort, och ormens pipa, som fogades av
  benluren och flöjten, är borta ur tornet, boken och figurerna.
- Vandrarens bok säger att ormens andetag känns som värme där man står,
  och att man bara ser vad som händer de andra när man står där.

### Bara det egna, steg 5: ormens värme i det egna rummet

- Kortet Andetagen bakom väggen är borta. I stället känns ormen som värme
  på rumskortet där du står, utan riktning: bredvid kammaren är väggarna
  varma och golvet darrar, två rum bort är luften ljum, och från nivå 2
  sitter en svag värme i stenen också tre rum bort. Man letar genom att
  gå och känna efter, varmare eller kallare (`varme.go`,
  docs/bara-det-egna.md). Värmen känns också i mörkret.
- Nivå 2 säger inte längre åt vilket håll andetagen kommer, bara att
  värmen når längre ut.
- Näven hörs inte längre i hela tornet. Bara de som står i kammaren ser
  vem som tar, och hör ormen röra sig.
- AI-spelarna letar efter kammaren på samma sätt: de minns värmen i
  rummen de har gått i och gissar var kammaren ligger.
- Två prov om fällor föll ibland, också på main, när rummet fick källan
  eller boet ur rummens lek; de är rättade.

### Bara det egna, steg 4: händelserna om de andra

- Tornet drar tillbaka säger inte längre vem som gick ut, bara hur mycket
  guld hen bar: "Porten viskar om en vandrare som gick ut med 40 guld."
  Den som dras in får inte veta vem som drog, och de andra hör inte porten
  gå upp (docs/bara-det-egna.md).
- Det klirrar hörs bara av den som bär pungen och den som står i samma
  rum, inte åt vilket håll i hela tornet.
- Det klingande guldet hörs bara av den som bär det och den som möter hen.
- Den döde som reser sig märks bara av den som står i rummet.

### Bara det egna, steg 3: bara den egna pricken

- Under vandringen står bara den egna pricken i översta raden. Man ser
  inte längre vilka av de andra som lever, har dött, har gått ut eller
  har valt drag; i lobbyn och slutet står allas prickar som förut
  (docs/bara-det-egna.md).
- Servern skickar inte de andras läge, val eller att tornet styr dem,
  utom för dem man står i samma rum som.
- Beskeden om att tornet tar över en vandrare, och att hen tar tillbaka
  sina steg, är borta: de sa att vandraren levde. Den som kommer tillbaka
  till sidan får beskedet att hen har hittat tillbaka in i tornet.

### Bara det egna, steg 2: inga ljud genom väggarna

- Striderna, fällorna, drycken, porten, varelserna och luckan ur
  källarvalven hörs inte längre i grannrummen eller i andra delar av
  tornet. Det som händer märks bara i rummet där det händer
  (docs/bara-det-egna.md).
- Det kalla guldet klingar bara för den som står i rummet; de andra hör
  inte åt vilket håll mynten låg.
- Spåren i rummet blir kvar på kortet Ljud genom väggarna.

### Bara det egna, steg 1: döden och porten syns bara i rummet

- Den som dör eller går ut genom en port syns bara för dem som står i
  samma rum. Ingen annan får ett skrik, ett kort eller ett ljud om det
  (docs/bara-det-egna.md).
- Fällornas ljud, den hemliga gången och det kalla guldet hörs bara i
  rummet.
- Den döda ser ingenting av tornet medan hen väntar på slutet: kartan och
  minikartan är mörka, och servern skickar inga rum, varelser eller andra
  vandrare.

### Skepnaden bleknar bort igen

- Den grönaktiga skepnaden stiger och bleknar bort när den dör, som
  rumskortet säger, i stället för att sväva kvar ovanför sockeln. Den
  bleknade med formen i kod, men inte med figuren ur Blender
  (`BLEKNAR` i `klient/src/modeller.ts`).

### Ruvaren större och spöket utan skugga

- Ruvaren har storleken 1,4 igen (`modell.storlek` i `data/monster.json`):
  i storleken 1 var den en låg klump knappt större än sockeln, fast den
  är "något stort".
- En genomskinlig del av en figur ur Blender kastar ingen skugga, så
  Gallgasten kastar inte längre en hel skugga på golvet.

### Varelsernas former i kod borta

- Varelserna är bara figurerna ur Blender. Tills en figur har laddats
  visar kartan varelsens tecken, som för en varelse utan figur.
- `modell.form` finns inte längre i `data/monster.json`.

### Varelsernas storlek ur Blender

- Alla åtta varelser har storleken 1 (`modell.storlek` i
  `data/monster.json`): figurerna är skulpterade i samma mått som
  vandrarna, så de står lika stora mot varandra som i Blender. Fladdrarna
  (0,55), Fjällhunden (0,8) och Ruvaren (1,4) hade storlekar för formerna
  de lånade i kod.
- `modell.farg` och `modell.form` är borta ur `data/monster.json`;
  färgen är bakad i figurens bild.

### Varelserna ur Blender på kartan

- De åtta varelserna är figurerna ur Blender på kartan: Blekkryparen,
  Ormynglet, Fjällvakten, Gallgasten, Benväktaren, Fladdrarna, Fjällhunden
  och Ruvaren, med klippen för anfall, träffad, garden och fallet. Kartan
  hämtar en varelses fil första gången den syns.
- Skissen `docs/skisser/figurer.html` väljer också bland varelserna.

### Klassernas former i kod borta

- Vandrarna är bara figurerna ur Blender. Tills en figur har laddats, eller
  om den inte går att ladda, står en enkel kåpa med huva i vandrarens färg.
- Klassens färg i `data/klasser.json` (`modell.farg`) ändrar inte längre
  figuren; färgen är bakad i figurens bild. `storlek` gäller som förut.
- Skissen `docs/skisser/valt.html` visar klasserna som de var i kod.

### Alla sex klasserna ur Blender

- Tjuven, Örtkvinnan, Kartritaren, Ormtjusaren och Pilgrimen är nu också
  figurerna ur Blender på kartan, med klippens rörelser, föremålen i
  fästpunkterna och konturen. Alla skalas lika, så att skulpturerna står
  lika stora mot varandra som i Blender: Legoknekten med plymen störst,
  Tjuven och Örtkvinnan minst.
- Kartan hämtar bara filerna för de klasser som är med i vandringen
  (0,9–1,05 MB var).
- Det som sitter på huvudet (rostkronan) är mindre på figurerna ur
  Blender, vars huvuden är mindre än formens i kod.
- Skissen `docs/skisser/figurer.html` väljer klass.

### Konturen kring Legoknekten ur Blender

- Legoknekten ur Blender har nu samma mörka kontur som kartans andra
  figurer, och den böjs med skelettet i rörelserna. Den slås av med de
  andras när kartan behöver gå lättare.

### Föremålen på Legoknekten ur Blender

- Föremålen en Legoknekt bär sitter nu i fästpunkterna på figuren ur
  Blender (huvudet, ryggen, bröstet och bältet) och följer med i
  rörelserna. Skissen `docs/skisser/figurer.html` visar dem.

### Legoknekten ur Blender slåss och faller

- Legoknektens anfall, träffad, garden, ta, sök, drick, fast och fallet
  spelas nu ur klippen i `legoknekten.glb`, lika långa som förut, i stället
  för att hela figuren lutas och flyttas. Skissen
  `docs/skisser/figurer.html` visar alla drag och fallet bredvid
  klassens form i kod.

### Legoknekten ur Blender på kartan

- Legoknekten är figuren ur Blender (`legoknekten.glb`) i vila och gång,
  i vandrarens färg, med samma ljus som kartans andra figurer. Tills
  filen har laddats, eller om den inte går att ladda, står klassens form
  i kod. Rörelserna i striden, föremålen och konturen kommer i nästa steg
  (docs/figurer-ur-blender.md).

### Figurerna ur Blender: alla fjorton förberedda

- `modeller/figurer/skript/forbered.sh` kör kedjan för de sex klasserna
  och de åtta monstren ur arbetsfilen, var och en i `export/<id>/`:
  spelfiguren (3 000–5 000 trianglar), de bakade bilderna, kontrollerna
  och `<id>.glb` med bilderna som WebP (0,5–1,05 MB). Skripten tar nu
  figuren ur scenen; monstren har sju rörelser (med upp) och ingen
  spelarfärg, glöden och spöket får egna material, och hårda bitar i
  händerna och på huvudet blir stela på sitt ben.
- Testsidan väljer bland alla fjorton.

### Förslaget om figurerna ur Blender

- [figurer-ur-blender.md](figurer-ur-blender.md) samlar vad provet med
  Legoknekten visade och föreslår hur figurerna kommer in på kartan:
  laddningen, klippen i stället för rörelserna i koden, Lambert med de
  bakade bilderna, föremålen i fästpunkterna och konturen. Inget är
  byggt i spelet.

### Figurerna ur Blender, steg 5–6: legoknekten.glb och testsidan

- `modeller/figurer/skript/steg5_exportera.py` exporterar
  `export/legoknekten.glb` (3,2 MB): 4 999 trianglar, skelettet med
  alla 22 ben (de åtta faste_* som fästpunkter) och de tio rörelserna
  som klipp med slagets namn.
- `modeller/figurer/testsida/` visar figuren i three.js med spelets
  kamera och ljus: rörelserna med mjuka övergångar och spelets tider,
  spelarfärgerna, Standard eller Lambert, fästpunkterna och 30 figurer
  med en mätning av tiden per bild. Den körs från repots rot
  (`python3 -m http.server 8095`, sedan
  `localhost:8095/modeller/figurer/testsida/`) och läser three ur
  `klient/node_modules`.

### Figurerna ur Blender, steg 3–4: Legoknekten bakad

- `modeller/figurer/skript/steg3_baka.py` UV-mappar spelfiguren och
  bakar från skulpturen till 1024 × 1024: färgen med smutsen och AO,
  normalerna och roughness och metallic (`export/texturer/`). Där
  spelarfärgen sitter är färgen grå, så att three.js kan färga den.
- `skript/steg4_material.py` ger spelfiguren två enkla material med
  bilderna, "Legoknekten v2 spel" och "… spel spelarfarg", och
  `skript/jamfor_material.py` renderar den bredvid skulpturen i ungefär
  spelets ljus.

### Figurerna ur Blender, steg 1–2: Legoknekten förenklad

- `modeller/figurer/` samlar provet att föra Legoknekten från Blender
  till three.js (`uppdrag-legoknekten.md`). Arbetsfilen och
  `export/*.blend` ligger där men utanför git, eftersom de är för stora.
- `skript/steg1_kopiera.py` skriver figuren, skelettet och de tio
  rörelserna till `export/legoknekt-export.blend`, och
  `skript/steg2_forenkla.py` lägger till "Legoknekten v2 spel": 5 000
  trianglar i stället för 329 000, med viktningen från skulpturen och
  vapnet stelt på underarmen. `skript/kontroll.py` jämför de två i alla
  rörelserna (bilder i `export/kontroll/`, avståndet till skulpturen).

## 2026-12-15

### Trailern, steg 4: klippningen

- `verktyg/klipp-trailer.mjs` klipper ihop trailern efter
  `verktyg/trailer.json`: utsidan ur Blender, fem klipp ur insidan,
  texterna på svenska och engelska och spelets eget ljud, inspelat ur
  `web/audio.js` med åskan, stegen, striden, andetagen och hjärtat i
  takt med bilden. Blenders videoredigerare skriver
  `trailer/trailer-sv.mp4` och `trailer/trailer-en.mp4`, 60 sekunder i
  1920 × 1080 (docs/trailer.md).

### Trailern, steg 3: insidan inspelad

- `verktyg/trailer.mjs` spelar in en vandring i trailerläget i 1920 ×
  1080 med 30 bilder i sekunden, medan AI:n spelar den egna vandraren
  bland åtta, och skriver när striderna, mötena, kammaren, nävarna och
  nivåerna kom (docs/trailer.md). Två inspelningar ligger i `trailer/`
  för klippningen, utan texter, så att de går till båda språken.
- Kartans pilar mot det som är utanför bilden och ramen är dolda i
  trailerläget.

### Trailern, steg 2: trailerläget i kartan

- `?trailer` i adressen, eller `Trailer.pa()`, visar bara kartan, utan
  muspekare, och `Trailer.kamera`, `Trailer.folj` och `Trailer.visa`
  låter ett skript styra kameran och ta fram spelkortet, det stora
  kortet, motståndarkortet eller solmätaren (`web/trailer.js`,
  docs/trailer.md). Spelarna ser inget av det.

### Engelska om webbläsaren inte säger svenska först

- Utan ett eget språkval blir spelarsidan svensk bara om webbläsarens
  första språk är svenska; annars engelsk. Förut räckte det att svenska
  stod någonstans i webbläsarens lista. Ett sparat val gäller som förut.

### Trailern, steg 1: utsidan i Blender

- Förslaget till en trailer på 60 sekunder står i docs/trailer.md.
- `verktyg/rendera-trailer.py` renderar öppningen (0–14 s) och slutet
  (56–60 s): kameran som glider mot tornet i regnet, blixtarna, molnen,
  fyra lyktor som tänds vid foten, och i slutet ögat som öppnar sig.
  Tornet lånas ur introts skript. Bilderna checkas inte in (`/trailer/`).

### Styrningen bakom ? uppdaterad

- S står bara i kammaren (ta skatt) och vid kistan med två lås (bänd upp
  den), inte i varje rum.
- Enter står i slutet som Till salen; under vandringen gör Enter inget.
- Nya rader: hjulet zoomar steglöst, ett klick visar ett kort stort, Esc
  stänger det som är öppet, och H öppnar styrningen som ?.
- Minikartan (K) syns bara under vandringen, och L säger att det visar och
  döljer tidigare rundor.

### Två prov som ibland föll

- Gillrets prov föll när fällan var den roterande och kastade in den andre
  i ägarens grannrum; ägaren står nu längre bort i provet.
- Salen frågade tornet var sextionde sekund fast inget torn var valt, och
  fick 404. Pulsen går nu bara när sidan står i ett torn.
- Ett ensamt kort som kom medan rundans kort bara hade rader gav ett
  skriptfel; det går nu i kön som vanligt (`joinRow`).

### Mynten i rummens lek mätta

- Ett myntkort ger 8–22 guld i stället för 5–15. En femtedel av guldet
  vandrarna bär ut kommer nu ur rummens lek (docs/rummens-lek.md, steg 6).

### De mörka korten i rummens lek

- Källan, kistan med två lås och det lösa fjället är kort i rummens lek.
  Från nivå 2 byts några tomma kort mot mörka: boet (en varelse som
  anfaller genast), falluckan (ner i valven), och från nivå 3 den lösa
  stenen (ormen sover lättare) och det kalla guldet, som alla hör.
  Händelserna Guld ur sprickan, Den glömda packningen, Källan och Kistan
  är borta (docs/rummens-lek.md, steg 4).

### Klasserna i rummens lek

- Kartritaren ser ett ? där en fälla väntar i rummet bredvid. Tjuven
  vänder ett kort till när ett rum är tomt. Legoknekten och Ormtjusaren
  får hälften av myntens guld, och Örtkvinnan ett liv när hon hittar en
  dryck. Den som bär ena delen av en kombination och vänder ett tomt kort
  tar den andra delen om den ligger överst (docs/rummens-lek.md, steg 3).

### Rummens lek i läget och i boken

- Läget säger hur många kort som är kvar i rummens lek, men inte vilka.
  Den som står i samma rum ser vad en annan vände, som "Sigge hittar en
  dryck". Vandrarens bok har fliken Rummens lek med alla korten och
  antalen (docs/rummens-lek.md, steg 2).

### Rummens lek ersätter sökandet

- Varje rum utom portarna och kammaren har ett kort i rummens lek, som
  blandas ur fröet när vandringen börjar (`leken.go`, `data/leken.json`,
  docs/rummens-lek.md, steg 1). En varelse står i rummet när det byggs, en
  fälla slår till på den som går in först, och mynt, drycker, föremål och
  hemliga gångar vänds av den som går in först. När ett slag är slut är det
  slut.
- Sökandet är borta: draget sök, `sok` i `fallor.json`, slaget `sok` bland
  spelkorten, `handelsechans`, `monster.chans` och `trygg_vid_porten`. S
  tar skatt i kammaren och bänder upp kistan som förut.
- Rummen bredvid portarna får aldrig en varelse eller en fälla. Ett varsel
  drar rummets kort redan när det ges. Svårigheten ändrar andelen fällor
  och varelser i leken.
- Titeln letaren blev banbrytaren, och AI:n och robotarna går ibland in i
  okända rum för att vända kort.
- Simuleringen visar hur mycket av guldet som kommer ur leken och hur
  många kort som är kvar. Regelversionen är 3.

### Gillret: en fälla man lägger själv

- Ett nytt föremål. Den som bär det och väntar (V) med flit i ett vanligt
  rum utan varelse och fälla, med minst två dörrar, gillrar en fälla där,
  lottad ur fröet bland de vanliga (inte klockan). Den slår till på nästa
  som går in, i ett nytt rum eller ett känt, men inte på den som gillrade
  (`gillret.go`, docs/bygg-forst.md, punkt 6).
- Den som går i den får fällans kort med raden "Någon har gillrat den
  här." Den som gillrade ser fällan på sin karta och får ett kort med åt
  vilket håll den slog igen. Berättelsen i guldboken tar med det.
- AI:n gillrar ibland när den har tid och står i ett rum med fler än en
  dörr.

### Två mildare fällor

- Den sura pölen fräter bort en femtedel av guldet man bär och tar inget
  liv; guldet hamnar hos ingen, och väskan med dubbel botten skyddar
  hälften. Tänderna tar ett liv och låser fast en runda
  (`data/fallor.json`, `andel`, `events.go`, docs/bygg-forst.md, punkt 5).
- De är vanligare på de första nivåerna: på nivå 3 och 4 väger de 1 när de
  andra fällorna väger 4 och 5 (`fallvikter`).
- Kortbilder, ljud, varsel och guldbokens rad på båda språken.
- 1000 simulerade vandringar: lika många dör (15 %), och de som kommer ut
  med skatt bär 64 guld i stället för 63.

### Tre lätta varelser

- Fladdrarna, fjällhunden och ruvaren (`data/monster.json`, med varsel,
  kortbilder och boken på båda språken, docs/bygg-forst.md, punkt 4).
  På kartan lånar de formen från gallgasten, blekkryparen och ynglet
  (`modell.form`) tills de får egna.
- 1000 simulerade vandringar: 15 % dör i stället för 18 %, och 68 % kommer
  ut med skatt i stället för 65 %. Fjällhunden står för 9 % av dödsfallen,
  ruvaren för 4 % och fladdrarna för 2 %.

### Spela upp en vandring igen

- Tornet skriver ner varje vandrares drag när rundan avgörs, och om AI:n
  styr en människas vandrare. `-spara-drag fil` sparar vandringen, och
  `-spela-om fil` spelar den en gång till och säger om det gick likadant
  (`spelaom.go`, docs/bygg-forst.md, punkt 3).
- I molnet står dragen i utfallet och sparas i reprisens fil, men
  tornväktaren lämnar inte ut dem med reprisen.
- AI-spelarna har en egen slump. De drog förut ur tornets, i den ordning
  deras tidtagare gick, så att samma frö och samma drag från människorna
  inte alltid gav samma torn. Samma frö ger nu andra AI-val än förut.
- Ett prov spelar 200 vandringar med en människa som AI:n tar över och
  som tar tillbaka sin vandrare, och spelar upp var och en igen.

### Webbläsarprovet i CI

- Kontroll har ett jobb till, `webbprov`, som installerar Playwright och
  Chromium och spelar webbläsarprovet på svenska vid varje push. Hittar
  det något misslyckas Kontroll, och bilderna sparas som artefakt.
  Sida väntar inte på det (docs/bygg-forst.md, punkt 2).

### Ljudvalet

- Volymen och en knapp för musiken (stormen i introt och vinden i
  tornet) står uppe till höger i introt och salen, under språkvalet, och
  i frågetecknet i tornet. Ljuden från tornet, korten och striderna
  spelas fortfarande när musiken är av. Valet sparas i webbläsaren
  (`Ljudval` i `web/app.js`, `setVolume` och `setMusic` i
  `web/audio.js`, docs/bygg-forst.md, punkt 1).
- Webbläsarprovet slår av och på musiken i salen och kontrollerar att
  valet sparas.

### Spelkorten efter utvärderingen

En utvärdering av alla spelkort med 200 AI-vandringar (78 % av rundorna
inne gav ett kort) gav sju steg.

- Det som händer en själv vänds upp före det man hör om de andra: en
  varelse, en fälla eller ett föremål kommer före ett skrik, en näve,
  andetagen och att någon annan går ut. Att någon annan går ut har ett
  eget slag, `andra_ut`, och kommer näst sist, före ljuden
  (`ordning` under `spelkort` i `data/texter.json`).
- En strid hörs bara av den som står högst tre rum bort
  (`strid_hors_rum` i `data/fallor.json`). Förut hördes varje ny strid i
  hela tornet, och stridsljud från andra delar av tornet var det vanligaste
  innehållet på kortet Ljud genom väggarna, som var en fjärdedel av alla
  kort.
- Kortet när man hittar ett föremål säger inte längre samma sak två
  gånger, som "… ett ägg, varmt och tungt. Ett ägg, varmt och tungt, med
  ett skal som fjäll." Beskrivningen av nio föremål börjar inte längre med
  föremålet självt, eftersom kortet och boken har namnet som rubrik, och
  några fick ett kortare `hittad` (`data/foremal.json` och `data/en/`).
- Korten Fast och Källarvalven är borta. Fällans kort säger redan att
  man faller ner, och att man sitter fast är svaret på ett drag som inte
  blev av, i vandringspanelen. Båda står också som tillståndskort.
- När någon annan kliver upp ur källarvalven hör man luckan på kortet
  Ljud genom väggarna, utan namn, som de andra ljuden. Förut var det ett
  eget kort med vandrarens namn som rubrik, fast texten inte sa vem det
  var.
- Fällorna visar sig händer igen. Rummen bakom dörrarna finns oftast
  inte förrän någon ser in i dem, så händelsen kunde nästan aldrig hända
  (ingen gång på 200 vandringar). Nu skapar den rummen bakom allas
  dörrar, som när Kartritaren ser in i dem, och visar fällorna där (41
  gånger på 200 vandringar, `trapsCanShow` i `lattare.go`).
- Efter stegen: kortet Ljud genom väggarna kom 2 599 gånger på 200
  vandringar i stället för 3 904, och 72 % av rundorna inne gav ett kort
  i stället för 78 %.

### Du förstår i kortet Sanningen

- Kortet Du förstår på nivå 4 är borta. Förklaringarna av det man har
  mött står i stället på kortet Sanningen i slutet, mellan "Tornet var
  ormen …" och ens egen mening: ormen först och sedan fällorna och
  varelserna i den ordning man mötte dem, högst fyra på kortet.
- Alla får sina förklaringar, också den som gick ut före nivå 4, som
  förut aldrig fick dem.
- Alla förklaringarna står i krönikan under epilogen, och kortet
  Sanningen står sist i Din vandring.
- Guldets rader (vem som tog ens guld) står bara i krönikan, inte på
  kortet.
- Förslaget: docs/du-forstar-och-sanningen.md.

## 2026-12-14

### Provspel: knapparna på engelska och beskedet på krönikan

- Zoomens namn och knappen Tidigare rundor står på ens språk också när
  man har valt engelska innan man gick in i tornet (`ownTexts` i
  `web/app.js`). Webbläsarprovet kontrollerar dem.
- Krönikan har plats nederst för beskedet, så att det går att rulla förbi
  det och läsa de sista raderna (docs/provspel/provspel-2026-12-14-4.md).

### Provspel: den sista i slutet

- Den sista människan i ett torn utan AI-spelare kom inte vidare från
  slutet när de andra hade gått. Nu går tornet till lobbyn när hen är
  redo (`leastPlayers` i `game.go`, docs/provspel/provspel-2026-12-14-3.md).
- Webbläsarprovet tål att vandringen tar slut mitt i provet med
  minikortet, och ett skriptfel säger var det kom ifrån.

### Tillstånden på figurerna

- Det som står på tillståndskorten syns också på figuren på kartan, för
  en själv och för den man möter i rummet (steg 4 i
  docs/vandrarnas-grafik.md): gift som gröna bubblor som stiger, ormens
  blick som ett gult öga som svävar ovanför huvudet och det klingande
  guldet som gnistor vid bältet. I mörkret har man ingen ljuspöl. Livet
  syns inte.
- Tornet skickar tillstånden (`tillstand`) bara för vandrare som syns.
- Sidan med det vi valt (docs/skisser/valt.html) visar tillstånden, och
  alla steg i förslaget står där som byggda utom säcken.

### Varelsernas och ormens rörelser

- En varelse som dyker upp när man kommer in gör det på sitt sätt:
  kryparen kryper upp ur golvet, ynglet reser sig ur en virvel av damm,
  gestalten kliver fram med två tunga steg, skepnaden tonar fram och
  benväsenet reser sig ur högen av ben (steg 7 i
  docs/vandrarnas-grafik.md). Tornet skickar `ny` för varelsen rundan
  efter att den dök upp.
- Varje varelse anfaller och tar emot slag på sitt sätt: kryparen reser
  framkroppen och hugger, ynglet drar huvudet bakåt och slår, gestalten
  stöter med spjutet och tar emot med skölden, skepnaden glider fram
  tunnare och flimrar när den träffas, och benväsenet höjer armarna och
  slår ner, med kotorna som far isär när det träffas.
- Efter en lång strid lutar sig varelsen fram och sjunker lite (`trott`,
  samma som märket trött på motståndarkortet).
- Ormen smakar luften med tungan i lätt sömn, och nästan vaken glipar
  ett öga ibland. När den vaknar drar ringarna ihop sig och huvudet
  sveper över kammaren.

### Vandrarnas rörelser för dragen

- Armarna följer med i rörelserna på kartan: i anfallet höjs vapnet eller
  staven och slår framåt, vid sök sträcks handen mot golvet, vid dryck
  går handen upp till munnen och den som blir träffad slänger armarna
  bakåt (steg 3 i docs/vandrarnas-grafik.md).
- Den som väntar mot en varelse håller garden hela rundan: hukar och
  höjer vapnet och skölden. Den som sitter fast sliter i benen med små
  ryck. Tornet skickar `garden` och `fast` som det vandraren gjorde.
- Rörelserna står i `klient/src/rorelser.ts`, och sidan med det vi valt
  (docs/skisser/valt.html) visar dem för alla sex klasser.

### Ljuspölen kring den egna vandraren

- Den egna vandraren står i en mjuk, varm ljuspöl på golvet, så att man
  hittar sig själv på kartan. Den blir svagt rödare på nivå 3 och 4,
  som om ens egen lykta också förändras (steg 1 i
  docs/vandrarnas-grafik.md).

### Figurerna går inte genom murarna

- En figur som fick ett nytt drag medan den fortfarande gick, gick rakt
  mot nästa dörr från där den stod och skar genom murarna. Nu går den
  klart till rummet den var på väg till och fortsätter därifrån, och
  hinner ikapp om den har långt kvar.
- Figurerna går rakt genom dörrarna, från en punkt framför dem, i stället
  för snett in mellan dörrposterna.
- Där det inte finns någon dörr mellan två rum står figuren i det nya
  rummet direkt, i stället för att gå genom muren.

### Vandrarna som mörka tennfigurer

- De sex klasserna har nya figurer på kartan (väg C i
  docs/vandrarnas-grafik.md): längre och smalare, med små huvuden, blek
  hud, matta färger och trasiga fållar. Vandrarens färg sitter på det
  största (kåpan, rocken, kjolen eller capen), och klassens kännetecken
  är stora: Legoknektens järnhatt och sköld, Tjuvens huva och dolkar,
  Örtkvinnans korg och krokiga stav, Kartritarens mössa med fjäder och
  kartrulle, Ormtjusarens turban, flöjt och orm i korgen, och Pilgrimens
  breda hatt och stav.
- Ett svalt kantljus snett bakifrån skiljer figurerna från golvet.
- De fem varelserna har också nya figurer i samma stil: större,
  framåtlutade och mörka, med ögon som glöder åt rött. Det bleka
  mångbenta har åtta långa ben, ett gap med tänder och borst längs
  ryggen; det långa väsande reser sig i ett S ur en ring i dammet, med
  bred nacke och huggtänder; gestalten i fjällrustning har en lång hjälm
  med kam, taggar på axlarna, en hög sköld och ett spjut; den grönaktiga
  skepnaden har en huva utan ansikte, klor ur ärmarna och ett avbrutet
  svärd; väsenet av vita ben har en stor bröstkorg, taggar längs
  ryggraden och klor. Benen och kryparen är smutsigare, så att de är
  mörka även nära facklan. Var och en dör på sitt sätt: kryparen viker
  in benen, ynglet sjunker ner i dammet, gestalten faller baklänges och
  tappar skölden, skepnaden stiger och bleknar och benväsenet rasar ihop.
- Vapen, sköldar och armar sticker inte längre ut framför figurerna, så
  att de inte når in i murarna när de går.

### Rumskortet utan dubbla meningar

- Står man kvar och allt i rummet är nytt, som ett galler som slår igen i
  ett tomt rum, står det en gång på rumskortet. Förut stod samma mening
  också på raden för ändringen under.
- Provspelet: docs/provspel/provspel-2026-12-14-2.md.

### Beskeden och slutskärmen

- På krönikan står beskeden nederst i stället för överst, där de låg
  över rubriken (till exempel "Solen sjunker under horisonten" över
  SOLEN HAR GÅTT NER).
- Ett långt besked står längre, upp till 20 sekunder, så att det hinner
  läsas. Den som har dött när tornet når sin sista nivå får förklaringen
  av det hen har varit med om som ett besked, och den hann man inte läsa
  på fem sekunder.
- Fröets rad på slutskärmen står centrerad, med luft mot knapparna.
- Den som har dött när tornet når sin sista nivå får förklaringen som
  kortet **Du förstår**, som de levande, och den står i Din vandring.
  Förut kom den som ett besked.
- En rad från rundan man dog i, som "Ni träffar varandra samtidigt",
  kunde hamna först på ett senare kort. Nu glöms den när rundan är slut.
- Provspelet: docs/provspel/provspel-2026-12-14.md.

### En knapp i slutet: Till salen

- Krönikan har bara en väg ut, **Till salen** (och Enter, och samma knapp
  i översta raden). Den ersätter Tillbaka till lobbyn och Till salen.
- Knappen är rösten för att gå tillbaka, och salen visas direkt. Till
  höger står ens torn: läget, till exempel "2 av 3 vill tillbaka till
  lobbyn", vilka som är kvar, och lyktorna tända för dem som vill.
- Där står också **Tillbaka till krönikan** och **Lämna tornet**. När
  fler än hälften vill står nästa torns lobby på samma plats.
- Docs: docs/salen-och-lobbyn.md.

### Tecknen som ikoner

- **Tecknen** uppe till höger på kartan är små bilder ur spelkorten i
  stället för tecken ur typsnittet: ett hjärta för livet, en myntstapel
  för guldet, svärdet för Kraft, skölden för Försvar, flaskan för
  dryckerna och en dödskalle när man är död. Kompassen, pendeln och ögat
  har sina föremåls bilder. Livet blinkar när det är lågt.
- **Ett märke** står en stund under ett tecken när värdet ändras: +12 i
  guld när man tar guld, −2 i rött när man blir träffad, +1 när ett
  föremål höjer Kraft. För den som har valt mindre rörelse tonas det bara.
- Docs: docs/tecknen-som-ikoner.md.

### Introts torn i Blender

- **Tornet i introt** är renderat i Blender: ett fyrkantigt torn av
  sandsten med tinnar, skottgluggar och en port, i skymningen med ljus på
  ena sidan och skugga på den andra. Molnen, regnet, solen och åskan är
  som förut.
- I **blixten** syns tornet i ett kallt, hårt ljus i stället för som en
  svart siluett, och **fjällen** på muren, som annars nästan inte syns,
  framträder en kort stund.
- **Ögat** sitter mitt på framsidan där den översta gluggen skulle ha
  suttit, och blinkar och glöder som förut. Porten glimmar när Gå in i
  tornet visas, och övergången går in genom den.
- **Salen** har samma torn bakom tornlistan, med lyktorna framför.
- Bilderna är små (8–18 kB) och laddas i bakgrunden; till dess står det
  gamla tornet kvar.
- Docs: docs/introt-i-blender.md.

### Klassen önskas i lobbyn

- **Klassvalet** är borta. I lobbyn står klasskorten i en rad, och var och
  en kan **önska** en klass; ett klick på kortet visar det stort. Allas
  önskningar syns vid namnen, och korten visar hur många som önskar dem.
- När vandringen börjar fördelar tornet klasserna: den som ensam önskade
  en klass får den, och önskar flera samma avgör lotten. Den som förlorade
  eller inte önskade får en klass som ingen annan har, och inträdeskortet
  säger vem som fick ens önskan.
- Vandringen börjar direkt när alla är redo, utan skärmen och tidsgränsen
  för klassvalet.
- Docs: docs/klassen-i-lobbyn.md.

### Salen och lobbyn i en vy

- **Salen** har tornen till vänster och det valda tornet till höger. Ett
  klick på ett torn visar vilka som väntar där utan att man går in, och
  **Kliv in** går in i det. Bakom salen står tornet i skymningen med
  lyktorna för det torn som står till höger.
- **Lobbyn** är ingen egen skärm längre: när man står i ett torn som
  väntar är högersidan dess lobby, med vandrarna, rösterna, läget, Redo
  och **Lämna tornet**. Den som väljer ett annat torn står kvar i sitt
  tills hen trycker Kliv in där. Vandrarens bok och språkvalet står i
  salen.
- Sidan laddas inte om när man går in i ett torn, lämnar det eller går
  Till salen i slutet. Länken öppnar salen med lobbyn.
- Docs: docs/salen-och-lobbyn.md.

### Vandringspanelen är tillbaka

- **Bordet** är borttaget, och **vandringspanelen** står nere till vänster
  på kartan igen: Nu med draget, striden och de andra i rummet, rummet,
  läget med sömnmätaren, kammaren, kistan och Dra tillbaka, och sist
  Tidigare rundor (L), som fäller ut Din vandring medan panelen växer
  uppåt. Den man slåss mot står som ett kort ovanför panelen. Allt är som
  före bordet, utan telefonens delar.
- Docs: docs/vandringspanelen.md och Så blev det i
  docs/panelen-som-kort.md.

### Dagens torn tas bort

- **Dagens torn**, samma torn för alla under en dag, är borttaget. Det
  var parkerat sedan 2026-12-12 och syntes inte i salen. Koden, saltet,
  flaggan `-dagens` och listan i annalerna är borta, och salen, boken och
  slutskärmen nämner det inte längre. Kliv in, annalerna och fröet som
  människorna röstar om i lobbyn fungerar som förut.

### Bara datorn: mobilversionen läggs ner

- Spelet görs bara för en dator med tangentbord och mus. Telefonens
  layout, knapparna under kartan, Boken i översta raden, zoomen Rummet,
  den stora minikartan och pekpilarna vid dörrarna är borta.
- Den som öppnar spelet på en telefon eller surfplatta får en varning på
  introt och i salen: "Ormtornet fungerar bäst på en dator, med
  tangentbord och mus."
- Webbläsarprovet spelar med en stor och en liten dator i stället för en
  dator och en telefon. Docs: docs/utan-telefonen.md, och förslaget till
  telefonen ligger i docs/historik/mobilvyn.md.

### Bara bordet är kvar

- Av förslaget om panelen som kort är bara **bordet** kvar, som ersätter
  vandringspanelen. Tecknen och väskan står uppe till höger som förut, och
  vandrarkortet, handen och kombinationerna (att lägga på, stapla och
  para kort) är borta. Draget du gjorde står inte längre i Din vandring.

### Bordet och vandrarkortet: panelen och tecknen som kort

- Vandringspanelen är ett **bord** med kort som ligger kvar: draget (med
  baksidan upp tills du väljer), rummet som ett textkort med sin korta
  beskrivning som rubrik, motståndaren, de andra i rummet, kammaren med
  sömnmätaren som prickar, kistan och Dra tillbaka, som är ett kort man
  klickar på. Sist ligger **högen**, som breder ut tidigare rundor (L).
  Ett klick på ett kort visar det stort.
- På datorn står **handen** ovanför bordet: de drag du kan göra som små
  kort.
- Rundans kort **läggs på** kortet de ändrar (en fälla på rummet, ett slag
  på motståndaren, ormkortet på kammaren), kort av samma slag **staplas**
  med antalet i hörnet, och draget du gjorde ligger snett bredvid rundans
  kort och i Din vandring.
- Tecknen och väskan är **vandrarkortet**: klasskortet med ditt namn,
  livet som prickar, guldet, Kraft, Försvar och dryckerna, med föremålen
  instoppade under som remsor och tillstånden snett över. På telefonen är
  det ett band i översta raden. Minikartan är som förut.
- Docs: docs/panelen-som-kort.md (Så blev det, Att prova).

### Den som dör väntar på slutet

- Den som dör får inte längre skärmen Din vandring. Hen stannar på kartan
  och väntar på slutskärmen: draget säger Död, och
  tidigare rundor (L) går inte att fälla ut (`wantsChron` och `toggleLog`
  i `web/app.js`). Din vandring står kvar i den egna boken i slutet.

## 2026-12-13

### Nya kortsorter, steg 5: vandrarna som kort i placeringen, och docs

- I slutet står vandrarna som sina klasskort i placeringens ordning,
  vända upp ett i taget från sista plats: platsen i hörnet, klassens bild
  med kryss för den som dog, namnet med en rand i sin färg, titeln,
  utfallet och den största stunden. Vinnarens kort är guldigt. Ett klick
  öppnar boken under raden med kortet (`renderPeople` i `web/app.js`).
- README, CLAUDE.md och docs/nya-kortsorter.md (Så blev det, Att prova)
  beskriver de nya korten. Webbläsarprovet gick igenom utan fynd.

### Nya kortsorter, steg 4: epilogen som det sista stora kortet

- När vandringen är slut vänds epilogen upp som ett stort kort över
  krönikan, med ormens ögon, rubriken Sanningen (`epilog_rubrik`) och
  epilogen med ens egen mening. Ett klick låter det glida undan, och
  epilogen står kvar i krönikan. Kortet kommer en gång för varje vandring,
  också efter en omladdning (`showEpilogCard` i `web/app.js`).
  Webbläsarprovet kräver kortet och klickar bort det.

### Nya kortsorter, steg 3: tillståndskorten

- Källarvalven, att sitta fast, gift, mörker, ormens blick och det
  klingande guldet är små mörka kort först i väskans rad i stället för
  tecken, med rundorna kvar i hörnet. Ett klick visar kortet stort med
  förklaringen (`tillstand_*` i `data/spelarsidan.json`). Liv, skatt,
  Kraft, Försvar och drycker står kvar som tecken.

### Nya kortsorter, steg 2: motståndarkortet

- Den man slåss mot står som ett kort ovanför vandringspanelen: den
  korta beskrivningen och varelsens bild, livet som prickar och
  utsikterna, eller vandrarens namn och klass (`renderFoeCard` i
  `web/app.js`, `#motstand`). När striden har blivit lång får kortet
  märket trött (`strid_trott`, och `trott` i `fightView` i `monster.go`).
  Kortet vänds upp när striden börjar och glider undan när den är slut;
  ett klick visar det stort. Nu säger bara hur man slåss. På telefonen
  ligger kortet på tvären ovanför Nu, och kartan lämnar plats för det.

### Nya kortsorter, steg 1: föremålskorten

- Väskan är tre små kort med föremålets bild i stället för tecken och
  namn; en tom plats är en streckad ram. Ett klick visar kortet stort i
  kortvisningen med namnet, beskrivningen och Kraft eller Försvar som
  märken (`itemCard` i `web/app.js`). Ett förbannat föremål blir mörkt
  med ordet förbannad först när förbannelsen har visat sig, eller när ett
  föremål med två sidor har vänt. Ett föremål som vänder efter några
  rundor har rundorna kvar i hörnet, som också står i förklaringen
  (`foremal_*` i `data/spelarsidan.json`). Tornet skickar bilden,
  värdena, förbannelsen och rundorna (`itemView` i `items.go`).
  Förslaget: docs/nya-kortsorter.md.

### Vandringspanelen, steg 3: dokumenten

- README under "Vad en spelare ser" och styrningen, CLAUDE.md under
  spelskärmen (vandringspanelen i stället för panelen Nu, rumskortet som
  egen skiva och lådan, som står under Borttaget) och
  docs/vandringspanelen.md med Så blev det och Att prova. utan-loggen.md
  och mobilvyn.md hänvisar dit.

### Vandringspanelen, steg 2: tidigare rundor i panelen

- Lådan Din vandring är borta. Sist i vandringspanelen står knappen
  Tidigare rundor (L), som fäller ut Din vandring under nuet, den senaste
  rundan överst. På datorn växer panelen uppåt på kartan och rundorna
  rullar under nuet; på telefonen täcker de skärmen som lådan gjorde.
  När en ny runda börjar medan rundorna är utfällda hämtar sidan dem
  igen (`refreshJourney` i `web/app.js`). Styrningen säger "L tidigare
  rundor" (`hjalp_logg`, `logg_knapp`, `logg_stang`). Webbläsarprovet
  fäller ut och ihop rundorna i båda webbläsarna.

### Vandringspanelen, steg 1: Nu och rummet i en panel

- Panelen Nu och rumskortet är en panel, där rumskortet stod: nere till
  vänster på kartan på datorn och under kartan på telefonen. Uppifrån och
  ned står Nu, draget och svaret på ett drag som inte blev av, striden och
  de andra i rummet (`#me`), rummet (`#rumskort`) och läget: sömnmätaren,
  att man sitter fast eller är i källarvalven, kammaren, kistan och Dra
  tillbaka (`#lage`) (`renderNow` och `updatePanel` i `web/app.js`).
  Raden Nu under kartan är borta, så kartan blir högre på datorn. På
  telefonen lämnar kartan plats för draget och rummets första rad
  (`measureBars`) (docs/vandringspanelen.md).

### Hela vandringen i den egna boken

- Knappen Visa din vandring under epilogen är borta. Ens egen bok i
  placeringen har i stället knappen Hela vandringen bredvid Runda för
  runda, som visar vandringens sista kort och rundorna under boken
  (`goldBookEl` och `renderPeople` i `web/app.js`, `guldbok_hela_*` i
  `data/spelarsidan.json`). Webbläsarprovet öppnar den egna boken och
  Hela vandringen.

### Tornets händelser i vandrarens bok

- En port som sluter sig och tornets slumpade händelser handlar inte om
  någon vandrare. Nu står de i böckerna hos dem som var inne i tornet när
  de hände, men väger mindre än vandrarens egna händelser (`tornet` under
  `spelkort.berattelse`), så de tar bara en plats när hen har färre än
  fyra egna (`inside` i `chronicle.go`, `involves` i `berattelse.go`).
  berattelsen.md och guldboken.md beskriver boken som den är nu
  (docs/berattelsen-i-guldboken.md, steg 2 och 3).

### Berättelsen i vandrarens bok

- Den gemensamma berättelsen om vandringen är borta från slutskärmen.
  Ett klick på en vandrare i placeringen öppnar hens bok: vem hen var och
  hur det gick, högst fyra höjdpunkter som handlar om hen med var sitt
  spelkort, hur hen fick sitt guld och slutet, där vinnaren har kortet
  Vinnaren (`goldStory` i `guldbok.go`, `storyHighlights` i
  `berattelse.go`, `storyPartEl` i `web/app.js`). Guld som en höjdpunkt
  redan har berättat står inte en gång till (`guld` under
  `spelkort.berattelse`). Raden över placeringen säger att man väljer en
  vandrare för att läsa om hens vandring
  (docs/berattelsen-i-guldboken.md, steg 1).

### Loggen är borta också ur texterna

- Styrningen bakom ? säger "L Din vandring" i stället för "L hela loggen",
  och sidan utan WebGL säger att spelkorten, rumskortet och panelen Nu
  fungerar som vanligt, på båda språken (`hjalp_logg` och
  `karta_utan_webgl` i `data/spelarsidan.json`). Kommentarerna i
  `web/app.js` som talade om loggen säger nu rumskortet eller Din
  vandring.

### Namnet och välkomsten en gång i lobbyn

- Den som tappade förbindelsen i lobbyn, när telefonen somnade eller
  tornväktaren byttes ut, såg "Tornet kallar dig …" och välkomsten två
  gånger. I lobbyn lämnar man sin plats och kommer in som ny när sidan
  ansluter igen, och de gamla raderna stod kvar. Nu börjar raderna om vid
  varje anslutning (`connect` i `web/app.js`).

### Utan loggen: proven

- Robotarna skriver korten (`▣`), rumskortet (`▢`), beskeden (`»`) och
  svaren i panelen Nu (`…`), och webbläsarprovet letar efter rumskortet
  och minikorten på spelkortet (docs/utan-loggen.md, steg 6). Provspelet
  står i docs/provspel/provspel-2026-12-13-5.md: inga fel.

### Utan loggen: loggen är borta

- Spelet har ingen logg längre (docs/utan-loggen.md, steg 5). Allt som
  händer står på spelkorten, på rumskortet, i panelen Nu eller i ett
  besked, och kortraderna som sa samma sak som korten är borta.
- Knappen Loggen heter Din vandring och finns bara under vandringen. I
  lobbyn och slutet finns ingen låda: lobbyn har sina rader och slutet
  sin krönika.
- Den som är ute eller död hör inte längre ljuden genom väggarna och får
  inte tornets rader; hen ser de stora korten (solen, uppvaknandet), att
  någon annan kommer ut och ormen som somnar om, som besked.
- Raden om platsen i slutet är borta; placeringen står på slutskärmen.
- Ljudet för det man hör spelas när kortet kommer, inte när kortraden
  skrevs (`heardCards` i `web/app.js`).
- Rumskortet, spelkorten och beskeden läses upp av en skärmläsare
  (`aria-live`), som loggen gjorde.
- Protokollnumret är 2: en sida från före ändringen förstår inte tornet
  (`version.go`).

### Utan loggen: rumskortet

- Rummet man står i står på **rumskortet**, en mörk skiva där loggen
  stod: nere till vänster på kartan på datorn och under kartan på
  telefonen (docs/utan-loggen.md, steg 4, `Rumskort` i `web/app.js`). Det
  har beskrivningen när rummet är nytt och det man ser, eller att man
  känner igen rummet. Står man kvar och något ändras står allt man ser
  nu, och ändringen en stund under. I källarvalven säger det
  Källarvalven, och i mörkret att man inte ser rummet, också ett rum man
  känner (`darkRoom` i `here.go`). På telefonen visar det två rader och
  "mer".

### Utan loggen: inträdeskortet

- När vandringen börjar vänds **inträdeskortet** upp stort mitt på
  kartan, med klassens bild: klassen man fick (och att tornet valde den),
  porten man kliver in genom och att man hör de andra gå in genom sina,
  och första gången i webbläsaren synligheten (docs/utan-loggen.md, steg
  3, `entryCard` i `here.go`). Det står först i Din vandring, under
  Vandringen börjar. Porten står inte längre först i rummets
  beskrivning.
- Att klassen redan är tagen är ett besked.

### Utan loggen: beskeden

- Det som handlar om de andra eller om tornet och inte är ett spelkort
  är ett besked som står en stund överst på sidan och tonar bort
  (docs/utan-loggen.md, steg 2): någon ansluter, lämnar eller kommer
  tillbaka, tornet tar någons steg eller lämnar tillbaka dem, rösterna i
  slutet och att man själv är tillbaka. Att tornet snart stängs, eller
  stängs, står kvar tills någon gör något. I lobbyn står beskeden som
  förut, som rader under Redo (`noticeMsg` i `game.go`, `Besked` i
  `web/app.js`).
- Solen som snart går ner och solnedgången med tornets nåd är det stora
  kortet också för den som är ute eller död (`bigCardAll`).

### Utan loggen: raderna blir kort

- Det som stod som en rad under vandringen står nu på kortet det hör till
  (docs/utan-loggen.md, steg 1): segern och guldet efter en varelse och
  slaget som fällde den på varelsens kort, giftet som drycken tar på
  dryckens kort, kastkniven och träffen på ett kort, sökets fälla på
  fällans kort, föremålens guld vid porten på kortet Ute, guldet som blir
  kvar där man föll på dödens kort, näven som väcker ormen på
  uppvaknandet och duellen, garden och bakhållet mellan vandrare på
  kortet för slaget. Raden om skadan är borta; kortet och livet bland
  tecknen säger det.
- Väggen när draget avgörs, att man tvekade, att den man ville slå har
  gått och den fulla källan står i panelen Nu under nästa runda, tills
  man väljer ett drag. Att man är kvar i källarvalven står där så länge
  man är kvar.

### Korten vid nivåbytet

- Nivån byts efter rundans sammanfattning, så korten för ledtrådarna,
  Pilgrimens dryck och förklaringarna på nivå 4 kom bara som en kortrad
  och föll bort ur Din vandring. Ett kort som kommer efter
  sammanfattningen visas nu genast och står i Din vandring
  (`resolving` och `cardLog`). Det gäller också andetagen som alla hör
  när tornet når nivå 2.

### Loggen under vandringen

- Under vandringen står bara rundan som pågår i loggen: rummet, som följer
  med tills man går in i ett nytt, och en kortrad för varje kort. De
  förra rundorna och strecket "tidigare" är borta (docs/fler-spelkort.md,
  steg 4).
- Lådan (Loggen, L) visar under vandringen Din vandring, rundans kort
  runda för runda med den senaste överst, som sidan hämtar när lådan
  öppnas (`vandring` i `chronicle.go`). I lobbyn och slutet är den loggen
  som förut.
- Svaret på ett drag som inte blev av, som en vägg eller ingen dryck,
  står i panelen Nu tills man väljer ett annat drag eller rundan byts.

### Fler spelkort: söket och väskan

- Ett sök som inte gav något, en gång som inte leder någonstans, ett
  föremål som blir liggande för att väskan är full och ett förbannat
  föremål som Pilgrimen låter ligga blir svaga spelkort
  (docs/fler-spelkort.md, steg 3). Väggen, tvekan, källarvalven, mörkret
  i ett nytt rum och den fulla källan står kvar som rader.

### Fler spelkort: det som är bra att veta

- Också det som är bra att veta blir spelkort (docs/fler-spelkort.md,
  steg 2): solen som sjunker fortare, och det stora kortet när solen hoppar
  ända ner till en runda, mörkret som lättar och ljuset som tar det,
  Örtkvinnan och Tjuven med klassens bild, kniven som minns, spegelns syn
  på ett kort, en fälla som sover, att man sitter fast, varelsen som
  låter en vara och striden som blir lättare, vinken när man möter någon,
  att en annan kom ut eller upp ur valven, ledtrådarna, nivåbytet utan eko
  och förklaringarna på nivå 4.
- När tornet tar ens steg, och när man får dem tillbaka, kommer kortet
  Tornet tar dina steg genast, med en ny bild: en vandrare i trådar.

### Fler spelkort: det som ändrar guld, liv och plats

- Det som förut bara stod som en rad blir ett spelkort med kortraden i
  loggen (docs/fler-spelkort.md, steg 1): giftet som bränner och släpper,
  varje föremål som verkar, med texten när det tar slut på samma kort,
  det törstiga svärdet, kistan som gick till någon annan eller inte gick
  upp, det klingande guldet som tystnar, Tornet drar tillbaka som
  misslyckades, Pilgrimens dryck, den hemliga gången, porten som är
  stängd eller darrar, raset, kammaren som flyttar, ormen som somnar om,
  golvet som rycker till och slagen mellan vandrare som missar.
- Fjällamulettens text står på fällans kort i stället för ett eget.
- Det som nästan hände är svaga kort, och ordningen under `spelkort` har
  fått sorterna `port`, `sol`, `gift`, `gang`, `ai`, `ledtrad`, `klass`
  och `morker`.

### Det klingande guldet

- Skottpengen heter Det klingande guldet (The ringing gold): guldet hos
  den som bär mest börjar klinga, så att hela tornet hör det, och den som
  träffar hen tar dubbelt så mycket i tre rundor. Kortet visar en väska
  full av guld som klingar, i stället för ett sikte. Reglerna är desamma.

### Ljuden hörs

- När ett ljudkort kommer spelar sidan ett dämpat ljud, som genom en
  vägg: ett tungt andetag, mynt som klirrar, ett skrik eller ett dovt
  slag. Det hörs från vänster eller höger efter var det kommer ifrån på
  kartan (`heard` i `web/audio.js`, docs/ljuden-som-kort.md, steg 4).

### Riktningen på ljudkorten

- Andetagen, näven och skriket har en pil i bildens hörn åt det håll de
  kommer ifrån, vriden som kartan, där norr pekar snett uppåt höger
  (docs/ljuden-som-kort.md, steg 3).

### Ljud genom väggarna

- Rundans småljud (strid, fälla, varelse, någon som dricker eller går
  ut, benluren) och fotspåren står på ett kort, Ljud genom väggarna, i
  stället för sist i rumsblocket (docs/ljuden-som-kort.md, steg 2).
  Portarna man hör de andra gå in genom står kvar i det första blocket.

### Det man hör blir spelkort

- Andetagen bakom väggen, andetagen för alla vid nivå 2, näven ur
  guldhögen och skriket när någon dör är spelkort med egna bilder. I
  loggen står kortraden i stället för texten (docs/ljuden-som-kort.md,
  steg 1). Den som är ute eller död hör dem som förut, som en rad.
- Den som blir kvar när en annan vandrare bär timglaset får sitt sista
  kort direkt, och det står överst i Din vandring.

### De sällsynta händelserna

- Väggen faller kunde nästan aldrig hända, eftersom två vandrare måste
  stå vägg i vägg. Nu rasar väggen åt en annan vandrare som står högst tre
  rum bort; står hen längre bort än rummet bredvid hör den vars vägg
  rasade någon röra sig åt det hållet. Den kom 0–2 gånger på 400
  vandringar och kommer nu ungefär var femtonde.
- Varelsen drar sig undan gäller en strid som har pågått i tre rundor,
  också om ingen stred just den rundan.
- Vikterna är högre för de händelser som sällan är möjliga: Väggen faller,
  Varelsen drar sig undan och Fällorna visar sig 4, Den döde vandrar, Den
  varma vägen och Tornet drar tillbaka 3, och Golvet vrider sig 2. Alla
  händelser kommer nu minst var sextonde vandring med fyra vandrare.

### Rättat efter provspelet

- Den som går ut ur sin port och tillbaka känner igen den, i stället för
  att få hela beskrivningen igen.
- Rösten om fröet gäller en vandring; nästa gång i lobbyn börjar den om.
- Det egna tornet går att markera i salen också när alla platser är
  tagna (docs/provspel/provspel-2026-12-13-3.md).

### Gå tillbaka in i tornet

- Sidan kommer ihåg tornet man senast gick in i. I salen står det med "du
  vandrade här", och medan det vandrar går det att markera. Knappen heter
  då Gå tillbaka, och man kommer in som samma vandrare med samma guld och
  karta, också om ingen människa är kvar. Tornet stänger tio minuter
  efter att den sista människan har gått.

### Tillbaka till lobbyn

- Knappen En vandring till heter Tillbaka till lobbyn. Den är en röst som
  förut: när fler än hälften vill går alla till lobbyn tillsammans, och där
  röstar de om AI-vandrarna och fröet. Raden under knapparna säger det,
  också på telefonen.
- Visa kartan står inte längre i slutet, eftersom Visa allas vandring
  visar allas vägar. Den som har dött under vandringen har den kvar.

### Rösten om fröet

- I lobbyn kan var och en skriva in ett frö och rösta på det. När fler än
  hälften har röstat på samma frö får vandringen det, och samma frö ger
  samma torn. En sådan vandring räknas inte i annalerna.
- Slutet visar vandringens frö, utom i Dagens torn.

### Föremålens kort säger hur man fick dem

- Ett föremål man hittar, tar upp eller fogar ihop har ett kort som först
  säger hur man fick det (under en lös sten, två som fogades ihop) och
  sedan vad det gör. I loggen står kortraden (docs/historik/kort-och-loggen.md,
  steg 4).

### Kortraden för rundans kort

- Fällorna, striderna, varelsen som faller, det fria slaget, guldet,
  drycken, källan, källarvalven, döden, ute, förbannelsen, föremålet som
  vänder, näven, striden mellan vandrare, tornets händelser, ormens blick,
  Tornet drar tillbaka och kistan står bara på sitt kort. I loggen står
  kortraden (docs/historik/kort-och-loggen.md, steg 3).
- Fäller man varelsen står hur rundan gick i loggen, eftersom kortet då
  visar att den föll. Den som är kvar när solen går ner får raden i loggen
  som förut, eftersom kortet bara står i Din vandring.

### De stora korten i Din vandring

- Porten som stängs, solen som nästan är nere, solen som går ner med
  timglaset, timglaset och uppvaknandet står nu i Din vandring och som
  kortrad i loggen, i stället för texten en gång till
  (docs/historik/kort-och-loggen.md, steg 2). De som är ute eller döda och inte får
  kortet får raden som förut.

### Kortraden i loggen: ekot och varslet

- Ekot och varslet står bara på sitt spelkort. I loggen står en kortrad
  med ett minikort och kortets rubrik, och ett klick visar kortet stort
  (docs/historik/kort-och-loggen.md, steg 1).
- Raden "Ett eko når dig ur väggarna …" är borttagen; rubriken Ett eko
  säger det.
- Varslet står nu också i Din vandring.

### Visa allas vandring

- Knappen Se vandringen igen i slutet heter Visa allas vandring, eftersom
  reprisen visar allas vägar och inte bara ens egen.

### Rösten om AI-vandrarna i lobbyn

- Lobbyn har − och + för AI-vandrarna. Människorna röstar, som de röstar
  Redo, och rösten står vid namnet. Tornet tar mitten av rösterna och
  blir större eller mindre efter vandrarna.
- En människa som kommer in tar alltid en AI-vandrares plats, och den som
  går tar sin röst med sig. Utan röster fyller tornet upp till fyra som
  förut.

### Skårorna på solmätaren

- Solmätaren har tre skåror, där tornet förändras. En skåra tänds när
  solen har passerat den, så att man ser hur långt det är kvar till nästa
  nivå.

### Äldre regler i annalerna

- Reglerna har en **regelversion** (`version` under `regler` i
  `data/fallor.json`), som räknas upp för hand när reglerna ändras
  väsentligt. Version 2 började i dag med de sex klasserna och tornet
  utan ormens namn.
- Ett rekord i Tornets annaler som gjordes med äldre regler märks
  **äldre regler** (**older rules**), och en rad under listan förklarar
  märket.
- 30 dagar efter att reglerna ändrades försvinner de gamla rekorden ur
  annalerna. De tas inte bort från tornväktarens utfall, bara ur listorna.
- Rekorden som redan finns fick versionen som gällde dagen de gjordes:
  de från före i dag är märkta och försvinner 12 januari 2027.

### Spelkortet Tornet förändras

- När nivån byts får var och en ett spelkort, Tornet förändras, med
  raden om nivåbytet och ekot. Ekot på nivå 1 kommer som kortet Ett eko.
- Kortet kommer genast, som ett varsel, och står kvar i Din vandring.

### Brevet blev ett eko

- Brevet är borttaget, både som fynd och som händelsen Brevet under
  dörren. Tornet har nu tjugotre händelser.
- Brevens texter blev **ekon**: en gång på varje nivå hör var och en en
  röst från någon som gick i tornet förut, på nivå 1 med den första
  ledtråden och sedan när nivån byts. Ekot står i loggen, efter raden om
  nivåbytet.
- Pilen mot varelser behövs inte längre, eftersom varslen redan pekar ut
  dem. Pilen mot kammaren försvann, och AI-spelarna har inte längre den
  signalen att gå efter.

### Kliv in går in i det markerade tornet

- Ett klick på ett torn i salen markerar det i stället för att gå in.
  Kliv in går in i det markerade tornet.
- Kliv in går inte att trycka förrän man har markerat ett torn med
  lediga platser, och alltså inte alls när salen är tom. Tornväktaren
  väljer inte längre tornet åt en; Dagens torn gör det fortfarande.

### Vandrarens bok i salen, utan märket Mött

- Salen har knappen Vandrarens bok, som lobbyn. Boken visar allt från
  början, likadant för alla, också innan man har gått in i ett torn.
- Märket Mött är borttaget. Tornet håller inte längre reda på vad var och
  en har mött, och webbläsaren sparar det inte.

### Till salen fastnade i introt

- Till salen i lobbyn och i slutet visade introts torn och sedan
  ingenting. Sidan gick direkt vidare till salen innan salens skript
  hade laddats. Nu väntar den på det, och man kommer till salen.

### Kammaren som flyttar i reprisen

- Reprisen visar kammaren där den låg i varje runda. När ormen vaknar och
  kammaren flyttar står det "Runda N · ormen vaknar", den gamla kammaren
  blinkar till och har sedan en svag gulaktig kant (docs/repris.md). Förut
  syntes bara den sista kammaren, så det såg ut som om den som tog skatt
  före uppvaknandet aldrig hade varit där. Repriser som redan är delade
  ser ut som förut.

### Tornen heter Torn 1, Torn 2 …

- Tornen i salen har inte längre namn som Kråktornet, som sa att tornet
  var något annat än det är. De heter Torn 1, Torn 2 … (Tower 1 … på
  engelska) i den ordning de startas under dagen, och räkningen börjar om
  varje dag i Sverige (`tornnamn` i `data/namn.json`,
  `vaktare_nummer.go`). Annalerna och repriserna som redan finns har kvar
  de gamla namnen.

### Lobbyn vid tornets fot

- Lobbyn är en egen skärm och inte längre ett rum i tornet: vandrarna som
  väntar, läget och en stor Redo, med Vandrarens bok, språkvalet och Till
  salen under (docs/lobbyn.md). Kartan, tecknen och loggen visas först när
  vandringen börjar.

### En dryck till och småsakerna

- Alla börjar med en dryck, och Örtkvinnan med två (docs/smasakerna.md).
  I simuleringen når 32 och 35 % kammaren med fyra och sex AI-spelare,
  mot 26 och 28 % förut, och 19 och 17 % dör, mot 17 och 13 %.
- Tornet drar bara tillbaka den som gick ut när solen räcker minst sex
  rundor till. Förut räknades det i handsbredder, så när solen sjönk
  fortare kunde den som drogs in ha bara fyra rundor.
- Kartan visar kistan med två lås och ett rasat rum, som en hög sten,
  också på minikartan. Den som går in i väggen av ett ras ser rummet. I
  mörkret ritas inga murar runt ens rum, så att man ser att man kan
  pröva alla håll.
- Kompassen pekar bara mot öppna portar och säger till när alla har
  slutit sig. Den som bär timglaset får ett stort kort, Porten väntar på
  dig, när solen går ner.
- Den som drogs tillbaka in och dog står i placeringen som "drogs in och
  dog, 30 guld säkert ute", och guldboken slutar med det säkra guldet och
  platsen.
- AI-spelarna med ormens blick söker upp den vandrare de senast såg för
  att bli av med den, och de stridslystna jagar och anfaller den som har
  ett pris på sig.
- På telefonen står spelkortet nere till höger, så att rummet syns, och
  lådan med loggen ser inte längre tom ut under första rundan.
- Städning: de vaga texterna har ersatt originalen, den gamla bildkoden i
  kartan är borta, och en sen provspelare som inte hinner in går tillbaka
  till salen.

### Provspelare som spelar mer som människor

- Robotarna i `verktyg/provspelare.mjs` har lynnen: försiktig, girig,
  nyfiken, vild och vilsen. De går efter det de hör i loggen.
- De kan tänka som människor (`ORMTORNET_TAKT=manniska`), trycker ibland
  fel och står ibland still, stänger sidan, byter språk, går Till salen
  eller kommer in sent.
- `verktyg/provsammanfattning.mjs` räknar ihop vad robotarna såg och
  säger vilka händelser, föremål och spelkort som aldrig syntes.
- Provspelet med 60 vandringar hittade inga trasiga texter
  (docs/provspel/provspel-2026-12-13.md). Inget i spelet är ändrat.

### Lättare händelser

- Sex händelser som påverkade spelet minst är borta: Tornet andas,
  Tornet sluter sig, Ömsat skinn, Draget, Kryp som flyr och Spåren
  glöder (docs/lattare-handelser.md). Ormens skinn hittas nu som andra
  förbannade föremål.
- Sex nya händelser gör vägen till kammaren lite lättare:
  - **Källan** porlar fram nära den som har minst liv, och den som går
    in först får tillbaka två liv. Bara den skadade hör åt vilket håll.
  - **Fällorna somnar**: i tre rundor slår inga fällor till.
  - **Fällorna visar sig**: fällorna bakom allas dörrar får sina tecken.
  - **Den varma vägen**: före nivå 2 känner alla åt vilket håll
    kammaren ligger.
  - **Gången mot kammaren**: en vägg glider undan åt kammaren där någon
    står.
  - **Varelsen drar sig undan** efter tre rundors strid.
- AI-spelarna går till källan före vägen hem, runt fällorna som har
  visat sig och åt det håll det varma golvet pekar.
- I simuleringen når 1–2 procentenheter fler kammaren, och ormen vaknar
  något oftare. Lika många dör, och klasserna är lika jämna.

### Modigare AI-spelare

- Simuleringen visar hur många som nådde kammaren (tog minst en näve).
- AI-spelare som inte har tagit någon näve än vänder hem ett liv senare,
  och fortsätter om de har hört ormen nära (docs/modigare-ai.md).
- I kammaren tar plundraren en näve när ormen sover djupt, den som bär
  lite chansar mer, och den som bär ormens blick mindre.
- AI-spelarna går efter guldet ur sprickan, packningen, kistan och
  klirret från den som bär mest, och går runt rasade rum.
- AI-spelarna får varsel och går runt rum där varslet lovar en fälla
  eller en varelse, och ett brev som pekar mot kammaren leder dem dit.

### Sex klasser

- Klasserna är sex: Legoknekten, Tjuven, Örtkvinnan, Kartritaren,
  Ormtjusaren och Pilgrimen. Lyktbäraren, Spårfinnaren, Lyssnaren,
  Gravplundraren och Ormens präst är borta.
- Tjuven får dubbelt så mycket guld där någon har dött, och Pilgrimen
  får varsel dubbelt så ofta.
- Med sju eller åtta vandrare väljer de sista fritt när alla sex är
  tagna.
- Balansen efter simuleringen: Legoknekten har inget extra liv,
  Ormtjusaren har Försvar 2 och Kartritaren Försvar 2. På Normal vinner
  alla klasser nu 23–26 % av vandringarna med fyra AI-spelare.

### Utan tornets hemlighet

- Tävlingen om ormens namn är borta: inga delar av namnet i tornet, ingen
  viskning med V och inga invigda. Boken, berättelsen, guldboken och
  annalerna säger inget om det längre.
- Tornet som vaknar står kvar: avslöjandet som följer solen, varslen,
  tornet som förändras och epilogen.
- Timglaset ger fortfarande en runda till när solen har gått ner.

### En kortare logg

- Lobbyn säger inte längre vem som är redo, att man väntar vid porten,
  hur man blir redo, när AI-vandrare kommer och går eller vilken
  svårighet tornet har. Prickarna och texten på kartan visar det.
- Klassvalet ger en rad när vandringen börjar: "Du är legoknekten. Med
  dig går kartritaren, örtkvinnan och tjuven."
- Texten om att tornet är stort och mörkt visas bara första gången i
  webbläsaren.
- Solen säger bara till när tre rundor återstår; resten visar
  solmätaren.
- Vinnaren, epilogen och hur man vandrar igen står på slutskärmen, inte i
  loggen. Där står bara ens placering.
- En vandring till börjar en ny logg.

### Introt bara en gång

- Introt visas inte längre en andra gång när man går in i ett torn från
  salen. Sidan går direkt in, också när den laddas om mitt i en vandring.
  Ljudet startar vid första tryck eller tangent.

### Tornet utan spelledare, steg 3: varje vandrare sitt språk

- Tornet har inget språk längre. Var och en ser det på sitt eget, också
  när två står i samma rum: loggen, spelkorten, boken, slutet och
  berättelsen.
- Språket väljs med In English / På svenska i introt och salen och följer
  med in i tornet. Inne i tornet byter raden In English / På svenska i
  frågetecknet det, när som helst. Det som redan står i loggen står kvar.
- Salen visar tornets namn på ditt språk och det andra svagare under, så
  att vänner med olika språk hittar samma torn. Kliv in tar alla till
  samma torn, oavsett språk.
- Tornets annaler och en delad repris visas på läsarens språk.
- Salen säger "0 av 8 väntar" i stället för att räkna AI-spelarna två
  gånger.

### Tornet utan spelledare, steg 4 och 5: städningen och det lokala läget

- Värdsidan och spelledaren är borta, och med dem utkastningen, Läs om
  innehållet, fröet att skriva in och inställningarna.
- Tornets annaler är en lista. En gammal vandring på en annan svårighet
  än Normal står kvar, märkt med svårigheten.
- Salen visar inte längre svårigheten, som är densamma i alla torn.
- Kommer flera med Kliv in samtidigt hamnar de i samma torn.
- Det går inte längre att köra tornet på ett lokalt nätverk eller som
  Ormtornet.app. `go run .` och `./starta.sh` kör tornväktaren med
  sidorna på den egna datorn, för den som utvecklar.

### Tornet utan spelledare, steg 2: slutsidan

- Nytt torn heter **En vandring till**. Det är fortfarande en röst, och
  översta raden säger hur många som vill, till exempel "2 av 3 vill en
  vandring till".
- **Till salen** är ny i slutet. Den tar dig ut ur tornet och till salen,
  utan stormen, och du räknas inte längre i rösten.

### Tornet utan spelledare, steg 1: tornen i molnet

- Starta ett nytt torn i salen tar dig direkt till lobbyn i det nya
  tornet, som vandrare. Det finns ingen värdsida för tornen i molnet.
- Alla torn i molnet är likadana: Normal, AI-spelare upp till fyra
  vandrare, och AI:n tar över en frånvarande efter två rundor.
- Vandringen börjar när alla är redo, eller tio sekunder efter att fler
  än hälften är det. Väntetiden på 30 sekunder är borta: tornet väntar så
  länge det behövs.
- Värdnyckeln och Tillbaka till ditt torn är borta. Kliv in fyller bara
  torn som Kliv in har öppnat.

## 2026-12-12

### Tornet i molnet, steg 1

Förberedelse för att tornet ska kunna köras på servern
([docs/server.md](server.md)). Inget ändras för den som spelar:

- Tornet kan köras i molnläge (`-moln`) och lyssna på ett unix-uttag.
  Då känns spelledaren igen på ett huvud från tornväktaren i stället för
  på datorn, och inställningarna kommer från spelledarens webbläsare.
- Tornet säger sin version och sitt protokoll när någon ansluter, och i
  `/intro`. `-version` skriver versionen.

### Tornet i molnet, steg 2

- Tornväktaren (`-vaktare`) startar ett torn per spelledare, skickar
  spelarna dit med spelarnyckeln och gör den med värdnyckeln till
  spelledare. Den har gränser för antalet torn, nya torn och förbindelser
  per IP-adress och för gissningar, och ett torn lever högst ett dygn.
  Ingen sida använder den än.

### Tornet i molnet, steg 3

- Tornväktaren byter till en ny version med SIGHUP (`systemctl reload`)
  utan att stoppa tornen. De som spelar tappar anslutningen några sekunder
  och kommer tillbaka, och vandringen fortsätter på den version den
  började med. Nya torn får den nya versionen.

### Dagens torn parkeras

- Dagens torn är parkerat: salen visar inte knappen, och annalerna har
  ingen lista för dagen. Koden ligger kvar bakom `dailyOpen` i
  `dagens.go`, och `true` där öppnar det igen.
- Tornväktaren säger i `GET /ormtornet/torn` om Dagens torn går att
  välja, och ett Kliv in som ber om det får ett vanligt kliv in-torn.

### Trafiken

- Tornväktaren skickar högst 100 kB i sekunden i svar till en adress, med
  plats för 4 MB på en gång, och en adress får öppna högst en ny
  förbindelse i sekunden, med plats för tio. Så kan ingen dra mycket
  trafik från servern, som är det enda som skulle kunna kosta något.
- Trafikvakten på servern räknar den utgående trafiken varje timme. Den
  varnar över 5 TB i månaden och stoppar tornväktaren över 15 TB.

### Missbruk av servern, steg 5: annalerna

- En vandring där spelledaren har skrivit in fröet räknas inte i
  annalerna. Ett slumpat frö räknas som förut.
- Dagens torn får sitt frö från datumet och ett salt som bara servern
  känner, så att ingen kan räkna ut dagens torn i förväg. Fröet står inte
  heller i dagens repriser. Dagens frö blir alltså ett annat från och med
  utläggningen.

### Missbruk av servern, steg 4: lobbyn

- Den som inte har gjort något på två minuter i lobbyn eller slutet
  räknas inte när majoriteten räknas, och kan inte längre hindra de andra
  från att börja. Alla behövs fortfarande för att börja genast.
- Spelledaren kan kasta ut en vandrare under Vid porten på värdsidan, i
  lobbyn och i slutet. Hen får ett besked och kommer inte in i tornet
  igen förrän nästa vandring har börjat.

### Missbruk av servern, steg 3: takten och processorn

- Tornväktaren tar emot högst 20 förfrågningar i sekunden från en adress,
  med plats för 60 på en gång, och svarar `for_manga` på resten.
  WebSocket räknas för sig.
- Tornet tar emot högst 20 meddelanden i sekunden från en förbindelse och
  kastar resten. Kommer det för många i tio sekunder i sträck stängs
  förbindelsen. Det gäller också tornet på den egna datorn, men ingen
  sida skickar så många.
- Tjänstefilen får `CPUQuota=150%`. Den läggs inte ut med en push, så
  `deploy/installera.sh` kördes igen på servern samma kväll, med samma
  nyckel för utläggningen. Gränsen gällde direkt, utan omstart.

### Missbruk av servern, steg 2: torn som ingen använder

- I molnet stänger tornet i lobbyn och slutet när ingen människa har gjort
  ett drag, tryckt Redo, valt klass eller viskat på 30 minuter
  (`-autostopp-lobby`), även om förbindelser står öppna. En minut innan
  står "Tornet stänger om en minut om ingen gör något." i loggen. Tornet
  på den egna datorn påverkas inte.

### Dagens torn efter ett versionsbyte

- Ett Dagens torn var ett vanligt kliv in-torn efter ett versionsbyte på
  servern, och Kliv in kunde skicka vem som helst dit. Nu följer datumet
  med till den nya tornväktaren.

### Missbruk av servern, steg 1: gränserna per adress

Första steget i [docs/missbruk.md](missbruk.md). Inget ändras för den som
spelar som vanligt:

- En IPv6-adress räknas som sitt /64 i alla gränser per adress, så att
  den som har ett helt nät inte får nya gränser för varje adress.
- En adress kan ha högst två torn öppna samtidigt. Kliv in-tornen räknas
  inte. Ett tredje svarar `for_manga`, och ett torn som stänger ger plats.
- Tornväktaren rensar listorna per adress varje minut, så att de inte
  växer med varje ny adress.

### Språkvalet i introt och salen

- Introt och salen på GitHub Pages har knappen **In English** (**På
  svenska**) uppe till höger. Kliv in, Dagens torn och ett nytt torn
  får det valda språket, så den som vill spela på engelska kan nu göra
  det utan en spelledare. Valet sparas i webbläsaren, och utan val följer
  sidan webbläsarens språk.

### Nivå 4, steg 7: Dagens torn

- Salen har knappen **Dagens torn**: samma torn för alla under en dag,
  med samma rum, fällor och kammare. Det har Normal och fyra vandrare,
  och AI-spelare fyller upp till fyra.
- Tornets annaler i boken har en tredje lista, **Dagens torn**, med de
  som bar ut mest guld från dagens torn i dag. Den börjar om vid
  midnatt, och slutskärmen säger var man kom i den.

### Nivå 4, steg 6: provspel med robotar

- En vandring som just har tagit slut går inte längre förlorad när
  spelledaren stänger tornet direkt efteråt: tornväktaren hämtar den
  först. Det gäller också torn som stängs efter livslängden.
- Molnprovet (`verktyg/molnprov.mjs`) kan låta robotar kliva in medan
  spelledarnas torn spelar (`--klivin`), och provar till sist att
  repriserna och annalerna har sparats.

### Nivå 4, steg 5: annalerna

- **Tornets annaler** är en ny flik i Vandrarens bok på GitHub Pages: de
  tio som bar ut mest guld från tornen i molnet, den här veckan och
  någonsin, för varje svårighet, med en länk till reprisen. Bara den som
  kom ut och spelade hela vandringen själv står där; AI-spelare och den
  som AI:n tog över räknas inte.
- Ens egna rader märks **du**, i den egna webbläsaren.
- Slutskärmen säger var man kom, till exempel "Du kom på plats 4 den här
  veckan i Tornets annaler, på Normal", och ett klick öppnar fliken.

### Nivå 4, steg 4: delade repriser

- I ett torn i molnet har slutskärmen **Dela reprisen** bredvid Se
  vandringen igen. Den kopierar en länk till en ny sida, `repris.html`,
  där vem som helst med länken kan se reprisen och placeringen i 30 dagar.
  Ett torn på engelska ger en länk med de engelska texterna.
- Tornväktaren sparar varje vandring i molnet: en rad i `utfall.jsonl` och
  reprisen i `repriser/`. Repriser äldre än 30 dagar tas bort, och de
  äldsta när alla tar mer än 200 MB.

### Salen, steg 3: fliken tas bort

- På GitHub Pages ligger alla torn i molnet. Tornet i spelledarens flik,
  med WebAssembly och WebRTC, är borta, och så knappen Öppna tornet i min
  flik i introt och i salen. Programmet för Mac i ett lokalt nätverk finns
  kvar.
- Svarar servern inte säger introt det, och knappen blir Försök igen.
- En gammal länk till ett torn i en flik leder till introt, som säger att
  sådana torn inte finns längre. Värdsidan utan länk går till introt.

### Salen, steg 2: salen

- På GitHub Pages leder introt nu till **salen**, med alla torn i molnet:
  namnet, läget (väntar, vandrar, vid slutet), hur många som väntar,
  svårigheten och språket. Där finns Starta ett nytt torn och Kliv in, och
  ett klick på ett torn som väntar tar en in. Alla torn står i salen; valet
  Privat eller Öppet och listan Öppna torn i introt är borta
  (docs/salen.md).

### Salen, steg 1: majoriteten

- **Redo är en röst.** Vandringen börjar genast när alla människor är
  redo, och tio sekunder efter att fler än hälften är det; de som inte var
  redo följer med. AI-spelarna har inga röster. Översta raden visar till
  exempel "2 av 3 redo · vandringen börjar om 9 s". Samma sak gäller Nytt
  torn i slutet (docs/salen.md).

### Nivå 4, steg 3: Kliv in

- I molnet har introt knappen **Kliv in**, för den som bara vill vandra.
  Man hamnar i ett torn utan spelledare, som fylls upp med AI-spelare till
  fyra vandrare och startar när alla är redo, eller 30 sekunder efter att
  den första kom (docs/niva4.md).

### Nivå 4, steg 2: öppna torn

- I molnet kan spelledaren göra tornet **Öppet** under Bjud in på
  värdsidan. Ett öppet torn står i listan **Öppna torn** i introt så länge
  det är i lobbyn och har plats, med hur många som väntar, svårigheten och
  språket, och ett klick tar en in (docs/niva4.md).

### Nivå 4, steg 1: tornet berättar

- Ett torn i molnet berättar för tornväktaren om sitt läge och om varje
  vandring som tar slut, med placeringen och reprisen. Det syns inte för
  spelarna än; det är grunden för öppna torn, annalerna och de delade
  repriserna (docs/niva4.md).

### Tornet i molnet, steg 9 (påbörjat)

- En sida för ett torn som har stängt frågar inte längre servern varje
  sekund.
- Provspelet över internet med robotar är gjort; provet med människor
  står i docs/provspel/provspel-2026-12-12.md.

### Tornet i molnet, steg 8

- Tornväktaren är installerad på servern, bredvid reläet för
  Midsommarnattens tjuv och Killes bordstjänst, och hemligheterna finns på
  GitHub. Från nästa publicering visar introt på GitHub Pages valet mellan
  molnet och fliken.

### Tornet i molnet, steg 7

- Filerna för servern i `deploy/`: tjänsten, vägen i Caddy,
  utläggningsskriptet som lägger tillbaka den förra versionen om den nya
  inte svarar, och `installera.sh`.
- Arbetsflödet för sidan lägger ut tornväktaren på servern före sidan.
  Så länge hemligheterna saknas hoppas det över, och sidan blir som förut.

### Tornet i molnet, steg 6

- `verktyg/molnprov.mjs` öppnar många torn på en tornväktare, låter
  robotarna spela i dem och mäter minnet och processortiden per torn.
  20 torn med åtta vandrare i varje använder ungefär 20 MB per torn, och
  gränserna står sig (docs/server.md).
- Provspelaren kan ansluta till ett torn i molnet med hela adressen.

### Tornet i molnet, steg 5

- Introt på GitHub Pages har två knappar när molnet finns: Öppna tornet i
  molnet och Öppna tornet i min flik. Har spelledaren redan ett torn i
  molnet står Tillbaka till ditt torn i stället för den första.
- Svarar molnet inte, eller är det fullt, står bara Öppna tornet i min
  flik, med en rad om varför.

### Tornet i molnet, steg 4

- Spelarsidan och värdsidan kan nå ett torn i molnet, från en länk med
  `&moln=1`. Värdsidan har då egna texter, och knappen Värdsidan på en
  annan enhet ger en värdlänk, så att spelledaren kan fortsätta från
  telefonen.
- Den som har länken till ett torn som har stängt, eller en länk som inte
  stämmer, får veta det i stället för att sidan letar vidare.
- Ett torn i molnet går ännu inte att öppna från introt.

Äldre ändringar: [november 2026](andringar/2026-11.md).
