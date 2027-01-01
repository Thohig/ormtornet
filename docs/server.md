# Tornet i molnet

Servern som den är: tornväktaren som startar tornen, vägen i Caddy,
gränserna, versionerna, utläggningen och hur det provas. Besluten togs
2026-12-12 (avsnittet [Beslut](#beslut)); fråga inte om dem igen.
Förslaget som det skrevs, med utgångsläget, värdnyckeln, värdsidan i
molnet och stegen 1–9, står i
[historik/server-forslaget.md](historik/server-forslaget.md). Kvar är
provspelet med människor
([provspel/provspel-2026-12-12.md](provspel/provspel-2026-12-12.md)).

Tornen har ingen spelledare sedan 2026-12-13
([utan-spelledare.md](utan-spelledare.md)), och alla kommer in via
salen ([salen.md](salen.md)). Öppna torn, Kliv in, annalerna och de
delade repriserna står i [niva4.md](niva4.md), och skydden mot
missbruk i [missbruk.md](missbruk.md).

Servern är samma Hetzner CX23 som kör reläet för Midsommarnattens tjuv och
Killes bordstjänst, bakom samma Caddy och samma
`<ip-med-bindestreck>.sslip.io`-namn ([gemensam-server.md](gemensam-server.md)).
Grunden, med Caddy och alla spelens vägar, ägs sedan 2026-12-14 av serverns
eget repo, `thohig-server-hetzner`. Ormtornet äger bara tjänsten,
utläggningen och koden. Trafikvakten flyttade till serverrepot samma dag.
Upplägget följer Kille: en systemd-tjänst med minnesgräns, en egen väg i
Caddy, utläggning från GitHub Actions över SSH med en låst nyckel som
lägger tillbaka förra versionen om något går fel, serverns adress som
hemlighet och gränser per IP-adress.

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

Tornväktaren är ett läge i samma Go-program, `ormtornet -vaktare`, och
inte ett eget program:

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

### Vad tornväktaren gör

| Ansvar | Hur |
|---|---|
| Skapa | `POST /ormtornet/nytt` med språket (`{"sprak":"sv"}`). Slumpar kod och spelarnyckel (20 tecken var), startar `ormtornet -moln` och väntar tills tornet säger att det är redo. Svarar med kod och spelarnyckel. Salen och Kliv in skapar torn på samma sätt ([salen.md](salen.md), [niva4.md](niva4.md)). |
| Skicka vidare | `/ormtornet/<kod>/…` skickas till tornets unix-uttag, utan `/ormtornet/<kod>`. Tornet ser samma vägar som programmet på den egna datorn (`/ws`, `/intro` …). WebSocket skickas vidare som en vanlig uppgradering. |
| Nycklar | Kräver spelarnyckeln (`X-Ormtornet-Nyckel`, eller `nyckel=` i adressen till WebSocket) på allt utom hälsan och salens egna vägar. Nyckeln tas bort ur förfrågan innan den går till tornet. |
| Salen, annalerna och repriserna | `GET /ormtornet/torn` (alla torn just nu, `vaktare_salen.go`, [salen.md](salen.md)), `POST /ormtornet/kliv-in` (en plats i ett torn i lobbyn, `vaktare_klivin.go`), `GET /ormtornet/annaler` (`vaktare_annaler.go`) och `GET /ormtornet/repris/<id>` (`vaktare_repris.go`), de tre sista i [niva4.md](niva4.md). De kräver ingen nyckel, bara rätt `Origin`. |
| Gränser | Se [Gränser](#gränser). |
| Hälsa | `GET /ormtornet/halsa` svarar `{ "ok": true, "torn": 3, "plats": 17, "version": "0cae481", "protokoll": 1 }`. Sidan använder det för att se om molnet svarar, och utläggningen för att se att rätt version svarar. |
| Städning | Ett torn som avslutas (autostopp, krasch) tas bort ur listan, och koden ger sedan 404. Ett torn som har levt längre än den hårda gränsen stängs med SIGTERM, så att spelarna får beskedet att tornet stänger. |
| Versionsbyte | Se [Versioner](#versioner). |

Tornväktaren tittar aldrig i det som skickas mellan spelarsidan och
tornet. Den räknar bara förbindelser och byte.

### Tornet i molnläge

`ormtornet -moln` är samma torn som `go run .` kör, med några skillnader:

- **Lyssnar på ett unix-uttag** (`-addr unix:/run/ormtornet/<kod>.sock`) i
  tjänstens `RuntimeDirectory` med rättigheterna 700, inte på en port. Då
  kan inget annat program på servern ansluta direkt och låtsas vara
  tornväktaren, och tornen kan aldrig krocka om portar. (Idén i uppdraget
  var en intern port. Det går också, med `127.0.0.1:0` och en port som
  tornet säger till om, men då kan andra program på servern nå tornet förbi
  nycklarna.)
- **Inställningarna läses från stdin** som JSON när tornet startar, och
  sparas inte. Alla torn har samma inställningar; det som skiljer är
  språket och om tornet är ett Kliv in-torn.
- **Säger till när det är redo** med en rad på stdout:
  `{"t":"redo","version":"0cae481","protokoll":1}`. Samma kanal kan senare
  bär vandringens utfall till tornväktaren ([niva4.md](niva4.md)).
- **Öppnar ingen webbläsare och håller ingen dator vaken.** `-oppna` och
  `-vaken` gäller inte.
- **Autostopp** med `-autostopp`, `-autostopp-max` och
  `-autostopp-lobby` från tornväktaren.
- **Lämnar inte ut sidorna.** Sidorna kommer från Pages. `/` på tornet
  svarar 404 i molnläget.
- **Lägger till CORS** för `https://thohig.github.io`: sidorna ligger på
  en annan adress än servern, och förfrågningarna har egna huvuden
  (`X-Ormtornet`, nyckeln). Det görs i tornväktaren, så att tornet inte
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

Vägen står i Caddyfile i serverrepot (`caddy/Caddyfile` i
`thohig-server-hetzner`), i samma webbplatsblock som reläet och Kille.
Ormtornet rör inte Caddy:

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

## Spelarsidan

Salen öppnar ett torn med **länken**:

`https://thohig.github.io/ormtornet/#torn=<kod>&nyckel=<spelarnyckel>&moln=1`

Koden och nyckeln står efter `#` och skickas aldrig till GitHub. Koden
står i adressen till servern; spelarnyckeln går bara som huvud eller i
WebSocket-adressen.

`web/natet.js` byter ut `fetch` för adresser som börjar med `/` och
`WebSocket` för `/ws`, så att resten av skripten inte märker att tornet
ligger på servern:

- `fetch("/intro")` blir `fetch(MOLN + "/<kod>/intro")` med huvudet
  `X-Ormtornet-Nyckel`.
- `new WebSocket(".../ws")` blir en WebSocket till
  `wss://…/ormtornet/<kod>/ws?nyckel=…`. `app.js` återansluter själv,
  med sidans eget märke (`sida` i `join`), så att tornet känner igen den
  också medan den gamla förbindelsen ser levande ut. Med `join` går
  också webbläsarens hemliga märke (`marke`): bara den som har samma
  märke som när vandraren skapades får henne tillbaka (`ownMark` i
  `game.go`).
- `MOLN` är serverns adress. Den skrivs in i `texter/*.js` av `sida.go`
  från miljövariabeln `ORMTORNET_MOLN` när sidan byggs, som
  `window.ORMTORNET_MOLN`.
- Svarar tornväktaren 404 på koden är tornet stängt eller borta, och sidan
  säger det.
- Raden längst ned (`natet_letar`) visas när servern inte svarar.

## Gränser

| Gräns | Förslag | Kommentar |
|---|---|---|
| Torn samtidigt | högst 20 | Därefter säger salen att servern är full. |
| Nya torn per IP-adress | 5 per timme | |
| Torn samtidigt per IP-adress | 2 | Ett torn som Kliv in öppnar räknas på adressen som öppnade det, här och i raden ovan; att kliva in i ett som finns kostar inget. En IPv6-adress räknas som sitt /64 i alla gränser per adress (docs/missbruk.md). |
| Förbindelser per IP-adress | 20 | Åtta vandrare från samma wifi ryms. |
| Förbindelser per torn | 30 | Åtta vandrare och flikar som laddas om. Tornet håller själv högst åtta förbindelser utan vandrare och stänger dem efter 15 sekunder (`admit` i `game.go`), så tomma förbindelser når inte gränsen. |
| Okänd kod eller fel nyckel per IP-adress | 20 per minut | Gör det dyrt att gissa. |
| Meddelandestorlek | 64 kB | Som `wsMaxMessage` idag. |
| Förfrågningar per IP-adress | 20 i sekunden, 60 på en gång | Utom WebSocket (docs/missbruk.md). |
| Meddelanden per förbindelse | 20 i sekunden, 40 på en gång | Resten kastas; tio sekunder i sträck stänger förbindelsen. |
| Byte i svaren per IP-adress | 100 kB i sekunden, 4 MB på en gång | Utom WebSocket (docs/missbruk.md, Trafiken). |
| Nya WebSocket per IP-adress | 1 i sekunden, 10 på en gång | |
| Trafiken | Varning över 5 TB i månaden; över 15 TB stoppas spelet som skickat mest, över 18 TB alla | Trafikvakten i serverrepot (`trafik/servertrafik`), en gång i timmen. `IPAccounting=yes` i tjänstefilen. |
| Processorn | `CPUQuota=150%` | I tjänstefilen; serverns två processorer delas med Kille och reläet. |
| Tornets livslängd | `-autostopp 10m`, `-autostopp-max 12h` och `-autostopp-lobby 30m` | Tio minuter utan spelare, och i lobbyn och slutet 30 minuter utan att någon människa gör något (docs/missbruk.md). |
| Hård gräns | 24 timmar från start | Om autostoppet aldrig slår till. |
| Origin | `https://thohig.github.io`, och `ssh://kodbox` för textklienten i Kodbox | `-origins`, lokalt `http://localhost:8000`. Förbindelser utan Origin avvisas. |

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
  då som lyckat, så att sidan publiceras ändå.
- **Egen användare för utläggningen**, `ormtornet-deploy`, skild från
  användaren som kör tjänsten (`DynamicUser`). Den får bara skriva i
  `/opt/ormtornet` och köra `sudo systemctl reload ormtornet` och
  `sudo systemctl restart ormtornet`.
- **Låst SSH-nyckel** i `authorized_keys`:
  `restrict,command="/usr/local/bin/ormtornet-deploy"`. Skriptet läser
  programmet från stdin (högst 40 MB), kör `-version` och `-kontrollera`
  på det, lägger det i en ny versionsmapp, byter länken `aktuell` och gör
  `reload`. Svarar `/ormtornet/halsa` inte med den nya versionen inom 60
  sekunder läggs länken tillbaka och tornväktaren laddas om igen, och
  jobbet misslyckas. Väntan är längre än versionsbytet får ta (upp till
  52 sekunder när torn startar eller stängs just då) och slutar så snart
  den nya versionen svarar. Är programmet oförändrat händer ingenting, om inte
  tornväktaren har stannat: då startas den. Skriptet
  gör `restart`, som stoppar tornen, bara när tjänsten inte går eller
  inte svarar på hälsan på tre försök.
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
- **Ingen omladdning av Caddy** vid utläggningen eller installationen.
  Caddy laddas bara om från serverrepot, när ingen spelar.

### Filerna i deploy/

| Fil | Hamnar i | Gör |
|---|---|---|
| `ormtornet.service` | `/etc/systemd/system/` | Kör `/opt/ormtornet/aktuell/ormtornet -vaktare -addr 127.0.0.1:8790 -origins https://thohig.github.io,ssh://kodbox` med `DynamicUser`, `StateDirectory=ormtornet`, `RuntimeDirectory=ormtornet` (700), `ExecReload=kill -HUP $MAINPID`, minnesgränserna ovan och samma skydd som Killes tjänst. Startar först när `aktuell` finns. |
| `ormtornet-deploy` | `/usr/local/bin/` | Det enda utläggningsnyckeln får köra. |
| `installera.sh` | körs en gång | Som Killes: användaren, mapparna, sudo-regeln och tjänsten. Rör inte Caddy, men säger till om Caddy inte skickar `/ormtornet` vidare. Går att köra igen. |

En omladdning av Caddy bryter förbindelserna i alla tre spelen. Den görs
bara från serverrepot, med `caddy/installera.sh` där, som väntar tills
reläet, Kille och tornväktaren (`"torn":0`) alla visar att ingen spelar.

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
4. Kör workflowen. Kontrollera `…/ormtornet/halsa` och att salen visar
   tornen.

**Ta bort:** på servern `systemctl disable --now ormtornet`. Vägen i Caddy
får stå kvar och svarar 502 utan tjänsten. Utan servern finns inga torn att spela i, eftersom
tornen bara finns i molnet.

## Säkerhet

- **Nycklarna** är slumpade med `crypto/rand`, 120 bitar eller mer, och
  hålls bara i minnet. Tornväktaren
  loggar aldrig nycklar, adresser med nycklar i eller IP-adresser.
- **Spelarnas IP-adresser** syns inte för någon annan spelare. Alla
  pratar bara med servern. Servern ser allas IP-adresser, men håller dem bara i minnet för
  gränserna.
- **Synligheten** avgörs i tornet; ingen ser mer för att tornet ligger
  på servern.
- **Indata.** Tornväktaren tar emot högst 4 kB när ett torn skapas.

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

1. Salen visar tornen. Starta ett nytt torn, kliv in från en annan
   webbläsare och spela en runda.
2. Bygg en ny version och skicka `kill -HUP` till tornväktaren mitt i en
   vandring. Spelarna återansluter, vandringen fortsätter, och ett nytt
   torn får den nya versionen.
3. Starta med låga gränser (`-max-torn 2`, `-autostopp 1m`) och se att de
   slår till.

**Flera torn och belastning:** `verktyg/molnprov.mjs` skapar många torn mot en tornväktare och låter dem
spela:

```bash
node verktyg/molnprov.mjs --moln http://127.0.0.1:8790/ormtornet --torn 20
```

- Bara lokalt tar tornväktaren emot `-torn-flaggor "-sol 12 -turtid 3s -min 1"`,
  så att vandringarna går fort. Med `-autostopp 45s` stänger tornen strax
  efter att robotarna har gått, så att provet går att köra tätt.
- Provet slutar med `LYCKAT` och kod 0 bara när allt gick; annars
  `MISSLYCKAT` med skälen och kod 1. Vartannat torn och dess robotar
  spelar på engelska.
- `verktyg/provspelare.mjs` tar hela adressen till websocketen i stället
  för porten, så att robotarna kan spela som människor i tornen samtidigt.
- Skriptet läser `/ormtornet/halsa?detaljer` med minne (RSS) och processortid
  per torn, och skriver en tabell: högsta och medel per torn, och för alla
  tillsammans.
- `-simulera` ger inget av det, eftersom det spelar utan server. Det
  används för balansen.

**Automatiska tester** (`go test ./...`, inga ändringar i CI):

- `vaktare_test.go`: skapa, nycklar, Origin, CORS, gränserna med falsk
  klocka, ett torn som avslutas, 404 för okänd kod, och versionsbytet med
  `vaktare.json`. Riktiga torn startas genom att testprogrammet kör sig
  självt i tornläget (`TestMain` med en miljövariabel).
- Webbläsarprovet `verktyg/webbprov.mjs` kan gå genom tornväktaren
  (README, Webbläsarprovet).

## Beslut

Tagna 2026-12-12. Beslut 1, 3 och 10 och värdnyckeln i 6 gällde
spelledaren och tornet i fliken, som togs bort 2026-12-12 och 2026-12-13;
resten gäller som det står.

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
