# Förslag: kistan med två lås

Status: förslag 2026-12-16, byggt samma dag (A, ett lås var).

## Varför

Kistan med två lås är ett av de fasta korten i rummens lek: varje torn
har en, med 30–60 guld. Den går bara upp när två står i rummet, och den
av dem som bänder (S) tar allt. Den var tänkt som ett lockbete: två möts
vid kistan och tävlar om den.

Efter bara det egna (docs/bara-det-egna.md) vet ingen var de andra är,
och två möts nästan aldrig i samma rum. I provspelet
(docs/provspel/provspel-2026-12-16-2.md) hittades kistan 346 gånger på
4 000 vandrare men öppnades 2. I simuleringen nedan öppnades den 12
gånger på 2 000 vandringar med fyra AI-spelare. Den som hittar den får
bara veta att den inte går upp, och guldet blir kvar i tornet.

AI-spelarna bänder redan när någon annan står i rummet (`botDecide` i
`ai.go`); de möter bara ingen.

## Det som provades

En prototyp simulerades med 2 000 vandringar med fyra och sex
AI-spelare. AI-spelarna bände i varje alternativ när de kunde.

| | Regel | Öppnad (4 / 6 AI) | Guld ur kistor (4 / 6) |
|---|---|---|---|
| Nu | Två i rummet, den som bänder tar allt | 12 / 18 | 523 / 821 |
| A | **Ett lås var:** ensam bänder du upp ett lås och tar hälften; nästa vandrare som kommer tar resten | 1 029 / 1 244 | 23 584 / 28 972 |
| B | **Bänd länge:** ensam får du upp kistan efter tre rundors bändande i rad och tar allt | 967 / 1 010 | 43 926 / 45 804 |

I båda alternativen ändrades balansen knappt: andelen som kom ut med
skatt steg med 1–2 procentenheter med fyra AI-spelare, och andelen som
dog sjönk med en. Kistan är
sällsynt nog (ungefär en vandring på tre) för att inte väga tungt.

## Förslaget

**A: ett lås var.**

- Den som står ensam vid kistan och bänder (S) får upp ett av låsen och
  tar hälften av guldet, avrundat uppåt. Kortet säger att det andra låset
  sitter kvar och att det ligger mer i kistan.
- Ingen kan bända upp båda låsen. Den som har tagit sin hälft och bänder
  igen får höra att det andra låset inte rubbas för hen.
- Nästa vandrare som kommer in ser kistan med ett lås uppbänt (på
  rumskortet, beskrivet, inte förklarat) och kan ta resten.
- Står två i rummet när någon bänder går båda låsen upp, och den som
  bände tar allt som är kvar, som i dag.
- I simuleringen tömdes ungefär hälften av kistorna av en andra vandrare
  (uppskattat från antalet öppningar).

Varför A och inte B:

- Det stämmer med namnet: två lås, ett för var och en.
- Det passar bara det egna. Den som kommer till en kista som redan är
  halvt öppnad vet att någon har varit där, men inte vem, och ser det
  bara i sitt eget rum.
- Det passar den individuella tävlingen: den första tar hälften och
  lämnar resten till en konkurrent; ingen vinner på att samarbeta.
- B låter den som hittar kistan ta allt, och de tre rundorna stilla är
  mest väntan.

## Det som ändras

- `openChests` i `vandrarhandelser.go`: vem som har bänt upp ett lås
  (per rum), hälften för den första, resten för nästa, och allt med två i
  rummet.
- AI-spelarna bänder när de står vid kistan och inte redan har tagit sin
  hälft (`botDecide` i `ai.go`).
- Texterna på båda språken: kortet när man tar hälften, när man tar
  resten, när ens eget lås redan är uppbänt, rumskortet för en kista med
  ett lås uppbänt, och kortets text i rummens lek (`kista` och `om` i
  `data/leken.json`). Krönikan och guldboken (`kronika_kista`, `gb_kista`)
  får säga hälften eller resten.
- Boken, README (raden om S och om kistan) och `docs/rummens-lek.md`.
- Prov: ensam tar hälften och kan inte ta mer, nästa tar resten, två i
  rummet tar allt.

## Så blev det

A byggdes 2026-12-16: `openChests` och `openOneLock` i
`vandrarhandelser.go`, och vem som har bänt upp sitt lås i `chestBy` i
rummet, som följer med när kistan flyttar ur kammaren. Rumskortet säger
att en kista står i rummet (`har_kista`), och att ett lås är uppbänt
(`har_kista_halv`). AI-spelarna bänder så länge deras eget lås sitter kvar.
Den som har tagit sin hälft och bänder igen får `handelse_kista_eget`.
