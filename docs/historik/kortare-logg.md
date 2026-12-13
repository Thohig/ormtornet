# En kortare logg

> **Historik.** Loggen togs bort 2026-12-13, samma dag som det här
> byggdes ([../utan-loggen.md](../utan-loggen.md)). Resten av dokumentet
> beskriver förslaget som det var.

Förslag 2026-12-13, efter att användaren bad om förslag för att minska
mängden information i loggen. Alla åtta valdes.

## Läget före

En vandrare fick ungefär 100 rader i en vandring på 12 rundor
(robotarnas logg, utan rumsblocken). Omkring 40 procent av raderna, och
mer än hälften av texten, kom före och efter själva vandringen: lobbyn,
klassvalet och den sista rundan. Det mesta av det står redan någon
annanstans på skärmen.

## Förslagen

1. **Raderna som prickarna och skärmarna redan säger** tas bort: "X är
   redo", "Du väntar på de andra vid porten", "Tryck Enter när du är redo
   …" och "Tornet frågar vem du är". Bara raden om nedräkningen står
   kvar.
2. **AI-vandrarna i lobbyn** får inga rader. De kommer och går när
   människor kommer, och prickarna visar dem.
3. **"Svårighet: Normal. Du har 7 liv."** tas bort. Alla torn har samma
   svårighet, och livet står bland tecknen.
4. **Klassvalet blir en rad**: "Du är ormtjusaren. Med dig går
   örtkvinnan, lyktbäraren och legoknekten." Det klassen gör står på
   klasskortet.
5. **Texten om synligheten** visas bara första gången i webbläsaren. Den
   står också i boken.
6. **Solens rader** tas bort, utom "3 rundor kvar. Skynda er ut!".
   Solmätaren visar resten.
7. **Slutet står på slutskärmen.** Placeringen, vinnaren, avslöjandet och
   "Tryck Enter för en vandring till" står inte i loggen; där står en rad
   om hur det gick för en själv.
8. **En ny logg för varje vandring.** Med En vandring till börjar loggen
   om; den förra vandringen finns i krönikan.

## Stegen

1. Förslag 1–3: lobbyn och starten. *Byggt 2026-12-13.*
2. Förslag 4–5: klassvalet och synligheten. *Byggt 2026-12-13.* Raden
   "Tornet frågar vem du är" försvann här, och `du` i `klasser.json`,
   klassens styrka i andra person, behövs inte längre. Synligheten skickas
   med en nyckel (`forsta` i `logMsg`), och spelarsidan visar den bara om
   nyckeln inte finns i webbläsaren (`seenOnce` i `web/app.js`).
3. Förslag 6: solen. *Byggt 2026-12-13.* Också solen i det första
   rumsblocket ("Solen står 8 handsbredder över horisonten") försvann.
   "Tornet känner att det blir tomt. Solen sjunker fortare nu." står kvar,
   eftersom solmätaren inte säger varför.
4. Förslag 7–8: slutet och en ny logg för varje vandring. *Byggt
   2026-12-13.* I loggen står solnedgången, "Mörkret sluter sig om dig"
   för den som blev kvar och ens placering. Vinnaren, de andra som blev
   kvar, epilogen och "Tryck Enter för en vandring till" står bara på
   slutskärmen. Det nya tornet skickar tillståndet före raden "Ett nytt
   torn reser sig ur dimman", och spelarsidan tömmer loggen när en grupp
   för lobbyn börjar efter en annan grupp (`group` i `web/app.js`).

## Efteråt

Robotarna fick 60 rader i stället för 105 för två vandringar. Den som
har spelat förut ser inte heller texten om synligheten.
