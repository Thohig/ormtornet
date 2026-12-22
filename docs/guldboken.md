# Guldboken

På slutskärmen kan man välja en vandrare och läsa hur hen fick allt sitt
guld, som en längre berättelse, med raderna runda för runda bakom en
knapp. Användaren bad om det 2026-11-24, tillsammans med att slutskärmen
skulle bli enklare och att hjärtslagen inte skulle höras där.

Sedan 2026-12-13 är guldboken vandrarens bok: höjdpunkterna som handlar om
vandraren, och tornets händelser när hen var inne, står med var sitt
spelkort mellan det första och det andra stycket, och den gemensamma
berättelsen om vandringen är borta
([berattelsen-i-guldboken.md](berattelsen-i-guldboken.md)).

## Slutskärmen

Uppifrån och ner:

1. **Placeringen**: en rad för var och en (`renderPeople` i `web/app.js`)
   med platsen, ★ för vinnaren, namnet i sin färg, titeln, (du), ~ för
   AI:n och guldet eller hur det slutade; den som blev kvar med guld står
   som "förlorad med 193 guld" (`slut_forlorad_guld`, sedan 2026-11-26).
   Under raden står hens största
   stund (`stund` i `vandrarna`). Resultaten och raden om var och en var
   två listor; nu är de en.
2. Ett klick på raden öppnar **guldboken** under den. Ett nytt klick, eller
   ett klick på en annan vandrare, stänger den. Bokens spelkort vänds upp
   ett i taget. Knappen **Runda för runda** visar raderna. Raden över
   placeringen säger att man väljer en vandrare för att läsa om hens
   vandring (`slut_valj`).
3. Epilogen.
4. **Hela vandringen**: en knapp i den egna boken, bredvid Runda för
   runda, som visar den egna vandringen runda för runda under boken
   (sedan 2026-12-13; förut var det knappen Visa din vandring under
   epilogen).
   Hela krönikan står inte längre på skärmen och skickas inte i
   tillståndet; `chronicleLines` finns kvar för testerna.

Tornets dunk (`Sound.level`) är tyst på slutskärmen.

## Hur den byggs

Varje gång en vandrares guld ändras skrivs det ner med `goldNote` i
`guldbok.go`: rundan, slaget, hur mycket (plus eller minus), vad
vandraren bar efteråt och variablerna för texten. Slagen är:

| slag | var | variabler |
| --- | --- | --- |
| `sok` | att söka ett rum (`events.go`) | `rum`, den korta beskrivningen |
| `varelse` | att fälla en varelse (`monster.go`) | `varelse` |
| `kammaren` | en näve ur kammaren (`serpent.go`) | `kort`, ormkortet |
| `ormen` | ormen vaknar och kastar ut (minus) | |
| `slag`, `dodade` | att slå eller döda en vandrare (`pvp.go`) | `namn` |
| `slagen`, `dodad` | att bli slagen eller dödad (minus) | `namn` |
| `dod_guld` | guldet en död bar (`guld.go`) | `namn` |
| `lost`, `lost_orm` | löst guld, från en händelse eller där ormen låg | |
| `tappade` | att dö och lämna guldet (minus) | |
| `foremal` | föremålen blir guld vid porten (`game.go`) | |
| `invigd`, `invigd_forst` | ormens namn ger mer guld vid porten | |

När vandringen är slut skriver `goldBooks` en bok för var och en i
placeringens ordning, och den skickas som `guldbok` i tillståndet:

- **Berättelsen** i stycken, var och ett med sin del (`del`). Det första
  (`in`) säger vem hen var (klassen och namnet) och hur det gick
  (`gb_in_*`). Sedan kommer **höjdpunkterna** (`mitt`), var och en med
  sitt spelkort och sin runda (`storyHighlights` i `berattelse.go`,
  docs/berattelsen.md). Det tredje (`vag`) är vägen: ändringarna i
  tur och ordning, var och en med när den hände räknat från den förra
  (samma `{nar}` som berättelsen om vandringen), och flera av samma slag
  med högst tre rundor emellan som en mening (`gb_flera_*`). Den största
  fångsten pekas ut (`gb_storst`, `gb_storst_av`), och efter en förlust
  står vad som var kvar (`gb_kvar`). Ändringar som en höjdpunkt redan har
  berättat i samma runda hoppas över (`guld` under slagen i
  `spelkort.berattelse`; för ett slag och den dödes guld bara raden med
  samma motpart, så att ett annat slag i samma runda står kvar), och har
  allt redan berättats står inget stycke här. Utan guld står `gb_aldrig`. Det sista (`slut`) är slutet: det porten lade till, vem som tog upp guldet efter den
  som dog, att guldet blev kvar i tornet (`gb_kvar_slut`, också för den
  som står som förlorad när solen har gått ner, sedan provspelet
  2026-11-26), summan och placeringen för den som kom ut med guld.
  Vinnaren har kortet Vinnaren bredvid.
- **Raderna**: en för varje ändring, `gb_rad_*`, utan beloppet, som
  spelarsidan sätter bredvid med plus eller minus och summan.

Texterna står i `data/texter.json` och `data/en/texter.json` under `gb_`.
Robotarna skriver böckerna i provloggen (`GULDBOK` med delen och kortet,
`GULDRAD`), och webbläsarprovet öppnar en bok och rundorna och kräver ett
kort vid varje höjdpunkt.

## Att prova

- Läses berättelsen bra för den som fick mycket guld från många håll, och
  blir den för lång?
- Säger raderna runda för runda tillräckligt, eller saknas rummet och
  varelsen där?
- Är det tydligt att man kan klicka på en vandrare?
