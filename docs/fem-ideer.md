# Förslag: fem idéer i steg

Förslag 2027-01-01, på ägarens begäran: en plan för de fem idéer som var
värda att överväga i
[ideerna-utvarderade.md](ideerna-utvarderade.md). **Inget är beslutat
eller byggt.** Koden är läst för varje idé.

| | Idé | Steg | Ändrar reglerna |
|---|---|---|---|
| 1 | Symboler för färgblinda | 2 | nej |
| 2 | Spår av tidigare vandringar | 2 | nej |
| 3 | Rum som minns strider | 1 | nej |
| 4 | Tjuvormen | 2 | ja |
| 5 | Märken på väggen | 2 | ja |

Varje steg är en commit, med texter på båda språken, test och en rad i
[andringar.md](andringar.md). Ägaren provar innan nästa steg.

## 1. Symboler för färgblinda

**För spelaren:** varje vandrare får en egen form vid sidan av färgen:
cirkel, triangel, fyrkant, romb, stjärna, kors, halvmåne och sexhörning.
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

## 2. Spår av tidigare vandringar

**För spelaren:** en gång per vandring hittar man ett spår av någon som
verkligen har gått i ett torn förut, på rumskortet: *"Någon har ristat i
väggen: Halvar Tunnfot, legoknekten. Under namnet står ett streck för
varje guldmynt, och det är många."* Den som dog lämnar ett annat spår än
den som kom ut.

- Tornväktaren sparar redan namn, klass, guld och om man kom ut, dog eller
  blev kvar (`outcomePerson` i `utfall.go`). Namnen är de som tornet
  lottar, så inget om den riktiga spelaren visas.
- **Steg 1, tornväktaren:** den skickar med några namn ur de senaste
  vandringarna när ett torn startar, på samma väg som inställningarna
  (`start` i `vaktare.go`). Bara människor, inte AI-spelare.
- **Steg 2, tornet:** ett spår per vandrare i ett nytt rum, tidigast
  runda 3. Finns inga namn, som i det första tornet, syns inget spår.
  Ekona med sina fasta texter är kvar som de är.
- **Viktigt:** valet får inte dra ur vandringens slump. Annars ger samma
  frö inte längre samma torn, och `-spela-om` går sönder. Ett test
  kräver att vandringen blir densamma med och utan namn.
- **Risk:** liten i spelet, men den rör tornväktaren. Den följer med en
  vanlig push, och inget behöver installeras på servern.

## 3. Rum som minns strider

**För spelaren:** kommer man in i ett rum där någon har slagits står det
på rumskortet: *"Golvet är repat, och något mörkt har runnit ner mellan
stenarna."* Man får inte veta vem det var, eller när.

- Tre spår: en strid mot en varelse, en strid mellan vandrare, och någon
  som flydde. Det tyngsta gäller om flera har hänt.
- Rummet minns redan vem som har dött (`fell` i `Room`). Striden läggs
  bredvid, och texten i `hereParts` i `here.go`.
- Den som själv slogs där får inte läsa om sin egen strid. Har någon dött
  i rummet räcker det spåret.
- **Det avslöjar inget nytt om de andra** utöver att någon har varit där,
  som Spåren redan gör.
- **Ett steg**, med tre till fyra texter per spår på båda språken.
- **Risk:** liten. Rumskortet får inte bli för långt på telefonen.

## 4. Tjuvormen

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

## 5. Märken på väggen

**För spelaren:** i ett rum kan man rita ett av tre märken: **fara**,
**skatt** eller **vägen ut**. Den som kommer dit senare ser märket på
rumskortet, men inte vem som ritade det. Det får vara en lögn, och det är
så idén om falska spår (6) kommer med: något eget föremål för det behövs
inte.

- Att rita kostar inget drag, men man har bara tre märken på hela
  vandringen. Ett nytt märke i samma rum ersätter det gamla.
- Tangenten M på datorn och en knapp på telefonen öppnar valet mellan de
  tre. Märket **vägen ut** pekar mot en dörr man väljer.
- **Steg 1:** märkena för människor: reglerna, rumskortet, valet på
  datorn och telefonen, en rad i frågetecknet och boken. Märkena man själv
  har sett står på den egna kartan.
- **Steg 2:** AI-spelarna ritar ibland märken, hälften sanna, så att
  märkena finns också i ett torn med en enda människa. De litar inte själva
  på märken. Mäts som tjuvormen.
- **Risk:** telefonen har redan upp till fyra pekknappar samtidigt. Den
  femte ska inte ligga på en pil, och lägesprovet får kontrollera det.
- **Regelversionen** räknas upp i steg 2 om mätningen visar en skillnad.

## Ordningen

| Ordning | Steg | Varför här |
|---|---|---|
| 1 | Symbolerna, sidan | Hjälper någon direkt och rör inga regler. |
| 2 | Symbolerna, kartan | Gör den första idén hel. |
| 3 | Rum som minns strider | Minst, och rör samma ställe som spåren och märkena. |
| 4 | Spåren, tornväktaren | |
| 5 | Spåren, tornet | |
| 6 | Tjuvormen, reglerna | Mäts ensam, så att märkena inte stör mätningen. |
| 7 | Tjuvormen, mätningen | |
| 8 | Märkena för människor | Störst på skärmen, så den kommer sist. |
| 9 | Märkena för AI-spelarna | |

Rummen får till slut tre nya sorters text på rumskortet: striderna,
spåren och märkena. Därför visas högst en av dem åt gången, i ordningen
märke, spår, strid.

## Att bestämma

Jag bygger efter förslaget i den högra kolumnen om inget annat sägs.

| | Fråga | Förslag |
|---|---|---|
| 1 | Ska formerna alltid synas, eller vara ett val? | Alltid. |
| 2 | Får riktiga vandringars namn synas för andra spelare? De står redan i annalerna. | Ja. |
| 3 | Ska tjuvormen få en egen figur i Blender, eller en mörkare variant av ynglet? | Ynglets figur först, och en egen om varelsen blir kvar. |
| 4 | Ska märkena vara anonyma? | Ja, annars går lögnen inte att använda. |
| 5 | Ska AI-spelarna rita märken? | Ja, i ett eget steg. |
