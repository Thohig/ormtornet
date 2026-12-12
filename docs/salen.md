# Salen: alla torn på ett ställe

*Förslag 2026-12-12. Inget här är byggt eller bestämt.* Det bygger på
nivå 4 (docs/niva4.md), där steg 1–3 är byggda. Om förslaget tas ersätter
det steg 2 (Privat eller Öppet) och ändrar steg 3 (Kliv in).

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
  spelledare) och **Starta ett nytt torn** (man blir spelledare och kommer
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

## Att besluta

| # | Fråga | Förslag |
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
2. **Salen.** `GET /ormtornet/torn` med alla torn och deras läge, sidan
   med listan, Kliv in och Starta ett nytt torn. Introt leder dit.
   Privat och Öppet tas bort.
3. **Fliken tas bort** från Pages: skalet, WebRTC och WebAssembly, och
   valet i introt. README, CLAUDE.md och docs/github-pages.md skrivs om.
4. Sedan steg 4–7 i niva4.md som planerat (repriserna, annalerna,
   provspelet och Dagens torn). Annalerna kan stå som en flik i salen
   också.
