# Slumpade händelser, ormen som flyttar sig och breven

Förslag och bygge 2026-11-24, och nio händelser till samma kväll. Allt är
byggt.

## Breven

Brevet togs bort 2026-12-13. Dess texter blev ekon som hörs en gång på
varje nivå (`ekon` i `avslojande.json`, `dealEchoes` i `reveal.go`), och
händelsen Brevet under dörren försvann med det. Det som stod här förut:

Ett brev hade en rad i marginalen som pekar mot något i just det här
tornet (`letterTip` i `items.go`, `brev_tips_*` i `foremal.json`):
åt vilket håll ristningen finns om vandraren inte har läst den, annars
närmaste varelse, och annars kammaren. Brevet om att inte gå till mitten
"första dagen" säger nu att man ska vänta tills man har hört andetagen.

## Kammaren och ormen

- **Nära mitten.** Kammaren låg i ett av rummen i mittens 3 × 3,
  slumpat efter vandringens frö (`spridning` i `ormen.json`, `placeChamber`
  i `game.go`). Samma dag ersattes det av en fri men ganska rättvis plats
  ([ormens-plats.md](ormens-plats.md)); mitten finns kvar som
  `"plats": "mitten"`, och testerna använder det med spridning 0.
- **Ormen flyttar sig när den vaknar.** Den kryper till en ny plats med
  samma regler som när den placerades (`moveChamber` i `serpent.go`). Den
  gamla kammaren blir ett vanligt rum med 15–45 guld löst på golvet åt
  den som kommer först (`spillGold` i `guld.go`). Den nya kammaren får de
  dörrar rummet redan hade, och en varelse som stod där flyr.

## Händelserna

Från runda 4 kan en händelse hända i slutet av varje runda, med chansen
0,12 (`data/handelser.json`, `tornhandelser.go`). Alla inne i tornet får
ett spelkort med händelsens bild och rubrik, och åt vilket håll den hände;
den som står där får en egen text. Varje händelse står i krönikan
(`kronika_handelse_<id>`).

| Händelse | Bild | Vad som händer |
| --- | --- | --- |
| Ljus genom gluggarna | `gluggar` | mörkret biter inte på någon i tre rundor |
| Ett ras | `ras` | ett rum man har gått i går inte att gå in i på tre rundor; den som stod där tar en skada och faller ner i valven, och bara hen vet om det (2026-12-16) |
| Den döde vandrar | `doden` | ett väsen av vita ben reser sig där någon har dött |
| Klockslaget | `klockslag` | solen sjunker en handsbredd, och den som står i kammaren får en säker näve |
| Klockan stannar | `klocka_stilla` | solen sjunker inte den rundan; aldrig när solen är full |
| Det klirrar | `klirrar` | alla hör åt vilket håll den som bär mest står, men inte vem; den rike och de bredvid får egna texter |
| Yngel ur väggen | `yngel_vagg` | ett yngel kryper fram hos den som står ensam längst från portarna; bara hen märker det |
| Ormen drömmer | `drom` | två kort läggs i ormens lek, sovkort eller vakna-kort; alla märker att ormen rör sig, och den i kammaren vet åt vilket håll |
| Fällorna somnar | `fallor_somnar` | i tre rundor slår inga fällor till; fällan i ett nytt rum klickar och är sedan borta; ett gillre ligger kvar och slår till efteråt |
| Fällorna visar sig | `fallor_visar` | nästa fälla var och en kliver in i syns i tid, och man kliver förbi (2026-12-16, docs/bara-det-egna.md; förut fick fällorna bakom allas dörrar sina tecken) |
| Den varma vägen | `varm_vag` | i fyra rundor känns ormens värme två rum längre bort, utan riktning (2026-12-16; förut kände alla före nivå 2 åt vilket håll kammaren låg) |
| Gången mot kammaren | `gang` | en vägg glider undan i rummet där någon står, åt kammarens håll, och där finns nu en dörr; de andra hör inget (2026-12-16) |
| Varelsen drar sig undan | `undan` | en varelse som någon har stridit mot i tre rundor eller mer drar sig undan, med sina sår, till ett rum som ingen har gått i |

Händelserna gynnar bara den som drabbas eller hinner dit först, så att
tävlingen förblir var och ens.

Tornet andas, Ömsat skinn, Draget, Tornet sluter sig, Kryp som flyr och
Spåren glöder (mellan vandrarna) togs bort 2026-12-13, eftersom de
påverkade spelet minst (lattare-handelser.md). Ormens skinn hittas nu
som andra förbannade föremål. I deras ställe kom sex som gör vägen till
kammaren lite lättare (`lattare.go`); AI-spelarna går till källan före
vägen hem. Sedan 2026-12-16 visar fällorna sig och värms golvet bara i
det egna rummet, så AI:n går inte längre runt fällor eller åt ett håll
(docs/bara-det-egna.md).

### Händelserna mellan vandrarna

Åtta händelser kom till 2026-11-25, var och en med ett eget spelkort,
där vandrarna påverkar varandra (`vandrarhandelser.go`). Väggen faller,
där en vägg rasade mellan två vandrare så att de hittade varandra, togs
bort 2026-12-16 (docs/bara-det-egna.md):

| Händelse | Bild | Vad som händer |
| --- | --- | --- |
| Tornet drar tillbaka | `tillbaka` | den inne som bär minst guld får välja att dra tillbaka den som gick ut med mest; valet (T eller knappen Dra tillbaka i panelen Nu) är hens drag och gäller två rundor; den som dras in hamnar tre rum in, och den som drar får en fjärdedel av guldet som följer med in |
| Ormens blick | `blick` | en vandrare får ormens blick i sex rundor: var tredje näve väcker ormen, blicken går över till den man står i samma rum som (inte tillbaka till den som just gav den, så länge de står kvar tillsammans) och räknas ner varje runda, och när den släpper tar den 10 guld |
| Det klingande guldet (förut Skottpengen) | `skottpeng` | guldet hos den som bär mest klingar i tre rundor: den som träffar hen tar dubbelt så mycket |
| Skatan | `skata` | ett föremål som inte är förbannat flyger från en vandrare till en annan i ett annat rum; båda vet åt vilket håll den andre står |
| Golvet vrider sig | `vrider` | två vandrare i vanliga rum utan varelser byter plats |

**Tornet drar tillbaka** är aldrig frivilligt för den som dras in, men
den som drar får ormens blick. Den som dras in kommer in genom samma port
med fullt liv och utan föremål (de blev guld vid porten), och hamnar
tre rum in (`rum_in`) längs rum hen själv har gått igenom, så långt det
går: inte i kammaren, ett portrum, ett rasat rum eller ett rum med en
varelse eller en annan vandrare. Finns inget sådant rum står hen kvar i
porten. Hälften av guldet ligger säkert ute och läggs till när hen går ut
igen. Av den andra hälften, som följer med in, får den som drar en
fjärdedel (`andel`). Dör hen
eller blir kvar räknas bara den säkra hälften i placeringen. Det händer
bara en gång per vandrare, och bara medan porten är öppen och solen har
minst sex rundor kvar (`sol_minst_rundor`, sedan 2026-12-13 räknat i
rundor och inte i handsbredder).

Blicken och det klingande guldet står bland tecknen (⊙ och ¤) med rundorna kvar.
Skatan flyttar föremålet som det är: ett ägg som har kläckts eller ett
öga som har vänt är detsamma hos den som får det. Flyttar kammaren in i
rummet med kistan flyttar tornet kistan till ett annat rum.
Kistan står som en rad i panelen Nu i rummet där den finns.

Chansen per runda är fortfarande 0,12, så varje händelse kommer mer
sällan. En simulering av 1500 vandringar med fyra AI-spelare (frö 1)
ändrades lite: guldet hos dem som kom ut med skatt blev 53,2 i stället
för 54,2, och alla klasser vinner 19–31 % som förut.

De nio sista kom till 2026-11-24. En händelse kan sakna `text`, och då
märker bara den det händer något (`har`). `bredvid` är texten för de
andra i samma rum, `har_annars` det den får när det gick åt andra hållet
(ormen som drömmer), `avstand` hur nära kammaren krypen syns och
`ormkort` hur många kort ormen som drömmer lägger i leken. Chansen per
runda är densamma, 0,12, så de gamla händelserna kommer mer sällan än
förut. I en simulering av 1500 vandringar med fyra AI-spelare ändrades
lite: något mindre guld hos dem som kom ut (53 mot 55) och Kartritaren
vann 19 % i stället för 21 %.

## Balansen

Med den slumpade kammaren vann Kartritaren, som ser alla rum som någon har
hittat, för ofta (23–26 %), och Ormtjusaren för sällan (12–14 %).
Kartritaren har därför ingen egen dryck längre, och Ormtjusaren har Kraft
2 och Försvar 3. Efter det vinner alla klasser 13–21 % i simuleringen
(3000 vandringar, frö 1 och 5001, Normal och Svår).

## Inte byggt

- AI:n drar tillbaka den som gick ut ungefär sex gånger av tio när den
  får välja, och bänder upp kistan när någon annan står i rummet. Sedan
  2026-12-13 söker den med ormens blick upp den vandrare den senast såg,
  och den stridslystna jagar den som har ett pris på sig
  (`ai_blick.go`, docs/smasakerna.md). Den vet bara var de andra är när
  den har sett dem, och minns det i sex rundor.

- AI-spelarna går efter klirret sedan 2026-12-13 (modigare-ai.md), och
  efter det kalla guldet sedan 2026-12-15.
- Guld ur sprickan, Den glömda packningen, Källan och Kistan med två lås
  togs bort som händelser 2026-12-15: mynten och föremålen är kort i
  rummens lek, och källan och kistan är fasta kort där
  (docs/rummens-lek.md, steg 4).
- AI-spelarna minns ett rasat rum när de har gått in i väggen av det
  (sedan 2026-12-13); de går inte efter löst guld.
- Ett rasat rum syns på kartan sedan 2026-12-13, med en hög sten, när man
  har sett det eller gått in i väggen av det (smasakerna.md).
