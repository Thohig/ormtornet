# Lobbyn vid tornets fot

Förslag 2026-12-13, byggt samma dag; se Stegen som byggdes sist. Sedan
2026-12-14 står lobbyn till höger i salen och är ingen egen skärm, med
tornet i skymningen bakom salen och utan Till salen, boken och språket
([salen-och-lobbyn.md](salen-och-lobbyn.md)).

## I dag

Lobbyn är spelskärmen. Man står i ett rum i tornet, med kartan, tecknen
(liv, skatt, Kraft, Försvar), minikartan, zoomen och loggen, fast
vandringen inte har börjat och man ännu inte har någon klass. Texten
säger "du står i skymningen vid tornets fot", men bilden visar att man
redan är inne. Det som betyder något i lobbyn är annat:

- vilka som är här, vem som är en människa och vem som är redo,
- hur länge det dröjer innan vandringen börjar,
- knappen Redo.

Det står i dag i en tunn rad överst ("väntar på fler som är redo ·
tornet 9 × 9"), och resten av skärmen är ett tomt rum.

## Förslaget

En egen vy, **lobbyn**, mellan salen och klassvalet. Den ser ut som
introt och salen, inte som spelet: tornet i skymningen, och vandrarna
som väntar vid dess fot. Kartan visas först när vandringen börjar.

### Det man ser

- **Tornet** överst, i samma stil som introt (stormens moln, den låga
  solen), med tornets namn från salen, som "Det sjunde tornet", och
  under det storleken och svårigheten: "9 × 9 rum · Normal · solen räcker
  ungefär 50 rundor".
- **Lyktorna** vid tornets fot: en lykta för varje vandrare, i hens
  färg, med namnet under. Lyktan är svag tills vandraren är redo, och
  tänds då. En AI-spelare har en mindre lykta och märket (dator). En
  tom plats är en mörk krok, så att man ser hur många som ryms.
- **Raden om läget** under lyktorna, med samma ord som i dag: "2 av 3
  är redo", "vandringen börjar om 12 s".
- **Knappen Redo** stor i mitten, med Enter. När man är redo står det
  Redo på den och den går inte att trycka på, som i dag.
- **Välkomsten** under knappen, som i dag står i loggen: "Tornet kallar
  dig Hilda. Hilda, du står i skymningen vid tornets fot …". De som
  kommer och går står som korta rader under den, som "En ny lykta tänds
  vid en av portarna. Det är Nanna." Loggen börjar sedan med Vandringen
  börjar.
- **Längst ner**: Vandrarens bok (B), språkvalet och Till salen.

### Det man inte ser

Kartan, minikartan, zoomen, tecknen, väskan, solmätaren och panelen Nu.
Inget av det betyder något innan man har valt klass.

### På telefonen

En kolumn: tornets namn, lyktorna i en rad (två rader med fler än fyra),
läget, Redo, välkomsten och knapparna längst ner. Inget att rulla med
fyra vandrare.

### En vandring till

Efter slutet kommer man tillbaka till samma lobby när en majoritet har
röstat på En vandring till. Under knappen Redo står då en rad om förra
vandringen: "Förra vandringen: Nanna kom ut med 42 guld." Placeringen
och guldboken står kvar i krönikan.

## Stegen

1. **Vyn.** En ny skärm `lobbyscreen` i `web/index.html` med tornet,
   lyktorna, läget, Redo och knapparna. `show("lobbyscreen")` i lobbyn i
   stället för spelskärmen. Texterna i `data/spelarsidan.json` på båda
   språken. Kartan ritas först i klassvalet.
2. **Tornets namn och välkomsten.** Tornet skickar sitt namn och sin
   svårighet i läget (`tornnamn` finns redan i tornet, `TowerName`).
   Välkomsten och raderna om dem som kommer står i lobbyn i stället för
   i loggen.
3. **Lyktorna.** Bilden av tornet och lyktorna ritas i SVG, som
   spelkorten i `web/kort.js`, med en lykta som tänds när någon är redo
   och en som slocknar när någon går.
4. **En vandring till och telefonen.** Raden om förra vandringen, och
   telefonens kolumn. Webbläsarprovet tar sin bild av lobbyn på båda
   skärmarna, och robotarna provas efter det.

Varje steg får en commit, och README (Vad en spelare ser), CLAUDE.md
(spelarsidans vyer) och `docs/andringar.md` skrivs om när det är byggt.

## Att bestämma

| Fråga | Förslag |
|---|---|
| En egen vy, eller lobbyn kvar på spelskärmen men utan kartan? | En egen vy |
| Lyktor vid tornets fot, eller en lista med namn? | Lyktor |
| Visa AI-spelarna i lobbyn? | Ja, med en mindre lykta och (dator) |
| Raden om förra vandringen i En vandring till? | Ja, en rad |
| Ska man kunna läsa om klasserna i lobbyn? | Nej, de vänds upp i klassvalet, och boken finns (ändrat 2026-12-14: klasskorten står i lobbyn att önska, docs/klassen-i-lobbyn.md) |

## Stegen som byggdes

1. **Vyn.** `lobbyscreen` i `web/index.html` och `renderLobby` i
   `web/app.js`, med namnen i sina färger (svaga tills de är redo), läget
   (`lobbyLage`, samma ord som i översta raden), Redo och knapparna.
   Texterna `lobby_*` i `data/spelarsidan.json` på båda språken.
   Webbläsarprovet trycker på telefonen på den nya Redo.
2. **Tornets namn och välkomsten.** Läget har `lobby` med tornets namn
   från salen, svårighetens namn och solens rundor (`lobbyn.go`), på
   vandrarens språk, och testet `TestLobbyViewOwnLanguage`. Lobbyn har
   namnet som rubrik (Vid tornets fot utanför molnet) och raden "9 × 9 rum
   · Normal · solen räcker ungefär 40 rundor". Raderna före vandringen
   (välkomsten och de som kommer och går) står under Redo i stället för i
   loggen, de senaste åtta, och loggen börjar med Vandringen börjar.
   Lobbyn skrivs om när språket byts.
3. **Lyktorna.** `lobbyScene` i `web/app.js` ritar tornet i skymningen
   med samma form som i introt (krenelering, port och den låga solen) och
   en lykta på en stång för varje vandrare, i hens färg. Lyktan är svag
   tills vandraren är redo, och tänds då med ett sken som fladdrar (inte
   med minskade rörelser). AI-spelarnas lyktor är mindre. Tomma krokar
   visar platserna upp till fyra; med fler vandrare står fler lyktor,
   tätare. Bilden byggs en gång, och lyktorna ritas om bara när någon
   kommer, går eller blir redo.
4. **En vandring till och telefonen.** Efter En vandring till står raden
   "Förra vandringen: Nanna kom ut med 42 guld." (eller att ingen kom ut
   med guld) under Redo. Sidan minns vinnaren från slutet, så raden syns
   inte efter en omladdning. På telefonen står namnet på en rad, och
   Enter står inte på Redo; allt ryms utan att rulla med fyra vandrare.
   Texten om Enter mitt på kartan (`lobbyHint`) är borttagen, eftersom
   kartan inte syns i lobbyn. Webbläsarprovet tar inte längre vandrarnas
   namn (som Åsa), tornens namn på det andra språket i salen eller
   språkvalet i lobbyn för trasiga texter.

Provat: testerna, webbläsarprovet på båda språken utan fynd, och fyra
robotar i 12 vandringar på båda språken utan misstänkta rader. Lobbyn i
telefonens storlek är provad i webbläsaren.

## AI-vandrarna (2026-12-13)

Människorna i lobbyn röstar om hur många AI-vandrare som ska vara med,
med − och + under lyktorna (`renderLobbyAI` i `web/app.js`, `VoteAI` i
`klivin.go`). Rösten står vid namnet. En röst gäller vandrarna i allt:
den som är ensam och röstar på två vill ha tre vandrare, så en människa
som kommer in tar en AI-vandrares plats. Tornet tar mitten av rösterna,
den lägre när de är jämnt många, och utan röster fyller det upp till
fyra. Den som går tar sin röst med sig. Tornets storlek följer antalet
som förut: 9 × 9 upp till fyra, 11 × 11 för fem eller sex och 13 × 13
för sju eller åtta.

## Fröet (2026-12-13)

Under AI-vandrarna står fältet Frö med knappen Rösta (`renderLobbySeed`
i `web/app.js`, `VoteSeed` i `frovalet.go`). Var och en kan skriva in ett
frö från 1 till 999999999 och rösta på det; rösten står vid namnet, och
ett tomt fält tar bort den. När fler än hälften av människorna som är där
har röstat på samma frö säger lobbyn det, och vandringen får det fröet.
Annars får den ett slumpat frö som förut. Samma frö och samma antal
vandrare ger samma torn. En vandring med ett valt frö räknas inte i
annalerna, som en med `-fro`. Slutet visar vandringens frö, så att den
som vill kan gå in i samma torn igen.
