# Trailern

Förslag 2026-12-15. Besluten under Beslut är tagna, och alla fyra stegen
är byggda samma dag. Filmen är bara en fil, i `trailer/`, som inte är
incheckad.

## Idén

En trailer på 60 sekunder som säger det spelet säger: ett torn i
skymningen, vandrare som kliver in, guld att bära ut, och var och en för
sig. Tornet lever, men det sägs aldrig rakt ut; först i sista bilden
öppnar sig ögat, och tittaren får dra slutsatsen själv.

## Beslut

| Fråga | Svar |
|---|---|
| Längd | 60 sekunder, ingen kort version |
| Ton | Stilla och olycksbådande, som introt |
| Slutet | Ögat öppnar sig |
| Var den visas | Bara som fil just nu |

## Två källor

1. **Blender för utsidan.** Tornet ur `verktyg/rendera-introt.py`, med
   samma sandsten, toon-skuggning, kontur, sol och blixt, men med en
   kamera som rör sig och bildsekvenser i stället för stillbilder
   (`verktyg/rendera-trailer.py`).
2. **Spelet för insidan.** Kartan i Three.js med ett valt frö och
   AI-vandrare, fångad med Playwright som webbläsarprovet, i ett
   trailerläge med mjuk kamera och utan panel och tecken.

## Bildmanus

| Tid | Bild | Källa |
|---|---|---|
| 0–8 s | Mörker och regn. En blixt visar tornet mot den röda solen; kameran glider långsamt mot porten. | Blender |
| 8–14 s | Lyktor tänds vid tornets fot, en för varje vandrare. Text: *1–8 vandrare. Ett torn.* | Blender |
| 14–24 s | Kartan snett ovanifrån: facklor, en vandrare går genom en dörr, ett spelkort vänds upp. | Spelet |
| 24–32 s | En strid: utfallet, varelsen faller, märket +12. Text: *Allt guld du bär ut är ditt.* | Spelet |
| 32–40 s | Två vandrare i samma rum, vinken om guldet, den ena drar sig undan. Text: *Ingen delar.* | Spelet |
| 40–50 s | Solmätaren sjunker, murarna mörknar (avslöjandet), en port sluter sig, andetag genom väggen. | Spelet |
| 50–56 s | Skattkammaren: guldhögen, sömnmätaren, en näve. Svart. | Spelet |
| 56–60 s | Utsidan i blixten; ögat öppnar sig. Titeln ORMTORNET. | Blender |

Ljudet är introts musik och åska med spelets egna ljud ovanpå. Texterna
finns på svenska och engelska, en film per språk, i 1920 × 1080 och 30
bilder i sekunden.

## Stegen

1. **Utsidan i Blender**: öppningen (0–14 s) och slutet (56–60 s) som
   bildsekvenser, med en provfilm i låg upplösning.
2. **Trailerläget i kartan**: mjuk kamera, ingen panel och inga tecken,
   styrt från ett skript.
3. **Insidan fångad**: en vandring med ett valt frö som ger en strid, ett
   möte och kammaren.
4. **Klippningen**: bilderna, musiken, ljuden och texterna ihop, på båda
   språken.

## Steg 1

`verktyg/rendera-trailer.py` lånar tornet, solen, marken, himlen,
ljuset och konturen ur `rendera-introt.py` och lägger till det som rör
sig:

- **Kameran** glider från långt ute mot porten under öppningen och står
  stilla, lite närmare, i slutet.
- **Regnet** är tunna streck i två block som faller i en slinga.
- **Blixtarna** tänder himlen och ett hårt, kallt ljus i några blink.
- **Lyktorna**, fyra, tänds en i taget vid tornets fot, som i salen.
- **Ögat** sitter där det sitter i introt, mörkt och slutet, och öppnar
  sig i slutet med en glöd i introts glintfärg.

```bash
/Applications/Blender.app/Contents/MacOS/Blender --background \
  --factory-startup --python verktyg/rendera-trailer.py -- <mapp> [prov|bilder]
```

Med `prov` blir det en film i 640 × 360 att titta på, och med `bilder`
några stillbilder; utan blir det bildsekvenser i 1920 × 1080 för
klippningen. Bilderna checkas inte in (`/trailer/` i `.gitignore`).

- **Slutet** börjar med tornet på håll i en blixt, och kameran glider
  upp mot ögat medan det öppnar sig. Solen har gått ned, och lyktorna är
  släckta.
- Provfilmen tar runt 20 minuter på den här datorn (Freestyle-konturen
  tar mest); stillbilderna en
  halv minut.

## Steg 2

Trailerläget är spelskärmen med bara kartan, och en kamera som ett skript
styr (`web/trailer.js`). Det slås på med `?trailer` i adressen, till
exempel `http://localhost:8098/?trailer`, eller med `Trailer.pa()`.
Spelarna ser det aldrig.

- **Bara kartan**: översta raden, tecknen, vandringspanelen,
  minikartan, zoomen, frågetecknet, beskeden, tangenterna vid dörrarna
  och muspekaren är borta, och kartan tar hela höjden. Spelkortet, det
  stora kortet och motståndarkortet är också borta tills skriptet tar
  fram dem.
- `Trailer.visa(del)` tar fram en del igen: `spelkort`, `storkort`,
  `motstand` eller `sol` (solmätaren ensam på översta raden).
  `Trailer.visa(del, false)` döljer den.
- `Trailer.kamera({x, y, w, h}, ms)` låter kameran glida till en ruta i
  rum, med en mjuk kurva som börjar och slutar stilla, till exempel hela
  tornet: `Trailer.kamera({x: 0, y: 0, w: 9, h: 9}, 4000)`.
- `Trailer.folj(span, tau)` följer den egna vandraren på `span` rum och
  glider efter långsamt, ungefär `tau` ms, i stället för de 160 ms som
  kartan annars har.
- `Trailer.slapp()` ger kartan tillbaka som vanligt, och
  `Trailer.pa(false)` tar tillbaka allt.

Kartan har fått två nya val för det (`mitt` och `glid` i `Val`,
`klient/src/typer.ts`): punkten kameran står över och hur långsamt den
glider efter. Ljuset följer fortfarande vandrarens rum, så att facklans
sken ligger där hen står också när kameran står någon annanstans.

## Steg 3

`verktyg/trailer.mjs` spelar in insidan:

```bash
node verktyg/trailer.mjs [mapp] [frö] [rundor]
```

- Skriptet bygger och startar tornväktaren på den egna datorn, med
  fröet och så många rundor (förval 1 och 36), går förbi introt och
  salen till ett nytt torn, röstar på sju AI-spelare, så att åtta
  vandrare kan mötas, och säger redo.
- **Vandringen går av sig själv**: den egna vandraren står still i två
  rundor, och sedan spelar AI:n den (takeover.go). AI-spelarna tänker 3–4
  sekunder i stället för 0,7–2,2, så att varje runda hinner synas; det
  ändras bara i en kopia av `data/` som tornet får med `-data`.
- **Bilden** är trailerläget i 1920 × 1080, och kameran följer
  vandraren på två rum (`Trailer.folj(2, 1200)`). Kartan ritas med
  datorns grafikkort, och Chrome DevTools skickar bilderna som JPEG; högst
  30 i sekunden sparas, som `bilder/<ms>.jpg`.
- **Inga texter**: spelkortet, motståndarkortet och solmätaren är dolda,
  så att samma bilder går till båda språken. Texterna läggs på i
  klippningen. Det avviker från bildmanuset, där ett spelkort vänds upp
  och märket +12 syns.
- **Händelserna** sparas i `handelser.jsonl` när något ändras: rundan,
  nivån, rummet, en varelse, en annan vandrare, draget och guldet.
  `sammanfattning.txt` säger i sekunder när striderna, mötena, kammaren,
  nävarna och nivåerna kom, för klippningen.
- `repris.json` är reprisen från slutet, med allas vägar. Ur den ser
  sammanfattningen också möten som sidan inte hann se, och hur många
  vandrare som var med. `node verktyg/trailer.mjs --sammanfatta <mapp>`
  skriver om sammanfattningen för en inspelning som redan finns.
- Vandringen är inte densamma varje gång: AI:ns betänketid är slumpad,
  så samma frö ger samma torn men inte samma väg. Blir det ingen strid,
  inget möte eller ingen kammare spelas det in en gång till.
- Dör den egna vandraren släpper kameran och står kvar över tornet, som
  då syns på avstånd i avslöjandets färger.
- Kartans pilar mot det som är utanför bilden (`.isokant`) och ramen
  (`.isoram`) är också dolda i trailerläget.

### Inspelningarna

Sju frön provades. Med fyra vandrare möttes de aldrig, och med åtta
gjorde de det bara ibland. Två inspelningar ligger i `trailer/` (inte
incheckade, runt 1 GB var) för klippningen:

| Mapp | Frö | Det som finns |
|---|---|---|
| `trailer/insidan` | 2, åtta vandrare | Kammaren från 49 s, en annan vandrare i kammaren 65–104 s, två nävar (73 och 85 s), strider om guldet mellan dem, och den egna vandraren som dör vid 104 s; avslöjandets nivå 3 från 65 s och nivå 4 från 100 s, och sedan tornet på avstånd |
| `trailer/strid` | 5, fyra vandrare | Strider mot varelser 29–41 och 49–72 s, i tornets första nivåer |

Bildmanusets scener tas därifrån: vandringen och striden ur
`trailer/strid`, mötet, kammaren, nävarna och avslöjandet ur
`trailer/insidan`. Tornen ser olika ut i de två, men det märks knappast i
korta klipp.

## Steg 4

`verktyg/klipp-trailer.mjs` klipper ihop trailern efter
`verktyg/trailer.json`, där klippen, de svarta övergångarna, texterna på
båda språken och ljudets tider står:

```bash
node verktyg/klipp-trailer.mjs [prov]
```

- **Bilderna**: utsidan är bildrutorna ur steg 1 (`trailer/utsidan/`),
  och insidan klipp ur `trailer/strid` och `trailer/insidan`, där varje
  bildruta får den senaste bild som fanns vid den tiden.
- **Klippen**: vandringen (strid 15–25 s), striden där varelsen faller
  (strid 34–42 s), in i kammaren när den andra vandraren kommer (insidan
  64–72 s), en näve och striden om guldet (insidan 84,5–92,5 s), och
  nivå 4 med döden och tornet på avstånd (insidan 99–105 s). Kammaren
  kommer före avslöjandet, tvärtemot bildmanuset, så att färgerna blir
  rödare mot slutet.
- **Slutet** kommer två sekunder tidigare än i bildmanuset: utsidan med
  blixten och ögat står 54–58 s, och sedan tonar bilden ned i svart, där
  titeln och adressen står de sista två sekunderna. Över tornet gick
  titeln inte att läsa.
- **Texterna**: *1–8 vandrare. Ett torn.* uppe i himlen medan lyktorna
  tänds, *Allt guld du bär
  ut är ditt.* över striden, *Ingen delar.* i kammaren, och titeln med
  adressen på svart sist, i Menlo och sidans sandsten, med skugga. De står i
  `trailer.json` och inte i `data/`, eftersom de inte hör till spelet.
- **Ljudet** är spelets eget (`web/audio.js`): skriptet spelar det i en
  webbläsare utan fönster, med stormen, åskan vid blixtarna, lyktornas
  ljud, stegen, striden, guldet, andetagen, hjärtat, döden och introts
  andetag när ögat öppnar sig, var och en vid sin tid, och spelar in allt
  som WAV.
- **Klippningen** görs i Blenders videoredigerare (`verktyg/klipp-trailer.py`),
  som också skriver filmen med ljudet (H.264 och AAC):
  `trailer/trailer-sv.mp4` och `trailer/trailer-en.mp4`. Med `prov` blir
  det bara den svenska i 960 × 540, `trailer/trailer-prov.mp4`, och det
  går också medan utsidan renderas: det som saknas är svart.

Utsidan i 1920 × 1080 tog 47 minuter att rendera (32 sampel), och
klippningen av båda filmerna med ljudet runt fyra minuter.
