# Figurerna ur Blender

Förslag 2026-12-16, och byggt samma dag: alla sex stegen under Steg, och
varelserna som steg 7.

Legoknekten har gått hela vägen från skulpturen i Blender till three.js,
i ett prov utanför spelet (`modeller/figurer/`, uppdraget i
`modeller/figurer/uppdrag-legoknekten.md`). Här står vad provet visade
och hur figurerna skulle komma in på kartan, med det som skiljer sig
från [blender.md](blender.md), det äldre förslaget.

## Provet

Skripten i `modeller/figurer/skript/` gör om skulpturen steg för steg och
kan köras om (`Blender -b <fil> --python <skript>`):

| Steg | Skript | Resultat |
|---|---|---|
| 1 | `steg1_kopiera.py` | Skelettet, skulpturen och de tio rörelserna i `export/legoknekt-export.blend` |
| 2 | `steg2_forenkla.py` | Spelfiguren: Decimate till 5 000 trianglar (skulpturen har 329 000), viktningen överförd, vapnet stelt på underarmen |
| 3 | `steg3_baka.py` | UV och bakning till 1024 × 1024: färgen med smutsen och AO, normalerna, roughness och metallic |
| 4 | `steg4_material.py` | Två material: allt utom spelarfärgen, och spelarfärgen som grått gånger en färg |
| 5 | `steg5_exportera.py` | `export/legoknekten.glb` |
| 6 | `testsida/` | Figuren i three.js med spelets kamera och ljus |

`kontroll.py` och `jamfor_material.py` jämför spelfiguren med skulpturen,
i rörelserna och i ungefär spelets ljus.

| Mått | Legoknekten |
|---|---|
| Trianglar | 4 999 |
| Ben | 22, av dem 8 fästpunkter (`faste_*`) |
| Klipp | vila, ga, anfall, traffad, ta, sok, drick, garden, fast, dod |
| Fil | 3,2 MB, nästan allt bilderna (normalkartan 1,6 MB) |
| Avvikelse från skulpturen | Under 1 cm (figuren är 2,1 m), utom vapnet i drick |
| 30 figurer, M4, 2048 × 1536, skuggor | 3,9 ms per bild med Standard, 3,0 ms med Lambert |
| Ritanrop per figur | 2 (två material), dubbelt med skuggor |

Det som såg fel ut:

- **Stålet med Standard:** glTF:s material blir `MeshStandardMaterial`,
  och utan en miljökarta blir det metalliska stålet nästan svart. Med
  `MeshLambertMaterial` och samma bilder liknar det Blender.
- **Normalkartan:** på full styrka blir byxorna för mörka i rörelserna.
  Spelfiguren är platt över puffarna, och kartan lutar ytan mer än
  ljuset tål utan veckens egna skuggor. Omkring 0,5 ligger närmast.
- **Spelarfärgen:** lite ljusare och gulare än skulpturens ockra, eftersom
  det grå är räknat mot `#ffcc66`.
- **Skölden:** en liten mörk fläck, inte i färgbilden; okänt varför.
- **UV:** Smart UV Project ger många små öar som slösar bild.

## Skillnader mot blender.md

| blender.md sade | Provet visar | Förslag |
|---|---|---|
| En vandrare 1,5 enheter hög | Legoknekten är 2,1 hög med plymen | Skala 0,7 vid exporten, så att den står som de andra |
| 300–800 trianglar, platt skuggning | 5 000 behövs för att skulpturen ska kännas igen | 4 000–6 000 per vandrare, mjuk skuggning |
| Inga texturer, färgerna från `lam` | Skulpturens brus och smuts finns bara i bakade bilder | Bakade bilder, men WebP och 512 × 512 för normalkartan |
| Rörelserna kvar i koden | Klippen är gjorda för skulpturen och ser bättre ut | Klippen ersätter `gor` och `rorelse()` för en figur med klipp |
| Alla modeller under 500 kB | En vandrare är 3,2 MB med PNG | Under 1 MB per vandrare med WebP; delade klipp |

## Hur figuren kommer in på kartan

### Laddningen

Filen läggs i `web/iso/modeller/legoknekten.glb`. `GLTFLoader` och
`SkeletonUtils` kommer med i `iso.js` (några tiotal kB). Kartan laddar
filen en gång när vandringen börjar, och tills den finns, eller om den
saknas, ritas klassens form i kod som i dag. Varje vandrare får en klon
(`SkeletonUtils.clone`), som delar geometrin och bilderna.

### En Figur ur en glb

`modeller.ts` får en funktion som gör en `Figur` av en laddad glb, så att
kartan och `miniatyr` inte märker skillnaden:

```ts
function ladda(glb: GLTF, farg: string): Figur {
  const rot = SkeletonUtils.clone(glb.scene);
  const mixer = new THREE.AnimationMixer(rot);
  // ... material, spelarfärg och fästpunkter, se nedan
  return {
    grupp: rot,
    steg(t, gar) { /* vila eller ga, mixer.update(dt) */ },
    gor(slag, f) { /* klippet slag vid f * längden */ },
    dor(f) { /* klippet dod vid f * längden, står kvar på slutet */ },
  };
}
```

`gor` och `dor` ställer klippets tid efter `f` (`action.time = f *
clip.duration`), i stället för att låta mixern räkna egen tid, så att
kartans tider i `RORELSE_MS` och `DOD_MS` styr som i dag. Övergången
mellan vila, gång och en rörelse görs med `crossFadeTo` på 0,2 s.

### Rörelserna

Klippen rör hela figuren: anfallet går 1,1 m framåt, döden faller
framåt. Då ska `rorelse()` i `rorelser.ts` hoppa över position och
rotation för en figur med klipp, annars blir det dubbelt. Kartan vet det
genom att `Figur` får en flagga (till exempel `klipp: true`). Det som inte
är en rörelse står kvar: att vända sig, att gå mellan rummen, trött och
tillstånden (`tillstandEffekter`).

### Material och färg

Materialen byts mot `MeshLambertMaterial` med samma bilder (`map` och
`normalMap`, normalskalan 0,5), som spelets andra figurer. Materialet
"…spel spelarfarg" klonas per figur och får vandrarens färg som
`color`; det grå i bilden ger skuggorna och smutsen. En vandrare som är
borta (`FARG.borta`) får den färgen på samma sätt.

Klassfärgen (`modell.farg` i `data/klasser.json`) är bakad i bilden och
kan inte ändras utan en egen mask. Att bestämma.

### Föremålen

`fastPa` sätter i dag föremålen på kroppen med egna mått. Med skelettet
fästs de i stället i benen: `faste_hand_hoger`, `faste_hand_vanster`,
`faste_huvud`, `faste_brost`, `faste_rygg` och `faste_balte_fram`,
`_hoger`, `_vanster`. Varje föremål i `fastPa` får ett fäste och en liten
förskjutning, och följer sedan med i rörelserna. Fästenas riktning skiljer
sig från vilans (det står i uppdraget), så förskjutningarna mäts på
testsidan med Visa fästpunkterna.

### Konturen

`konturera` lägger en kopia av varje del med `KONTUR` (baksidan,
utskjuten längs normalen). En vanlig `Mesh` på en skinnad geometri ritas
i vilan och står kvar medan figuren rör sig. Konturen måste därför vara
en `SkinnedMesh` som binder samma skelett (`k.bind(m.skeleton,
m.bindMatrix)`), och `konturera` måste ta med skinnade delar.
Utskjutningen i shadern sker före skinningen och följer med.

### Storlek och kostnad

Figuren skalas till 0,7 vid exporten (eller med `modell.storlek`), så att
den står på sockeln som de andra. Åtta vandrare är 16 ritanrop till, 32
med skuggor. Det är litet mot provets 30 figurer, som klarade sig på 3–4
ms per bild.

## Steg

1. **Laddningen och en figur:** Legoknekten ur glb i vila och gång,
   Lambert och spelarfärgen; klassens form i kod som reserv. Provas med
   webbläsarprovet och på kartan. *Byggt 2026-12-16:* `laddaFigurer`,
   `blenderFigur` och `BLENDER` i `klient/src/modeller.ts`, filen i
   `klient/public/modeller/` (Vite lägger den i `web/iso/modeller/`).
   Figuren skalas med 0,7 och normalkartan med 0,5. Den har ingen kontur
   än, och anfall, träffad och fallet ritas inte (steg 2 och 4).
2. **Rörelserna:** `gor` och `dor` ur klippen, och `rorelse()` hoppar över
   figurer med klipp. *Byggt 2026-12-16:* `Figur.klipp` säger vilka
   rörelser figuren har ett klipp för, och klippet ställs på den tid som
   svarar mot hur långt rörelsen har kommit, så att längderna i
   `RORELSE_MS` och `DOD_MS` gäller. Dragen glider in och ut på 0,15 s.
   `docs/skisser/figurer.html` spelar alla drag och fallet bredvid formen
   i kod.
3. **Föremålen** i fästpunkterna. *Byggt 2026-12-16:* `fastIFaste` i `modeller.ts`
   bygger föremålen med `fastPa` och flyttar vart och ett från sin punkt
   på figuren i kod (huvudet, ryggen, bröstet, bältet fram eller en sida,
   `FASTEN`) till motsvarande fäste. Fästena står rakt i vilan, så inga
   förskjutningar behövde mätas.
4. **Konturen** för skinnade figurer. *Byggt 2026-12-16:* `konturera`
   ger en skinnad del ett skal som `SkinnedMesh` bundet till samma
   skelett, med ett eget material (`KONTUR_SKINN`) som skjuts ut 0,016 /
   0,7 så att linjen blir lika tunn efter skalningen.
5. **De andra fem klasserna** med samma skript, när skulpturerna är
   klara, och klippen delade om skeletten är lika. *Byggt 2026-12-16:*
   alla sex i `BLENDER`, skalade lika med 0,7. Klippen är inte delade:
   varje fil har sina egna, eftersom skulpturerna rör sig olika.
   Fästpunkterna står på samma ställen i alla sex, utom händerna, och
   föremålen på huvudet skalas med 0,75. En fil hämtas först när en klass
   behöver den (`hamta` i `figurNyckel` och `vandrare`).
6. **Formerna i kod tas bort** för klasserna som har en glb. *Byggt
   2026-12-16:* `KLASSER` är borta ur `modeller.ts`; tills en figur har
   laddats, eller om den inte går att ladda, står en enkel kåpa med huva
   (`vanlig`). Klassens färg (`modell.farg` i `data/klasser.json`) används
   inte längre för klasserna, eftersom den är bakad. Skisserna `valt.html`
   och den högra figuren i `figurer.html` visar formerna i kod ur en kopia,
   `klient/skiss/modeller-tenn.ts`.
7. **Varelserna** ur Blender, de åtta i `data/monster.json`. *Byggt
   2026-12-16:* `BLENDER_VARELSER` och `varelse(typ)` i `modeller.ts`,
   skalade med 0,7 som vandrarna, utan spelarfärg och föremål. Varje
   varelse har klippen vila, gång, upp, anfall, träffad, garden och dod.
   Filen hämtas första gången varelsen syns (`varelseNyckel`), och tills
   dess visar kartan varelsens tecken. Storleken är 1 för alla utom
   Ruvaren, 1,4 (`modell.storlek`), så att skulpturerna står som i
   Blender; en genomskinlig del (Gallgasten) kastar ingen skugga; färgen och
   den lånade formen (`modell.farg` och `modell.form`) är borta ur
   `data/monster.json`. Formerna i kod (`VARELSER`) är borta ur
   `modeller.ts`, och skissen `figurer.html` visar dem ur
   `modeller-tenn.ts` bredvid figurerna ur Blender. Klippet `upp` används
   inte än: en varelse som dyker upp rör sig som förut med `rorelse()`.

## Kvar att rätta i Blender

- Vapnet i skulpturen har vikter från huvud, brost och arm_hoger_over;
  spelfiguren gör det stelt, men skulpturen kan rättas.
- Drick har nycklar på skalan för arm_hoger_over.
- Byxorna: fler trianglar där, eller en svagare normalkarta.
- Bättre UV (färre öar), WebP och en mindre normalkarta.
- Skala 0,7 och figuren i origo direkt i exporten (i dag flyttas
  skelettet från referensscenens plats).

## Att bestämma

| Fråga | Förslag |
|---|---|
| Ska Legoknekten ur Blender in i spelet? | Ja, som steg 1 ovan |
| Material? | Lambert med bilderna, normalskalan 0,5 |
| Bildformat? | WebP, färgen 1024 och normalkartan 512 |
| Klassfärgen ur `data/klasser.json`? | Bakad tills vidare; en mask om den ska kunna ändras |
| Rörelserna? | Klippen ersätter `gor` och `rorelse()` för figurer med klipp |
| Var ligger filerna? | Källorna i `modeller/figurer/` (.blend utanför git), glb i `web/iso/modeller/` |
| Storleken? | Skala 0,7 (`BLENDER_SKALA`), och sedan 2027-01-01 alla figurer 1,35 gånger större på kartan (`FIGUR_SKALA`) |
| Reserven i kod? | Står kvar tills alla sex klasserna finns |
