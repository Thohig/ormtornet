# Tecknen som ikoner

Förslag 2026-12-14, byggt samma dag (Så blev det, sist).

## Varför

Tecknen uppe till höger på kartan (`renderHud` i `web/app.js`) är tecken
ur typsnittet med en siffra efter: ♥ 7/7, ¤ 0, ⚔ 0, ◆ 3, ⚱ 1. Vad de
betyder står bara i förklaringen när musen är över dem. ¤ läses inte som
guld, och ⚔ och ◆ säger inte att det är Kraft och Försvar. Den som inte
håller musen över tecknen vet inte vad siffrorna är.

## Förslaget

### Ikonerna från spelkorten

Tecknen får små bilder i stället för tecknen ur typsnittet, hämtade från
spelkortens motiv i `web/kort.js`. Då ser tecknen ut som bitar av korten,
och sambandet syns: den som ser svärdet på ett föremålskort och Kraft gå
upp förstår vad svärdet bland tecknen är.

| Tecknet | I dag | Motivet | Anmärkning |
|---|---|---|---|
| Liv | ♥ | nytt: `liv` | ett rött hjärta i kortens färger; inget motiv finns |
| Skatt | ¤ | `guld` | högen har tio mynt; ikonen tar tre större |
| Kraft | ⚔ | `svard` | |
| Försvar | ◆ | `skold` | |
| Drycker | ⚱ | `dryck` | |
| Död | ✕ | `dod` | |

Kompassen (✧) stod bland tecknen när man bar den, med sitt föremåls
motiv, tills slagrutan ersatte den 2026-12-19. Pendeln och ögat stod där
också tills de slutade peka in i andra rum 2026-12-16
(docs/bara-det-egna.md).

Motiven ritas med ett ljus bakom (`ljus`) och ibland en vägg eller ett
golv, som blir en suddig fläck i 18 punkter. En ny funktion,
`Kort.ikon(motiv)`, ritar bara motivet:

- utan pergament, ljus, vägg och golv,
- med en mörk kontur som går att läsa mot tecknens mörka botten,
- i samma färger som korten, så att guldet är gult, hjärtat rött och
  svärdet järngrått.

Ett motiv kan ha en egen enklare variant för ikonen när kortets bild har
för många detaljer, som guldhögen. Den står bredvid kortets bild i
`web/kort.js` (`IKONER`), och saknas den används kortets.

Ikonerna har ingen text och är desamma på båda språken. Förklaringarna
står kvar som i dag (`tecken_*` i `data/spelarsidan.json`).

### Ett märke när ett värde ändras

När ett värde ändras stiger ett litet märke upp från tecknet en stund:
"+12" i guldets färg, "−2" i rött vid livet, "+1" vid Kraft när ett
föremål höjer den. Märket säger vad som hände med vilket tecken, så att man
lär sig vad siffrorna betyder utan att läsa förklaringen.

- Märket kommer bara när ett värde ändras från en runda till nästa, inte
  när sidan ritar om tecknen.
- Det tonas i stället för att stiga för den som har valt mindre rörelse.
- Spelkortet säger redan vad som hände; märket visar bara var det syns.

## Det som behöver provas

- **Läsbarheten i 18 punkter.** Svärdet och skölden har tunna linjer.
  Konturen kan behöva bli kraftigare, eller motivet förenklas.
- **Bredden.** Tecknen ryms bredvid frågetecknet i dag. Ikonerna är
  ungefär lika breda som tecknen, men med föremål och tillstånd i väskan
  under kan raden behöva provas på den lilla datorn.
- **Pilgrimens och föremålens plus.** Kraft och Försvar lyser gröna när
  ett föremål höjer dem (`strid plus`). Ikonen bör få samma sken.

## Stegen

1. `Kort.ikon` och motivet `liv` i `web/kort.js`, och ikonerna i
   tecknen i stället för tecknen ur typsnittet. Webbläsarprovet tittar på
   tecknen.
2. Märket när ett värde ändras.
3. Dokumenten: CLAUDE.md (tecknen), README och docs/andringar.md.

## Att bestämma

- Om livet ska vara ett hjärta eller något som passar tornet bättre, som
  en röd droppe eller en låga. Förslaget: ett hjärta, som syns direkt.
- Om märket ska finnas. Förslaget: ja.
- Om siffran ska stå kvar i samma färg som i dag eller i ikonens färg.
  Förslaget: som i dag.

## Så blev det

Byggt 2026-12-14 i två steg, som förslaget.

- Livet är ett hjärta, och döden en dödskalle i stället för kortets
  släckta fackla, som inte gick att läsa i 18 punkter. Hjärtat blinkar
  när livet är lågt, utom för den som har valt mindre rörelse.
- Guldet, svärdet, skölden och drycken har egna ikoner
  (`modeller/kort/ikon_*.svg`, omritade 2027-01-01) med grova linjer; kortens bilder hade för tunna linjer.
  Kompassen, pendeln och ögat ritas som på korten, utan ljuset bakom.
  Pendeln är svag i liten storlek.
- Märket står under tecknet och glider nedåt, eftersom tecknen sitter
  överst på kartan och ett märke som steg uppåt skulle gå ut ur kartan.
  Det kommer bara när ett värde ändras medan man vandrar, och står kvar
  när tecknen ritas om (`hudMarken` i `web/app.js`).
- Webbläsarprovet ser efter att tecknen har ikoner.
