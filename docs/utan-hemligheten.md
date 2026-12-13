# Utan hemligheten, och sex klasser

Förslag 2026-12-13. Användaren tyckte att elva klasser kanske var för
många och bad om förslag på sex, och sedan om förslag på att ta bort
tornets hemlighet. Båda valdes som de föreslogs.

## Tornets hemlighet

Hemligheten hade två lager:

1. **Tävlingen om ormens namn.** Namnet i tre delar (ristningen, under
   fjällen på en varelse och i kammaren), att viska det med V och bli
   invigd, och det som hörde till: mer guld vid porten och mest för den
   förste invigde, en runda till när solen går ner, dunket som pekar mot
   kammaren, fällorna man känner igen, att lugna ormen i kammaren, delarna
   man tar från den man dödar, varelserna som anfaller den invigde oftare
   och ormen som vaknar lättare.
2. **Tornet som vaknar.** Avslöjandet i fyra nivåer som följer solen,
   ledtrådarna, förklaringarna, varslen, tornet som förändras och
   epilogen "Tornet var ormen …".

Det första lagret togs bort, och det andra står kvar.

**Därför:** tävlingen om namnet krävde mest förklaring (delar, ordning,
viskning, invigning) och gjorde loggen och boken längre. Spelet handlar
om guld, ormen och att komma ut innan solen går ner, och namnet var en
andra tävling åt ett annat håll. Tornet som vaknar kostar ingen
förklaring och ger stämning och tidspress.

Timglaset ger fortfarande en runda till när solen har gått ner
(`portGrace` i `items.go`). Klockslaget, en av tornets händelser, gör
fortfarande nästa näve i kammaren säker (`safeDraw`).

Det som sparas om gamla vandringar har kvar fältet `invigd`; det läses
inte längre.

## Sex klasser

| Sätt att spela | Klass | Ändring |
|---|---|---|
| Strid | Legoknekten | ingen |
| Guld | Tjuven | får Gravplundrarens dubbla guld där någon har dött |
| Överlevnad | Örtkvinnan | ingen |
| Kartan | Kartritaren | ingen |
| Ormen | Ormtjusaren | ingen |
| Utan strid | Pilgrimen | dubbelt så många varsel i stället för ledtrådar om namnet |

Lyktbäraren, Spårfinnaren, Lyssnaren, Gravplundraren och Ormens präst
togs bort. Var och en har en egen roll, och ingen liknar en annan. Med
fler än sex vandrare väljer den sjunde och åttonde fritt bland alla sex.

## Stegen

1. Tävlingen om namnet tas bort: servern, datan på båda språken,
   spelarsidan (viskrutan, tecknen, knappen Viska), boken (avsnittet
   Ormens namn), berättelsen, guldboken, annalerna och robotarna.
   *Byggt 2026-12-13.*
2. Sex klasser: de fem andra tas bort ur servern, datan, AI:ns val,
   bilderna och testerna, Tjuven får den dödes dubbla guld, Pilgrimen
   dubbelt så många varsel, och korten blir lediga igen när alla är
   tagna. *Byggt 2026-12-13.*
3. Simuleringen och balansen (nedan). *Byggt 2026-12-13.*

## Balansen

Simuleringen (`go run . -simulera 3000 -ai 4 -svarighet normal`, och med
`-ai 6`) med de sex klasserna, före ändringarna. Rättvis andel är 25 %
med fyra AI-spelare och 17 % med sex.

| Klass | 4 före | 6 före | 4 efter | 6 efter | Svår 4 före | Svår 4 efter |
| --- | --- | --- | --- | --- | --- | --- |
| Legoknekten | 30 % | 20 % | 26 % | 16 % | 29 % | 25 % |
| Ormtjusaren | 31 % | 19 % | 26 % | 16 % | 29 % | 25 % |
| Tjuven | 25 % | 15 % | 26 % | 17 % | 23 % | 25 % |
| Örtkvinnan | 23 % | 16 % | 24 % | 17 % | 26 % | 26 % |
| Pilgrimen | 22 % | 15 % | 24 % | 15 % | 24 % | 27 % |
| Kartritaren | 20 % | 16 % | 23 % | 19 % | 17 % | 18 % |

"4 efter" är 6000 vandringar, de andra 3000. Ändringarna:

- Legoknekten har inte längre ett liv extra (Kraft 3, Försvar 2).
- Ormtjusaren har Försvar 2 i stället för 3.
- Kartritaren har Försvar 2 i stället för 1.

Provat och inte valt:

- Pilgrimen med Kraft 1: 27–29 % med fyra.
- Kartritaren med en dryck: 26 % med fyra och 23 % med sex.
- Ormtjusaren som tar ett liv när ormen vaknar i stället för Försvar 2:
  30 % med fyra.

På Svår är Kartritaren fortfarande svagast, som i balansen 2026-11-22: med
färre liv väger en dryck mer, och Kartritaren har ingen.
