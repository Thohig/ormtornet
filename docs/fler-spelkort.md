# Fler spelkort

Förslag 2026-12-13. Inget är byggt; fråga innan.

En subagent gick igenom alla ställen där spelet skriver en rad i loggen
och letade efter det som händer en vandrare utan att bli ett spelkort.
Ljuden genom väggarna, andetagen, näven och skriket är redan kort
(docs/ljuden-som-kort.md), och den som blev kvar när timglaset höll solen
åt någon annan fick sitt sista kort samma dag.

## Viktigt: ändrar guld, liv, plats, föremål eller utfallet

| Vad | Var | Förslag |
|---|---|---|
| Giftet tar ett liv varje runda, och släpper | `gift`, `gift_slut` i `game.go` | Kortet Giftet bränner (bild `dimma`), och ett svagt när det släpper |
| Ett föremål verkar: repet ur källaren, veken mot mörkret, rökpulvret, väskan, skölden, kastkniven, flöjten, pipan och spegeln | `useItem` i `items.go` | Föremålets kort med dess bild och texten `verkar`, som timglaset redan har; `slut` när det är förbrukat |
| Det törstiga svärdet tar liv | `tarst_tar` i `items.go` | Förbannat kort med svärdets bild |
| Kistan gick till någon annan | `handelse_kista_annan` | Kistans kort för den som förlorade |
| Skottpengen släpper | `handelse_skottpeng_slut` | Som blicken som släpper |
| Pilgrimen får en dryck vid nivåbytet | `klass_pilgrim_dryck` | Kortet En dryck |
| En hemlig gång öppnar sig när man söker, och Kartritarens gång | sök i `events.go` | Kortet Gången (bild `gang`) |
| Porten är stängd när man försöker gå ut | `port_stangd_har` | Kortet En port stängs |
| Vägen är stängd av ett ras | `ras_stangt` | Rasets kort |
| En port darrar (varningen före) | `port_darrar` i `change.go` | Ett kort En port darrar för alla inne |
| Kammaren har flyttat | `ormen_flyttar` i `serpent.go` | Ormkortet Ormen kryper (bild `ror_sig`) |
| Slag mellan vandrare som missar | `pvp_inget`, `pvp_miss`, `pvp_garden_*` | Vandrarkortet, svagt för den som slog |

## Bra att veta

- Solen sjunker fortare (`sol_fortare`) och en runda kvar (`sol_snart_en`,
  som i dag bara är en rad medan `sol_snart` är ett stort kort).
- Mörkret lättar (`morker_slut`), och ljusspegeln, glödmasken eller
  ljuset som tar mörkret.
- Klassen skyddar: Örtkvinnan mot gift, Tjuven som tar tyst.
- Spegelns syn (`spegel_ser` med flera) på spegelns kort.
- Kniven som minns blir starkare.
- En fälla som sover.
- Varelsen som låter en fly eller hålla garden, och striden som blir
  lättare (`strid_trott`).
- Möten med andra vandrare (`pack_*`, `pvp_fredat`).
- AI:n tar över och lämnar tillbaka (`takeover.go`): ett eget kort med en
  ny bild.
- Någon annan kom ut, eller upp ur källarvalven.
- Ormen somnar om.
- Tornet drar tillbaka misslyckades, och kistan som en ensam inte får upp.
- Nivåbytet utan eko, ledtrådarna och förklaringarna på nivå 4.
- Att man sitter fast.

## Smått

Källarvalven och mörkret runda för runda, ett tomt sök, en full källa,
en full väska, Pilgrimen som låter ett förbannat föremål ligga, och
tvekan. De är bara stämning och kan stå kvar som rader.

## Förslag till steg

1. Det viktiga, med de bilder som redan finns.
2. Bra att veta, med en ny bild för AI:n som tar över.
3. Provspel med robotarna och webbläsarprovet, och en genomgång av
   ordningen under `spelkort` så att rundans viktigaste kort fortfarande
   står först.
