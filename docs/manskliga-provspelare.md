# Provspelare som spelar mer som människor

Förslag 2026-12-13. Allt är byggt samma dag; provspelet står i
docs/provspel/provspel-2026-12-13.md.

## Varför

Robotarna i `verktyg/provspelare.mjs` letar efter trasiga texter och
ovanliga lägen. Men de spelar inte som människor:

- De svarar inom en halv sekund varje runda, och de missar aldrig en runda.
- De går aldrig ifrån tornet och kommer aldrig tillbaka. De byter aldrig
  språk och lämnar aldrig slutet med Till salen.
- Alla spelar likadant:
  - De går mot mitten och kammaren.
  - De tar en näve högst två gånger.
  - De går ut vid 40 guld.
- De lyssnar inte. Andetagen, skriket, källan och nävarna står i loggen,
  men robotarna läser bara kartan.
- De trycker aldrig fel. De går aldrig mot en vägg och aldrig tomhänta mot
  en port, så frågan om den tomma porten provas aldrig.
- Med `ORMTORNET_ANTAL=2` måste alla startas samtidigt, och då hamnar
  ingen sent i ett torn.

Därför provas aldrig det människor ofta råkar ut för:
- att AI:n tar över efter två stilla rundor (`takeover.go`),
- att man får tillbaka vandraren,
- att ett torn med en tom sal stängs,
- att språket byts mitt i en vandring (`tvasprak.go`),
- att någon kommer in under vandringen.

Flera av de nya händelserna, till exempel Tornet drar tillbaka och källan,
kom inte heller med i robotarnas vandringar.

## Förslaget, i fyra steg

### Steg 1: lynnen

Varje robot får ett lynne. Det står efter namnet (`Alva:girig`) eller i
`ORMTORNET_LYNNE`, och annars slumpas det. Lynnet avgör vandringen:

| Lynne | Spelar så här |
|---|---|
| försiktig | går ut tidigt och dricker vid halva livet |
| girig | tar en näve tills ormen nästan vaknar och stannar länge |
| nyfiken | söker i varje rum och går efter allt den hör |
| vild | slåss, anfaller andra och drar tillbaka (T) den som gick ut |
| vilsen | går ofta fel, mot väggar och tillbaka |

Alla lynnen lyssnar på loggen och går mot det den beskriver: andetagen,
skriket, källan, en näve, den varma vägen och gången. Riktningen läses i
tillståndet där den finns, och annars ur texten.

### Steg 2: tiden och felstegen

- Tiden före ett drag blir som en människas: oftast 2–8 sekunder och
  ibland nästan hela turtiden.
- Några få gånger hinner roboten inte alls.
- Ibland ändrar den sitt drag innan rundan är slut.
- Ibland trycker den fel: mot en vägg, mot porten utan guld eller i ett
  rum som redan är genomsökt. Tornet ska då svara utan att rundan går
  förlorad.
- I klassvalet tar den ibland tid på sig, så att tidsgränsen väljer åt
  den.

### Steg 3: frånvaro och språk

Med en liten chans per vandring gör roboten något av det här:

- Den står still i två rundor. Då ska AI:n ta över, och roboten tar
  tillbaka vandraren med nästa drag.
- Den stänger förbindelsen och ansluter igen med samma länk efter några
  rundor, eller kommer aldrig tillbaka.
- Den byter språk mitt i vandringen. Texterna efter bytet kontrolleras
  på det nya språket.
- I slutet går den Till salen i stället för En vandring till.

En ny flagga, `ORMTORNET_SEN=<sekunder>`, låter en robot komma in efter
att vandringen har börjat.

Roboten skriver en rad om allt detta, till exempel `FRÅNVARO ... TAR
TILLBAKA` eller `SPRÅK sv -> en`, så att det syns i loggen om det gick
rätt.

### Steg 4: vad robotarna såg

Efter varje vandring skriver roboten en rad `SÅG` med:
- spelkorten,
- händelserna,
- tillstånden,
- föremålen,
- kombinationerna,
- om den nådde kammaren och hur den kom ut.

Ett litet skript, `verktyg/provsammanfattning.mjs`, räknar ihop raderna
ur loggen. Det visar vad som aldrig syntes, så att man vet vad som inte
är provat.

Sist kör jag robotarna med alla lynnen, på båda språken, och skriver ett
provspel i `docs/provspel-<datum>.md`.

## Att bestämma

1. Ska robotarna bara hitta fel, eller också spela som underlag för
   balansen? Det andra kräver många fler vandringar, och simuleringen i
   Go gör det redan snabbare. Jag föreslår att de bara hittar fel.
2. Steg 2 gör provet långsammare. Med turtiden 15 sekunder tar en vandring
   några minuter i stället för under en minut. Flaggan `ORMTORNET_TAKT`
   skulle välja mellan snabb (som i dag) och mänsklig, med snabb som
   förval i README:s exempel.
3. Ska `verktyg/molnprov.mjs` också få lynnena? Jag föreslår att det inte
   ska det, för molnprovet mäter minnet och processortiden.

## Stegen

Alla fyra är byggda 2026-12-13, med svaren i Att bestämma: robotarna
letar bara efter fel, den snabba takten är förval (`ORMTORNET_TAKT`), och
molnprovet har inga lynnen.

1. Lynnena och att lyssna (`LYNNEN`, `lyssna` och raden `HÖR` i
   `verktyg/provspelare.mjs`).
2. Tiden och felstegen (`tankeTid`, `felsteg`, `ORMTORNET_TAKT`).
3. Frånvaron, språket, Till salen och att komma sent (`planera`,
   `gorFranvaro`, `salen`, `ORMTORNET_FRANVARO`, `ORMTORNET_SEN`).
   Utöver förslaget blir en robot som är ensam i lobbyn redo efter 20
   sekunder, så att den som går till salen inte väntar för evigt. En robot
   som kommer in i slutet röstar på En vandring till utan att räkna det
   som en vandring.
4. Raden `SÅG` och `verktyg/provsammanfattning.mjs`. Klasskorten räknas
   inte bland spelkorten, eftersom de inte skickas som spelkort.

