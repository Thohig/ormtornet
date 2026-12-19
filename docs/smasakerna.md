# En dryck till och småsakerna

Förslag 2026-12-13. Steg 1–8 byggdes och lades ut samma dag; se Stegen
som byggdes sist. Steg 9 är klart: repot har MIT-licensen och de gamla
grenarna är borta från GitHub (2026-12-19).

Det som återstod efter de lättare händelserna (lattare-handelser.md),
provspelarna (manskliga-provspelare.md) och provspelet 2026-12-13, och
de äldre småsakerna i att-gora.md (Småsaker från provspelet, Städning och
Kvar från förslagen).

## Stegen

### 1. En dryck till

Mätningen 2026-12-13 gav en dryck till vid starten mest av de tre
mekanikerna som jag mätte men inte byggde:

| AI-spelare | Nådde kammaren | Dog |
|---|---|---|
| 4 | 26 → 32 % | 17 → 19 % |
| 6 | 28 → 35 % | 13 → 17 % |

Fler dör, eftersom AI-spelarna går längre in.

Förslag: alla klasser får en dryck när vandringen börjar (`drycker` i
`data/klasser.json`). Örtkvinnan, som har sina drycker som styrka, får
två. Klasskorten och boken säger det. Sedan simulerar jag igen och
justerar om någon klass hamnar utanför de andra.

De två andra mekanikerna byggs inte. Fällorna som tar ett liv mindre
första gången och inga varelser närmast porten gav bara hälften så mycket.

### 2. Solgränsen för Tornet drar tillbaka i rundor

`sol_minst` (8) räknas i solens steg. När solen sjunker fortare kan den
som dras in ha bara fyra–fem rundor kvar.

Förslag: gränsen räknas i rundor med `sunRoundsLeft` och heter
`sol_minst_rundor` (6). Den som dras in hamnar tre rum in och behöver
alltså tre rundor ut, och har tre rundor till för en stängd port eller en
varelse.

### 3. Kartan

- **Kistan med två lås syns.** Tornet skickar redan `kista` för rummen
  man känner till, men kartan ritar den inte. Förslag: en kista i rummet
  på kartan snett ovanifrån och en prick på minikartan.
- **Ett rasat rum syns.**
  - I dag märker man raset först när man försöker gå in.
  - Förslag: ett rasat rum som man känner till eller har gått in i
    väggen av får en hög sten på kartan och står mörkt på minikartan
    tills raset är slut. Tornet skickar `rasat` för de rummen.
  - AI-spelarna minns redan raset sedan 2026-12-13.
- **Mörkret ritar inte murar.**
  - I dag ritas hela murar runt ens rum när lyktan är släckt, fast man
    kan gå igenom dem.
  - Förslag: i mörkret ritas inga murar runt rummet man står i, bara de
    streckade tangenterna.

Skriptet `web/iso/iso.js` byggs om och checkas in.

### 4. Föremålen

- **Kompassen pekar mot en öppen port.**
  - I dag kan den peka mot en port som har slutit sig på nivå 4
    (`compass` i `items.go`).
  - Förslag: den räknar bara med öppna portar. När alla har slutit sig
    säger den det i en ny text, `kompass_stangd`, på båda språken.
- **Timglaset märks.**
  - I dag står det bara en rad i loggen när porten väntar en runda på den
    som bär timglaset.
  - Förslag: ett eget stort kort för bäraren, som solkortet, med bilden
    `timglas` och en ny rubrik på båda språken.

### 5. Den som drogs in och dog

I dag står den som drogs tillbaka och sedan dog som död på slutskärmen,
fast hälften av guldet var säkert ute och räknas i placeringen.

Förslag: raden i placeringen säger "Drogs in och dog, {guld} guld säkert
ute", och guldboken slutar med det. Det blir nya texter på båda språken.

### 6. AI-spelarna och blicken

I dag söker AI:n inte upp någon för att bli av med ormens blick, och den
jagar inte den som har ett pris på sig.

Förslag:
- En AI-spelare med blicken går mot den vandrare den senast såg eller
  hörde.
- En AI-spelare med ett modigt lynne går mot den som har ett pris på sig,
  om den vet var hen är.

Det mäts i simuleringen.

### 7. Loggen och telefonen

- **Stöten i muren.**
  - I dag börjar den en ny runda i loggen när man stod kvar i ett tomt
    rum, och står där före rumsblocket.
  - Förslag: en stöt i muren hamnar i den runda den hör till, efter
    rumsblocket.
- **Lådan.**
  - I dag börjar lådan med loggen med den senaste rundan över hela
    höjden, så att den ser tom ut under den första rundan.
  - Förslag: lådan visar loggen uppifrån och rullar till slutet, utan
    tom yta.
- **Spelkortet på telefonen.**
  - I dag täcker kortet rummet en stund efter varje runda.
  - Förslag: kortet står nedanför rummet på telefonen, eller försvinner
    när man trycker på en dörr. Jag provar båda i webbläsarprovet och
    väljer det som inte döljer rummet.

### 8. Städning i koden

- **De vaga texterna.**
  - Det finns `_dolt`-texter: `ansluter`, `valkommen`, `kallare_ut_andra`
    och `andra` i fällorna. Sedan egen karta är det enda läget används
    bara de.
  - Förslag: de ersätter originalen, och nyckeln `_dolt` tas bort ur
    koden och ur datan på båda språken.
- **Bilderna i kartan.** Koden i `klient/src/karta.ts` som ritade
  bilderna i teckenförklaringen tas bort, om den fortfarande inte används.
- **Provspelarna.** Jag provar en sen robot som kommer in i ett torn i
  slutet, vilket inte provades efter ändringen.

### 9. Städning på GitHub (bara med ditt klartecken)

- **Grenarna.** Fem gamla grenar på GitHub, `claude/...` från 2026-11-21,
  hade inga commits som inte redan fanns i `main`. *De är borta: bara
  `main` finns på GitHub, kontrollerat 2026-12-19.*
- **Licensen.** Repot är publikt men har ingen `LICENSE`. Utan licens får
  ingen annan använda koden.
  - Det är ditt val: till exempel MIT för allt, eller MIT för koden och
    CC BY-NC för texterna och bilderna i `data/` och `web/kort.js`.
  - *Det blev MIT för allt, 2026-12-19 (`LICENSE`).*

## Att bestämma

| Fråga | Förslag |
|---|---|
| En dryck till för alla, och två för Örtkvinnan? | Ja |
| Solgränsen 6 rundor? | Ja |
| Spelkortet på telefonen nedanför rummet, eller borta vid ett tryck? | Provas, det som syns bäst. Blev: mindre, nere till höger |
| AI:n och blicken (steg 6)? | Ja, mät först |
| Ta bort de fem grenarna på GitHub? | Klart: de är borta (2026-12-19) |
| Vilken licens? | Klart: MIT för allt (2026-12-19) |

Varje steg får en commit, och README, boken, `docs/andringar.md` och
att-gora.md skrivs om när det är byggt. Testerna, robotarna och
webbläsarprovet körs efter stegen 3, 4 och 7.

## Stegen som byggdes

1. **En dryck till.** Simuleringen, 3000 vandringar på Normal:

   | AI-spelare | Nådde kammaren | Dog | Klasserna vinner |
   |---|---|---|---|
   | 4 | 32 % (förut 26 %) | 19 % (förut 17 %) | 20–30 % (förut 22–28 %) |
   | 6 | 35 % (förut 28 %) | 17 % (förut 13 %) | 14–19 % (förut 16–20 %) |

   På Svår når 22 % kammaren och 34 % dör.

   Tjuven går upp mest, från 27 till 30 %, och Örtkvinnan dör oftast
   (27 %), som förut (24 %). Två andra varianter gav ingen jämnare
   balans:
   - Tjuven utan dryck: 24 % med fyra men 13 % med sex.
   - Örtkvinnan med tre drycker: samma siffror som med två.

   Därför står förslaget kvar.
2. **Solgränsen i rundor:** `sol_minst_rundor` (6) med `sunRoundsLeft`,
   och testet `TestPullNeedsRoundsOfSun`.
3. **Kartan:** kistan och raset ritas i `klient/src/inredning.ts`. Tornet
   skickar `rasat`, och den som går in i väggen av ett ras får rummet på
   sin karta. I mörkret ritas varken murar eller facklor runt det egna
   rummet. Minikartan har en prick för kistan och ett mörkt rum för
   raset. Testet heter `TestCaveAndChestOnMap`.
4. **Föremålen:** `compass` hoppar över portar som har slutit sig, med
   texten `kompass_stangd`, och `portGrace` ger bäraren av timglaset ett
   stort kort (`kort_timglas`). Testerna heter `TestCompassSkipsShutGates`
   och `TestHourglassBigCard`.
5. **Den som drogs in och dog:** `sakert` i resultaten, texterna
   `slut_sakert_dod` och `slut_sakert_kvar` på slutskärmen, och
   `gb_sakert_ute` med platsen i guldboken. Testet heter
   `TestPulledAndDiedShowsSafeGold`.
6. **AI:n och blicken:** `ai_blick.go` med `botShedGaze` och `botHunt`,
   och testet `TestBotShedsGazeAndHunts`. I 3000 vandringar med fyra
   AI-spelare gick AI:n mot någon för att bli av med blicken 105 gånger.
   Den jagade den med ett pris 43 gånger, och 19 av dem blev anfall.
   Siffrorna i stort är desamma som efter steg 1, eftersom händelserna är
   ovanliga.
7. **Loggen och telefonen:** en stöt i muren läggs i rundan som står i
   bild också när förra rundan inte gav någon rad (`push` i
   `web/app.js`). I lådan fyller den senaste rundan inte längre hela
   höjden, så lådan ser inte tom ut under första rundan. På telefonen
   står spelkortet nere till höger ovanför knapparna för zoomen, och
   mindre, så att rummet i mitten syns. Provat i webbläsaren i telefonens
   storlek, med en strid i rummet.
8. **Städning i koden:** de vaga texterna har tagit originalens plats i
   `data/` på båda språken (`ansluter`, `valkommen`, `kallare_ut_andra`
   och fällans `andra`), och `hiddenText` och `AndraDolt` är borta.
   Bilderna till den gamla teckenförklaringen (`bild`, `ritaBild` och
   `portbage` i `klient/src/karta.ts`) är borttagna, och kartan är
   ombyggd. Den sena roboten (`ORMTORNET_SEN`) provades med två robotar
   och fyra sena: alla fyra kom in i ett torn i slutet, väntade på En
   vandring till och spelade nästa vandring. En hann inte in, eftersom
   vandringen började mellan salen och anslutningen, och då sa tornet
   "Vandringen har redan börjat" och roboten blev stående. Nu går den
   tillbaka till salen och letar igen, högst fem gånger.

