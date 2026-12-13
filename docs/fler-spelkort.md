# Fler spelkort, och loggen

Förslag 2026-12-13. Allt är byggt; provspelet står i provspel/provspel-2026-12-13-4.md.

En subagent gick igenom alla ställen där spelet skriver en rad i loggen
och letade efter det som händer en vandrare utan att bli ett spelkort.
Ljuden genom väggarna, andetagen, näven och skriket är redan kort
(docs/ljuden-som-kort.md), och den som blev kvar när timglaset höll solen
åt någon annan fick sitt sista kort samma dag. Här är ett kort för allt
som är kvar, och sist vad det betyder för loggen.

Kolumnerna: **slag** är kortets sort i ordningen under `spelkort`
(`data/texter.json`), **bild** ett motiv som redan finns i `web/kort.js`
eller *ny*, och **svag** ett kort med nedtonad bild för det som nästan
hände eller bara är bra att veta. Texten på kortet är den text som står i
loggen i dag; bara rubrikerna är nya, på båda språken.

## Det som ändrar guld, liv, plats, föremål eller utfallet

| Vad | Nyckel och fil | Slag | Rubrik | Bild | Svag |
|---|---|---|---|---|---|
| Giftet tar ett liv | `gift`, `game.go` | `gift` (ny, efter `falla`) | Giftet bränner | `dimma` | |
| Giftet släpper | `gift_slut` | `gift` | Giftet släpper | `dimma` | ja |
| Repet drar en ur källarvalven | föremålets `verkar`, `useItem` | `foremal` | föremålets namn | `rep` | |
| Veken skyddar mot mörkret | `verkar` | `foremal` | föremålets namn | `veke` | |
| Rökpulvret ger en säker flykt | `verkar` | `foremal` | föremålets namn | `rokpulver` | |
| Väskan behåller halva förlusten | `verkar` | `foremal` | föremålets namn | `vaska` | |
| Skölden tar ett slag och nöts | `verkar` | `foremal` | föremålets namn | `skold` | |
| Kastkniven träffar | `verkar`, `kniv_traff` | `foremal` | föremålets namn | `kastkniv` | |
| Flöjten och pipan drar om ormkortet | `verkar` | `foremal` | föremålets namn | `flojt`, `pipa` | |
| Spegeln visar vad som väntar | `verkar`, `spegel_*` | `foremal` | föremålets namn | `spegel` | |
| Ett föremål är förbrukat | `slut`, `items.go` | `foremal` | föremålets namn | föremålets | ja |
| Det törstiga svärdet tar liv | `tarst_tar` | `forbannelse` | föremålets namn | `tarst_svard` | |
| Kistan gick till någon annan | `handelse_kista_annan` | `handelse` | Kistan med två lås | `kista` | ja |
| Den ensamma får inte upp kistan | `handelse_kista_ensam` | `handelse` | Kistan med två lås | `kista` | ja |
| Det klingande guldet tystnar | `handelse_skottpeng_slut` | `handelse` | Det klingande guldet | `skottpeng` | ja |
| Tornet drar tillbaka misslyckas | `handelse_tillbaka_inte` | `handelse` | Tornet drar tillbaka | `tillbaka` | ja |
| Pilgrimen får en dryck vid nivåbytet | `klass_pilgrim_dryck` | `dryck` | En dryck | `dryck` | |
| En hemlig gång öppnar sig, också Kartritarens | sök, `events.go` | `gang` (ny) | En hemlig gång | `gang` | |
| Porten är stängd när man försöker gå ut | `port_stangd_har` | `port` | Porten är stängd | `port` | |
| En port darrar, varningen före | `port_darrar`, `change.go` | `port` | En port darrar | `port` | ja |
| Ett ras stänger vägen | `ras_stangt` | `handelse` | Rasat | `ras` | ja |
| Kammaren har flyttat | `ormen_flyttar`, `serpent.go` | `ormen` | Ormen kryper | `ror_sig` | |
| Ormen somnar om | `SomnarOm`, `serpent.go` | `ormen` | Ormen somnar | `sover` | |
| Slag mellan vandrare som missar | `pvp_inget`, `pvp_miss`, `pvp_garden_*` | `vandrare` | den andras namn | `vandrare` | ja för den som slog |
| Pilgrimen vägrar slåss | `klass_pilgrim_fred` | `vandrare` | den andras namn | `pilgrim` | ja |
| Striden väcker tornet | `pvp_tornet_kanner` | `ormen` | Ormen rör sig | `ror_sig` | |

## Det som är bra att veta

| Vad | Nyckel och fil | Slag | Rubrik | Bild | Svag |
|---|---|---|---|---|---|
| Solen sjunker fortare | `sol_fortare` | `sol` | Solen sjunker | `sol` | |
| En runda kvar | `sol_snart_en` | `sol` (stort, som `sol_snart`) | Solen går ner | `sol` | |
| Mörkret lättar | `morker_slut` | `morker` (ny) | Mörkret lättar | `fackla` | ja |
| Ljuset, ljusspegeln eller glödmasken tar mörkret | `ljus_morker`, `ljusspegel_morker`, `glodmask_morker` | `foremal` | föremålets namn | `ljusspegel`, `glodmask`, `gluggar` | |
| Man sitter fast | `fast` | `falla` | Fast | `fallgaller` | ja |
| Örtkvinnan står emot giftet | `klass_ortkvinna_gift` | `klass` (ny) | Örtkvinnan | `ortkvinna` | |
| Tjuven tar tyst | `klass_tjuv_tyst` | `klass` | Tjuven | `tjuv` | |
| Kniven som minns blir starkare | `kniv_minns_mer` | `foremal` | föremålets namn | `kniv_minns` | |
| En fälla sover | `falla_sover` | `falla` | fällans korta beskrivning | fällans | ja |
| Varelsen låter en fly eller hålla garden | `*_lugn`, `monster.go` | `varelse` | varelsens korta beskrivning | varelsens | ja |
| Striden blir lättare | `strid_trott`, `monster.go` | `varelse` | varelsens korta beskrivning | varelsens | |
| Man möter en annan vandrare, och vinken | `pack_*`, `pvp_fredat`, `pvp.go` | `vandrare` | den andras namn | `vandrare` | |
| Tornet tar ens steg, och lämnar tillbaka dem | `stilla_tar_over`, `stilla_tillbaka`, `tillbaka`, `takeover.go` | `ai` (ny) | Tornet tar dina steg | *ny*: en vandrare med trådar som en docka | |
| En annan kom ut | `andra_ut` | `ut` | den andras namn | `ut` | ja |
| En annan kom upp ur källarvalven | `kallare_ut_andra` | `kallare` | den andras namn | `kallare` | ja |
| Nivåbytet utan eko | `nivabyte`, `reveal.go` | `nivabyte` | Tornet förändras | `andas` | |
| Ledtrådarna, också ur packningen | `ledtrad`, `reveal.go` | `ledtrad` (ny, efter `varsel`) | En ledtråd | `eko` | |
| Förklaringarna på nivå 4 | `explainNow`, `explainAll` | `nivabyte` | Tornet förändras | `andas` | |

## Det som bara är stämning

De här kan bli svaga kort, men de kan lika gärna stå kvar som en rad
eller i rumsblocket:

| Vad | Nyckel | Förslag |
|---|---|---|
| Fortfarande i källarvalven | `kallare` | En rad; rundans kort för valven räcker |
| Mörkret i ett nytt rum | `morker_nytt` | Rumsblocket, som i ett ljust rum |
| Man går in i en vägg | `vagg` | En rad, som svar på draget |
| Ett tomt sök, en gång som inte leder någonstans | `inget`, `gang_ingen` | Svagt kort Du söker, bild `fackla` |
| Källan är redan full | `kalla_full` | En rad |
| Väskan är full, och föremålet blir liggande, också skatans | `foremal_full`, `foremal_ligger_full` | Svagt föremålskort med föremålets bild |
| Pilgrimen låter ett förbannat föremål ligga | `pilgrim_forbannad` | Svagt föremålskort, bild `pilgrim` |
| Man tvekade och gjorde inget | `tvekade` | En rad |

## Loggen

När allt ovan är kort står nästan ingenting kvar i loggen under
vandringen som inte redan står på ett kort:

- **rumsblocket**: rummets beskrivning när det är nytt och det man ser,
- **kortraderna**: ett minikort och en rubrik för varje kort, och
- **svaren på draget**: väggen, att man tvekade, och de få raderna om
  stämning ovan.

Rundans kort står redan på spelkortet, i raden på datorn, som minikort och
i Din vandring. Kortraderna i loggen säger alltså samma sak en gång till.
Rumsblocket finns däremot ingen annanstans, och det är det enda som
säger vad som finns i rummet, eftersom rummen inte har några namn.

Tre vägar:

1. **Loggen som nu**: rumsblocket och kortraderna. Ingenting att bygga,
   men loggen upprepar korten.
2. **Bara rummet och rundan** *(förslaget)*: under vandringen står bara
   rumsblocket för rummet man står i och rundans kort som minikort under
   det, där loggen står i dag. Lådan (L) visar Din vandring, rundans kort
   runda för runda, i stället för loggen med text. Det som inte är ett
   kort (svaren på draget) står en stund i panelen Nu. Den fulla loggen
   med text finns inte under vandringen, och i slutkrönikan finns
   redan Din vandring och guldboken runda för runda.
3. **Ingen logg under vandringen**: rumsblocket flyttar in i panelen Nu
   eller som en ruta på kartan, och allt annat är kort. Den som vill läsa
   om får göra det i slutkrönikan. Det kortaste, men rummets
   beskrivning får mindre plats, och telefonen har ont om plats under
   kartan redan.

Förslaget är väg 2. Den tar bort upprepningen men behåller det enda
loggen har som inget annat har, rummet, och lådan blir Din vandring, som
redan finns för den som har dött. Det kräver att allt ovan först blir
kort, annars försvinner saker; väg 2 är därför sista steget.

## Steg

1. Det som ändrar guld, liv, plats, föremål eller utfallet.
2. Det som är bra att veta, med de nya slagen `gift`, `gang`, `morker`,
   `klass`, `ai` och `ledtrad` i ordningen och en ny bild för AI:n.
3. Stämningen: de svaga korten för söket, väskan och Pilgrimen.
4. Loggen (väg 2): rummet och rundans kort där loggen står, lådan som
   Din vandring och svaren på draget i panelen Nu.
5. Provspel med robotarna och webbläsarprovet; robotarna och
   `verktyg/textkontroll.mjs` läser korten i stället för raderna, och
   provsammanfattningen räknar dem.

## Att bestämma

| Fråga | Förslag |
|---|---|
| Ska alla föremål som verkar ge ett kort, också skölden varje gång? | Ja, men skölden bara när den tar ett slag |
| Ska de svaga korten finnas, eller bara de viktiga? | Ja, svaga, så att rundans viktigaste kort ändå står först |
| Ny bild för AI:n som tar över? | Ja |
| Vilken väg för loggen? | Väg 2 |
| Ska loggen med text finnas kvar i slutkrönikan? | Nej; Din vandring och guldboken räcker |
