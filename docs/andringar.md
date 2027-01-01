# Ändringar

Det som har ändrats i spelet, nyast först. README beskriver hur allt
fungerar. Här står vad som är nytt och vad det betyder för den som
spelar.

## 2027-01-01

### Tjuvormen har en egen figur

- Tjuvormen är svart med roströd sicksack på ryggen, har ett mynt i munnen, ett
  halsband och en hög guld i ringarna. Den lånar inte längre ormynglets
  figur. När den dör tappar den myntet.

### Brunnen, altaret, ässjan och trappan är byggda på nytt

- De fyra möblerna är byggda i Blender av stenblock, med rep och hink på
  brunnen, duk och ljus på altaret, glöd och kåpa på ässjan och ett räcke
  på trappan. De står på samma platser som förut.

### Damm när en varelse dyker upp

- Damm och grus yr upp kring en varelse som dyker upp, så att ögonblicket
  syns. Den som har bett datorn om mindre rörelse slipper det.

### En ny guldhög i skattkammaren

- Högen har tunna mynt, en krona, bägare och ädelstenar, och mynt har
  rullat ut på golvet. Den är byggd i Blender (`modeller/rummen/bygg.py`).
- Formen för vandraren bakom högen ligger bredvid figuren i kammaren, så
  att den inte ligger över ormen.

### Figurerna är ljusare

- Vandrarna och varelserna har ett svagt ljus från kamerans håll, så att
  kläder och färger syns. Tornet är lika mörkt som förut.

### Skiss: fem förslag på grafiken

- `docs/skisser/grafik/` visar ljusare figurer, en egen tjuvorm, en ny
  guldhög, möbler ur Blender och varelser som syns bättre när de dyker
  upp, bredvid dagens. Inget av det är med i spelet.

### Större figurer på kartan

- Vandrarna och varelserna är 1,35 gånger större, så att de syns bättre
  mot rummet, mest på telefonen. Socklarna är 1,15 gånger större.
- Den fjärde vandraren står längre ut mot östra muren och skymmer inte
  längre varelsen, ormens huvud eller de dragna korten i skattkammaren.
  Den sjätte har flyttat lite bakåt för att ge plats.

### Dörrarna lyser i stället för pilarna

- Pilarna vid dörrarna är borta. Dörrarna ur rummet lyser på golvet, och
  man klickar eller trycker på dörren eller på rummet bakom för att gå.
- Den valda dörren lyser i ens färg. I mörkret lyser det svagt vid varje
  vägg.
- Piltangenterna fungerar som förut. Frågetecknet säger vilken som går åt
  vilket håll på kartan.

### Ormen i skattkammaren har fått en ny gestalt

- Ormen på guldhögen är gammal och ärrad, med fjäll, mossa, mynt som har
  fastnat i skinnet och ett blint öga. Den rör sig som förut, och glipar
  nu med ögat som ser.
- Den är byggd i Blender med `modeller/ormen/bygg.py`, som också har fyra
  andra varianter (`VALD` väljer vilken som är med).

### Nya bilder på alla spelkort, och nya ikoner

- Alla 99 motiv är omritade: samma saker som förut, men större och med
  kraftigare kant, skugga och glans, så att de syns bättre, också som
  minikort. Klasskorten och föremålskorten har samma bilder.
- Ormen vaknar visar ormens huvud i mörkret i stället för bara två ögon.
  Döden har en dödskalle bredvid den släckta facklan.
- Ikonerna bland tecknen (liv, skatt, Kraft, Försvar och drycker) och
  döden har grövre former. Skatten är ett stort mynt i stället för en
  stapel.
- Motiven är `.svg`-filer i `modeller/kort/`, att ändra i Inkscape.
  `verktyg/rensa-motiv.py` gör `web/kortmotiv.js` av dem, och ett test
  säger till om ett motiv saknas.

### Dokumentet om Blender stämmer

Bara dokumenten är ändrade, inte spelet.

- [blender.md](blender.md) sa att inget var byggt. Nu står överst vad som
  kommer ur Blender (klasserna, varelserna, introt och trailern) och vad
  som fortfarande ritas i kod (ormen, inredningen, fällorna och
  spelkortens bilder).

### Pilgrimen har Försvar 4

- Pilgrimen hade Försvar 3 och var den svagaste klassen. Med Försvar 4
  vinner hen 23 % med fyra AI-spelare (20 % förut) och 16 % med sex
  (13 %), och ligger bland de andra.
- Hen dör nu minst av alla, 8 % mot 15 % förut med fyra.
- Regelversionen är fortfarande 6, som fick sin dag i dag med tjuvormen.

Mätt på samma frön som tjuvormen; tabellerna står i
[att-gora.md](att-gora.md).

### En ny varelse: tjuvormen

- Något smalt och svart med guld i munnen. Den skadar aldrig: träffar den
  tar den upp till 15 guld ur väskan och flyr genom en dörr i slutet av
  rundan. Den som står där får veta åt vilket håll.
- Den som fäller den får allt den har tagit, också från andra, och 10 guld
  till. Den som inte bär guld låter den vara.
- Den går aldrig in i portrummen eller kammaren, som de andra varelserna.
- AI-spelarna jagar den när de har blivit bestulna och ser den i rummet
  bredvid.
- Den har ett eget spelkort, står i boken och i guldboken, och lånar
  ynglets figur på kartan, mörkare.
- En fälld varelse "ligger på golvet och rör sig inte". Förut stod det
  "ligger fälld", som blev fel för "det smala svarta".
- Regelversionen är nu 6, så rekorden i annalerna från i går och förut
  märks äldre regler.

Mätt på samma frön före och efter, tre gånger 3000 vandringar med fyra och
sex AI-spelare. Andelen som kommer ut med skatt ändras högst en halv
procentenhet, och ingen klass vinner mer än en enhet mer eller mindre. Var
tionde vandrare blir bestulen. Något färre dör, 15 % mot 17 % med fyra.

Steg 3 och 4 i [fem-ideer.md](fem-ideer.md).

### Varje vandrare har en egen form

- Vandrarna skiljs åt med en form vid sidan av färgen: cirkel, triangel,
  fyrkant, romb, stjärna, plus, halvmåne och timglas. Den som inte ser
  skillnad på färgerna kan nu se vem som är vem.
- Formen står vid namnet i salen och lobbyn, under lyktorna, i översta
  raden, på placeringen i slutet och i reprisen. Den är fylld när man är
  redo eller har valt drag, streckad när man är ute och överkryssad när
  man är död.
- På kartan ligger formen på golvet framför figuren.
- Lägesprovet kräver att alla åtta går att skilja åt utan färg i
  prickarnas storlek.

Steg 1 och 2 i [fem-ideer.md](fem-ideer.md).

### Utläggningsskriptet på servern är uppdaterat

- Skriptet på servern var från 2026-12-23 och väntade 15 sekunder på en ny
  version. Nu är det samma som `deploy/ormtornet-deploy` och väntar 60.
  Det gäller från nästa utläggning. Ingen omstart behövdes.
- Tjänstefilen på servern var redan samma som i repot.
- Den gamla kopian av skriptet på servern är borttagen. Samma version finns
  i git (8e16d5a).

Gjort efter ägarens klartecken.

### I källarvalven står inte "Välj ditt drag"

- Den som har fallit ner i källarvalven kan inte välja något, men panelen
  sa ändå "Välj ditt drag". Nu står bara hur länge man letar sig fram.
- Hittat av webbläsarprovet, som själv försökte välja ett drag där på den
  stora datorn och räknade det som fyra fel. Det väntar nu ut valven.

### Klasserna mätta igen

- Nya tabeller i [att-gora.md](att-gora.md), efter Kartritarens och
  Örtkvinnans Kraft 1: 9000 vandringar med fyra AI-spelare och 9000 med
  sex. Klasserna vinner 21–28 % med fyra och 14–19 % med sex, och
  Pilgrimen är sist.
- Tre mildringar av Pilgrimen är mätta. Försvar 4 eller Kraft 1 gör hen
  jämn med de andra; en dryck till hjälper inte. Inget är ändrat i
  spelet.

Steg 8 i [att-gora-i-steg.md](att-gora-i-steg.md).

### Webbläsarprovet klarar en belastad dator

Bara provet är ändrat, inte spelet.

- **Orsaken:** rundorna var åtta sekunder. Bromsas sidorna hinner de ta
  slut innan provet har valt något, och vandringen är över mitt i en
  kontroll. Med åtta gångers broms valde telefonen ett enda drag på hela
  vandringen, och med sexton kom falska fynd.
- Rundorna är nu 20 sekunder, men går vidare så fort alla har valt. Att
  Redo eller nuet saknas räknas bara medan lobbyn eller vandringen pågår.
  Provet ger upp när vandringen har stått stilla i två minuter, inte
  efter fem minuter.
- `BROMSA=8` framför kommandot gör sidorna åtta gånger långsammare. Provet
  är grönt med 1, 8 och 16, och telefonen väljer åtta drag i alla tre.
- De tre gamla fynden kom aldrig fram exakt som de stod. Att nuet saknades
  och att fem minuter inte räckte kan de nya reglerna inte längre ge av
  bara tröghet. Det tredje, kortvisningen som låg över en knapp, hade
  redan en regel för att vandringen tar slut.
- I WebKit på engelska klagade provet på språkknappen när den stod på samma
  rad som ett besked. Det är rättat.

Steg 7 i [att-gora-i-steg.md](att-gora-i-steg.md).

### Molnprovet med 20 torn, och när det är fullt

Kört på den egna datorn, aldrig mot servern. Inget i spelet ändras.

| Prov | Utfall |
|---|---|
| 20 torn | 20 vandringar klara, inga misstänkta rader, högst 410 MB |
| 20 torn och 8 kliv in, plats för 30 | alla 8 kom in, 22 vandringar klara |
| 20 torn och 8 kliv in, plats för 20 | alla 8 fick svaret att det är fullt, och de 20 vandringarna blev klara |

- Molnprovet har valet `--fullt 1`, då varje kliv in ska få svaret att
  det är fullt.
- Två körningar bröts först, och det var provets fel: en robot låtsas
  ibland vara borta i upp till 30 sekunder, och med `-autostopp 15s` hann
  tornet stänga. Anvisningarna säger nu 45 sekunder.

Steg 6 i [att-gora-i-steg.md](att-gora-i-steg.md).

### Mobilvyn provad i Safari

- I lobbyn på telefonen låg texten man rullade bakom ljudet och
  språkvalet överst. Nu försvinner den under raden.
- Är skivan uppe räcker ett tryck på frågetecknet, eller någon annan knapp
  utanför skivan. Förut fällde det första trycket bara ned skivan.
- Båda hittades i riktiga Safari, i simulatorn för iPhone
  ([provspel-2027-01-01.md](provspel/provspel-2027-01-01.md)). Resten av
  vägen från introt till nästa lobby fungerade.

Steg 5 i [att-gora-i-steg.md](att-gora-i-steg.md).

### Proven i Safaris motor, och Enter efter musikknappen

- Hade man klickat på musikknappen i lobbyn slog Enter av eller på musiken
  igen i stället för att vara Redo. Nu gäller samma sak som för andra
  knappar. Hittat av lägesprovet i Chromium.
- Webbläsarprovet och lägesprovet tar en webbläsare som sista val:
  `chromium` (förval), `firefox` eller `webkit`, Safaris motor. Båda är
  gröna i Chromium och WebKit. Firefox från Playwright startar inte på
  utvecklingsdatorn, så där är inget kört.
- Ligger spelkortet över en pil mäts det en gång till innan det räknas som
  ett fynd: kartan glider efter draget, och raden krymper strax efter.

Steg 4 i [att-gora-i-steg.md](att-gora-i-steg.md).

### Fyra pekknappar står två och två

- När fyra pekknappar syns på telefonen samtidigt, som när man kan dra
  tillbaka någon vid kistan med en dryck i väskan, låg den översta på en
  pil vid en dörr. Nu står de två och två.
- Hittat av lägesprovet, som nu också provar pekknapparna som bara kommer i
  vissa rum, raden med spelkort som krymper, guldljuset när kammaren
  flyttar och ljuden efter en omladdning. Resten fungerade. Ett nytt test
  visar att en varelse kan gå in i kistans rum.

Steg 3 i [att-gora-i-steg.md](att-gora-i-steg.md).

### Klasskortet läggs undan, och Dina steg igen syns

- Klasskortet man öppnar bland tecknen läggs undan när man väljer ett
  drag och när ett kort från tornet kommer. Förut höll det tillbaka
  korten i upp till tolv sekunder. De stora korten från tornet, som en
  port som stängs, står kvar sin tid.
- Har tornet styrt ens steg för att man stod still står kortet Dina steg
  igen nu bland rundans kort när man väljer ett drag. I ett torn med bara
  AI-spelare syntes det aldrig.

Steg 2 i [att-gora-i-steg.md](att-gora-i-steg.md).

### Pilarna vid dörrarna ligger inte över varandra

- På telefonen kunde två pilar hamna en punkt över varandra i ett rum med
  två dörrar mitt emot varandra, när kartan var utzoomad. De flyttas nu
  isär tills det syns en springa mellan dem.
- Nytt prov, `verktyg/lagesprov.mjs`: påhittade lägen på spelarsidan, som
  sällan kommer i en vanlig vandring. Det första är pilarna i alla slags
  rum på alla zoomnivåer.

Steg 1 i [att-gora-i-steg.md](att-gora-i-steg.md).

### Liggande spelkort på telefonen

- På en telefon ligger rundans spelkort ned under tecknen, över hela
  bredden: bilden och minikorten till vänster, texten till höger. Det
  slutar ovanför pilarna vid dörrarna, som förut kunde täcka texten.
- Zoomen, knappen Karta och minikartan göms medan kortet står uppe. Ett
  tryck på kortet lägger undan det, som förut.
- Datorn är inte ändrad. Webbläsarprovet säger till om kortet och en pil
  ligger över varandra på telefonen.

Steg 2 i [mobilvyns-smasaker.md](mobilvyns-smasaker.md).

### Vandrarens bok utan tangenter

- Boken nämner inte längre tangenter på telefonen. Avsnittet Rundan säger
  där att man trycker på pilen vid en dörr och på knapparna nere till
  höger.
- På datorn står alla tangenterna i Rundan, nu också anfall med A. De
  andra avsnitten, korten i Rummens lek och Gillret säger bara vad man
  gör, och likaså texterna om den torra nischen under vandringen.
- Webbläsarprovets telefon bläddrar genom boken i lobbyn och letar efter
  tangenter.

Steg 1 i [mobilvyns-smasaker.md](mobilvyns-smasaker.md).

Äldre ändringar: [december 2026](andringar/2026-12.md) och
[november 2026](andringar/2026-11.md).
