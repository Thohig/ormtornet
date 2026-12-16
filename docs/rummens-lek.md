# Förslag: rummens lek

Ett samlat förslag, 2026-12-15, som bygger på B i
[chanskort.md](chanskort.md) och ägarens frågor om spelkorten, striderna,
kammaren och om allt ska ligga i en lek. Det ersätter chanskort.md; det
dokumentet står kvar för A och C. *Valt 2026-12-15 och byggs i stegen
nedan; se kolumnen Läge.*

## Kort sagt

- **Varje nytt rum är ett kort.** Den som först kliver in i ett rum som
  ingen har öppnat vänder det översta kortet i **rummens lek**. Leken är
  allt tornet gömmer: varelser, fällor, guld, drycker, föremål, gångar och
  tomma rum. När ett slag är slut är det slut.
- **Sökandet försvinner.** Draget S tas bort. Valet i ett rum blir vart man
  går, om man slåss och när man vänder om.
- **Tre lekar, en form.** Rummens lek, ormens lek och tornets lek har var
  sin klocka och blandas aldrig ihop, men de ser likadana ut och står
  sida vid sida i boken.
- **Striderna är fortfarande ett val.** En varelse syns innan man går in.
- **Kammaren står utanför leken** och blir det som är kvar när leken är
  tömd.

## Varför

Det goda i tornet är i dag oändligt: varje sök slår om samma chanser, och
AI-spelarna söker bara 1,5 rum per vandring. Med rummens lek blir tornet
något som tar slut, och den som går först in i det okända tar det bästa.
Det gör utforskandet till en kapplöpning, gör faran räknebar och ger
avslöjandet en ny form: de sista rummen man öppnar är de mörkaste, och
till sist finns bara kammaren kvar. Det är den individuella tävlingen,
utan något som belönar samarbete.

## Tre lekar

| Lek | Klocka | Dras när | Syns |
| --- | --- | --- | --- |
| Rummens lek | Hur mycket av tornet som är öppnat | Någon kliver in i ett nytt rum | Antalet kort kvar, i läget |
| Ormens lek | Girigheten | Någon tar en näve i kammaren | Sömnmätaren, som i dag |
| Tornets lek | Tiden | Med en chans varje runda, från en viss runda | Inget; händelsen kommer som i dag |

**Varför inte en lek.** En gemensam lek kopplar ihop klockorna: tornets
händelser skulle sluta när de flesta rum är öppna, ormen skulle vakna av
att någon utforskar i stället för av att någon tar, och en näve kunde bli
en fälla. Varje lek ska svara på en fråga: hur långt har ni kommit, hur
giriga är ni och hur länge har ni varit inne.

**Den enda kopplingen** är två mörka kort i rummens lek som ändrar ormens
lek (den lösa stenen och det lösa fjället, nedan). Det är så tornet säger
att allt hänger ihop utan att säga vad det är.

**Tornets lek** är dagens händelser (`data/handelser.json`) som en riktig
lek: `max` blir antalet kort, och leken blandas ur fröet. Det gör inget
för spelaren men gör boken enklare och tar bort vikterna. Det kan vänta
till sist.

## Rummens lek

### Korten

Ett kort för varje rum utom portarna och kammaren; på 9 × 9 är det 76.
Antalen följer dagens chanser så att tornet är ungefär lika farligt:

| Kort | Antal | Verkan |
| --- | --- | --- |
| Varelse | 15 | En varelse ur `monster.json` efter vikt, när leken blandas |
| Fälla | 24 | En fälla ur `fallor.json` efter vikt, när leken blandas |
| Mynt | 8 | 8–22 guld (5–15 före steg 6); tillsammans ungefär fyra nävar (se Frågor, 4) |
| Föremål | 5 | Var sitt föremål efter vikt, utan dubbletter |
| Dryck | 4 | En dryck |
| Hemlig gång | 4 | Öppnar en vägg; finns ingen blir det tomt |
| Källan | 1 | Ett liv för den som vänder den (från händelsen Den kalla källan) |
| Kistan | 1 | Kistan med två lås (från händelsen Kistan) |
| Tomt | 14 | Inget, med många texter |

Antalen står i en ny fil, `data/leken.json`, som andelar av antalet rum,
så att större torn får fler kort av varje.

**Svårigheten** (`data/svarighet.json`) ändrar i dag chanser. Med leken
ändrar den andelarna: svårare torn har fler varelser och fällor och färre
tomma.

### Vid porten

Rummen bredvid portarna drar ur en egen liten hög utan varelser och
fällor, som `trygg_vid_porten` i dag. Ingen dör i sitt första steg.

### När kortet vänds

- **Varelser vänds när rummet syns.** Rummen byggs när någon ser in i dem
  eller går bredvid (`build` i `game.go`). Är kortet en varelse står den
  där från början, hörs genom väggarna och vandrar, som i dag. Därför är
  striden fortfarande ett val.
- **Allt annat vänds när någon går in.** `build` drar kortet och lägger
  det nedvänt i rummet. Det är bestämt när rummet byggs, så att samma frö
  och samma drag ger samma torn och uppspelningen fungerar.
- **Det som vet i förväg** läser det nedvända kortet: ett varsel,
  kartritaren och Fällorna visar sig. Ingen tar ett kort ur leken som
  ingen har vänt.

### Nivåerna

På nivå 2 och 3 (`reveal.go`) byts några tomma kort i resten av leken mot
de mörka, och resten blandas om. Kort som redan ligger nedvända i rum
byts inte. Antalet kort kvar ändras inte.

| Mörkt kort | Nivå | Verkan |
| --- | --- | --- |
| Boet | 2 | En varelse kryper fram ur väggen och anfaller samma runda (se Striden) |
| Falluckan | 2 | Ner i källarvalven |
| Den lösa stenen | 3 | Ett vakna-kort läggs i ormens lek; Ormtjusaren ser det |
| Det kalla guldet | 3 | 40 guld, men alla hör åt vilket håll mynten låg |

Det lösa fjället, som lägger ett sov-kort i ormens lek, är ett av de goda
korten från början.

### Det man ser

- **Läget** i vandringspanelen visar hur många kort som är kvar i rummens
  lek, men inte vilka. Antalet säger hur mycket av tornet som är oöppnat.
- **Den i samma rum** ser rubriken på kortet man vänder, som "Sigge hittar
  en dryck". Det följer av synligheten.
- **Boken** visar alla tre lekarna som de är från början, med antalen.

## Vad spelaren gör

- **S tas bort.** Det finns inget att söka efter. Tangenten blir ledig;
  att lyssna efter vad nästa rum gömmer är en idé för senare, med ett eget
  förslag.
- **Att gå är att dra.** Det enda sättet att få något utanför kammaren och
  striderna är att öppna rum, så den som går snabbt och djärvt tar mest.
- **Att vända om är säkert.** Kända rum är tomma och ofarliga, utom för
  varelser som vandrar dit och andra vandrare.

## Striden

**Striden är ett val, som i dag.** En varelse syns innan man går in, och
väl inne väljer man att anfalla, hålla garden eller gå därifrån. Kraft,
Försvar, lynnet och den långa striden ändras inte.

Det som ändras:

- **Färre varelser, och de tar slut.** Femton i leken, och de vandrande
  varelserna kommer ur samma femton. Striderna hamnar tidigt och i mitten
  av vandringen; sent är de få.
- **Att fly är ett vad.** Den som går ut ur en strid in i ett känt rum är
  säker. Den som flyr in i ett okänt rum vänder ett kort och kan gå rakt in
  i en fälla.
- **Boet är det enda överfallet.** Det är det enda kortet där en varelse
  kommer utan att man ser den först. Varelsen har lynnet 100 första
  rundan. Står det redan en varelse i rummet blir den argare i stället.
- **Varelsernas guld väger mer.** Guldet i leken tar slut, så sent i
  vandringen är varelserna, de andra vandrarna och kammaren de enda vägarna
  till guld. Det kan göra slutet blodigare, och det ska mätas innan
  guldet ändras.
- **Ingen är oberedd av att söka.** I stället är det farligt att gå först
  med någon bakom sig: hen ser vad man vände och kan anfalla för det.
- **Tornets egna varelser** (ormens yngel, de döda som reser sig) kommer
  från tornets lek, inte från rummens. De är tornets svar på tiden, inte
  på utforskandet.

## Fällorna

- Fällorna vänds när någon går in, slår till som i dag och lämnar sitt
  tecken.
- **Tornet förändras** (fällorna ändras från nivå 3) gäller fällorna i
  leken och de nedvända, inte de som redan har slagit till.
- **Fällorna somnar** och **Fällorna visar sig** gäller de nedvända
  fällkorten.
- Sökets fälla försvinner med sökandet.

## Kammaren och ormen

- **Kammaren står utanför leken.** Man vänder inget kort i den, och dess
  guld tar inte slut. Ormens lek, sömnmätaren och flytten när ormen vaknar
  är som i dag, och den gamla kammaren blir ett rum med löst guld.
- **Kammaren blir slutet på vandringen.** När rummens lek är tömd finns
  bara kammaren, varelserna och de andra kvar. Fler går dit sent, och
  ormen vaknar oftare. Det passar avslöjandet.
- **Guldet i leken får inte bli för mycket.** Är det för mycket lönar det
  sig inte att gå till kammaren, och spelets mitt försvinner. Förslaget är
  ungefär tre nävar i hela leken (Frågor, 4), och det är det viktigaste
  att mäta.
- **Den som öppnar rum snabbt hittar kammaren tidigare**, eftersom
  andetagen hörs genom väggen bredvid den. Kartritaren hittar den
  tidigast.

## Tornets händelser

| Händelse | Med leken |
| --- | --- |
| Guld rasar ut, Packningen | Tas bort: det är mynt- och föremålskort |
| Den kalla källan, Kistan | Blir kort i rummens lek |
| Fällorna visar sig, Fällorna somnar | Kvar; gäller de nedvända fällorna |
| Ormens yngel, De döda reser sig | Kvar, utanför rummens lek |
| De andra | Kvar som i dag |

## Klasserna

| Klass | Med leken |
| --- | --- |
| Kartritaren | Ser grannrummen som i dag, och om det nedvända kortet där är en fara, men inte vilken. Blir starkare; ska mätas. |
| Tjuven | Vänder hen ett tomt kort drar hen ett till, en gång per rum. Tar aldrig drycker; dryckeskortet läggs underst. |
| Legoknekten, Ormtjusaren | Hälften av myntkortens guld. Ormtjusaren ser när ormens lek ändras. |
| Pilgrimen | Ett förbannat föremål läggs underst i leken. |
| Örtkvinnan | En dryck ur leken ger ett liv till. |

**Kombinationerna:** den som bär den ena delen och vänder ett tomt kort
ser nästa kort. Är det den andra delen tar hen den; annars ligger det kvar
överst.

## Vandrarna mot varandra

- **Två som kliver in i samma nya rum samma runda:** den som avgörs först,
  i ordningen ur fröet som i dag, vänder kortet. Att dela vore att belöna
  samarbete.
- **Den bakom ser vad den första vände**, och vinken säger som i dag om den
  andra bär mer eller mindre.
- **Tornet drar tillbaka** och de andra händelserna mellan vandrarna är som
  i dag.

## Spelkorten

Spelkorten är rundans rapport och dras inte ur någon lek. De finns kvar
som i dag; det som ändras är varifrån de kommer.

- Ett vänt kort ger det spelkort det ger i dag: falla, varelse, foremal,
  guld, dryck, gang.
- De mörka korten lånar befintliga slag: boet blir varelse, falluckan
  kallare, det kalla guldet guld och den lösa stenen ormen.
- Slaget `sok` försvinner ur `ordning` i `data/texter.json`.
- Ett tomt kort ger inget spelkort, bara en rad på rumskortet.

## Bygg först, punkt 4–6

De väntande punkterna i [bygg-forst.md](bygg-forst.md) passar in:

- **De tre lätta varelserna** blir varelser i leken. Lätta varelser kan
  väga mer i de första korten, så att striderna tidigt går att vinna.
- **De två mildare fällorna** blir fällor i leken på samma sätt.
- **Gillret** blir ett föremålskort.

De kan byggas före leken och gå in i den sedan, eller efter.

## AI-spelarna

- AI:n väljer väg efter okända rum, inte efter rum att söka. Den räknar
  med hur många kort som är kvar.
- Den undviker okända rum när den flyr med lite liv kvar.
- Simuleringen räknar vilka kort som vänds, av vem och när.

## Det som går förlorat

- Valet att stanna och söka, och de tysta rundorna där man väger en säker
  runda mot solen.
- Att samma frö ger samma rum oavsett ordning. Innehållet beror nu på i
  vilken ordning rummen byggs, och det följer av dragen. Uppspelningen
  fungerar ändå, men två vandringar med samma frö blir mindre lika.
- Sökets texter och fällan för den som letar för noga.

## Vad som mäts

En simulering med 1000 vandringar före och efter, med samma AI:

- guld per vandrare, och hur mycket som kommer ur leken, varelserna och
  kammaren,
- döda, och vad de dör av,
- strider per vandring, och i vilken del av vandringen,
- hur ofta ormen vaknar,
- hur många kort som är kvar när vandringen slutar,
- hur det går för varje klass, särskilt Kartritaren.

Målet är att tornet är ungefär lika farligt och ger ungefär lika mycket
guld som i dag, och att kammaren fortfarande är dit de flesta går.

## Steg

Varje steg är en commit och kan provas för sig.

| Steg | Vad | Läge |
| --- | --- | --- |
| 1 | `data/leken.json` och hela rummens lek: varelser, fällor, gåvor och tomma kort. `build` drar kortet; varelser vänds direkt, resten när någon går in. Portarnas hög. Varslen, kartritaren och Fällorna visar sig läser det nedvända kortet. S tas bort. `spawnMonster`, `randomTrap`, `handelsechans`, `sok.vikter`, sökets texter, slaget `sok` och sökets fälla tas bort. AI:n går efter okända rum. Simulering före och efter: faran som i dag, och 15–25 % av guldet ur leken. | Byggt 2026-12-15, se nedan. |
| 2 | Antalet kort kvar i läget, rubriken för den i samma rum och leken i boken, på båda språken. | Byggt 2026-12-15. |
| 3 | Klasserna och kombinationerna. | Byggt 2026-12-15. |
| 4 | De mörka korten på nivå 2 och 3, källan och kistan, och händelserna som tas bort. Kortbilder och texter. | Byggt 2026-12-15. |
| 5 | (Struket: tornets händelser blir ingen lek, se Frågor, 5.) | Struket |
| 6 | Simulering med 1000 vandringar och justering av antalen. | Byggt 2026-12-15. |

### Steg 1 som det byggdes

- **Portarnas hög** är ingen egen hög: ett rum bredvid en port tar det
  översta kortet i leken som inte är en varelse eller en fälla. Ett rum
  som en vandrande varelse bygger tar det översta som inte är en varelse.
- **En varelse eller en fälla** får sitt slag när rummet byggs, inte när
  leken blandas, så att tornets förändring gäller fällorna i leken.
- **S** tar skatt i kammaren och bänder upp kistan, som förut; i ett
  vanligt rum svarar tornet att det inte finns någon skatt där. Det
  behövs ingen annan tangent för att ta.
- **Kammaren** som flyttar lägger rummets kort underst i leken.
- **Titeln** letaren blev banbrytaren, den som vände flest kort.
- **AI:n** går ibland in i ett okänt rum bredvid för att vända dess kort
  (`oppna_chans` i `ai.json`), och robotarna gör likadant (`oppna`).
- **Simuleringen** (1000 vandringar, frö 1) visar ungefär samma fara: 16 %
  dör (15 % förut), 68 % kommer ut med skatt (68 %) och de bär 66 guld
  (63). 12 % av guldet kommer ur leken, under målet; det justeras i
  steg 6. Omkring 23 av 76 kort är kvar när vandringen är slut.

### Steg 2 som det byggdes

- **Läget** har en rad sist: "Rummens lek: 23 kort kvar", "ett kort kvar"
  eller att leken är tom (`lek` i tillståndet, `nu_leken` i
  `spelarsidan.json`).
- **Den i samma rum** som ser den som vänder ett kort får ett svagt kort
  med vad som hände, som "Sigge hittar en dryck och stoppar den i
  väskan" (`flipSeen`, `lek_annan_*` i `texter.json`). Ett föremål syns
  bara om det togs.
- **Boken** har fliken Rummens lek mellan Fällor och Händelser, med ett
  kort för varje slag och antalet på ett torn med 9 × 9 rum (`bok` i
  `leken.json`, `bok_leken_antal`). Grundernas stycke om rummen säger att
  läget visar antalet.

### Steg 3 som det byggdes

- **Kartritaren** ser ett ? på golvet i rummet bredvid, genom en öppen
  dörr, när en fälla ligger nedvänd där (`fara` i rummet, `seesDanger`,
  `klient/src/karta.ts`). Varelserna såg hen redan. AI-kartritaren går
  runt sådana rum.
- **Tjuven** vänder nästa kort när ett rum är tomt, en gång per rum, vad
  det än är: en fälla slår till och en varelse kryper fram
  (`dra_vid_tomt`). Hen tar aldrig en dryck, och dryckeskortet läggs
  underst, som i steg 1.
- **Legoknekten och Ormtjusaren** får hälften av guldet på ett myntkort
  (`mynt_guld`, som hette `sok_guld`).
- **Örtkvinnan** får ett liv genast när hon hittar en dryck
  (`dryck_kort_liv`).
- **Pilgrimen** låter ett förbannat föremål ligga i rummet som förut, i
  stället för att lägga kortet underst: det blir kvar för den som kommer
  efter, vilket gör samma sak för spelaren.
- **Kombinationerna:** den som bär ena delen och vänder ett tomt kort ser
  nästa kort. Är det ett föremålskort och föremålet passar tar hen det;
  annars ligger det kvar överst. Ormtjusaren som ser när ormens lek ändras
  hör till de mörka korten i steg 4.
- Simuleringen: klasserna ligger ungefär som förut. Tjuven bär mindre (49
  guld per vandrare i stället för 55) och når kammaren mer sällan; det
  mäts igen i steg 6.

### Steg 4 som det byggdes

- **De fasta korten** (`fasta` i `data/leken.json`): källan, kistan och
  det lösa fjället, ett av varje i stället för tomma kort. Källan ger två
  liv till den som vänder den med liv att vinna; har hen fullt porlar den
  kvar för nästa. Kistan har 30–60 guld och två lås: ensam bänder man upp
  sitt lås med S och tar hälften, nästa tar resten, och med två i rummet
  tar den som bänder allt (docs/kistan.md). Fjället lägger ett sovkort i ormens lek.
- **De mörka korten** (`morka`): på nivå 2 två bon och två falluckor, på
  nivå 3 en lös sten och ett kallt guld, som byts mot tomma kort i resten
  av leken (`darkenDeck`). Står det redan en varelse där boet vänds blir
  den rasande i stället. Falluckan ger två rundor i valven; repet håller.
  Boet och falluckan räknas som fara: de hamnar inte vid portarna, och
  kartritaren ser dem inte (bara fällorna).
- **Ormtjusaren** känner när stenen eller fjället ändrar ormens lek,
  var hen än står.
- **Händelserna** Guld ur sprickan, Den glömda packningen, Källan och
  Kistan med två lås är borta. Tornet har nitton händelser.
- Kortens bilder är händelsernas gamla (källan, kistan, ormskinnet,
  sprickan, ynglet ur väggen, källarvalven och guldet); inga nya bilder
  behövdes.
- Simuleringen: döda 18 % (16 % före steget), kvar i mörkret 14 % (12 %),
  med skatt 67 % (69 %). Guldet ur leken är 13 %; antalen mäts i steg 6.

### Steg 6 som det byggdes

Tre varianter simulerades, 1000 vandringar var med fröet 1:

| Variant | Myntkort | Guld per kort | Guld ur leken | Skatt | Döda |
| --- | --- | --- | --- | --- | --- |
| Före | 8 | 5–15 | 13 % | 65,7 | 18 % |
| a | 11 | 5–15 | 16 % | 67,8 | 18 % |
| b | 8 | 8–22 | 18 % | 69,1 | 18 % |
| c | 10 | 6–18 | 18 % | 68,5 | 18 % |

Variant b valdes: samma kort, bara mer guld på dem, så leken ser likadan
ut och inget annat ändras. Guldet ur leken ligger mitt i målet 15–25 %.
Klasserna vinner mellan 20 och 30 % (17–33 % före rummens lek).
Örtkvinnan dör oftast, 26 %; boet och falluckan tar henne. Det får
provspelen visa. Antalet varelser och fällor ändrades inte.

Steg 1 är det stora: det mesta som rör ett nytt rum i `game.go`,
`events.go` och `monster.go` ändras, och sökandet försvinner i samma
commit. Regelversionen räknas upp.

## Frågor

Med förslag och skäl (2026-12-15).

1. **Ska rummens lek ersätta sökandet direkt, eller provas som ett eget
   läge?** *Bestämt 2026-12-15: rummens lek ersätter sökandet direkt, i
   ett steg.* Förslaget var två steg, först faran och sedan gåvorna, för
   att ändra en sak i taget; ägaren vill ha allt på en gång. Simuleringen
   före och efter mäter båda sakerna i samma körning.
2. **Ska läget visa bara antalet kort kvar, eller hur många av varje
   slag?** Förslaget: bara antalet.
   - Med antalet per slag blir de sista rummen förutsägbara. "Inga
     varelser kvar" tar bort spänningen, och spelet blir en uträkning som
     den som räknar vinner.
   - Antalet räcker för det viktiga: hur mycket av tornet som är oöppnat
     och hur bråttom det är.
   - Boken visar lekens sammansättning från början, så den uppmärksamme
     kan uppskatta resten. Det belönar att vara vaken, inte att räkna.
3. **Ska S bli att lyssna, eller vara ledig?** Förslaget: ledig.
   - Spelet har gått mot färre tangenter: föremålen verkar av sig själva,
     och klassen önskas i lobbyn. En ny tangent går åt andra hållet.
   - Att lyssna skulle överlappa ljuden genom väggarna, varslen och
     Kartritaren, som redan säger något om rummen runt en.
   - Vänta (V) finns kvar som sättet att stanna. Visar provspelen att
     man saknar något att göra i ett rum kan att lyssna föreslås då.
4. **Hur mycket guld ska leken ha?** Förslaget: ungefär tre nävar i hela
   leken, åtta mynt med 5–15 guld (cirka 80), och det kalla guldet (40)
   på nivå 3.
   - Siffran i chanskort.md var för hög. I dag hittar man 5–30 guld när
     ett sök ger mynt, vilket det gör ungefär vart femte sök, och
     AI-spelarna söker 1,5 gånger per vandring. Det blir omkring 20 guld
     per torn. Tio mynt med 5–30 guld vore 175, åtta gånger mer och
     nästan sex nävar (en näve är 15–45, ungefär 30).
   - Ett kort ska vara värt ungefär en tredjedel av en näve. Det räcker
     för att det ska löna sig att gå först, men aldrig för att slippa
     kammaren.
   - Skillnaden mellan vandrarna som leken ger ska vara mindre än en
     näve, så att kammaren och striderna avgör vem som vinner.
   - Mät andelen guld som kommer ur leken. Målet är 15–25 %.
5. **Ska tornets händelser bli en lek?** Förslaget: nej, inte nu. Steg 6
   stryks tills något behöver det.
   - Spelarna ser ingen skillnad: händelserna kommer som i dag.
   - Vikterna och högsta antalet fungerar och är provade. En lek ändrar
     rytmen för tjugotre händelser utan att något blir bättre.
   - Det enda skälet vore att boken ska visa tre lekar likadant, och den
     kan visa händelserna som en lista.
