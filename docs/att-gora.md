# Att göra och idéer

Samlat 2026-11-18 och städat efter provspelen. Senast städat 2026-12-15,
då frågorna att prova med människor ströks (ägaren bevakar dem själv),
varje punkt utvärderades mot koden och besluten, det inaktuella ströks
och dubbletterna slogs ihop med [ideer.md](ideer.md). Git-historiken har
det som ströks. Spelet är en renodlat individuell tävling
([individuell-tavling.md](individuell-tavling.md)). Inget här är
bestämt. Användaren väljer vad som byggs, och förslag tas fram innan
något byggs.

Omdömena efter utvärderingen 2026-12-15 står i kursiv efter punkterna:
*bygg först*, *stort* (behöver ett eget förslag) eller *tveksam* (liknar
något som redan finns).

## Bygg först

Mest spel eller nytta för minst arbete, och det som passar spelet som det
är nu (utvärderingen 2026-12-15). Inget är bestämt. Planen, med nyttan
av varje punkt och ordningen 1, 6, 2, 4, 5, 3: [bygg-forst.md](bygg-forst.md).

1. **Ljudet:** ett reglage för volymen och en knapp för musiken (under
   Tekniskt). *Byggt 2026-12-15.*
2. **Spela upp en vandring igen** med `-spela-om fil` (under Tekniskt).
   *Byggt 2026-12-15.*
3. **Fällor man lägger själv** (idé 5 i [ideer.md](ideer.md)). *Byggt 2026-12-15: gillret.*
4. **Tre lätta varelser:** fladdrarna, fjällhunden och ruvaren (under
   Nya varelser). *Byggt 2026-12-15.*
5. **Två mildare fällor:** den sura pölen och tänderna (under Nya
   fällor). *Byggt 2026-12-15.*
6. **Webbläsarprovet i CI** (under Tekniskt). *Byggt 2026-12-15.*

## Att göra

### Mät om

Siffrorna nedan är från före bytet till bara anfall, de modigare
AI-spelarna, klassen i lobbyn och ändringarna av spelkorten 2026-12-15.
En ny simulering (`go run . -simulera 1000`) ger dagens.

### Justera efter provet

- Balansen på Normal, som alla torn har: med 4 AI-spelare (2026-11-23)
  kom 69 % ut med skatt och 14 % dog. Normal har 7 liv. Är det lagom med
  människor, och går någon till kammaren för guldets skull?
- Rummen bredvid porterna är utan fällor sedan 2026-11-21. Känns början
  lagom?
- Klasserna efter 2026-11-24 (3000 vandringar, 6 AI-spelare): alla vinner
  13–21 %. Se [bara-anfall.md](bara-anfall.md) och
  [handelser.md](handelser.md). Klasserna har ändrats sedan dess (fem
  togs bort 2026-12-13, och man önskar klass i lobbyn).
- AI-spelarna blev modigare och når kammaren oftare 2026-12-13
  ([modigare-ai.md](modigare-ai.md)). Blir vandringar med AI-spelare
  fortfarande tama?

### Kvar från provspelen

- AI-spelarna minns ett rasat rum när de har gått in i det en gång
  (`botBlocked` i `ai_lockelse.go`), men de vet inte om raset förrän dess,
  fast alla hör det när taket rasar (2026-11-24, uppdaterat 2026-12-15).

### Väntar på ägaren

Steg 9 i [smasakerna.md](smasakerna.md):

- Grenarna `claude/awesome-babbage-ekl3oh`, `claude/ecstatic-dijkstra-w5bt1o`,
  `claude/exciting-mayer-jcrxup`, `claude/relaxed-ritchie-ow2ciq` och
  `claude/vibrant-fermat-berckf` på GitHub har inga committar som inte
  redan finns i `main` (2026-11-21), och kan tas bort.
- Repot är publikt sedan 2026-11-21 men har ingen `LICENSE`. Bestäm om
  spelet ska ha en licens.

## Kvar från förslagen

Från [slumpade-namn.md](slumpade-namn.md):

- Knappen Nytt namn i lobbyn, som lottar ett nytt namn (steg 3). Valdes
  bort 2026-11-22; i stället glöms namnet efter 12 timmar. Kan tas upp
  igen efter ett provspel. *Vilande.*

Att släppa ett föremål med flit eller byta med en annan vandrare
([historik/foremal-och-hemligheten.md](historik/foremal-och-hemligheten.md))
står nu under idé 8, byteshandel, i [ideer.md](ideer.md).

## Nya idéer

### Spelet

Spelet är sedan 2026-11-24 en individuell tävling. Idéer som bygger på
samarbete (lag, gå tillsammans, spakar och dörrar som samarbete, bonus vid
porten) passar inte längre och står under Valt bort längst ned.

- **Uppdrag:** varje vandrare får ett hemligt mål i lobbyn, till exempel
  "kom ut med kronan" eller "se till att ormen vaknar två gånger", som ger
  extra guld. Passar tävlingen och syns i slutet. *Stort:* mycket text,
  och uppdraget måste synas under vandringen.
- **Tornets vrede:** tornet reagerar på vandrarna. Mycket strid gör
  väggarna "irriterade", med fler fällor och varelser som rör sig. (Hette
  Tornets humör, som idé 3 i [ideer.md](ideer.md), som är något annat:
  ett tema per frö.)

Spelmekaniker (förslag 2026-11-22):

- **Märken på väggen:** var och en kan rita ett av tre märken i rummet:
  fara, skatt eller vägen ut. Den som kommer in efteråt ser det på
  rumskortet och på kartan. I en individuell tävling mest ett sätt att
  lura de andra. Hör ihop med idé 6, falska spår, i
  [ideer.md](ideer.md).
- **Smyga eller springa:** smyga ett rum utan att höras eller väcka något,
  gå som i dag, eller springa två rum i ett drag som hörs i hela tornet,
  väcker varelser och gör ormens sömn lättare. Hur långt en strid hörs
  (`strid_hors_rum`, 2026-12-15) är ett mått att bygga på. *Stort:* det
  ändrar alla ljud.
- **Altaret:** offra guld för ett liv, ett varsel eller en handsbredd sol.
  Ju djupare in, desto bättre byte. Litet att bygga, och ett tydligt val.

Nya fällor (förslag 2026-11-22). Fällornas verkan styrs av id:t i
`events.go`, så varje ny fälla behöver en rad kod, en kortbild och texter
på båda språken:

- **Den sura pölen** ("en pöl som fräser"): fräter bort ungefär en
  femtedel av skatten men inget liv. *Bygg först.*
- **Tänderna** ("två rader spetsiga stenar"): −1 liv och fast 1 runda, en
  mildare ormgrop för de första nivåerna. *Bygg först.*
- **Den täta dimman** ("en vit dimma som suddar ut"): kartan glömmer de
  två–tre senaste rummen. Den enda fällan som slår mot kartan.
- **Svalget** ("ett golv som lutar inåt"): du glider ett rum närmare
  skattkammaren. *Tveksam:* gör samma sak som händelsen Gången mot
  kammaren.
- **Hjärtslaget** ("ett dovt dunkande"): ormen sover lättare, sömnmätaren
  sjunker ett steg, och alla hör det. *Tveksam:* gör samma sak som
  händelsen Ormen drömmer.

(Rösterna, ett falskt ljud från ett grannrum, står nu under idé 6, falska
spår, i [ideer.md](ideer.md).)

Nya varelser (förslag 2026-11-22). 1–4 går att lägga till med bara data,
plus en form i `klient/src/modeller.ts` och en kortbild. I dag finns fem
sorter och inga riktigt lätta:

1. **Fladdrarna** ("något litet och fjällvingat"): liv 1, skada 1, guld
   5, vandrar ofta (0,6), Kraft 0, Försvar 2, lynne 20. *Bygg först.*
2. **Fjällhunden** ("något lågt som springer på fyra ben"): liv 3, skada
   1, guld 15, vandrar ofta (0,5), Kraft 2, Försvar 0, lynne 90. *Bygg
   först.*
3. **Tungan** ("en kluven tunga ur väggen"): liv 3, skada 2, guld 20,
   vandrar aldrig. *Tveksam:* för lik det långa väsande.
4. **Ruvaren** ("något stort som ligger på ägg"): liv 4, skada 1, guld
   50, vandrar aldrig, Kraft 1, Försvar 3, lynne 10. *Bygg först.*
5. **Tjuvormen** ("en smal, svart orm med guld i munnen"): stjäl 10–20
   guld per träff i stället för liv och flyr; dödar man den får man
   guldet tillbaka. Kräver en ny regel i `monster.go`, men passar ett
   spel om guld.

Chanskort vid sökning (förslag 2026-11-22). *Stort:* det ändrar sökandet
helt. Utvecklat till ett eget förslag 2026-12-15 som ersätter sökandet:
[chanskort.md](chanskort.md), och samlat för B, ett kort i varje nytt rum,
i [rummens-lek.md](rummens-lek.md). *Rummens lek ersätter sökandet sedan
2026-12-15; punkterna nedan är historik.*

- I stället för att slumpa utfallet efter vikter drar den som söker ett
  kort ur en lek som hela tornet delar, som ormkorten, och kortet visas
  som ett spelkort. Ett draget kort är borta, så den som söker först tar
  det bästa. Mörkare kort blandas in på nivå 2 och 3. Leken ligger i
  `data/` med vikt, nivå, verkan och texter.
- Dagens utfall blir kort: skatt, dryck, hemlig gång, fälla och inget
  (med fler texter).
- Föremålen blir egna kort, lika många som deras vikt i `foremal.json`.
  Varje föremål finns då bara så många gånger per torn; i dag kan samma
  föremål hittas hur många gånger som helst.
- Nya kort som hjälper: kartbiten (visar två–tre rum runt dig), gluggen
  (solen backar en handsbredd, sällsynt), det lösa fjället (ormen sover
  djupare), spåren (åt vilket håll närmaste vandrare gick) och varslet.
- Nya kort som stjälper: den lösa stenen (ett vakna-kort i leken), boet
  (en varelse kryper fram), falluckan (ner i källarvalven) och det kalla
  guldet (40 guld, men ormen blir oroligare och alla hör det).
- Kort som påverkar andra: röret i väggen (du hör ett rum långt bort, och
  de där hör dig) och gömstället (lämna guld som bara du kan hämta; dör du
  hittar nästa som söker det).
- Klasserna behåller sina fördelar: tjuven drar om ett inget-kort,
  Kartritaren får den hemliga gången om den finns kvar.
- Frågor: gemensam lek eller en per vandrare? Ska man se hur många kort
  som är kvar? Ska gluggen vara med, när den rör solen? Är röret och
  gömstället värda nya regler?
- Två föremål som hör ihop med chanskorten (föreslogs 2026-11-22):
  **Slagrutan** säger när du kommer in i ett osökt rum om det lönar sig
  att söka, åtta rum, och går bäst ihop med en lek där utfallet bestäms
  i förväg. *Byggd 2026-12-19 i kompassens ställe: den drar mot guld i
  ett oöppnat grannrum.* **Ormtanden** gör att dina träffar mot varelser tar två liv,
  tre gånger; *tveksam*, för lik Kniven som minns.

### Tekniskt

- **Ljud:** ett reglage för volymen, och en knapp som stänger av musiken
  men behåller ljuden, på spelarsidan. *Bygg först:* det finns inget sätt
  att ändra ljudet i dag (`web/audio.js`).
- **Färgblindhet:** ett läge där vandrarna skiljs åt med symboler, inte
  bara färger. Socklarna kan få en initial eller en form. Prickarna och
  figurerna skiljs i dag bara åt med färg, för upp till åtta vandrare.
- **Tester för klienten:** webbläsarprovet (`verktyg/webbprov.mjs`,
  2026-11-23) spelar en kort vandring på två datorer och letar efter
  fel på sidan. Kvar som idéer:
  - **Webbläsarprovet i CI:** det kräver Chromium vid varje push och tar
    ett par minuter. *Bygg först.*
  - **Spara en vandring och spela upp den igen:** fröet och dragen avgör
    allt, så tornväktaren kunde spara dem i en fil som `-spela-om fil`
    spelar upp. Då går ett fel från en kväll med människor att återskapa
    exakt. Reprisen sparar redan vägarna. *Bygg först.*

## Valt bort

- **Samarbete** (2026-11-24): lag, gå tillsammans, spakar och dörrar som
  kräver två, bonus vid porten när alla kommer ut, och förslaget att vänta
  skulle hjälpa den som står bredvid (garden framför någon, delat byte,
  vakt i kammaren). Spelet blev i stället en renodlat individuell tävling
  ([individuell-tavling.md](individuell-tavling.md)).
- **Ställningen för kvällen** (2026-11-24): poäng över flera torn. Varje
  vandring är en tävling för sig.
- **Kvällens krönika:** samma sak som ställningen för kvällen; se ovan.
- **Loggens tecken efter innehåll:** ⚔, ♪ och ✦ i loggens marginal.
  Loggen togs bort 2026-12-13 ([utan-loggen.md](utan-loggen.md)).
- **Andra kartstilar** (struket 2026-12-15): terminal, ritade rum och
  kartritarens karta var stilar för den platta kartan, som togs bort
  2026-11-22. Kartan är 3D snett ovanifrån
  ([isometrisk.md](isometrisk.md)).

Struket som inaktuellt 2026-12-15: att AI-spelarna inte går efter ormens
skinn (händelsen Ömsat skinn finns inte längre) och att webbläsarprovet
två gånger inte nådde sitt torn (2026-11-24, före salen och tornen i
molnet; det har inte hänt sedan).
