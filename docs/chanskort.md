# Förslag: chanskorten ersätter sökandet

Status: förslag 2026-12-15. Inget är byggt. Idén kommer från Chanskort
vid sökning i [att-gora.md](att-gora.md) och är här utvecklad till ett
system som helt ersätter dagens sökande, med striderna genomtänkta.

## Hur sökandet fungerar i dag

- Ett drag, S, letar igenom rummet. Varje rum kan sökas en gång.
- Utfallet slumpas efter vikter i `sok.vikter` i `data/fallor.json`:
  skatt 3, dryck 2, hemlig gång 2, fälla 2, föremål 2 och inget 3. Varje
  utfall har lika stor chans varje gång, för alla, hela vandringen.
- Ett föremål väljs efter sin vikt i `data/foremal.json`, och samma
  föremål kan hittas hur många gånger som helst. Den som bär den ena
  delen av en kombination hittar den andra lättare (`del_vikt`).
- Klasserna: Legoknekten och Ormtjusaren hittar hälften så mycket guld,
  Tjuven hittar aldrig drycker men oftare föremål, Kartritaren hittar
  alltid en hemlig gång om det går, och Pilgrimen låter förbannade
  föremål ligga.
- I striden: den som söker medan en varelse står i rummet är oberedd.
  Varelsen kanske anfaller (lynnet), och då träffar den lättare
  (`oberedd` i `data/monster.json`). Sedan söker man. Mot en annan
  vandrare är den som söker också lättare att träffa.

I 300 AI-vandringar sökte varje vandrare i snitt 1,5 rum. Inget sök
skedde med en varelse i rummet (AI:n anfaller alltid) och 6 av 1 430
med en annan vandrare där. Människor söker troligen oftare och vågar mer.

## Idén

Tornet har en **lek**, som ormen har sin i kammaren. Den som söker drar
översta kortet, och kortet är det man hittar. Ett draget kort är borta.

Det ger tre saker dagens vikter inte ger:

1. **Tornet tar slut på det goda.** Den som söker tidigt tar de bästa
   korten. Den som söker sent hittar oftare damm och fällor. Det blir
   ett val mellan att leta nu och att gå mot kammaren.
2. **Varje föremål finns bara en gång.** Den som har svärdet med rött
   fäste vet att ingen annan kan hitta det.
3. **Leken ändras med tornet.** När avslöjandet når en ny nivå blandas
   mörkare kort in, så att tornet blir farligare att leta i.

## Ett kort i varje rum, eller bara när man söker?

(Tillagt 2026-12-15 på ägarens fråga.) Det avgör hur rummen skapas, så
det behöver bestämmas före allt annat.

### Hur ett rum skapas i dag

Ett rum finns inte förrän någon ser in i det eller går dit (`build` i
`game.go`). Då bestäms, i den ordningen och ur fröet:

1. dörrarna, så att väggarna hänger ihop med grannarna och ingen blir
   instängd (`keepWayOut`),
2. om ett varsel redan har sagt vad som väntar: det (`fulfilOmen`),
3. annars kanske en varelse (`spawnMonster`, chansen `chans` i
   `data/monster.json`), och om ingen varelse kom, kanske en fälla
   (`handelsechans` 0,45 i `data/fallor.json`), utom bredvid porten.

Vad man hittar när man söker bestäms inte då, utan först när någon söker
(`search` i `events.go`). Rummet bär alltså sin fara från början men
inget fynd.

Kartritaren och händelsen Fällorna visar sig skapar rum innan någon går
in i dem. Innehållet bestäms ändå då, som när ett varsel ges.

### Tre sätt

**A. Bara när man söker (förslaget ovan).** Rummen skapas som i dag, och
S drar ett kort.

- Det man vinner: sökandet förblir ett val med ett pris. Man ger en
  runda, och står en varelse eller en vandrare där är man oberedd. Det är
  det val striden saknar i dag.
- Det man förlorar: leken töms långsamt. AI-spelarna söker 1,5 rum per
  vandring, så fyra vandrare drar ungefär sex kort av fyrtio. Tornet tar
  då aldrig slut på det goda, och tävlingen om korten märks inte. Leken
  måste vara mycket mindre än antalet rum, ungefär 12–16 kort, och
  sökandet måste löna sig mer, för att det ska kännas.

**B. Ett kort varje gång man kommer in i ett nytt rum.** Leken ersätter
inte bara sökandet utan hela rummets innehåll: varelsen, fällan, guldet
och fyndet är kort ur samma lek, och den som först kommer in vänder det.

- Det man vinner: ett enda system för allt som finns i tornet, och ett
  kort för varje rum, vilket är spännande. Leken töms i takt med att
  tornet upptäcks, så den som går först och snabbt tar det bästa. Att
  blanda in mörkare kort när tornet förändras gör de sena rummen farligare
  av sig själv.
- Det man förlorar: draget S försvinner, och med det valet att stanna och
  leta. Det enda valet blir vart man går. Varelser och fällor blir lika
  slumpade som fynden, i stället för att ha egna chanser och regler.
- Det som måste byggas om: `build` slutar slå om varelse och fälla och
  drar i stället ett kort. Varslen tar ut sitt kort ur leken i förväg.
  Rummen bredvid porten drar ur en hög utan faror. Kartritaren och
  Fällorna visar sig drar kort för rum som ingen har gått in i, så de
  tömmer leken utan att någon har tagit något. Kortet måste då ligga kvar
  i rummet tills någon går in. Det är nästan en ny motor för tornet.

**C. Kortet läggs i rummet när det skapas, och S vänder det.** Ett
mellanting: när ett rum skapas dras ett kort ur leken och läggs
osynligt i rummet. Varelser och fällor bestäms som i dag. Den som söker
vänder kortet som ligger där.

- Det man vinner: leken töms i takt med att tornet upptäcks, som i B, så
  det goda tar slut och de rum som skapas sent får de mörkare korten. Men
  kortet ligger kvar tills någon söker, så sökandet är kvar som val, med
  risken i striden från A. Ett rum som andra har gått förbi utan att söka
  kan fortfarande ha det bästa kortet; det blir en anledning att gå
  tillbaka, och att söka där någon annan just har gått.
- Det man förlorar: lite av överraskningen. Det man hittar var bestämt
  innan man kom, som med varslen i dag.
- Det som måste byggas: `build` drar ett kort och lägger det i rummet
  (ett fält bredvid `Event`), efter dörrarna och faran. `search` vänder
  det i stället för att slumpa. Leken är lika stor som antalet sökbara
  rum, så varje rum får precis ett kort. Kartritaren och Fällorna visar
  sig drar kort för rummen de skapar, men korten ligger kvar där, så
  ingen förlorar något. Slagrutan, om den byggs, kan läsa kortet.

### Förslaget

**C.** Den behåller sökandet som ett val, och med det striden runt det,
men ger leken den tävling som A saknar: tornet tar slut på det goda när
det upptäcks, inte när någon söker. Rummen skapas som i dag, med en rad
till. B är ett större spel och värt att pröva senare, men det tar bort
ett av de få valen man har i ett rum.

Väljs C ändras avsnitten nedan så här: leken dras när rummen skapas och
inte när man söker; antalet kort som är kvar säger hur mycket av tornet
som är okänt, snarare än hur mycket som är taget; och de mörkare korten
på nivå 2 och 3 hamnar i de rum som skapas därefter.

## Om B väljs (spånat 2026-12-15)

Det samlade förslaget om B står i [rummens-lek.md](rummens-lek.md).

Ägaren vill se hur spelet förändras med B: ett kort varje gång någon
kommer in i ett nytt rum, och leken som allt som finns i tornet. Det här
är tankar, inte beslut.

### Vad tornet blir

I dag har ett nytt rum en fara som bestäms när rummet skapas (20 % en
varelse, annars 45 % en fälla, utom vid porten), och fynden bestäms först
när någon söker. Med B finns bara leken. För ett torn på 9 × 9 är det
ungefär 76 kort, ett för varje rum utom portarna och kammaren:

| Kort | Antal | Som i dag |
| --- | --- | --- |
| Varelse | 15 | 20 % av rummen |
| Fälla | 24 | ungefär 36 % |
| Mynt | 10 | det man hittar när man söker |
| Dryck | 4 | |
| Föremål | 5 | |
| Hemlig gång | 4 | |
| Tomt | 14 | rum där inget händer |

Rummen runt portarna drar ur en egen liten hög utan faror, så att ingen
dör i sitt första steg, som `trygg_vid_porten` i dag.

### Vad som förändras för den som spelar

**Varje nytt rum är ett kort.** I dag är ett nytt rum en risk utan
belöning, tills man stannar och söker. Med B är det en lott med både
fara och gåva, och den som kommer först tar den. Det är en ren kapplöpning
om det okända: kända rum är tomma, och den som går först och snabbt drar
flest kort. Det belönar den som vågar gå in i det okända och straffar den
som följer i någons spår.

**Faran tar slut.** Leken har femton varelser och tjugofyra fällor, och
inte fler. När många fällor redan har slagit till är det tryggare att gå
in i ett nytt rum. Visar läget hur många kort av varje slag som är kvar
blir det ett eget spel att räkna kort ("nio varelser kvar, fyra fällor").
Visar det bara hur många kort som är kvar blir det en känsla mer än en
uträkning. Förslaget: bara antalet, som i C.

**Draget S försvinner.** Det enda valet i ett tomt rum blir vart man går
härnäst. Tangenten kan bli ledig, eller få en ny mening: att **lyssna**
efter vad nästa rum gömmer (en runda, och man får veta om kortet där är
en fara), så att valet att stanna kvar i ett rum finns kvar i en annan
form. Det är ett nytt drag och kräver ett eget förslag.

**Guldet kommer från att gå, inte från att stanna.** I dag söker en
AI-spelare 1,5 rum per vandring. Med B vänder varje vandrare tio till
tjugo kort. Mynten måste därför vara färre eller mindre, så att guldet i
leken tillsammans är ungefär det man hittar i dag. Kammaren blir
viktigare i jämförelse, eftersom leken tar slut men kammaren inte gör
det.

**Tornet tar slut på överraskningar.** Sent i vandringen är det mesta
vänt, och då finns bara kammaren, striderna och vandrarna kvar. Det
passar avslöjandet: de mörkare korten på nivå 2 och 3 blandas in i det
som är kvar, så att de sista rummen man öppnar är de farligaste.

### Hur rummen skapas

Rummen byggs i dag när någon ser in i dem (`build` i `game.go`), före
någon går in: kartritaren ser grannrummen, och dörrarna måste bestämmas
när ett rum blir synligt. Kortet kan därför inte dras när rummet byggs om
B ska vara "den som kommer in vänder", för då skulle kartritaren och
Fällorna visar sig ta kort ur leken som ingen har vänt.

Två sätt:

- **Kortet dras när någon går in.** `build` gör bara dörrarna. Den som
  först kliver in drar överst ur leken (`enterRoom`). Det är det enklaste
  och ger en ren kapplöpning: ingen vet vad ett rum gömmer, och leken
  töms i den ordning rummen öppnas.
- **Kortet dras när rummet byggs men vänds när någon går in.** Som C, men
  vänds av sig självt. Det behövs för det som ska veta i förväg: varslen,
  Fällorna visar sig, kartritaren och slagrutan.

Förslaget: **dra när någon går in**, och låt det som vill veta i förväg
dra kortet tidigare och lägga det upp- eller nedvänt i rummet. Ett varsel
drar alltså kortet ur leken och lägger det i rummet, som `omen` gör i dag.

### Varelserna

Varelserna är det svåraste:

- I dag finns en varelse i rummet innan någon kommer in, hörs genom
  väggarna och vandrar mellan rummen (`wanderMonsters`). Kommer den ur ett
  kort först när någon kliver in försvinner ljuden från varelser i rum
  som ingen har öppnat, och varningen med dem.
- **Förslag:** ett varelsekort vänds redan när rummet byggs, alltså när
  någon ser in i det eller går bredvid det, och varelsen står där från
  början som i dag. Fällorna och gåvorna vänds när någon går in. Leken är
  fortfarande en, men varelserna "kliver fram" när rummet syns. Det
  behåller ljuden och att man kan välja bort ett rum med en varelse i.
- De vandrande varelserna kommer alltid ur leken. När de är slut är
  tornet tomt på varelser, och det som finns kvar är det som redan går
  omkring.
- Varelsens guld är kvar som i dag. Leken ändrar inte striden, men eftersom
  det bara finns femton varelser blir varje strid något man kan räkna med.

### Fällorna

- Fällorna vänds när någon går in och slår till som i dag, och lämnar
  sitt tecken (`Mark`).
- **Tornet förändras** (fällorna ändras från nivå 3) gäller fällorna i
  leken och de som ligger nedvända, inte de som redan har slagit till.
- Sökets fälla, att man letar för noga, försvinner: det finns inget
  sökande.

### Klasserna

| Klass | Med B |
| --- | --- |
| Kartritaren | Ser grannrummen som i dag, och ser om kortet där är en fara (vänt nedåt, med en markering), men inte vilken. |
| Tjuven | Vänder hen ett tomt kort drar hen ett till, en gång per rum. |
| Legoknekten, Ormtjusaren | Hälften av myntkortens guld. |
| Pilgrimen | Ett förbannat föremål läggs underst i leken. |
| Örtkvinnan | Drycker ur leken ger ett liv till. |

Kartritaren blir starkare än i dag, eftersom att veta var faran ligger är
värt mer när varje rum är ett kort. Det ska mätas.

### Striden och de andra vandrarna

- Med C och A är det farligt att söka med någon i rummet. Med B finns
  inget sökande, så den risken försvinner. I stället blir det farligt att
  **vara först**: den som kliver in i ett nytt rum med en annan vandrare
  bakom sig vänder kortet, och den andra ser vad det var. Tar man ett
  föremål eller guld kan den bakom anfalla.
- Två som kliver in i samma nya rum samma runda: den som avgörs först
  (ordningen ur fröet, som i dag) vänder kortet. Det är rättvist över
  många rundor men kan kännas slumpat. Ett alternativ är att båda ser
  kortet och att det delas, men det belönar samarbete och passar inte den
  individuella tävlingen.

### Vad som blir enklare

- Ett system för allt i tornet: `spawnMonster`, `randomTrap`,
  `handelsechans`, `sok.vikter` och `search` ersätts av leken.
- Varslen blir enklare: de lägger ett kort i ett rum.
- Boken kan visa leken som den är, med antalen, i stället för chanser.

### Vad som går förlorat

- Valet att stanna och söka, och med det de tysta rundorna där man väger
  en säker runda mot solen.
- Att samma frö ger samma rum oavsett i vilken ordning de öppnas. Med B
  beror innehållet på ordningen, vilket gör vandringar mindre lika
  varandra men gör det svårare att jämföra två vandringar med samma frö.
  Uppspelningen fungerar ändå, eftersom dragen avgör ordningen.
- Svårigheten (`data/svarighet.json`) ändrar i dag chanserna. Med B måste
  den ändra lekens sammansättning i stället.

### Steg om B väljs

| Steg | Vad |
| --- | --- |
| 1 | Leken med dagens chanser som kort, dragen när någon går in. Varelserna vänds när rummet byggs. Simulering före och efter, med samma antal varelser, fällor och guld i genomsnitt. |
| 2 | Varslen, kartritaren och Fällorna visar sig lägger eller ser kort i rummen. |
| 3 | S tas bort, eller blir att lyssna (eget förslag). |
| 4 | Antalet kort kvar i läget, och leken i boken. |
| 5 | Klasserna, de nya korten och det mörkare på nivå 2 och 3. |
| 6 | AI:n väljer väg efter okända rum och leken, och en simulering med 1000 vandringar. |

Steg 1 är det stora: det är en ny motor för vad ett rum innehåller, och
det mesta i `game.go`, `events.go` och `monster.go` som rör ett nytt rum
ändras.

### Frågor om B

1. Ska varelserna vändas när rummet syns (förslaget) eller när någon går
   in?
2. Ska S försvinna, eller bli att lyssna?
3. Ska läget visa bara antalet kort kvar, eller hur många av varje slag?
4. Ska två som kliver in i samma rum samtidigt lottas, som förslaget,
   eller dela?
5. Ska B provas som ett eget läge först, vid sidan av dagens torn, eller
   ersätta det direkt? Spelet har bara ett läge i dag, så ett eget läge
   vore nytt.

## Leken

- **En lek för hela tornet**, gemensam för alla. En lek per vandrare
  vore rättvisare, men den gör inte att man tävlar om korten, och det är
  hela poängen.
- **Lika många kort som sökbara rum**, så att leken aldrig tar slut
  innan rummen gör det. Det som tar slut är de goda korten.
- **Fröet blandar leken**, så samma frö ger samma lek.
- Korten står i `data/chanskort.json` med id, antal, nivå (när kortet
  blandas in), bild, rubrik, texter och verkan. Verkan styrs av id:t i
  koden, som fällorna i dag.
- **Det man ser:** i läget i vandringspanelen står hur många kort som är
  kvar i leken, i ett rum som går att söka. Ingen ser vilka kort som är
  kvar. Boken visar hela leken som den är från början, med antalen.

### Korten från början

Dagens utfall blir kort, ungefär i dagens andelar (tal för ett torn med
40 sökbara rum):

| Kort | Antal | Vad det gör |
| --- | --- | --- |
| Mynt | 10 | 5–30 guld, som i dag. Några kort har mer och några mindre. |
| Dryck | 5 | En dryck. |
| Hemlig gång | 5 | Öppnar en vägg, som i dag. Finns ingen vägg att öppna blir det tomt. |
| Sökets fälla | 4 | Utlöser en slumpad fälla, som i dag ("Du letar för noga …"). |
| Föremål | 6 | Var sitt föremål, valda ur `foremal.json` efter vikt när leken blandas. Inga dubbletter. |
| Damm | 10 | Inget, med fler texter än i dag. |

### Nya kort

De som **hjälper**, ett av varje:

- **Kartbiten:** visar två till tre rum runt dig på din karta.
- **Det lösa fjället:** ormen sover djupare. Ett vakna-kort i ormens lek
  byts mot ett sov-kort.
- **Spåren:** säger åt vilket håll den närmaste vandraren gick.
- **Varslet:** ett varsel om ett rum som ingen har varit i, som de varsel
  som finns i dag (`omens.go`).

De som **stjälper**, blandas in på nivå 2 och 3:

- **Den lösa stenen:** ett vakna-kort läggs i ormens lek. Ormtjusaren ser
  det.
- **Boet:** en varelse kryper fram ur väggen (se Striden).
- **Falluckan:** ner i källarvalven, som golvet som ger efter.
- **Det kalla guldet:** 40 guld, men ormen blir oroligare och alla hör
  åt vilket håll mynten låg.

Kort som **påverkar andra**, kanske senare:

- **Röret i väggen:** du hör ett rum långt bort, och de där hör dig.
- **Gömstället:** du lämnar guld som bara du kan hämta. Dör du hittar
  nästa som söker där guldet.

Gluggen, att solen backar en handsbredd, är inte med: solen är den
enda klockan alla delar, och den ska inte gå att dra.

### När tornet förändras

På nivå 2 och 3 (`reveal.go`) byts några Damm i resten av leken mot
korten som stjälper, och leken blandas om. Hur många kort som är kvar
ändras inte. Den som söker sent drar alltså ur en lek som är både tömd på
det goda och mörkare.

## Klasserna

Fördelarna och svagheterna blir regler för hur man drar:

| Klass | I dag | Med leken |
| --- | --- | --- |
| Legoknekten | Hälften så mycket guld | Hälften av myntkortets guld. Resten är borta. |
| Ormtjusaren | Hälften så mycket guld | Som Legoknekten. Ser dessutom när den lösa stenen eller det lösa fjället ändrar ormens lek. |
| Tjuven | Oftare föremål, aldrig drycker | Drar om ett Damm, en gång per sök. En dryck läggs tillbaka underst i leken i stället för att tas. |
| Kartritaren | Alltid en hemlig gång om det går | Drar hen Damm och en vägg går att öppna blir det en hemlig gång. Damm-kortet är förbrukat. |
| Pilgrimen | Låter förbannade föremål ligga | Ett förbannat föremål läggs tillbaka underst i leken, så att någon annan kan dra det. |
| Örtkvinnan | – | Som i dag. |

**Kombinationerna:** `del_vikt` går inte i en lek, eftersom ingen vikt
finns. I stället: den som bär den ena delen och drar Damm ser nästa kort.
Är det den andra delen tar hen den. Annars ligger kortet kvar överst och
ingen vet vad hen såg.

## Striden

Leken ändrar inte hur en strid går, men den ändrar varför man söker när
det är farligt och vad som händer efteråt.

**Att söka medan en varelse står i rummet.** Som i dag: varelsen kanske
anfaller och träffar lättare, och sedan drar man ett kort om man
fortfarande står. Med leken blir det värt mer att våga: det bästa kortet
kan vara borta om man först slåss klart och någon annan hinner före.
Det är det val striden saknar i dag, när AI:n aldrig söker med en varelse
i rummet. Faller man eller hamnar i källarvalven av slaget dras inget
kort.

**Kort som startar en strid.** Boet låter en varelse krypa fram. Står det
redan en varelse i rummet kryper ingen ny fram; den som står där blir
argare i stället (lynnet 100 nästa runda), och kortet är förbrukat. Det
blir aldrig två varelser i ett rum, som i dag.

**Sökets fälla mitt i en strid.** Som i dag kan den slå till medan en
varelse står där. Fast i ett galler är man fortfarande i striden, och då
kan man bara anfalla eller hålla garden.

**Mot andra vandrare.** Den som söker är oberedd också mot vandrare, som
i dag. Två nya regler, eftersom leken gör det man drar värt att ta:

- Den som står i samma rum ser vad du drog: rubriken på kortet, som
  "Sigge hittar en dryck". Synligheten säger att man ser varandra i samma
  rum, så det följer av den. Guld syns i vinken som i dag.
- Ingen kan dra medan en annan vandrare anfaller en i samma runda;
  anfallet avgörs först, och den som faller drar inget.

Det gör det farligt att söka med någon i rummet och lockande att anfalla
den som just drog något bra. Det är den individuella tävlingen, inte
samarbete.

**Varelsernas guld** stannar utanför leken. Den som fäller en varelse får
dess guld som i dag. Striderna blir då, när de goda korten är dragna, den
säkraste vägen till guld utanför kammaren. Det kan göra senare rundor
blodigare, och det ska mätas.

**Föremål för striden.** Det man drar ur leken verkar av sig själv som
alla föremål. Ormtanden (dina träffar mot varelser tar två liv, tre
gånger) är struken i [att-gora.md](att-gora.md): den liknar Kniven som
minns och behövs inte för leken.

## AI-spelarna

- AI:n söker oftare när leken är ny och mer sällan när den är tömd
  (`sok_chans` gånger andelen kort kvar av de goda, ungefär).
- AI:n vet inte vad som är kvar, men den ser antalet som alla andra.
- Personligheten `nyfiken` söker även med en varelse i rummet om lynnet
  är lågt, så att simuleringen säger något om det valet.

## Det som inte ändras

- S är fortfarande draget, och ett rum kan sökas en gång.
- Kammaren och kistan med två lås: S tar en näve där, som i dag.
- Spelkortet är det dragna kortet, med bild, rubrik och text.
- Siffrorna står på kortets rader, som i dag.

## Steg

Varje steg är en commit och kan provas för sig.

| Steg | Vad |
| --- | --- |
| A | Leken med dagens utfall: `data/chanskort.json`, blandning ur fröet, `search` drar i stället för att slumpa. `sok.vikter` tas bort. Simulering före och efter. |
| B | Föremålen som kort, utan dubbletter, och kombinationernas titt på nästa kort i stället för `del_vikt`. |
| C | Klasserna efter tabellen ovan. |
| D | Antalet kort kvar i läget, och boken med leken. |
| E | Striden: boet, att den i rummet ser vad man drog, och att anfallet avgörs före draget. |
| F | Korten som hjälper och stjälper, och det mörkare på nivå 2 och 3. Kortbilder och texter på båda språken. |
| G | AI:n och en simulering med 1000 vandringar: guld per vandrare, döda, strider per vandring och vilka kort som dras. |

## Frågor

1. Ett kort i varje rum, bara när man söker, eller kortet i rummet när
   det skapas (A, B eller C)? Förslaget: C. Väljs B gäller också
   frågorna under Om B väljs.
2. En lek för hela tornet eller en per vandrare? Förslaget: en för hela
   tornet.
3. Ska antalet kort kvar synas? Förslaget: ja, men inte vilka.
4. Ska den i samma rum se vad man drog? Förslaget: ja, rubriken.
5. Ska röret i väggen och gömstället vara med från början, eller vänta?
   Förslaget: vänta.
6. Ska striderna ge mer guld, om leken gör att det finns mindre att
   hitta sent? Förslaget: mät först (steg G).
