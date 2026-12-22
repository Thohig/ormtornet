# Utan loggen

> Sedan 2026-12-13 står panelen Nu, rumskortet och lådan Din vandring i
> en panel, vandringspanelen ([vandringspanelen.md](vandringspanelen.md)).
> Det här dokumentet beskriver dem som de byggdes.

Förslag 2026-12-13. Förslagen under Att bestämma gäller; Steg säger vad som är byggt.

Efter fler-spelkort.md står nästan bara två saker i loggen under
vandringen: **rumsblocket** och **kortraderna**. Kortraderna säger samma
sak som spelkortet, raden, minikorten och Din vandring en gång till.
Förslaget är att ta bort loggen helt, på alla skärmar och i alla faser,
och låta varje sak som står där i dag få ett eget ställe: ett spelkort,
rummet, panelen Nu eller ett kort **besked** i översta raden.

## Det som står i loggen i dag

En genomgång av alla `logTo`, `logAll`, `logOthers`, `logOutside` och
`answerTo` i koden, sorterad efter vart det tar vägen.

### Rummet

| Vad | Var i koden | Vart |
|---|---|---|
| Rummets beskrivning, det man ser, "Du känner igen rummet" | `here.go`, `Log.room` | Rumskortet (nedan) |
| Mörkret i ett nytt rum | `morker_nytt`, `game.go` | Rumskortet: ett mörkt rum har den texten i stället för det man ser |
| Portarna man hör de andra gå in genom | `atTheGate`, `here.go` | Inträdeskortet (nedan) |

### Kortraderna

| Vad | Var i koden | Vart |
|---|---|---|
| En rad med minikort och rubrik för varje kort | `cardLine`, `spelkort.go` | Bort. Kortet står redan på spelkortet, i raden, som minikort och i Din vandring |

### Rader under vandringen som inte är kort

| Vad | Nyckel och fil | Vart |
|---|---|---|
| Skadan och livet som är kvar | `skada`, `events.go` | Bort: kortet som skadade en säger det, och livet står bland tecknen |
| Segern och guldet efter en varelse | `seger`, `monster.go` | Texten på varelsens kort när den faller, efter `dor` |
| Hur det gick när man fällde varelsen | `du_traffar`, `monster.go` | Samma kort som segern |
| Kartritaren eller brynjan som inte räcker vid flykten | `klass_kartritare_fly`, `brynja_fly` | Texten först på varelsens kort |
| Kastkniven som träffar | `kniv_traff`, `items.go` | Texten på kastknivens kort, som redan kommer |
| Giftet som drycken tar | `drick_gift`, `events.go` | Texten på dryckens kort |
| Sökets fälla | `falla`, `events.go` | Texten först på fällans kort |
| Föremålens guld vid porten | `foremal_guld`, `game.go` | Texten på kortet Ute |
| Guldet som blir kvar där man dör | `guld_kvar_du`, `guld.go` | Texten på dödens kort |
| Ormen som vaknar för den som tog näven | `Texter`, `serpent.go` | Ormkortet, som redan är uppvaknandet för den som drog |
| Källan, när den är utan kortet | `kalla_dricker`, `lattare.go` | Alltid kortet (händelsen finns alltid i data) |
| Slagen mellan vandrare som träffar | `pvp_duell`, `pvp_garden_*`, `pvp_oberedd`, `pvp_bakhall` | Kort `vandrare` med den andras namn, som missarna redan har |
| Den man ville slå har gått | `pvp_borta`, `pvp.go` | Panelen Nu, som ett svar på draget |
| Väggen när draget avgörs | `vagg`, `game.go` | Panelen Nu, som väggen när man väljer draget |
| Fortfarande i källarvalven | `kallare` | Panelen Nu: "I källarvalven, två rundor kvar" |
| Man tvekade | `tvekade` | Panelen Nu tills man väljer nästa drag |
| Källan är redan full | `kalla_full` | Panelen Nu |
| Svaren på draget (`answerTo`) | `game.go` | Panelen Nu, som i dag |

### De andra och tornet

| Vad | Nyckel och fil | Vart |
|---|---|---|
| Någon ansluter, lämnar eller kommer tillbaka | `ansluter`, `lamnar`, `atervander`, `game.go` | Besked i översta raden, vid prickarna |
| Tornet tar någon annans steg, och lämnar tillbaka dem | `AI.TarOver`, `AI.Tillbaka`, `takeover.go` | Besked; pricken har redan märket |
| Du har kommit tillbaka | `tillbaka`, `game.go` | Kortet Tornet tar dina steg, som redan kommer |
| Sent till vandringen | `sen_ankomst`, `game.go` | Inträdeskortet |
| Tornet stängs snart om ingen gör något | `warning`, `activity.go` | Besked som står kvar tills någon gör något |
| Tornet stängs | `stanger`, `host.go` | Raden för anslutningen (`#conn`), som `stangt` |
| Solnedgången för den som inte får det stora kortet | `solnedgang`, `game.go` | Det stora kortet för alla, också de som är ute |

### Klassvalet, lobbyn och slutet

| Vad | Nyckel och fil | Vart |
|---|---|---|
| Klassen man fick | `classLine`, `game.go` | Inträdeskortet |
| Synligheten första gången | `visibilityKey`, `game.go` | Inträdeskortet, första gången |
| Klassen är redan tagen | `klass_upptagen`, `classes.go` | Besked (byggt så i stället för text på klasskortet) |
| Tornet valde klass åt en | `klass_slump`, `classes.go` | Inträdeskortet |
| Rösterna | `rosterna.go` | Lobbyn, som redan har raderna (`lobbyLine`) |
| Nytt torn, och varför | `nytt_torn`, `toLobby` | Lobbyn |
| Platsen i slutet | `plats_du`, `game.go` | Bort: placeringen står i slutet |
| Lådan i slutet med loggen | `logg_slut`, `web/app.js` | Bort: slutet har placeringen, berättelsen och Din vandring |

### De som är ute eller döda

Den som har kommit ut eller dött får i dag tornet som rader: ljuden genom
väggarna, solnedgången och händelserna för alla (`soundCard`, `lineCard`
och `logOutside` för den som inte är `statusIn`). Utan loggen får de bara
det som gäller alla: de stora korten (uppvaknandet, solen, porten som
stängs), beskeden och när någon annan kommer ut. Ljuden genom väggarna
hör de inte längre; de står inte i tornet.

## Rumskortet

Rummet har ingen annan plats än loggen, och det är det enda som säger vad
som finns i rummet. Det blir ett eget kort, **rumskortet**, som ligger
uppvänt där loggen står i dag: nere till vänster på kartan på datorn och
under kartan på telefonen.

- Det har ingen bild och ingen rubrik, bara texten: beskrivningen när
  rummet är nytt och det man ser, eller "Du känner igen rummet" och den
  korta beskrivningen.
- Det byts när man går in i ett nytt rum, och ändras när det man ser
  ändras (en varelse faller, någon kommer in). Det som är borta står inte
  kvar, och blir ett känt rum tomt står det att man känner igen det. Det
  finns bara ett: det rum man står i.
- På telefonen är det hopfällt till första meningen, och ett tryck visar
  hela, som kortvisningen.
- Rumskortet står inte i Din vandring; rundans kort säger vad som hände.

## Inträdeskortet

Rubriken Vandringen börjar och det första rumsblocket blir ett stort
kort mitt på kartan när vandringen börjar, **inträdeskortet**, som
uppvaknandet: klassen man fick (och att tornet valde den), porten man
kliver in genom, portarna man hör de andra gå in genom och, första
gången, synligheten. Det står först i Din vandring.

## Beskeden

Det som handlar om de andra eller om tornet, och inte är ett kort, blir
ett **besked**: en kort rad i översta raden, vid prickarna, som står i
några sekunder och sedan tonar bort. Tornet som stängs snart står kvar
tills någon gör något. Beskeden står inte i Din vandring.

## Lådan

Knappen Loggen (L) heter Din vandring och öppnar lådan med Din vandring,
som i dag under vandringen. I lobbyn och i slutet finns ingen knapp:
lobbyn har sina rader och slutet sin krönika.

## Skärmläsaren

Loggen är i dag den del av sidan som en skärmläsare läser upp
(`aria-live`). I stället får sidan en dold ruta som läser upp rundans
kort, rubrik och text, rumskortet när man går in i ett nytt rum och
beskeden.

## Steg

Alla sex stegen är byggda 2026-12-13, med en commit för varje.

1. **Raderna blir kort.** Det som stod under vandringen som rader, utom
   rummet, är text på kortet det hör till (`prefaceCard` i `spelkort.go`
   för det som står först på nästa kort). Väggen, att man tvekade, den
   som har gått och den fulla källan står i panelen Nu under nästa runda
   (`answerNext`), och källarvalven så länge man är kvar.
2. **Beskeden** (`noticeMsg` i `game.go`, `Besked` i `web/app.js`), och
   solen som stort kort också för dem som är ute eller döda
   (`bigCardAll`).
3. **Inträdeskortet** (`entryCard` i `here.go`), runda 0 i Din vandring.
   Att klassen redan är tagen blev ett besked i stället för text på
   klasskortet.
4. **Rumskortet** (`Rumskort` i `web/app.js`), med `nu` för allt man ser
   när man står kvar och `darkRoom` för mörkret.
5. **Loggen togs bort**: `Log`, `#log`, kortraderna (`cardLine`) och
   meddelandet `log`; svaren är meddelandet `svar`, och lobbyns rader är
   besked. Lådan är Din vandring och finns bara under vandringen.
   Skärmläsaren läser rumskortet, spelkorten och beskeden, som har
   `aria-live`. Protokollnumret är 2.
6. **Proven**: robotarna skriver korten (`▣`), rumskortet (`▢`),
   beskeden (`»`) och svaren (`…`), och webbläsarprovet letar efter
   rumskortet och minikorten på spelkortet. Provspelet står i
   provspel/provspel-2026-12-13-5.md.

## Kvar att prova med människor

- Om rumskortet räcker för att veta var man är, och om ändringen som står
  en stund under det syns.
- Om beskeden överst syns, och om de är för många när många kommer och
  går.
- Om man saknar loggen för att läsa om vad som hände; Din vandring är
  det enda stället.

## Att bestämma

| Fråga | Förslag |
|---|---|
| Rummet som rumskort där loggen står, eller som en del av spelkortet? | Rumskort: rummet gäller så länge man står där, korten bara en runda |
| Rumskortet med bild (ett motiv för rummets sort)? | Nej, bara text; rummen har inga namn och beskrivningen är bilden |
| Inträdeskortet som stort kort mitt på kartan? | Ja |
| Andras händelser som besked, eller inte alls (prickarna visar dem)? | Besked, eftersom prickarna inte säger att någon lämnade |
| Ska de som är ute eller döda höra ljuden genom väggarna? | Nej |
| Lådan: Din vandring under vandringen, ingen låda i lobbyn och slutet? | Ja |
| Skadan som egen rad, eller bara på kortet som skadade? | Bara på kortet |
