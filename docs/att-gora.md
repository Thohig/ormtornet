# Att göra

Det som återstår och som bara ägaren eller människor som spelar kan
avgöra, den senaste mätningen och det som är valt bort. De öppna idéerna
står i [ideer.md](ideer.md). Inget här är bestämt: ägaren väljer vad som
byggs, och förslag tas fram innan något byggs. Spelet är en renodlat
individuell tävling ([individuell-tavling.md](individuell-tavling.md)).

Rensat 2027-01-01. Allt under den förra rubriken Att göra är byggt eller
struket ([att-gora-i-steg.md](att-gora-i-steg.md)), och det som ströks
tidigare står i git-historiken.

## Frågor som bara människor kan svara på

- Är 7 liv på Normal lagom, och går någon till kammaren för guldets
  skull?
- Rummen bredvid porterna är utan fällor sedan 2026-11-21. Känns början
  lagom?
- Är vandringar med AI-spelare fortfarande tama, nu när de når kammaren i
  var tredje vandring ([modigare-ai.md](modigare-ai.md))?
- Är det roligt att jaga tjuvormen, och känns det rättvist att bli
  bestulen ([fem-ideer.md](fem-ideer.md))?

## Mätningen 2027-01-01

Mätt med regelversion 6, med tjuvormen och Pilgrimens Försvar 4, tre följder av frön (20000, 40000
och 60000) med 3000 vandringar var. Talen är snittet av de tre. Kör om
med `go run . -simulera 3000 -fro 20000` (och `-ai 6` för sex
AI-spelare). Före och efter tjuvormen står i [fem-ideer.md](fem-ideer.md).

| | 4 AI-spelare | 6 AI-spelare |
|---|---|---|
| Kom ut med skatt | 69 % | 77 % |
| Dog | 14 % | 12 % |
| Blev kvar i mörkret | 15 % | 8 % |
| Nådde kammaren | 28 % | 30 % |
| Skatt hos dem med skatt | 72 | 72 |
| Rundor | 42 | 50 |
| Ormen vaknade | 0,7 | 0,9 |

Klasserna, andel som vann (jämnt vore 25 % med fyra och 17 % med sex):

| Klass | 4 AI-spelare | 6 AI-spelare | Dog (6) |
|---|---|---|---|
| Tjuven | 28 % | 18 % | 12 % |
| Kartritaren | 27 % | 17 % | 17 % |
| Legoknekten | 26 % | 18 % | 11 % |
| Ormtjusaren | 24 % | 15 % | 12 % |
| Pilgrimen | 23 % | 16 % | 8 % |
| Örtkvinnan | 21 % | 16 % | 14 % |

Pilgrimen har Försvar 4 i stället för 3 sedan 2027-01-01, efter ägarens
beslut. Hen vann 20 % och 13 % före och är inte längre sist, men dör
minst av alla.

## Valt bort

Föreslå inte det här igen utan att ägaren ber om det.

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
- **Strukna av ägaren 2027-01-01**, med skälen i
  [ideerna-utvarderade.md](ideerna-utvarderade.md): rum som minns strider
  (idé 2), låsta dörrar (4), falska spår (6), lögnen (9), spår av
  tidigare vandringar (12), en kampanj (16), åskådare (18), märken på
  väggen, tornets vrede, altaret, fällorna svalget och hjärtslaget,
  varelsen tungan, föremålet ormtanden och knappen Nytt namn i lobbyn.
- **Det som hörs i andra rum** (2026-12-19): man vet bara det man ser
  själv sedan 2026-12-16 ([bara-det-egna.md](bara-det-egna.md)), och
  ljuden genom väggarna och varslen är borta. Därför passar de här inte
  längre: **Smyga eller springa** (att springa hördes i hela tornet, och
  måttet `strid_hors_rum` finns inte kvar), fällan **Rösterna** (ett
  falskt ljud från ett grannrum) och **Lögnen** (idé 9, ett falskt varsel).
