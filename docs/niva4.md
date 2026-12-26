# Nivå 4: öppna torn, annalerna och delade repriser

Status: **förslag 2026-12-12, besluten tagna samma dag** (se
[Beslut](#beslut)): alla förslag gäller. Stegen i den ordning de byggs står
sist, och varje byggt steg får en anteckning där. **Alla sju stegen är
byggda och utlagda 2026-12-12**; kvar är provspelet med människor (steg 6,
listan i [provspel/provspel-2026-12-12.md](provspel/provspel-2026-12-12.md)).

Samma dag ersatte salen ([salen.md](salen.md)) några av förslagen nedan:
introt leder till salen, där alla torn står och Kliv in finns (och en
tid Dagens torn, borttaget 2026-12-14), och tornet i fliken och privata torn är borta. Det som står om
listan i introt, Privat och Öppet och tornet i fliken är därför historia;
anteckningarna under stegen säger hur det blev.

Nivå 3 (tornet i molnet, [server.md](server.md)) är byggd och utlagd, och
allt här bygger på den: samma tornväktare, samma torn i molnläge, samma
sidor på GitHub Pages.

Målet: **den som inte har fått någon länk ska kunna vandra med andra inom
en halv minut**, och en vandring ska kunna leva vidare efteråt, i en lista
och som en repris man kan skicka till någon.

## Det som finns och det som saknas

| Finns redan | Saknas |
|---|---|
| Tornväktaren har en lista över alla torn, med gränser per IP-adress | En flagga för öppna torn och en lista över dem |
| Tornet ger varje vandrare ett slumpat namn (`names.go`) | Inget; det behövs inga egna namn och inget att moderera |
| Den som kommer under en vandring får en egen port (`fitTower`) | Ett torn utan spelledare som startar själv |
| AI-spelare, och AI som tar över den som går | |
| Reprisen och placeringen i slutet (`replay.go`, `results` i `game.go`) | Ett sätt att få dem från tornet till tornväktaren och spara dem |
| Fröet: samma frö och samma drag ger samma vandring (`seed.go`) | Ett frö för dagen (se [Dagens torn](#dagens-torn-senare)) |
| `StateDirectory=ormtornet` i tjänsten | Filerna där och gränserna för dem |

## Översikt

```
Introt ──GET /ormtornet/oppna────────▶ tornväktaren: öppna torn i lobbyn
  │
  ├─ Kliv in ─POST /ormtornet/kliv-in──▶ väljer ett öppet torn med plats, eller öppnar ett
  │                                      ◀── { kod, nyckel } → #torn=…&nyckel=…&moln=1
  ├─ Öppna torn → klick → samma länk
  └─ Annalerna ─GET /ormtornet/annaler─▶ de bästa vandringarna, med länk till reprisen

Slutet ── Dela reprisen ──▶ …/ormtornet/repris.html#id=<id>
                            └─GET /ormtornet/repris/<id>─▶ reprisen från tornväktarens mapp
```

## Öppna torn

- **Värdsidan i molnet** får valet **Privat** (bara länken, som idag) eller
  **Öppet** (syns i listan) under Bjud in. Torn i fliken kan inte vara
  öppna: spelledarens flik håller tornet, och det stänger när fliken
  stängs.
- **Listan** i introt visar öppna torn **i lobbyn med lediga platser**:
  hur många som väntar (till exempel 3/8), svårigheten och språket. Ett
  klick öppnar länken och man kommer in som vanligt.
- **Tornet berättar sitt läge** för tornväktaren (se
  [Från tornet till tornväktaren](#från-tornet-till-tornväktaren)): fasen,
  antalet människor och AI-spelare, svårigheten och språket.
- **Ett torn slutar listas** när vandringen börjar, när det är fullt eller
  när det stängs. Det listas igen i lobbyn efter slutet om det finns plats.
- **Spelledaren** för ett öppet torn kan göra allt som idag, också stänga
  det och ändra inställningarna.
- **Pågående vandringar listas inte.** Ormtornet har inga åskådare, och
  den som kommer mitt i en vandring hamnar efter de andra.

## Kliv in: tornet utan spelledare

En knapp i introt, **Kliv in**, för den som bara vill vandra:

- Tornväktaren väljer ett **kliv in-torn** i lobbyn med plats, det som har
  väntat längst, eller öppnar ett nytt.
- Ett kliv in-torn har **ingen spelledare** och **fasta inställningar**:
  Normal, språket från sidan, frånvarande vandrare efter 2 rundor.
- **Det startar självt** när alla människor är redo, eller 30 sekunder
  efter att den första kom (`-min` och en ny väntetid i molnläget).
  **AI-spelare fyller upp** till fyra vandrare.
- Efter slutet går det tillbaka till lobbyn och listas igen. Ingen som
  vandrar kvar betyder att tornet stänger efter `-autostopp` som idag.
- Ett kliv in-torn räknas mot gränsen på 20 torn, men tornväktaren håller
  alltid **några platser för spelledare** (förslag: högst 8 kliv in-torn).

## Annalerna

En lista över de bästa vandringarna, i tornets egen ton: **Tornets
annaler**.

- **Vad som sparas** när en vandring i molnet är slut: tiden, fröet,
  svårigheten, språket, antalet vandrare och rundor, och för varje
  vandrare namnet tornet gav, klassen, guldet, hur det gick (ute, död,
  förlorad), titeln (den girigaste …) och placeringen, och om AI:n spelade
  en del. Inga IP-adresser, inga nycklar och ingen fri text.
- **Listorna:** mest guld **den här veckan** och **någonsin**, en lista
  var (alla torn är Normal sedan 2026-12-13). Bara människor som kom ut och spelade hela vandringen själva
  räknas; AI-spelare och den som AI:n tog över står inte med.
- **Var:** en ny flik i Vandrarens bok, och en rad på slutskärmen ("Din
  vandring kom på plats 4 den här veckan").
- **Du:** sidan sparar id:t för sina egna vandringar i webbläsaren, så att
  ens egna rader märks **du** i annalerna. Ingen annan ser det.
- **Äldre regler** (2026-12-13): reglerna har en **regelversion**,
  `version` under `regler` i `data/fallor.json`, som räknas upp för hand
  när reglerna ändras väsentligt (inte vid varje commit), med dagen den
  nya versionen började i `versioner`. Varje utfall bär sin version
  (`regler` i `utfall.jsonl`); ett äldre utfall utan version får den som
  gällde dagen det spelades. Ett rekord från en äldre version märks
  **äldre regler** i raden, med en förklaring under listan, och döljs
  `aldre_regler_dagar` dagar (30) efter att nästa version kom. Utfallet
  står kvar i `utfall.jsonl`; bara annalerna glömmer det, och dess repris
  hålls inte längre kvar utöver de vanliga 30 dagarna
  (`regelversion.go`, `vaktare_annaler.go`).
- **Bara molnet räknas.** Ett torn i fliken körs i spelledarens
  webbläsare och kan ändras av den som vill; dess resultat skickas inte.
- Annalerna säger ingenting om ormens namn. Att någon blev invigd kan stå,
  som i berättelsen.

## Delade repriser

- Slutskärmen får knappen **Dela reprisen** bredvid Se vandringen igen. Den
  kopierar en länk: `https://thohig.github.io/ormtornet/repris.html#id=<id>`.
- **`repris.html`** är en ny liten sida på Pages som hämtar
  `/ormtornet/repris/<id>` och visar den med `web/repris.js`, som på
  slutskärmen, med placeringen under.
- **Id:t** är 12 slumpade tecken, så att reprisen inte går att gissa.
  Reprisen är öppen för den som har länken, som spelarnas länk idag.
- **Varje vandring i molnet sparas**, inte bara de som delas. Annalerna
  länkar till sina repriser.
- **Hur länge:** 30 dagar, och längre för vandringar som står i annalerna
  någonsin. Högst 200 MB; de äldsta tas bort först.
- Bara reprisen och placeringen delas, inte krönikan, berättelsen eller
  guldböckerna. De kan komma senare.

## Dagens torn (senare)

*Byggt 2026-12-12, se steg 7 nedan. Parkerat samma dag och borttaget
2026-12-14: `dagens.go`, knappen, saltet, listan i annalerna och flaggan
`-dagens` finns inte längre. Det står kvar här som historik.*

Fröet gör en sak möjlig som Kille inte har: **samma torn för alla under en
dag**.

- Ett frö per dag, från datumet. Den som väljer **Dagens torn** i introt
  får ett kliv in-torn med dagens frö, fyra vandrare och Normal.
- Samma frö ger bara samma torn med lika många vandrare och samma
  svårighet, så antalet är fast: människorna som kommer, och AI-spelare upp
  till fyra.
- En egen lista i annalerna: **Dagens torn**, mest guld i dag.

Förslaget är att bygga det som ett eget steg sist, när annalerna finns.

## Från tornet till tornväktaren

Idag säger tornet bara `redo` på stdout. Det räcker inte: tornväktarens ände
av stdout stängs vid ett versionsbyte (historik/server-forslaget.md, steg 3), så det som
tornet skriver efter bytet går förlorat.

- **Tornväktaren frågar tornet** i stället, genom uttaget:
  `GET /moln/lage` (fasen, antalet och inställningarna) och
  `GET /moln/utfall` (vandringar som har tagit slut sedan förra frågan,
  med placeringen och reprisen). Tornet håller dem tills de har hämtats.
- Det tål ett versionsbyte: den nya tornväktaren tar över tornen och
  frågar dem som förut.
- **Vägarna under `/moln/`** skickas aldrig vidare utifrån; tornväktaren
  svarar 404 på dem.
- Tornväktaren frågar var femte sekund, och direkt efter att någon har
  gått in eller ut ur ett torn. Det kostar nästan ingenting med 20 torn.

## Filerna på servern

I `StateDirectory` (`/var/lib/ormtornet`):

- `utfall.jsonl`: en rad per vandring, utan reprisen.
- `repriser/<id>.json.gz`: reprisen och placeringen.
- Annalerna räknas fram ur `utfall.jsonl` när tornväktaren startar och
  hålls sedan i minnet.

Tornväktaren skriver bara dit; tornen har inte tillgång till mappen.
`DynamicUser` behåller mappen mellan omstarter. Den tas med i
utläggningsskriptets kontroll av att allt fungerar, men utläggningen rör
den aldrig.

## Gränser och missbruk

- **Kliv in:** högst 8 kliv in-torn, och högst 10 kliv in per IP-adress
  och minut.
- **Listan och annalerna:** sparas i en sekund innan de räknas om;
  `Cache-Control: max-age=2`.
- **Repriserna:** högst 200 MB och 30 dagar, som ovan. En repris är högst
  några tiotal kB.
- **Inget att moderera:** inga egna namn och ingen fri text. Annalerna och
  listan har bara det tornet själv har skrivit.
- **Fusk:** bara torn i molnet räknas, och de körs på servern. Flaggorna
  för att prova (`-sol`, `-turtid`, `-min`) går inte att sätta utifrån.

## Gränssnittet

- **Introt med valet** får under knapparna en rad med **Kliv in** och,
  när det finns några, **Öppna torn (3)**, som visar listan.
- **Annalerna** står i Vandrarens bok som en ny flik, och syns även när
  molnet inte svarar: då står det att de inte går att nå just nu.
- **Slutskärmen:** Dela reprisen, och raden om annalerna.
- **Värdsidan i molnet:** Privat eller Öppet under Bjud in.

Alla nya texter på svenska och engelska, som alltid.

## Beslut

Tagna 2026-12-12: förslagen i tabellen gäller som de står.

| # | Fråga | Beslut |
|---|---|---|
| 1 | Ska det finnas torn utan spelledare (Kliv in), eller bara öppna torn med en spelledare? | Båda. Kliv in är det som gör att man kan spela utan att känna någon. |
| 2 | Hur länge väntar ett kliv in-torn innan det startar? | 30 sekunder efter den första, eller när alla är redo. |
| 3 | Hur många vandrare har ett kliv in-torn? | Människorna som kommer och AI-spelare upp till fyra, högst åtta. |
| 4 | Hur många av de 20 platserna får kliv in-torn ta? | Högst 8, så att det alltid finns plats för spelledare. |
| 5 | Namnen i annalerna: tornets slumpade namn, eller ett eget namn man skriver? | Tornets namn. Inget att moderera, och "du" märks i ens egen webbläsare. |
| 6 | Vilka räknas i annalerna? | Människor som kom ut och spelade hela vandringen själva. |
| 7 | Ska alla vandringar i molnet sparas som repris, eller bara de som delas? | Alla, i 30 dagar. Annalerna behöver dem. |
| 8 | Ska krönikan och berättelsen följa med reprisen? | Inte nu; bara reprisen och placeringen. |
| 9 | Dagens torn nu eller senare? | Senare, som eget steg sist. |
| 10 | Var står annalerna? | I Vandrarens bok och en rad på slutskärmen. |

## Steg i den ordning de byggs

Varje steg slutar med en commit, och sedan stannar jag så att du kan prova.
Steg som ändrar servern läggs ut som vanligt med arbetsflödet; filerna i
`StateDirectory` skapas av tornväktaren själv.

1. **Tornet berättar.** `/moln/lage` och `/moln/utfall` i tornet, och att
   tornväktaren frågar och spärrar `/moln/` utifrån. Tester, också över ett
   versionsbyte.
   *Byggt 2026-12-12.* `utfall.go` (tornet), `vaktare_utfall.go`
   (tornväktaren), `addCloudRoutes` i `moln.go`. Avvikelser och fynd:
   - Utfallet har tiden, fröet, svårigheten, språket, rundorna och för
     varje vandrare namnet, platsen (slot), klassen, guldet, hur det gick,
     titeln, placeringen, om det var en människa, om AI:n spelade en del
     och om hen blev invigd, och reprisen. Den som blev kvar i tornet har
     placeringen 0, som på slutskärmen.
   - Tornet skriver bara ner utfallet i molnläget och håller högst 20
     vandringar som inte är hämtade. `GET /moln/utfall` ger dem och glömmer
     dem.
   - Tornet svarar på `/moln/` bara med huvudet `X-Ormtornet-Vaktare: 1`,
     och tornväktaren svarar 404 på `/moln/` utifrån (också efter
     `path.Clean`, som `/x/../moln/utfall`) och tar bort huvudet från det
     som skickas vidare. Det räknas inte som en gissning, eftersom
     nyckeln redan stämmer.
   - Tornväktaren frågar var femte sekund och strax efter att någon har
     anslutit eller gått. I steg 1 håller den de 50 senaste vandringarna i
     minnet och skriver en rad i loggen; att spara dem är steg 4
     (`onResult`). Hälsan visar `vandringar`, antalet sedan start.
   - Testat: utfallet i spelet, gränsen på 20, läget, och en riktig
     vandring i ett torn under tornväktaren (`TestVaktareOutcome`), där
     tornet håller utfallet tills tornväktaren frågar. Det är det som gör
     att utfallet tål ett versionsbyte; att den nya tornväktaren når de
     övertagna tornen genom uttaget provades i steg 3 i historik/server-forslaget.md. Ett
     byte mitt i en vandring som sedan tar slut är inte provat för sig.
   - Molnprovet med 5 torn och 2 vandringar var: alla 10 vandringar kom
     fram till tornväktaren.

2. **Öppna torn.** Flaggan på värdsidan, `GET /ormtornet/oppna` och
   listan i introt. Provas med molnprovet och flera webbläsare.

   *Ersatt 2026-12-12 av salen (docs/salen.md, steg 2): alla torn står där,
   och Privat/Öppet och listan i introt är borta.*

   *Byggt 2026-12-12.* `vaktare_oppna.go`, `initOpen` i
   `web/spelledare.html`, `renderOpen` i `web/app.js`. Avvikelser och fynd:
   - Spelledaren väljer **Tornet är Privat/Öppet** under Bjud in, bara i
     molnet (`POST /ormtornet/oppet` med värdnyckeln). Tornväktaren håller
     valet, `mitt` säger det, och det följer med över ett versionsbyte
     (`oppet` i `vaktare.json`). Ett nytt torn är privat.
   - `GET /ormtornet/oppna` ger högst 50 torn i lobbyn med lediga platser,
     det som har väntat längst först, med koden och nyckeln (länken),
     människorna, AI-spelarna, de lediga platserna, svårigheten och språket.
     Svårighetens namn står på tornets språk, så ett engelskt torn visar
     Hard också för den som läser på svenska.
   - Introt med valet visar **Öppna torn (3)** när det finns några. Ett
     klick visar listan, med en rad per torn ("1 av 8 väntar · 2 AI",
     "Hard · engelska"), och ett klick på en rad öppnar länken. Listan
     frågas om var femte sekund och byggs bara om när något har ändrats,
     så att en rad inte försvinner under fingret.
   - Provat i webbläsaren mot en lokal tornväktare: listan i introt, att
     man kommer in i det engelska tornet och räknas i listan, valet på
     värdsidan på tornets språk, och att Privat tar bort tornet ur listan.
     Webbläsarprovet kördes inte (Playwright finns inte på datorn).
3. **Kliv in.** Tornet utan spelledare, starten efter väntetiden, AI som
   fyller upp, `POST /ormtornet/kliv-in` och knappen i introt. Gränserna
   för kliv in-torn.

   *Byggt 2026-12-12.* `klivin.go` (tornet), `vaktare_klivin.go`
   (tornväktaren), knappen `walkIn` i `web/app.js`. Avvikelser och fynd:
   - Tornväktaren startar kliv in-torn med flaggan `-kliv-in`, som inte
     går att sätta utifrån, och inställningarna Normal, sidans språk och
     frånvarande vandrare efter 2 rundor. Värdnyckeln är slumpad och känd
     av ingen, så tornet har ingen spelledare.
   - AI-spelare fyller upp till fyra vandrare och ger plats när människor
     kommer. Väntetiden, 30 sekunder, börjar när den första människan
     kommer in i lobbyn och stoppas om alla går. Översta raden visar
     "vandringen börjar om 23 s", och lobbyns rad säger att vandringen
     börjar senast efter 30 sekunder (`lobby_kliv_in`, `nytt_torn_kliv_in`).
   - När alla människor har gått från slutskärmen går tornet tillbaka
     till lobbyn och kan ta emot nya.
   - `POST /ormtornet/kliv-in` med `{"sprak": "sv"}` väljer det kliv
     in-torn på språket i lobbyn med plats som har väntat längst, men inte
     ett som startar inom 5 sekunder (`start_om` i läget). Annars startar
     ett nytt, högst 8 samtidigt, och högst 10 kliv in per adress och
     minut. Kliv in-tornen står inte i listan över öppna torn, och följer
     med över ett versionsbyte (`klivin` i `vaktare.json`).
   - Fynd i provet: två kliv in direkt efter varandra fick två torn, eftersom
     läget för det nya tornet inte var hämtat än. Tornväktaren frågar nu
     det nya tornet direkt. Två kliv in under de två sekunder ett torn
     startar kan fortfarande ge två torn.
   - Provat i webbläsaren mot en lokal tornväktare: Kliv in i introt,
     lobbyn med tre AI-spelare och nedräkningen, och att klassvalet
     började av sig självt efter 30 sekunder. Webbläsarprovet kördes inte.
4. **Repriserna sparas och delas.** `utfall.jsonl`, `repriser/`,
   `GET /ormtornet/repris/<id>`, `repris.html` och Dela reprisen, och
   städningen efter 30 dagar och 200 MB.
   *Byggt 2026-12-12.* `vaktare_repris.go`, `web/repris.html`,
   `web/repris-sida.js`, `repris_id` i tillståndet. Avvikelser och fynd:
   - Tornet ger id:t (12 tecken, a–z och 0–9) när vandringen tar slut, så
     att Dela reprisen fungerar direkt. Tornväktaren sparar reprisen när
     den frågar nästa gång, inom fem sekunder; ett id som inte ser rätt ut
     byts, och en repris skrivs aldrig över.
   - Utfallet har nu också tornets namn i salen (`torn`), som sidan
     visar överst med datumet och rundorna.
   - Mappen är `-tillstand`, eller `STATE_DIRECTORY` från systemd
     (`/var/lib/ormtornet`). Utan någon av dem används mappen för
     uttagen med `-tillstand` på slutet, bredvid den.
   - Reprisen skickas packad med gzip (`Cache-Control: public,
     max-age=86400, immutable`), och bara till sidan, som allt utom
     hälsan. Hälsan visar `repriser`, antalet sparade.
   - Repriser som står i annalerna ska få leva längre än 30 dagar; det
     kommer med annalerna i steg 5. `utfall.jsonl` städas inte; en rad
     är runt en kB.
   - Bygget lägger spelarsidans texter på engelska bredvid de svenska
     (`texter/spelarsidan.en.js`). Länken från ett engelskt torn har
     `&sprak=en`, och sidan laddar dem. Tornets namn och titlarna står på
     tornets språk.
   - Utläggningsskriptets kontroll tittar inte på mappen än.
   - Fynd i provet: en ny länk i samma flik ändrar bara delen efter #,
     så sidan visade den förra vandringen. Nu laddar den om sig.
   - Provat i webbläsaren mot en lokal tornväktare: en vandring på tre
     rundor, Dela reprisen, sidan med reprisen och placeringen på
     svenska och engelska, en okänd länk och sidan på telefonen.
     Webbläsarprovet kördes inte.
5. **Annalerna.** Listorna, fliken i Vandrarens bok, raden på slutskärmen
   och märket du.
   *Byggt 2026-12-12.* `vaktare_annaler.go`, `GET /ormtornet/annaler`,
   fliken Annalerna i `web/bok.js`, `annalLine` i `web/app.js`.
   Avvikelser och fynd:
   - Listorna har de tio bästa, mest guld först och den som kom först vid
     lika, den här veckan och någonsin, en lista var. Veckan börjar
     på måndagen klockan noll i Sverige.
   - Raderna har namnet, guldet, klassen, titeln, "hörd av tornet" för
     den som blev invigd, tornets namn, datumet och en länk till
     reprisen. Klassen och svårigheten står på det språk sidan frågar på
     (`?sprak=`); namnet, titeln och tornets namn på tornets språk.
   - Med `?id=` ger svaret också platserna för vandrarna i den vandringen
     (`mina`), också utanför de tio. Slutskärmen frågar några gånger de
     första sekunderna, eftersom tornväktaren har vandringen först när
     den har frågat tornet. Raden säger platsen någonsin när den är bland
     de tio, annars platsen den här veckan, och ett klick öppnar fliken.
     Den som inte räknas ser ingen rad.
   - Du: slutskärmen sparar vandringens id och ens namn i webbläsaren
     (`ormtornet-mina`, de 200 senaste), och boken märker de raderna.
   - Repriserna för de tio bästa någonsin tas inte bort efter 30 dagar
     och räknas inte mot de 200 MB.
   - Fliken finns bara när sidan kommer från Pages och har molnet. När
     tornväktaren inte svarar står det att annalerna inte går att nå.
   - Provat i webbläsaren mot en lokal tornväktare med inlagda vandringar:
     fliken på dator och telefon, veckan och någonsin, du, AI-spelaren
     som inte står med, raden på slutskärmen, och en riktig vandring där
     den som blev kvar inte fick någon rad. Webbläsarprovet kördes inte.
6. **Provspel.** Robotar i kliv in-torn och öppna torn samtidigt, och
   människor på olika nät, som steg 9 i historik/server-forslaget.md.
   *Robotdelen gjord 2026-12-12*
   ([provspel/provspel-2026-12-12.md](provspel/provspel-2026-12-12.md)): `--klivin` i
   `verktyg/molnprov.mjs`, och tornväktaren hämtar utfallet innan ett
   torn stängs. Kvar är provspelet med människor, i listan där.
7. **Dagens torn** (om du vill ha det): fröet för dagen, knappen och
   listan.
   *Byggt 2026-12-12:* `dagens.go` ger datumet i Sverige och fröet för
   dagen. Knappen Dagens torn står i salen bredvid Kliv in (inte i
   introt, som ovan, eftersom introt nu leder till salen) och skickar
   `"dagens": true` till `POST /ormtornet/kliv-in`. Tornväktaren startar
   då ett kliv in-torn med `-dagens <datum>`, som har dagens frö i varje
   vandring, tar emot högst fyra människor och skriver datumet i
   utfallet. Dagens torn och vanliga kliv in-torn blandas inte, och ett
   torn från i går tar inte emot någon i dag. Annalerna ger listan
   `dagens` med dagens torn i dag, och platsen i den (`mina`); boken har
   en tredje knapp, Dagens torn, och slutskärmen säger platsen. Reprisen
   för de tio bästa i dag sparas så länge de står där.
   *Borttaget 2026-12-14*, se Dagens torn ovan.
