# Du förstår och Sanningen som ett kort

Förslag 2026-12-15. Byggt samma dag som det står, med svaren: nivå 4
förklarar inget längre, kortet visar högst fyra förklaringar, och
guldets rader står bara i krönikan.

## Så är det nu

Två kort säger vad tornet var, och de kommer vid olika tillfällen:

- **Du förstår** (`kort_forklaring`, `explainAll` i `reveal.go`) är ett
  spelkort när tornet når nivå 4, när solen har 15 procent kvar
  (`granser` i `data/avslojande.json`). Texten är `forklaring_rubrik`
  ("Du minns det du har varit med om, och nu förstår du det:") och en
  förklaring för varje fälla, varelse och ormen man har mött
  (`forklaringar`, `p.Seen`), i slumpad ordning. Det man möter efter det
  förklaras på ett eget kort Du förstår (`explainNow`).
- **Sanningen** (`epilog_rubrik`, `showEpilogCard` i `web/app.js`) är det
  stora kortet över krönikan när vandringen är slut: "Tornet var
  ormen …" (`epilog`), ens egen mening (`epilog_ute`, `epilog_forlorad`,
  `epilog_dod`) och guldets rader (`goldEpilogue` i `guld.go`).

Det som skaver:

- Den som gick ut före nivå 4 får aldrig Du förstår (`explainAll` hoppar
  över `statusOut`). Den som spelade bäst får alltså minst av
  avslöjandet: bara Sanningens allmänna mening.
- Du förstår kommer mitt i de sista rundornas brådska, som ett spelkort
  bland andra, och kan bli ett av korten i raden. Den som är upptagen med
  att hinna ut läser det inte.
- Förklaringarna ("Gallret som rasade ner var tänder som slog igen")
  säger nästan rakt ut att tornet är ett djur, innan slutet. Det går
  emot att avslöjandet ska komma i slutet.
- Sanningen säger vad tornet var i stort, men inte vad det betydde för
  just den vandraren. Det är Du förstår som gör det personligt.

## Förslaget

Du förstår flyttar in i Sanningen. Kortet i slutet blir:

1. **Tornet var ormen …** (`epilog`, som nu).
2. **Du minns det du har varit med om, och nu förstår du det:** och
   förklaringarna av det vandraren själv har mött, som nu, men för alla:
   också den som gick ut och den som dog.
3. **Ens egen mening** (ute, kvar i magen eller smält), sist, som nu.
4. Guldets rader står kvar i krönikan under kortet, men inte på kortet,
   så att kortet slutar på ens öde.

Under vandringen ger nivå 4 inga förklaringar längre, varken Du förstår
eller de enstaka korten. Nivå 4 har kvar det som redan är dess: att
portarna sluter sig (`forandring`), nivåbytets ekon (`nivabyte`) och
ledtrådarna. Spänningen håller till slutet, och slutet blir en enda
upplösning i stället för två.

### Hur långt kortet blir

Den som har mött mycket kan ha tio förklaringar eller fler, och kortet
ska gå att läsa i ett svep. Förslaget:

- Kortet visar **högst fyra** förklaringar. Ormen (om man har sett den)
  kommer först, sedan varelserna och fällorna i den ordning man mötte
  dem, så att det blir ens egen väg och inte en slumpad lista.
- Alla förklaringar står i krönikan under epilogen (`chronEpilog`), och i
  guldboken som vandrarens sista kort i Din vandring, med rubriken
  Sanningen.
- Den som inte har mött något får kortet utan mittdelen, som nu.

För ordningen behöver `p.Seen` också spara när man såg något, till
exempel som en lista i stället för en map.

### Det som ändras

- `reveal.go`: `explainAll` och `explainNow` anropas inte längre under
  vandringen. `epilogue` lägger förklaringarna i `p.epilog`, mellan
  `epilog` och ens egen mening, med en egen klass (till exempel
  `forstar`) så att sidan vet vilka rader som är förklaringar.
- `web/app.js`: `showEpilogCard` bygger kortet av epilogen,
  förklaringarna (högst fyra) och ens mening, med förklaringarna som ett
  eget stycke under rubriken; guldets rader hoppas över.
- `guldbok.go`: kortet Sanningen sist i Din vandring.
- Inga nya texter: `forklaring_rubrik` och `forklaringar` finns på båda
  språken. `kort_forklaring` blir oanvänd och tas bort.
- Proven: `reveal_test.go` kräver i dag kortet Du förstår för den döda;
  det blir ett prov på att alla, också den som gick ut, får sina
  förklaringar i epilogen. Webbläsarprovet läser kortet Sanningen.
- README, docs/avslojandet.md och docs/nya-kortsorter.md beskriver det
  nya kortet.

## Frågor till ägaren

1. Ska nivå 4 sluta förklara under vandringen (förslaget), eller ska Du
   förstår finnas kvar där och förklaringarna dessutom stå på Sanningen?
2. Högst fyra förklaringar på kortet, eller alla, med kortet rullbart?
3. Ska guldets rader bort från kortet och bara stå i krönikan?
