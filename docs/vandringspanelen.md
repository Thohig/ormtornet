# Vandringspanelen

Förslag 2026-12-13. Inget är byggt.

Användaren vill slå ihop Din vandring, rumskortet och panelen Nu till
en del av spelskärmen.

## Så är det nu

Tre delar säger var man är och vad som händer, på två ställen:

| Del | Var | Vad den säger |
| --- | --- | --- |
| **Rumskortet** (`Rumskort` i `web/app.js`) | Nere till vänster på kartan på datorn, under kartan på telefonen (`#side`) | Rummet man står i: beskrivningen, det man ser, det som ändrades och det man hör |
| **Panelen Nu** (`renderNow`, `#nowBlock`) | En rad under kartan, på båda | Draget, striden med varelsens liv och utsikterna, att man sitter fast eller är i källarvalven, sömnmätaren, kistan, Dra tillbaka, de andra i rummet och svaret på ett drag som inte blev av |
| **Lådan Din vandring** (`toggleLog`, `#logJourney`) | Över rumskortet på datorn, över skärmen på telefonen (L) | Rundorna som har varit: korten, rummet, det man hörde och rundans rader |

De överlappar: varje runda i Din vandring har redan rummet och ljuden från
rumskortet. Rumskortet och panelen Nu säger båda något om nuet men står
på olika ställen. På telefonen tar de två rader under kartan, och lådan
täcker hela skärmen.

## Förslaget

En **vandringspanel** på rumskortets plats, som läses uppifrån och ned som
en bok där den översta sidan är nuet.

### 1. Nu, överst

Rundan man står i, med det som i dag står i panelen Nu och på
rumskortet, i den ordning man behöver det:

1. **Draget**: "Runda 12 · Välj ditt drag" eller "Drag: norrut", och
   "Tornet styr dina steg …" när AI:n har tagit över. Svaret på ett drag
   som inte blev av står under.
2. **Striden**, när den finns: varelsen eller vandraren, mätaren för
   dess liv, hur det ser ut ("Du träffar ibland · den träffar lätt") och
   tangenterna.
3. **Rummet**: beskrivningen och det man ser, som rumskortet i dag, med
   ändringen en stund under och "mer ↓" för en lång beskrivning. I
   mörkret och i källarvalven bara det.
4. **Det man hör** från grannrummen.
5. **Läget**: att man sitter fast eller letar i källarvalven,
   sömnmätaren i kammaren, kistan och "S för att ta skatt", och Dra
   tillbaka med sin knapp.

Det som inte finns i rundan står inte där. Panelen syns alltid när man
är inne, för rummet finns alltid.

### 2. Tidigare rundor, under

Under nuet står Din vandring, den senaste rundan överst, som i dag i
lådan: kort, rum, ljud och rader för varje runda. Den är hopfälld till en
rad, "Tidigare rundor (L)", och fälls ut med ett klick eller L. När
rundan är avgjord glider nuet ned och blir den översta av de tidigare
rundorna, och en ny runda börjar överst.

Lådan och knappen Din vandring försvinner. L fäller ut och ihop de
tidigare rundorna i stället.

### 3. Var den står

- **På datorn**: nere till vänster på kartan, där rumskortet och lådan
  står i dag, lika bred som rumskortet (`#mapbox > #side`). Nuet tar den
  höjd det behöver, och de utfällda rundorna växer uppåt och rullar
  inom panelen. Raden under kartan försvinner, och kartan får den höjden.
- **På telefonen**: under kartan, där panelen Nu och rumskortet står i
  dag, i en enda ruta. Rummet är hopfällt till första meningen, som
  rumskortet är i dag, och ett tryck visar hela. De utfällda rundorna
  täcker skärmen mellan översta raden och knapparna, som lådan i dag.

### 4. Det som inte ändras

- Spelkorten, raden och det stora kortet står kvar på kartan. Panelen
  ersätter dem inte: korten är rundans händelse, panelen är läget.
- Tecknen, väskan, minikartan och beskeden står kvar.
- I slutet och för den som har dött står Din vandring i krönikan, som i
  dag (Hela vandringen i den egna boken).
- Lobbyn har sina egna rader.

### 5. Tornet

Spelarsidan hämtar i dag Din vandring när lådan öppnas (`vandring` i
`web/app.js`, `journeyOf` i `chronicle.go`). Med panelen behöver sidan
rundan så fort den är avgjord. Tornet skickar då rundans post, samma som
`addJourney` skriver, till vandraren när rundan är avgjord, och sidan
lägger den överst. En omladdning hämtar hela vandringen som i dag.
Inget annat ändras i tornet.

## Att bestämma

- **Namnet**: vandringspanelen, eller får panelen heta Nu? Förslaget är
  "Nu" som rubrik på nuet och "Tidigare rundor" som rubrik på rundorna,
  och vandringspanelen bara i koden och dokumenten.
- **Ordningen i nuet**: draget först, eller rummet först? Förslaget är
  draget först, för det är det man ska göra; rummet läser man när det är
  nytt.
- **Tidigare rundor hopfällda**: ska den senaste rundan stå utfälld
  under nuet, så att man ser vad som just hände när spelkortet har glidit
  undan? Förslaget är hopfällt, eftersom spelkortet och minikorten redan
  visar rundan.
- **Platsen på datorn**: nere till vänster på kartan, som rumskortet,
  eller en kolumn bredvid kartan? Förslaget är på kartan, så att kartan
  behåller bredden; i en lång strid kan panelen bli hög och skymma
  kartans vänstra del.

## Stegen

1. **En panel med nuet**: panelen Nu och rumskortet blir en panel på
   rumskortets plats på datorn och under kartan på telefonen. Raden under
   kartan försvinner. Webbläsarprovet letar efter panelen i stället för
   rumskortet och panelen Nu, och robotarna ändras inte (de läser det
   tornet skickar).
2. **Tidigare rundor i panelen**: lådan och knappen Din vandring
   försvinner, och L fäller ut rundorna under nuet. Tornet skickar
   rundans post när rundan är avgjord.
3. **Docs**: README under "Vad en spelare ser", CLAUDE.md under
   spelskärmen (panelen Nu, rumskortet och lådan blir en del),
   utan-loggen.md och mobilvyn.md.
