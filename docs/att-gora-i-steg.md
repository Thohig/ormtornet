# Förslag: att göra-listan i steg

Förslag 2027-01-01, beslutat samma dag. Tabellen Stegen säger vad som är
byggt. Gäller allt under Att göra i
[att-gora.md](att-gora.md), som den såg ut före rensningen samma dag: det som inte är provat, det kända felet, de två
frågorna, det som inte är belagt, balansen och det som väntar på ägaren.
De nya idéerna är inte med; de behöver egna förslag.

## Det som redan är svarat

Koden är läst för varje punkt. Tre av dem behöver bara ett prov eller en
strykning:

| Punkt | Läget |
|---|---|
| Miljön `tornvaktaren` | Klar. Den tillåter bara grenen main (avläst på GitHub 2027-01-01). Stryks. |
| En varelse i rummet med kistan | Det kan hända: en varelse som vandrar går in i vilket vanligt rum som helst, också kistans (`canMonsterGo` i `monster.go`). Kartan ställer den redan bredvid kistan. Kvar är ett test. |
| Ljuden efter en omladdning | Koden hoppar över ljud medan webbläsaren spärrar dem (`awake` i `web/audio.js`, 2026-12-26). Kvar är att prova det. |

Guldljuset fick en spärr samma dag (`harKammare` i `klient/src/karta.ts`):
det lyser bara när en kammare man känner till finns på kartan. Också det
behöver bara provas.

## Det som ändras i spelet

### 1. Pilarna som ligger över varandra

**Orsaken** (räknad, och sedan sedd i lägesprovet, `verktyg/lagesprov.mjs`): på en pekskärm flyttas pilarna ut
från rummets mitt tills *avståndet* mellan dem är 48 punkter. Pilarna är
kvadrater på 44 punkter. I ett rum med bara två dörrar mitt emot varandra
ligger de snett, och då räcker inte avståndet: de skiljer 43 punkter i
sidled och 21 på höjden, och överlappar med en punkt. Det gäller bara när
kartan är så utzoomad att pilarna behöver flyttas, vilket kan förklara
att det bara har synts en gång.

**Förslaget:** mät det största av avståndet i sidled och på höjden i
stället, på alla tre ställena i `ritaTangenter` (utflyttningen,
krympningen och kanten). I rummet ovan hamnar pilarna då ungefär fem
punkter längre isär. Ett eget prov går genom alla slags rum på alla
zoomnivåer, och ska falla före ändringen.

### 2. Klasskortet som håller tillbaka rundans kort

Klasskortet öppnar man själv, och det står i tolv sekunder. **Förslaget:**
det läggs undan när man väljer ett drag och när rundans kort kommer. De
andra stora korten (ormen vaknar, en port stängs) står kvar sina fem
sekunder som i dag, eftersom man inte har bett om dem.

Valdes bort: att bara korta tiden. Då hinner man inte läsa kortet i lugn
och ro, och det är ändå i vägen ibland.

### 3. Kortet Dina steg igen

Med bara AI-spelare avgör det egna draget rundan genast, och den nya
rundans kort ersätter Dina steg igen innan det syns. **Förslaget:** när
man tar tillbaka stegen genom att välja ett drag läggs kortet bland
rundans kort i stället för att skickas för sig (`reclaim` i
`takeover.go`). Det syns då på spelkortet eller i raden, oavsett vilka de
andra är. Den som kommer tillbaka efter att ha varit borta får kortet
genast, som i dag.

Ett alternativ är att ta bort kortet, eftersom man just valde själv. Jag
föreslår att det är kvar: kortet Tornet tar dina steg behöver ett slut.

## Det som provas

### 4. Prov för det som inte är belagt

- **Kistan:** ett Go-test där en varelse vandrar in i kistans rum.
- **Guldljuset:** ett påhittat läge där ormen vaknar och kammaren flyttar
  till ett okänt rum. Inget ljus får stå kvar.
- **Ljuden:** en omladdning mitt i en vandring, några rundor utan att
  röra sidan och sedan ett tryck. Inga gamla ljud får komma då.
- **Pekknapparna** Ta skatt, Bänd, Ta mynten, Göm guld och Dra tillbaka:
  ett påhittat läge för var och en på provets telefon. Knappen ska synas,
  vara stor nog, inte ligga på något annat och skicka rätt drag.
- **Raden som krymper:** en rad med tre kort, och sedan en karta där bara
  ett får plats. Inget kort får försvinna eller stå två gånger.

Det som provet hittar rättas i samma steg om det är litet, annars tas det
upp med ägaren.

### 5. Webbläsarprovet i Firefox och Safaris motor

`webbprov.mjs` får ett val för webbläsaren: Chromium (som i dag), Firefox
och WebKit. Firefox kan inte härma en telefon i Playwright, så där spelar
bara datorerna. Provet får också de två kända frågorna: Enter på en knapp
med fokus, och mellanslag efter ett musklick på en knapp.

Kontroll på GitHub fortsätter med bara Chromium vid varje push, så att
den inte tar längre tid. De andra körs för hand.

### 6. Mobilvyn i Safari

Först i simulatorn för iPhone på den här datorn, som kör riktiga Safari:
introt, salen, lobbyn, en hel vandring, boken, slutet och reprisen. Jag
gör det och skriver ett provspel. Simulatorn visar inte hur det känns
under ett finger, hur fort kartan ritas eller hur ljudet låter på en
riktig telefon, så **ägaren spelar en vandring på sin egen telefon**
efteråt.

### 7. Molnprovet

Lokalt på den här datorn, aldrig mot servern:

1. 20 torn med en robot i varje.
2. 20 torn och 8 kliv in, med `-max-torn 30`, så att alla får plats.
3. 20 torn och 8 kliv in med `-max-torn 20`. Den som inte får plats ska
   få svaret att det är fullt, och de torn som spelar ska inte märkas av
   det. Molnprovet räknar i dag det svaret som ett fel, så det får ett
   val för att vänta sig det.

### 8. Webbläsarprovet på en belastad dator

De tre kontrollerna som faller (nuet när rundorna är utfällda,
kortvisningen som låg över och vandringen som inte blev klar på fem
minuter) återskapas genom att bromsa webbläsaren med flit. Sedan väntar
provet på det som ska hända i stället för på en tid. Går de inte att
återskapa på en rimlig tid skrivs det ned och punkten vilar.

## Balansen

### 9. Mätningen först, sedan människor

Simuleringen kan svara på en del:

- **Pilgrimen** vann 13 % med sex AI-spelare och 21 % med fyra efter
  förra ändringen. Mät några mildringar på samma frön, till exempel
  Försvar 4, en dryck till eller Kraft 1. Ingen ändring byggs utan ett
  eget beslut, och Pilgrimen ska fortfarande inte kunna anfalla andra
  vandrare.
- **Tabellerna** i att-gora.md är från före Kartritarens och Örtkvinnans
  Kraft 1 och mäts om.

Om 7 liv är lagom, om början känns rätt, om någon går till kammaren för
guldets skull och om AI-spelarna är tama kan bara människor svara på.
Ägaren bevakar de frågorna själv, så förslaget lämnar dem där.

## Det som väntar på ägaren

- **Kopian på servern**, `/root/ormtornet-deploy.fore-2026-12-23`:
  borttagen 2027-01-01, efter ägarens klartecken.

## Stegen

Varje steg är en commit med en rad i [andringar.md](andringar.md), och
punkten stryks i att-gora.md. Ägaren provar innan nästa.

| Steg | Vad | Ändrar spelet |
|---|---|---|
| 1 | Pilarna (byggt 2027-01-01) | ja |
| 2 | Klasskortet och Dina steg igen (byggt 2027-01-01) | ja |
| 3 | Proven för det som inte är belagt (byggt 2027-01-01) | ja: fyra pekknappar låg på en pil |
| 4 | Webbläsarprovet i Firefox och WebKit (byggt 2027-01-01; Firefox startar inte på utvecklingsdatorn, och är struken av ägaren) | ja: Enter efter musikknappen |
| 5 | Mobilvyn i simulatorn (byggt 2027-01-01); provet på ägarens telefon är struket av ägaren | ja: två fel i mobilvyn |
| 6 | Molnprovet (byggt 2027-01-01) | nej |
| 7 | Webbläsarprovet på en belastad dator (byggt 2027-01-01) | nej |
| 8 | Mätningen av klasserna (gjord 2027-01-01) | inte utan ett eget beslut |

Ordningen är vald så att felen som spelare kan se kommer först, och så
att proven i steg 3 finns innan de körs i fler webbläsare i steg 4.

## Att bestämma

Beslutat 2027-01-01 som föreslaget.

1. Ska klasskortet läggas undan av både ett drag och rundans kort? Jag
   föreslår båda.
2. Ska Dina steg igen vara kvar och visas bland rundans kort, eller tas
   bort? Jag föreslår att det är kvar.
