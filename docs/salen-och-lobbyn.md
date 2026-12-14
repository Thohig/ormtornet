# Salen och lobbyn i en vy

Förslag 2026-12-14. Inget är byggt eller bestämt.

Användaren frågade om salen och lobbyn kan slås ihop.

## Så är det nu

Salen och lobbyn är två vyer på samma sida (`web/index.html`), men de
lever i var sin värld:

| | Salen (`#salen`) | Lobbyn (`#lobbyscreen`) |
| --- | --- | --- |
| Var | Utanför alla torn | Inne i ett torn |
| Varifrån | Tornväktaren, `GET /ormtornet/torn` var femte sekund (`web/salen.js`) | Tornets WebSocket (`renderLobby` i `web/app.js`, `lobbyn.go`) |
| Visar | Alla torn med namn, läge och platser, Starta ett nytt torn, Kliv in, boken | Tornet i skymningen, lyktorna, läget, rösterna om AI och frö, Redo, raderna, boken, språket, Till salen |
| Man är | Ingenstans | En vandrare med namn och färg |

Det som binder ihop dem:

- **Kliv in** och **Starta ett nytt torn** sätter länken i adressen och
  **laddar om sidan** (`spela` i `web/natet.js`). Det är omladdningen som
  kopplar sidans WebSocket till rätt torn: `web/natet.js` läser länken en
  gång när sidan laddas och byter ut `window.WebSocket` mot en som går
  till tornet.
- **Till salen** i lobbyn och i slutet laddar också om sidan, förbi
  introt (`toHall` i `web/app.js`).
- I lobbyn **lämnar** den som tappar förbindelsen sin plats (`Leave` i
  `game.go`). Att vara ansluten är att stå i lobbyn.

## Idén

En vy före klassvalet: **salen**, med listan över tornen till vänster och
det torn man har valt till höger. När man står i ett torn är högersidan
dess lobby: lyktorna, läget, rösterna och Redo. När alla är redo går man
vidare till klassvalet som i dag, och efter slutet kommer man tillbaka
till samma vy med samma torn valt.

```
 Salen                                    In English

 Vänster: tornen             Höger: det valda tornet
   Torn 3  väntar  2 av 4      Torn 3
   Torn 1  runda 14  4         9 × 9 rum · Normal
   Torn 2  slutet  1 av 4      (o) Hilda  (o) Nanna  ( )  ( )
                               1 av 2 är redo
   [Starta ett nytt torn]      AI-vandrare  − 2 +    Frö [  ]
                               [ Redo ]
                               En ny lykta tänds vid en av portarna …

                     Vandrarens bok
```

Tornets bild i skymningen krymper till en remsa överst på högersidan,
eller står som bakgrund bakom hela vyn.

## Två sätt att gå in

### A. Titta först (förslaget)

Ett klick på ett torn visar det till höger **utan att man går in**:
namnet, läget, lyktorna för dem som är där och knappen **Kliv in**. Först
Kliv in gör en till vandrare i tornet, och då blir högersidan lobbyn med
Redo och rösterna.

- Ingen står med en lykta i någon annans lobby bara för att hen tittade.
- Tornväktaren behöver skicka **vilka som är där** för varje torn (namn,
  färg, redo, AI), inte bara antalet. Det är en utvidgning av
  `GET /ormtornet/torn` (`vaktare_salen.go`).
- Klickar man på ett annat torn när man redan står i ett, frågar sidan
  inte: man står kvar i sitt torn tills man trycker Kliv in i det nya,
  och då lämnar man det gamla.

### B. Gå in direkt

Ett klick på ett torn går in i det, och högersidan är genast dess lobby.

- Snabbast: ett klick och man är där.
- Men den som bara bläddrar tänder lyktor i andras lobbyer och släcker
  dem igen, och de andra ser det som raderna "En ny lykta tänds …" och
  "… går". Ett torn som är nära att börja kan också börja räkna ner för
  någon som bara tittade.

## Det som måste ändras

1. **Gå in utan omladdning.** Salen måste kunna öppna och stänga en
   förbindelse till ett torn medan sidan står kvar. `web/natet.js` får ett
   sätt att byta torn (`byt(kod, nyckel)`), och `connect` i `web/app.js`
   får kunna kopplas ner och upp igen med ett nytt torn. Länken i adressen
   följer med, så att en omladdning hamnar i samma torn. Det är den största
   delen av arbetet, för mycket i `web/app.js` utgår från en enda
   förbindelse per sidladdning (tillståndet, namnet, beskeden, kartan).
2. **Salen visar lobbyn.** `renderLobby` och `lobbyScene` ritar i en del
   av salen i stället för i `#lobbyscreen`. Lyktorna, rösterna, Redo och
   raderna flyttar dit som de är.
3. **Två källor.** Listan till vänster kommer från tornväktaren och
   lobbyn till höger från tornet. För ens eget torn går tornet före: raden
   i listan tar antalet och läget från tornets tillstånd, så att de inte
   säger emot varandra under de fem sekunderna.
4. **Till salen** försvinner ur lobbyn. I slutet leder **Tillbaka till
   lobbyn** och **Till salen** till samma vy; Tillbaka till lobbyn är
   fortfarande en röst om en vandring till, och Till salen lämnar tornet
   och visar listan utan något valt torn.
5. **Länken** (`#torn=…&nyckel=…&moln=1`) öppnar salen med tornet valt och
   man inne i det, i stället för den egna lobbyskärmen.
6. **Ett torn som vandrar.** Ens eget torn som vandrar har i dag Gå
   tillbaka i salen. Det står kvar: Gå tillbaka tar en till kartan.
7. **Språket**, **boken** och **varningen för telefonen** står en gång i
   salen, inte i både salen och lobbyn.

## Det som försvinner

- Vyn `#lobbyscreen` som egen skärm, och knappen Till salen i lobbyn.
- Omladdningen när man går in i ett torn och när man går till salen.

Lobbyn som **fas** (`lobby` i spelet), lyktorna, rösterna och Redo finns
kvar; bara platsen de står på ändras.

## Vad det ger och vad det kostar

Det ger ett steg färre in i spelet, och att man ser de andra tornen medan
man väntar: står man ensam i ett torn ser man att ett annat har tre som
väntar och kan gå dit.

Det kostar känslan av att stå vid tornets fot. Lobbyn är i dag en egen
plats med tornet i skymningen (docs/lobbyn.md); i salen blir den en ruta
bredvid en lista. Och omladdningen är i dag ett enkelt sätt att börja om
rent: utan den måste sidan själv städa bort allt från förra tornet.

## Att bestämma

- **A eller B**: titta först eller gå in direkt. Förslaget är A.
- **Tornets bild**: en remsa överst på högersidan, eller bakgrund bakom
  hela salen.
- **Namnet**: vyn heter salen även när man står i ett torn, och lobbyn är
  fasen och högersidan. Eller får vyn ett nytt namn?
- **Utan omladdning eller med**: ett enklare första steg är att behålla
  omladdningen och bara visa salens lista i lobbyn (till vänster om
  lyktorna). Då går det att se de andra tornen medan man väntar, men att
  byta torn laddar om sidan som i dag.

## Stegen

Med A och utan omladdning, en commit för varje:

1. Tornväktaren skickar vilka som står i varje torn som väntar
   (`vaktare_salen.go`, `GET /ormtornet/torn`), med test.
2. `web/natet.js` och `connect` i `web/app.js` kan byta torn utan
   omladdning, och Till salen och Kliv in använder det. Vyerna är som
   förut. Webbläsarprovet går in, ut och in igen.
3. Salen får högersidan: det valda tornet med lyktorna och Kliv in, och
   lobbyn där när man står i det. `#lobbyscreen` tas bort.
4. Slutet, länken och Gå tillbaka leder till salen.
5. Docs: README, CLAUDE.md (salen och lobbyn under Ord), docs/salen.md,
   docs/lobbyn.md och andringar.md.

Väljer användaren den enklare vägen med omladdning blir det bara steg 3
och 5, med listan i lobbyn i stället.
