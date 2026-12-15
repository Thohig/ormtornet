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
gånger) är kvar i [att-gora.md](att-gora.md), men liknar Kniven som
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
   det skapas (A, B eller C)? Förslaget: C.
2. En lek för hela tornet eller en per vandrare? Förslaget: en för hela
   tornet.
3. Ska antalet kort kvar synas? Förslaget: ja, men inte vilka.
4. Ska den i samma rum se vad man drog? Förslaget: ja, rubriken.
5. Ska röret i väggen och gömstället vara med från början, eller vänta?
   Förslaget: vänta.
6. Ska striderna ge mer guld, om leken gör att det finns mindre att
   hitta sent? Förslaget: mät först (steg G).
