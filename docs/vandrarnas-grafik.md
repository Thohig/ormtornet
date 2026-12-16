# Vandrarnas grafik

Förslag 2026-12-14. Användaren valde väg C (egna figurer, mörkare) samma
dag och bad sedan om alla stegen utom säcken. Byggt: städningen (steg
6), de sex klasserna och de fem varelserna i väg C med kantljuset och
nya dödsrörelser, ljuspölen (1), rörelserna (3), tillstånden (4) och
varelsernas och ormens rörelser (7). Säcken (5) byggs inte nu, och steg
2 ersattes av väg C. Skisserna
visar figurerna från före väg C ur en kopia
(`klient/skiss/modeller-forr.ts`). Det som är valt och byggt visas på
[skisser/valt.html](skisser/valt.html), med klasserna och varelserna
ritade med spelets egen kod. Klasserna i väg C ersattes 2026-12-16 av
figurerna ur Blender ([figurer-ur-blender.md](figurer-ur-blender.md));
valt.html visar dem ur en kopia (`klient/skiss/modeller-tenn.ts`).

Förslaget handlar om hur vandrarna på kartan kan bli lättare att se, känna
igen och läsa: vem som är vem, vilken klass hen har, vad hen gör och hur
det går för henom. Det kommer från provspelen 2026-12-14
(docs/provspel/provspel-2026-12-14-2.md) och en närbild av en vandrare från
webbläsarprovet.

## Sammanfattning

| Steg | Förslaget | Rör servern | Skiss |
|---|---|---|---|
| 1. Synas mot golvet | svalt kantljus bara på figurerna, tjockare kontur, mättare mantelfärger, ljuspöl kring den egna vandraren som rodnar med avslöjandet | nej | avsnitt 1 |
| 2. Klassen i siluetten | kännetecknen 1,1–1,4 gånger större, huvudet något större, samma motiv som klasskorten | nej | avsnitt 2 |
| 3. Rörelserna | armen svingar vapnet i anfallet, egna rörelser för garden och att sitta fast, handen i sök och dryck, rött sken vid träff | nej | avsnitt 3 |
| 4. Tillstånden | gift, mörker, ormens blick, klingande guld och lågt liv syns på figuren | ja, de andras tillstånd i rummet | avsnitt 4 |
| 5. Säcken | säcken växer i tre steg med guldet; en regelfråga | ja, steget | avsnitt 5 |
| 6. Städningen | de fem borttagna klasserna och parera och undan bort ur koden | nej | avsnitt 6 |
| 7. Varelserna och ormen | varje varelse dyker upp, vilar, anfaller, träffas och tröttnar på sitt eget sätt; ormens öga, tunga och uppvaknande | ja, att varelsen är ny i rummet | avsnitt 7 och 8 |
| 8. Egna figurer | klasserna och varelserna omritade med spelets teknik, med större kännetecken, och en mörkare variant: längre, smalare, blekare, trasigare, och varelserna med tänder, taggar och klor | nej | avsnitt 10–12 |

De fria modellerna (docs/fria-modeller.md, avsnitt 9) är för gulliga;
steg 8 är mellantinget. Steg 2 och 8 är två sätt att göra samma sak.
Blender och GIMP behövs inte för något av stegen. Ordningen och frågorna
står sist.

## Skisserna

Skisserna står i
[skisser/vandrarnas-grafik.html](skisser/vandrarnas-grafik.html): spelets
egna figurer i kartans vinkel och fackelljus, i dag och med förslaget
sida vid sida, för alla stegen och för varelserna och ormen, och egna
nya figurer för de sex klasserna och de fem varelserna (avsnitt 10 och 11)
och en mörkare variant av dem (avsnitt 12). Förslaget är ändrat ovanpå figurerna
i skissens skript (`klient/skiss/vandrarnas-grafik.ts`, byggt med
`npx vite build -c vite.skiss.config.ts` i `klient/`), så att spelet
inte ändras. Öppna sidan med en enkel webbserver från repots rot, som
de andra skisserna.

Det skisserna visade:

- **Steg 1:** kantljuset och den tjockare konturen skiljer figurerna från
  golvet, också på nivå 4. Ljuspölen måste vara stark (nästan full
  opacitet) för att synas mot det varma golvet.
- **Steg 2:** kännetecknen kan inte alla bli 1,4 gånger större. Huvan,
  turbanen, hjälmen och Pilgrimens brätte sitter på det större huvudet
  och blir för stora; de växer 1,1–1,2 gånger. Konturen växer med
  delarna och blir en mörk kant kring hattarna.
- **Steg 5:** säcken syns bara bakifrån och på dem som inte har en kappa
  eller något annat på ryggen. Med kappan (Legoknekten, Tjuven,
  Örtkvinnan, Ormtjusaren) måste den sitta på sidan eller vid bältet.

## Så ser vandrarna ut i dag

Allt ritas i kod i `klient/src/` och byggs till `web/iso/iso.js`.

| Del | Var | Hur |
|---|---|---|
| Kroppen | `vandrare` och `FORM` i `modeller.ts` | Cylindrar och klot: ben, bål, huvud, mantel, kappa och armar. Varje klass har en egen form (bredd, lut, kappa) |
| Klassens kännetecken | `switch (klass)` i `vandrare` | Legoknektens hjälm, sköld och svärd, Tjuvens luva och säck, Örtkvinnans stav och korg, Kartritarens kartrullar, Ormtjusarens turban och orm, Pilgrimens hatt och stav |
| Föremålen | `fastPa` | Små former vid bältet, på bröstet, på ryggen eller huvudet |
| Färgen | `PLAYER_COLORS` i `web/map.js` | Mantel, kappa och armar i vandrarens färg; åtta färger efter platsen |
| Ytan | `lam`, `malad`, `konturera` | Platt skuggning som en målad tennfigur, och ett mörkt skal som kontur |
| Sockeln | `miniatyr` | En rund tennsockel med en kant i färgen |
| Den egna vandraren | `egenRing` i `karta.ts` | En kritring i ens färg på golvet |
| Rörelserna | `steg` i `modeller.ts`, `rorelse` i `karta.ts` | Gång och en svag andning. Hela figuren gör utfallet (anfall), rycket bakåt (träffad), knäet (sök och ta) och huvudet bakåt (drick). Döda faller |
| Ljuset | `karta.ts` | Två facklor per rum (orange), ett punktljus där man står och ett svagt månljus |

Det som inte fungerar så bra:

- **Figuren är liten:** ungefär 40 punkter hög på zoomen Mellan. Klassens
  kännetecken är några punkter stora och syns inte.
- **Färgen drunknar:** fackelljuset är orange, golvet och murarna bruna.
  Guld (`#ffcc66`) och orange (`#ff9a3c`) syns knappt mot dem; i
  närbilden syns den orange vandraren mest på ringen. Konturen är för
  tunn (0,016) för att skilja figuren från golvet.
- **Rörelserna är hela kroppen:** armarna och vapnet står stilla i ett
  anfall, och det finns ingen rörelse för garden (vänta i strid) eller
  för att sitta fast.
- **Tillstånden syns inte på figuren:** gift, mörker, ormens blick och
  det klingande guldet står bara på tillståndskorten.
- **Gammal kod:** `FORM` och `switch` har kvar de fem klasser som togs
  bort 2026-12-13 (sparfinnare, lyktbarare, gravplundrare, lyssnare och
  prast), och `rorelse` har kvar parera och undan, som togs bort ur
  striden 2026-11-24.

## Förslagen

Var och en är ett steg för sig, med en commit och ett stopp efteråt så att
användaren kan titta. Alla steg sker i `klient/src/`, och skriptet byggs
om och checkas in (`web/iso/iso.js`). Inget ändras på servern eller i
reglerna utom i steg 5.

### 1. Synas mot golvet

Målet: varje vandrare syns direkt, i alla åtta färgerna, på alla nivåer
av avslöjandet.

- **Ett svalt kantljus:** ett svagt blåvitt ljus snett bakifrån som bara
  lyser på figurerna (ett eget lager, `layers`, så att golvet och murarna
  inte påverkas). Det ger en ljus kant mot det varma golvet, som i en
  målad miniatyr.
- **En tjockare kontur** för vandrarna än för varelserna och inredningen,
  ungefär 0,03 i stället för 0,016. Konturen slås redan av på svaga
  datorer (`sankKvalitet`), och den gör det även då.
- **Mättade färger på figuren:** manteln och kappan får en något mörkare
  och mättare ton av färgen (`morkare` finns), så att guld och orange
  skiljer sig från fackelljuset. Färgen på prickarna, lyktorna och
  ringarna ändras inte.
- **Ljuspölen kring den egna vandraren:** en mjuk, varm ljusfläck på
  golvet under ens figur, utöver ringen. Den blir rödare med avslöjandet
  (samma `niva` som murarna), som om ens egen lykta också förändras.

Mätt: en närbild från webbläsarprovet före och efter, för alla åtta
färgerna, på nivå 1 och 4.

### 2. Klassen i siluetten

Målet: man ser vilken klass en vandrare har på zoomen Mellan, utan att
hålla musen över den.

- **Större kännetecken**, ungefär 1,4 gånger: Legoknektens hjälm och
  sköld, Tjuvens luva och säck, Örtkvinnans korg och blomma, Kartritarens
  rullar, Ormtjusarens turban och orm, Pilgrimens hatt och stav.
- **Huvudet något större** (0,2 till 0,24), som på en spelpjäs, och
  kroppen oförändrad, så att `steg` och `rorelse` fungerar som förut.
- **Samma bild som klasskorten:** kännetecknen följer motiven i
  `web/kort.js` (klasskortens bilder), så att kortet i lobbyn och figuren
  på kartan känns igen som samma sak. Där kortet och figuren skiljer sig
  ändras figuren, inte kortet.
- **Städning:** de fem borttagna klasserna tas bort ur `FORM` och
  `switch`. En klass utan form får fortfarande den vanliga figuren.

Mätt: ett ark med de sex klasserna sida vid sida på Mellan och Nära,
före och efter.

### 3. Rörelser för dragen

Målet: man ser på kartan vad de andra i rummet gör, inte bara i texten.

Rörelserna av hela kroppen finns kvar och får armarna med sig:

- **Anfall:** armen med vapnet svingar i ett hugg (Legoknekten,
  Tjuven) eller en stöt med staven (Örtkvinnan, Pilgrimen); Kartritaren
  slår med rullen och Ormtjusaren låter ormen hugga.
- **Garden** (vänta i strid): vapnet eller skölden höjs framför kroppen
  så länge rundan varar.
- **Sök:** handen sträcks mot golvet medan figuren går ner på knä.
- **Dryck:** handen upp till munnen medan huvudet går bakåt.
- **Träffad:** som i dag, och figuren lyser kort rött.
- **Fast:** figuren sliter i benen, med små ryck, så länge hen sitter
  fast.
- **Städning:** parera och undan tas bort ur `rorelse` och `RORELSE_MS`.

`Figur` får en funktion för armarna (som `steg` men med rörelsens namn och
f), så att varje klass kan svinga sitt eget föremål. Dragen och träffarna
finns redan i tillståndet (`gjorde`, `traffad`); garden och fast behöver
läsas ur samma tillstånd.

### 4. Tillstånden på figuren

Målet: det som står på tillståndskorten syns också på figuren, för en
själv och för den man möter i rummet.

| Tillstånd | På figuren |
|---|---|
| Gift | En grön ton i ansiktet och små bubblor som stiger |
| Mörker | Ingen ljuspöl (steg 1), och figuren mörkare |
| Ormens blick | Ett svagt gult sken ovanför huvudet, som ett öga |
| Det klingande guldet | Små gnistor vid bältet |
| Lågt liv | Figuren lutar och går långsammare |

Synligheten gäller som förut: en annan vandrare syns bara när man står i
samma rum. Steg 4 visar alltså inget man inte redan kan se, men det man
ser säger mer. Det kräver att tillståndet skickar de andras tillstånd i
rummet (gift, blick, guld); i dag skickas bara ens egna. Det är det enda
steget utom 5 som rör servern.

### 5. Säcken och guldet (en regelfråga)

Säcken på ryggen växer i tre steg med guldet man bär: ingen, liten och
stor. Det passar med vinken ("Det är mer än du bär") och gör den som bär
mycket till ett mål, men det säger mer än vinken gör i dag: man ser det
på håll i rummet, utan att mötas. Därför är det en fråga om reglerna lika
mycket som om grafiken. Gränserna ska i så fall ligga i `data/` (till
exempel 30 och 80 guld), och tornet skickar bara steget, aldrig guldet.

### 6. Städningen

Det som togs bort ur spelet tas bort ur figurernas kod: de fem klasserna i
`FORM` och `switch` (steg 2) och parera och undan i `rorelse` (steg 3).
Görs det inte i de stegen kan det göras för sig, först av allt, eftersom
det inte ändrar något som syns.

### 7. Varelserna och ormen

Varelserna och ormen byggs i samma fil som vandrarna
(`varelse` och `orm` i `klient/src/modeller.ts`) och står på socklar med
en mörkröd kant. Steg 1 (kantljuset och konturen) gäller dem också.

**I dag:**

| Varelse | Vilar | Anfaller och blir träffad | Dör |
|---|---|---|---|
| Det bleka mångbenta (`krypare`) | benen rör sig | hela figurens utfall och ryck | sjunker ihop, viker in benen |
| Det långa väsande (`yngel`) | vaggar, huvudet gungar | samma | sjunker ner, huvudet faller fram |
| Gestalten i fjällrustning (`fjallvakt`) | skölden andas | samma | faller baklänges, skölden glider av |
| Den grönaktiga skepnaden (`gallgast`) | svävar, armarna rör sig | samma | stiger och bleknar bort |
| Väsenet av vita ben (`benvaktare`) | svajar, armarna rör sig | samma | rasar ihop till en hög ben |

Döden är varelsernas egen och bra. Men en varelse står där direkt när
man kommer in, fast texterna säger att den kryper fram, reser sig ur
dammet eller kliver fram; anfallet och träffen är samma utfall och ryck
för alla; och tröttheten efter fyra rundor syns bara på
motståndarkortet. Tornet skickar redan vad varelsen gjorde under rundan
(`gjorde` och `traffad` i `monsterView`), så rörelserna nedan behöver
inget nytt från servern utom att den dyker upp och att den är trött.

**Förslaget**, efter hur texterna beskriver varje varelse:

| Varelse | Dyker upp | Vilar | Anfaller | Blir träffad | Trött |
|---|---|---|---|---|---|
| Det bleka mångbenta | kryper upp ur golvet (döden baklänges) | huvudet vänds som om det lyssnar, den har inga ögon | reser sig och hugger med frambenen | drar ihop sig, benen in | sänker framkroppen, benen långsammare |
| Det långa väsande | reser sig ur en virvel av damm | tungan smakar luften | drar huvudet bakåt och slår | vrider sig | huvudet sjunker |
| Gestalten i fjällrustning | kliver fram med två tunga steg | fjällen på bröstet reser sig och lägger sig | stöter med spjutet över skölden | tar emot slaget med skölden och glider bakåt | skölden sjunker, den lutar sig fram |
| Den grönaktiga skepnaden | tonar fram ur luften | trasorna fladdrar | glider genom en med armarna framsträckta, tunnare | flimrar och skakar | sjunker och blir blekare |
| Väsenet av vita ben | reser sig ur högen av ben (döden baklänges) | käken klapprar, kotorna rör sig var för sig | höjer båda armarna och slår ner | kotorna far isär och dras tillbaka | lutar sig fram |

**Ormen** andas, rör huvudet oroligt när den sover lätt och reser sig när
den vaknar. Förslaget lägger till:

- ett öga som glipar ibland när den sover lätt,
- att tungan smakar luften och huvudet vänds mot den som tar en näve,
- att ringarna drar ihop sig och huvudet sveper över kammaren när den
  vaknar.

Skisserna (avsnitt 7 och 8) visar varelserna i en slinga med fasen
utskriven under, och ormen i fyra faser. `#t=2900` i adressen fryser
tiden, så att en fas kan granskas.

Det skisserna visade:

- Att dyka upp och dö kan vara samma rörelse åt två håll för kryparen,
  ynglet och benväsenet. Det är billigt och ser rätt ut.
- Ögat och tungan på ormen är för små för att synas i kartans skala. De
  måste bli större, eller lysa, för att märkas.
- Skillnaden mellan i dag och förslaget syns mest i anfallet och när
  varelsen dyker upp. Vilan och tröttheten är små skillnader.

**Det tornet behöver skicka:** att varelsen är ny i rummet den här
rundan (för att dyka upp), och att striden är lång (`weary`, som redan
skickas till motståndarkortet som `trott`). Båda är synliga för den som
står i rummet och avslöjar inget nytt.

**Blender:** varelserna är, mer än vandrarna, det som skulle vinna på
modeller: fjällen, benen och trasorna är svåra med cylindrar. Men de har
också sina egna dödsrörelser som bygger på delarna, och en modell från
Blender behöver ett skelett och animationer för att göra samma sak. Se
docs/blender.md.

### 8. Egna figurer (skiss)

I stället för fria modeller (docs/fria-modeller.md) kan klasserna ritas
om med spelets egen teknik: enkla former, den målade ytan, konturen och
sockeln. De byggs då direkt i `modeller.ts`, utan modellfiler, laddare
eller licens, och behåller dagens rörelser. Avsnitt 10 på skissidan
visar ett förslag för alla sex bredvid dagens, i Mellan och Nära:

| Klass | Kännetecken | Vandrarens färg |
|---|---|---|
| Legoknekten | järnhatt med brett brätte, kort svärd | vapenrocken (med ett ljust kors) och den runda skölden |
| Tjuven | spetsig huva, framåtlutad, en dolk i varje hand, pung | capen och huvan |
| Örtkvinnan | ljus sjal, korg med örter, krokig stav med en knippa | kjolen och huvudduken |
| Kartritaren | platt mössa med lång fjäder, kartor under armen, kartrulle på ryggen, fjäderpenna | rocken |
| Ormtjusaren | stor turban med en sten, flöjten mot munnen, korgen med ormen vid fötterna | västen och turbanen |
| Pilgrimen | bred hatt med en pilgrimsmussla, hög stav med kalebass, väska | kåpan |

Det skissen lärde:

- **Ljuset kräver lutande former.** Facklan lyser uppifrån och månen
  bakifrån, så en lodrät yta som vetter mot kameran blir nästan svart. De
  första försöken med raka kåpor i mörka färger syntes inte alls. Kläderna
  måste vara koner som vidgar sig nedåt, och neutrala färger ljusa, som i
  dag.
- **Färgen måste vara det största.** Det som bär vandrarens färg ska vara
  kroppens största del (kjolen, kåpan, rocken), inte en detalj.
  Kännetecknen kan ha egna färger, men de ska vara mindre.
- **Kännetecknen läses i Mellan:** hattarna, turbanen, huvan, skölden och
  staven syns tydligare än i dag. Korgen med ormen och kartrullen är för
  små, men de syns i Nära.

**Varelserna** är omritade på samma sätt i avsnitt 11:

| Varelse | Förslaget |
|---|---|
| Det bleka mångbenta | en ledad kropp i tre delar med ränder, åtta långa ben med knäna högt, käkar i stället för ögon |
| Det långa väsande | en ring av kroppen i en hög av damm, halsen i ett S med en ljus buk, en bred nacke, lysande ögon och tungan |
| Gestalten i fjällrustning | rustningen i varv av fjäll som vidgar sig nedåt, en hjälm lång som en nos med kam, en hög sköld med fjällmönster, ett spjut med bladformad udd |
| Den grönaktiga skepnaden | en genomskinlig kåpa med taggig fåll, en huva utan ansikte med två lysande ögon, framsträckta ärmar, och kvar av äventyraren ett bälte med spänne och ett avbrutet svärd |
| Väsenet av vita ben | en stor bröstkorg av revben, en böjd ryggrad, en lång skalle med käke, långa armar med klor och röda ögon |

De läses bättre än i dag i Mellan, särskilt kryparen, ynglet och
gestalten. Varelserna har sina egna dödsrörelser i dag (`dor`); de nya
figurerna behöver nya, byggda på samma sätt (benen som viks in, dammet
som sjunker, fjällen och skölden som faller, kåpan som bleknar, benen som
rasar).

**Mörkare mellanting.** De fria modellerna (KayKit) är för gulliga för
spelet. Avsnitt 12 visar ett mellanting mellan dagens figurer och KayKit,
men mörkare och mer skräckinjagande. KayKits tydliga kännetecken finns
redan i figurerna ovan, och resten ändras:

- **Vandrarna:** längre och smalare (en tiondel), mindre huvuden, en lätt
  framåtlutning, mattare och mörkare färger, blek och gråaktig hud, och
  trasiga fållar på kläderna i vandrarens färg. Färgen behålls men blir
  smutsigare.
- **Varelserna:** en femtedel större och mer framåtlutade, mycket mörkare,
  med argare ögon som drar åt rött. De får också tänder, taggar och klor:
  - kryparen ett gap med tänder och borst längs ryggen,
  - ynglet ett öppet gap med huggtänder,
  - gestalten taggar på axlarna och längs kammen,
  - skepnaden klor ur ärmarna,
  - benväsenet taggar ur ryggraden och ett gap med tänder.
- **Kantljuset** från steg 1 håller dem synliga mot golvet trots att de är
  mörka.

I Mellan blir vandrarna mörkare men går fortfarande att skilja på
färgen. Varelserna ser hotfullare ut och skiljer sig tydligare från
vandrarna än i dag. I Nära, nära facklan, blir benen och den bleka
kryparen fortfarande ljusa; de behöver smutsigare färger om de ska vara
mörka även där.

Steg 2 (klassen i siluetten) och steg 8 är samma sak på två sätt: steg 2
förstorar dagens delar, steg 8 ritar om figurerna. Steg 8 ger mer och tar
längre tid, men kräver inget nytt utom koden i `modeller.ts`.

## Blender och GIMP

Fria modeller som kunde ersätta figurerna, och vad Blender och GIMP kan
göra med dem, står i [fria-modeller.md](fria-modeller.md).

Det finns verktyg för båda i den här miljön. Bedömningen:

### Blender

Blender-förslaget (docs/blender.md) vilar och väntar på ägaren. Det
bedömde vandrarna som "medel": figurerna är små, och kroppen måste ha
samma delar som i dag för att `steg` och `rorelse` ska fungera. Det
gäller fortfarande.

- **Inte för steg 1, 3, 4 och 6.** Ljuset, konturen, rörelserna och
  tillstånden är kod och shaders i Three.js. En modell från Blender
  ändrar inget av det.
- **Möjligt för steg 2, men inte först.** Kännetecknen (hjälmen,
  turbanen, hatten, korgen) är just det som är svårt med cylindrar. Ett
  mellanläge vore att bara kännetecknen modelleras i Blender och laddas
  som små glTF-filer i `web/iso/`, fästa på den kropp koden bygger, så att
  rörelserna fungerar som förut. Det kräver en laddare (`GLTFLoader`,
  cirka 40 kB till `iso.js`), att modellerna får materialet från `lam`,
  och att kartan väntar på filerna eller visar den enkla formen tills de
  har kommit. Det hör ihop med svaret på docs/blender.md.
- **Som ritbord.** Blender kan rendera siluetterna av de sex klasserna i
  samma vinkel och storlek som kartan, för att prova proportionerna
  innan de skrivs i kod. Det går lika bra med en sida i webbläsaren som
  ritar figurerna (som `verktyg/kortbilder.html` gör för korten), och den
  visar dem med kartans eget ljus och material. Det är bättre.

Förslaget: steg 2 byggs i kod. Blender tas upp först om siluetterna efter
steg 2 fortfarande inte går att läsa, och då som modellerade kännetecken
på kodens kropp, tillsammans med beslutet om docs/blender.md.

### GIMP

GIMP gör inga figurer; kartan är 3D i Three.js. Men det kan hjälpa till
att mäta och visa:

- **Före och efter:** bilderna från webbläsarprovet beskärs och ställs
  sida vid sida, ett ark för färgerna (steg 1) och ett för klasserna (steg
  2), som kan läggas i förslaget eller provspelet.
- **Kontrasten:** färgen på en vandrares mantel och på golvet bredvid
  läses ur bilden (`get_pixel_color`), så att steg 1 kan mätas och inte
  bara bedömas med ögat, för alla åtta färgerna.

Förslaget: GIMP används för arken och mätningen i steg 1 och 2, inte för
något som checkas in i spelet.

## Ordningen

1. Städningen (6), utan att något syns.
2. Synas mot golvet (1).
3. Klassen i siluetten (2).
4. Rörelserna (3).
5. Tillstånden (4).
6. Säcken (5), bara om användaren vill.
7. Varelserna och ormen (7), efter steg 1. De kan också göras före steg
   3, eftersom de inte behöver något nytt från servern utom att varelsen
   är ny i rummet.

Steg 1 och 2 ger mest för minst kod. Efter varje steg körs
webbläsarprovet, och en närbild visas.

## Att bestämma

Med mitt förslag under varje fråga.

1. Ska alla stegen byggas, eller bara 1 och 2 först?
   *Förslag:* Alla utom säcken, ett i taget i ordningen ovan, med ett stopp efter varje. Steg 6 och 1 först; sedan väg C i stället för steg 2.
2. Steg 4: får tornet skicka de andras gift, blick och klingande guld till den som står i samma rum?
   *Förslag:* Ja. Det syns bara för den som står i samma rum, och synligheten ändras inte. Men inte lågt liv: det säger för mycket om den man kanske ska slåss mot. Bara gift, blick och guld.
3. Steg 5: ska säcken visa guldet, och i så fall med vilka gränser?
   *Förslag:* Nej, inte nu. Vinken säger redan om den andra bär mer eller mindre, och en säck som syns på håll gör jakten för lätt. Prova först med människor.
4. Ska den egna ljuspölen bli rödare med avslöjandet, eller vara lika hela vandringen?
   *Förslag:* Rödare, men svagt och först på nivå 3 och 4. Det följer murarna och säger inget rakt ut.
5. Blender: vänta tills steg 2 är provat, eller pröva modellerade kännetecken direkt?
   *Förslag:* Vänta. Väg C gör kännetecknen i kod, och Blender behövs inte. Blender-förslaget (docs/blender.md) får vila som förut.
6. Steg 7: ska alla fem varelserna få sina rörelser, och ormen sina tre tillägg, eller bara anfallet och att dyka upp först?
   *Förslag:* Anfallet och att dyka upp först, för alla fem; det är där skillnaden syns. Sedan dödsrörelserna för de nya figurerna. Vilan, tröttheten och ormens tillägg sist; ögat och tungan måste lysa för att synas.
7. Steg 8: ska klasserna och varelserna ritas om (i stället för steg 2), och i så fall i den mörkare varianten?
   *Förslag:* Ja, i den mörkare varianten (väg C), i stället för steg 2. Benväsenet och kryparen får smutsigare färger så att de är mörka även nära facklan. Klasserna först, varelserna sedan.
