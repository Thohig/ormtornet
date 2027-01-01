# Ormtornet

En dungeon crawler för 1–8 spelare i webbläsaren, från en länk på GitHub
Pages (<https://thohig.github.io/ormtornet/>). Tornen finns bara i molnet;
`go run .` kör tornväktaren med sidorna på den egna datorn, för att
utveckla (`dev.go`). README beskriver spelet, flaggorna och filerna, på
engelska.

## Arbetssätt

- Skriv på svenska, både i svar och i spelets texter. README är på
  engelska sedan 2026-12-19, och innehållslistan `docs/README.md` likaså;
  de andra dokumenten i `docs/` är på svenska. Spelet finns också
  på engelska: en ny eller ändrad text ska in både i `data/` och i
  `data/en/` (se [docs/engelska.md](docs/engelska.md)).
- Bygg i steg. Gör en commit efter varje steg och stanna sedan så att
  användaren kan testa innan nästa steg.
- Allt innehåll (rum, fällor, varelser, texter, ledtrådar) ligger i `data/`
  och ska kunna ändras utan att röra koden.
- Undvik långa rader med upprepade tecken i kod och utdata. Bygg ramar och
  mätare med fast bredd i kod.
- Att tornet är ormen får aldrig sägas rakt ut i spelet förrän i slutet;
  avslöjandet låter spelarna förstå det själva.

## Ord

Så här skiljer vi på sakerna när användaren ger instruktioner:

- **tornen**: ingen leder ett torn (docs/utan-spelledare.md). Alla torn
  har samma inställningar (Normal, AI-spelare upp till fyra vandrare
  eller så många som människorna i lobbyn röstar på, `klivin.go`), den
  som startar ett torn går in i det och spelar, och salen är den enda
  vyn.
- **länken**: adressen med kod och nyckel
  (`#torn=<kod>&nyckel=<nyckel>&moln=1`) som salen öppnar för att ansluta
  till ett torn i molnet (`web/natet.js`). Ingen bjuder in med den; alla
  kommer in via salen.
- **salen**: skärmen på spelarsidan efter introt på GitHub Pages, med
  alla torn i molnet, deras namn (Torn 1, Torn 2 … i den ordning de
  startas under dagen, `tornnamn` i `data/namn.json`, `vaktare_nummer.go`) och läge,
  knappen Starta ett nytt torn till vänster, och det valda tornet till
  höger: vilka som väntar där och Kliv in, eller **lobbyn** när man står
  i det (`web/salen.js`, `vaktare_salen.go`, `GET /ormtornet/torn`,
  docs/salen.md, docs/salen-och-lobbyn.md). Bakom står tornet i
  skymningen med lyktorna. Man går in i och ut ur ett torn utan att sidan
  laddas om (`byt` och `lamna` i `web/natet.js`, `enterTower` och
  `toHall` i `web/app.js`). Alla torn är öppna.
- **spelarsidan**: sidan på `/` som spelarna öppnar, med vyerna introt,
  salen, spelet och krönikan. Tornet ger varje vandrare ett namn (`names.go`, `data/namn.json`). Spelet har faserna lobbyn,
  vandringen och slutet (`lobby`, `spel`, `slut`). README (på engelska) beskriver under "What a player sees"
  vad en spelare möter. **Lobbyn** står till höger i salen, med tornets
  namn, vandrarna, klasskorten att önska, rösterna, läget, Redo och
  Lämna tornet, och en
  **lykta** för varje vandrare vid tornets fot bakom salen som tänds när
  hen är redo (`#lobbyBox`, `renderLobby` och `lobbyScene` i
  `web/app.js`, `lobbyn.go`, docs/lobbyn.md, docs/salen-och-lobbyn.md);
  kartan visas först när vandringen börjar.
- **spelskärmen**: vyn spelet på spelarsidan. Delarna heter:
  - **översta raden**: solmätaren, **prickarna** (vandrarna i sin färg och
    med sin **form**, cirkel, triangel, fyrkant och så vidare,
    fyllda när de har valt drag eller är redo, med namn i lobbyn och
    slutet; under vandringen bara den egna), tiden och knappen Redo (Till salen i slutet),
  - **tecknen**: statusen uppe till höger på kartan (klass, liv, skatt,
    Kraft, Försvar, drycker), med ikoner ur spelkortens motiv
    (`Kort.ikon` i `web/kort.js`) och ett **märke** som +12 eller −2 en
    stund under ett värde som ändras (docs/tecknen-som-ikoner.md), och under dem **tillståndskorten** (fast,
    källarvalven, gift, mörker, ormens blick och det klingande guldet,
    små mörka kort med rundorna kvar) och väskan, med förklaringar
    (docs/nya-kortsorter.md),
  - **motståndarkortet**: den man slåss mot som ett kort ovanför
    vandringspanelen, med livet som prickar, utsikterna och märket trött
    (`renderFoeCard` i `web/app.js`, `#motstand`),
  - **frågetecknet**: styrningen, som ligger bakom ? på kartan,
  - **spelkortet**: rundans kort, som vänds upp till höger på kartan
    med bild, rubrik och text för rundans viktigaste händelse, rundans
    rader under (`summary.go`, `sam_` i `data/texter.json`). Rundans två
    nästa kort står lika stora till vänster om det, i
    **raden** (`renderRow` i `web/app.js`), och resten av rundans kort
    som **minikort** (`spelkort.go`,
    `showRoundCard` i `web/app.js`, bilderna i `modeller/kort/`, som
    `verktyg/rensa-motiv.py` gör `web/kortmotiv.js` av, ordningen
    under `spelkort` i `data/texter.json`). **Ormkortet** är spelkortet
    när du tar en näve,
  - **det stora kortet** mitt på kartan (`#storkort`): **uppvaknandet**,
    kortet Ormen vaknar som alla ser (`showWakeCard` i `web/app.js`), en
    port som stängs, solen och att komma ut,
  - **minikartan**: allt man har upptäckt, platt och vridet som kartan,
    uppe till vänster på kartan (`web/minikarta.js`, docs/minikartan.md),
  - **sömnmätaren**: hur djupt ormen sover, i läget i vandringspanelen i
    skattkammaren,
  - **vandringspanelen**: en mörk skiva nere till vänster **på kartan**
    (`#panel`, `placeSide` i `web/app.js`, docs/vandringspanelen.md).
    Uppifrån och ned: **Nu**, draget, svaret på ett drag som inte blev av,
    striden och de andra i rummet (`#me`, `renderNow`), **rumskortet**,
    **läget** (sömnmätaren, att man sitter fast eller är i källarvalven,
    kammaren, kistan med två lås och knappen Dra tillbaka, `#lage`) och
    sist **tidigare rundor** (knappen Tidigare rundor, L, `toggleLog`),
    som fäller ut Din vandring under nuet medan panelen växer uppåt.
    Panelen ersatte panelen Nu under kartan, rumskortet som egen skiva och
    lådan 2026-12-13. Bordet ersatte den på förmiddagen 2026-12-14 och
    togs bort samma dag (docs/panelen-som-kort.md),
  - **rumskortet**: rummet man står i, som text utan bild och namn, i
    vandringspanelen under draget och striden (`Rumskort` i
    `web/app.js`): beskrivningen när rummet är nytt och det man ser (beskrivet,
    inte förklarat) (`here.go`, `har_` i `data/texter.json`,
    `spar_efter` i `data/fallor.json`). Står man kvar och något ändras
    står allt man ser nu, och ändringen en stund under. Ett känt, tomt
    rum ger "Du känner igen rummet" med den korta beskrivningen
    (`har_igen`). I mörkret säger det att man inte ser (`darkRoom`), och
    i källarvalven bara Källarvalven. Ormens värme står sist på kortet
    (`varme.go`). Spåren i rummet står på kortet Spåren, och näven och
    skriket på egna kort, bara för dem i samma rum; det som händer i ett
    annat rum hörs inte (docs/bara-det-egna.md). Att värmen når längre ut
    från nivå 2 står på kortet Tornet förändras,
  - **inträdeskortet**: det stora kortet när vandringen börjar, med
    klassens bild, klassen, porten man kliver in genom och första gången
    synligheten (`entryCard` och
    `atTheGate` i `here.go`). Det står först i Din vandring, under
    Vandringen börjar,
  - **beskeden**: det som handlar om de andra eller om tornet och inte är
    ett kort (någon ansluter, lämnar eller tas över, tornet stänger
    snart), en stund överst på sidan (`noticeMsg` i `game.go`, `Besked`
    i `web/app.js`); i lobbyn som rader under Redo.

  Det finns ingen logg (docs/utan-loggen.md): allt står på spelkorten,
  i vandringspanelen eller i ett besked. Föreslå inte att något
  ska stå "i loggen".
- **namnen**: rum, fällor och varelser har inga namn för spelarna, bara
  beskrivningar. `namn` i `data/` syns aldrig för spelarna; där en text
  behöver nämna något står den **korta beskrivningen** (`kort`, och
  `kort_bestamd` för varelserna, och `kort_igen` när striden har pågått
  en runda). Ormen, skattkammaren och föremålen har namn.
- **frånvarande vandrare**: AI:n tar över efter två rundor en vandrare
  vars människa har lämnat eller står still, alltså inte väljer något drag
  (`takeover.go`). Ett eget
  drag, eller att komma tillbaka, ger vandraren tillbaka.
- **tornets dator**: datorn som kör servern.
- **fröet**: talet som avgör tornet; samma frö och samma drag ger samma
  vandring (`seed.go`). Människorna i lobbyn kan rösta om ett frö, och
  när fler än hälften har röstat på samma får vandringen det; slutet visar
  vandringens frö (`frovalet.go`). Den som provar kan också välja det med
  `-fro`. En vandring med ett valt frö räknas inte i annalerna.
- **språket**: varje vandrares eget språk, svenska eller engelska
  (`c.lang` i `game.go`). Tornet har inget eget språk: det läser båda och har varje text som skiljer sig som en **markör** med
  båda språken, och `g.send` väljer mottagarens (`tvasprak.go`,
  `lang.go`). Översättningarna ligger i `data/en/` med bara texter.
  Introt och salen har **språkvalet**, knappen In English / På svenska,
  som är ens språk och följer med in i tornet, där samma val står i
  frågetecknet (`PageLang` i `web/app.js`).
- **sidornas texter**: spelarsidans egna texter i
  `data/spelarsidan.json`. HTML:en har nycklar (`data-t`), och skripten
  använder `t()` (`web/texter.js`).
- **synligheten**: att vandrarna bara ser varandra när de står i samma rum
  och var och en har sin egen karta med de rum hen själv har gått igenom.
  Det är spelets enda läge; det går inte att välja något annat. Spåren och
  ljuden från grannrummen hör till den (`sounds.go`). Se
  [docs/synlighet.md](docs/synlighet.md).
- **stormen**: introts moln, regn, blixtar, åska och musik. Tornet i
  introt och bakom salen är renderat i Blender (`web/bilder/`,
  `verktyg/rendera-introt.py`, docs/introt-i-blender.md); ändra det i
  skriptet och rendera om.
- **krönikan** (skärmen): vyn `chronscreen` på spelarsidan (`renderChron` i
  `web/app.js`), som alla ser i slutet; den som dör väntar på kartan
  till dess. **Din vandring** är rundans kort runda för
  runda (`vandring` i tillståndet, `journeyOf` i `chronicle.go`,
  `addJourney` i `summary.go`), med vandringens sista kort överst, vad
  skadan kom av, tysta rundor
  ihopslagna och märket "tornet styrde". I slutet ser alla
  först epilogen som ett stort kort (`showEpilogCard`) och sedan
  **placeringen**, ett klasskort för var och en med **titeln** (den girigaste,
  jägaren …) och den största stunden, där ett klick öppnar vandrarens
  **guldbok**, hens bok: vem hen var och hur det gick, **höjdpunkterna**
  som handlar om hen, och tornets egna när hen var inne, med var sitt
  spelkort (`berattelse.go`,
  docs/berattelsen.md), hur hen fick sitt guld och slutet, och raderna
  **runda för runda** bakom en knapp (`guldbok.go`, docs/guldboken.md,
  docs/berattelsen-i-guldboken.md). Det finns ingen gemensam berättelse.
  Ens egen bok har knappen **Hela vandringen** med Din vandring. Sedan
  epilogen. Knappen Visa allas vandring
  visar **reprisen**: allas vägar runda för runda på tornet som det blev
  (`replay.go`, `web/repris.js`, docs/repris.md), och i molnet **Dela
  reprisen**, en länk till `repris.html` på Pages som tornväktaren
  lämnar ut i 30 dagar (`vaktare_repris.go`, docs/niva4.md). I slutet står en enda väg ut,
  **Till salen** (och Enter): en röst som Redo i lobbyn, och salen med
  ens torn till höger, med läget, Tillbaka till krönikan och Lämna
  tornet, tills nästa torns lobby står där (`tillSalen` i `web/app.js`,
  `renderSlut` i `web/salen.js`).
- **dörrarna som lyser**: dörrarna ur ens rum lyser på golvet på kartan,
  och ett tryck på dörren eller på rummet bakom går dit, som piltangenterna
  (`ritaDorrar` i `klient/src/karta.ts`). Den valda lyser i vandrarens
  färg, och i mörkret lyser det svagt vid varje vägg. De ersatte
  tangenterna vid dörrarna 2027-01-01.
- **minikort**: ett litet spelkort på spelkortet och i krönikan (`Kort.mini` i `web/kort.js`). Ett klick
  visar det stort i **kortvisningen**, ett lager över hela sidan
  (`showCardPopup` i `web/app.js`). I Din vandring står rundans kort som
  små spelkort med bild och rubrik.
- **boken**: Vandrarens bok, hjälpsidan i ett lager över spelarsidan
  med flikar (`web/bok.js`, `bok.go`, `GET /bok`, `bok_*` i
  `data/spelarsidan.json`, `bok` i `data/monster.json`,
  `data/fallor.json`, `data/handelser.json` och `data/ormen.json`). Den visar allt från början, likadant för
  alla, utan märken för det man har mött. Den finns
  i salen, i lobbyn och under vandringen; i salen läser den
  `texter/bok.<språk>.json` från sidbygget (`writeSite` i `sida.go`). På Pages
  har den också fliken **Annalerna**, Tornets annaler från tornväktaren
  (`vaktare_annaler.go`, docs/niva4.md). Den får
  aldrig visa namnen eller säga rakt ut vad tornet är
  ([docs/vandrarens-bok.md](docs/vandrarens-bok.md)).
- **väskan**: föremålen under tecknen som **föremålskort**, med en plats
  för varje föremål man kan bära; ett klick visar kortet stort (`itemCard`
  i `web/app.js`, docs/nya-kortsorter.md).
- **önskan**: klassen man önskar i lobbyn, bland **klasskorten** i en rad
  med hur många som önskar varje klass (`renderLobbyClasses` i
  `web/app.js`, `onskan.go`, docs/klassen-i-lobbyn.md). Allas önskningar
  syns vid namnen. När vandringen börjar fördelar tornet klasserna: den
  som ensam önskade en klass får den, en krock avgörs med lott ur fröet,
  och den som förlorade eller inte önskade får en klass som ingen har.
  Inträdeskortet säger vem som fick ens önskan. Under vandringen står
  klassen bland tecknen som ett litet klasskort; ett klick visar det
  stort (`showClassCard`).
- **klasser**: det vandrarna önskar i lobbyn (`classes.go`,
  `data/klasser.json`). De är sex (docs/utan-hemligheten.md): Legoknekten, Tjuven, Örtkvinnan,
  Kartritaren, Ormtjusaren och Pilgrimen. Var och en finns en gång tills
  alla är tagna.
- **föremål**: det vandrarna hittar och bär, högst tre (`items.go`,
  `data/foremal.json`). Alla verkar av sig själva; inget används med
  en tangent. Några är förbannade. Två som hör ihop **fogas ihop**
  till ett nytt, en **kombination** (`av` i `foremal.json`,
  docs/kombinationer.md). Några har **två sidor** och **vänder** efter en
  nivå eller några rundor (`vander_niva` och `vander_rundor`,
  docs/tva-sidor.md).
- **tornet förändras**: att fällorna ändras från nivå 3 och portarna
  sluter sig på nivå 4 (`change.go`, `forandring` i `avslojande.json`).
- **avslöjandet**: att tornet visar vad det är i fyra nivåer som följer
  solen (`reveal.go`, `data/avslojande.json`). Det är alltid på.
- **striden**: det enda stridsvalet är anfall (A). **Kraft** är hur lätt
  man träffar och **Försvar** hur svår man är att träffa (klasser,
  varelser och föremål); varelsens **lynne** är chansen att den anfaller
  när man gör något annat. Att vänta i strid är att hålla **garden**
  (`monster.go`, `traff` i `data/monster.json`, docs/bara-anfall.md).
  En **lång strid** blir lättare åt båda hållen efter fyra rundor mot
  samma varelse (`fightTick` och `weary`, `trott_efter` och
  `trott_per_runda`).
- **kammaren**: ligger nästan var som helst, men ingen har den mycket
  närmare än de andra (`plats` i `data/ormen.json`, `chamberSpots` i
  `game.go`, docs/ormens-plats.md), och flyttar när ormen vaknar; den
  gamla blir ett rum med **löst guld** (`moveChamber` i `serpent.go`,
  `spillGold` i `guld.go`). **Värmen** från ormen känns på rumskortet där man
  står, starkare närmare kammaren och utan riktning (`varme.go`), och
  bara de i kammaren ser vem som tar en näve (docs/bara-det-egna.md).
- **händelserna**: tornets arton slumpade händelser, var och en med ett
  eget spelkort (`tornhandelser.go`, `data/handelser.json`,
  docs/handelser.md). De fem **händelserna mellan vandrarna** står i
  `vandrarhandelser.go` (kistan med två lås är ett kort i rummens lek),
  bland dem **Tornet drar tillbaka**: den som ligger
  sist kan dra in den som gick ut med mest guld (T). Den som dras in
  hamnar tre rum in längs vägen hen gick ut (`pullSpot`), och den som
  drar får en fjärdedel av guldet som följer med in, och **ormens blick**
  för det.
- **placeringen**: allas plats 1 till N i slutet, och **vinken**: det man
  får veta om hur mycket den man möter bär, och om det är mer eller mindre
  än man själv bär (`results` i `game.go`, `packHint` i `pvp.go`).
- **regelversionen**: `version` under `regler` i `data/fallor.json`,
  som räknas upp för hand vid en väsentlig regelförändring, med dagen i
  `versioner`. Annalerna märker rekord från en äldre version **äldre
  regler** och döljer dem efter `aldre_regler_dagar` dagar
  (`regelversion.go`, docs/niva4.md, Annalerna).
- **den individuella tävlingen**: inget i spelet belönar samarbete
  (docs/individuell-tavling.md). Föreslå inte samarbete utan att
  användaren ber om det.

### Borttaget

Det här finns inte längre. Spelarna ser inte orden, och ingenting ska
byggas tillbaka utan att användaren ber om det. Förslagen ligger i
`docs/historik/`.

- **klassvalet**, skärmen efter lobbyn där var och en valde ett klasskort
  inom en tidsgräns, 2026-12-14: man önskar en klass i lobbyn i stället
  (docs/klassen-i-lobbyn.md).
- **spelledaren** och **värdsidan**, 2026-12-13 (docs/utan-spelledare.md).
- **loggen**, 2026-12-13 (docs/utan-loggen.md), och teckenförklaringen
  och panelen Vandrare, 2026-11-22.
- **viska**, **invigd** och **ormens namn**: tävlingen om ormens namn,
  och klasserna Lyktbäraren, Spårfinnaren, Lyssnaren, Gravplundraren och
  Ormens präst, 2026-12-13 (docs/utan-hemligheten.md).
- **skalet**, tornet i spelledarens flik med WebAssembly och WebRTC, och
  de privata tornen, 2026-12-12 (docs/server.md, docs/salen.md).
- **märket Mött** i boken, 2026-12-13.
- **den gamla mobilversionen**, 2026-12-14: telefonens layout, knapparna
  under kartan, zoomen Rummet, den stora minikartan och telefonen i
  webbläsarprovet är borta. Sedan 2026-12-23 finns en ny **mobilvy**
  för en stående telefon, byggd i fem steg
  ([docs/mobilvyn.md](docs/mobilvyn.md)): introt, salen och lobbyn,
  spelskärmens layout (tecknen som rad överst, vandringspanelen som
  **skivan** längst ned), pekstyrningen (dörrarna som lyser,
  **pekknapparna** `#pekknappar` nere till höger och två fingrar som
  zoomar), korten, boken, slutet och reprisen, och en telefon i
  webbläsarprovet. Reglerna står sist i `web/style.css` under
  `@media (max-width: 700px)`, och det som gäller ett finger frågar
  efter `pointer: coarse` (`touch()` i `web/app.js`); datorn ska inte
  ändras av dem. Varningen `telefon_varning` är borta. Bygg inte
  tillbaka de gamla delarna, och prova en ändring på spelarsidan på både
  datorn och telefonen.
- **panelen Nu** som rad under kartan och **lådan** Din vandring,
  2026-12-13: allt står i vandringspanelen (docs/vandringspanelen.md).
- **Bordet** (draget, rummet, läget och högen som kort i vandringspanelens
  ställe), **vandrarkortet** (tecknen och väskan som ett kort med remsor
  och tillstånd), **handen** (dragen som kort över bordet) och
  **kombinationerna** (att lägga på, stapla och para kort), 2026-12-14:
  byggda och borttagna samma dag (docs/panelen-som-kort.md).
- Hela krönikan och tornets dunk på slutskärmen, och Parera och
  undanmanöver i striden, 2026-11-24.
- **namnrutan**, 2026-11-22 (docs/slumpade-namn.md), och tangenterna
  1–3 för föremålen (docs/passiva-foremal.md).
- **Dagens torn**, samma torn för alla under en dag, 2026-12-14: byggt
  och parkerat 2026-12-12, sedan borttaget med saltet och listan i
  annalerna (docs/niva4.md).
- **varslen** (ledtrådar om ett rum ingen har varit i), **benluren**,
  **ormens pipa**, ljuden genom väggarna, andetagen genom väggen och
  de andras prickar under vandringen, 2026-12-16: man vet bara det man
  ser själv (docs/bara-det-egna.md).
- Att stänga av avslöjandet, 2026-11-23. **Skottpengen** heter det
  klingande guldet.

## Ändringar

[docs/andringar.md](docs/andringar.md) säger vad som är nytt, nyast först.
Skriv dit när ett steg är klart. När en månad är slut flyttas den till
`docs/andringar/<år>-<månad>.md`.

## Planerat

[docs/README.md](docs/README.md) räknar upp alla dokument efter läge:
arbetet, tornen i molnet, spelet, provspelen och historiken
(`docs/historik/`, det som togs bort eller ersattes). Det mesta är byggt.
Det här styr arbetet:

- [docs/att-gora.md](docs/att-gora.md) och [docs/ideer.md](docs/ideer.md):
  frågorna som återstår, mätningen och det som är valt bort, och de idéer
  som fortfarande är öppna. Inget där är bestämt; ta fram ett förslag och fråga innan du bygger något
  därifrån.
- [docs/server.md](docs/server.md): tornet i molnet. Besluten är tagna
  (avsnittet Beslut); fråga inte om dem igen, och stanna efter varje
  steg. Filerna för servern ligger i `deploy/`, och jobbet
  `tornvaktaren` i `.github/workflows/sida.yml` lägger ut tornväktaren
  före sidan. Serverns adress står aldrig i repot, bara i hemligheterna
  på GitHub, och servern och hemligheterna ändras bara efter ägarens
  klartecken. Servern som tre spel delar beskrivs i serverns eget repo,
  `thohig-server-hetzner` ([docs/gemensam-server.md](docs/gemensam-server.md)
  hänvisar dit). Caddy och brandväggen ändras bara där, aldrig härifrån.
- [docs/isometrisk.md](docs/isometrisk.md): kartan i TypeScript i
  `klient/`, byggd med Vite till `web/iso/iso.js`. Bygg om och checka in
  skriptet efter en ändring i `klient/src/`.
- [docs/engelska.md](docs/engelska.md): nya texter ska in på båda
  språken (`data/` och `data/en/`); ett test kräver att allt är översatt.
- Proven: robotarna (`verktyg/provspelare.mjs`, med reglerna för trasiga
  texter i `verktyg/textkontroll.mjs`), webbläsarprovet
  (`verktyg/webbprov.mjs`, två datorer och en telefon som spelar med
  tryck) och lägesprovet (`verktyg/lagesprov.mjs`, påhittade lägen på
  spelarsidan för det som sällan händer), se README. Kör dem efter en
  ändring i texterna eller på spelarsidan. Provspelen skrivs i `docs/provspel/`.
- Väntar på ägaren: det som återstår i
  [docs/blender.md](docs/blender.md) (figurerna är byggda) och fällorna och varelserna vid
  porten i [docs/lattare-handelser.md](docs/lattare-handelser.md), som
  bara är mätta. Fråga innan.
