# Panelen som kort

Förslag 2026-12-14. Allt som byggdes togs bort samma dag: först
kombinationerna och alternativet med vandrarkortet, sedan bordet, och
vandringspanelen ([vandringspanelen.md](vandringspanelen.md)) kom
tillbaka (se Så blev det sist). Telefonen lades ner samma dag ([utan-telefonen.md](utan-telefonen.md)),
så det som står om den här gäller inte längre.

Skisserna står i [skisser/panelen-som-kort.html](skisser/panelen-som-kort.html),
byggda med spelets egna kort och bilder. Öppna dem från repots rot med en
enkel webbserver (konfigurationen `kortbilder` i `.claude/launch.json`):

    python3 -m http.server 8095

och gå till <http://localhost:8095/docs/skisser/panelen-som-kort.html>.
Alternativet, där också minikartan och tecknen blir kort, står i
[skisser/allt-som-kort.html](skisser/allt-som-kort.html).

Användaren vill ersätta hela vandringspanelen och allt den gör med
spelkort, och undersöka om spelkort kan kombineras på något sätt.

## Så är det nu

Vandringspanelen (`#panel`, docs/vandringspanelen.md) har sex delar.
Några av dem är redan kort någon annanstans:

| Del i panelen | Var i koden | Finns redan som kort? |
| --- | --- | --- |
| **Draget**: "Välj ditt drag", "Drag: norrut", "Tornet styr dina steg", "Ute med 40 guld", död | `renderNow`, `#me` | Nej |
| **Svaret** på ett drag som inte blev av (en vägg, ingen dryck) | `nowAnswer` | Nej |
| **Striden**: tangenterna, de andra i rummet, fredad | `renderNow`, `#me` | Delvis: motståndaren är redan ett kort ovanför panelen (`renderFoeCard`) |
| **Rumskortet**: beskrivningen, det man ser, ändringen, det man hör, mörkret, källarvalven | `Rumskort`, `roomMsg` i `here.go` | Nej, med flit: "rummet gäller så länge man står där, korten bara en runda" (docs/utan-loggen.md) |
| **Läget**: sömnmätaren, fast, källarvalven, kammaren, kistan, Dra tillbaka, Visa vandringen | `renderNow`, `#lage` | Delvis: fast och källarvalven är redan tillståndskort under tecknen |
| **Tidigare rundor**: Din vandring runda för runda | `toggleLog`, `journeyOf` i `chronicle.go` | Ja: varje runda är redan rundans kort, men i en lista |

Två saker hindrade förut panelen från att bli kort, och båda är lösta nu:

1. **Ett kort gällde en runda.** Sedan nya-kortsorter.md finns kort som
   **varar**: motståndarkortet, tillståndskorten och föremålskorten. De
   står kvar så länge saken finns och byter innehåll utan att vändas
   igen (`renderFoeCard` byter livet och utsikterna). Rummet kan bli ett
   sådant kort.
2. **Text får inte plats på ett kort.** Rummets beskrivning är ibland
   lång. Ett **textkort** utan bild, där texten fyller framsidan och ett
   klick visar hela i kortvisningen, löser det.

## Förslaget: ett bord med kort

Panelen försvinner. På dess plats ligger ett **bord**: en rad med kort
som varar, nere till vänster på kartan på datorn och under kartan på
telefonen. Rundans spelkort kommer som i dag till höger, och när de
glider undan läggs de i en **hög** på bordet.

Från vänster till höger:

```
 [ Draget ] [ Rummet ] [ Striden / Kammaren / Kistan / Dra ] … [ Högen ]
```

Det som inte gäller just nu ligger inte på bordet, som tillståndskorten.

### 1. Draget: kortet man lägger

Ett litet kort med baksidan upp när man inte har valt något, och "Välj
ditt drag" under. När man väljer vänds det upp med draget:

- **bild**: en pil åt hållet, facklan för att söka, svärdet för anfall,
  skölden för garden, flaskan för en dryck,
- **rubrik**: draget ("Norrut", "Sök", "Anfall"),
- **märket** "tornet styr" och ai-bilden när AI:n har tagit över.

**Svaret** på ett drag som inte blev av vänder kortet tillbaka till
baksidan med svaret som text, svagt, som spelkorten för något som inte
hände (`svag`). När rundan avgörs glider draget in under rundans
spelkort, så att man ser vad man gjorde och vad det ledde till.

Den som har gått ut har ett utkort här (bilden `ut`, guldet man bar), och
den som har dött dödskortet (`dod`) med knappen Visa vandringen.

### 2. Rummet: ett textkort som varar

Rumskortet blir ett kort på bordet, utan bild, som i dag är text:

- **rubriken** är rummets korta beskrivning (`kort`, aldrig namnet), som
  "En smal gång under låga valv",
- **texten** är beskrivningen när rummet är nytt och det man ser,
- **baksidan** är "Du känner igen rummet" med den korta beskrivningen:
  ett känt, tomt rum ligger med baksidan upp,
- i **mörkret** är kortet svart med "Du ser inget", och i
  **källarvalven** bara Källarvalven, som i dag.

Ett klick visar hela kortet i kortvisningen. När man går in i ett nytt
rum vänds ett nytt rumskort upp ovanpå det gamla, som glider ned i högen.

**Det man hör** står redan på kortet Ljud genom väggarna och behöver inte
stå på rummet.

### 3. Läget: kort som varar så länge saken finns

Ett kort per sak, och bara när den finns:

- **Kammaren**: skattkammaren har namn och får heta så. Bilden är ormen
  som sover eller rör sig (`sover`, `ror_sig`), och **sömnmätaren** står
  som prickar, som livet på motståndarkortet. "S tar skatt" står under.
- **Kistan med två lås**: bilden `kista` och låsen som två prickar.
- **Dra tillbaka**: händelsekortet `tillbaka` med namnet på den som kan
  dras in, och T eller ett klick på kortet drar. Kortet är knappen.
- **Striden**: motståndarkortet flyttar från ovanför panelen till bordet.
  Tangenterna står under det på datorn. Står andra vandrare i rummet utan
  strid ligger deras klasskort små bredvid rummet, med namnet.
- **Fast** och **källarvalven** står redan som tillståndskort under
  tecknen. Raderna i läget försvinner utan ersättning.

### 4. Högen: tidigare rundor

Rundans spelkort glider efter en stund ned i högen i stället för att
försvinna. Högen ligger längst till höger på bordet med baksidan upp
och rundans nummer på.

Ett klick, eller L, **solfjädrar** högen: rundorna läggs ut runda för
runda, den senaste överst, med rundans kort som små spelkort, som Din
vandring i dag. Det är samma innehåll som `journeyOf` ger, så tornet
behöver inte ändras. Inträdeskortet ligger underst.

### 5. På telefonen

Bordet är en rad små kort under kartan, lika höga som tecknen, som rullar
i sidled om de inte ryms (som tecknen redan gör). Rummet är ett bredare
kort med första meningen synlig, och ett tryck visar hela. Högen täcker
skärmen när den fälls ut, som rundorna gör i dag.

## Kan spelkort kombineras?

Ja, och spelet gör det redan på fyra sätt utan att kalla det så:

| Sätt | Var det finns i dag |
| --- | --- |
| Två föremål **fogas ihop** till ett tredje, och korten glider ihop i väskan | `av` i `data/foremal.json`, docs/kombinationer.md |
| Text som hör till nästa kort **läggs på** det: slaget som fäller varelsen står först på segerkortet | `prefaceCard` i `spelkort.go` |
| Tysta rundor **slås ihop** till en: "Runda 10–12" | `addJourney` i `summary.go` |
| **Leken**: ormkorten dras ur en lek och läggs med framsidan upp bredvid guldet | `byggLeken` i `klient/src/karta.ts`, docs/ormkorten.md |

Med bordet blir kombinationerna det som binder ihop korten. Här är fem
sätt, med det jag tror mest på först. De första tre ändrar bara hur
korten visas; de två sista ändrar spelet.

### A. Lägga på: ett rundkort som ändrar ett kort som varar

När något i rundan ändrar ett kort på bordet glider rundans kort upp
**på** det kortet innan det läggs i högen, och kortet under ändras:

- en fälla som slår till läggs på rummet, och rummet får spåret,
- ett slag läggs på motståndarkortet, och en prick slocknar,
- en näve läggs på kammaren, och sömnmätaren sjunker,
- "Gestalten i fjällrustning är borta" läggs på rummet i stället för att
  stå som ändringen en stund under.

Det ersätter ändringen på rumskortet och gör tydligt vad en händelse
gjorde med läget. Tornet skickar redan vad som ändrades (`kvar` och `har`
i `roomMsg`); kortet behöver bara veta vilket bordskort det hör till,
ett nytt fält som `pa: "rum"` på `gameCard`.

### B. Stapla: kort av samma slag blir en hög med ett tal

Kort av samma slag i samma runda, eller i rundor efter varandra, läggs i
en liten hög med antalet i hörnet i stället för att stå var för sig:

- tre ljud från olika håll blir ett kort Ljud genom väggarna med tre
  pilar (`mot` blir en lista),
- tysta rundor blir en hög "Runda 10–12" i högen, som i Din vandring i
  dag,
- tre sök som inte gav något blir ett svagt kort med ×3.

Det håller nere antalet minikort på spelkortet, som kan bli många i en
runda med strid och ljud.

### C. Para: draget och utfallet som ett par

Draget man lade (1) läggs bredvid rundans spelkort när rundan avgörs, så
att högen består av par: vad man gjorde och vad som hände. I Din vandring
står paret som ett litet drag-kort intill rundans första kort. Det
ersätter raden om draget i rundans rader (`actionLine` i `summary.go`).

### D. Fogning bortom föremålen (ändrar spelet)

Kombinationerna gäller i dag bara två föremål. Samma regel kunde gälla
ett föremål och ett tillstånd eller ett rum: ett kort i väskan som läggs
på rätt kort på bordet blir något nytt. Exempel som kunde stå i
`data/foremal.json` med ett nytt fält som `pa`:

- veken på mörkret: mörkret går över,
- repet på fast: man kommer loss en runda tidigare,
- benluren på kammaren: man hör hur djupt ormen sover utan att vara
  inne.

Det kräver att man kan **välja** att lägga ett kort, och i dag verkar
alla föremål av sig själva (docs/passiva-foremal.md). Det vore en ny
regel och därmed ny regelversion.

### E. Handen: dragen som kort man spelar (ändrar spelet)

Draget (1) kunde gå längre: de drag man kan göra ligger som en hand med
kort (Gå, Vänta, Sök, Anfall, Drick, Dra), och man spelar ett genom att
klicka på det eller trycka på tangenten som i dag. Ett kort som inte går
att spela, som Drick utan dryck, är utgråat. Det ersätter mycket av
frågetecknet, men det tar plats och gör telefonen trängre. Tangenterna
vid dörrarna står kvar för att gå.

## Alternativet: allt som kort

Ett större alternativ, skissat i
[skisser/allt-som-kort.html](skisser/allt-som-kort.html): också
minikartan och tecknen blir spelkort. På spelskärmen finns sedan bara
översta raden, kartan och kort. Bordet, rundans spelkort och
kombinationerna A–E är desamma som ovan.

### Vandrarkortet

Klasskortet bland tecknen blir vandrarens eget kort uppe till höger, i
tecknens ställe:

- klassen som rubrik och klassens bild,
- namnet med en rand i vandrarens färg,
- **livet** som prickar, som motståndarkortets,
- **guldet** under bilden,
- **Kraft** och **Försvar** som märken, guldiga när ett föremål höjer dem,
- **dryckerna** som små flaskor.

Ett klick visar kortet stort med förklaringarna som tecknen har i dag
(`tecken_*` i `data/spelarsidan.json`). En död vandrare har krysset över
bilden, som i placeringen.

### Föremålen instoppade under

Väskan försvinner. Föremålen ligger **instoppade under** vandrarkortet,
så att bara en remsa med bilden, namnet och vad det ger sticker fram, som
utrustning under ett rollkort i ett brädspel. En tom plats är en streckad
remsa. Förbannade föremål har en mörk remsa, och föremål med två sidor
har rundorna kvar. Ett klick på en remsa visar föremålskortet stort. Två
som fogas ihop glider ihop till en remsa.

### Tillstånden lagda över

Tillståndskorten **läggs snett över** vandrarkortets kant så länge de
varar, med rundorna kvar i hörnet. Giftet färgar livets prickar gröna.
Mörkret läggs också över kartkortet, som blir svart.

### Kartkortet

Minikartan blir ett kort uppe till vänster, med kartan ritad i bläck på
pergamentet: rummen, dörrarna, portarna, kammaren i guld och ens egen
prick, och norr i hörnet, så att kompassen behövs inte. Under kartan står
hur många rum man har sett. Ett klick visar det stort, som minikartan som
växer i dag. Kartritaren ser andras rum streckade och kryss där någon har
dött, och på nivå 3 och 4 rodnar bläcket som kritan gör i dag
(docs/minikartan.md). Kartan ritas som i dag av `web/minikarta.js`, bara i
bläckets färger och på kortet.

### På telefonen

Raden med tecknen under översta raden försvinner. Vandrarkortet och
kartkortet står först i raden med kort ovanför knapparna, före bordet.
Kartan vinner raden med tecknen, men raden med kort är högre än panelens
rader, så kartan blir bara lite högre (i skissen 16 punkter). Vinsten är
att allt står på ett ställe, inte utrymmet.

### Fler kombinationer

Alternativet ger tre sätt till, utöver A–E:

- **F. Stoppa under**: föremålen under vandrarkortet, som ovan. Det
  föremålet ger syns på kortet ovanför (märkena blir guldiga).
- **G. Lägga över**: tillstånden över vandrarkortet och mörkret över
  kartkortet, som ovan.
- **H. Lägga på kartan**: ett varsel glider in i kartkortet och lämnar
  ett märke på rummet det gäller, och ett ljud med väderstreck lämnar en
  pil vid kanten en runda. Det ändrar inte vad man vet, bara var det står.

### Vad det kostar

- Tecknen och väskan försvinner, och med dem förklaringen när man håller
  musen över ett tecken. Den måste stå på vandrarkortet i stället
  (förklaringen när man håller över ett märke eller en remsa).
- Vandrarkortet är högre än tecknen i dag, och med tre remsor under och
  ett tillstånd över tar det mer av kartans högra hörn. Spelkortet får
  flytta något åt vänster.
- På telefonen blir kartan nästan lika stor som i dag, och raden med kort
  måste rullas för att man ska se allt.

## Det som inte ändras

- Rundans spelkort, raden, minikorten och det stora kortet.
- Tecknen, tillståndskorten, väskan, minikartan och beskeden (utom i
  alternativet).
- Krönikan: Din vandring och guldboken i slutet.
- Tornet: allt bordet visar skickar tornet redan. Bara A (fältet `pa`)
  och B (`mot` som lista) behöver något nytt i meddelandena.
- Robotarna läser det tornet skickar och ändras inte. Webbläsarprovet
  letar efter bordet i stället för panelen.
- Att tornet är ormen sägs inte: kammarkortet visar ormen som sover, som
  sömnmätaren redan gör.

## Att bestämma

- **Förslaget eller alternativet**: bara panelen som kort, eller också
  minikartan och tecknen? Förslaget är att börja med panelen och ta
  ställning till alternativet efteråt, eftersom bordet behövs i båda.

- **Rummet som kort**: textkort utan bild som föreslås, eller ett motiv
  för rummets sort (det beslutades nej i utan-loggen.md)?
- **Högen**: ska rundans kort läggas i högen av sig själva, eller bara
  när man klickar bort dem?
- **Kombinationerna**: vilka av A–E? Förslaget är A, B och C nu, och D
  och E inte utan ett eget förslag, eftersom de ändrar reglerna.
- **Bordet på datorn**: nere till vänster på kartan som panelen, eller
  längs kartans nederkant? Längs nederkanten får fler kort plats men tar
  kartans höjd.

## Stegen

0. **Skisser** (gjorda 2026-12-14) i `docs/skisser/panelen-som-kort.html`
   med spelets egna kort, på datorn och telefonen, och kombinationerna
   A–E.
1. **Bordet med rummet och draget**: rumskortet och draget blir kort på
   bordet, svaret vänder draget. Panelen finns kvar för läget och
   rundorna.
2. **Läget som kort**: kammaren, kistan, Dra tillbaka och striden flyttar
   till bordet. Raderna för fast och källarvalven försvinner.
3. **Högen**: rundans kort läggs i högen, och L solfjädrar den. Panelen
   och `toggleLog` försvinner.
4. **Kombinationerna** som väljs (A, B, C), en i taget.
5. **Docs**: README, CLAUDE.md (vandringspanelen och rumskortet blir
   bordet), vandringspanelen.md och utan-loggen.md, och provet.

Väljs alternativet kommer tre steg till efter steg 3: vandrarkortet i
tecknens ställe, föremålen och tillstånden under och över det, och
kartkortet i minikartans ställe. Skisserna gjordes 2026-12-14.

## Så blev det

Användaren bad om allt 2026-12-14, och om att minikartan skulle stå kvar
som den är. Byggt i den här ordningen, en commit för varje:

1. **Bordet** (`web/bordet.js`, `#bordet` i `web/index.html`): draget,
   rumskortet, motståndaren, läget och högen som kort som ligger kvar, och
   handen på datorn (E). Panelen, `#me`, `#lage` och `renderNow` i
   `web/app.js` är borta. Rumskortet har rummets korta beskrivning som
   rubrik (`kort` i `roomMsg`, `here.go`), och ett känt, tomt rum ligger
   med baksidan upp. Ett kort vänds bara när det är nytt; ändras bara
   texten byts den utan att kortet vänds.
2. **Kombinationerna A, B och C**: rundans kort läggs på det kort på
   bordet de ändrar (`layOn`), kort av samma slag i en runda staplas med
   antalet i hörnet och en pil för varje håll (`stackCards`), och draget
   man gjorde ligger snett bredvid rundans kort och först i rundan i Din
   vandring (`parCard`, `drag` i `summaryMsg` och `journeyRound`).
3. **Vandrarkortet** (`renderHud` i `web/bordet.js`) med remsorna (F) och
   tillstånden (G). Tecknen och väskan är borta. På telefonen är kortet
   ett band i översta raden.

Samma dag bad användaren att bara förslaget att ersätta vandringspanelen
med kort skulle vara kvar. Därför togs handen (E), kombinationerna A, B
och C och vandrarkortet bort igen, och tecknen och väskan kom tillbaka.
Kvar var bordet: draget, rumskortet, motståndaren, läget och högen.

Senare samma dag bad användaren att vandringspanelen skulle komma
tillbaka. Bordet (`web/bordet.js`) togs bort, och panelen med Nu, draget,
rumskortet, läget och Tidigare rundor står nere till vänster på kartan
igen, med motståndarkortet ovanför, som före bordet men utan telefonens
delar. Rumskortet är text utan rubrik igen (`kort` och `igen` i
`roomMsg` är borta).

Det som aldrig byggdes:

- **D, fogning bortom föremålen**, eftersom den gör föremålen till något
  man använder, och alla föremål verkar av sig själva sedan
  docs/passiva-foremal.md.
- **Kartkortet och H**, eftersom användaren ville behålla minikartan.

## Att prova

Inget längre: bordet är borttaget.
