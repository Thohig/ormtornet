# Missbruk av servern

*Förslag 2026-12-12. Steg 1–5 byggdes samma dag, med siffrorna i förslaget och avvikelserna som står vid varje steg.* Det bygger på en
genomgång av tornväktaren (`vaktare*.go`), tornen i molnläge (`moln.go`,
`activity.go`, `rosterna.go`, `ws.go`) och filerna i `deploy/`. Ingenting
är provat mot den riktiga servern.

Servern är en delad Hetzner CX23 som också kör Killes bordstjänst och
reläet för Midsommarnattens tjuv. Det som tar servern ur bruk för
Ormtornet kan därför också drabba dem.

## Det som hittades

| # | Missbruk | Hur | Följd |
|---|---|---|---|
| 1 | Fylla servern | Värdnyckeln hittar klienten på själv. Fem nya torn i timmen per adress (`NewPerIPHour`) och tjugo torn sammanlagt (`MaxTowers`). En öppen WebSocket räknas som en människa som är där (`humansPresent` i `ShouldClose`), så tornet lever till `-autostopp-max`, 12 timmar, eller den hårda gränsen, 24. | En adress tar alla tjugo platser på fyra timmar, fyra adresser genast. Kliv in och Dagens torn räknas in i de tjugo och blir också fulla. |
| 2 | Många adresser med IPv6 | `clientIP` räknar varje hel adress för sig. Ett /64-nät, som många internetleverantörer och molntjänster ger, är i praktiken hur många adresser som helst. | Ingen gräns per adress gäller, inte heller den i punkt 1. |
| 3 | Störa andras torn | Salen (`GET /ormtornet/torn`) ger kod och spelarnyckel för alla torn, så vem som helst kan gå in var som helst. Den som går in och aldrig trycker Redo hindrar majoriteten (`majority` i `rosterna.go`); några robotar som är fler än de riktiga kan starta vandringen innan vännerna har hunnit in, eller ta alla åtta platser. Spelledaren kan inte kasta ut någon. | Ett torn med vänner går inte att spela; Kliv in-tornen, som saknar spelledare, är helt utan skydd. |
| 4 | Låta servern arbeta | Spelarnycklarna är offentliga (punkt 3), och förfrågningar med rätt nyckel har ingen gräns för takten. Inte heller meddelandena på WebSocket, bara deras storlek (`wsMaxMessage`). `MemoryMax=1G` skyddar minnet men inte processorn. | Processorn på den delade servern blir full, och Kille och reläet blir långsamma. |
| 5 | Listor som växer | `badByIP`, `newByIP` och `walkByIP` rensas bara när samma adress kommer tillbaka, och `tick` städar dem aldrig. | Med en ny IPv6-adress för varje förfrågan växer de tills minnet tar slut. Då dödas tornen först (`oom_score_adj`) och sedan tornväktaren. |
| 6 | Fuska till sig annalerna | Robotar räknas som människor; en färdig robot finns i `verktyg/provspelare.mjs`. Spelledaren kan välja fröet och spela samma torn om och om igen. Fröet för Dagens torn är en hash av datumet (`daySeed`), och koden är offentlig. | Dagens torn kan räknas ut och simuleras i förväg, och vem som helst kan ta toppen i listorna. |
| 7 | Tränga ut repriser | Repriserna tas bort, de äldsta först, när de är större än 200 MB tillsammans. `utfall.jsonl` och annalerna i minnet har ingen gräns. | Många korta vandringar gör att andras delade repriser försvinner före 30 dagar. Det växer långsamt, så det är inte bråttom. |

Det som redan håller: uttagen har rättigheterna 700, `/moln/` stoppas
efter `Clean` och huvudet från tornväktaren tas bort, `X-Forwarded-For`
litas bara på från loopback och då bara det sista värdet, värdnyckeln
sparas som hash och jämförs på konstant tid, reprisens id kontrolleras
tecken för tecken, detaljerna i hälsan visas bara för den egna datorn,
tornet ger namnen så att ingen kan skriva in egen text, och tjänsten är
låst i systemd. Origin stoppar bara webbläsare, som server.md redan säger.

Caddys webbplatsblock har ingen `trusted_proxies` (kontrollerat
2026-12-12). Fick det det skulle Caddy lita på `X-Forwarded-For` utifrån,
och vem som helst kunde välja sin egen adress för alla gränserna.

## Förslag

### Steg 1: gränserna per adress (byggt)

- **IPv6 per /64.** En ny funktion, `ipKey`, gör om adressen från
  `clientIP` till den nyckel gränserna räknas på: IPv4 som den är, IPv6
  avkortad till sitt /64. Alla gränser per adress använder den.
- **Högst två torn samtidigt per adress.** Tornet minns vilken adress som
  skapade det (`tower.ip`), och `create` svarar `for_manga` när adressen
  redan har två öppna torn. Ett torn som `POST /ormtornet/kliv-in` öppnar
  räknas på adressen som öppnade det, här och i de fem nya torn i timmen
  (sedan 2026-12-22; förut räknades de inte, och en adress kunde fylla
  servern den vägen). Att kliva in i ett torn som redan finns kostar inget.
  Två räcker för den som stänger ett torn och öppnar ett nytt innan det
  första har hunnit försvinna.
- **Listorna rensas.** `tick` tar bort tider som är äldre än sitt fönster
  ur `newByIP`, `walkByIP` och `badByIP`, och tomma listor helt.

### Steg 2: torn som ingen använder (byggt)

- **Lobbyn stänger efter 30 minuter utan att någon gör något**, en ny
  flagga `-autostopp-lobby` som tornväktaren ger tornen. "Gör något" är
  ett drag, Redo, klassvalet eller en viskning från en människa
  (`lastDone` i `activity.go`). En WebSocket som bara står öppen räcker
  inte, och inte heller pulsen som en synlig sida skickar, eftersom ett
  skript kan skicka den lika gärna. Under vandringen gäller reglerna som
  idag.
- **Avvikelse: slutet räknas också.** Annars kunde den som vill hålla en
  plats starta en vandring med sju AI-spelare, låta solen gå ner och sedan
  stå i slutet i tolv timmar. Räkningen börjar om när fasen byts, och
  varningen en minut innan säger "om ingen gör något" (`stanger_snart_stilla`).
- Tillsammans med steg 1 kan en adress då hålla två torn i en halvtimme i
  taget, och måste göra något i dem hela tiden för att hålla dem öppna.

### Steg 3: takten och processorn (byggt)

- **Takten för förfrågningar** per adress i tornväktaren: en hink med 20
  förfrågningar i sekunden och plats för 60, för allt utom
  WebSocket-uppgraderingarna, som redan räknas. Den som tar slut på hinken
  får `for_manga` (429).
- **Takten för meddelanden** per förbindelse i tornet: högst 20 i
  sekunden, med plats för 40 på en gång. Det som kommer fortare än så
  kastas, och efter tio sekunder i sträck stängs förbindelsen. En människa
  skickar några få i sekunden när hen håller in en piltangent. Hinken står
  i `takt.go` och gäller också tornet på den egna datorn. Ping och
  delar av meddelanden har en egen hink med samma takt i `ws.go`, och en
  ping med mer än 125 byte stänger förbindelsen (sedan 2026-12-22). Förut
  räknades de inte, och tornet skickade tillbaka lika mycket som det fick.
- **`CPUQuota=150%`** i `deploy/ormtornet.service`, så att Ormtornet
  aldrig tar mer än en och en halv av serverns två processorer. Det ändrar
  servern och läggs bara ut efter ägarens klartecken (`installera.sh`
  måste köras igen, eftersom utläggningen inte byter tjänstefilen).
  *Utlagt 2026-12-12:* `installera.sh` kördes med nyckeln som redan stod
  i `authorized_keys`, och `cpu.max` blev `150000 100000` utan omstart.

### Steg 4: lobbyn (byggt)

- **Den som står still räknas inte i majoriteten.** En vandrare som inte
  har gjort något på två minuter i lobbyn räknas inte bland människorna i
  `majority`, och kan alltså inte hindra att de andra blir redo. Det
  gäller också i slutet. För att börja genast behövs fortfarande alla, så
  den som står still får nedräkningen på tio sekunder och kan hinna göra
  något, och då räknas hen igen (`isStill` och `watchStill` i
  `rosterna.go`).
- **Spelledaren kan kasta ut någon** under Vid porten på värdsidan, i
  lobbyn och i slutet. Den som kastas ut kommer tillbaka till salen och
  kommer inte in i samma torn igen förrän nästa vandring. I Kliv in-tornen
  finns ingen spelledare; där är punkten ovan skyddet. Tornet känner igen
  den utkastade på adressen: i molnet en hash som tornväktaren räknar fram
  med ett eget salt (`X-Ormtornet-Adress`, `addrHash`), så att tornet
  aldrig ser adressen. Den som delar adress med den utkastade, som i
  samma wifi, kommer inte heller in. Efter ett versionsbyte får adressen
  en ny hash, och utkastningen glöms (`utkastning.go`).
- Robotar som tar alla platser i ett torn stoppas inte helt; steg 1 och 3
  gör det dyrare.

### Steg 5: annalerna (byggt)

- **Ett valt frö räknas inte.** En vandring där spelledaren har skrivit in
  fröet får `eget_fro` i utfallet, och annalerna hoppar över den.
  Reprisen sparas som förut. Ett frö som spelledaren slumpar räknas, och
  så gör `-fro` inte (`ownSeed` i `seed.go`).
- *Dagens torn, saltet och avvikelsen om fröet nedan togs bort
  2026-12-14. Filen `dagens-salt` kan ligga kvar i `StateDirectory` men
  läses inte längre.*
- **Dagens torn får ett salt** som bara servern känner: en slumpad fil i
  `StateDirectory` som skapas när tornväktaren startar första gången och
  ges till Dagens torn när det startar. Då går fröet inte att räkna ut ur
  koden. Saltet heter `dagens-salt` och ges i miljön
  (`ORMTORNET_DAGSALT`), inte på kommandoraden.
- **Avvikelse: fröet står inte i dagens repriser.** Utfallet för Dagens
  torn sparas utan `fro`, eftersom vem som helst kan hämta en delad repris
  och då skulle kunna räkna ut resten av dagens torn.
- **Inte löst:** en delad repris av Dagens torn visar ändå de delar av
  tornet som vandrarna gick igenom, och den som spelar dagens torn flera
  gånger lär sig det. Repriserna kunde hållas tillbaka till nästa dag,
  men det är inte byggt.
- Robotar som spelar som människor går inte att stoppa. Det spelet kan
  göra är att inte belöna något utöver en plats i listan.

### Trafiken (byggt 2026-12-12)

Det enda en främling kan kosta ägaren är utgående trafik över det som
ingår hos Hetzner (20 TB i månaden i Helsingfors, därefter runt en euro
per TB). Utan gräns i byte kunde några adresser som hämtar repriser eller
andra svar oavbrutet nå dit på några veckor, och den som går in i ett
torn och ut igen får varje annan förbindelse där att få ungefär 3 kB.

- **Byte i svaren per adress:** 100 kB i sekunden med plats för 4 MB,
  för allt utom WebSocket (`BytesPerSec`, `countWriter` i `vaktare.go`).
  Svaret dras efteråt, så ett stort svar får gå och betalas av med tiden.
  Det gäller repriserna och allt annat. En adress kan då dra högst runt
  260 GB i månaden.
- **Nya WebSocket-förbindelser per adress:** en i sekunden med plats för
  tio (`WSPerSec`), så att åtta vandrare från samma wifi kommer in på en
  gång men ingen kan gå in och ut hela tiden.
- **Trafikvakten** räknar varje timme hur mycket servern har skickat ut
  den här månaden, allt tillsammans och för varje spel. Den byggdes här
  (`deploy/ormtornet-trafik`) och flyttades 2026-12-14 till serverrepot,
  `trafik/servertrafik` där, eftersom den räknar hela serverns trafik.
  Över 5 TB skriver den en varning (`journalctl -t servertrafik`). Över
  15 TB stoppar den det spel som har skickat mest den här månaden, och
  över 18 TB alla spelen. `IPAccounting=yes` i `ormtornet.service` låter
  den se tornväktarens del.

### Inte föreslaget nu

- **Repriserna (punkt 7).** De skulle kunna sparas bara när minst en
  människa har spelat minst tre rundor, men det växer långsamt och går att
  ta senare.
- **Privata torn igen**, så att nycklarna inte står i salen. Det skulle
  lösa en del av punkt 3 men går emot beslutet i salen.md.
- **Konto eller inloggning.** För mycket för ett spel man ska kunna öppna
  från en länk.

## Att bestämma

| Fråga | Förslag |
|---|---|
| Vilka steg ska byggas, och i vilken ordning? | 1, 3 och 2 först; de skyddar servern. 4 och 5 sedan; de skyddar spelet. |
| Torn samtidigt per adress | 2 |
| Lobbyn utan att någon gör något | 30 minuter |
| Takten för förfrågningar | 20 i sekunden, plats för 60 |
| Takten för meddelanden | 20 i sekunden per förbindelse |
| Processorn | `CPUQuota=150%` |
| Stilla i lobbyn innan man inte räknas | 2 minuter |
| Kasta ut på värdsidan | Ja, i lobbyn och i slutet |
| Valt frö i annalerna | Räknas inte |
| Salt för Dagens torn | Ja (borttaget 2026-12-14 med Dagens torn) |
