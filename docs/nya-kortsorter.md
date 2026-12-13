# Nya kortsorter

Förslag 2026-12-13. Allt är byggt (2026-12-14); se Så blev det sist.

Skisserna står i [skisser/nya-kortsorter.html](skisser/nya-kortsorter.html).
De är byggda med spelets egna kort (`.okort` i `web/style.css`) och bilder
(`web/kort.js`), så de ser ut som i spelet. Öppna dem från repots rot med
en enkel webbserver (konfigurationen `kortbilder` i `.claude/launch.json`):

    python3 -m http.server 8095

och gå till <http://localhost:8095/docs/skisser/nya-kortsorter.html>.

## Varför

Det som händer i en runda är redan spelkort (docs/fler-spelkort.md,
docs/ljuden-som-kort.md). Det som **varar** är det inte: föremålen,
striden, tillstånden och, i slutet, vandrarna och epilogen. De står som
tecken, rader och mätare. Här är fem förslag på att göra dem till kort
också, med det jag tror mest på först. Vart och ett kan byggas för sig.

Kartan, översta raden, beskeden och rummet förblir som de är. Rummet
gäller så länge man står där, medan ett kort gäller en runda; därför
blev rumskortet aldrig ett spelkort (docs/utan-loggen.md).

## 1. Föremålskort

**I dag** är väskan tre tecken under tecknen (`tecken` i
`data/foremal.json`), med en förklaring när man håller över dem.

**Förslaget**: väskan blir tre små kort med föremålets bild, som
klasskortet bland tecknen redan är (`.hudicon.klass .minikort`). En tom
plats är en streckad ram. Ett klick visar kortet stort i kortvisningen
(`showCardPopup`):

- **rubriken** är föremålets namn (`namn`, som föremålen får visa),
- **bilden** är föremålets motiv (`bild`, finns för alla),
- **texten** är `beskrivning`,
- **Kraft** och **Försvar** står som små märken under bilden.

Tre sorter får något eget:

- **Förbannade** (`forbannad`) har en mörk framsida och ordet förbannad
  under bilden. Spelkortet vänder redan ett förbannat föremål en gång
  till (`.igen`); det lilla kortet i väskan ser likadant ut.
- **Två sidor** (`vander_niva`, `vander_rundor`, docs/tva-sidor.md): ett
  föremål som vänder efter några rundor har rundorna kvar i hörnet. När
  det vänder vänds kortet i väskan, och spelkortet med `vander`-texten
  kommer som i dag.
- **Kombinationer** (`av`, docs/kombinationer.md): när två fogas ihop
  glider de två små korten ihop till ett. Spelkortet för det nya
  föremålet kommer som i dag.

**Att bestämma**: ska förklaringen när man håller över ett föremål stå
kvar? Förslaget är ja på datorn, eftersom den är snabbare än ett klick.

## 2. Motståndarkortet

**I dag** står striden som text i Nu i vandringspanelen: vad man slåss
mot, en mätare för livet och utsikterna ("du träffar ibland · den
träffar lätt").

**Förslaget**: så länge striden pågår står motståndaren som ett kort
ovanför vandringspanelen:

- **rubriken** är den korta beskrivningen i bestämd form (`kort_bestamd`,
  aldrig namnet),
- **bilden** är varelsens motiv (`bild` i `data/monster.json`),
- **livet** är prickar, en för varje liv, tomma för det som är förlorat,
- **utsikterna** står längst ned, som i dag.

När striden har pågått fyra rundor (`trott_efter`) får kortet märket
trött, och utsikterna ändras som de gör i dag. När varelsen faller vänds
kortet till baksidan och glider undan; spelkortet om segern kommer som
vanligt. Mot en vandrare är kortet hens klasskort med namnet, utan liv,
och vinken om guldet står under utsikterna (`packHint`).

Nu i panelen säger då bara draget. Strider flera i samma rum står den
man slåss mot som kort och de andra som rader, som i dag.

**Att bestämma**: på telefonen är det trångt. Förslaget är att kortet
där står litet nere till höger på kartan, där spelkortet står när det
inte är en strid, och att ett tryck visar det stort.

## 3. Vandrarna i placeringen

**I dag** är placeringen en rad för var och en med platsen, namnet,
titeln, utfallet och den största stunden (`renderPeople`).

**Förslaget**: vandrarna ligger som sina klasskort i placeringens
ordning, vinnaren först och störst. Kortet har:

- platsen i en ring i hörnet, och ★ för vinnaren,
- klassens bild, med krysset för den som dog (`fallen`),
- namnet i vandrarens färg, titeln och utfallet,
- den största stunden under kortet.

Ett klick på ett kort öppnar vandrarens bok under korten, som ett klick
på raden gör i dag. Korten vänds upp ett i taget, från sista plats till
vinnaren.

**Att bestämma**: med åtta vandrare blir det två rader på datorn och en
lång rad att rulla på telefonen. Förslaget är att korten är små
(som i skissen) och att boken öppnas under raden med det valda kortet.

## 4. Epilogen som det sista stora kortet

**I dag** står epilogen som text i krönikan, under placeringen
(`epilog`, `epilog_ute` och `epilog_forlorad` i
`data/avslojande.json`).

**Förslaget**: när vandringen är slut vänds ett stort kort upp mitt på
skärmen innan krönikan visas, med rubriken Tornet var ormen, bilden av
ormens ögon (`vaknar`) och epilogen med ens egen mening under. Ett klick
låter det glida undan, och epilogen står kvar i krönikan som i dag.

Kortet kommer först när vandringen är slut, så det säger inget om tornet
för tidigt.

**Att bestämma**: ska kortet komma för alla, eller bara för den som var
kvar när solen gick ner eller kom ut? Förslaget är alla; den som dog har
väntat på slutet och får se det också.

## 5. Tillståndskort

**I dag** står tillstånden bland tecknen: fast (⛓ med rundorna),
källarvalven (▼), gift (☠), mörker (◐), ormens blick (⊙ med rundorna)
och det klingande guldet (¤ med rundorna). Förklaringarna står i
`tecken_*` i `data/spelarsidan.json`.

**Förslaget**: tillstånden blir små mörka kort bredvid väskan så länge
de varar, med rundorna kvar i hörnet. Ett klick visar kortet stort med
förklaringen. När tillståndet går över vänds kortet och glider undan.
Bilderna finns redan: `fallgaller` (fast), `kallare`, `dimma` (gift),
`morker`, `blick` och `skottpeng`.

Tecknen för liv, skatt och drycker står kvar som tecken, eftersom de är
tal som ändras hela tiden.

**Att bestämma**: på telefonen är tecknen en rad under solmätaren. Med
väskan och tillstånden som kort blir raden längre. Förslaget är att
korten där är lika höga som tecknen och att raden rullar i sidled om den
inte ryms.

## Steg

Varje förslag är ett steg och kan byggas för sig. Ordningen är den jag
tror på:

1. Föremålskorten i väskan, med förbannade, två sidor och kombinationer.
2. Motståndarkortet i striden.
3. Tillståndskorten bredvid väskan.
4. Epilogen som det sista stora kortet.
5. Vandrarna som kort i placeringen.

Inget av stegen ändrar reglerna, och bara steg 2 behöver mer från tornet:
att striden har blivit lång (ett märke i `fightView` i `monster.go`).
Varelsens typ, som är samma ord som bilden, och livet och största livet
skickas redan (`monsterView`). Allt annat finns redan på sidan. Nya texter (rubriken för epilogen, ordet förbannad) ska in på
båda språken.

## Så blev det

Frågorna under Att bestämma fick förslagets svar: förklaringen när man
håller över ett föremål står kvar, epilogkortet kommer för alla, och på
telefonen rullar raden med tecknen i sidled.

- **Föremålskorten** (steg 1): tornet skickar bilden, Kraft och Försvar,
  om förbannelsen eller den andra sidan har visat sig, och rundorna tills
  ett föremål med två sidor vänder (`itemView` i `items.go`). Ett
  förbannat föremål märks alltså inte förrän förbannelsen har visat sig,
  så att väskan inte avslöjar något för tidigt. Rundorna till ägget och
  glödmasken syns nu också för spelaren; förut visste bara AI:n dem.
  Kortet i väskan vänds inte med en egen rörelse när föremålet vänder
  eller fogas ihop; spelkortet om det kommer som förut, och kortet i
  väskan byter bild.
- **Motståndarkortet** (steg 2): `#motstand` står i `#side` före
  panelen. Tornet skickar `trott` i `fightView` när striden har blivit
  lång. Vinken om guldet står inte på kortet, eftersom den redan kommer
  som ett spelkort när man möter någon. På telefonen ligger kortet på
  tvären ovanför Nu, i stället för nere till höger på kartan, där
  spelkortet står; kartan lämnar plats för det (`measureBars`).
- **Tillståndskorten** (steg 3): korten står först i väskans rad. När ett
  tillstånd går över försvinner kortet utan att vändas.
- **Epilogen** (steg 4): kortet har rubriken Sanningen, eftersom
  epilogens första mening redan säger vad tornet var. Det ligger i
  kortvisningen över krönikan (`showCardPopup` med slaget `epilog`).
- **Placeringen** (steg 5): raderna (`.vrad`, `.vhuvud`) finns kvar i
  sidan och ritas som kort i ett rutnät, där boken tar hela bredden under
  raden med det valda kortet. Vinnarens kort är guldigt med en större
  bild i stället för ett större kort, så att rutnätet håller ihop. Namnet
  står mörkt med en rand i vandrarens färg, eftersom de ljusa färgerna
  inte syns på pergamentet.

## Att prova

- Är föremålskorten i väskan stora nog att känna igen på datorn, och
  på telefonen där de är 16 punkter breda?
- Skymmer motståndarkortet för mycket av kartan på datorn, ovanpå
  panelen?
- Ger rundorna till ägget för mycket hjälp nu när de syns?
- Läses placeringen bättre som kort, och hittar man boken under raden?
