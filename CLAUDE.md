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
  knappen Starta ett nytt torn, Kliv in och **Dagens torn**, samma torn
  för alla under en dag (`dagens.go`, parkerat sedan 2026-12-12 bakom
  `dailyOpen`) (`web/salen.js`,
  `vaktare_salen.go`, `GET /ormtornet/torn`, docs/salen.md). Alla torn
  är öppna.
- **spelarsidan**: sidan på `/` som spelarna öppnar, med vyerna introt,
  klassvalet, spelet och krönikan. Tornet ger varje vandrare ett namn (`names.go`, `data/namn.json`). Spelet har faserna lobbyn,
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
  - **vandrarkortet**: ens eget kort uppe till höger på kartan, som
    ersatte tecknen och väskan 2026-12-14: klassen, namnet i ens färg,
    livet som prickar, guldet, Kraft och Försvar som märken och
    dryckerna, med förklaringar (`renderHud` i `web/bordet.js`). Under
    det ligger föremålen instoppade som **remsor**, och över det ligger
    **tillståndskorten** (fast, källarvalven, gift, mörker, ormens blick
    och det klingande guldet) snett så länge de varar
    (docs/panelen-som-kort.md),
  - **motståndarkortet**: den man slåss mot som ett kort på bordet, med
    livet som prickar, utsikterna och märket trött (`renderFoeCard` i
    `web/app.js`, `#motstand`),
  - **frågetecknet**: styrningen, som ligger bakom ? på kartan,
  - **spelkortet**: rundans kort, som vänds upp till höger på kartan
    med bild, rubrik och text för rundans viktigaste händelse, rundans
    rader under (`summary.go`, `sam_` i `data/texter.json`). Rundans två
    nästa kort står lika stora till vänster om det, i
    **raden** (`renderRow` i `web/app.js`), och resten av rundans kort
    som **minikort** (`spelkort.go`,
    `showRoundCard` i `web/app.js`, bilderna i `web/kort.js`, ordningen
    under `spelkort` i `data/texter.json`). **Ormkortet** är spelkortet
    när du tar en näve,
  - **det stora kortet** mitt på kartan (`#storkort`): **uppvaknandet**,
    kortet Ormen vaknar som alla ser (`showWakeCard` i `web/app.js`), en
    port som stängs, solen och att komma ut,
  - **minikartan**: allt man har upptäckt, platt och vridet som kartan,
    uppe till vänster på kartan (`web/minikarta.js`, docs/minikartan.md),
  - **sömnmätaren**: hur djupt ormen sover, som prickar på kammarens kort
    på bordet i skattkammaren,
  - **bordet**: en rad kort som ligger kvar så länge det de visar gäller,
    nere till vänster **på kartan** (`#bordet`, `web/bordet.js`, docs/panelen-som-kort.md).
    Det ersatte vandringspanelen 2026-12-14. Korten är **draget**
    (`#dragkort`, baksidan upp tills man har valt; svaret på ett drag som
    inte blev av, Tornet styr, ute och död), **rumskortet**,
    motståndarkortet, **läget** (`#lagekort`: de andra i rummet som små
    klasskort, kammaren, kistan med två lås och Dra tillbaka, som är ett
    kort man klickar på) och sist **högen** (`#logToggle`, L,
    `toggleLog`), som breder ut Din vandring över bordet. Ovanför står
    **handen**: de drag man kan göra som små kort (`renderHand`).
    Rundans kort **läggs på** bordets kort de ändrar, kort av samma slag
    **staplas**, och draget man gjorde ligger **parat** bredvid rundans
    kort (`layOn`, `stackCards`, `parCard`),
  - **rumskortet**: rummet man står i, som ett textkort utan bild med den
    korta beskrivningen som rubrik, på bordet (`Rumskort` i
    `web/bordet.js`): beskrivningen när rummet är nytt och det man ser (beskrivet,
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
    i `web/app.js`); i lobbyn som rader under Redo.

  Det finns ingen logg (docs/utan-loggen.md): allt står på spelkorten,
  på bordet eller i ett besked. Föreslå inte att något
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
- **stormen**: introts moln, regn, blixtar, åska och musik.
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
  lämnar ut i 30 dagar (`vaktare_repris.go`, docs/niva4.md). I slutet står Tillbaka till lobbyn, en röst som Redo i lobbyn, och Till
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
  alla, utan märken för det man har mött. Den finns
  i salen, i lobbyn och under vandringen; i salen läser den
  `texter/bok.<språk>.json` från sidbygget (`writeSite` i `sida.go`). På Pages
  har den också fliken **Annalerna**, Tornets annaler från tornväktaren
  (`vaktare_annaler.go`, docs/niva4.md). Den får
  aldrig visa namnen eller säga rakt ut vad tornet är
  ([docs/vandrarens-bok.md](docs/vandrarens-bok.md)).
- **remsorna**: föremålen instoppade under vandrarkortet, med en plats
  för varje föremål man kan bära; ett klick visar **föremålskortet** stort
  (`itemCard` i `web/app.js`, docs/nya-kortsorter.md). De hette väskan
  till 2026-12-14.
- **klassvalet**: skärmen efter lobbyn med ett **klasskort** för varje
  klass och en tidsgräns (`klassval_sekunder` i `data/klasser.json`).
  Klasskorten är spelkort med bild och baksida, som vänds upp ett i taget
  (`renderChoose` och `buildClassCard` i `web/app.js`). Under vandringen
  står klassen överst på vandrarkortet; ett klick visar klasskortet
  stort (`showClassCard`).
- **klasser**: det vandrarna väljer i klassvalet (`classes.go`,
  `data/klasser.json`). De är sex (docs/utan-hemligheten.md): Legoknekten, Tjuven, Örtkvinnan,
  Kartritaren, Ormtjusaren och Pilgrimen. Var och en tas en gång tills
  alla är tagna.
- **föremål**: det vandrarna hittar och bär, högst tre (`items.go`,
  `data/foremal.json`). Alla verkar av sig själva; inget används med
  en tangent. Några är förbannade. Två som hör ihop **fogas ihop**
  till ett nytt, en **kombination** (`av` i `foremal.json`,
  docs/kombinationer.md). Några har **två sidor** och **vänder** efter en
  nivå eller några rundor (`vander_niva` och `vander_rundor`,
  docs/tva-sidor.md).
- **varsel**: en ledtråd om ett rum som ingen har varit i, där innehållet
  bestäms när varslet ges (`omens.go`, `varsel` i `avslojande.json`).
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
- **den individuella tävlingen**: inget i spelet belönar samarbete
  (docs/individuell-tavling.md). Föreslå inte samarbete utan att
  användaren ber om det.

### Borttaget

Det här finns inte längre. Spelarna ser inte orden, och ingenting ska
byggas tillbaka utan att användaren ber om det. Förslagen ligger i
`docs/historik/`.

- **spelledaren** och **värdsidan**, 2026-12-13 (docs/utan-spelledare.md).
- **loggen**, 2026-12-13 (docs/utan-loggen.md), och teckenförklaringen
  och panelen Vandrare, 2026-11-22.
- **viska**, **invigd** och **ormens namn**: tävlingen om ormens namn,
  och klasserna Lyktbäraren, Spårfinnaren, Lyssnaren, Gravplundraren och
  Ormens präst, 2026-12-13 (docs/utan-hemligheten.md).
- **skalet**, tornet i spelledarens flik med WebAssembly och WebRTC, och
  de privata tornen, 2026-12-12 (docs/server.md, docs/salen.md).
- **märket Mött** i boken, 2026-12-13.
- **mobilversionen**, 2026-12-14: spelet görs bara för en dator med
  tangentbord och mus. Telefonens layout, knapparna under kartan, zoomen
  Rummet, den stora minikartan och telefonen i webbläsarprovet är borta.
  Den som öppnar spelet på en pekskärm får en varning på introt och i
  salen (`telefon_varning`). Föreslå inga telefonanpassningar.
- **panelen Nu** som rad under kartan och **lådan** Din vandring,
  2026-12-13, och **vandringspanelen**, **tecknen** och **väskan**,
  2026-12-14: allt står på bordet och vandrarkortet
  (docs/panelen-som-kort.md, docs/vandringspanelen.md).
- Hela krönikan och tornets dunk på slutskärmen, och Parera och
  undanmanöver i striden, 2026-11-24.
- **namnrutan**, 2026-11-22 (docs/slumpade-namn.md), och tangenterna
  1–3 för föremålen (docs/passiva-foremal.md).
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
  det som ska provas och justeras, det som återstår och nya idéer. Inget
  där är bestämt; ta fram ett förslag och fråga innan du bygger något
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
  texter i `verktyg/textkontroll.mjs`) och webbläsarprovet
  (`verktyg/webbprov.mjs`), se README. Kör båda efter en ändring i
  texterna eller på spelarsidan. Provspelen skrivs i `docs/provspel/`.
- Väntar på ägaren: steg 9 i [docs/smasakerna.md](docs/smasakerna.md)
  (grenarna på GitHub och licensen), förslaget i
  [docs/blender.md](docs/blender.md) och fällorna och varelserna vid
  porten i [docs/lattare-handelser.md](docs/lattare-handelser.md), som
  bara är mätta. Fråga innan.
