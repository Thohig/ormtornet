# Att göra och idéer

Samlat 2026-11-18 och städat efter provspelen; senast 2026-12-15, då
frågorna att prova med människor ströks (ägaren bevakar dem själv), och
2026-12-13, då det som var klart, överstruket eller handlade om sådant
som togs bort (spelledaren, loggen, viskningen och fem klasser) ströks. Git-historiken
har det. Spelet är en renodlat individuell tävling
([individuell-tavling.md](individuell-tavling.md)). Inget här är
bestämt. Användaren väljer vad som byggs, och förslag tas fram innan
något byggs.

## Att göra

### Justera efter provet

- Balansen på Normal, som alla torn har: med 4 AI-spelare (2026-11-23)
  kom 69 % ut med skatt och 14 % dog. Normal har 7 liv. Är det lagom med
  människor, och går någon till kammaren för guldets skull?
- Rummen bredvid porterna är utan fällor sedan 2026-11-21. Känns början
  lagom?
- Klasserna efter 2026-11-24 (3000 vandringar, 6 AI-spelare): alla vinner
  13–21 %. Se [bara-anfall.md](bara-anfall.md) och
  [handelser.md](handelser.md).
- AI-spelarna blev modigare och når kammaren oftare 2026-12-13
  ([modigare-ai.md](modigare-ai.md)). Blir vandringar med AI-spelare
  fortfarande tama?

### Kvar från provspelen

- AI-spelarna vet inte om rasade rum och kan försöka gå in i ett några
  rundor. De går inte heller efter ormens skinn (2026-11-24).
- Webbläsarprovet kunde två gånger inte nå sitt torn redan innan
  vandringen började. Det har inte gått att få fram igen; provet skriver
  ut tornets sista rader om det avslutas (2026-11-24).

### Väntar på ägaren

Steg 9 i [smasakerna.md](smasakerna.md):

- Grenarna `claude/awesome-babbage-ekl3oh`, `claude/ecstatic-dijkstra-w5bt1o`,
  `claude/exciting-mayer-jcrxup`, `claude/relaxed-ritchie-ow2ciq` och
  `claude/vibrant-fermat-berckf` på GitHub har inga committar som inte
  redan finns i `main` (2026-11-21), och kan tas bort.
- Repot är publikt sedan 2026-11-21 men har ingen `LICENSE`. Bestäm om
  spelet ska ha en licens.

## Kvar från förslagen

Från [historik/foremal-och-hemligheten.md](historik/foremal-och-hemligheten.md):

- Släppa ett föremål med flit, eller byta föremål med en annan vandrare.

Från [slumpade-namn.md](slumpade-namn.md):

- Knappen Nytt namn i lobbyn, som lottar ett nytt namn (steg 3). Valdes
  bort 2026-11-22; i stället glöms namnet efter 12 timmar. Kan tas upp
  igen efter ett provspel.

## Nya idéer

### Spelet

Spelet är sedan 2026-11-24 en individuell tävling. Idéer som bygger på
samarbete (lag, gå tillsammans, spakar och dörrar som samarbete, bonus vid
porten) passar inte längre och står under Valt bort längst ned.

- **Uppdrag:** varje vandrare får ett hemligt mål i lobbyn, till exempel
  "kom ut med kronan" eller "se till att ormen vaknar två gånger", som ger
  extra guld.
- **Tornets humör:** tornet reagerar på vandrarna. Mycket strid gör
  väggarna "irriterade", med fler fällor och varelser som rör sig.

Spelmekaniker (förslag 2026-11-22):

- **Märken på väggen:** var och en kan rita ett av tre märken i rummet:
  fara, skatt eller vägen ut. Den som kommer in efteråt ser det på
  rumskortet och på kartan. I en individuell tävling mest ett sätt att
  lura de andra.
- **Smyga eller springa:** smyga ett rum utan att höras eller väcka något,
  gå som i dag, eller springa två rum i ett drag som hörs i hela tornet,
  väcker varelser och gör ormens sömn lättare.
- **Altaret:** offra guld för ett liv, ett varsel eller en handsbredd sol.
  Ju djupare in, desto bättre byte.
- (Den dödes väska byggdes 2026-11-22, se
  [den-dodes-guld.md](den-dodes-guld.md).)

Nya fällor (förslag 2026-11-22). Fällornas verkan styrs av id:t i
`events.go`, så varje ny fälla behöver en rad kod, en kortbild och texter
på båda språken:

- **Den sura pölen** ("en pöl som fräser"): fräter bort ungefär en
  femtedel av skatten men inget liv.
- **Svalget** ("ett golv som lutar inåt"): du glider ett rum närmare
  skattkammaren.
- **Hjärtslaget** ("ett dovt dunkande"): ormen sover lättare, sömnmätaren
  sjunker ett steg, och alla hör det.
- **Tänderna** ("två rader spetsiga stenar"): −1 liv och fast 1 runda, en
  mildare ormgrop för de första nivåerna.
- **Den täta dimman** ("en vit dimma som suddar ut"): kartan glömmer de
  två–tre senaste rummen.
- **Rösterna** ("viskningar i väggarna"): ett falskt ljud från ett
  grannrum, kanske bara från nivå 3.

Nya varelser (förslag 2026-11-22). 1–4 går att lägga till med bara data,
plus en form i `klient/src/modeller.ts` och en kortbild:

1. **Fladdrarna** ("något litet och fjällvingat"): liv 1, skada 1, guld
   5, vandrar ofta (0,6), Kraft 0, Försvar 2, lynne 20.
2. **Fjällhunden** ("något lågt som springer på fyra ben"): liv 3, skada
   1, guld 15, vandrar ofta (0,5), Kraft 2, Försvar 0, lynne 90.
3. **Tungan** ("en kluven tunga ur väggen"): liv 3, skada 2, guld 20,
   vandrar aldrig.
4. **Ruvaren** ("något stort som ligger på ägg"): liv 4, skada 1, guld
   50, vandrar aldrig, Kraft 1, Försvar 3, lynne 10.
5. **Tjuvormen** ("en smal, svart orm med guld i munnen"): stjäl 10–20
   guld per träff i stället för liv och flyr; dödar man den får man
   guldet tillbaka. Kräver en ny regel i `monster.go`.

Chanskort vid sökning (förslag 2026-11-22):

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
  som är kvar? Ska gluggen vara med, när den rör solen? Är röret och gömstället värda nya regler?

Andra föremål som föreslogs när kritan ersattes av benluren
(2026-11-22):

- **Slagrutan:** säger när du kommer in i ett osökt rum om det lönar sig
  att söka (skatt eller föremål). Åtta rum. Går bäst ihop med
  chanskorten, där utfallet bestäms i förväg.
- **Ormtanden:** dina träffar mot varelser tar två liv, tre gånger.

### Tekniskt

- **Ljud:** ett reglage för volymen, och en knapp som stänger av musiken
  men behåller ljuden, på spelarsidan.
- **Färgblindhet:** ett läge där vandrarna skiljs åt med symboler, inte
  bara färger. Socklarna kan få en initial eller en form.
- **Andra kartstilar:** av stilförslagen 2026-11-18 valdes krita på
  skiffer. Kvar som idéer: skarp terminal med hela väggar, ritade rum med
  runda märken, kartritarens karta på sotat pergament eller guld på
  läder.
- **Tester för klienten:** webbläsarprovet (`verktyg/webbprov.mjs`,
  2026-11-23) spelar en kort vandring på två datorer och letar efter
  fel på sidan. Kvar som idéer:
  - **Webbläsarprovet i CI:** det kräver Chromium vid varje push och tar
    ett par minuter.
  - **Spara en vandring och spela upp den igen:** fröet och dragen avgör
    allt, så tornväktaren kunde spara dem i en fil som `-spela-om fil`
    spelar upp. Då går ett fel från en kväll med människor att återskapa
    exakt.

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
