# Förslag: en stor skärm och telefonerna i handen

Förslag 2026-12-13. Inget är byggt. Tabellen Att bestämma säger vad
användaren behöver ta ställning till.

## Idén

Man sitter flera i samma rum, med en dator kopplad till tv:n eller en
stor skärm. Var och en har sin iPhone. Skärmen är det gemensamma: tornet,
solen, vilka som är kvar, de stora ögonblicken och slutet. Telefonen är
ens egen: kartan, tecknen, väskan, spelkortet och knapparna.

Ordet i förslaget: **storskärmen** för den gemensamma skärmen, och
**telefonen** för vandrarens egen.

## Så har Midsommarnattens tjuv löst det

`~/code/arcadesv`, docs/NATVERK.md ("Tv och telefoner"),
docs/PLAN_SPELET.md (2026-12-12), `tools/relay/relay.mjs` och
`platform/web/pad.html`.

- **Skärmen är hela spelet.** Webbversionen öppnas på datorn vid tv:n.
  Sagoboken frågar hur man spelar, och svaret "framför tv:n, med varsin
  telefon" visar en **QR-kod och en fyrsiffrig kod**.
- **Telefonen är en dum handkontroll.** `pad.html` har ← → ↓, två
  snedpilar, Hoppa, Anfall, Meny och Paus. Den skickar bara vilken knapp
  som är nere (`+l`, `-l`), och skärmen gör om trycken till spelarens
  egna tangenter. Inget i spelets kärna ändrades.
- **Ansluta.** QR-koden öppnar `pad.html?c=1234` (och reläets adress), och
  den som inte kan skanna öppnar `pad.html` och skriver koden. Första
  telefonen blir den första figuren, den andra den andra. Med en telefon
  spelar datorn den andra figuren.
- **Nätet.** Reläet på den gemensamma servern har rum av ett eget slag,
  `/net?pad=tv` och `/net?pad=1234`, med textramar över WebSocket. Reläet
  räknar ingenting, det skickar bara vidare. Allt ligger bakom den väg
  som redan fanns (`/net`), så Caddy behövde inte laddas om. Gränser:
  högst 200 skärmar, 60 meddelanden i sekunden per telefon, felgissade
  koder räknas per adress.
- **När en telefon försvinner** pausar spelet och visar QR-koden igen, med
  en rad om vems telefon som försvann. En ny telefon tar den lediga
  platsen, och en som bara tappade kontakten kommer tillbaka själv med
  samma kod. Pausmenyn visar alltid koden och vilka som är anslutna.
- **Det som gick dåligt eller krävde arbete:** Safari på iPhone zoomar när
  två tummar trycker samtidigt, så sidan fick stoppa gesterna själv. En
  tumme kan bara trycka en knapp i taget, så att krypa (↓ och →) krävde
  snedpilar. Provspelningen med `PLAYTEST_PHONE` visade att vissa banor
  klaras sämre med telefon (docs/PROVSPELNING.md). QR-koden ritas av
  egen kod i `index.html` (`qrModules`, `qrSvg`), utan bibliotek.

## Varför det inte går att göra likadant här

Ormtornet bygger på **synligheten** ([synlighet.md](synlighet.md)): var
och en har sin egen karta och ser bara de rum hen själv har gått igenom,
och de andra syns bara i samma rum. Andras skatt och val av drag syns
inte förrän i slutet. Spelet är dessutom en individuell tävling.

Visar storskärmen allas kartor, eller ens en karta med allas upptäckter,
ser alla var de andra är och vad de har hittat. Då försvinner det som
spelet bygger på. En dum handkontroll räcker alltså inte: **telefonen
måste vara ens egen spelskärm**, och storskärmen får bara visa det som
redan är gemensamt.

Det är också lättare än i Midsommarnattens tjuv, eftersom ormtornet går i
rundor och telefonen redan är en hel spelskärm (mobilvyn,
[mobilvyn.md](mobilvyn.md)): kartan över hela höjden, tryck på dörrarna,
tecknen på en rad och knapparna längst ner. Telefonerna behöver nästan
ingenting nytt. Det nya är storskärmen.

## Vad storskärmen visar

Bara det som alla redan får veta, eller det som inte avslöjar någons
plats eller skatt.

**I lobbyn** (som [lobbyn.md](lobbyn.md), men stor):

- tornet i skymningen, tornets namn ("Torn 3") och läget,
- **QR-koden** med länken till tornet, stor, och tornets namn för den som
  hellre går via salen,
- lyktorna, en för varje vandrare, som tänds när hen är redo.

**Under vandringen:**

- solmätaren, rundan och tiden,
- prickarna med namn och färg: vem som har valt sitt drag, vem som är
  ute, död eller förlorad (det står redan i loggen för alla),
- de stora korten som alla ser: uppvaknandet, en port som stängs,
  Tornet förändras vid nivåbytet,
- det alla hör: andetagen från nivå 2, att någon tar en näve (men inte åt
  vilket håll, eftersom hållet beror på var man står), och att någon har
  dött (men inte var),
- tornet självt som en bild som mörknar med solen och ändras med
  avslöjandets nivåer, utan rum och utan vandrare. Det får aldrig säga rakt
  ut vad tornet är.

**I slutet:**

- placeringen med titlarna,
- berättelsen med sina spelkort,
- **reprisen**, allas vägar runda för runda (`web/repris.js`). Den passar
  bäst av allt på en stor skärm: det är första gången man ser var de
  andra gick.

Telefonerna visar i slutet var sin guldbok och Din vandring, och En
vandring till röstas på telefonerna.

**Det storskärmen aldrig visar:** kartor, minikartor, rum, varelser,
någons skatt eller föremål under vandringen, rundans kort för någon
vandrare, varsel, vinken och spåren.

## Vad telefonen visar

Spelskärmen som i dag, i mobilvyn. Det enda som kan ändras är att
telefonen, när en storskärm finns, slipper det som storskärmen visar
större: solmätaren kan bli tunnare och de stora korten kortare. Förslaget
är att börja utan någon skillnad och ändra efter provspelet.

Ljudet: storskärmen har ljudet för det gemensamma (andetagen, åskan,
uppvaknandet). Telefonen är tyst som förval när en storskärm finns, så
att inte åtta telefoner spelar samma andetag.

## Hur man ansluter

1. Datorn öppnar sidan på Pages som vanligt. I salen finns en ny knapp,
   **Visa på en stor skärm**. Den startar ett torn som Starta ett nytt
   torn gör, men datorn går inte in som vandrare: den blir tornets
   storskärm.
2. Storskärmen visar lobbyn med QR-koden. Koden är **länken**
   (`#torn=<kod>&nyckel=<nyckel>&moln=1`), samma som salen redan öppnar.
   Telefonens kamera öppnar den i Safari, och telefonen kommer direkt
   till lobbyn som en vanlig vandrare.
3. Den som inte kan skanna går till salen på telefonen och väljer tornet
   med namnet som står på storskärmen. Det finns redan, så det behövs
   ingen fyrsiffrig kod.
4. Tappar en telefon kontakten tar AI:n över efter två rundor som i dag
   (`takeover.go`), och vandraren får tillbaka sin plats när hen kommer
   tillbaka. Ingen paus behövs, eftersom spelet går i rundor. Storskärmen
   visar QR-koden i ett hörn så länge vandringen inte har börjat, och
   prickarna visar vem som är borta.

## Nätet

Ingen ny väg och inget nytt på servern utom i tornet:

- Storskärmen ansluter till tornet med samma WebSocket (`/ws` genom
  tornväktaren och `web/natet.js`) och skickar `{t: "skarm"}` i stället
  för `join`. Tornet svarar med ett **gemensamt tillstånd** som inte hör
  till någon vandrare: lobbyn, prickarna, solen, de stora korten och
  slutet. Det byggs i en egen funktion vid sidan av `stateFor`, så att
  ingenting privat kan slinka med av misstag, och ett test kontrollerar
  att det inte innehåller rum, platser eller skatt.
- Storskärmen är ingen vandrare: den har ingen röst för Redo och räknas
  inte i majoriteten, men den håller tornet vid liv som en öppen flik gör
  i dag (`activity.go`). Högst en storskärm per torn.
- Allt går bakom `/ormtornet`, så Caddy behöver inte laddas om. Det är
  samma lärdom som reläets telefonrum.

## Vad som kan återanvändas

Från Midsommarnattens tjuv:

- **QR-koden**: `qrModules` och `qrSvg` i `platform/web/index.html`, egen
  kod utan bibliotek, flyttad till en `web/qr.js`.
- **Hur skärmen visar QR-koden och vilka som är anslutna**, och att den
  visas igen när någon fattas.
- **Lärdomen om Safari**: stoppa gester och zoom när flera fingrar
  trycker (`pad.html`). Mobilvyn har en del av det redan; det bör provas
  med iPhone i handen.
- **Provspelet med telefon** som eget läge: här blir det ett
  webbläsarprov med en storskärm och två telefoner.

Från ormtornet:

- **Salen** (`web/salen.js`, `vaktare_salen.go`): knappen Starta ett nytt
  torn och tornets namn.
- **Länken** och `web/natet.js`: telefonerna ansluter som i dag.
- **Tornväktaren**: skapar tornet och skickar vidare, ingenting nytt.
- **Lobbyn** (`lobbyScene` och `renderLobby` i `web/app.js`): tornet i
  skymningen och lyktorna, i större skala.
- **Mobilvyn**: telefonens hela spelskärm.
- **Uppvaknandet och de stora korten** (`showWakeCard`, `#storkort`).
- **Placeringen, berättelsen och reprisen** (`berattelse.go`,
  `replay.go`, `web/repris.js`).
- **Frånvarande vandrare** (`takeover.go`) i stället för en paus.

## Stegen

Varje steg är en commit och går att prova för sig.

1. **Tornet känner storskärmen.** `{t: "skarm"}`, det gemensamma
   tillståndet (en ny fil, till exempel `skarm.go`), att den inte räknas
   som vandrare eller röst, högst en per torn, och testet som visar att
   inget privat följer med.
2. **Storskärmen i lobbyn.** Knappen Visa på en stor skärm i salen, en ny
   vy `skarmscreen` på spelarsidan med tornet, lyktorna, tornets namn och
   QR-koden (`web/qr.js`). Texterna på båda språken.
3. **Storskärmen under vandringen.** Solen, rundan, prickarna med namn,
   de stora korten och det gemensamma ljudet. Tornets bild som följer
   solen och avslöjandet.
4. **Storskärmen i slutet.** Placeringen, berättelsen och reprisen som
   spelas av sig själv, och tillbaka till lobbyn när En vandring till
   börjar.
5. **Telefonen när en storskärm finns.** Tyst som förval, och de små
   ändringarna som provspelet visar behövs.
6. **Provet.** Webbläsarprovet med en storskärm och två telefoner, och ett
   provspel med människor och riktiga iPhones.

## Att bestämma

| # | Fråga | Förslag | Andra val |
|---|---|---|---|
| 1 | Vad är telefonen? | Hela spelskärmen med egen karta, som i dag | En dum handkontroll som i Midsommarnattens tjuv, och allas kartor på storskärmen (då försvinner synligheten) |
| 2 | Får storskärmen visa något av tornets rum under vandringen? | Nej, bara det gemensamma; rummen syns först i reprisen | Tornets form utan vandrare; de rum som alla har sett |
| 3 | Står storskärmens torn i salen så att främlingar kan Kliv in? | Ja, som alla torn (det finns inga privata sedan 2026-12-12) | Platserna hålls åt QR-koden en stund; tornet syns men går inte att kliva in i |
| 4 | AI-spelare i ett torn med storskärm? | Som i alla torn, upp till fyra vandrare | Inga AI-spelare när en storskärm finns |
| 5 | Kan den som har datorn också spela på den? | Nej, datorn är bara storskärm; hen spelar på sin telefon | Ett läge där datorn är både storskärm och vandrare (då ser alla hens karta) |
| 6 | Ljudet | Storskärmen har det gemensamma, telefonerna är tysta som förval | Ljud på båda; bara på telefonerna |
| 7 | Hur ansluter den som inte kan skanna? | Tornets namn i salen, som finns | En kort kod (fyra siffror) som tornväktaren slår upp |
| 8 | Vad heter det? | **storskärmen**, knappen Visa på en stor skärm | tavlan, bordet, tv-läget |
| 9 | Ska telefonen visa mindre när en storskärm finns? | Inte först; ändra efter provspelet | Dölja solmätaren och de stora korten på telefonen från början |
| 10 | Spela utan internet, på samma wifi? | Nej, bara i molnet som allt annat; `go run .` är för utveckling | Ett lokalt läge där datorn är tornet och telefonerna ansluter över wifi |
