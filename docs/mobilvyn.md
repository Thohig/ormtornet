# Mobilvyn

Beslutat 2026-12-22: spelet får en vy för en stående telefon, byggd i fem
steg. Mobilversionen som lades ner 2026-12-14
([utan-telefonen.md](utan-telefonen.md), [historik/mobilvyn.md](historik/mobilvyn.md))
byggs inte tillbaka som den var; det här är en ny vy på dagens sida.

## Grundtanken

Samma delar som på datorn, flyttade för en smal skärm (omkring
390 × 844). Reglerna står sist i `web/style.css` under
`@media (max-width: 700px)`, så datorn rörs inte. Det som bara gäller ett
finger (en uppmaning som säger tryck) frågar efter `pointer: coarse`.

## Stegen

Varje steg är en commit, och ägaren provar innan nästa.

1. **Introt, salen och lobbyn.** Byggt 2026-12-22, se nedan.
2. **Spelskärmens layout.** Byggt 2026-12-23, se nedan.
3. **Pekstyrningen.** Byggt 2026-12-23, se nedan.
4. **Korten, boken och slutet.** Byggt 2026-12-23, se nedan.
5. **Proven.** Byggt 2026-12-23, se nedan.

## Steg 1: introt, salen och lobbyn

- **Språket och ljudet** står på en rad överst, i stället för under
  varandra över rubriken.
- **Introt:** knappen är hög nog för ett finger, och på en pekskärm står
  "tryck för att höra stormen" (`intro_ljud_tryck`, `listenText` i
  `web/app.js`).
- **Salen:** en kolumn. Ett torn man väljer i listan rullas fram, eftersom
  det står under listan (`web/salen.js`).
- **Lobbyn:** den som står i ett torn har lobbyn överst och salens lista
  under. Klasskorten står i två rader om tre, knapparna är stora nog att
  trycka på, och Redo ligger kvar i nederkanten medan man rullar.

Varningen om att spelet fungerar bäst på en dator står kvar till steg 3.

## Steg 2: spelskärmen

- **Översta raden** är en rad: solmätaren, rundan och tiden. Titeln är
  dold.
- **Tecknen** och väskan står som en mörk rad över kartans överkant, med
  frågetecknet sist. Raden mäts (`--hudh`, `measureBars` i `web/app.js`),
  så att det som står under den vet var den slutar.
- **Kartan** fyller resten av skärmen. Zoomen börjar på Nära på en smal
  skärm (`loadLevel` i `web/map.js`), eftersom fem rum i bredd blir för
  små på en stående telefon.
- **Skivan:** vandringspanelen ligger över kartans nederkant. Hopfälld
  visar den nuet och rummets två första rader. Knappen överst på den
  (`#skivknapp`, `setSheet` i `web/app.js`, "mer" och "mindre") drar upp
  den med hela rumskortet, läget och Tidigare rundor, och ett tryck på
  kartan fäller ned den. Tidigare rundor fyller kartan under tecknen.
- **Spelkortet** ligger ned under tecknen, över hela bredden, sedan
  2027-01-01 ([mobilvyns-smasaker.md](mobilvyns-smasaker.md)): ett i
  taget med resten som minikort. Zoomen och minikartan göms så länge.
- **Zoomen** står uppe till vänster under tecknen, med knappen Karta
  (`#miniBtn`) som visar och döljer **minikartan**. Den är dold från
  början på en smal skärm.
- **Tangenterna vid dörrarna** hålls mellan tecknen och skivan
  (`freeBand` i `web/map.js`).
- **Styrningen** bakom frågetecknet öppnas inte av sig själv på en smal
  skärm, eftersom den räknar upp tangenterna.

## Steg 3: pekstyrningen

Allt som går med tangentbordet går med fingret. Det som gäller ett finger
frågar efter `pointer: coarse` (`touch()` i `web/app.js`, `PEKSKARM` i
`web/texter.js`), så det gäller också en platta på tvären.

- **Pilarna vid dörrarna** är 44 punkter på en smal skärm och på en
  pekskärm (`.isotangenter span` i `web/style.css`). Så stora pilar
  krymper inte när de står trångt: de flyttas ut från rummets mitt, åt
  sitt håll, tills de får plats bredvid varandra (`STOR_TANGENT` och
  `ritaTangenter` i `klient/src/karta.ts`).
- **Pekknapparna** (`#pekknappar`, `renderTouch` i `web/app.js`) står
  nere till höger på kartan, ovanför skivan (`--skivah`): Vänta (Håll
  garden i strid), Anfall i strid, Drick med en dryck, det S gör där det
  går (Ta skatt i kammaren, Bänd vid kistan, Ta mynten vid skålen, Göm
  guld och Ta fram guldet vid den lösa stenen, `takeHere`) och Dra
  tillbaka när porten viskar. Varje knapp gör det tangenten gör
  (`pressKey`), och det valda draget lyser. Knapparna döljs när skivan
  är uppe. På en bred pekskärm står de i hörnet ovanför zoomen.
- **Två fingrar** zoomar kartan steglöst, som hjulet (`MapView.zoomBy`);
  webbläsarens egen zoom gäller inte på kartan (`touch-action`).
- **Styrningen** bakom frågetecknet har egna rader på en pekskärm
  (`data-t-pek`, `data-pek` och `data-smal` i `web/index.html`,
  `hjalp_*_pek`), och raderna i läget säger "Tryck på Ta skatt" i stället
  för "Tryck S" (`pressWord`, `tryck_knapp`). Raden om A och mellanslag i
  striden står inte där.
- **Varningen** `telefon_varning` är borta från introt och salen.

Pilarna står över motståndarkortet på en smal skärm (`.isotangenter`
har `z-index: 6` där), så att kortet inte täcker en dörr man vill fly
genom, och döljs när skivan är uppdragen.

Kvar att veta: pekknapparna kan nå upp till ens rum när fyra står där samtidigt.

## Steg 4: korten, boken och slutet

Allt ryms i bredd på 390 punkter, knapparna är minst 40 punkter höga
(de flesta 44) och varje lager stängs med ett tryck eller en knapp.

- **Kortvisningen** och **det stora kortet** är bredare (upp till 300
  och 260 punkter) med större text, och stängs med ett tryck. Minikorten
  på spelkortet är stora nog att träffa.
- **Vandrarens bok** fyller hela skärmen. Flikarna står i en rad som
  rullar i sidled, med den valda fliken framrullad (`ritaFlikar` i
  `web/bok.js`), och korten står i en kolumn. Krysset är 44 punkter.
- **Slutet:** knapparna i krönikan och guldboken (Runda för runda, Hela
  vandringen, Visa allas vandring, Dela reprisen) är 44 punkter höga.
  **Till salen** ligger kvar i nederkanten medan man rullar, med beskedet
  över sig. På en pekskärm säger raden över knapparna "Tryck på Till
  salen" i stället för "Enter" (`slut_till_salen_pek`,
  `slut_nytt_torn_pek`).
- **Reprisen** fyller hela skärmen, med rundan på en egen rad över
  knapparna och reglaget. Sidan med en delad repris (`repris.html`) har
  samma knappar.
- **Spelskärmen:** frågetecknet, zoomen och skivans knapp är 40 punkter,
  Tidigare rundor 44, och rubriken under korten i Tidigare rundor syns
  mot kortet.

Sedan 2027-01-01 nämner Vandrarens bok inga tangenter på en pekskärm
([mobilvyns-smasaker.md](mobilvyns-smasaker.md)). Rubriken
under korten i Tidigare rundor var ljus mot ljust också på datorn; det
rättades för sig samma dag, med en regel för både datorn och telefonen.

## Steg 5: proven

Webbläsarprovet (`verktyg/webbprov.mjs`) har en tredje webbläsare,
**telefonen**: 390 × 844 med pekskärm (`isMobile` och `hasTouch`). Den
går in i tornet från salen och spelar vandringen med tryck, aldrig med
tangenter:

- den trycker på Gå in, på tornet i salen, Kliv in, Önska och Redo,
- den går med pilarna vid dörrarna, väntar med pekknappen var tredje
  runda och anfaller med pekknappen i strid; ett spelkort som ligger
  över pilen trycks bort först, och draget ska synas i tillståndet
  (`spelaMedFingret`, `pekaPa`),
- den öppnar styrningen, som inte får räkna upp tangenter, nyper med
  två fingrar, som ska zooma kartan och inte sidan, och drar upp och
  fäller ned skivan (`provaPekskarmen`),
- den drar upp skivan för Tidigare rundor, och går igenom slutet som
  datorerna: epilogen, guldboken, Runda för runda, Hela vandringen och
  Till salen.

Fynd som bara gäller telefonen: en pil vid en dörr eller en pekknapp
som är mindre än 43 punkter, pekknappen Vänta som saknas, ett tryck
som inte väljer något drag, varningen om telefonen som finns kvar, och
(som för datorerna) en sida som är bredare än skärmen. Sedan
2027-01-01 är det också ett fynd på telefonen om spelkortet och en pil
ligger över varandra.

Alla nya texter i steg 1 till 4 står i både `data/spelarsidan.json` och
`data/en/spelarsidan.json`; testet som kräver det går igenom.

Provet kör Chromium eller WebKit som härmar en telefon. Mobilvyn är
också spelad i riktiga Safari, i simulatorn för iPhone
([provspel-2027-01-01.md](provspel/provspel-2027-01-01.md)). Inte provat:
en riktig telefon.

## Kostnaden

Varje ändring på spelarsidan ska sedan provas på både datorn och
telefonen.
