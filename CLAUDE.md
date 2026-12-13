# Ormtornet

En dungeon crawler för 1–8 spelare i webbläsaren, från en länk på GitHub
Pages (<https://thohig.github.io/ormtornet/>). Tornen finns bara i molnet;
`go run .` kör tornväktaren med sidorna på den egna datorn, för att
utveckla (`dev.go`). README beskriver spelet, flaggorna och filerna.

## Arbetssätt

- Skriv på svenska, både i svar och i spelets texter. Spelet finns också
  på engelska: en ny eller ändrad text ska in både i `data/` och i
  `data/en/` (se [docs/engelska.md](docs/engelska.md)).
- Bygg i steg. Gör en commit efter varje steg och stanna sedan så att
  användaren kan testa innan nästa steg.
- Allt innehåll (rum, fällor, varelser, texter, ledtrådar) ligger i `data/`
  och ska kunna ändras utan att röra koden.
- Undvik långa rader med upprepade tecken i kod och utdata. Bygg ramar och
  mätare med fast bredd i kod.
- Att tornet är ormen får aldrig sägas rakt ut i spelet förrän i slutet;
  avslöjandet låter spelarna förstå det själva. Tävlingen om ormens namn,
  viskningen och de invigda togs bort 2026-12-13
  (docs/utan-hemligheten.md).

## Ord

Så här skiljer vi på sakerna när användaren ger instruktioner:

- **spelledaren** och **värdsidan** togs bort 2026-12-13
  (docs/utan-spelledare.md): ingen leder tornet, alla torn har samma
  inställningar (Normal, AI-spelare upp till fyra vandrare eller så många
  som människorna i lobbyn röstar på, `klivin.go`),
  den som startar ett torn går in i det och spelar, och salen är den enda
  vyn. Spelarna ser inte ordet spelledare.
- **länken**: adressen med kod och nyckel
  (`#torn=<kod>&nyckel=<nyckel>&moln=1`) som salen öppnar för att ansluta
  till ett torn i molnet (`web/natet.js`). Ingen bjuder in med den sedan
  2026-12-13; alla kommer in via salen. Skalet, tornet i
  spelledarens flik med WebAssembly och WebRTC, togs bort 2026-12-12.
- **salen**: skärmen på spelarsidan efter introt på GitHub Pages, med
  alla torn i molnet, deras namn (Torn 1, Torn 2 … i den ordning de
  startas under dagen, `tornnamn` i `data/namn.json`, `vaktare_nummer.go`) och läge,
  knappen Starta ett nytt torn, Kliv in och **Dagens torn**, samma torn
  för alla under en dag (`dagens.go`, parkerat sedan 2026-12-12 bakom
  `dailyOpen`) (`web/salen.js`,
  `vaktare_salen.go`, `GET /ormtornet/torn`, docs/salen.md). Det finns
  inga privata torn sedan 2026-12-12.
- **spelarsidan**: sidan på `/` som spelarna öppnar, med vyerna introt,
  klassvalet, spelet och krönikan. Namnrutan togs bort 2026-11-22; tornet
  ger varje vandrare ett namn (`names.go`, `data/namn.json`). Spelet har faserna lobbyn,
  klassvalet, vandringen och slutet (`lobby`, `klassval`, `spel`, `slut`). README beskriver under "Vad en spelare ser"
  vad en spelare möter. **Lobbyn** är en egen skärm vid tornets fot, med
  tornet, en **lykta** för varje vandrare som tänds när hen är redo,
  tornets namn, läget och Redo (`lobbyscreen`, `renderLobby` och
  `lobbyScene` i `web/app.js`, `lobbyn.go`, docs/lobbyn.md); kartan visas
  först när vandringen börjar.
- **spelskärmen**: vyn spelet på spelarsidan. Delarna heter:
  - **översta raden**: solmätaren, **prickarna** (vandrarna i sin färg,
    fyllda när de har valt drag eller är redo, med namn i lobbyn och
    slutet), tiden och knappen Redo (Tillbaka till lobbyn i slutet),
  - **tecknen**: statusen uppe till höger på kartan (klass, liv, skatt,
    drycker, tillstånd, ormens blick ⊙ och det klingande guldet ¤, förut skottpengen) och föremålen
    under dem, med förklaringar,
  - **frågetecknet**: styrningen, som ligger bakom ? på kartan,
  - **spelkortet**: rundans kort, som vänds upp till höger på kartan
    med bild, rubrik och text för rundans viktigaste händelse, rundans
    rader under (`summary.go`, `sam_` i `data/texter.json`). På datorn
    står rundans två nästa kort lika stora till vänster om det, i
    **raden** (`renderRow` i `web/app.js`), och resten av rundans kort,
    på telefonen alla utom det första, som **minikort** (`spelkort.go`,
    `showRoundCard` i `web/app.js`, bilderna i `web/kort.js`, ordningen
    under `spelkort` i `data/texter.json`). **Ormkortet** är spelkortet
    när du tar en näve,
  - **det stora kortet** mitt på kartan (`#storkort`): **uppvaknandet**,
    kortet Ormen vaknar som alla ser (`showWakeCard` i `web/app.js`), en
    port som stängs, solen och att komma ut,
  - **minikartan**: allt man har upptäckt, platt och vridet som kartan,
    uppe till vänster på kartan på datorn och i kompassens ställe på
    telefonen (`web/minikarta.js`, docs/minikartan.md),
  - **sömnmätaren**: hur djupt ormen sover, i panelen Nu i skattkammaren,
  - **panelen Nu**: draget, striden och vad som väntar, som en rad under
    kartan (`#nowBlock`), med kistan med två lås och knappen Dra
    tillbaka när de finns. Den syns bara när den har något att säga. Panelen Vandrare togs bort 2026-11-22,
  - **rumskortet**: rummet man står i, som text på en mörk skiva utan
    bild och namn, på en bred skärm nere till vänster **på kartan**
    (`placeSide` och `Rumskort` i `web/app.js`) och på telefonen under
    kartan: beskrivningen när rummet är nytt och det man ser (beskrivet,
    inte förklarat) (`here.go`, `har_` i `data/texter.json`,
    `spar_efter` i `data/fallor.json`). Står man kvar och något ändras
    står allt man ser nu, och ändringen en stund under. Ett känt, tomt
    rum ger "Du känner igen rummet" med den korta beskrivningen
    (`har_igen`). I mörkret säger det att man inte ser (`darkRoom`), och
    i källarvalven bara Källarvalven. Det man hörde och spåren står på
    kortet Ljud genom väggarna, och andetagen, näven och skriket på egna
    kort (docs/ljuden-som-kort.md); en strid som pågår hörs bara första
    rundan (`hearFight` i `sounds.go`),
  - **inträdeskortet**: det stora kortet när vandringen börjar, med
    klassens bild, klassen, porten man kliver in genom, portarna man hör
    de andra gå in genom och första gången synligheten (`entryCard` och
    `atTheGate` i `here.go`). Det står först i Din vandring, under
    Vandringen börjar,
  - **beskeden**: det som handlar om de andra eller om tornet och inte är
    ett kort (någon ansluter, lämnar eller tas över, tornet stänger
    snart), en stund överst på sidan (`noticeMsg` i `game.go`, `Besked`
    i `web/app.js`); i lobbyn som rader under Redo,
  - **lådan**: Din vandring under vandringen, rundans kort runda för
    runda (knappen Din vandring, L).
    **Loggen** togs bort 2026-12-13 (docs/utan-loggen.md): allt står på
    spelkorten, rumskortet, i panelen Nu eller i ett besked. Föreslå inte
    att något ska stå "i loggen". Teckenförklaringen togs bort 2026-11-22.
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
  (`c.lang` i `game.go`). Tornet har inget språk sedan 2026-12-13: det
  läser båda och har varje text som skiljer sig som en **markör** med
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
- **stormen**: introts moln, regn, blixtar, åska och musik.
- **krönikan** (skärmen): vyn `chronscreen` på spelarsidan (`renderChron` i
  `web/app.js`). Den som dör ser **Din vandring**, rundans kort runda för
  runda (`vandring` i tillståndet, `journeyOf` i `chronicle.go`,
  `addJourney` i `summary.go`), med vandringens sista kort överst, vad
  skadan kom av, tysta rundor
  ihopslagna och märket "tornet styrde". I slutet ser alla
  **placeringen**, en rad för var och en med **titeln** (den girigaste,
  jägaren …) och den största stunden, där ett klick öppnar vandrarens
  **guldbok**: hur hen fick sitt guld som berättelse, och raderna **runda
  för runda** bakom en knapp (`guldbok.go`, docs/guldboken.md). Sedan
  **berättelsen** (inträdet, höjdpunkterna med var sitt spelkort och
  slutet, `berattelse.go`, docs/berattelsen.md), epilogen och bakom
  knappen Visa din vandring sin vandring. Knappen Visa allas vandring
  visar **reprisen**: allas vägar runda för runda på tornet som det blev
  (`replay.go`, `web/repris.js`, docs/repris.md), och i molnet **Dela
  reprisen**, en länk till `repris.html` på Pages som tornväktaren
  lämnar ut i 30 dagar (`vaktare_repris.go`, docs/niva4.md). Hela krönikan och
  tornets dunk togs bort från slutskärmen 2026-11-24.
  I slutet står Tillbaka till lobbyn, en röst som Redo i lobbyn, och Till
  salen (`toHall` i `web/app.js`).
- **tangenterna vid dörrarna**: piltangenterna som står vid dörrarna i ens
  rum på kartan snett ovanifrån (`ritaTangenter` i `klient/src/karta.ts`).
- **minikort**: ett litet spelkort på spelkortet och i krönikan (`Kort.mini` i `web/kort.js`). Ett klick
  visar det stort i **kortvisningen**, ett lager över hela sidan
  (`showCardPopup` i `web/app.js`). I Din vandring står rundans kort som
  små spelkort med bild och rubrik.
- **boken**: Vandrarens bok, hjälpsidan i ett lager över spelarsidan
  med flikar (`web/bok.js`, `bok.go`, `GET /bok`, `bok_*` i
  `data/spelarsidan.json`, `bok` i `data/monster.json`,
  `data/fallor.json`, `data/handelser.json` och `data/ormen.json`). Den visar allt från början, likadant för
  alla, utan märken för det man har mött (borttaget 2026-12-13). Den finns
  i salen, i lobbyn och under vandringen; i salen läser den
  `texter/bok.<språk>.json` från sidbygget (`writeSite` i `sida.go`). På Pages
  har den också fliken **Annalerna**, Tornets annaler från tornväktaren
  (`vaktare_annaler.go`, docs/niva4.md). Den får
  aldrig visa namnen eller säga rakt ut vad tornet är
  ([docs/vandrarens-bok.md](docs/vandrarens-bok.md)).
- **väskan**: föremålen under tecknen, med en plats för varje föremål man
  kan bära (`tecken` i `data/foremal.json`).
- **klassvalet**: skärmen efter lobbyn med ett **klasskort** för varje
  klass och en tidsgräns (`klassval_sekunder` i `data/klasser.json`).
  Klasskorten är spelkort med bild och baksida, som vänds upp ett i taget
  (`renderChoose` och `buildClassCard` i `web/app.js`). Under vandringen
  står klassen bland tecknen som ett litet klasskort; ett klick visar det
  stort (`showClassCard`).
- **klasser**: det vandrarna väljer i klassvalet (`classes.go`,
  `data/klasser.json`), till exempel Kartritaren. Sex sedan 2026-12-13
  (docs/utan-hemligheten.md): Legoknekten, Tjuven, Örtkvinnan,
  Kartritaren, Ormtjusaren och Pilgrimen. Var och en tas en gång tills
  alla är tagna.
- **föremål**: det vandrarna hittar och bär, högst tre (`items.go`,
  `data/foremal.json`). Alla verkar av sig själva sedan 2026-11-22; inget
  används med 1–3. Några är förbannade. Två som hör ihop **fogas ihop**
  till ett nytt, en **kombination** (`av` i `foremal.json`,
  docs/kombinationer.md). Några har **två sidor** och **vänder** efter en
  nivå eller några rundor (`vander_niva` och `vander_rundor`,
  docs/tva-sidor.md).
- **viska**, **invigd** och **ormens namn**: tävlingen om ormens namn i
  tre delar, som viskades med V, togs bort 2026-12-13
  (docs/utan-hemligheten.md). Orden finns bara i historiken.
- **varsel**: en ledtråd om ett rum som ingen har varit i, där innehållet
  bestäms när varslet ges (`omens.go`, `varsel` i `avslojande.json`).
- **tornet förändras**: att fällorna ändras från nivå 3 och portarna
  sluter sig på nivå 4 (`change.go`, `forandring` i `avslojande.json`).
- **avslöjandet**: att tornet visar vad det är i fyra nivåer som följer
  solen (`reveal.go`, `data/avslojande.json`). Det är alltid på; det går
  inte att stänga av sedan 2026-11-23.

- **striden**: det enda stridsvalet är anfall (A). **Kraft** är hur lätt
  man träffar och **Försvar** hur svår man är att träffa (klasser,
  varelser och föremål); varelsens **lynne** är chansen att den anfaller
  när man gör något annat. Att vänta i strid är att hålla **garden**
  (`monster.go`, `traff` i `data/monster.json`, docs/bara-anfall.md).
  En **lång strid** blir lättare åt båda hållen efter fyra rundor mot
  samma varelse (`fightTick` och `weary`, `trott_efter` och
  `trott_per_runda`, sedan 2026-11-25).
  Parera och undanmanöver togs bort 2026-11-24.
- **kammaren**: ligger nästan var som helst, men ingen har den mycket
  närmare än de andra (`plats` i `data/ormen.json`, `chamberSpots` i
  `game.go`, docs/ormens-plats.md), och flyttar när ormen vaknar; den
  gamla blir ett rum med **löst guld** (`moveChamber` i `serpent.go`,
  `spillGold` i `guld.go`). **Andetagen** hörs genom väggen bredvid den
  och för alla från nivå 2, och alla hör åt vilket håll någon tar en
  näve.
- **händelserna**: tornets tjugotre slumpade händelser, var och en med ett
  eget spelkort (`tornhandelser.go`, `data/handelser.json`,
  docs/handelser.md). De sju **händelserna mellan vandrarna** står i
  `vandrarhandelser.go`, bland dem **Tornet drar tillbaka**: den som ligger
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
- **den individuella tävlingen**: inget i spelet belönar samarbete sedan
  2026-11-24 (docs/individuell-tavling.md). Föreslå inte samarbete utan
  att användaren ber om det.

## Ändringar

[docs/andringar.md](docs/andringar.md) säger vad som är nytt, nyast först.
Skriv dit när ett steg är klart.

## Planerat

- [docs/att-gora.md](docs/att-gora.md): det som ska provas och justeras,
  det som återstår av förslagen och nya idéer. Inget där är bestämt; ta
  fram ett förslag och fråga innan du bygger något därifrån.

- [docs/utan-spelledare.md](docs/utan-spelledare.md): tornen utan
  spelledare och värdsida, med salen som enda vy, samma inställningar i
  alla torn, rösterna, slutsidan, det lokala läget bara för utveckling och
  varje vandrare sitt språk. Besluten står i tabellen Att bestämma, och
  Stegen säger vad som är byggt.
- [docs/historik/spelledaren.md](docs/historik/spelledaren.md): värdsidan, som togs bort
  2026-12-13 (utan-spelledare.md). Står kvar som historik.
- [docs/github-pages.md](docs/github-pages.md): att spela från en länk på
  GitHub Pages. Sidorna publiceras vid varje push till `main`. Tornet i
  spelledarens webbläsare med WebRTC byggdes 2026-11-21 och togs bort
  2026-12-12; nu ligger tornen på servern (server.md, salen.md).
- [docs/server.md](docs/server.md): tornet i molnet (nivå 3), där en
  tornväktare på servern startar tornen och spelarna
  ansluter med WebSocket. Besluten är tagna (avsnittet Beslut), och
  avsnittet Steg säger vad som är byggt. Fråga inte om besluten igen;
  stanna efter varje steg. Filerna för servern ligger i `deploy/`, och
  jobbet `tornvaktaren` i `.github/workflows/sida.yml` lägger ut
  tornväktaren före sidan. Serverns adress står aldrig i repot, bara i
  hemligheterna på GitHub, och servern och hemligheterna ändras bara
  efter ägarens klartecken.
- [docs/fler-spelare.md](docs/fler-spelare.md): klasser, tornets storlek
  och upp till 8 spelare. Allt är byggt.
- [docs/historik/foremal-och-hemligheten.md](docs/historik/foremal-och-hemligheten.md):
  föremålen och viskningen till tornet. Viskningen togs bort 2026-12-13.
- [docs/engelska.md](docs/engelska.md): engelska som språk. Allt är
  byggt. Nya texter ska in på båda språken (`data/` och
  `data/en/`); ett test kräver att allt är översatt.
- [docs/avslojandet.md](docs/avslojandet.md): invigningen med ormens namn,
  byte vid dödande, tornets nåd (borttagen 2026-11-23), varslen och tornet
  som förändras. Invigningen och namnet togs bort 2026-12-13; varslen och
  tornet som förändras finns kvar.
- [docs/synlighet.md](docs/synlighet.md): att vandrarna bara ser varandra
  när de möts, och bara sin egen karta. Allt är byggt, och egen karta är
  sedan 2026-11-21 det enda läget.
- [docs/provspel/provspel-2026-11-21.md](docs/provspel/provspel-2026-11-21.md): provspelet
  2026-11-21, vad som hittades och byggdes, och vad som inte är provat.
  Robotarna som provspelar finns i `verktyg/provspelare.mjs` (README,
  Provspela med robotar), med reglerna för trasiga texter i
  `verktyg/textkontroll.mjs`. Webbläsarprovet `verktyg/webbprov.mjs`
  spelar en kort vandring på dator och telefon i Chromium (README,
  Webbläsarprovet). Kör båda efter en ändring i texterna eller på
  spelarsidan.
- [docs/provspel/provspel-2026-11-22.md](docs/provspel/provspel-2026-11-22.md): provspelet
  2026-11-22, felen som rättades och åtta saker att fråga om (mörkret som
  visar dörrarna, Kartritaren, AI:n och kammaren med flera).
- [docs/provspel/provspel-2026-11-24.md](docs/provspel/provspel-2026-11-24.md): provspelet
  2026-11-24 med robotarna, webbläsarprovet och två egna vandringar, och
  de åtta felen och förbättringarna som byggdes efter det.
- [docs/provspel/provspel-2026-11-25.md](docs/provspel/provspel-2026-11-25.md): provspelet
  2026-11-25 med robotarna, webbläsarprovet och simuleringen, de fyra
  felen som rättades och de sju förslagen, som byggdes samma dag.
- [docs/provspel/provspel-2026-11-25-2.md](docs/provspel/provspel-2026-11-25-2.md): det
  andra provspelet 2026-11-25, efter kombinationerna, föremålen med två
  sidor och de nya klasserna: tre fel som rättades och sex förslag, av
  vilka fem byggdes samma dag och ett ströks.
- [docs/provspel/provspel-2026-11-25-3.md](docs/provspel/provspel-2026-11-25-3.md): det
  tredje provspelet 2026-11-25, efter händelserna mellan vandrarna: sex
  fel som rättades och fem förslag, av vilka fyra byggdes samma dag
  (Tornet drar tillbaka med udd, långa strider som blir lättare, blicken
  som släpper och "chest" på engelska).
- [docs/provspel/provspel-2026-11-26.md](docs/provspel/provspel-2026-11-26.md): provspelet
  2026-11-26 med robotarna, webbläsarprovet och 1 200 vandringar med
  AI-spelare: sex fel som rättades (guldboken för den som blev kvar,
  klassen i andra person, gravplundraren, spegelskärvan, källarvalven och
  rubriken på telefonen) och fyra förslag som byggdes samma dag
  (guldet hos den som blev kvar och ormens hög i berättelsen, den dödes
  guld, solen som sjunker fortare när hälften är ute eller döda och
  källarvalven nära där man föll).
- [docs/niva4.md](docs/niva4.md): nivå 4 av servern, med öppna torn,
  Kliv in (torn utan spelledare), annalerna, delade repriser och Dagens
  torn. Alla sju stegen är byggda och utlagda 2026-12-12; kvar är
  provspelet med människor. Salen ersatte listan i introt och Privat och
  Öppet.
- [docs/salen.md](docs/salen.md): salen, en sida med alla torn i molnet
  och knappen för ett nytt, utan privata torn och utan tornet i fliken,
  och vandringen som börjar när en majoritet av människorna är redo.
  Allt är byggt (2026-12-12).
- [docs/missbruk.md](docs/missbruk.md): hur servern kan missbrukas
  (fylla alla torn, IPv6, störa andras torn, takten, annalerna) och
  förslag i fem steg. Alla fem stegen är byggda och utlagda 2026-12-12,
  också `CPUQuota` i tjänstefilen.
- [docs/provspel/provspel-2026-12-12.md](docs/provspel/provspel-2026-12-12.md): tornet i
  molnet över internet med robotar och värdlänken i telefonens storlek,
  felet med den stängda värdsidan som frågade servern, robotarna i
  salen med Kliv in, repriserna och annalerna, utfallet som kunde gå
  förlorat när tornet stängdes, och listan för provspelet med människor,
  som återstår.
- [docs/ormkorten.md](docs/ormkorten.md): att ormkorten syns, med kortet
  som vänds upp, sömnmätaren, uppvaknandet, leken bredvid guldhögen och
  korten i krönikan. Allt är byggt.
- [docs/isometrisk.md](docs/isometrisk.md): kartan snett ovanifrån, den
  enda kartan sedan 2026-11-22, med Three.js och 3D-modeller, i
  TypeScript i `klient/` och byggd med Vite till `web/iso/iso.js`. Bygg
  om och checka in skriptet efter en
  ändring i `klient/src/`. Avsnittet Stegen säger vad som är byggt, och
  Spelbrädet hur kartan fick sten, facklor, inredning, miniatyrer och
  brickor 2026-11-22.
- [docs/historik/nytt-granssnitt.md](docs/historik/nytt-granssnitt.md): det nya
  gränssnittet på dator och telefon 2026-11-22: lobbyn utan listan över
  vandrare, rumsblocket i loggen i stället för teckenförklaringen, bara
  den senaste rundan i bild, raden Nu under kartan och en kolumn på
  telefonen. Allt är byggt.
- [docs/passiva-foremal.md](docs/passiva-foremal.md): alla föremål verkar
  av sig själva och 1–3 är borta. Allt är byggt.
- [docs/historik/samlat-forslag.md](docs/historik/samlat-forslag.md): rummet som ett
  stycke i krönikan (det du ser och hör) och färre kommandon (S tar skatt,
  knapparna följer läget, tornet väljer motståndare, Z för kartan). Allt
  är byggt; detaljerna står i kronikans-stycken.md och
  farre-kommandon.md.
- [docs/historik/vardsida-tva-kolumner.md](docs/historik/vardsida-tva-kolumner.md):
  värdsidan i två kolumner, borttagen med värdsidan 2026-12-13.
- [docs/historik/frot-och-bredden.md](docs/historik/frot-och-bredden.md): spelskärmen över
  hela bredden med loggen på kartan och lådan med hela loggen. Avsnittet
  Fröet och märket försvann med värdsidan 2026-12-13.
- [docs/spelkort.md](docs/spelkort.md): spelkort för alla situationer,
  med spelkortet som ersätter rundans kort och ormkortet, och efteråt
  vandringens största stunder, klasskorten och minikorten, och raden med
  rundans kort på datorn (2026-11-24). Allt är byggt; bilderna ritas i
  `web/kort.js` och syns i `verktyg/kortbilder.html`.
- [docs/balans-2026-11-22.md](docs/balans-2026-11-22.md): simuleringen av
  sex strategier, och hur klasserna, den grönaktiga skepnaden och
  AI-spelarna justerades efter den. Allt är byggt.
- [docs/den-dodes-guld.md](docs/den-dodes-guld.md): guldet som ligger
  kvar där någon har dött, skriket som säger var, rummet som minns,
  Kartritaren och Spårfinnaren, och AI:n som går dit. Allt är byggt.
- [docs/mobilvyn.md](docs/mobilvyn.md): telefonen med kartan över hela
  höjden, en tunnare logg, tecknen på en rad och tryck på dörrarna i
  stället för pilknapparna, och nivån Rummet närmast. Allt är byggt.
- [docs/historik/namnet-som-tavling.md](docs/historik/namnet-som-tavling.md): ormens namn
  som en tävling. Togs bort 2026-12-13 (utan-hemligheten.md); avslöjandet
  som alltid är på finns kvar.
- [docs/bara-anfall.md](docs/bara-anfall.md): striden med anfall som
  enda val, Kraft, Försvar och varelsernas lynne, föremålen som gör en
  starkare och balansen efter simuleringen. Allt är byggt.
- [docs/individuell-tavling.md](docs/individuell-tavling.md): att renodla
  den individuella tävlingen. Steg 1–2 är byggda (Kartritaren ger inte
  bort sin karta, timglaset och viskningen i kammaren gäller bara en
  själv, introt uppmanar inte till samarbete, placering för alla och en
  vink som jämför med det du bär). Steg 3, ställningen för kvällen,
  valdes bort.
- [docs/ormens-plats.md](docs/ormens-plats.md): kammaren på en fri men
  ganska rättvis plats, näven som hörs, andetagen och AI-spelarna som
  följer dem. Allt är byggt.
- [docs/handelser.md](docs/handelser.md): breven som pekade mot något
  (borttagna 2026-12-13; texterna blev ekon vid nivåbytet),
  kammaren nära mitten (sedan ersatt av den fria platsen i
  ormens-plats.md), ormen som flyttar sig när den vaknar och tornets
  tjugofyra slumpade händelser med var sitt spelkort (de nio sista
  2026-11-24, och åtta mellan vandrarna 2026-11-25). Allt är byggt;
  avsnittet Inte byggt säger vad AI:n inte känner till.
- [docs/berattelsen.md](docs/berattelsen.md): slutkrönikan som en
  gemensam berättelse med höjdpunkter i stället för drag för drag, och
  raden om var och en med en titel. Allt är byggt.
- [docs/guldboken.md](docs/guldboken.md): att välja en vandrare på
  slutskärmen och läsa hur hen fick sitt guld, och den enklare
  slutskärmen. Allt är byggt; avsnittet Att prova säger vad som behöver
  provas i spel.
- [docs/minikartan.md](docs/minikartan.md): minikartan med det man har
  upptäckt, en fast ruta på datorn och kompassens ställe på telefonen.
  Allt är byggt; avsnittet Att prova säger vad som behöver provas i spel.
- [docs/repris.md](docs/repris.md): reprisen på slutskärmen, där allas
  vägar växer fram runda för runda. Allt är byggt; avsnittet Att prova
  säger vad som behöver provas i spel.
- [docs/vandrarens-bok.md](docs/vandrarens-bok.md): hjälpsidan
  Vandrarens bok, med allt öppet för alla, i salen och i tornet.
  Allt är byggt;
  avsnittet Inte byggt säger vad som återstår.
- [docs/ideer.md](docs/ideer.md): idéer för framtida utbyggnad, spånade
  2026-11-25. Inget där är bestämt; ta fram ett förslag och fråga innan
  du bygger något därifrån.
- [docs/kombinationer.md](docs/kombinationer.md): två föremål som fogas
  ihop till ett nytt (idé 15). Allt är byggt; avsnittet Att prova säger
  vad som behöver provas i spel.
- [docs/tva-sidor.md](docs/tva-sidor.md): föremål med två sidor som
  vänder (idé 14). Allt är byggt; avsnittet Att prova säger vad som
  behöver provas i spel.
- [docs/historik/nya-klasser.md](docs/historik/nya-klasser.md): Gravplundraren,
  Lyssnaren och Ormens präst (idé 13). Togs bort 2026-12-13 med två
  andra klasser (utan-hemligheten.md); Tjuven fick Gravplundrarens guld.
- [docs/slumpade-namn.md](docs/slumpade-namn.md): tornet ger namnen och
  namnrutan är borta. Steg 1–2 är byggda; Nytt namn i lobbyn valdes bort.
- [docs/historik/kortare-logg.md](docs/historik/kortare-logg.md): en kortare logg, utan det
  som prickarna, tecknen, solmätaren och slutskärmen redan visar, och en
  ny logg för varje vandring. Allt är byggt.
- [docs/utan-hemligheten.md](docs/utan-hemligheten.md): tornet utan
  tävlingen om ormens namn, viskningen och de invigda, och sex klasser i
  stället för elva. Se Stegen för vad som är byggt.
- [docs/modigare-ai.md](docs/modigare-ai.md): AI-spelare som når
  kammaren, chansar och går efter guldet de hör, i fyra steg, och
  mätningen som visade att vägen till kammaren, inte modet, stoppar dem.
  Allt är byggt (2026-12-13).
- [docs/lattare-handelser.md](docs/lattare-handelser.md): sex händelser
  som påverkade minst bytta mot sex som gör vägen till kammaren lite
  lättare (`lattare.go`), och mätningen. Allt är byggt (2026-12-13). En
  dryck till byggdes samma dag (smasakerna.md); fällorna och varelserna
  vid porten är bara mätta, så fråga innan.
- [docs/manskliga-provspelare.md](docs/manskliga-provspelare.md):
  provspelarna med lynnen, en människas takt, felsteg, frånvaro,
  språkbyte och raden SÅG, och `verktyg/provsammanfattning.mjs`. Allt är
  byggt (2026-12-13); provspelet står i
  [docs/provspel/provspel-2026-12-13.md](docs/provspel/provspel-2026-12-13.md).
- [docs/provspel/provspel-2026-12-13-2.md](docs/provspel/provspel-2026-12-13-2.md): det
  andra provspelet 2026-12-13, efter lobbyn, tornens nummer och kammaren
  som flyttar i reprisen: inga fel i spelet, och brus i
  provsammanfattningen som rättades.
- [docs/provspel/provspel-2026-12-13-3.md](docs/provspel/provspel-2026-12-13-3.md): det
  tredje provspelet 2026-12-13, efter korten i loggen och rösterna i
  lobbyn: tre fel som rättades (porten som var ny igen, fröets röst som
  följde med och Gå tillbaka i ett fullt torn).
- [docs/provspel/provspel-2026-12-13-4.md](docs/provspel/provspel-2026-12-13-4.md): det
  fjärde provspelet 2026-12-13, efter fler spelkort och den nya loggen:
  ett fel som rättades (korten vid nivåbytet som föll bort ur Din
  vandring).
- [docs/smasakerna.md](docs/smasakerna.md): en dryck till för alla (två
  för Örtkvinnan), solgränsen i rundor för Tornet drar tillbaka, kistan,
  raset och mörkret på kartan, kompassen och timglaset, den som drogs in
  och dog, AI:n och blicken, loggen och spelkortet på telefonen, och
  städningen. Steg 1–8 är byggda (2026-12-13); steg 9, grenarna på
  GitHub och licensen, väntar på ägarens beslut.
- [docs/historik/kort-och-loggen.md](docs/historik/kort-och-loggen.md): förslaget att en
  text som står på ett spelkort bara står som en kortrad i loggen, med
  genomgången av alla dubbletter. Allt är byggt (2026-12-13).
- [docs/ljuden-som-kort.md](docs/ljuden-som-kort.md): förslaget att det
  man hör (andetagen, näven, skriket och ljuden genom väggarna) blir
  spelkort med kortrader i loggen, med pilen åt det håll de kommer
  ifrån och ljud man hör på riktigt. Allt är byggt (2026-12-13).
- [docs/fler-spelkort.md](docs/fler-spelkort.md): ett spelkort för allt
  som händer en vandrare men bara står som en rad i loggen (giftet,
  föremålen som verkar, porten som är stängd med mera), och loggen under
  vandringen som bara rummet och rundans kort. Allt är byggt
  (2026-12-13).
- [docs/lobbyn.md](docs/lobbyn.md): lobbyn som en egen skärm vid tornets
  fot, med tornet i skymningen, lyktorna, tornets namn, läget, Redo,
  välkomsten och raden om förra vandringen. Allt är byggt (2026-12-13).
- [docs/utan-loggen.md](docs/utan-loggen.md): spelet utan logg, med
  rumskortet, inträdeskortet, beskeden och resten som spelkort eller i
  panelen Nu. Allt är byggt (2026-12-13); provspelet står i
  [docs/provspel/provspel-2026-12-13-5.md](docs/provspel/provspel-2026-12-13-5.md).
- [docs/blender.md](docs/blender.md): förslaget att modellera varelserna,
  ormens huvud, vandrarna och inredningen i Blender och exportera dem
  som glTF till `web/iso/modeller/`, med rörelserna och den målade ytan
  kvar i koden, och vad Blender-verktygen kan göra. Inget är byggt;
  fråga innan.
