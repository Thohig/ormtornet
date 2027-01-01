# Att göra och idéer

Samlat 2026-11-18 och städat efter provspelen. Städat 2026-12-15, då
frågorna att prova med människor ströks (ägaren bevakar dem själv),
varje punkt utvärderades mot koden och besluten, det inaktuella ströks
och dubbletterna slogs ihop med [ideer.md](ideer.md). Senast städat
2026-12-19: det som har byggts sedan dess ströks, och det som inte går
ihop med att man bara vet det man ser själv
([bara-det-egna.md](bara-det-egna.md), 2026-12-16) står under Valt bort.
Git-historiken har det som ströks. Spelet är en renodlat individuell tävling
([individuell-tavling.md](individuell-tavling.md)). Inget här är
bestämt. Användaren väljer vad som byggs, och förslag tas fram innan
något byggs.

Omdömena står i kursiv efter punkterna: *stort* (behöver ett eget
förslag) eller *tveksam* (liknar något som redan finns).

## Bygg först

Alla sex punkterna från utvärderingen 2026-12-15 byggdes samma dag:
ljudet, `-spela-om`, gillret, de tre lätta varelserna, de två mildare
fällorna och webbläsarprovet i CI ([bygg-forst.md](bygg-forst.md)).
Ingenting nytt står på tur; nästa väljs bland idéerna nedan.

## Att göra

Ett förslag för allt under den här rubriken, i åtta steg, står i
[att-gora-i-steg.md](att-gora-i-steg.md) (2027-01-01).

### Mätningen 2027-01-01

Mätt med regelversionen som gäller, tre följder av frön (20000, 40000 och
60000) med 3000 vandringar var. Talen är snittet av de tre. Kör om med
`go run . -simulera 3000 -fro 20000` (och `-ai 6` för sex AI-spelare).
Mätningen 2026-12-19, före Kartritarens och Örtkvinnans Kraft 1, står i
git-historiken.

| | 4 AI-spelare | 6 AI-spelare |
|---|---|---|
| Kom ut med skatt | 68 % | 76 % |
| Dog | 17 % | 15 % |
| Blev kvar i mörkret | 13 % | 7 % |
| Nådde kammaren | 28 % | 29 % |
| Skatt hos dem med skatt | 73 | 72 |
| Rundor | 42 | 50 |
| Ormen vaknade | 0,7 | 0,9 |

Klasserna, andel som vann (jämnt vore 25 % med fyra och 17 % med sex):

| Klass | 4 AI-spelare | 6 AI-spelare | Dog (6) |
|---|---|---|---|
| Tjuven | 28 % | 19 % | 13 % |
| Legoknekten | 27 % | 18 % | 12 % |
| Kartritaren | 27 % | 18 % | 18 % |
| Ormtjusaren | 25 % | 15 % | 13 % |
| Örtkvinnan | 22 % | 18 % | 16 % |
| Pilgrimen | 21 % | 14 % | 15 % |

Det mätningen säger:

- Vandringen i stort är som 2026-12-19.
- Kraft 1 räckte för Kartritaren och Örtkvinnan. Pilgrimen är nu sist
  med båda antalen, men avståndet är litet.
- Den som startar närmast kammaren vinner fortfarande oftare än den som
  startar längst bort: 33 % mot 18 % med fyra, 21 % mot 13 % med sex.
- Den djärva AI-spelaren dör tre gånger så ofta som de andra (26 % mot 9
  %) men vinner oftast med sex (22 % mot 14–15 %).

**Pilgrimen, tre mildringar** på samma frön, en ändring i taget. Inget är
ändrat i spelet; det väntar på ett beslut.

| Variant | Vann (4 / 6) | Dog (4 / 6) | Guld per vandrare (4 / 6) |
|---|---|---|---|
| Som i dag | 21 % / 14 % | 17 % / 15 % | 43 / 50 |
| Försvar 4 i stället för 3 | 25 % / 17 % | 10 % / 9 % | 49 / 57 |
| Två drycker i stället för en | 22 % / 14 % | 17 % / 15 % | 44 / 52 |
| Kraft 1 i stället för 0 | 25 % / 17 % | 12 % / 12 % | 51 / 58 |

- Försvar 4 och Kraft 1 gör båda Pilgrimen jämn med de andra. En dryck
  till hjälper inte.
- **Ska något ändras föreslås Försvar 4:** det förstärker det klassen
  redan är, den som håller garden, medan Kraft 1 gör alla sex mer lika.
  Priset är att Pilgrimen då dör minst av alla.
- AI-spelarna använder garden på sitt sätt. Om Pilgrimen känns svag för en
  människa säger mätningen inte.

### Justera efter provet

Det här kan bara människor svara på:

- Är 7 liv på Normal lagom, och går någon till kammaren för guldets
  skull?
- Rummen bredvid porterna är utan fällor sedan 2026-11-21. Känns början
  lagom?
- Blir vandringar med AI-spelare fortfarande tama, nu när de når
  kammaren i var tredje vandring ([modigare-ai.md](modigare-ai.md))?
- Är Pilgrimen för svag, och ska hen i så fall få Försvar 4 (se
  mätningen ovan)?

### Kvar efter buggjakten och mobilvyn

Samlat 2026-12-23, när buggjakten
([provspel-2026-12-22.md](provspel/provspel-2026-12-22.md), del
[2](provspel/provspel-2026-12-22-2.md) och
[3](provspel/provspel-2026-12-22-3.md)) och mobilvyn
([mobilvyn.md](mobilvyn.md)) var klara och låg på main.

Inte provat:

- **Mobilvyn på en riktig telefon.** Den är körd i Safari i simulatorn
  ([provspel-2027-01-01.md](provspel/provspel-2027-01-01.md)). Kvar är
  hur den känns under ett finger, hur fort kartan ritas och hur ljudet
  låter.
- **Firefox.** Proven kan köras där sedan 2027-01-01, men Playwrights
  Firefox startar inte på utvecklingsdatorn ("Could not find profile
  folder"). Enter på en knapp med fokus och mellanslag efter ett musklick
  är provade i Chromium och WebKit.

### Väntar på ägaren

Inget från steg 9 i [smasakerna.md](smasakerna.md): repot har
MIT-licensen sedan 2026-12-19 (`LICENSE`).

- Kopian av det gamla utläggningsskriptet ligger kvar på servern som
  `/root/ormtornet-deploy.fore-2026-12-23` och kan tas bort.

(Miljön `tornvaktaren` på GitHub tillåter bara main, avläst 2027-01-01.
De fem gamla grenarna `claude/...` finns inte längre på GitHub; bara
`main` är kvar, kontrollerat 2026-12-19.)

## Kvar från förslagen

Från [slumpade-namn.md](slumpade-namn.md):

- Knappen Nytt namn i lobbyn, som lottar ett nytt namn (steg 3). Valdes
  bort 2026-11-22; i stället glöms namnet efter 12 timmar. Kan tas upp
  igen efter ett provspel. *Vilande.*

Att släppa ett föremål med flit eller byta med en annan vandrare
([historik/foremal-och-hemligheten.md](historik/foremal-och-hemligheten.md))
står nu under idé 8, byteshandel, i [ideer.md](ideer.md).

## Nya idéer

Utvärderade 2027-01-01, med förslag på vad som kan strykas:
[ideerna-utvarderade.md](ideerna-utvarderade.md).

### Spelet

Spelet är sedan 2026-11-24 en individuell tävling. Idéer som bygger på
samarbete (lag, gå tillsammans, spakar och dörrar som samarbete, bonus vid
porten) passar inte längre och står under Valt bort längst ned.

- **Uppdrag:** varje vandrare får ett hemligt mål i lobbyn, till exempel
  "kom ut med kronan" eller "se till att ormen vaknar två gånger", som ger
  extra guld. Passar tävlingen och syns i slutet. *Stort:* mycket text,
  och uppdraget måste synas under vandringen.
- **Tornets vrede:** tornet reagerar på vandrarna. Mycket strid gör
  väggarna "irriterade", med fler fällor och varelser som rör sig. (Hette
  Tornets humör, som idé 3 i [ideer.md](ideer.md), som är något annat:
  ett tema per frö.)

Spelmekaniker (förslag 2026-11-22):

- **Märken på väggen:** var och en kan rita ett av tre märken i rummet:
  fara, skatt eller vägen ut. Den som kommer in efteråt ser det på
  rumskortet och på kartan. I en individuell tävling mest ett sätt att
  lura de andra. Hör ihop med idé 6, falska spår, i
  [ideer.md](ideer.md). Passar bara det egna: man ser märket i rummet
  man står i.
- **Altaret:** offra guld för ett liv eller en handsbredd sol. Ju djupare
  in, desto bättre byte. *Tveksam* sedan 2026-12-19: rummens lek har
  redan källan och den torra nischen (ett liv), offerskålen (guld mot
  ormens sömn) och det sjunkande ljuset (solen). Kvar av idén är att
  betala med guld.

Nya fällor (förslag 2026-11-22). Fällornas verkan styrs av id:t i
`events.go`, så varje ny fälla behöver en rad kod, en kortbild och texter
på båda språken. Den sura pölen och tänderna byggdes 2026-12-15:

- **Den täta dimman** ("en vit dimma som suddar ut"): kartan glömmer de
  två–tre senaste rummen. Den enda fällan som slår mot kartan.
- **Svalget** ("ett golv som lutar inåt"): du glider ett rum närmare
  skattkammaren. *Tveksam:* gör samma sak som händelsen Gången mot
  kammaren.
- **Hjärtslaget** ("ett dovt dunkande"): ormen sover lättare, sömnmätaren
  sjunker ett steg. *Tveksam:* gör samma sak som händelsen Ormen drömmer
  och som offerskålen.

Nya varelser (förslag 2026-11-22). Fladdrarna, fjällhunden och ruvaren
byggdes 2026-12-15. Kvar:

- **Tungan** ("en kluven tunga ur väggen"): liv 3, skada 2, guld 20,
  vandrar aldrig. Går att lägga till med bara data, en form i
  `klient/src/modeller.ts` och en kortbild. *Tveksam:* för lik det långa
  väsande.
- **Tjuvormen** ("en smal, svart orm med guld i munnen"): stjäl 10–20
  guld per träff i stället för liv och flyr; dödar man den får man
  guldet tillbaka. Kräver en ny regel i `monster.go`, men passar ett
  spel om guld. Handen i väggen i rummens lek (2026-12-19) tar också
  guld, men är ett kort och ingen varelse.

Nytt föremål (förslag 2026-11-22):

- **Ormtanden** gör att dina träffar mot varelser tar två liv, tre
  gånger. *Tveksam:* för lik Kniven som minns.

(Chanskorten vid sökning blev rummens lek, som ersätter sökandet sedan
2026-12-15 ([rummens-lek.md](rummens-lek.md),
[fler-kort-i-leken.md](fler-kort-i-leken.md)), och slagrutan byggdes
2026-12-19 i kompassens ställe.)

### Tekniskt

- **Färgblindhet:** ett läge där vandrarna skiljs åt med symboler, inte
  bara färger. Socklarna kan få en initial eller en form. Figurerna
  skiljs i dag bara åt med färg, för upp till åtta vandrare.

## Valt bort

- **Samarbete** (2026-11-24): lag, gå tillsammans, spakar och dörrar som
  kräver två, bonus vid porten när alla kommer ut, och förslaget att vänta
  skulle hjälpa den som står bredvid (garden framför någon, delat byte,
  vakt i kammaren). Spelet blev i stället en renodlat individuell tävling
  ([individuell-tavling.md](individuell-tavling.md)).
- **Ställningen för kvällen** (2026-11-24): poäng över flera torn. Varje
  vandring är en tävling för sig.
- **Kvällens krönika:** samma sak som ställningen för kvällen; se ovan.
- **Loggens tecken efter innehåll:** ⚔, ♪ och ✦ i loggens marginal.
  Loggen togs bort 2026-12-13 ([utan-loggen.md](utan-loggen.md)).
- **Andra kartstilar** (struket 2026-12-15): terminal, ritade rum och
  kartritarens karta var stilar för den platta kartan, som togs bort
  2026-11-22. Kartan är 3D snett ovanifrån
  ([isometrisk.md](isometrisk.md)).

- **Det som hörs i andra rum** (2026-12-19): man vet bara det man ser
  själv sedan 2026-12-16 ([bara-det-egna.md](bara-det-egna.md)), och
  ljuden genom väggarna och varslen är borta. Därför passar de här inte
  längre: **Smyga eller springa** (att springa hördes i hela tornet, och
  måttet `strid_hors_rum` finns inte kvar), fällan **Rösterna** (ett
  falskt ljud från ett grannrum) och **Lögnen**, idé 9 i
  [ideer.md](ideer.md) (ett falskt varsel).

Struket 2026-12-19: att AI-spelarna inte vet om ett ras förrän de har
gått in i rummet. Ingen hör raset längre, så de vet lika mycket som en
människa (`botBlocked` i `ai_lockelse.go`).

Struket som inaktuellt 2026-12-15: att AI-spelarna inte går efter ormens
skinn (händelsen Ömsat skinn finns inte längre) och att webbläsarprovet
två gånger inte nådde sitt torn (2026-11-24, före salen och tornen i
molnet; det har inte hänt sedan).
