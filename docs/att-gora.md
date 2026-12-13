# Att göra och idéer

Samlat 2026-11-18 och städat efter provspelen; senast 2026-12-13, då det
som var klart, överstruket eller handlade om sådant som togs bort
(spelledaren, loggen, viskningen och fem klasser) ströks. Git-historiken
har det. Spelet är en renodlat individuell tävling
([individuell-tavling.md](individuell-tavling.md)). Inget här är
bestämt. Användaren väljer vad som byggs, och förslag tas fram innan
något byggs.

## Att göra

### Prova med människor

Det mesta är bara provat med AI-spelare, robotar, tester och
webbläsarprovet. Listan för själva kvällen, med tornet i molnet, salen
och lobbyn, står i
[provspel/provspel-2026-12-12.md](provspel/provspel-2026-12-12.md#att-prova-med-människor).
Dokumenten för det som är byggt har egna avsnitt Att prova. Det här är
frågorna en riktig kväll ska svara på, efter område.

Striden ([bara-anfall.md](bara-anfall.md)), där AI-spelarna alltid
anfaller:

- Lär sig spelarna varelsernas lynne, och vågar de söka eller dricka när
  en varelse står i rummet? Håller de garden?
- Säger panelen Nu ("Du träffar lätt · den träffar ibland") för mycket,
  så att det inte finns något kvar att lära sig?
- Blir striden tråkig med ett enda val, särskilt mellan vandrare?
- Svärdet med rött fäste: märker man förbannelsen, och är Kraft +2 värt
  ett liv per runda man inte anfaller?
- Guldet per vandrare blev lägre än före bytet (36–47 mot 39–52 på
  Normal med AI-spelare). Behöver varelserna ge mer guld?
- Långa strider: märker man att slagen kommer lättare efter fyra rundor,
  och blir striderna mot gestalten i fjällrustning och väsenet av vita
  ben lagom långa?
- Strid är alltid på från första rundan och klasserna alltid med. Blir
  striden för tidig?

Tävlingen ([individuell-tavling.md](individuell-tavling.md)):

- Saknar någon Kartritarens karta, märker man att timglaset håller
  porten öppen, och används vinken ("Det är mindre än du bär") för att
  välja vem man ska jaga? Säger placeringen på slutskärmen något?
- Klasserna: är någon för stark eller för svag? Kartritaren som ser in i
  grannrummen vann 23–26 % i simuleringen (2026-11-24). Tjuven tog 173
  guld på fem nävar i en vandring 2026-11-21.
- Örtkvinnan tappar all sin skatt om ormen vaknar medan hon är i
  kammaren. Är det för hårt? Sänk i så fall `extra_forlust` i
  `data/klasser.json` till cirka 0,35.

Ormen och tornet:

- Ormens fria plats ([ormens-plats.md](ormens-plats.md)): hittar man
  kammaren med andetagen, eller går alla mot mitten? Går någon mot det
  håll där någon tog en näve? Känns det orättvist för den som startar
  längst bort (13–14 % vinster mot 21 % för den närmaste med
  AI-spelare)?
- Ormen som flyttar sig när den vaknar: märker man det, och går någon
  till den gamla kammaren för guldet?
- Ormkorten ([ormkorten.md](ormkorten.md)): läser man ormkortet innan
  det glider undan, och förstår man sömnmätaren och högarna bredvid
  guldet?
- Tornets händelser ([handelser.md](handelser.md)): hänger man med i
  spelkorten, och kommer de lagom ofta (chans 0,12 per runda från runda
  4) nu när de är tjugotre? Är raset, den döde som vandrar, draget och
  ynglet för hårda? Är golvet som vrider sig för slumpartat?
- Händelserna mellan vandrarna: drar den som ligger sist tillbaka den som
  gick ut, och känns det orättvist? Är tre rum in (`rum_in`) och en
  fjärdedel av guldet (`andel`) lagom
  ([provspel/provspel-2026-11-25-3.md](provspel/provspel-2026-11-25-3.md))?
  Försöker man bli av med ormens blick, och jagar någon den vars guld
  klingar? Hittar två vandrare samtidigt till kistan med två lås?
- Ekona vid nivåbytet (som ersatte breven): märker man dem?
- Den dödes guld ([den-dodes-guld.md](den-dodes-guld.md)): går någon dit
  en annan har dött, och blir det för lätt att ta en hel kammares skatt?
  Hör man var skriket kom ifrån? Är `guldlust` i `data/ai.json` lagom?
- Solen som sjunker fortare när hälften är ute eller döda
  ([provspel/provspel-2026-11-26.md](provspel/provspel-2026-11-26.md)):
  märks det, och känns det orättvist? Väntar de döda lagom länge? Hittar
  man ut efter källarvalven?
- Bara den egna porten: hittar spelarna ut, eller går de vilse?

Föremålen:

- Föremålen som verkar av sig själva
  ([passiva-foremal.md](passiva-foremal.md)): märker man när rökpulvret,
  spegelskärvan, kastkniven och timglaset verkar? Liknar spegelskärvan
  Kartritaren för mycket? Är benlurens ljud två rum bort till hjälp eller
  bara brus?
- Föremålen med två sidor ([tva-sidor.md](tva-sidor.md)): märker man när
  ett föremål vänder, och går man ut tidigare för att hinna före?
- Kombinationerna ([kombinationer.md](kombinationer.md)): märker man att
  två föremål fogas ihop, och letar någon efter den andra delen? Är
  Fjällmanteln för stark?

Skärmen:

- Spelkorten ([spelkort.md](spelkort.md)): blir det för många kort, och
  hinner man läsa dem? Står kortet i vägen för kartan på en telefon?
- Rumskortet och beskeden ([utan-loggen.md](utan-loggen.md)): förstår
  man vad figurerna på kartan är när bara rumskortet säger vad som finns
  i rummet? Saknar någon loggen? Märks det att en pågående strid bara
  hörs första rundan?
- Inga namn: går det att prata om rum, fällor och varelser utan namn,
  eller hittar spelarna på egna? Läser de korta beskrivningarna bra i
  striden, som "Det bleka mångbenta träffar dig"?
- Kartan ([isometrisk.md](isometrisk.md)): är rummen längre bort för
  mörka, murarna med krön för plottriga, och skymmer den egna figuren det
  som står i rummets nordvästra hörn? Är Mellan på datorn och Nära på
  telefonen bra förval, är ett hack på hjulet lagom (talet 300 i
  `web/app.js`), och går det att nypa på en riktig telefon? Nivå 3 och 4
  är bara sedda genom att tvinga fram dem.
- Tangenterna vid dörrarna på telefonen: hittar man att de går att
  trycka på, och träffar man dem? Märks det när ett steg mot en vägg
  avvisas?
- Minikartan ([minikartan.md](minikartan.md)): är den till nytta på
  datorn, går den att läsa på telefonen, och ska kompassen på datorn bort?
- Prickarna i färg: syns vem som väljer, och syns den vita färgen (plats
  8)?
- Klassvalet och klasskorten: räcker 30 sekunder för att läsa korten och
  vänta på vändningen, och går pergamentet att läsa på en riktig telefon?
- AI:n som tar över den som står still: är två rundor lagom, och märker
  spelaren att hen fick tillbaka vandraren med sitt drag?

Slutet:

- Berättelsen ([berattelsen.md](berattelsen.md)): väljer vikterna rätt
  höjdpunkter, läser någon den, och är titlarna roliga?
- Guldboken ([guldboken.md](guldboken.md)): väljer man en vandrare på
  slutskärmen, och läses berättelsen om guldet bra när den blir lång?
- Reprisen ([repris.md](repris.md)): tittar någon på den, och delar man
  den?

Sidan, introt och boken:

- Stormen i introt: hur musiken och åskan låter. Den är inte avlyssnad.
- Introts första 5 sekunder, när Enter inte gör något: tror någon att
  sidan har hängt sig?
- Namnen som tornet ger ([slumpade-namn.md](slumpade-namn.md)): tycker
  spelarna om dem, eller saknar de att skriva sitt eget?
- Vandrarens bok ([vandrarens-bok.md](vandrarens-bok.md)): öppnar
  spelarna den, och när: i salen, i lobbyn eller mitt i vandringen? Säger
  varelsernas och fällornas texter för mycket, eller för lite? Är raden
  med flikar för lång, och står knappen Boken rätt på telefonen?
- Engelskan ([engelska.md](engelska.md)): är tonen rätt, särskilt i
  introt och avslöjandet? Får alla knappar och etiketter plats på en
  telefon? Den är skriven av AI och inte läst av någon som spelar.

### Justera efter provet

- Balansen på Normal, som alla torn har: med 4 AI-spelare (2026-11-23)
  kom 69 % ut med skatt och 14 % dog. Normal har 7 liv. Är det lagom med
  människor, och går någon till kammaren för guldets skull?
- Rummen bredvid porterna är utan fällor sedan 2026-11-21. Känns början
  lagom?
- Klasserna efter 2026-11-24 (3000 vandringar, 6 AI-spelare): alla vinner
  13–21 %. Se [bara-anfall.md](bara-anfall.md) och
  [handelser.md](handelser.md).
- AI-spelarna blev modigare och når kammaren oftare 2026-12-13
  ([modigare-ai.md](modigare-ai.md)). Blir vandringar med AI-spelare
  fortfarande tama?

### Kvar från provspelen

- AI-spelarna vet inte om rasade rum och kan försöka gå in i ett några
  rundor. De går inte heller efter ormens skinn (2026-11-24).
- Webbläsarprovet kunde två gånger inte nå sitt torn redan innan
  vandringen började. Det har inte gått att få fram igen; provet skriver
  ut tornets sista rader om det avslutas (2026-11-24).

### Väntar på ägaren

Steg 9 i [smasakerna.md](smasakerna.md):

- Grenarna `claude/awesome-babbage-ekl3oh`, `claude/ecstatic-dijkstra-w5bt1o`,
  `claude/exciting-mayer-jcrxup`, `claude/relaxed-ritchie-ow2ciq` och
  `claude/vibrant-fermat-berckf` på GitHub har inga committar som inte
  redan finns i `main` (2026-11-21), och kan tas bort.
- Repot är publikt sedan 2026-11-21 men har ingen `LICENSE`. Bestäm om
  spelet ska ha en licens.

## Kvar från förslagen

Från [historik/foremal-och-hemligheten.md](historik/foremal-och-hemligheten.md):

- Släppa ett föremål med flit, eller byta föremål med en annan vandrare.

Från [slumpade-namn.md](slumpade-namn.md):

- Knappen Nytt namn i lobbyn, som lottar ett nytt namn (steg 3). Valdes
  bort 2026-11-22; i stället glöms namnet efter 12 timmar. Kan tas upp
  igen efter ett provspel.

## Nya idéer

### Spelet

Spelet är sedan 2026-11-24 en individuell tävling. Idéer som bygger på
samarbete (lag, gå tillsammans, spakar och dörrar som samarbete, bonus vid
porten) passar inte längre och står under Valt bort längst ned.

- **Uppdrag:** varje vandrare får ett hemligt mål i lobbyn, till exempel
  "kom ut med kronan" eller "se till att ormen vaknar två gånger", som ger
  extra guld.
- **Tornets humör:** tornet reagerar på vandrarna. Mycket strid gör
  väggarna "irriterade", med fler fällor och varelser som rör sig.

Spelmekaniker (förslag 2026-11-22):

- **Märken på väggen:** var och en kan rita ett av tre märken i rummet:
  fara, skatt eller vägen ut. Den som kommer in efteråt ser det på
  rumskortet och på kartan. I en individuell tävling mest ett sätt att
  lura de andra.
- **Smyga eller springa:** smyga ett rum utan att höras eller väcka något,
  gå som i dag, eller springa två rum i ett drag som hörs i hela tornet,
  väcker varelser och gör ormens sömn lättare.
- **Altaret:** offra guld för ett liv, ett varsel eller en handsbredd sol.
  Ju djupare in, desto bättre byte.
- (Den dödes väska byggdes 2026-11-22, se
  [den-dodes-guld.md](den-dodes-guld.md).)

Nya fällor (förslag 2026-11-22). Fällornas verkan styrs av id:t i
`events.go`, så varje ny fälla behöver en rad kod, en kortbild och texter
på båda språken:

- **Den sura pölen** ("en pöl som fräser"): fräter bort ungefär en
  femtedel av skatten men inget liv.
- **Svalget** ("ett golv som lutar inåt"): du glider ett rum närmare
  skattkammaren.
- **Hjärtslaget** ("ett dovt dunkande"): ormen sover lättare, sömnmätaren
  sjunker ett steg, och alla hör det.
- **Tänderna** ("två rader spetsiga stenar"): −1 liv och fast 1 runda, en
  mildare ormgrop för de första nivåerna.
- **Den täta dimman** ("en vit dimma som suddar ut"): kartan glömmer de
  två–tre senaste rummen.
- **Rösterna** ("viskningar i väggarna"): ett falskt ljud från ett
  grannrum, kanske bara från nivå 3.

Nya varelser (förslag 2026-11-22). 1–4 går att lägga till med bara data,
plus en form i `klient/src/modeller.ts` och en kortbild:

1. **Fladdrarna** ("något litet och fjällvingat"): liv 1, skada 1, guld
   5, vandrar ofta (0,6), Kraft 0, Försvar 2, lynne 20.
2. **Fjällhunden** ("något lågt som springer på fyra ben"): liv 3, skada
   1, guld 15, vandrar ofta (0,5), Kraft 2, Försvar 0, lynne 90.
3. **Tungan** ("en kluven tunga ur väggen"): liv 3, skada 2, guld 20,
   vandrar aldrig.
4. **Ruvaren** ("något stort som ligger på ägg"): liv 4, skada 1, guld
   50, vandrar aldrig, Kraft 1, Försvar 3, lynne 10.
5. **Tjuvormen** ("en smal, svart orm med guld i munnen"): stjäl 10–20
   guld per träff i stället för liv och flyr; dödar man den får man
   guldet tillbaka. Kräver en ny regel i `monster.go`.

Chanskort vid sökning (förslag 2026-11-22):

- I stället för att slumpa utfallet efter vikter drar den som söker ett
  kort ur en lek som hela tornet delar, som ormkorten, och kortet visas
  som ett spelkort. Ett draget kort är borta, så den som söker först tar
  det bästa. Mörkare kort blandas in på nivå 2 och 3. Leken ligger i
  `data/` med vikt, nivå, verkan och texter.
- Dagens utfall blir kort: skatt, dryck, hemlig gång, fälla och inget
  (med fler texter).
- Föremålen blir egna kort, lika många som deras vikt i `foremal.json`.
  Varje föremål finns då bara så många gånger per torn; i dag kan samma
  föremål hittas hur många gånger som helst.
- Nya kort som hjälper: kartbiten (visar två–tre rum runt dig), gluggen
  (solen backar en handsbredd, sällsynt), det lösa fjället (ormen sover
  djupare), spåren (åt vilket håll närmaste vandrare gick) och varslet.
- Nya kort som stjälper: den lösa stenen (ett vakna-kort i leken), boet
  (en varelse kryper fram), falluckan (ner i källarvalven) och det kalla
  guldet (40 guld, men ormen blir oroligare och alla hör det).
- Kort som påverkar andra: röret i väggen (du hör ett rum långt bort, och
  de där hör dig) och gömstället (lämna guld som bara du kan hämta; dör du
  hittar nästa som söker det).
- Klasserna behåller sina fördelar: tjuven drar om ett inget-kort,
  Kartritaren får den hemliga gången om den finns kvar.
- Frågor: gemensam lek eller en per vandrare? Ska man se hur många kort
  som är kvar? Ska gluggen vara med, när den rör solen? Är röret och gömstället värda nya regler?

Andra föremål som föreslogs när kritan ersattes av benluren
(2026-11-22):

- **Slagrutan:** säger när du kommer in i ett osökt rum om det lönar sig
  att söka (skatt eller föremål). Åtta rum. Går bäst ihop med
  chanskorten, där utfallet bestäms i förväg.
- **Ormtanden:** dina träffar mot varelser tar två liv, tre gånger.

### Tekniskt

- **Ljud:** ett reglage för volymen, och en knapp som stänger av musiken
  men behåller ljuden, på spelarsidan.
- **Färgblindhet:** ett läge där vandrarna skiljs åt med symboler, inte
  bara färger. Socklarna kan få en initial eller en form.
- **Andra kartstilar:** av stilförslagen 2026-11-18 valdes krita på
  skiffer. Kvar som idéer: skarp terminal med hela väggar, ritade rum med
  runda märken, kartritarens karta på sotat pergament eller guld på
  läder.
- **Tester för klienten:** webbläsarprovet (`verktyg/webbprov.mjs`,
  2026-11-23) spelar en kort vandring på dator och telefon och letar efter
  fel på sidan. Kvar som idéer:
  - **Webbläsarprovet i CI:** det kräver Chromium vid varje push och tar
    ett par minuter.
  - **Spara en vandring och spela upp den igen:** fröet och dragen avgör
    allt, så tornväktaren kunde spara dem i en fil som `-spela-om fil`
    spelar upp. Då går ett fel från en kväll med människor att återskapa
    exakt.

## Valt bort

- **Samarbete** (2026-11-24): lag, gå tillsammans, spakar och dörrar som
  kräver två, bonus vid porten när alla kommer ut, och förslaget att vänta
  skulle hjälpa den som står bredvid (garden framför någon, delat byte,
  vakt i kammaren). Spelet blev i stället en renodlat individuell tävling
  ([individuell-tavling.md](individuell-tavling.md)).
- **Ställningen för kvällen** (2026-11-24): poäng över flera torn. Varje
  vandring är en tävling för sig.
- **Kvällens krönika:** samma sak som ställningen för kvällen; se ovan.
- **Loggens tecken efter innehåll:** ⚔, ♪ och ✦ i loggens marginal.
  Loggen togs bort 2026-12-13 ([utan-loggen.md](utan-loggen.md)).
