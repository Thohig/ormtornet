# Plan: Bygg först

Status: plan 2026-12-15. Inget är byggt. Planen gäller de sex punkterna
under Bygg först i [att-gora.md](att-gora.md), som valdes vid
utvärderingen av att-gora.md och ideer.md samma dag. Varje punkt säger
vilken nytta den gör, hur den byggs och vad som är öppet. Varje steg är
en commit.

## Ordningen

| Ordning | Punkt | Nytta i korthet | Storlek |
| --- | --- | --- | --- |
| 1 | Ljudet | Spelarna kan sänka eller stänga av musiken utan att stänga av spelet | Litet |
| 2 | Webbläsarprovet i CI | Fel på spelarsidan hittas vid varje push, inte först en kväll | Litet |
| 3 | Spela upp en vandring igen | Ett fel från en kväll med människor kan återskapas exakt | Mellan |
| 4 | Tre lätta varelser | Fler och lättare strider tidigt, mer omväxling | Mellan |
| 5 | Två mildare fällor | Början blir mindre hård, och en fälla som tar guld i stället för liv | Litet |
| 6 | Fällor man lägger själv | Ett nytt sätt att tävla mot de andra | Stort |

Ljudet och provet i CI först, för att de är små och skyddar resten.
Spela upp igen före de nya varelserna och fällorna, så att balansen och
felen efter dem kan prövas om med samma frö och samma drag. Fällor man
lägger själv sist, för att den behöver ett beslut om hur man gillrar.

## 1. Ljudet

*Byggt 2026-12-15 (`Ljudval` i `web/app.js`).*

**Nytta.** Det finns inget sätt att ändra ljudet i dag. Musiken,
stormen och ljuden spelas alltid, och den som spelar i ett rum med andra,
eller med egen musik, kan bara stänga av ljudet i datorn. Det är troligen
det första en kväll med människor saknar.

**Hur.**

- `web/audio.js` har redan en `master` som allt går genom. Dela den i två
  bussar: musiken (drönaren och stormen) och ljuden (korten, det man hör,
  stegen och striden), som båda går till `master`.
- Ett reglage för volymen och en knapp Musik av/på. De står i
  frågetecknet, under språkvalet, och i salen, så att de finns innan man
  går in i ett torn.
- Valet sparas i webbläsaren (`localStorage`), som språket.
- Texterna i `data/spelarsidan.json` på båda språken.
- Webbläsarprovet slår av musiken och kontrollerar att valet står kvar
  efter att sidan laddats om.

**Öppet.** Ska stormen i introt räknas som musik? Förslaget: ja.

## 2. Webbläsarprovet i CI

*Byggt 2026-12-15 (jobbet `webbprov` i Kontroll). Det har inte körts på GitHub än; det gör det vid nästa push.*

**Nytta.** Webbläsarprovet hittar fel som robotarna och Go-proven inte
ser: ett kort som ligger över en knapp, ett skriptfel, en text som inte
får plats. I dag körs det bara för hand. I CI körs det vid varje push,
och ett fel stoppar sidan innan den läggs ut.

**Hur.**

- Ett eget jobb `webbprov` i `.github/workflows/kontroll.yml`, som
  installerar Playwright och Chromium (`npx playwright install
  --with-deps chromium`) och kör `node verktyg/webbprov.mjs webbprov sv`.
- Jobbet sparar bilderna i `webbprov/` som en artefakt när det faller, så
  att man ser vad som gick fel.
- Rader som börjar med OBS är inga fel och stoppar inte jobbet. Bara de
  fynd provet själv räknar som fel gör det, som i dag.
- Provet tar ett par minuter, och Chromium kostar runt en minut till. Det
  går parallellt med de andra jobben i Kontroll.

**Öppet.** Ska Sida vänta på provet innan den lägger ut? Förslaget: nej
från början. Låt det gå bredvid en vecka och se om det är stabilt.

## 3. Spela upp en vandring igen

*Byggt 2026-12-15 (`spelaom.go`).* Dragen skrivs ner när rundan avgörs,
inte när de väljs, så att bara det som avgjordes kommer med. Ingen kan
ansluta mitt i en vandring, så det räcker att skriva ner vilka som stod i
lobbyn och, varje runda, om AI:n styr en människas vandrare. AI:n fick en
egen slump, eftersom den drog ur tornets i den ordning tidtagarna gick.

**Nytta.** Fröet och dragen avgör allt i en vandring. Med dragen sparade
går ett fel eller en konstig vandring från en kväll med människor att
spela upp igen exakt, och att prova en rättelse på. I dag finns bara
reprisen, som visar var alla stod men inte vad de valde.

**Hur.**

- Tornet skriver ner varje drag som avgörs: rundan, vandraren, draget och
  målet (`Act` i `game.go`), och när någon ansluter, lämnar, tas över och
  får tillbaka sin vandrare (`takeover.go`). AI-spelarnas drag kommer
  redan ur fröet (`g.rng`), men skrivs ner ändå så att en ändring i AI:n
  inte ändrar uppspelningen.
- I molnet sparar tornväktaren filen bredvid reprisen i 30 dagar
  (`vaktare_repris.go`). Lokalt skrivs den med `-spara-drag fil`.
- `go run . -spela-om fil` spelar vandringen utan tidtagare och skriver
  allas spelkort och resultat, som robotarna, så att två körningar går
  att jämföra.
- Ett prov spelar en sparad vandring två gånger och kräver samma utfall.

**Öppet.** Blir uppspelningen fel om koden har ändrats sedan
vandringen? Ja, och det är meningen: den visar vad ändringen gjorde. Filen
får regelversionen (`version` i `data/fallor.json`) och tornets version,
och `-spela-om` säger till när de skiljer sig.

## 4. Tre lätta varelser

*Byggt 2026-12-15.*

*Väntar 2026-12-15, som punkt 5 och 6, tills ägaren har bestämt sig om chanskort B ([chanskort.md](chanskort.md)): med B blir varelserna och fällorna kort i leken i stället för chanser.*

**Nytta.** Det finns fem varelser, och alla är ganska svåra. Tre lätta
ger fler strider som går att vinna tidigt, mer guld för den som vågar och
mer omväxling. De passar också chanskorten, där striderna blir viktigare
när leken är tömd ([chanskort.md](chanskort.md)).

| Varelse | Kort beskrivning | Liv | Skada | Guld | Vandrar | Kraft | Försvar | Lynne |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Fladdrarna | något litet och fjällvingat | 1 | 1 | 5 | 0,6 | 0 | 2 | 20 |
| Fjällhunden | något lågt som springer på fyra ben | 3 | 1 | 15 | 0,5 | 2 | 0 | 90 |
| Ruvaren | något stort som ligger på ägg | 4 | 1 | 50 | aldrig | 1 | 3 | 10 |

De tre är olika att möta: fladdrarna är svåra att träffa men ofarliga,
fjällhunden anfaller nästan alltid men tål lite, och ruvaren låter en vara
men tar tid att fälla och ger mycket guld.

**Hur.**

- En post var i `data/monster.json` och `data/en/monster.json`: kort
  beskrivning, `kort_bestamd`, `kort_igen`, texterna när den dyker upp och
  dör, `bok` och vikten.
- En form i `klient/src/modeller.ts` (fältet `modell` kan låna en
  befintlig form tills en egen finns), och `web/iso/iso.js` byggs om.
- En kortbild i `modeller/kort/` (`verktyg/rensa-motiv.py`) och motivet i
  `cardImages` i `spelkort.go`.
- Simulering med 1000 vandringar före och efter: döda, guld per vandrare
  och hur ofta varje varelse fälls.

**Öppet.** Ska ruvarens ägg vara Ägget, föremålet som redan finns, så att
den som fäller ruvaren får det? Förslaget: nej i första steget, men det
vore en bra fortsättning.

## 5. Två mildare fällor

*Byggt 2026-12-15. Den sura pölen tar en femtedel, och båda är vanligare på de första nivåerna.*

**Nytta.** Fällorna tar liv eller låser fast en, och början är hård
(rummen bredvid portarna har inga fällor av det skälet). Tänderna är en
mildare ormgrop, och den sura pölen tar guld i stället för liv. Den sura
pölen gör också fällorna till en del av tävlingen om guldet, och straffar
den som bär mycket mer än den som bär lite.

| Fälla | Kort beskrivning | Verkan |
| --- | --- | --- |
| Den sura pölen | en pöl som fräser | En femtedel av skatten fräts bort, inget liv |
| Tänderna | två rader spetsiga stenar | −1 liv och fast en runda |

**Hur.**

- En post var i `data/fallor.json` och `data/en/fallor.json` med texter,
  `andra` (det de andra hör), `spar_efter` och `bok`.
- Tänderna går nästan helt med data (`skada` 1, `rundor` 1), men fällans
  verkan styrs av id:t, så den behöver en rad i `events.go`. Den sura
  pölen behöver en egen rad som tar guldet och skriver det i guldboken.
- En kortbild var i `web/kort.js`, motivet i `cardImages` och ett tecken
  på kartan.
- Simulering före och efter.

**Öppet.** Ska den sura pölen ta en femtedel eller ett fast antal? En
femtedel straffar den rike mer, vilket passar tävlingen. Ska de båda vara
vanligare på de första nivåerna? Förslaget: ja, med en vikt per nivå om
det är lätt, annars som de andra.

## 6. Fällor man lägger själv

*Byggt 2026-12-15, med förslagen: V gillrar, och spåren finns som förut. Rummet ska ha minst två dörrar. AI:n undviker ännu inte rum där den hört något gillras.*

**Nytta.** Det enda sättet att skada en annan vandrare i dag är att slåss
i samma rum. En fälla man gillrar låter en lura de andra på avstånd:
gillra i en gång mot kammaren, eller där den som bär mest kommer att gå.
Det passar den individuella tävlingen och använder fällorna som redan
finns. Dokumentet med idéerna föreslog den först.

**Hur, förslaget.**

- **Gillret**, ett föremål man hittar när man söker. Det verkar av sig
  själv som alla föremål: när man väntar (mellanslag) i ett rum utan varelse och
  utan fälla gillras det där, och föremålet är förbrukat. Ingen ny tangent
  behövs.
- Fällan är en av de vanliga, lottad ur fröet, och slår till på den som
  går in härnäst, vem det än är. Den som gillrade ser den på sin karta och
  går inte i den själv.
- Den som går i den får fällans vanliga kort med en rad till: "Någon har
  gillrat den här." Den som gillrade får ett kort om att gillret slog igen,
  med åt vilket håll. Fällor som tar guld (den sura pölen) ger guldet till
  ingen.
- Guldboken och berättelsen får en rad när någons gillra fäller någon, och
  titeln för flest fällor (`fallor`) kan räkna dem.
- AI:n gillrar på vägen mot kammaren och undviker rum där den hört något
  gillras.

**Öppet.**

1. Gillra med V, eller en egen tangent G? Alla föremål verkar i dag av sig
   själva, så förslaget är V. En egen tangent är tydligare men bryter den
   regeln.
2. Ska det synas spår av att någon varit i rummet, så att den uppmärksamme
   kan ana fällan? Förslaget: ja, spåren finns redan i tre rundor
   (`spar_rundor`).
3. Ska gillret finnas i chanskortens lek om den byggs? Ja, som ett av
   föremålskorten.

## Efter planen

Varje punkt får en rad i [andringar.md](andringar.md) när den är byggd,
och strykes under Bygg först i [att-gora.md](att-gora.md). Punkterna 4–6
behöver ett provspel med människor; frågorna om det bevakar ägaren själv.
