# Berättelsen i guldboken

Förslag 2026-12-13. Inget är byggt.

Användaren vill att berättelsen om vandringen ska ligga i varje
vandrares guldbok, så att man måste klicka på en vandrares namn i
placeringen för att få höra om hens vandring. Den gemensamma
berättelsen under placeringen försvinner då.

## Så är det nu

Slutskärmen har två berättelser:

- **Berättelsen om vandringen** (`berattelse.go`, docs/berattelsen.md)
  är gemensam för alla. Den har inträdet, högst sju höjdpunkter med var
  sitt spelkort och slutet.
- **Guldboken** (`guldbok.go`, docs/guldboken.md) finns för var och en
  och öppnas med ett klick i placeringen. Den har tre stycken om hur
  vandraren fick sitt guld, och raderna runda för runda bakom en knapp.

Höjdpunkterna väljs bland hela tornets händelser, och de flesta handlar
om en eller två vandrare. Det som bara handlar om tornet är få händelser:
att ormen vaknar, att en port sluter sig och att solen går ner.

## Förslaget

### 1. Guldboken blir vandrarens bok

En bok för var och en, i placeringens ordning, med fyra stycken:

1. **Inträdet**: vem hen var, porten hen gick in genom och hur det gick.
   Det är dagens `gb_in_*` och klassens kort, med porten från
   inträdeskortet (`entryCard` i `here.go`).
2. **Höjdpunkterna**: de tyngsta händelserna i krönikan som handlar om
   vandraren, som `vem`, som offer eller som namn i texten. Var och en har
   sitt spelkort, med samma vikter som i dag. Det blir högst fyra
   (`per_vandrare` under `spelkort.berattelse`), i den ordning de hände,
   med `{nar}` räknat från den förra.
3. **Guldets väg**: dagens andra stycke i guldboken. En guldändring i
   samma runda och av samma slag som en höjdpunkt som redan är berättad
   hoppas över, så att en näve ur kammaren inte berättas två gånger.
4. **Slutet**: dagens tredje stycke, med vad porten lade till, vem som
   tog upp guldet, summan och placeringen.

Raderna runda för runda står kvar bakom sin knapp.

Texterna för höjdpunkterna är dagens `ber_*`. De är skrivna med namnet
först, och i den egna boken står det namnet. Det fungerar som i dag:
"Två rundor senare fällde Ingrid en grönaktig skepnad."

### 2. Tornets egna händelser

Att ormen vaknar och att en port sluter sig handlar inte om någon. De
kommer med i boken hos den som var inne i tornet just då, med en lägre
vikt, så att de bara tar en plats när vandraren inte har mycket eget. Den
som tog näven som väckte ormen har det redan som sin egen höjdpunkt.

### 3. Slutskärmen

1. Placeringen. En rad för var och en, som i dag, med titeln och den
   största stunden. Raden över säger att man klickar för att läsa
   vandrarens vandring (`slut_valj` får en ny text).
2. Ett klick öppnar vandrarens bok under raden. Spelkorten vänds upp ett
   i taget när boken öppnas, som berättelsens kort gör i dag.
3. Epilogen, som i dag, för den som blev kvar i tornet och den som kom ut.
4. Visa din vandring, reprisen, fröet, annalerna och knapparna, som i dag.

Rubriken Berättelsen om vandringen, `renderStory` och `berattelse` i
tillståndet försvinner. Allt annat i `berattelse.go` står kvar och
används av boken: titlarna, den största stunden, vikterna, `{nar}` och
texternas varianter.

Vem som vann och vilka som kom ut står redan i placeringen, så slutet av
den gemensamma berättelsen behövs inte. Kortet Vinnaren hamnar i
vinnarens bok, som höjdpunkten i slutet.

## Att bestämma

- **Den egna boken**: ska ens egen bok vara öppen när slutskärmen visas,
  eller ska alla böcker vara stängda tills man klickar? Förslaget är
  stängda, som användaren beskrev, men med ens egen rad markerad.
- **Hur många höjdpunkter**: fyra per vandrare blir upp till 32 kort med
  åtta vandrare, men man läser bara en bok i taget. Fyra är förslaget.
- **Samma händelse i två böcker**: ett slag mellan två vandrare står i
  båda böckerna, med samma text. Ska offrets bok berätta det från hens
  håll ("blev slagen av …")? Det kräver nya texter för varje slag mellan
  vandrare. Förslaget är att börja med samma text och se hur det läses.
- **AI-spelarna**: deras böcker blir likadana som människornas.

## Stegen

1. **Boken med höjdpunkterna**: `goldBooks` får höjdpunkterna med kort
   för var och en, guldets väg hoppar över det som redan är berättat, och
   spelarsidan ritar korten i boken. Den gemensamma berättelsen tas bort
   från slutskärmen. Texterna på båda språken, robotarna skriver
   höjdpunkterna i provloggen, och webbläsarprovet öppnar en bok med kort.
2. **Tornets händelser** i böckerna hos dem som var inne.
3. **Docs**: berattelsen.md och guldboken.md skrivs om, README under
   "Vad en spelare ser", och CLAUDE.md under krönikan.
