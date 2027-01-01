# Ändringar

Det som har ändrats i spelet, nyast först. README beskriver hur allt
fungerar. Här står vad som är nytt och vad det betyder för den som
spelar.

## 2027-01-01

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
