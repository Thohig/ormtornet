# Salen: alla torn på ett ställe

*Sedan 2026-12-14 står det valda tornet och lobbyn till höger i salen,
och sidan laddas inte om (docs/salen-och-lobbyn.md).*

*Förslag 2026-12-12, beslutat samma dag: förslagen i tabellen under
Beslut gäller som de står. Alla tre stegen är byggda och utlagda
2026-12-12.* Det bygger på nivå 4 (docs/niva4.md) och ersatte steg 2
(Privat eller Öppet) och ändrade steg 3 (Kliv in). Sedan fick salen
språkvalet uppe till höger (README, Språk), och en tid knappen Dagens
torn (niva4.md, steg 7), som togs bort 2026-12-14.

## Idén

Den som öppnar sidan kommer efter introt till **salen**: en sida med alla
torn som finns just nu och en knapp för att starta ett nytt. Det finns
inga privata torn. Att spela med vänner blir att starta ett torn och säga
"gå in i salen och välj Kråktornet", eller att skicka länken som idag.

Ordet: "lobbyn" är redan fasen före vandringen inne i ett torn, så sidan
behöver ett eget namn. Förslaget är **salen**. Andra namn som går: porten,
tornplatsen.

## Vad man ser i salen

En rad per torn:

| Tornet | Läge | Vandrare | Svårighet |
|---|---|---|---|
| Kråktornet | väntar, börjar om 20 s | 2 av 8 · 2 AI | Normal · svenska |
| Tornet vid vadet | vandrar, runda 14 | 5 | Svår · svenska |
| Askspiran | slutet, nytt torn snart | 3 av 8 | Normal · engelska |

- **Namnet** lottas av tornet ur en lista i `data/`, som vandrarnas namn.
  Spelledaren har inget namn förrän hen går in själv, så tornets namn kan
  inte komma därifrån. Ingen fri text, så inget att moderera. Vännerna
  säger "gå in i Kråktornet".
- **Väntar** (lobbyn) och **slutet** går att gå in i; i slutet väntar man
  på nästa torn, som spelet redan gör idag.
- **Vandrar** syns men går inte att gå in i, med rundan. Ormtornet har
  inga åskådare och den som kommer mitt i hamnar efter de andra. Det
  ändrar beslutet i niva4.md om att pågående vandringar inte listas; de
  står med för att salen ska kännas levande, men knappen är släckt.
- Överst: **Kliv in** (in i första tornet som väntar, eller ett nytt utan
  spelledare; sedan 2026-12-13 in i det torn man har markerat i listan,
  och släckt tills ett torn med lediga platser är markerat; tornet man
  senast gick in i går att markera också när det vandrar, och då heter
  knappen Gå tillbaka, `senaste` i `web/natet.js`) och **Starta ett nytt torn** (man blir spelledare och kommer
  till värdsidan, som idag).
- Listan frågas om var femte sekund, som listan över öppna torn nu.

## Vad som försvinner

- **Privat och Öppet** på värdsidan (steg 2). Alla torn står i salen.
- **Listan Öppna torn i introt** blir salen.
- **Valet i introt mellan molnet och fliken**, om fliken tas bort (nedan).

Länken till ett torn finns kvar: den som får den kommer direkt till
tornet, förbi salen.

## Tornet i fliken

Om alla torn står i salen behövs tornet i spelledarens flik inte för att
spela. Det kan tas bort från GitHub Pages: skalet (`web/torn.html`,
`web/torn.js`, `web/torn-arbetare.js`), WebAssembly-bygget (`wasm.go`)
och WebRTC (`web/rtc/`, `klient/src/rtc.ts` och den delen av
`web/natet.js`), omkring 1 200 rader.

Vad det kostar:

- **Utan servern går det inte att spela** från länken. Idag är fliken
  reserven när tornväktaren inte svarar eller är full.
- **Högst 20 torn samtidigt** på servern. När alla är tagna säger salen
  att man får gå in i ett som väntar eller vänta en stund.
- Tornet i fliken kostar ingenting för servern; ett torn i molnet tar
  ungefär 20 MB minne.

Förslag: ta bort fliken från Pages, men **behåll programmet för Mac i ett
lokalt nätverk**. Det hänger inte på servern och är reserven om servern
är nere. Hela WebRTC-delen och `wasm.go` går då bort.

## När vandringen börjar: majoriteten

Idag börjar vandringen när **alla** människor är redo, eller när
spelledaren trycker Starta nu, och ett kliv in-torn också efter 30
sekunder. När vem som helst kan gå in räcker det att en främling står
still för att ingen ska komma iväg. Förslaget:

- **Redo är en röst.** När **fler än hälften** av människorna i lobbyn är
  redo börjar en kort nedräkning, **10 sekunder**, så att de andra hinner
  trycka. Sedan börjar vandringen, och de som inte var redo följer med
  (som när spelledaren startar nu).
- Tar någon tillbaka sin röst, eller kommer det nya så att det inte längre
  är en majoritet, stannar nedräkningen.
- **En människa ensam** är en majoritet av sig själv. Två behöver båda.
- Översta raden säger läget: "2 av 3 redo · vandringen börjar om 8 s".
- **Spelledaren** behåller Starta nu.
- **Kliv in-tornens 30 sekunder** blir kvar som en övre gräns, så att ett
  torn där ingen röstar ändå kommer iväg. Det kan också tas bort, nu när
  majoriteten räcker.
- **Nytt torn i slutet** röstas på samma sätt.
- Det gäller alla torn: i molnet och i programmet för Mac. Det enda
  läget, som allt annat i spelet.
- **AI-spelarna har inga röster** (bestämt av dig 2026-12-12). Majoriteten
  räknas bara bland människorna.

## Säkerhet och störningar

- Vem som helst kan gå in i vilket torn som väntar, också ett där några
  vänner tänkte spela själva. Spelledaren har ingen knapp för att visa ut
  någon idag. Förslag: inte nu; spelet har ingen chatt eller fri text,
  och tävlingen är individuell, så en främling kan inte göra mycket. En
  knapp **Visa ut** på värdsidan kan komma senare om det behövs.
- Länken och nyckeln står i salen för alla torn, eftersom alla är öppna.
  Gränserna per adress (nya torn, kliv in, felaktiga försök) gäller som
  idag.

## Beslut

Tagna 2026-12-12: förslagen i tabellen gäller som de står.

| # | Fråga | Beslut |
|---|---|---|
| 1 | Vad heter sidan med tornen? | Salen. |
| 2 | Ska pågående vandringar stå i salen? | Ja, men inte gå att gå in i. |
| 3 | Vad heter ett torn? | Ett namn som tornet lottar ur en lista i `data/`, på båda språken. |
| 4 | Ska tornet i fliken tas bort från Pages? | Ja. |
| 5 | Ska programmet för Mac i ett lokalt nätverk finnas kvar? | Ja, som reserven när servern är nere. |
| 6 | Ska spelledaren kunna visa ut någon? | Inte nu. |
| 7 | Kommer man till salen före eller efter introt med stormen? | Efter: introts knapp Gå in leder till salen. |
| 8 | När börjar vandringen? | När fler än hälften av människorna är redo, efter 10 sekunders nedräkning. |
| 9 | Ska kliv in-tornens 30 sekunder finnas kvar? | Ja, som övre gräns. |
| 10 | Gäller majoriteten också Nytt torn i slutet och programmet för Mac? | Ja, överallt. |

## Steg

1. **Majoriteten.** Redo som röst, nedräkningen och raden överst. Det
   rör bara spelet och går att prova direkt, också utan salen.

   *Byggt 2026-12-12.* `rosterna.go`, `checkStart` och `launch` i
   `game.go`, `updateTimer` i `web/app.js`. Avvikelser och fynd:
   - Alla redo börjar genast, som förut. Fler än hälften startar
     nedräkningen på 10 sekunder, och när den är slut räknas rösterna
     igen. Minsta antalet vandrare (`-min`) gäller som förut, med
     AI-spelarna inräknade, fast de inte röstar.
   - Det går inte att ta tillbaka Redo; det har aldrig gått. Majoriteten
     försvinner bara när någon ny kommer (då stannar nedräkningen genast)
     eller när någon som var redo går (då räknas den om när nedräkningen
     är slut).
   - Alla får en rad i loggen när nedräkningen börjar (`majoritet_redo`,
     och `majoritet_nytt` i slutet). Översta raden visar till exempel "2
     av 3 redo · vandringen börjar om 9 s", i slutet "nytt torn om 9 s".
     Texterna om lobbyn säger nu att tio sekunder efter att fler än hälften
     är redo räcker.
   - Kliv in-tornens 30 sekunder står kvar; raden visar den närmaste av de
     två tiderna, och tornväktaren ser den i `start_om`.
   - Fynd i provet: Kliv in syntes på introt i ett torn utan molnet,
     eftersom raden hade `display: flex`, som tog över `hidden`. Felet kom
     med steg 3 i niva4.md och är rättat.
   - Provat i webbläsaren med tre spelare i var sin flik: två redo gav
     nedräkningen hos alla, och den tredje följde med in i klassvalet.
     Webbläsarprovet kördes inte (Playwright finns inte på datorn).
2. **Salen.** `GET /ormtornet/torn` med alla torn och deras läge, sidan
   med listan, Kliv in och Starta ett nytt torn. Introt leder dit.
   Privat och Öppet tas bort.

   *Byggt 2026-12-12.* `web/salen.js`, `vaktare_salen.go`, `tornnamn` i
   `data/namn.json`. Avvikelser och fynd:
   - Introts stora knapp heter Gå in i tornet och leder till salen när
     molnet svarar. Öppna tornet i min flik står kvar i introt och längst
     ner i salen tills steg 3. Svarar molnet inte leder introt till fliken
     som förut.
   - Salen är en egen skärm på spelarsidan (`#salen`), inte en egen sida.
     Överst står Starta ett nytt torn (Tillbaka till ditt torn när
     spelledaren redan har ett) och Kliv in, sedan en rad per torn med
     namnet, läget (väntar, börjar om 20 s, väljer klass, vandrar runda
     14, vid slutet), hur många som väntar och svårigheten och språket.
     Torn i lobbyn och slutet med plats går att klicka på; de andra är
     släckta och står sist. Listan frågas om var femte sekund, nedräkningen
     går varje sekund, och raderna byggs inte om under fingret.
   - Namnen: 24 på svenska och engelska. Tornväktaren ger varje torn ett
     namn som inget annat torn har just nu (flaggan `-tornnamn`, och
     `namn_nr` i `vaktare.json`), och tornet visar det på sitt språk.
     *Ändrat 2026-12-13:* namn som Kråktornet sa att tornet var något
     annat än det är. Tornen heter nu Torn 1, Torn 2 … (Tower 1 …) i den
     ordning de startas under dagen i Sverige. Tornväktaren räknar och
     sparar räkningen i `tornnummer.json` i StateDir, så att den överlever
     en omstart (`vaktare_nummer.go`); flaggan `-tornnamn` är numret.
   - Kliv in går nu till vilket torn som helst som väntar på språket och
     har plats, också ett med spelledare, och startar bara ett kliv in-torn
     när inget sådant finns. Kliv in-tornen står i salen som alla andra.
   - `POST /ormtornet/oppet` och `GET /ormtornet/oppna` är borta, och så
     valet Tornet är Privat/Öppet på värdsidan och listan Öppna torn i
     introt med texterna.
   - Fynd i provet: ett torn som just hade öppnats stod inte i salen, och
     Kliv in hittade det inte, förrän tornväktaren hade frågat om läget.
     Nu frågar den direkt när tornet har startat.
   - Provat i webbläsaren mot en lokal tornväktare: introt till salen,
     tre torn på två språk med olika namn, ett torn vid slutet efter en
     robot, salen på telefonen, Starta ett nytt torn till värdsidan,
     Tillbaka till ditt torn, och ett klick på ett torn som tar en in.
     Ett torn som vandrar provades bara i Go-testerna. Webbläsarprovet
     kördes inte (Playwright finns inte på datorn).
3. **Fliken tas bort** från Pages: skalet, WebRTC och WebAssembly, och
   valet i introt. README, CLAUDE.md och docs/github-pages.md skrivs om.

   *Byggt 2026-12-12.* Borta: `web/torn.html`, `web/torn.js`,
   `web/torn-arbetare.js`, `wasm.go`, `web/rtc/` och `klient/src/rtc.ts`
   med Trystero, byggtaggarna `!js` och texterna om fliken. `natet.js` har
   bara vägen till molnet kvar. Avvikelser och fynd:
   - Svarar molnet inte blir introts knapp Försök igen, med raden om att
     salen inte svarar. Har servern en annan version står det att sidan ska
     laddas om.
   - En länk utan `moln=1` är från ett torn i en flik. Den tas bort ur
     adressfältet, och introt säger att sådana torn inte finns längre.
   - Värdsidan på Pages utan länk går till introt.
   - `web/iso/iso.js` byggdes inte om: Node-paketen finns inte på datorn,
     och kartan ändrades inte. `package-lock.json` rättades för hand.
   - Provat i webbläsaren mot en lokal tornväktare: introt utan
     tornväktare, Försök igen när den kom, salen, Starta ett nytt torn till
     värdsidan, en gammal länk och värdsidan utan länk.
4. Sedan steg 4–7 i niva4.md som planerat (repriserna, annalerna,
   provspelet och Dagens torn). Annalerna kan stå som en flik i salen
   också.
