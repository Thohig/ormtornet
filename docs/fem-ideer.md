# Symbolerna och tjuvormen i steg

Förslag 2027-01-01 om de fem idéer som var värda att överväga i
[ideerna-utvarderade.md](ideerna-utvarderade.md). Ägaren valde samma dag
att bygga två av dem, symbolerna för färgblinda och tjuvormen, och att
**stryka** rum som minns strider, spår av tidigare vandringar och märken
på väggen (med falska spår). Deras planer finns i git (892f744).

Varje steg är en commit, med texter på båda språken, test och en rad i
[andringar.md](andringar.md).

| Steg | | Läge |
|---|---|---|
| 1 | Symbolerna på sidan | byggt 2027-01-01 |
| 2 | Symbolerna på kartan | byggt 2027-01-01 |
| 3 | Tjuvormen: reglerna, texterna och bilden | |
| 4 | Tjuvormen: mätningen | |

## 1. Symboler för färgblinda

**För spelaren:** varje vandrare får en egen form vid sidan av färgen:
cirkel, triangel, fyrkant, romb, stjärna, plus, halvmåne och timglas.
(Sexhörningen i förslaget gick inte att skilja från cirkeln i prickarnas
storlek.)
Formen står alltid där; det finns inget läge att slå på, så alla kan säga
"den med stjärnan" till varandra.

- **Steg 1, sidan:** formen framför namnet i salen, lobbyn, prickarna,
  krönikan och reprisen, och på punkterna i reprisens karta. Färgerna står
  på ett enda ställe i dag (`PLAYER_COLORS` i `web/map.js`), och formerna
  läggs bredvid. Prickarna är fyllda när man har valt: det gäller formen.
- **Steg 2, kartan:** formen på golvet under figuren
  (`klient/src/karta.ts`), så att två i samma rum går att skilja åt. Den
  egna ringen och ljuset är kvar.
- **Prov:** lägesprovet ritar åtta vandrare i gråskala, och alla åtta
  former ska gå att skilja åt på datorn och telefonen.
- **Risk:** liten. Formerna måste synas i prickarnas storlek.

## 2. Tjuvormen

**För spelaren:** *något smalt och svart med guld i munnen.* Den tar 15
guld i stället för liv när den träffar, och flyr sedan genom en dörr.
Rumskortet säger vilken. Hinner man ikapp och fäller den får man allt den
har tagit, också från andra, och lite till.

- **Regeln:** två nya värden på varelsen i `data/monster.json`, hur mycket
  den stjäl och att den flyr. Den som inte bär guld anfaller den aldrig,
  så den är ofarlig i början och farligast när man är på väg ut.
- Koden ändras i `duel`, `freeAttack` och `defeat` i `monster.go`.
  Flykten använder samma steg som när varelser vandrar. Kan den inte fly
  stannar den och slåss.
- Förslag till värden: liv 3, Kraft 2, Försvar 2, lynne 75, 10 guld eget,
  ovanligare än ynglet.
- **Steg 1:** reglerna, texterna, kortbilden, boken och AI-spelarna, som
  ska jaga den bara när den är i rummet intill. Regelversionen räknas upp.
- **Steg 2, mätningen:** samma frön före och efter, tre gånger 3000
  vandringar med fyra och sex AI-spelare. Andelen som kommer ut med skatt
  får ändras högst två procentenheter, och ingen klass mer än två.
  Annars justeras värdena.
- **Risk:** störst av de fem för balansen. Den kan kännas orättvis om den
  tar guld precis vid porten, så den går aldrig in i portrummen, som andra
  varelser.

## Besluten

- Formerna syns alltid; det finns inget val.
- Tjuvormen lånar ynglets figur, mörkare, till att börja med. En egen
  figur i Blender om varelsen blir kvar.
