# Berättelsen om vandringen

Slutkrönikan som en gemensam berättelse med höjdpunkter, i stället för
drag för drag. Förslaget kom 2026-11-24, och användaren valde en gemensam
berättelse för alla, titlar och att vandringens största stunder går upp i
berättelsen.

## Stegen

1. **Berättelsen** (byggt 2026-11-24): inträdet, höjdpunkterna med var
   sitt spelkort och slutet, under resultaten. Hela krönikan och Din
   vandring ligger bakom knappen Visa alla rundor.
2. **Titlarna och raden om var och en** (byggt 2026-11-24): under
   berättelsen en rad för varje vandrare, i placeringens ordning, med
   namnet i sin färg, en titel från siffrorna, hens största stund och hur
   det slutade. Sedan guldboken (docs/guldboken.md) står titeln och den
   största stunden på vandrarens rad i placeringen överst på
   slutskärmen, och hela krönikan står inte längre där.
3. **Efter provspelet 2026-11-26** (byggt 2026-11-26,
   [provspel/provspel-2026-11-26.md](provspel/provspel-2026-11-26.md)): guldet hos den som
   blev kvar när solen gick ner står i slutet och på hens rad, den som
   ensam tog mest ur ormens hög blir en höjdpunkt, och den dödes guld
   säger att hen hade fallit när döden inte är berättad.
4. **I vandrarens bok** (byggt 2026-12-13,
   [berattelsen-i-guldboken.md](berattelsen-i-guldboken.md)): den
   gemensamma berättelsen är borta från slutskärmen. Varje vandrares bok
   (guldboken) har i stället höjdpunkterna som handlar om hen, med var
   sitt kort, och tornets egna händelser när hen var inne. Inträdet och
   slutet (`ber_in`, `ber_slut_*`, `ber_tyst`) finns inte längre; boken
   har sina egna (docs/guldboken.md).

## Hur den byggs

`buildStory` i `berattelse.go` skriver böckerna och raden om var och en en
gång, när vandringen är slut, så att texterna inte byter variant varje
gång tillståndet skickas. Höjdpunkterna väljs av `storyHighlights` för en
vandrare i taget och står i hens bok (`goldStory` i `guldbok.go`), som
skickas som `guldbok` i tillståndet och ritas av `goldBookEl` och
`storyPartEl` i `web/app.js`.

- **Vilka händelser**: krönikans händelser (`g.chron`) sparar sina
  variabler (vem, offer, guld, varelse …). En händelse står i en
  vandrares bok när hen gjorde den eller står bland variablerna, som
  offret eller den som dödade (`involves`). **Tornets egna händelser**,
  som inte handlar om någon vandrare, är att en port sluter sig och
  tornets slumpade händelser. Krönikan sparar vilka som var inne när de
  hände (`inside`), och de står hos dem. Att ormen vaknar handlar om den
  som tog näven och står bara i hens bok.
- **Vikterna**: varje händelse väger sitt slags `vikt`, mer (`forst`) om
  den är den första av sitt slag i tornet och mer (`vinnare`) om den
  handlar om den som vann, och `tornet` mindre om den är tornets egen. De
  tyngsta tas med, högst `per_slag` av varje slag och `per_vandrare` i
  allt (fyra), och berättas i den ordning de hände. Allt står under
  `spelkort.berattelse` i `data/texter.json`.
- **Texterna**: varje krönikenyckel har en berättelsetext, `ber_` och
  nyckeln utan `kronika_` (till exempel `ber_vaknade`), som börjar med
  `{nar}`. Därför står verbet efter: "I runda 7 vaknade ormen", "Rundan
  efter föll Ylva för …". `{nar}` är `ber_nar_runda` för den första
  höjdpunkten och sedan räknat från den förra: `ber_nar_samma`,
  `ber_nar_efter`, `ber_nar_senare` (med talet i ord, `tal_2` till
  `tal_10`), `ber_nar_langt` efter mer än tio rundor och `ber_nar_sist`
  för den sista rundan. Av en texts varianter tas den som inte redan är
  sagd i boken, så att två uppvaknanden inte berättas med samma ord.
- **Ormens hög** (2026-11-26): den som ensam tog mest ur kammaren under
  vandringen blir en händelse i krönikan, `kronika_hogen`, i rundan då
  hen tog sin sista näve (`noteHoard`). Den väger som ett slag mellan
  vandrare och tas med också när hen aldrig kom ut: "I runda 5 hade Alva
  tagit 157 guld ur ormens hög, mer än någon annan."
- **Den dödes guld** (2026-11-26): tar någon upp en dödes guld innan
  döden är berättad i boken står `ber_guld_kvar_fallen`, "kom Bo till
  platsen där Cecilia hade fallit, och tog upp guldet", så att läsaren
  vet att hen hade dött.
- **Flera gånger**: ett slag med `flera` säger en gång hur många gånger
  det hände i tornet ("Den natten vaknade ormen tre gånger"), efter den
  sista av slaget i boken.
- **Guldet en gång**: `guld` under ett slag är guldbokens slag som
  höjdpunkten redan berättar i samma runda, och de står inte en gång till
  i guldets väg (docs/guldboken.md).

## Raden om var och en

`storyPersons` skriver en rad för varje vandrare: "Ingrid, jägaren.
Fällde en grönaktig skepnad. Kom ut med 35 guld." Den skickas som
`vandrarna` i tillståndet.

- **Titeln**: titlarna under `spelkort.berattelse.titlar` delas ut i
  listans ordning. Var och en går till den som ensam har mest av sitt mått
  (`matt`) och inte redan har en titel; lika mycket ger ingen titel, och
  ingen får två. Måtten är guld ur kammaren (den girigaste), stulet guld
  (rövaren), fällda varelser (jägaren), slag på vandrare (slagskämpen),
  rum på den egna kartan (upptäckaren), föremål (samlaren), fällor
  (fällornas vän), sökta rum (letaren) och dragna ormkort (`titleMeasures`
  i `berattelse.go`). Texterna heter `ber_titel_*`.
- **Största stunden**: den tyngsta händelse i krönikan som handlar om
  vandraren, med samma vikter som höjdpunkterna. Namnet först i texten tas
  bort, eftersom raden redan börjar med det.
- **Hur det slutade**: `ber_vem_ute`, `ber_vem_tom`, `ber_vem_kvar`
  (`ber_vem_kvar_guld` med guldet hen bar) eller `ber_vem_dod`, utom när
  den största stunden var att dö.

Att gå ut och att bli kvar blir inga höjdpunkter; de står i bokens första
och sista stycke. Ett
validatortest kräver att varje nyckel i `spelkort.berattelse` har sin
berättelsetext, och språktestet att allt finns på engelska.

## Att prova

- Väljer vikterna rätt höjdpunkter? Klockan och portarna kan ta platsen
  från något som kändes viktigare.
- Är fyra höjdpunkter i en bok lagom?
- Tornets händelser står i allas böcker som var inne, också "drog sig en
  varelse undan mitt i striden" hos den som inte var i striden. Blir det
  tjatigt?
- Läses "Två rundor senare …" bra flera gånger i rad?
- Är titlarna roliga, eller blir de tjatiga när samma titel kommer varje
  kväll? Får för få en titel när lika mycket inte ger någon?
