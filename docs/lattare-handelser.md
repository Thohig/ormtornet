# Händelser som gör spelet lite lättare

Förslag 2026-12-13, byggt samma dag (se Stegen och Mätningen).
Användaren bad om förslag på att ta bort de kort som påverkar minst och
ersätta dem med kort eller mekaniker som gör spelet lite lättare.

## Varför

Mätningen av AI-spelarna (modigare-ai.md) visade att det som stoppar
vandrarna är vägen till kammaren:

- Kammaren ligger i snitt åtta rum bort, och dörrarna syns först när man
  går in.
- Liven går åt på vägen, mest i fällor i okända rum (2,5 per vandrare,
  ofta 2 liv var) och i långa strider.
- Bara en fjärdedel når kammaren, och ormen vaknar mindre än en gång per
  vandring.

En händelse kommer med chansen 0,12 per runda från runda 4, alltså 4–5
per vandring av 24 sorter (summan av vikterna är 50). Det som
ersätts bör hjälpa just på vägen in: färre förlorade liv i fällorna,
lättare att hitta fram och ett sätt att komma ur en lång strid.

## Ta bort: sex händelser som påverkar minst

| Händelse | Vikt | Varför den kan gå |
| --- | --- | --- |
| Tornet andas | 3 | En dörr mellan två rum som redan finns, ofta långt bort. Märks sällan. |
| Tornet sluter sig | 2 | En dörr stängs i tre rundor, bara där det finns en annan väg. Märks sällan. |
| Ömsat skinn | 2 | Guld med en förbannelse i ett okänt rum, som ingen vet var det ligger. AI:n går inte efter det. |
| Draget | 2 | En runda i mörker. Gör spelet svårare utan att något står på spel. |
| Kryp som flyr | 2 | Säger åt vilket håll kammaren ligger för den som redan står nära. |
| Spåren glöder | 2 | Alla ser var de andra går i tre rundor, men inte guldet eller kammaren. |

Tillsammans är det 13 av 50 i vikt, en fjärdedel av händelserna.

## Lägg till: sex händelser som gör det lite lättare

Alla har ett eget spelkort och en rad i boken, och texterna finns på båda
språken. Ingen av dem belönar samarbete, och ingen säger vad tornet är.

| Händelse | Vikt | Vad den gör | Varför |
| --- | --- | --- | --- |
| **Källan** | 3 | En kall källa porlar fram i ett rum nära den som har minst liv kvar. Den som går in först får tillbaka 2 liv. Bara hen hör var. | Ger den skadade ett skäl att fortsätta i stället för att vända. |
| **Fällorna somnar** | 2 | I tre rundor slår inga fällor till. Alla hör det. | Fällorna är det som kostar mest liv på vägen in. |
| **Fällorna visar sig** | 2 | Fällorna i rummen bredvid varje vandrare får sina tecken, som när någon har gått i dem. | Man ser var det är farligt och kan gå runt. |
| **Den varma vägen** | 2 | Golvet blir varmt åt det håll kammaren ligger, för alla som är inne, som andetagen från nivå 2 men tidigare. Bara före nivå 2. | Mätningen visade att man hittar kammaren för sent. |
| **Gången mot kammaren** | 2 | En dörr öppnar sig från rummet där någon står, åt kammarens håll, om det går. Ersätter Tornet andas. | Samma mekanik som andas, men där den gör nytta. |
| **Varelsen drar sig undan** | 2 | En varelse som har stridit i tre rundor eller mer drar sig undan till ett okänt rum. | Tar slut på de långa striderna. |

Vikten blir 13 som förut, så det blir lika många händelser per vandring.

## Andra mekaniker, om händelserna inte räcker

Det här är ändringar i datan, inte i händelserna, och de gäller alltid:

- **Fällorna tar ett liv mindre** första gången de slår till i en
  vandring (`fallor.json`).
- **En dryck i porten:** alla börjar med en dryck, som Örtkvinnan i dag.
  Hennes styrka blir då att en dryck ger tre liv.
- **Rummen närmast porten utan varelser**, som de redan är utan fällor.

De gör spelet lättare för alla, varje vandring, och flyttar balansen mer
än händelserna. Jag föreslår att prova händelserna först.

## Att mäta

Simuleringen med 4 och 6 AI-spelare på Normal och Svår, före och efter:

- Nådde kammaren: från 26 % till omkring en tredjedel.
- Dog: inte fler än i dag (16 % på Normal).
- Ormen vaknade: gärna oftare, för det är spelets största stund.
- Klassernas andel vinster: fortfarande jämnt (utan-hemligheten.md).

Siffrorna i tabellen (vikterna, livet ur källan, rundorna) står i
`data/handelser.json` och justeras efter simuleringen.

## Att bestämma

| Fråga | Förslag |
| --- | --- |
| Vilka sex tas bort? | De sex i tabellen. Det klirrar och den glömda packningen står kvar, eftersom AI:n går efter dem sedan i dag. |
| Ska Draget bort? | Ja: den gör spelet svårare utan att ge något. |
| Ska Yngel ur väggen och Den döde vandrar bli ovanligare? | Nej, inte nu. De gör spelet svårare men skapar stunder. Mät först. |
| Ska Fällorna visar sig gälla alla eller bara den som står där? | Alla, i rummen bredvid var och en. |
| Någon av de andra mekanikerna? | Inte nu; prova händelserna först. |

## Steg

Alla fyra stegen är byggda 2026-12-13. Koden för de nya händelserna står
i `lattare.go`, och testerna i `lattare_test.go`.

1. Ta bort de sex händelserna: data på båda språken, koden i
   `tornhandelser.go` och `vandrarhandelser.go`, bilderna i
   `web/kort.js`, boken och testerna.
2. Källan, Fällorna somnar och Fällorna visar sig.
3. Den varma vägen, Gången mot kammaren och Varelsen drar sig undan,
   och AI-spelarna som går mot källan och den varma vägen.
4. Simuleringen och balansen.

## Mätningen

Simuleringen med 3000 vandringar (frö 1), före och efter de tre första
stegen:

| | Nådde kammaren | Dog | Ormen vaknade | Kom ut med skatt |
| --- | --- | --- | --- | --- |
| 4 AI-spelare, Normal, före | 25 % | 16 % | 0,6 | 65 % |
| 4 AI-spelare, Normal, efter | 26 % | 17 % | 0,7 | 65 % |
| 6 AI-spelare, Normal, före | 27 % | 13 % | 0,8 | 71 % |
| 6 AI-spelare, Normal, efter | 28 % | 13 % | 0,9 | 71 % |
| 4 AI-spelare, Svår, före | 14 % | 30 % | 0,3 | 51 % |
| 4 AI-spelare, Svår, efter | 15 % | 30 % | 0,4 | 52 % |

Klasserna vinner 22–28 % med 4 AI-spelare och 16–20 % med 6, som förut,
så ingen balans behövde ändras.

Händelserna flyttar lite, för de är bara 4–5 per vandring av 24 sorter.
I 1000 vandringar porlade källan 389 gånger och dracks 315 gånger,
fällorna somnade 248 gånger och gången öppnade sig 187 gånger. Den varma
vägen (55), fällorna som visar sig (43) och varelsen som drar sig undan
(19) är sällsynta, eftersom de bara kan hända i ett visst läge: före nivå
2, med en dold fälla bakom någons dörr och efter tre rundors strid.
AI-spelarna har också mindre nytta av tecknen och värmen än en människa.

Dubbla vikter för de sex nya gav 27 % (4 AI-spelare) och 28 % (6), och
chansen 0,18 per runda i stället för 0,12 gav 26 % och 27 %. Siffrorna
står därför kvar som i förslaget.

De andra mekanikerna flyttar mer. De är inte byggda, bara mätta med
samma frön på Normal:

| Mekanik | Nådde kammaren (4 / 6) | Dog (4 / 6) | Ormen vaknade (4 / 6) |
| --- | --- | --- | --- |
| Utan (i dag) | 26 % / 28 % | 17 % / 13 % | 0,7 / 0,9 |
| Fällorna tar ett liv mindre första gången | 29 % / 31 % | 16 % / 14 % | 0,8 / 1,1 |
| Inga varelser närmast porten | 29 % / 31 % | 16 % / 13 % | 0,7 / 1,0 |
| Alla börjar med en dryck till | 32 % / 35 % | 19 % / 17 % | 0,8 / 1,2 |

Drycken tar flest till kammaren men gör att fler dör, eftersom AI:n då
går längre in. De två första gör det lättare utan att fler dör.

Drycken byggdes samma dag: alla börjar med en dryck och Örtkvinnan med
två (smasakerna.md, steg 1). De två andra är fortfarande bara mätta.
