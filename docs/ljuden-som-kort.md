# Ljuden som spelkort

Förslag 2026-12-13. Allt är byggt (2026-12-13). Kortet Ljud genom väggarna har ingen pil, eftersom ljuden på det kan komma från flera håll.

## Varför

Det man hör genom väggarna står i dag som kursiv text sist i rumsblocket,
eller som en egen rad i loggen (`sounds.go`, `benlur.go`, `serpent.go`,
`guld.go`). Det är lätt att missa, fast flera av ljuden är det viktigaste
som hände den rundan: andetagen bakom väggen säger var kammaren är, näven
säger att någon tar guld och åt vilket håll, och skriket säger var det
ligger guld efter en död. Allt annat som är viktigt har redan ett spelkort
och en kortrad i loggen (docs/historik/kort-och-loggen.md).

## Förslaget

Varje ljud blir ett spelkort i rundans kort, med en kortrad i loggen i
stället för texten. Det man hör samma runda läggs ihop, så att loggen och
raden inte fylls av små kort.

| Ljud | Kort | Rubrik | Ordning |
|---|---|---|---|
| Andetagen genom väggen | eget | Något andas bakom väggen | högt, efter ormen |
| Andetagen för alla vid nivå 2 | eget | Andetagen | högt |
| Näven ur guldhögen | eget | Någon tar en näve | högt |
| Dödsskriket | eget | Ett skrik | högt, efter döden |
| Strid, fälla, varelse, någon som dricker eller går ut, i grannrummen | ett för rundan | Ljud genom väggarna | lågt, sist |
| Fotspår | med i Ljud genom väggarna | | lågt |
| Benluren (något andas bredvid) | med i Ljud genom väggarna | | lågt |

- **Ljud genom väggarna** samlar rundans småljud på ett kort, en rad var:
  "Stridsljud åt öster. Någon dricker åt norr." Kortraden i loggen har
  rubriken, och ett klick visar alla.
- Ordningen under `spelkort` i `data/texter.json` får de nya slagen:
  `skrik` efter `dod`, `andetag` och `nave` efter `ormen`, och `ljud`
  sist. Rundans viktigaste kort är alltså fortfarande striden eller
  fällan man själv var med om, men en runda där inget annat hände visar
  andetagen eller skriket stort.
- Riktningen står kvar i texten och kan också visas på kortet: en liten
  pil eller ett väderstreck i hörnet, så att man ser åt vilket håll utan
  att läsa.
- Rumsblocket blir kortare: beskrivningen och det man ser, utan det man
  hörde.
- Din vandring får korten som de andra, och krönikan i slutet kan säga
  "hörde andetagen bakom väggen" när det ledde till kammaren.

## Bilderna

Nya motiv i `web/kort.js`, i samma stil som de andra:

- **Andetag bakom väggen**: en stenvägg med en varm glöd och ånga som
  pressas ut ur fogarna. (Motivet `andas` används redan för ekot och kan
  inte återanvändas.)
- **Näven**: en hand ur mörkret över en guldhög.
- **Skriket**: en öppen dörr i mörkret och mynt som rullar.
- **Ljud genom väggarna**: en vägg med ljudvågor, och ett öra eller ett
  horn av ben.

## Ljud man hör på riktigt (kan väljas bort)

I dag spelas bara ens egna ljud och ormens andning i kammaren upp. Med
korten kan sidan också spela ett dämpat ljud när ett ljudkort kommer:

- andetagen: den långsamma andningen från kammaren, svagt och kort,
- näven: mynt som klirrar långt bort,
- skriket: ett kort, dovt skrik,
- småljuden: ett dovt slag.

Riktningen kan höras som vänster och höger (`StereoPannerNode` i
`web/audio.js`), räknat från hur kartan är vriden. Det här är ett eget
steg, och det går att stanna efter korten.

## Stegen

1. Korten för andetagen, näven och skriket, med bilderna, ordningen, och
   kortraden i stället för texten. Tester för att inget ljud står både på
   ett kort och i loggen.
2. Ljud genom väggarna: småljuden och fotspåren samlade på ett kort per
   runda, och rumsblocket utan det man hörde.
3. Riktningen på korten.
4. Ljuden på riktigt, med riktningen som vänster och höger (valfritt).

Varje steg provspelas med robotarna och webbläsarprovet. Texterna finns
redan på båda språken; bara rubrikerna är nya (`kort_*` i
`data/texter.json` och `data/en/texter.json`).

## Att bestämma

| Fråga | Förslag |
|---|---|
| Ska småljuden bli kort, eller bara de fyra viktiga? | Ja, samlade på ett kort per runda |
| Ska fotspåren med? | Ja, på samma kort som småljuden |
| Riktningen som pil på kortet? | Ja |
| Ljuden på riktigt? | Ja, som ett sista steg |
