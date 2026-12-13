# Tornet i molnet: förslaget och stegen

> **Historik.** Förslaget till tornet i molnet som det skrevs och
> byggdes 2026-12-12, med utgångsläget, värdnyckeln, värdsidan i molnet
> och stegen 1–9. Värdnyckeln, värdsidan och tornet i fliken togs bort
> 2026-12-12 och 2026-12-13 ([../salen.md](../salen.md),
> [../utan-spelledare.md](../utan-spelledare.md)). Servern som den är
> står i [../server.md](../server.md).

Status: förslag, skrivet 2026-12-12. Besluten togs samma dag: alla
förslag under [Beslut](#beslut) gäller. Steg 1–8 är byggda, och i steg 9
återstår provspelet med människor
([../provspel/provspel-2026-12-12.md](../provspel/provspel-2026-12-12.md)).

Målet är nivå 3 i serverplanen: tornet körs på servern i stället för i
spelledarens flik. Då kan spelledaren stänga datorn och spela från
telefonen, och spelarna ser aldrig spelledarens IP-adress. Tornet i
spelledarens flik (skalet och WebRTC, [../github-pages.md](../github-pages.md))
fanns kvar till 2026-12-12, då det togs bort ([../salen.md](../salen.md), steg
3). Det som står nedan om fliken gällde fram till dess.

Servern är samma Hetzner CX23 som kör reläet för Midsommarnattens tjuv och
Killes bordstjänst, bakom samma Caddy och samma
`<ip-med-bindestreck>.sslip.io`-namn. Upplägget följer Kille
(`~/code/kille/docs/server.md`) där det går: en systemd-tjänst med
minnesgräns, en egen väg i Caddy, utläggning från GitHub Actions över SSH
med en låst nyckel som lägger tillbaka förra versionen om något går fel,
serverns adress som hemlighet och gränser per IP-adress.

## Utgångsläget i koden

| Iakttagelse | Följd |
|---|---|
| `main.go` är redan en hel server: `/ws`, sidorna, `/intro`, `/texter/…` och värdsidans `/spelledare/…`, med autostopp (`ShouldClose` i `activity.go`). | Ett torn i molnet är i stort sett samma program, startat med andra flaggor. |
| Ett program kör ett torn (`NewGame` en gång). | Flera torn blir flera processer. Det är enklast, och ett torn som kraschar tar inte med sig de andra. |
| Spelledaren känns igen på `isLocal(r)` (`host.go`): förfrågan kommer från loopback eller datorns egna adresser. Det styr `localOnly`, `hostAction`, `Vard` i `/intro` och `vard` på vandraren (`game.serve(conn, local)`). | Bakom en omvänd proxy kommer allt från loopback, så `isLocal` skulle släppa in alla. Tornet i molnet behöver ett annat sätt att känna igen spelledaren. |
| I wasm finns redan en ersättning: `serveRequest(…, local)` sätter `RemoteAddr` till `127.0.0.1` eller en exempeladress. | Samma idé fungerar i molnet: något utanför tornet avgör vem som är spelledaren, och tornet litar på det. |
| `web/natet.js` byter ut `fetch` för adresser som börjar med `/` och `WebSocket` för `/ws`. Resten av skripten märker inget. | Molnet blir en tredje väg i `natet.js`, bredvid `BroadcastChannel` och WebRTC. `app.js` och värdsidan behöver knappt ändras. |
| Datafilerna är inbäddade (`embeddedData` i `data.go`), och `loadDataLang("", …)` läser dem. | Tornet på servern behöver ingen `data/`-mapp. Läs om innehållet fungerar som på Pages. |
| Inställningarna sparas i en fil (`settings.go`), eller i `localStorage` i skalet (`ormtornet-installningar`). | I molnet kommer de från spelledarens webbläsare när tornet skapas, och sparas tillbaka där när de ändras. Servern sparar inga inställningar. |
| `sida.go` sätter versionen (början av commiten) på sidornas filer. | Samma version byggs in i programmet för servern, så att tornet kan säga vilken version det är. |

## Översikt

```
Spelarens webbläsare (sidan från Pages)
  natet.js, vägen "moln"
     |  https och wss, Origin https://thohig.github.io
     v
Caddy på 443, handle /ormtornet*
     |
     v
Tornväktaren (ormtornet -vaktare), 127.0.0.1:8790
  skapar torn, kontrollerar nycklar, gränser, hälsa
     |  unix-uttag, ett per torn
     v
Tornen (ormtornet -moln), ett program per torn
  samma spel som idag, autostopp, inbäddade data
```

Allt under tjänsten `ormtornet` i systemd, så att en minnesgräns gäller
tornväktaren och alla torn tillsammans.

## Tornväktaren

### Ett läge i samma program

Förslaget är att tornväktaren är ett läge i samma Go-program,
`ormtornet -vaktare`, och inte ett eget program:

- **En fil att lägga ut.** Tornväktaren startar tornen med sin egen fil
  (`os.Executable`). Ett torn har därför alltid samma version som
  tornväktaren som startade det, och det finns bara en sak att bygga,
  kontrollera och lägga tillbaka.
- **Samma tester och samma bygge.** `go test ./...` täcker båda.
  Testerna kan starta riktiga torn genom att köra testprogrammet självt i
  tornläget.
- **Liten kostnad.** Tornväktaren är några hundra rader i `vaktare.go`
  (`//go:build !js`) och drar inte in något nytt. Programmet blir inte
  märkbart större.

Ett eget program (`cmd/vaktare`) skulle hålla isär koden tydligare, men då
blir det två filer med var sin version att hålla i takt.

### Vad tornväktaren gör

| Ansvar | Hur |
|---|---|
| Skapa | `POST /ormtornet/nytt` med inställningarna och värdnyckeln. Slumpar kod och spelarnyckel (20 tecken var, som rumskoden idag), startar `ormtornet -moln` och väntar tills tornet säger att det är redo. Svarar med kod och spelarnyckel. |
| Skicka vidare | `/ormtornet/<kod>/…` skickas till tornets unix-uttag, utan `/ormtornet/<kod>`. Tornet ser samma vägar som idag (`/ws`, `/intro`, `/spelledare/status` …). WebSocket skickas vidare som en vanlig uppgradering. |
| Nycklar | Kräver spelarnyckeln på allt utom hälsan. Värdnyckeln ger rätt att vara spelledare (se [Värdnyckeln](#värdnyckeln)). Nycklarna tas bort ur förfrågan innan den går till tornet. |
| Mitt torn | `GET /ormtornet/mitt` med värdnyckeln svarar med kod och spelarnyckel för ett torn som redan är öppet. Introt använder det för Tillbaka till ditt torn. |
| Gränser | Se [Gränser](#gränser). |
| Hälsa | `GET /ormtornet/halsa` svarar `{ "ok": true, "torn": 3, "plats": 17, "version": "0cae481", "protokoll": 1 }`. Sidan använder det för att avgöra om valet ska visas, och utläggningen för att se att rätt version svarar. |
| Städning | Ett torn som avslutas (autostopp, Stäng tornet, krasch) tas bort ur listan, och koden ger sedan 404. Ett torn som har levt längre än den hårda gränsen stängs med SIGTERM, så att spelarna får beskedet att tornet stänger. |
| Versionsbyte | Se [Versioner](#versioner). |

Tornväktaren tittar aldrig i det som skickas mellan spelarsidan och
tornet. Den räknar bara förbindelser och byte.

### Tornet i molnläge

`ormtornet -moln` är tornet som idag, med några skillnader:

- **Lyssnar på ett unix-uttag** (`-addr unix:/run/ormtornet/<kod>.sock`) i
  tjänstens `RuntimeDirectory` med rättigheterna 700, inte på en port. Då
  kan inget annat program på servern ansluta direkt och låtsas vara
  tornväktaren, och tornen kan aldrig krocka om portar. (Idén i uppdraget
  var en intern port. Det går också, med `127.0.0.1:0` och en port som
  tornet säger till om, men då kan andra program på servern nå tornet förbi
  nycklarna.)
- **Spelledaren känns igen på ett huvud** från tornväktaren,
  `X-Ormtornet-Vard: 1`, i stället för på adressen. Det blir en variabel,
  `isHost func(*http.Request) bool`, som `localOnly`, `/intro` och `/ws`
  använder. I det vanliga programmet är den `isLocal`; i molnläget läser
  den huvudet. Huvudet går att lita på eftersom bara tornväktaren når
  uttaget, och tornväktaren tar alltid bort huvudet från det som kommer
  utifrån.
- **Inställningarna läses från stdin** som JSON när tornet startar, och
  sparas inte (`-installningar ""`). `hooks.Save` är tom. Värdsidan sparar
  det tornet svarar i spelledarens `localStorage`, under samma nyckel som
  skalet använder, så att inställningarna följer med till nästa torn, i
  molnet eller i fliken.
- **Länken till Bjud in** kommer från miljön (`ORMTORNET_LANK`) och visas
  på värdsidan som `ORMTORNET_ADRESS` gör i skalet. Den står inte på
  kommandoraden, där andra processer kan läsa den.
- **Säger till när det är redo** med en rad på stdout:
  `{"t":"redo","version":"0cae481","protokoll":1}`. Samma kanal kan senare
  bära vandringens resultat till tornväktaren (se [Nivå 4](#inför-nivå-4)).
- **Öppnar ingen webbläsare och håller ingen dator vaken.** `-oppna` och
  `-vaken` gäller inte.
- **Autostopp** som idag, med `-autostopp` och `-autostopp-max` från
  tornväktaren. Värdsidan som syns räknas som "synlig på tornets dator",
  eftersom den kommer med värdnyckeln.
- **Lämnar inte ut sidorna.** Sidorna kommer från Pages. `/` på tornet
  svarar 404 i molnläget.
- **Lägger till CORS** för `https://thohig.github.io`: sidorna ligger på
  en annan adress än servern, och värdsidans förfrågningar har egna huvuden
  (`X-Ormtornet`, nycklarna). Det görs i tornväktaren, så att tornet inte
  behöver veta om det.

`-version` skriver versionen och avslutar. Versionen byggs in med
`-ldflags "-X main.version=<commit>"`; utan den står det `utveckling`.

### Minnet

CX23:an har 4 GB och använder ungefär 640 MB idag. Killes tjänst får
högst 256 MB.

| | Uppskattning | Mäts i steg 6 |
|---|---|---|
| Tornväktaren | 10–15 MB | |
| Ett torn | 20–40 MB (Go, inbäddade data, loggar och repris) | RSS för ett torn med 8 vandrare i 60 rundor |
| 20 torn | 400–800 MB | |

Förslag:

- `MemoryMax=1G` och `MemoryHigh=900M` på tjänsten. Det lämnar mer än 2 GB
  åt resten av servern också när alla torn är fulla.
- `GOMEMLIMIT=48MiB` för varje torn, så att Go städar innan tornet blir
  stort. Det är en mjuk gräns; ett torn som behöver mer får mer.
- Tornen startas med `oom_score_adj` 500. Tar minnet slut i tjänsten är
  det ett torn som stoppas, inte tornväktaren.
- `TasksMax=512` och `CPUQuota=150%`, så att tornen aldrig tar all tid från
  reläet och Kille.

Siffrorna ändras efter mätningen i steg 6.

## Vägen i Caddy

`deploy/ormtornet.caddy`, importerad i samma webbplatsblock som reläet och
Kille, precis som `kille.caddy`:

```
handle /ormtornet* {
	reverse_proxy 127.0.0.1:8790
}
```

Det blir `https://<ip-med-bindestreck>.sslip.io/ormtornet/…` och
`wss://…/ormtornet/<kod>/ws`. Ingen ny port öppnas och inget nytt
certifikat behövs. Caddy sätter `X-Forwarded-For` till spelarens
IP-adress och litar inte på det klienten själv skickar. Tornväktaren läser
det bara när förbindelsen kommer från `127.0.0.1`.

Caddy loggar inte förfrågningarna idag. Det ska det inte göra för
`/ormtornet` heller, eftersom WebSocket-adressen bär nycklarna (se nedan).

## Värdnyckeln

Värdnyckeln ersätter `localOnly` när tornet är i molnet.

- **Skapas i webbläsaren.** Första gången spelledaren öppnar ett torn i
  molnet skapar sidan en slumpad nyckel på 128 bitar och sparar den i
  `localStorage` (`ormtornet-vardnyckel`). Samma nyckel används för alla
  torn från den webbläsaren.
- **Skickas när tornet skapas.** Tornväktaren sparar bara en hash av den,
  tillsammans med tornet.
- **Följer med som ett huvud** (`X-Ormtornet-Vardnyckel`) på värdsidans
  och introts förfrågningar, och i adressen till WebSocket
  (`…/ws?nyckel=…&vard=…`), eftersom en webbläsare inte kan sätta egna
  huvuden på en WebSocket. Tornväktaren tar bort båda ur adressen innan den
  skickar vidare, och sätter `X-Ormtornet-Vard: 1` om värdnyckeln stämmer.
- **Ett torn i taget per värdnyckel.** Försöker samma nyckel skapa ett
  torn till får den det som redan är öppet. Introt erbjuder då Tillbaka
  till ditt torn eller Stäng det och öppna ett nytt.
- **Spelledaren på en annan enhet.** Värdsidan får knappen Värdsidan på en
  annan enhet, som kopierar en **värdlänk**:
  `…/ormtornet/#torn=<kod>&nyckel=<spelarnyckel>&moln=1&vard=<värdnyckel>`.
  Sidan som öppnar den sparar värdnyckeln i sin `localStorage` och tar bort
  den ur adressfältet med `history.replaceState`. Det är så spelledaren
  stänger datorn och fortsätter som spelledare på telefonen (beslut 3).

Värdnyckeln är inte ett konto och skyddar inte mot den som skapar en ny
nyckel för varje torn. Det skyddet är gränserna per IP-adress.

## Spelarsidan och värdsidan

### Länken

Spelarnas länk får markeringen för molnet:

`https://thohig.github.io/ormtornet/#torn=<kod>&nyckel=<spelarnyckel>&moln=1`

Koden och nyckeln står som idag efter `#` och skickas aldrig till GitHub.
Koden står i adressen till servern; spelarnyckeln går bara som huvud eller
i WebSocket-adressen.

### natet.js: den tredje vägen

`natet.js` får vägen `moln` när länken har `moln=1`, och för värdsidan när
introt just har skapat tornet:

- `fetch("/intro")` blir `fetch(MOLN + "/<kod>/intro")` med huvudena
  `X-Ormtornet-Nyckel` och, om webbläsaren har den, `X-Ormtornet-Vardnyckel`.
- `new WebSocket(".../ws")` blir en riktig WebSocket till
  `wss://…/ormtornet/<kod>/ws?nyckel=…[&vard=…]`. Ingen `TornSocket`
  behövs; `app.js` återansluter själv som mot programmet idag.
- `MOLN` är serverns adress. Den skrivs in i `texter/*.js` av `sida.go`
  från miljövariabeln `ORMTORNET_MOLN` när sidan byggs, som
  `window.ORMTORNET_MOLN`. Utan den finns ingen molnväg, och allt ser ut
  som idag.
- Svarar tornväktaren 404 på koden är tornet stängt eller borta. Då visas
  samma besked som när tornet stänger (`stangt`), med en ny text om att
  tornet inte finns längre.
- Raden längst ned (`natet_letar`) visas när servern inte svarar, med en
  egen text: "Servern svarar inte. Försöker igen …".

### Värdsidan i molnet

`web/spelledare.html` visas direkt från Pages, inte i skalet:
`…/ormtornet/spelledare.html#torn=<kod>&nyckel=…&moln=1`. Skillnader mot
skalet:

- Under Bjud in står länken med `moln=1`, och knappen Värdsidan på en
  annan enhet.
- Varningen om att hålla tornets flik öppen byts mot en rad om att tornet
  ligger på servern och stänger av sig självt efter 10 minuter utan
  spelare.
- Gå in själv öppnar spelarsidan med samma länk, i samma flik.
- Stäng tornet fungerar som idag. Tornväktaren ser att tornet avslutas.
- Inställningar som ändras sparas också i `localStorage` (se ovan).
- Kommer någon inte in? får råd för molnet: kontrollera länken, ladda om,
  öppna tornet i fliken i stället om servern inte svarar.

### Introt: valet

Utan länk och utan torn i webbläsaren öppnar `natet.js` idag skalet efter
1,2 sekunder, och skalet visar introt. Med molnet:

- Introt visas direkt på `index.html`, utan skalet. Rykten och väntetid
  som introt behöver innan något torn finns skrivs in av `sida.go` i
  `texter/intro.js`.
- Samtidigt frågar introt `GET /ormtornet/halsa` (högst 3 sekunder) och,
  om webbläsaren har en värdnyckel, `GET /ormtornet/mitt`.
- Knappen i slutet av introt blir två: **Öppna tornet i molnet** och
  **Öppna tornet i min flik**. Har spelledaren redan ett torn i molnet
  blir den första **Tillbaka till ditt torn**. (Sedan 2026-12-12 leder
  den stora knappen till salen, docs/salen.md.)
- Svarar servern inte, eller är den full, står bara Öppna tornet i min
  flik, med en rad om varför.
- I molnet: `POST /ormtornet/nytt` med inställningarna från
  `localStorage`, sedan värdsidan som ovan. I fliken: skalet som idag.

Texterna står i `data/spelarsidan.json` och `data/en/spelarsidan.json`
("Open the tower in the cloud", "Open the tower in my tab", "Back to your
tower").

## Gränser

| Gräns | Förslag | Kommentar |
|---|---|---|
| Torn samtidigt | högst 20 | Därefter "Servern är full just nu. Öppna tornet i din flik i stället." |
| Torn per värdnyckel | 1 | Ett nytt försök får det öppna tornet. |
| Nya torn per IP-adress | 5 per timme | |
| Torn samtidigt per IP-adress | 2 | Kliv in-tornen räknas inte. En IPv6-adress räknas som sitt /64 i alla gränser per adress (docs/missbruk.md). |
| Förbindelser per IP-adress | 20 | Åtta vandrare från samma wifi ryms. |
| Förbindelser per torn | 30 | Åtta vandrare, värdsidan och flikar som laddas om. |
| Okänd kod eller fel nyckel per IP-adress | 20 per minut | Gör det dyrt att gissa. |
| Meddelandestorlek | 64 kB | Som `wsMaxMessage` idag. |
| Förfrågningar per IP-adress | 20 i sekunden, 60 på en gång | Utom WebSocket (docs/missbruk.md). |
| Meddelanden per förbindelse | 20 i sekunden, 40 på en gång | Resten kastas; tio sekunder i sträck stänger förbindelsen. |
| Byte i svaren per IP-adress | 100 kB i sekunden, 4 MB på en gång | Utom WebSocket (docs/missbruk.md, Trafiken). |
| Nya WebSocket per IP-adress | 1 i sekunden, 10 på en gång | |
| Trafiken | Varning över 5 TB i månaden, tornväktaren stoppas över 15 TB | `deploy/ormtornet-trafik`, en gång i timmen. |
| Processorn | `CPUQuota=150%` | I tjänstefilen; serverns två processorer delas med Kille och reläet. |
| Tornets livslängd | `-autostopp 10m`, `-autostopp-max 12h` och `-autostopp-lobby 30m` | Som programmet idag, och i lobbyn och slutet 30 minuter utan att någon människa gör något (docs/missbruk.md). |
| Hård gräns | 24 timmar från start | Om autostoppet aldrig slår till. |
| Origin | `https://thohig.github.io` | `-origins`, lokalt `http://localhost:8000`. Förbindelser utan Origin avvisas. |

Origin stoppar andra webbplatser men inte skript utanför en webbläsare.
Gränserna per IP-adress är skyddet mot dem. Serverns adress står öppet i
sidans skript, precis som för Kille.

## Versioner

Tre regler:

1. **Tornet säger sin version** när någon ansluter: `version` och
   `protokoll` i välkomstmeddelandet på `/ws` och i `/intro`.
2. **Servern läggs ut före sidan.** Jobbet för servern körs först i
   workflowen, och sidan publiceras först när det har gått bra.
3. **Ett torn som pågår kör färdigt på sin gamla version.**

### Protokollnumret

Version är commiten, och den ändras vid varje push. Protokollet är ett
heltal (`protokoll` i `sida.go` och i tornet) som bara räknas upp när
sidorna och tornet slutar förstå varandra: ett meddelande som byter
form, en ny väg som sidan kräver.

- Samma protokoll: allt fungerar, även om commiten skiljer.
- Sidan är nyare än tornet (någon laddar om under en lång vandring efter en
  publicering): spelarsidan visar "Tornet är öppnat med en äldre version
  av spelet. Vandringen går att avsluta, men ladda om sidan först när
  den är slut." Tornet får inte skicka något sidan inte förstår, så det
  vanliga är att protokollet inte har ändrats.
- Ett nytt torn har alltid samma version som servern, och servern är
  aldrig äldre än sidan, enligt regel 2.

### Byte av version utan att stoppa tornen

En vanlig omstart av tjänsten stoppar alla processer i den, alltså alla
torn. Därför:

- Varje version ligger i en egen mapp, `/opt/ormtornet/versioner/<commit>/ormtornet`,
  och länken `/opt/ormtornet/aktuell` pekar på den senaste.
- Utläggningen gör `systemctl reload ormtornet`, inte `restart`. Då skriver
  tornväktaren ner sina torn (kod, process, uttag, version, nyckelhashar,
  start) i `vaktare.json` i uttagens mapp (`/run/ormtornet`) och byter sig själv mot den
  nya versionen med `exec`. Processen är densamma, tornen är fortfarande
  dess barn och ligger kvar i tjänsten, och den nya tornväktaren läser
  filen och tar över dem.
- De gamla tornen kör vidare från sin egen mapp. Nya torn startas från den
  nya versionen.
- WebSocket-förbindelserna går genom tornväktaren och bryts vid bytet.
  Spelarsidorna återansluter av sig själva inom några sekunder, som när
  wifi hackar. Ingen vandrare tas över av AI:n så snabbt.
- En mapp tas bort när inget torn längre kör den och den inte är den
  aktuella eller den förra.
- `systemctl restart` och `stop` stoppar allt, som förut. Det används bara
  när något har gått riktigt fel, och när tjänsten tas bort.

Kraschar tornväktaren startar systemd om tjänsten, och då stoppas tornen.
Det är det pris som en enda tjänst med gemensam minnesgräns har.

## Utläggningen

Ett nytt jobb, `tornvaktaren`, i `.github/workflows/sida.yml`, mellan
bygget och publiceringen:

```
bygg -> tornvaktaren -> publicera
```

- **Bygget i Actions:** `CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build
  -trimpath -ldflags "-s -w -X main.version=<commit>"`. En enda fil,
  ungefär 12 MB. Servern behöver varken Go, git eller källkoden.
- **Hoppas över med en notis** så länge hemligheterna saknas, och räknas
  då som lyckat, så att sidan publiceras som idag.
- **Egen användare för utläggningen**, `ormtornet-deploy`, skild från
  användaren som kör tjänsten (`DynamicUser`). Den får bara skriva i
  `/opt/ormtornet` och köra `sudo systemctl reload ormtornet` och
  `sudo systemctl restart ormtornet`.
- **Låst SSH-nyckel** i `authorized_keys`:
  `restrict,command="/usr/local/bin/ormtornet-deploy"`. Skriptet läser
  programmet från stdin (högst 40 MB), kör `-version` och `-kontrollera`
  på det, lägger det i en ny versionsmapp, byter länken `aktuell` och gör
  `reload`. Svarar `/ormtornet/halsa` inte med den nya versionen inom 15
  sekunder läggs länken tillbaka och tornväktaren laddas om igen, och
  jobbet misslyckas. Är programmet oförändrat händer ingenting.
- **Serverns värdnyckel** i `ORMTORNET_SSH_KNOWN_HOSTS` och
  `StrictHostKeyChecking=yes`.
- **Hemligheterna** `ORMTORNET_SSH_KEY`, `ORMTORNET_SSH_KNOWN_HOSTS` och
  `ORMTORNET_SSH_HOST` ligger i environment `tornvaktaren`, begränsad till
  `main`. `ORMTORNET_MOLN`
  (`https://<ip-med-bindestreck>.sslip.io/ormtornet`) är en
  repo-hemlighet, eftersom bygget av sidan behöver den. Adressen står
  aldrig i repot. Den syns ändå i sidans skript för den som letar.
- **Kontroll utifrån:** jobbet hämtar `<ORMTORNET_MOLN>/halsa` med
  `Origin: https://thohig.github.io` och kontrollerar versionen.
- **Ingen omladdning av Caddy** vid utläggningen. Det sker bara när
  `installera.sh` körs.

### Filerna i deploy/

| Fil | Hamnar i | Gör |
|---|---|---|
| `ormtornet.service` | `/etc/systemd/system/` | Kör `/opt/ormtornet/aktuell/ormtornet -vaktare -addr 127.0.0.1:8790 -origins https://thohig.github.io` med `DynamicUser`, `StateDirectory=ormtornet`, `RuntimeDirectory=ormtornet` (700), `ExecReload=kill -HUP $MAINPID`, minnesgränserna ovan och samma skydd som Killes tjänst. Startar först när `aktuell` finns. |
| `ormtornet.caddy` | `/etc/caddy/` | `handle /ormtornet*` till 127.0.0.1:8790. |
| `ormtornet-deploy` | `/usr/local/bin/` | Det enda utläggningsnyckeln får köra. |
| `installera.sh` | körs en gång | Som Killes: användaren, mapparna, sudo-regeln, tjänsten och import-raden i Caddyfile, med `caddy validate` och återställning. Laddar om Caddy först när ingen spelar på reläet. Går att köra igen. |

En omladdning av Caddy bryter också Killes förbindelser en kort stund.
Kille återansluter själv, men `installera.sh` bör vänta på både reläet och
Killes `/kille/halsa` innan den laddar om.

### Första uppsättningen

Görs en gång, och bara efter ditt klartecken, eftersom den ändrar servern
och GitHub:

1. Skapa en nyckel lokalt bara för det här:
   `ssh-keygen -t ed25519 -N '' -C ormtornet-deploy -f ormtornet-deploy`.
2. Kopiera `deploy/` till servern och kör
   `sh installera.sh "$(cat ormtornet-deploy.pub)"` som root.
3. Skapa environment `tornvaktaren` (bara `main`) med de tre
   SSH-hemligheterna, och repo-hemligheten `ORMTORNET_MOLN`. Radera den
   lokala privata nyckeln.
4. Kör workflowen. Kontrollera `…/ormtornet/halsa` och att valet syns i
   introt.

**Gå tillbaka:** ta bort `ORMTORNET_MOLN`, så byggs sidan som idag. På
servern `systemctl disable --now ormtornet` och import-raden ur Caddyfile.

## Säkerhet

- **Nycklarna** är slumpade med `crypto/rand`, 120 bitar eller mer.
  Tornväktaren sparar bara en hash av värdnyckeln. Spelarnyckeln hålls i
  minnet, eftersom Tillbaka till ditt torn behöver den. Tornväktaren
  loggar aldrig nycklar, adresser med nycklar i eller IP-adresser.
- **Spelledarens IP-adress** syns inte för någon. Spelarna pratar bara med
  servern. Servern ser allas IP-adresser, men håller dem bara i minnet för
  gränserna.
- **Tornet ser inte mer än idag.** Synligheten avgörs i tornet som förut.
  Spelledaren får inget övertag av att tornet ligger på servern;
  `HostView` visar samma sak.
- **Tornets hemlighet** står i `data/` och i programmet, som idag. Inget
  nytt läcker.
- **Delad origin.** Värdnyckeln ligger i `localStorage` på
  `thohig.github.io`, som alla projekt där delar. Den ger bara rätt att
  vara spelledare i ett torn som lever högst ett dygn.
- **Indata.** Inställningarna kontrolleras av `ApplySettings` som idag.
  Tornväktaren tar emot högst 4 kB när ett torn skapas.

## Prova lokalt

Allt går att prova på Macen utan servern och utan Caddy.

**Tre terminaler:**

```bash
go run . -vaktare -addr 127.0.0.1:8790 -origins http://localhost:8000
```

```bash
ORMTORNET_MOLN=http://localhost:8790/ormtornet verktyg/bygg-sida.sh
```

```bash
python3 -m http.server 8000 -d sida
```

På Macen lägger tornväktaren uttagen i en tillfällig mapp.

**Saker att prova för hand:**

1. Introt visar båda valen. Öppna tornet i molnet, bjud in en annan
   webbläsare med länken, spela en runda.
2. Stäng spelledarens flik mitt i vandringen. Vandringen fortsätter, och
   värdlänken på en annan enhet ger värdsidan tillbaka.
3. Öppna introt igen i spelledarens webbläsare: Tillbaka till ditt torn.
4. Stoppa tornväktaren: introt visar bara fliken, och tornet i fliken med
   WebRTC fungerar som förut.
5. Bygg en ny version och skicka `kill -HUP` till tornväktaren mitt i en
   vandring. Spelarna återansluter, vandringen fortsätter, och ett nytt
   torn får den nya versionen.
6. Starta med låga gränser (`-max-torn 2`, `-autostopp 1m`) och se att de
   slår till.

**Flera torn och belastning:** ett nytt skript,
`verktyg/molnprov.mjs`, skapar många torn mot en tornväktare och låter dem
spela:

```bash
node verktyg/molnprov.mjs --moln http://127.0.0.1:8790/ormtornet --torn 20 --ai 7
```

- Varje torn skapas med `ai` 7 och startas med `/spelledare/starta`. Bara
  lokalt tar tornväktaren emot `-torn-flaggor "-sol 12 -turtid 3s -min 1"`,
  så att vandringarna går fort.
- `verktyg/provspelare.mjs` tar hela adressen till websocketen i stället
  för porten, så att robotarna kan spela som människor i tornen samtidigt.
- Skriptet läser `/ormtornet/halsa?detaljer` med minne (RSS) och processortid
  per torn, och skriver en tabell: högsta och medel per torn, och för alla
  tillsammans.
- `-simulera` ger inget av det, eftersom det spelar utan server. Det
  används som idag för balansen.

**Automatiska tester** (`go test ./...`, inga ändringar i CI):

- `vaktare_test.go`: skapa, nycklar, Origin, CORS, gränserna med falsk
  klocka, ett torn som avslutas, 404 för okänd kod, och versionsbytet med
  `vaktare.json`. Riktiga torn startas genom att testprogrammet kör sig
  självt i tornläget (`TestMain` med en miljövariabel).
- `host_test.go`: `isHost` i molnläget med och utan huvudet.
- Webbläsarprovet `verktyg/webbprov.mjs` får ett läge som går genom
  tornväktaren.

## Inför nivå 4

Öppna torn, hall of fame och delade repriser står i ett eget förslag,
[../niva4.md](../niva4.md). Inget här gör dem svåra:

- Tornväktaren håller redan en lista över alla torn. Öppna torn blir en
  flagga när tornet skapas och en lista över torn i lobbyn med lediga
  platser.
- Raderna på stdout från tornet till tornväktaren kan bära vandringens
  resultat och reprisen när vandringen är slut. Tornväktaren sparar dem i
  `StateDirectory`, och en hall of fame och delade repriser läses därifrån.
- Vägarna under `/ormtornet/` som inte är en kod (`halsa`, `nytt`, `mitt`)
  är tornväktarens egna. Nya vägar som `/ormtornet/oppna` och
  `/ormtornet/repris/<id>` får plats bredvid.

## Beslut

Tagna 2026-12-12: förslagen i tabellen gäller som de står.

| # | Fråga | Beslut |
|---|---|---|
| 1 | Ska molnet vara förvalt när servern svarar? | Ja, som för Kille. Öppna tornet i molnet står först och är den stora knappen; Öppna tornet i min flik står bredvid. |
| 2 | Tornväktaren som eget program eller läge i samma program? | Läge i samma program (`-vaktare`), se ovan. |
| 3 | Ska spelledaren kunna ta värdsidan till en annan enhet med en värdlänk? | Ja. Utan den kan den som stänger datorn bara spela vidare som vandrare, inte starta en ny vandring eller stänga tornet. |
| 4 | Ska sidan publiceras om utläggningen av servern misslyckas? | Nej. Publiceringen väntar på servern, enligt regeln att servern läggs ut först. En körning för hand med valet `utan-servern` publicerar ändå, för när servern är trasig och sidan måste ut. |
| 5 | Hur hålls sidan och ett äldre torn i takt? | Protokollnumret ovan. Alternativet är att tornen lämnar ut sina egna sidor, men då ligger de på serverns adress och inte på Pages, och sidorna måste byggas om för att fungera under `/ormtornet/<kod>/`. |
| 6 | Gränserna | 20 torn, 1 per värdnyckel, 5 nya per IP-adress och timme, 20 förbindelser per IP-adress, 24 timmar som hård gräns. |
| 7 | Autostopp i molnet | 10 minuter, som idag. Med 20 platser är ett tomt torn som ligger kvar en kostnad för andra. |
| 8 | Minnet | `MemoryMax=1G` för tjänsten och `GOMEMLIMIT=48MiB` per torn, justerat efter mätningen. |
| 9 | Ska det gå att ladda om innehållet (Läs om innehållet) i molnet? | Ja, men som på Pages läser det bara det inbyggda. Knappen kan lika gärna döljas i molnet. |
| 10 | Vad ska spelarna se om servern? | Bara att tornet ligger "i molnet" i introt och på värdsidan. Spelarsidan i övrigt säger ingenting om var tornet går. |

## Steg i den ordning de byggs

Varje steg är en commit, och tornet i fliken och programmet på Macen
fungerar som förut efter vart och ett.

1. **Molnläget i tornet.** `-moln`, `isHost` i stället för `isLocal`
   bakom `localOnly`, `/intro` och `/ws`, lyssna på ett unix-uttag,
   inställningar från stdin, `ORMTORNET_LANK`, raden `redo` på stdout,
   `-version`, `version` och `protokoll` i välkomstmeddelandet. Tester.
   *Byggt 2026-12-12.* `moln.go` (uttaget, inställningarna, raden `redo`),
   `version.go` (`version`, `protocol` och meddelandet `version`, som är
   det första tornet skickar på `/ws`, i programmet, i skalet och i molnet),
   `isHost` och `cloudHost` i `host.go`. `-addr unix:/sökväg` fungerar
   också utan `-moln`. `version` och `protokoll` står även i `/intro`.
   `verktyg/bygg-sida.sh` bygger in versionen i `torn.wasm` när
   `GITHUB_SHA` finns. Avvikelser och fynd:
   - Med `-moln` läses de inbyggda datafilerna, om inte `-data` anges.
     Inställningarna sparas inte, och `-oppna` och `-vaken` gäller inte.
     Introt, tornets banner och adresserna i nätverket skrivs inte ut;
     stdout har raden `redo` och sedan tornets vanliga rader (fröet för
     varje vandring och när tornet stänger), som tornväktaren hoppar över
     eftersom de inte börjar med `{`.
   - När tornet stänger tas uttagsfilen bort, men lyssnaren får vara kvar
     tills programmet slutar. Att stänga lyssnaren gjorde att tornet
     avslutades med fel (hittat av testerna).
   - Spelarsidan och robotarna struntar i meddelandet `version` än så
     länge; sidan använder det i steg 4.
   - Provat: `moln_test.go` startar ett riktigt torn i molnläge (testprogrammet
     kör sig självt, `TestMain`) och frågar det över uttaget: raden `redo`,
     `/intro` med och utan huvudet, värdsidan som svarar 403 utan huvudet,
     inställningarna från stdin, länken från `ORMTORNET_LANK`, 404 på `/`,
     `version` först på `/ws` och Stäng tornet, som avslutar programmet och
     tar bort uttaget. Robotarna spelade fyra vandringar utan trasiga
     texter, och lobbyn fungerar i webbläsaren från programmet.
     Webbläsarprovet kördes inte, eftersom Playwright inte är installerat
     här.
   - Prova för hand:
     `echo '{"ai":2}' | go run . -moln -addr unix:/tmp/torn.sock` och i en
     annan terminal
     `curl --unix-socket /tmp/torn.sock -H 'X-Ormtornet-Vard: 1' http://torn/spelledare/status`.
2. **Tornväktaren.** `-vaktare`: skapa, skicka vidare (HTTP och WebSocket),
   nycklar, Origin, CORS, gränser, hälsa, `mitt`, städning och hård gräns.
   `vaktare_test.go` med riktiga torn. Går att prova med `curl` och
   `websocat`, ännu utan sida.
   *Byggt 2026-12-12* i `vaktare.go`, med flaggorna `-vaktare`, `-origins`,
   `-uttag`, `-max-torn`, `-livslangd`, `-lank` och `-torn-flaggor`;
   `-autostopp` och `-autostopp-max` går vidare till tornen. Avvikelser
   och fynd:
   - `POST /ormtornet/nytt` tar värdnyckeln i huvudet
     `X-Ormtornet-Vardnyckel`, som allt annat, och inställningarna som
     JSON i kroppen. Svaret har `kod`, `nyckel`, `lank`, `version` och
     `finns` (sant när värdnyckeln redan hade ett torn). En värdnyckel är
     20–64 tecken bokstäver, siffror, `-` och `_`.
   - Felen är korta koder, inte texter: `{"fel":"full"}`, `for_manga`,
     `okant`, `trasig`, `origin`, `starta`, `oppnas` och `saknas`.
     Sidan får texterna i steg 4–5.
   - Okänd kod och fel spelarnyckel ger samma svar (404 `okant`), så att
     det inte går att se vilka koder som finns.
   - Spelarnyckeln hålls i minnet, inte som hash, eftersom `mitt` och ett
     nytt försök med samma värdnyckel lämnar ut den igen.
   - Hälsan svarar också utan Origin, för utläggningens kontroll.
     `?detaljer` med minne per torn kommer i steg 6.
   - Tornen får `GOMEMLIMIT=48MiB`, och på Linux `oom_score_adj` 500.
     Det är inte provat på Linux än.
   - SIGTERM och Ctrl+C stänger alla torn, så att spelarna får beskedet,
     och väntar högst 20 sekunder på varje. Versionsbytet med SIGHUP
     kommer i steg 3.
   - Provat: `vaktare_test.go` startar riktiga torn (testprogrammet i
     molnläge) och provar skapa, samma värdnyckel igen, `mitt`,
     spelarnyckeln i huvudet och i adressen, värdnyckeln som gör en till
     spelledare och ett eget `X-Ormtornet-Vard` som inte räknas,
     värdsidan som svarar 403 för spelare, Origin och CORS, WebSocket
     genom tornväktaren, Stäng tornet, alla gränserna, `X-Forwarded-For`
     bakom Caddy, den hårda gränsen och att alla torn stängs. För hand med
     `curl` mot programmet: inställningarna från `nytt` gäller i tornet
     (AI-spelare och svårighet), `-torn-flaggor` når tornet, och uttaget
     tas bort när tornväktaren stängs.
   - Prova för hand:
     `go run . -vaktare -addr 127.0.0.1:8790 -origins http://localhost:8000`
     och sedan
     `curl -X POST -H 'Origin: http://localhost:8000' -H 'X-Ormtornet-Vardnyckel: minvardnyckel1234567890' -d '{"ai":2}' http://127.0.0.1:8790/ormtornet/nytt`.
3. **Versionsbytet.** `SIGHUP`, `vaktare.json`, `exec` och att ta över
   tornen. Tester som byter version mitt i en vandring.
   *Byggt 2026-12-12* i `vaktare_byte.go`. Avvikelser och fynd:
   - `vaktare.json` ligger i uttagens mapp (`RuntimeDirectory`, på servern
     `/run/ormtornet`), inte i `/var/lib`. Mappen finns kvar vid `reload`
     men töms vid `restart`, då tornen ändå stoppas. Filen tas bort så fort
     den nya tornväktaren har läst den.
   - Tornväktaren byts mot programmet den startades som, utan att följa
     länkar (på servern `/opt/ormtornet/aktuell/ormtornet`). Tornen startas
     däremot från filen länken pekar på, så att de kör vidare på sin
     version när länken byts. På macOS gav `os.Executable` länken, så
     tornväktaren följer den själv (hittat i provet för hand).
   - Ett torn tas bara över om det är tornväktarens eget barn som lever
     (`wait4` med `WNOHANG`) och svarar på `/intro` genom sitt uttag. Ett
     eget torn som inte svarar stoppas. En process som inte är ett barn
     rörs aldrig.
   - Tornväktarens ände av tornens stdout stängs vid bytet. Ett torn som
     skrev något efter det, till exempel när det stängde, dog av SIGPIPE.
     Nu struntar tornet i SIGPIPE i molnläget (hittat av testerna). Raderna
     från tornet efter bytet går förlorade; resultaten för nivå 4 får gå
     genom uttaget i stället för stdout.
   - Medan bytet pågår startas inga nya torn (`full`). Bytet väntar högst
     15 sekunder på torn som håller på att starta.
   - Gränserna per IP-adress börjar om efter ett byte.
   - `/ormtornet/halsa` har `versioner`, de versioner tornen kör, så att
     utläggningen vet vilka mappar den inte får ta bort.
   - Går `exec` inte att göra fortsätter den gamla tornväktaren. Startar
     den nya versionen men kraschar, startar systemd om tjänsten, och då
     stoppas tornen. Utläggningen kontrollerar därför programmet innan
     länken byts (steg 7).
   - Provat: `vaktare_byte_test.go` kör tornväktaren som ett eget program,
     byter version två gånger mitt i en vandring och ser att förbindelsen
     bryts och går att ta upp igen, att det gamla tornet svarar med sin
     version och stänger rent, att ett nytt torn får den nya versionen
     och att SIGTERM stänger allt. Utan rättelsen för SIGPIPE misslyckas
     testet. För hand med två byggen (`aaa` och `bbb`) bakom en länk som
     byttes: samma process, det gamla tornet kör `aaa` och det nya `bbb`.
     Inte provat på Linux.
4. **Den tredje vägen i natet.js och värdsidan i molnet.** `ORMTORNET_MOLN`
   i `sida.go`, vägen `moln`, värdnyckeln, värdlänken, inställningarna
   tillbaka till `localStorage`, och texterna på båda språken.
   *Byggt 2026-12-12.* `cloud()` i `web/natet.js`, `inCloud` på värdsidan
   och i `web/app.js`, `cloudURL` i `sida.go`. Avvikelser och fynd:
   - `sida.go` skriver också `window.ORMTORNET_PROTOKOLL`, och spelarsidan
     visar `natet_gammal_version` på raden för anslutningen när tornets
     protokoll skiljer sig från sidans. `ORMTORNET_MOLN` räknas bara med
     `http` eller `https`.
   - Tornväktaren svarar 410 (`stangt`) för ett torn som har stängt de
     senaste 24 timmarna, och räknar det inte som en gissning. Utan det
     skulle en sida som står kvar efter Stäng tornet försöka igen varannan
     sekund, räknas som gissare och till slut stänga ute alla på samma
     nät. När tornet är stängt eller länken inte stämmer slutar sidan
     försöka och visar varför i raden längst ned.
   - En förbindelse som bryts följs av en fråga till `/intro`, som säger om
     tornet har stängt (410), om länken inte stämmer (404 `okant`), om det
     är för många försök (429) eller om servern inte svarar.
   - Länken under Bjud in byggs av värdsidan från sin egen adress, som i
     skalet, i stället för att tas från tornväktaren (`-lank`). Annars
     pekade den lokalt på GitHub Pages (hittat i provet i webbläsaren).
     `-lank` gäller fortfarande `lank` i svaret från `nytt`.
   - Texterna för raden längst ned finns i både spelarsidans och
     värdsidans filer, eftersom värdsidan i molnet också använder
     `natet.js` (hittat i provet i webbläsaren).
   - Värdsidan i molnet: texterna om fliken, att sidan bara syns för dig,
     Stäng tornet och Kommer någon inte in? är bytta, Gå in själv och
     märket Värdsidan har länken med sig, och knappen Värdsidan på en
     annan enhet kopierar värdlänken (eller visar den när det inte går att
     kopiera). Märket öppnar värdsidan i en ny flik under vandringen, som
     i programmet.
   - Ett torn går ännu inte att skapa från sidan; det kommer med introt i
     steg 5. Lokalt skapas det med `curl` eller från konsolen.
   - `.claude/launch.json` har `ormtornet-vaktare`, tornväktaren på port
     8790 för `http://localhost:8000`.
   - Provat i webbläsaren mot en lokal tornväktare och sidan byggd med
     `ORMTORNET_MOLN=http://localhost:8790/ormtornet verktyg/bygg-sida.sh`:
     värdsidan i molnet med inställningarna från `nytt`, en ändrad
     inställning som sparas i `localStorage`, Gå in själv till lobbyn med
     märket Värdsidan, en spelare utan värdnyckel i en annan flik (introt
     med rykten från tornet, lobbyn utan märket), Stäng tornet (spelaren
     får beskedet, och efter omladdning raden om att tornet är stängt), en
     okänd länk, värdlänken som sparar nyckeln och tar bort den ur
     adressfältet, en server som är nere och skalet utan länk som förut.
     Inte provat: en hel vandring i molnet, en telefon och
     webbläsarprovet (Playwright saknas).
5. **Introt med valet.** `texter/intro.js`, hälsan, `mitt`, de två
   knapparna och reserven när servern inte svarar. Webbläsarprovet går
   genom tornväktaren.
   *Byggt 2026-12-12.* `valj` och `molnet` i `web/natet.js`, valet i
   `Intro` i `web/app.js`, `?vardsidan` i `web/torn.js`. Avvikelser och
   fynd:
   - Det som introt behöver innan något torn finns (rykten, väntetid,
     uppmaningen om ljudet) står som `window.ORMTORNET_INTRO` i
     `texter/spelarsidan.js`, inte i en egen `texter/intro.js`. Då behövs
     inget nytt skript i `index.html`, och programmet påverkas inte.
   - `natet.js` lyssnar som förut 1,2 sekunder efter ett torn i en annan
     flik. Finns ett, går introt dit som förut, utan val. Annars visas
     valet; utan `ORMTORNET_MOLN` går sidan till skalet som förut.
   - Under knapparna står en rad om skillnaden ("I molnet kan du stänga
     datorn …"), eller varför bara fliken går: molnet svarar inte, är
     fullt, har fått för många nya torn från samma nät, eller kunde inte
     öppna tornet. Ett molntorn med ett annat protokoll än sidan räknas
     som att molnet inte svarar.
   - Tornet i molnet öppnas medan porten drar ihop sig. Går det inte
     kommer introt tillbaka med bara Öppna tornet i min flik och raden om
     varför.
   - Tillbaka till ditt torn går genom `nytt`, som ger det öppna tornet.
     Stäng det och öppna ett nytt finns inte i introt; tornet stängs från
     värdsidan.
   - Öppna tornet i min flik går till `torn.html?vardsidan`, som visar
     värdsidan direkt i stället för introt en gång till.
   - Värdnyckeln är 22 tecken (132 bitar) och skapas första gången
     molnet väljs.
   - Vandrarens bok döljs i introt med valet, eftersom den hämtas från
     tornet och inget torn finns än.
   - Webbläsarprovet går ännu inte genom tornväktaren, eftersom
     Playwright saknas här. Det kommer med `verktyg/molnprov.mjs` i
     steg 6.
   - Provat i webbläsaren med en lokal tornväktare: valet med båda
     knapparna, molnet till värdsidan med inställningarna från förra
     gången, Tillbaka till ditt torn till samma torn, min flik till
     skalet med värdsidan, introt utan val när ett torn redan finns i en
     annan flik, molnet som slutar svara mitt i valet och en server som är
     nere. Programmet visar introt som förut.
6. **Flera torn och belastning lokalt.** `verktyg/molnprov.mjs`,
   `--moln` i provspelarna, mätningen av minnet, och gränserna justerade
   efter den. Resultatet skrivs in här.
   *Byggt 2026-12-12.* `verktyg/molnprov.mjs`, `vaktare_matt.go` och
   `?detaljer` i hälsan. Avvikelser:
   - Provspelaren får ingen flagga `--moln`; i stället tar den hela
     adressen till websocketen där porten annars står. `Origin` kommer från
     `ORMTORNET_ORIGIN` och `X-Forwarded-For` från `ORMTORNET_XFF`.
   - Molnprovet öppnar varje torn från en egen påhittad adress i
     `X-Forwarded-For` (`10.99.x.y`), som tornväktaren litar på från den
     egna datorn, som om förbindelserna kom genom Caddy. Då slår gränserna
     per adress inte till, och de behöver inga flaggor.
   - `/ormtornet/halsa?detaljer` ger minnet (RSS) och processortiden för
     varje torn och för tornväktaren, utan koder. Detaljerna ges bara för
     en förfrågan från den egna datorn utan `X-Forwarded-For`, alltså
     aldrig genom Caddy. På Linux läses de i `/proc`, annars med `ps`.
   - Tornen startas inte med `/spelledare/starta`: med `-min 1` börjar
     vandringen när roboten är redo.

   **Mätningen**, på en MacBook (Apple M-serien), Go 1.27, tornväktaren
   med `-torn-flaggor "-turtid 3s -min 1"` (vandringar av vanlig längd):

   | Prov | Vandringar | Per torn, högsta RSS | Per torn, medel | Tornen samtidigt | Tornväktaren | Processortid per torn |
   |---|---|---|---|---|---|---|
   | 20 torn, 7 AI och en robot, två vandringar var | 40 på 3,5 min | 21,6 MB | 19,8 MB | 414 MB | 24 MB | 0,2 s |
   | 5 torn, 8 robotar, en vandring var | 40 | 21,0 MB | 18,0 MB | 102 MB | 24 MB | 0,2 s |

   Inga misstänkta rader och inga fel. Alla tornen stängdes vid slutet,
   och hälsan visade 20 lediga platser efteråt.

   **Gränserna står sig.** Ett torn ligger runt 20 MB, långt under
   `GOMEMLIMIT=48MiB`, och 20 torn med tornväktaren under 0,5 GB, inom
   `MemoryMax=1G` med god marginal. Processortiden är försumbar; en
   vandring med människor väntar mest på dragen. Gränsen 20 torn sätts
   alltså inte av minnet eller processorn och skulle kunna höjas, men
   den ändras inte nu (beslut 6). På servern mäts det igen i steg 9, där
   `/proc` ger siffrorna för Linux.
7. **Utläggningen.** `deploy/` och jobbet `tornvaktaren`, som hoppas över
   utan hemligheter. Utläggningsskriptet provas lokalt (ny version,
   oförändrad, trasig fil, för stor fil, version som inte svarar och läggs
   tillbaka). README, CLAUDE.md och `docs/andringar.md`.
   *Byggt 2026-12-12.* `deploy/ormtornet.service`, `deploy/ormtornet.caddy`,
   `deploy/ormtornet-deploy`, `deploy/installera.sh` och jobbet
   `tornvaktaren` i `.github/workflows/sida.yml`. Avvikelser och fynd:
   - Versionsmappen heter `versioner/<version>-<cksum>`, så att samma
     version och samma innehåll ger samma mapp, och en ny byggd fil med
     samma version (som `utveckling`) ändå får en egen. Oförändrat
     betyder att länken redan pekar på den mappen.
   - Skriptet laddar om (`reload`) en tornväktare som svarar och startar
     om (`restart`) en som inte gör det, som första gången. Det behöver
     inte `systemctl is-active`, och sudo-regeln har bara `reload` och
     `restart`.
   - Efter en lyckad utläggning tas versioner bort som inte är den nya,
     den förra eller någon som ett torn kör (`versioner` i hälsan). Svarar
     hälsan inte städas ingenting.
   - `installera.sh` väntar på reläet, på Killes `/kille/halsa` (`"bord":0`)
     och på tornväktaren själv (`"torn":0`) innan Caddy laddas om, när
     skriptet körs igen senare.
   - `publicera` kör när `tornvaktaren` lyckades (eller hoppades över),
     eller när arbetsflödet körs för hand med `utan-servern`.
   - Provat lokalt med en påhittad `systemctl` (miljövariablerna
     `ORMTORNET_*` i skriptet, som SSH inte släpper igenom till ett
     tvingat kommando): första utläggningen startar tornväktaren, samma
     fil en gång till ger oförändrad, en ny version laddar om och tornet
     på den gamla kör vidare, en fil som inte är ett program och en fil
     över 40 MB stoppas innan något byts, en version som startar men inte
     svarar läggs tillbaka, och städningen behåller versionen som ett torn
     kör.
   - **Fynd:** en ny version som startar och sedan dör tar de öppna tornen
     med sig. Tornväktaren har redan bytt sig själv mot den nya, och när
     den dör startar systemd om tjänsten och stänger allt i den. Det är
     ovanligt, eftersom programmet redan har svarat på `-version` och
     `-kontrollera`, men det betyder att en trasig version avbryter
     vandringarna som pågår.
   - Inte provat: skriptet på Linux (`mv -T`, `/proc`), systemd och Caddy.
     Det görs i steg 8.
8. **Servern.** Efter ditt klartecken: `installera.sh`, hemligheterna och
   första utläggningen. Kontroll utifrån, och ett torn i molnet från
   telefonen.
   *Uppsatt 2026-12-12.* Servern lästes först: port 8790 var ledig, 3,1 GB
   minne fanns tillgängligt (x86_64, Caddy 2.6.2), och ingen spelade på
   reläet eller hos Kille. `installera.sh` kördes som root; Caddy laddades
   om direkt, och reläet och Kille svarade hela tiden. Import-raden står
   överst i webbplatsblocket, före Killes. Den låsta nyckeln provades: ett
   annat kommando (`id`) körde bara utläggningsskriptet, en första
   utläggning (`forsta`) lyckades och samma fil en gång till gav
   oförändrad. Ett torn öppnades utifrån över `https`, en robot spelade i
   det över `wss`, och mitt i vandringen lades version `andra` ut: tornet
   körde vidare på `forsta`, den nya tornväktaren tog över det, och tornet
   hade `oom_score_adj` 500. Ett torn använde 13,6 MB och tornväktaren
   8,8 MB enligt `/proc`. Stäng tornet gav 204 och sedan 410, fel Origin
   gav 403, och detaljerna i hälsan syns inte genom Caddy. Värdnyckeln
   från `ssh-keyscan` stämde med serverns egen. Environment
   `tornvaktaren` är begränsad till `main` och har de tre
   SSH-hemligheterna; `ORMTORNET_MOLN` är en repo-hemlighet. Den lokala
   privata nyckeln är raderad; den finns bara som hemlighet i GitHub.
   Den första körningen av arbetsflödet lyckades i alla tre jobben; servern
   svarade med commitens version, och sidan på GitHub Pages har molnets
   adress. Därifrån visade introt valet, och Öppna tornet i molnet kom till
   värdsidan för ett torn på servern, utan fel i konsolen. Provtornet
   stängdes. Inte provat: en telefon och spelare på andra nät (steg 9).

9. **Provspel över internet.** Spelledaren öppnar tornet i molnet, stänger
   datorn och spelar vidare från telefonen; spelarna på olika nät. Det är
   samtidigt steg 5 i [../github-pages.md](../github-pages.md), för tornet i
   fliken.
   *Påbörjat 2026-12-12.* Det som går att prova från en dator är gjort, med
   robotar över internet och värdlänken i telefonens storlek, och ett fel
   är rättat (en stängd värdsida frågade servern varje sekund). Provet med
   människor på olika nät och riktiga telefoner återstår; listan står i
   [../provspel/provspel-2026-12-12.md](../provspel/provspel-2026-12-12.md).
