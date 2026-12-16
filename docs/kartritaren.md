# Förslag: en starkare Kartritare

Status: förslag 2026-12-16. G är byggt samma dag (avsnittet Så blev det).

## Varför

Efter bara det egna (docs/bara-det-egna.md) är Kartritaren den svagaste
klassen. Hen såg förut genom dörrarna att en fälla väntade och gick runt
den, och slogs nästan aldrig. Nu går hen in i samma rum som alla andra,
men har kvar svagheten att alltid bli träffad när hen flyr. Den nya
styrkan, en hemlig gång i en fjärdedel av de nya rummen och dörrarna i
mörker, väger för lite (docs/provspel/provspel-2026-12-16-2.md).

Med fyra AI-spelare (2 000 vandringar):

| | Vann | Dog | Guld per vandrare | Kammaren |
|---|---|---|---|---|
| Kartritaren före bara det egna | 23 % | 19 % | 41,2 | 42 % |
| Kartritaren nu | 18–20 % | 29 % | 34–36 | 21–22 % |
| Pilgrimen nu | 22–23 % | 15–18 % | 42–43 | 28 % |
| Örtkvinnan nu | 22 % | 22 % | 39,5 | 28 % |

Med sex AI-spelare vinner Kartritaren 9 %, mot 15–17 % för Pilgrimen och
Örtkvinnan.

## Det som provades

Varje ändring simulerades med 2 000 vandringar med fyra AI-spelare och
1 000 med sex. Siffrorna är Kartritarens. Målet är att hen hamnar bredvid
Pilgrimen och Örtkvinnan, inte högre.

| | Ändring | Vann (4 / 6) | Dog (4 / 6) | Guld/v (4 / 6) |
|---|---|---|---|---|
| Nu | | 18 / 9 % | 29 / 25 % | 33,5 / 35,9 |
| A | Försvar 3 i stället för 2 | 22 / 15 % | 22 / 21 % | 41,0 / 43,6 |
| B | Gången i vartannat nytt rum | 18 / 10 % | 29 / 25 % | 35,0 / 35,5 |
| C | Utan svagheten när hen flyr | 20 / 10 % | 23 / 20 % | 37,3 / 39,6 |
| D | Ser fällan i tid en gång på två | 19 / 12 % | 29 / 24 % | 37,6 / 41,3 |
| E | D och utan svagheten | 23 / 15 % | 23 / 18 % | 39,9 / 48,1 |
| F | Kraft 1 i stället för 0 | 22 / 14 % | 25 / 21 % | 42,4 / 42,6 |
| **G** | **Ser alltid fällan i tid** | **23 / 16 %** | **28 / 23 %** | **41,1 / 47,5** |
| H | A och D | 24 / 16 % | 22 / 20 % | 45,6 / 48,2 |

- **B**, fler hemliga gångar, gör ingen skillnad.
- **C** och **D** hjälper var för sig för lite.
- **A**, **F** och **G** räcker var för sig. **H** och **E** når lite högre.
- D, E, G och H mättes så att Kartritaren såg fällan också i mörker.
  Förslaget nedan undantar mörkret, så G blir lite svagare än i tabellen;
  det bör mätas om när det byggs.

## Förslaget

**G: Kartritaren ser det dolda i sitt eget rum, också fällan.** Kliver
hen in i ett rum med en fälla ser hen den i tid och kliver förbi, varje
gång, utom i mörkret. Den hemliga gången och dörrarna i mörker blir
kvar, och svagheten också.

- Det passar klassen som den blev i steg 7: hen ser det som är dolt där
  hen står, inte i andra rum. Ingen ny sorts kunskap tillkommer.
- Fällan står ändå på hens kort, svag, som när spegelskärvan visar den,
  med en egen text för Kartritaren på båda språken.
- I mörkret ser hen dörrarna men inte fällan, så att mörkret fortfarande
  kostar något.
- Svagheten blir kvar, och Kartritaren dör fortfarande oftare än de
  flesta (28 %), men tjänar lika mycket som Pilgrimen. Hen blir klassen
  som undviker fällor men inte klarar strider.
- AI-spelarna behöver inget nytt; de går dit de går.

Att se upp med: spegelskärvan, ljusspegeln och fjällamuletten gör samma
sak, så för Kartritaren blir de nästan värdelösa. Det kan vara rimligt
(andra klasser har också föremål de inte behöver), eller så kan
Kartritaren som bär skärvan få något annat av den.

**Det enklaste alternativet är A, Försvar 3.** Det är bara en siffra i
`data/klasser.json` och ger nästan samma resultat, men säger inget om
vem Kartritaren är.

## Det som ändras med G

- `trigger` i `events.go`: Kartritaren kliver förbi fällan som med
  spegelskärvan, utom i mörkret. Värdet `ser_fallan` i klassens `varden`
  i `data/klasser.json`, så att det kan ändras utan kod.
- Klassens styrka i `data/klasser.json` och `data/en/klasser.json`:
  "Ser det dolda i rummet hen står i: fällan i tid, en hemlig gång oftare
  och dörrarna också i mörker."
- En text för kortet, `klass_kartritare_falla`, på båda språken.
- README (klasstabellen), boken (läser klassens styrka) och
  `docs/andringar.md`.
- Ett prov: Kartritaren kliver förbi en fälla i ljus men inte i mörker.

## Så blev det

G byggdes 2026-12-16 (`mapmakerSeesTrap` i `classes.go`, `ser_fallan` i
`data/klasser.json`, texten `klass_kartritare_falla`). Kartritaren ser
fällan före Fällorna visar sig, spegelskärvan och fjällamuletten, så att
de sparas. Mätt om med mörkret undantaget:

| | Vann (4 / 6 / 2 AI) | Dog (4 / 6 / 2) | Guld/v (4 / 6 / 2) |
|---|---|---|---|
| Kartritaren | 22 / 14 / 39 % | 27 / 23 / 34 % | 42,3 / 46,5 / 40,9 |
| Pilgrimen | 24 / 15 / 44 % | 15 / 15 / 18 % | 44,8 / 46,3 / 45,6 |
| Örtkvinnan | 20 / 14 / 40 % | 23 / 20 / 25 % | 40,3 / 45,9 / 44,7 |
