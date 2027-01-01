# Förslag: Kartritaren och Örtkvinnan får Kraft 1

Status: byggt 2026-12-19, efter en ommätning på andra frön (se Ommätningen).

Mätningen 2026-12-19 ([att-gora.md](att-gora.md)) visade att Kartritaren
och Örtkvinnan ligger sist bland klasserna och dör oftast. Förslaget är
att ge båda Kraft 1 i stället för 0. Det är två siffror i
`data/klasser.json`.

## Varför de ligger sist

- Nästan alla som dör, dör av varelser (omkring 90 % av dödsfallen).
  Fällorna, som Kartritaren är bäst på, står för några få procent.
- Kraft avgör hur lätt man träffar. Tre klasser har Kraft 0:
  Kartritaren, Örtkvinnan och Pilgrimen. Pilgrimen klarar sig på
  Försvar 3 och garden. De två andra har Försvar 2 och ingenting annat
  i striden, så deras strider blir långa och kostar liv.
- Kartritaren har dessutom svagheten att slaget alltid träffar när hen
  flyr, så hen kan inte heller ta sig ur en strid hon förlorar.
- Örtkvinnans drycker räcker inte för att väga upp det: hon dör ändå
  näst oftast.

## Det som provades

Samma frön för alla varianter (5000 och framåt), Normal, 3000 vandringar
med sex AI-spelare och 2000 med fyra. Jämnt vore 17 % vinster med sex
och 25 % med fyra.

| Variant | Kartritaren vann (6 / 4) | dog (6) | Örtkvinnan vann (6 / 4) | dog (6) |
|---|---|---|---|---|
| Som i dag | 14 % / 22 % | 24 % | 15 % / 20 % | 20 % |
| Kartritaren Kraft 1 | 18 % / 26 % | 20 % | 14 % / 19 % | 19 % |
| Kartritaren Kraft 2 | 23 % / 32 % | 15 % | 13 % / 19 % | 20 % |
| Kartritaren två drycker | 16 % / 23 % | 27 % | 14 % / 19 % | 20 % |
| Örtkvinnan Kraft 1 | 13 % / 20 % | 23 % | 17 % / 26 % | 17 % |
| Örtkvinnan tappar mindre när ormen vaknar (0,25) | 14 % / 22 % | 24 % | 16 % / 21 % | 20 % |
| Örtkvinnan tappar inget extra | 14 % / 22 % | 24 % | 16 % / 22 % | 20 % |
| **Båda Kraft 1** | **18 % / 25 %** | **19 %** | **17 % / 25 %** | **16 %** |

- Kraft 1 räcker. Kraft 2 gör Kartritaren till den bästa klassen.
- En dryck till hjälper inte Kartritaren, och att mildra Örtkvinnans
  svaghet ger bara en procentenhet. Felet sitter i striden.

## Alla klasserna med förslaget

| Klass | Vann med sex, i dag | med förslaget | Vann med fyra, i dag | med förslaget |
|---|---|---|---|---|
| Legoknekten | 19 % | 18 % | 30 % | 28 % |
| Tjuven | 19 % | 18 % | 30 % | 26 % |
| Kartritaren | 14 % | 18 % | 22 % | 25 % |
| Örtkvinnan | 15 % | 17 % | 20 % | 25 % |
| Pilgrimen | 15 % | 15 % | 21 % | 20 % |
| Ormtjusaren | 18 % | 14 % | 27 % | 26 % |

Spannet blir 14–18 % med sex (14–19 % i dag) och 20–28 % med fyra
(20–30 % i dag).

- **Pilgrimen blir sist** med fyra, på 20 %. Hen är den enda kvar med
  Kraft 0, vilket hör till klassen: hen värjer sig och lyfter inte vapen
  mot andra.
- **Ormtjusaren** faller från 18 till 14 % med sex, men inte med fyra
  (27 till 26 %). Det kan vara slump i mätningen; det bör mätas om på
  andra frön innan det byggs.

## Ommätningen

Tre nya följder av frön (20000, 40000 och 60000), 3000 vandringar var,
snittet av de tre:

| Klass | Vann med sex, förut | med Kraft 1 | Vann med fyra, förut | med Kraft 1 | Dog med sex, förut | med Kraft 1 |
|---|---|---|---|---|---|---|
| Legoknekten | 20 % | 18 % | 29 % | 28 % | 12 % | 12 % |
| Tjuven | 20 % | 18 % | 30 % | 28 % | 13 % | 14 % |
| Kartritaren | 15 % | 18 % | 24 % | 27 % | 23 % | 19 % |
| Örtkvinnan | 15 % | 17 % | 19 % | 22 % | 20 % | 16 % |
| Ormtjusaren | 17 % | 17 % | 27 % | 25 % | 13 % | 13 % |
| Pilgrimen | 15 % | 13 % | 21 % | 21 % | 15 % | 15 % |

- Ormtjusarens fall i den första mätningen var slump: hen ligger kvar på
  17 % med sex.
- Örtkvinnan når 22 % med fyra, inte 25 % som den första mätningen sa.
  Hon är fortfarande under snittet där, men närmare.
- Pilgrimen är nu sist, på 13 % med sex och 21 % med fyra. Hen dör inte
  oftare än förut; de två andra vinner oftare.
- Hela tornet: 76 % kommer ut med skatt med sex (75 % förut) och 69 %
  med fyra (67 %), och en procentenhet färre dör.

## Det som ändras

- `data/klasser.json`: `kraft` 0 → 1 för `kartritare` och `ortkvinna`.
  Klassernas texter (styrka och svaghet) nämner inte Kraft och behöver
  inte ändras, på något av språken.
- Klasskorten och tecknen visar Kraft ur datan och följer med.
- README: tabellen över klasserna. Vandrarens bok räknar inte upp
  klassernas Kraft.
- `docs/andringar.md` och att-gora.md.

## Att bestämma

| Fråga | Förslag |
|---|---|
| Kraft 1 för både Kartritaren och Örtkvinnan? | Ja. Byggt 2026-12-19 |
| Mäta om på andra frön först, för Ormtjusarens skull? | Gjort, se Ommätningen |
| Göra något åt Pilgrimen? | Nej, vänta på ett provspel med människor (Försvar 4 sedan 2027-01-01, [att-gora.md](att-gora.md)) |
| Räkna upp regelversionen? | Nej, ändringen är liten |
