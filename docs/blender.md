# Blender

Förslag 2026-12-13. Figurerna är byggda sedan 2026-12-16, men på ett annat
sätt än det här förslaget; [figurer-ur-blender.md](figurer-ur-blender.md)
säger hur. Resten är inte byggt och inte bestämt.

## Läget 2027-01-01

| Del | Läge |
|---|---|
| Vandrarna, sex klasser | Byggda 2026-12-16 ([figurer-ur-blender.md](figurer-ur-blender.md)) |
| Varelserna, åtta figurer | Byggda 2026-12-16. Alla figurerna har sedan 2027-01-01 ett svagt ljus framifrån (`framljus` i `modeller.ts`) |
| Tjuvormen | Byggd 2027-01-01 med ett skript, `modeller/rummen/bygg.py`, med skelett och sju rörelser |
| Tornet i introt och bakom salen | Byggt 2026-12-14 som renderade bilder ([introt-i-blender.md](introt-i-blender.md)) |
| Trailerns utsida | Byggd 2026-12-15 ([trailer.md](trailer.md)) |
| Ormen | Byggd 2027-01-01 med ett skript, `modeller/ormen/bygg.py`. Rörelserna är kvar i `orm()` i `modeller.ts` |
| Guldhögen | Byggd 2027-01-01, `modeller/rummen/bygg.py` |
| Inredningen | Brunnen, altaret, ässjan och trappan byggda 2027-01-01, `modeller/rummen/bygg.py`. Resten ritas i kod |
| Fällorna och föremålen på figuren | Ritas i kod; föremålen sitter i figurernas fästpunkter |
| Murar, golv, dörrar, portar | Ritas i kod, som förslaget säger |
| Spelkortens bilder | SVG, omritade 2027-01-01 (`modeller/kort/`); provet med renderade motiv är inte gjort |

Skulpturen `modeller/figurer/ormtornet-skulptur.blend` (146 MB) och
figurernas `.blend`-filer ligger utanför git. I repot finns skripten i
`modeller/figurer/skript/` och de färdiga `.glb`-filerna.

Resten av dokumentet är förslaget som det skrevs 2026-12-13. Det som står
där om hur spelet ritas, om måtten och om arbetsflödet gäller inte längre
för figurerna.

Utredningen gäller hur Blender kan användas för att modellera spelets
delar: vilka delar som skulle vinna på det, hur filerna skulle ta sig från
Blender till kartan, vad Claude kan göra genom Blender-verktygen och vad
som kräver en människa i Blender.

## Så ritades spelet 2026-12-13

Allt som syns ritas i kod. Det finns ingen 3D-fil och ingen bildfil för
kartan eller spelkorten i repot.

| Del | Var i koden | Hur |
|---|---|---|
| Golv, murar, dörrar, portar | `karta.ts`, `krita.ts` | Lådor och ytor i Three.js, med stenplattor, murverk och trä ritade på canvas (`stengolv`, `murverk`, `tra`) och portvalven i `portGeometri` |
| Avslöjandet (kött, revben, munnar) | `karta.ts` (`LOOK`, `dunklaShader`) | Shaders som färgar murarna och golvet, och tänder som tuggar |
| Facklorna och ljuset | `karta.ts` | Två facklor per rum, ett punktljus i rummet man följer |
| Inredningen, 19 sorter | `inredning.ts` | Lådor och cylindrar efter rumstypen (`modell.inredning` i `data/texter.json`), sammanslagna per material |
| Vandrarna, sex klasser | `modeller.ts` (`vandrare`, `FORM`) | En kropp av cylindrar och klot, med det klassen bär, i vandrarens färg |
| Föremålen på figuren | `modeller.ts` (`fastPa`) | Små former vid bältet, på bröstet, på ryggen eller på huvudet |
| Varelserna, fem | `modeller.ts` (`krypare`, `yngel`, `fjallvakt`, `gallgast`, `benvaktare`) | Egna former, med rörelser och ett eget sätt att dö (`dor`) |
| Ormen och guldhögen | `modeller.ts` (`orm`), `karta.ts` (`guldhog`) | Ringar längs en bana, med andning och uppvaknande |
| Fällorna som har slagit till | `modeller.ts` (`falla`) | Galler, hål och stenar |
| Socklarna | `modeller.ts` (`miniatyr`) | En rund sockel av tenn med en kant i färgen |
| Spelkortens bilder, 99 motiv | `modeller/kort/` | Små SVG:er i jordfärger på pergament, utan text |
| Tornet i lobbyn | `lobbyScene` i `web/app.js` | En SVG-siluett med lyktor |

Några saker i hur koden är byggd avgör hur Blender kan passa in:

- Alla figurer får materialet från `lam`: `MeshLambertMaterial` med
  platt skuggning och den målade ytan (`malad`), och ett mörkt skal som
  kontur (`konturera`). Det är det som gör att allt ser ut som målade
  spelfigurer. En modell från Blender måste få samma material, annars
  sticker den ut.
- Rörelserna är skrivna i kod, inte animerade: `steg` svänger armar och
  ben kring höften och axeln, `rorelse` i `karta.ts` gör utfallet, knäet
  och huvudet bakåt, och `dor` låter varelserna falla var på sitt sätt.
  Varje figur håller sina delar (kroppen, benen, armarna) och vrider dem
  varje bildruta.
- Färgen och storleken kommer från `data/` (`modell.farg` och
  `modell.storlek` i `klasser.json` och `monster.json`), och vandrarens
  färg från spelarens plats.
- En varelse utan modell visas med sitt tecken, och en klass utan form
  får en vanlig figur. Det finns alltså redan ett läge för det som
  saknas.
- Hela kartan är `web/iso/iso.js` (628 kB, med Three.js), som Go bäddar
  in med resten av `web/` (`//go:embed web` i `main.go`) och som Pages
  lägger ut. En fil i `web/iso/` följer med på båda ställena utan att
  något ändras i bygget.
- På telefoner och svaga enheter slår kartan av skuggorna och konturen
  när det går trögt (`sankKvalitet`).

## Det som skulle vinna på Blender

Kodens former är lätta och tydliga, men de har en gräns: allt är byggt av
cylindrar, lådor och klot, och varje ny form är tiotals rader med mått.
Där en form behöver böjas, ha en siluett eller många delar är det lättare
att modellera den.

| Del | Vinst | Bedömning |
|---|---|---|
| **Varelserna** | Störst. Blekkryparens ben, ormynglets kropp, gallgastens trasor och benväktarens revben är just det som är svårt med cylindrar. De står mitt i rummet och syns mest | Först |
| **Ormen** | Stor. Ringarna, huvudet, käken och tungan skulle få en riktig form. Men andningen, halsen som reser sig och ringarna som följer högen är kod som måste vara kvar; huvudet och fjällen kan modelleras, banan inte | Efter varelserna, bara huvudet först |
| **Vandrarna per klass** | Medel. Klasserna skulle gå att skilja åt bättre (hjälmen, huvan, hatten, korgen). Men figurerna är små på kartan, och kroppen måste ha samma delar som i dag för att `steg` och `rorelse` ska fungera | Efter varelserna, med samma delar |
| **Föremålen på figuren** | Liten på kartan, där de är några punkter stora. Större om föremålen också ska bli bilder (nedan) | Senare |
| **Inredningen** | Medel. Brunnen, ässjan, altaret och spiraltrappan skulle vinna mest. Men inredningen slås ihop per material för att kartan ska gå fort på telefonen, och en modell måste kunna slås ihop på samma sätt | Ett par sorter för att prova |
| **Fällorna** | Liten. De syns bara efter att de har slagit till | Senare |
| **Murar, golv, dörrar, portar** | Liten. De är enkla former med texturer, och shadern för avslöjandet arbetar på dem. Portvalven kunde modelleras, men munnarna på nivå 4 är kod | Inte |
| **Tornet i lobbyn** | Liten som 3D: lobbyn är en SVG som laddas direkt, utan WebGL. En renderad bild av tornet i skymningen är däremot möjlig (nedan) | Som bild, kanske |
| **Spelkortens bilder** | Oviss. Se nästa avsnitt | Prova med några motiv först |

### Spelkortens bilder som renderade bilder

Blender kan rendera modellerna till bilder: ormen på guldhögen, en
varelse i fackelsken, en dryck. Det skulle ge korten samma figurer som
kartan. Men det finns skäl att vänta:

- De 99 motiven i `modeller/kort/` är små SVG:er i en egen stil, platta
  former i jordfärger på pergament. Renderade bilder skulle se ut som
  något annat, och alla måste göras om för att korten ska se ut som en
  lek.
- SVG:erna är några hundra byte var och skalar till alla storlekar. En
  renderad bild på 256 punkter i WebP är 10–30 kB, alltså 1–3 MB för alla
  motiv, och `svag`, `fallen` och `forbannad` måste då göras med filter i
  CSS i stället för i bilden.
- Många motiv (ljudet genom väggarna, porten som stängs, solen) har ingen
  modell att rendera.

Förslaget är därför att bara prova med två eller tre motiv som har en
modell (ormen, en varelse), rendera dem med en kamera rakt framifrån och
platt ljus, och se om de passar bredvid de andra innan något mer görs.
Blenders Freestyle eller en Toon-shader kan ge en tecknad linje som
liknar korten.

## Arbetsflödet

### Från Blender till kartan

1. **Källfilerna** ligger i en ny mapp `modeller/` i repots rot, en
   `.blend` per figur (`modeller/varelser/blekkrypare.blend` och så
   vidare). En liten low-poly-figur är 100–500 kB som `.blend`. De hör
   inte till `data/`, eftersom de inte kan ändras utan Blender.
2. **Exporten** görs av ett skript, `verktyg/exportera-modeller.py`, som
   Blender kör i bakgrunden utan fönster:

   ```bash
   /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --python verktyg/exportera-modeller.py
   ```

   Skriptet öppnar varje `.blend`, tillämpar modifierarna och skriver en
   `.glb` (glTF 2.0) till `web/iso/modeller/`. Det fungerar: ett prov med
   en cylinder och ett klot gav en `.glb` på 9 kB på 0,01 sekunder med
   Blender 5.3.1 på den här datorn.
3. **Filerna checkas in**, som `web/iso/iso.js`. Då bygger `go build`
   spelet utan Blender, Go bäddar in dem och Pages lägger ut dem, utan
   något nytt steg i `.github/workflows/sida.yml`. Bara den som ändrar en
   modell behöver Blender.
4. **Kartan laddar dem** med `GLTFLoader` från Three.js, som Vite bygger
   in i `iso.js` (några tiotal kB mer). Filerna hämtas från
   `iso/modeller/<id>.glb` bredvid skriptet. Medan en fil laddas, eller
   om den saknas, visas formen från koden, så att kartan aldrig väntar.
   Det är samma läge som för en varelse utan modell i dag.
5. **Materialen byts** när filen har laddats: varje material i Blender
   får ett namn (`kropp`, `vandrarfarg`, `klassfarg`, `tra`, `metall`,
   `ben`, `lysande`), och kartan ersätter det med `lam` i rätt färg. Så
   får modellen den målade ytan och konturen, och färgen och storleken
   kommer fortfarande från `data/`. Blender behöver bara säga vilken del
   som är vad, inte hur den ser ut i ljuset.
6. **Rörelserna** stannar i koden. Modellen har samma namngivna delar som
   koden letar upp i dag (`kropp`, `huvud`, `ben_v`, `ben_h`, `arm_v`,
   `arm_h`, och varelsernas egna), med ursprunget där delen ska vridas
   (höften, axeln). Kartan letar upp delarna efter namn i den laddade
   modellen och ger dem till samma `steg`, `rorelse` och `dor` som i dag.
   Animationer från Blender (glTF har stöd för dem) behövs inte i början,
   och de skulle kräva en `AnimationMixer` per figur.
7. **Kontrollen**: ett Go-test kan säga till om en `.glb` i
   `web/iso/modeller/` inte hör till någon klass, varelse eller fälla i
   `data/`, och skriptet kan säga till om en del som koden behöver saknas
   i modellen.

### Mått och storlek

- Blender räknar i meter och glTF har +Y uppåt; exporten vänder axlarna
  själv. Kartans figurer tittar mot +z och står på golvet (y = 0), och en
  vandrare är ungefär 1,5 enheter hög. En figur i Blender ska alltså vara
  1,5 m hög, stå på marken med ursprunget mellan fötterna, och titta mot
  −Y i Blender (som blir +Z i glTF).
- Platt skuggning och få hörn passar stilen: en varelse på 500–2 000
  trianglar, en vandrare på 300–800. Det ger filer på 10–60 kB.
- Inga texturer i början: färgerna kommer från materialen, och stenen och
  träet från `krita.ts`. Texturer ökar storleken mest.
- Draco-komprimering (som Blender kan) ska inte användas: den kräver en
  avkodare i WebAssembly på några hundra kB, och filerna är redan små.
- Alla modeller tillsammans bör hålla sig under 500 kB, mindre än
  `iso.js` själv. De laddas en gång och ligger sedan i webbläsarens
  cache.
- På telefonen kostar fler trianglar lite; det som kostar är antalet
  delar som ritas var för sig. Delarna med samma material i en modell
  ska därför slås ihop i Blender, utom de delar som rör sig.

## Vad Claude kan göra genom Blender-verktygen

Sessionen har verktygen `mcp__Blender__*`. Så här ser de ut 2026-12-13:

- **Mot ett öppet Blender** (`execute_blender_code`,
  `get_objects_summary`, skärmbilderna, `render_viewport_to_path` med
  flera) krävs att Blender är igång med tillägget för MCP och att servern
  i det är startad på port 9876. Det var den inte när utredningen gjordes
  (Blender var inte igång), så inget öppet Blender rördes.
- **I bakgrunden** (verktygen som slutar på `_for_cli`) öppnar verktyget
  en `.blend` i ett Blender utan fönster. De letar efter programmet
  `blender` och hittar det inte; inställningen `BLENDER_PATH` måste peka
  på `/Applications/Blender.app/Contents/MacOS/Blender` i MCP-serverns
  inställningar. Blender själv går att köra från skalet, som provet ovan.
- **Manualerna**: `search_api_docs` och `search_manual_docs` söker i
  Blenders referens. Avsnittet om glTF-exporten (`scene_gltf2`) säger det
  som behövs: animationer, egna egenskaper som `extras` och Draco.

Med verktygen igång kan Claude:

- bygga low-poly-figurer av primitiver med `bpy`, ungefär som koden gör i
  dag, men med modifierare (spegling, avfasning, böjning) som gör
  formerna mjukare,
- namnge delarna och materialen så att kartan hittar dem, och flytta
  ursprungen till lederna,
- ta skärmbilder och rendera små bilder från kartans vinkel för att se
  hur figuren ser ut snett ovanifrån, och visa dem för användaren,
- köra exporten och kontrollera storleken, trianglarna och delarna,
- skriva exportskriptet och laddningen i `klient/src/`.

En människa i Blender behövs för:

- **det konstnärliga omdömet**: om en varelse ser obehaglig ut, om
  siluetten läses på kartan, om stilen håller ihop. Claude kan bygga och
  visa, men inte se figuren som en spelare,
- **organiska former**: att skulptera, att dra i hörnen för hand och att
  göra trasor, fjäll och ben som inte är geometriska är mycket lättare
  med musen än med kod,
- **riggning och viktmålning**, om rörelserna någon gång ska göras i
  Blender i stället för i koden,
- **texturer och UV**, om de behövs.

Ett rimligt sätt att arbeta är att Claude bygger ett första utkast med
rätt mått, namn och delar, och att användaren sedan formar det i
Blender. Exporten och kontrollen är desamma hur figuren än kom till.

## Förslag i steg

Steg 1, 2 och 4 är byggda 2026-12-16, enligt
[figurer-ur-blender.md](figurer-ur-blender.md). Steg 3, 5 och 6 är inte
byggda.

1. **Laddningen och en varelse.** `GLTFLoader` i `klient/`, laddningen
   med formen från koden som reserv, materialen som byts efter namn,
   exportskriptet och mappen `modeller/`. En varelse, Blekkryparen, görs
   i Blender med samma delar som i koden, så att den går och dör som
   förut. Ingenting annat ändras. Användaren provar och jämför.
2. **De andra varelserna.** Ormynglet, Fjällvakten, Gallgasten och
   Benväktaren, med `dor` som letar upp delarna i modellen.
3. **Ormens huvud.** Huvudet, käken och tungan modelleras; ringarna och
   banan stannar i koden.
4. **Vandrarna.** En kropp per klass med samma leder, och det klassen bär
   som egna delar.
5. **Inredningen.** Brunnen, ässjan, altaret och spiraltrappan, som slås
   ihop per material som i dag.
6. **Kortbilderna, ett prov.** Två eller tre motiv renderade, bredvid
   SVG:erna, för att se om de passar.

Efter varje steg görs en commit, och användaren provar innan nästa steg.

## Att bestämma

För figurerna blev det så här: bakade bilder i stället för bara färger,
rörelserna som klipp ur Blender i stället för i koden, `.blend`-filerna
utanför git, och formerna i kod borttagna. Frågorna gäller bara det som
återstår.

| Fråga | Förslag 2026-12-13 |
|---|---|
| Ska figurerna modelleras i Blender alls? | Ja, med varelserna först |
| Var ligger källfilerna? | `.blend` i `modeller/` i repots rot, incheckade |
| Git LFS för `.blend`-filerna? | Nej, så länge de är under 1 MB var |
| Var ligger de exporterade filerna? | `web/iso/modeller/<id>.glb`, incheckade |
| Formerna i koden när en modell finns? | Står kvar som reserv tills alla modeller finns, och tas sedan bort |
| Rörelserna? | Kvar i koden; modellerna har namngivna delar |
| Materialen? | Bytta mot `lam` efter namn, så att stilen och färgerna från `data/` är kvar |
| Komprimering? | Ingen, och inga texturer i början |
| Vem modellerar? | Claude gör utkasten genom verktygen, användaren formar dem |
| `BLENDER_PATH` för bakgrundsverktygen? | Sätts i MCP-serverns inställningar, av användaren |
| Spelkortens bilder? | SVG:erna står kvar; bara ett prov med några motiv |
| Tornet i lobbyn? | SVG:n står kvar (ändrat 2026-12-14: introts och salens torn är renderade i Blender, docs/introt-i-blender.md) |
