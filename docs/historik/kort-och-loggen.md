# Korten och loggen

> **Historik.** Loggen togs bort 2026-12-13, samma dag som det här
> byggdes ([../utan-loggen.md](../utan-loggen.md)). Kortraderna finns
> inte längre. Resten av dokumentet beskriver förslaget som det var.

Förslag 2026-12-13. Allt är byggt; steg 5 provspelades med robotarna (inga misstänkta texter på svenska eller engelska) och webbläsarprovet (inga fynd); inledningen till ekot togs bort redan i steg 1, eftersom rubriken Ett eko säger det.

En text som står på ett spelkort behöver inte stå i loggen också. Ett
exempel är ekot vid nivåbytet: kortet Tornet förändras har raden om
nivåbytet och ekot, och loggen har samma rader en gång till.

## I dag

En genomgång av koden hittade drygt trettio ställen där samma text, eller
nästan samma, både går till loggen (`logTo`, `logAll`) och läggs på ett kort.
De faller i tre grupper.

**A. Kort som stannar i Din vandring** (`addCard`, `endCard`). Det gäller
fällorna, striderna, varelsen som faller, det fria slaget, guldet,
drycken, källan, källarvalven, döden, ute, förbannelsen, föremålet som
vänder, näven, striden mellan vandrare, tornets händelser, ormens blick,
Tornet drar tillbaka och kistan. Texten är densamma i loggen och på kortet.

**B. Kort som bara visas en stund** (`sendCard`, `bigCardInside`,
uppvaknandet). Det gäller varslet, timglaset, porten som stängs, solen som
går ner, solen som nästan är nere och ormen som vaknar. Efteråt finns
texten bara i loggen. Ekot är det enda kortet i gruppen som också läggs i
Din vandring.

**C. Där loggen säger mer än kortet.**
- Föremålen: loggen säger hur man hittade dem, under en sten eller i en
  nisch, och kortet har namnet och beskrivningen.
- Fogningen av två föremål.
- Fjällamuletten som tar en fälla.
- Skaderaden efter en fälla.
- Segerraden med guldet när en varelse faller.
- Tjuvens extra guld.
- Varningen innan en port stängs.
- Inledningen till ekot (`eko_intro`).

Tre saker hänger på loggraderna i dag:
- **Minikorten i loggen.** `Log.mark` i `web/app.js` sätter ett minikort
  framför en loggrad som har exakt samma text som kortet.
- **Telefonen.** Den visar bara det första kortet stort och de andra som
  små minikort. Kort från äldre rundor som väntar visas aldrig, och ska i
  stället stå kvar som minikort i loggen.
- **Lådan med hela loggen**, och robotarna. `lyssna` i
  `verktyg/provspelare.mjs` läser riktningar ur loggraderna. Några tester
  kräver också raderna: varslet, ekot, ormens blick, tjuvens guld och
  solvarningen.

Ingenting annat läser loggen. Krönikan, guldboken, berättelsen och Din
vandring har egna källor.

## Förslaget

1. **En kortrad i stället för texten.** När en text står på ett kort
   skickar tornet en kort rad till loggen, med ett minikort och kortets
   rubrik, i stället för hela texten. Ett exempel är "▣ Ett varsel". Ett
   klick öppnar kortet stort, som minikorten gör i dag. Rundan i loggen
   blir kortare, och lådan visar fortfarande allt som hänt. På telefonen
   finns kort som aldrig hann visas kvar som rader att klicka på. Raden
   får ett eget läge (`kort`) i loggmeddelandet, så att `Log.mark` inte
   längre behöver jämföra texter.
2. **Grupp B kommer med i Din vandring.** Varslet, timglaset, porten, solen
   och uppvaknandet läggs i rundan som ekot (`journeyCard`). Då går inget
   förlorat när loggraden blir en kortrad.
3. **Det loggen säger mer står kvar.** Skaderaden, segerraden, tjuvens
   guld och portens varning står kvar i loggen som i dag. Föremålens "hur
   man hittade" och fogningen flyttar upp på kortet, ovanför
   beskrivningen. `eko_intro` står överst på ekots kort.
4. **Rumsblocket ändras inte.** Där finns redan ingen dubblett: varelsen
   som dyker upp står i rumsblocket och på kortet med avsikt.
5. **Robotarna och testerna.** `lyssna` läser riktningarna ur korten i
   stället för ur loggen. Testerna som kräver loggrader får kräva kortet
   i stället. Textkontrollen går redan igenom korten.

## Stegen

1. Kortraden i loggen, med ett läge i loggmeddelandet och rubriken från
   kortet. Börja med ekot och varslet.
2. Grupp B i Din vandring.
3. Resten av grupp A, med testerna och robotarna.
4. Grupp C: föremålens och fogningens text och `eko_intro` på korten.
5. Provspelet med robotarna och webbläsarprovet på dator och telefon.

## Att bestämma

| | Fråga | Förslag |
|---|---|---|
| 1 | Kortrad med rubrik, eller ingen rad alls? | En kortrad. Utan den finns inget i lådan, och telefonen tappar kort som aldrig visades. |
| 2 | Gäller det också de tre stora korten: porten, solen och uppvaknandet? | Ja, med en kortrad som de andra. |
| 3 | Ska rundans rader på rundkortet (`sam_*`) också kortas, där de säger samma sak som loggen med andra ord? | Nej, inte nu. De är en sammanfattning, inte en dubblett. |
| 4 | Ska de som står bredvid, i samma rum, också få en kortrad, eller behålla sin text? | Behålla texten. De får inget kort. |
