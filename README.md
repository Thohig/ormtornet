# Ormtornet

[![Tornet i skymningen, med texten The Serpent Tower](web/bilder/delning.png)](https://thohig.github.io/ormtornet/)

**[Spela nu](https://thohig.github.io/ormtornet/)** ·
**[Play now](https://thohig.github.io/ormtornet/)** (The Serpent Tower)

> **In English:** The Serpent Tower is a free multiplayer dungeon crawler
> for 1–8 players, played in the browser from
> <https://thohig.github.io/ormtornet/>. Nothing to install, no account.
> A giant serpent is said to sleep around a treasure in the middle of the
> tower. Take as much as you dare and get out before the sun goes down.
> The game is in Swedish and English; this README and the docs are in
> Swedish.

En dungeon crawler för 1–8 spelare i webbläsaren, från
<https://thohig.github.io/ormtornet/>. Inget behöver installeras, och alla
kan sitta på olika nät (se Starta). Mitt i ett torn på 9x9 rum (11x11 för
fem eller sex, 13x13 för sju eller åtta) sägs en jättelik orm sova kring
en skatt. Ta så mycket du vågar och kom ut innan solen går ner.

![Två vandrare i skattkammaren, där ormen sover på guldet](docs/bilder/skattkammaren.jpg)

*Skattkammaren, en bild ur trailern.*

Tornet kan spelas på svenska eller engelska (The Serpent Tower); se Språk.

Vad som är nytt står i [docs/andringar.md](docs/andringar.md).

## Starta

Spelet spelas från en länk på GitHub Pages. Ingen behöver installera
något eller vara på samma wifi.

1. Alla öppnar <https://thohig.github.io/ormtornet/> i Chrome, Edge,
   Safari eller Firefox, på en dator. Spelet görs bara för en dator med
   tangentbord och mus sedan 2026-12-14; den som öppnar det på en telefon
   eller surfplatta får en varning på introt och i salen.
2. Introt leder till **salen**, med alla torn som står öppna just nu, deras
   namn och läge. Tornen heter Torn 1, Torn 2 … i den ordning de har
   startats under dagen (Tower 1 på engelska). Tornen står till vänster.
   Ett klick på ett torn visar det till höger, med vilka som väntar där,
   utan att man går in, och **Kliv in** går in i det. Man kan också
   starta ett nytt. Bakom salen står tornet i skymningen med en lykta för
   varje vandrare i det torn som står till höger. Knappen In English uppe
   till höger byter till engelska. Tornet man senast gick in i står med
   "du vandrade här", och medan det vandrar kan man markera det och trycka
   **Gå tillbaka** för att komma in som samma vandrare igen. Tornet känner
   igen en på namnet, som sidan kommer ihåg i tolv timmar, och stänger tio
   minuter efter att den sista människan har gått.
3. Den som startar ett nytt torn går in i det och spelar. Vänner som ska
   spela tillsammans går in i samma torn från salen, där det står med sitt
   namn.

Det finns ingen spelledare och inga inställningar sedan 2026-12-13
([docs/utan-spelledare.md](docs/utan-spelledare.md)). Tornen ligger på en
server, tornväktaren ([docs/server.md](docs/server.md),
[docs/salen.md](docs/salen.md)). Ett torn stänger av sig självt när ingen
har varit där på tio minuter.

- Den som tappar anslutningen går in i samma torn igen i samma webbläsare
  och får tillbaka sin vandrare.
- Svarar servern inte säger introt det, och knappen blir Försök igen.

Tornet kunde förut köras i spelledarens flik, med WebRTC till spelarna.
Det togs bort 2026-12-12. En gammal länk till ett torn i en flik leder
till introt, som säger att sådana torn inte finns längre.

### Tornen

Alla torn är likadana: svårigheten Normal, och AI-spelare som fyller upp
till fyra vandrare. Människorna i lobbyn kan rösta om hur många
AI-vandrare som ska vara med, med − och + under lyktorna, som de röstar
Redo; tornet tar mitten av rösterna och växer och krymper efter
vandrarna (`klivin.go`). När en människa kommer in i lobbyn kliver en
AI-spelare åt sidan. Fler än fyra människor kan vandra tillsammans, upp
till åtta.

Under AI-vandrarna kan var och en skriva in ett frö och rösta på det.
När fler än hälften av människorna har röstat på samma frö får
vandringen det, och samma frö med samma antal vandrare ger samma torn.
En sådan vandring räknas inte i annalerna. Slutet visar vandringens frö
(`frovalet.go`).

Tornets storlek följer antalet vandrare: 9 × 9 rum för upp till fyra,
11 × 11 för fem eller sex och 13 × 13 för sju eller åtta. Solen går ner
efter 40 rundor i ett torn på 9 × 9, 50 på 11 × 11 och 60 på 13 × 13, lika
många fler som vägen till kammaren är längre. Turtiden är 30 sekunder för
upp till fyra människor, 35 för fem eller sex och 40 för sju eller åtta.
AI-spelare räknas inte. Turtiden räknas ut när vandringen börjar och
ligger fast under den. Tillägget är litet med flit: rundan avgörs så fort
alla har valt, och ett högre tak låter bara alla vänta längre på den som
dröjer. Vandrarna väljer alltid klass, och de kan alltid slåss med
varandra utom i portrummen. Kartan ritas snett ovanifrån i 3D; en enhet
utan WebGL visar en text i stället för kartan.

Om en spelare lämnar mitt i en vandring tar en AI-spelare över vandraren
efter två rundor. AI:n fortsätter med vandrarens plats, skatt och liv, och
de andra ser namnet märkt "(AI)". Kommer spelaren tillbaka i samma
webbläsare får den genast tillbaka sina steg. I resultatet märks den som
AI har spelat åt med "~". Den som inte kommer tillbaka innan vandringen är
slut är inte med i nästa.

Detsamma gäller den som är kvar men står still: låter tiden gå ut utan
att välja något drag två rundor i rad (Vänta är ett drag) tar AI:n över,
och Nu i vandringspanelen säger att tornet styr stegen. Nästa drag spelaren själv
väljer ger tillbaka vandraren direkt.

Är ingen människa ansluten alls, till exempel när nätet försvinner för
alla, väntar tornet: rundan står pausad tills någon kommer tillbaka, så att
solen inte hinner gå ner medan AI:n spelar ensam.

## Spela

1. Startsidan visar tornet i en storm vid solnedgången medan rykten om det
   tonar fram. Moln driver förbi, det regnar och blixtrar, och efter varje
   blixt mullrar åskan. Klicka var som helst, eller tryck Enter, för att
   höra stormen: en låg, hotfull ton, vind, regn och åska. Webbläsaren
   tillåter inget ljud innan man har klickat. Efter 5 sekunder tonar
   "Gå in i tornet" fram efter en blixt, och porten börjar glimma. Klicka
   på den eller tryck Enter. Den som redan har sett introt i fliken får
   knappen direkt. Ryktena står i
   `data/texter.json` under `rykten`. Väntetiden står under `intro` → `vanta`
   och uppmaningen att klicka under `intro_ljud`.
2. Tornet ger dig ett namn, till exempel "Dagny Ekfot", och lobbyn säger
   "Tornet kallar dig Dagny Ekfot." Ingen skriver något namn.
3. Tryck Enter, eller Redo i översta raden, när du är redo. Redo är en
   röst: vandringen börjar genast när alla är redo, och tio sekunder
   efter att fler än hälften är det, och de som inte var redo följer med.
   Översta raden visar till exempel "2 av 3 redo · vandringen börjar om
   8 s". AI-spelarna har inga röster, och den som inte har gjort något
   på två minuter räknas inte när majoriteten räknas, men behövs för att
   vandringen ska börja genast. En människa ensam är en majoritet. Samma
   sak gäller Till salen i slutet (docs/salen.md, docs/missbruk.md,
   docs/utan-spelledare.md).

### Vad en spelare ser

En spelare som ansluter från en annan dator ser bara
spelarsidan (`/`), med två vyer i tur och ordning, och krönikans skärm för
alla i slutet (se slutet nedan och Strider):

1. **Introt**: tornet i stormen, ryktena och, efter en stund, "Gå in i
   tornet", som leder till salen. Tornet är renderat i Blender, i
   skymningen och i blixten, med fjällen som ett svagt lager som syns
   tydligare i blixten (docs/introt-i-blender.md). Hela övergången in genom porten visas
   bara första gången i fliken. När man går in i ett torn från salen, och
   när sidan laddas om i ett torn, går den direkt in utan introt. Sidan
   laddas inte om när man går in i ett torn eller ut ur det.
   Uppe till höger står språkvalet och **ljudvalet**: volymen och en
   knapp för musiken (stormen och vinden i tornet), som också står i
   frågetecknet i tornet. Valet sparas i webbläsaren (`Ljudval` i
   `web/app.js`).
2. **Spelet**, där spelaren stannar resten av kvällen. Det går igenom tre faser:
   - **lobbyn**, vid tornets fot: till höger i salen och inte ett rum i
     tornet (docs/lobbyn.md, docs/salen-och-lobbyn.md, `renderLobby` i
     `web/app.js`). Bakom salen står tornet i skymningen med en lykta för
     varje vandrare i hens färg, som tänds när vandraren är redo;
     AI-spelarna har mindre lyktor, och tomma krokar visar platserna upp
     till fyra. I lobbyn står tornets namn, storleken, svårigheten och ungefär hur många rundor solen
     räcker, vandrarnas namn med vad de önskar, klasskorten att önska (se
     Klasser), läget ("2 av 3 är redo", "vandringen börjar
     om 12 s") och en stor Redo (Enter). Under Redo står välkomsten och
     de som kommer och går, och efter en vandring vem som vann förra
     vandringen. Längst ner Lämna tornet, som lämnar tornet men står kvar
     i salen; Vandrarens bok och språkvalet står i salen. Den som väljer ett
     annat torn i listan står kvar i sitt tills hen trycker Kliv in där.
     Kartan, tecknen och rumskortet visas först när vandringen börjar,
   - **vandringen**: kartan, solmätaren, din egen prick i din färg
     i översta raden, och **vandringspanelen** med nuet, rummet och de
     tidigare rundorna (docs/vandringspanelen.md). Det finns ingen logg
     sedan 2026-12-13 (docs/utan-loggen.md): allt som händer står på
     spelkorten, i vandringspanelen eller i ett besked. Pricken är fylld när
     du har valt drag (i lobbyn när du är redo), ✕ är död och ◌ ute; håll
     musen över den för namn, klass och läge. Under vandringen står bara
     den egna pricken, och servern skickar inte hur det går för dem man
     inte ser (docs/bara-det-egna.md). I lobbyn och slutet står allas
     prickar med namnet bredvid, och knappen Redo
     (Till salen i slutet) står till höger i översta raden.
     När vandringen börjar vänds **inträdeskortet** upp stort mitt på
     kartan, med klassens bild: din klass och de andras, porten du kliver
     in genom (bara din egen) och första gången synligheten (`entryCard` i
     `here.go`).
     **Vandringspanelen** står nere till vänster på kartan. Uppifrån och
     ned står Nu: draget, striden och de andra i rummet, sedan
     **rumskortet**, sedan läget, och sist knappen Tidigare rundor
     (`renderNow`, `Rumskort` och `toggleLog` i `web/app.js`). Den man
     slåss mot står som ett kort ovanför panelen, med livet som prickar;
     ett klick visar det stort. Rumskortet är rummet
     du står i, utan namn: beskrivningen när rummet är nytt, och det man
     ser där, beskrivet och inte förklarat: varelsens egen text, de andra
     vandrarna, guldet, porten, spåret efter en fälla som har slagit till
     (utan fällans namn) och föremål som någon har lämnat. Går man in i
     ett känt, tomt rum står "Du känner igen rummet:" och rummets korta
     beskrivning (`har_igen`). Står man kvar och något ändras står allt
     man ser nu, och ändringen en stund under, som "Gestalten i
     fjällrustning är borta." En varelse som någon annan fällde "ligger
     fälld på golvet". I mörkret säger kortet att man inte ser rummet,
     och i källarvalven bara Källarvalven. Färska spår i rummet står på
     spelkortet Spåren, och näven och skriket i rummet på egna kort. Det
     som händer i ett annat rum hörs inte:
     strider, fällor, drycker, portar och varelser märks bara i rummet
     där de är (docs/bara-det-egna.md).
     I striden beskrivs varelsen helt första rundan och sedan kort
     (`kort_igen` i `data/monster.json`), som "det mångbenta". Texterna
     står under `har_*` i `data/texter.json` och `spar_efter` i
     `data/fallor.json`. Rummen har inga namn för spelarna; där en text
     behöver nämna ett rum står dess korta beskrivning (`kort` i
     `data/texter.json`, till exempel "en smal gång under låga valv").
     Uppe till vänster på kartan står bara Mörker eller Källarvalven. I
     mörkret ritas inga murar runt rummet, så att kanterna ser okända ut i
     stället för stängda. Kistan med två lås står på kartan och
     minikartan, och ett rasat rum har en hög sten, när man har sett det
     eller gått in i väggen av det.
     Uppe till höger står statusen
     som tecken: klassen som ett litet klasskort (ett klick visar det
     stort), liv, skatt, Kraft, Försvar och drycker. Under dem
     står tillstånden som fast, gift och mörker som små mörka kort så
     länge de varar, med rundorna kvar i hörnet, och väskan med föremålen
     som små kort och de tomma platserna som streckade ramar. Ett klick
     på ett sådant kort visar det stort (docs/nya-kortsorter.md). Håll
     musen över ett tecken eller kort, så står det vad det betyder. Styrningen ligger
     bakom **?** (eller tangenten `?` eller `H`) och visas en gång första
     vandringen, tills den tar slut. **Vandrarens bok** (B, raden B i
     styrningen eller knappen i salen och lobbyn) säger hur spelet går till, med
     tornet som förändras, och visar alla klasser, föremål, kombinationer,
     varelser, fällor, händelser och ormens kort, likadant för alla
     (`web/bok.js`, `bok.go`, `bok` i `data/monster.json`,
     `data/fallor.json`, `data/handelser.json` och `data/ormen.json`,
     [docs/vandrarens-bok.md](docs/vandrarens-bok.md)).
     Nu i panelen visar det valda draget och striden, och läget under
     rummet ormen i kammaren (och att S tar skatt), hur länge man sitter
     fast eller är kvar i källarvalven och vad som väntar. Svaret på ett drag som inte
     blev av, som en vägg, står där tills man väljer ett annat drag, och
     det som hände när rundan avgjordes utan att bli ett kort (en vägg,
     att du tvekade, den fulla källan) står där under nästa runda. Den som
     har gått ut ser där hur mycket guld hen bar ut medan de andra är kvar.
     Det som handlar om de andra eller om tornet, som att någon ansluter,
     lämnar eller tas över av tornet, är ett **besked** som står en stund
     överst på sidan och tonar bort; att tornet snart stängs står kvar
     tills någon gör något (`Besked` i `web/app.js`). I lobbyn står
     beskeden som rader under Redo.
     Ingen text på spelskärmen är dämpad; bara det som inte går att
     använda, som frånkopplade vandrare och tagna kort, är utgråat.
     Kartan ställer sig i den del som panelen inte täcker, och på en
     bred skärm (minst 760 punkter) håller den också spelkortets plats
     till höger fri, så att kortet inte ligger över ens egen figur.
     Tecknen uppe till höger har en mörk botten, så att facklorna inte
     syns igenom. De är små bilder ur spelkorten: hjärtat för livet,
     myntstapeln för guldet, svärdet för Kraft, skölden för Försvar och
     flaskan för dryckerna. När ett värde ändras står ändringen, som +12
     eller −2, en stund under tecknet. Knappen Tidigare rundor sist i panelen, eller L, fäller
     ut Din vandring under nuet: rundans kort runda för runda, med den
     senaste överst och inträdeskortet under Vandringen börjar. Panelen
     växer uppåt och rundorna rullar i den. De fälls ihop med L, Esc eller ett klick utanför. Efter varje
     runda vänds ett **spelkort** upp till höger på kartan med det som
     ändrade dig (se Spelkorten): en bild och en rubrik för rundans
     viktigaste händelse, dess text och under den rundans rader, det
     farliga först: liv och guld du vann eller förlorade, föremål du
     hittade, gift, mörker, vem du slogs mot och om ormen vaknade. Resten
     av rundans kort står som små kort längst ner. Vart du gick står på rumskortet och i de
     tidigare rundorna, och solen i översta raden, så kortet säger det bara när ett
     steg inte gick eller i mörkret. Har inget ändrat dig kommer inget
     kort. Kortet glider undan när du väljer nästa drag, efter åtta
     sekunder eller vid ett klick. Rundans rader
     står i `data/texter.json` under `sam_`,
   - **slutet**: först epilogen som ett stort kort, och sedan en egen
     skärm med placeringen, vandrarna som sina klasskort, där man väljer
     en vandrare och läser hens bok, med vandringen och hur hen fick sitt guld,
     och i den egna boken den egna vandringen runda för runda bakom
     knappen Hela vandringen, och epilogen. Tornets dunk
     tystnar där. Visa allas vandring
     visar allas vägar på tornet; Visa kartan finns bara när det inte finns
     någon repris.
     Enter eller Till salen är slutets enda väg ut. Det är en röst: tornet
     går tillbaka till lobbyn med ett nytt torn när alla vill, eller tio
     sekunder efter att fler än hälften vill, och man kan önska en klass
     igen. Samtidigt visas salen med ens torn till höger: läget med
     rösterna, vandrarna, Tillbaka till krönikan och Lämna tornet. När
     nästa torn är byggt står dess lobby där.

Under spelet kan spelaren också se "tornet är stängt" när tornet stänger och "förbindelsen bröts,
försöker igen" om förbindelsen bryts.

Spelet går i rundor. Alla väljer sitt drag samtidigt, och när alla har valt
(eller turtiden tar slut) utförs alla drag på en gång. Du kan ändra dig tills
dess. Den som inte hinner välja blir stående. Ett steg mot en vägg avvisas
direkt, så att ett feltryck inte kostar rundan; i mörker syns inte dörrarna
på kartan, och man får pröva sig fram: då står en streckad tangent vid
varje vägg, och en vägg utan dörr ger en stöt i muren.

| Tangent    | Drag                              |
|------------|-----------------------------------|
| Pilar      | gå åt det hållet                  |
| Mellanslag | vänta (i strid: håll garden)      |
| S          | ta skatt i skattkammaren, eller bänd upp kistan med två lås |
| D          | drick en dryck                    |
| A          | anfall (i strid)                  |
| Z          | byt zoom på kartan: Nära, Mellan, Långt, Allt |
| K          | visa och dölj minikartan          |
| L          | tidigare rundor                   |
| Enter      | redo / spela igen                 |

### Svaga datorer

Kartan snett ovanifrån ritar högst 60 bilder i sekunden, och går den trögt
slår den av skuggorna och ritar med lägre upplösning. `/?kvalitet=lag` i
adressen gör det från början. Pilarna vid dörrarna på kartan går också att
klicka på med musen.

Solen sjunker en handsbredd per runda och visas som en mätare överst.
När hälften eller fler av vandrarna är ute eller döda, och minst en av dem
är en människa, sjunker den två handsbredder per runda, så att de som
väntar inte väntar så länge. De som är kvar inne får veta det ("Tornet
känner att det blir tomt"). De tre sista rundorna går som vanligt.
Andelen och steget står som `sol_fortare_andel` och `sol_fortare_steg` i
`data/fallor.json` (0 stänger av det), och AI-spelarna räknar med rundorna
som är kvar.
Gå ut genom en port för att lämna tornet: en i varje hörn, och i ett torn
på 11 × 11 eller mer även en mitt på varje sida. Vilken port som helst
duger. Den som kommer
ut med skatt räknas, och den med mest skatt vinner. Den som är kvar inne när
solen har gått ner är förlorad. I slutet får alla en placering: först de
som kom ut, efter skatt (tomhänt sist av dem), sedan de som blev kvar inne
och sist de döda, och lika placering delas. Den som blev kvar med guld
står som "förlorad med 193 guld", och hens bok nämner guldet. Var och en får veta sin
("Du kom på plats 2 av 5"). Bär du inget guld frågar porten först:
gå samma håll en gång till, samma eller nästa runda, om du vill ut tomhänt.

Andras skatt och val av drag syns inte förrän spelet är slut.

Rummen bredvid en port har aldrig en fälla (`trygg_vid_porten` i
`data/fallor.json`), så att ingen förlorar liv på första steget in. Varelser
kan finnas där som förut. Två rum bredvid varandra har aldrig samma namn,
och rumstyperna används så jämnt som möjligt, så att det går att säga till
de andra vilket rum man står i. Ingen blir instängd: rummen byggs när någon
ser in i dem, och skulle ett nytt rum stänga den del av tornet det hör till
får det en dörr till mot ett okänt rum (`keepWayOut` i `game.go`).

### Vem ser vem

Du ser bara dig själv och rum du själv har gått igenom på kartan. Det är
spelets enda läge. De andra vandrarna syns bara när ni står i samma rum, redan i
lobbyn. Där du senast såg någon står en svag ring i dess färg, och i
listan över vandrare står "sågs runda 12" eller "inte sedd". Tecknet
försvinner när du ser vandraren igen, eller när den har gått ut eller dött.

Kartan ser ut som ett spelbräde i fackelsken. Golven är huggna
stenplattor, murarna har krön, dörrarna är av trä och portarna är
portvalv med torn. Rummen har inredning efter sin sort, till exempel
pelare, en brunn, bokhyllor eller en ässja. Rummet du står i lyses av en
fackla, grannrummen ligger i dunkel och rummen längre bort nästan i
mörker. Vandrarna och varelserna är miniatyrer på runda socklar, och en
fälla som har slagit till syns som det den är: ett galler, ett hål i
golvet, en klocka och så vidare. När du går in i ett rum som ingen har
varit i faller det ner som en bricka och läggs på plats.

Från början känner du bara rummet du börjar i, och kartan växer därifrån.
Kartan följer rummet du står i: det står i mitten, med ljusare golv och
en tunn ram i din färg. Vid tornets kanter går rutan bara lite utanför
tornet, så att portarna syns och ett rum i hörnet inte hamnar under
knapparna. Hur nära kartan går väljer du själv: Nära
(3 × 3 rum), Mellan (5 × 5), Långt (9 × 9) eller Allt du känner till. Z
går runt mellan dem, och knapparna nere till höger på kartan går en nivå
närmare eller längre ut. Scrollhjulet zoomar gradvis, så att
du kan stanna mellan nivåerna, och ett klick på
nivåns namn växlar mellan din nivå och Allt. Kartan börjar på Mellan, och sidan kommer ihåg ditt val på den enheten. Ligger
en port eller kammaren du känner till, eller en vandrare du ser, utanför
rutan pekar en liten pil vid kanten åt det hållet, med samma tecken som
på kartan. De andras portar är okända tills du själv går in
i dem. Vem som börjar vid vilken port lottas när vandringen börjar,
och var och en får bara veta sin egen. Ordningen i listan och färgen säger
inget om porten, och när någon kommer till tornet står det inte vid vilken
port. Står du i ett grannrum till en port när någon går ut hör du porten
gnissla.

Minikartan visar allt du har upptäckt, platt och vriden som kartan, så
att norr pekar snett uppåt höger: rummen, dörrarna (ett streck mot ett
rum du inte har varit i är en väg du inte har gått), portarna, kammaren
när du har hittat den och var du står. En streckad ram visar vad kartan
visar just nu. Den står uppe till vänster på kartan; ett klick
växlar mellan din zoom och Allt, och K döljer och visar den.

Tornet berättar fortfarande när någon faller ner i källaren eller kommer
upp, eller när en fälla slår till, men bara i vilken del av tornet och
inte vem.
Ekofällan visar som förut var den drabbade är.
Att någon går ut eller dör får alla veta. Skriket när någon dör säger i
vilken del av tornet det hördes, eller från vilket håll för den som står
bredvid, och bar den döda guld hörs mynten rassla. Rummet minns sedan
vem som föll där, och om någon redan har tagit guldet (`har_fall` och
`har_guld_taget`).

När vandringen är slut syns alla igen. Den som har dött ser inte mer än förut.

Varje vandrare har sin egen karta. Den visar bara rum du själv har gått
igenom, med fällornas tecken och varelserna i dem. Rummen finns ändå bara en gång i tornet: en fälla slår bara till för
den som först går in, och den som kommer efter ser tecknet. Ljudet för ett
nytt rum hör bara den som gick in, och tornet berättar inte om andras nya
rum. Vill ni veta hur tornet ser ut får ni berätta för varandra. När vandringen
är slut syns hela tornet för alla.

Även när du inte ser de andra kan du ana var de är:

- **Spår:** går du in i ett rum där någon annan har gått ut de senaste
  3 rundorna ser du färska fotspår och åt vilket håll de leder, men inte
  vems de är. Antalet rundor står som `spar_rundor` i `data/fallor.json`.
  I mörker ser du inga spår.
- **Inga ljud genom väggarna:** det som händer i ett annat rum hörs inte
  (docs/bara-det-egna.md). Spåren står på spelkortet Spåren, och bara
  ekofällan hörs i hela tornet.

Texterna står i `data/texter.json` under `spar`, `spar_ut` och `kort_spar`,
och texterna utan port under `ansluter`, `valkommen` och
`start_port`. AI-vandrarna som kommer och går får inget besked.

Förut gick det att välja att alla syns hela tiden, eller att kartan är
gemensam. De valen är borttagna; se [docs/synlighet.md](docs/synlighet.md).

När vandringen är slut vänds epilogen upp som ett stort kort, med ormens
ögon och rubriken Sanningen: vad tornet var, upp till fyra förklaringar av
det man själv har mött och ens egen mening. Ett klick låter det glida
undan (`showEpilogCard` i `web/app.js`), och alla förklaringarna står i
krönikan och på kortet Sanningen sist i Din vandring
(docs/du-forstar-och-sanningen.md). Sedan står krönikan på en egen skärm.
Överst står **placeringen**, vandrarna som sina klasskort i placeringens
ordning, vända upp ett i taget från sista plats: platsen i hörnet (★ för
vinnaren, vars kort är guldigt och har en större bild), klassens bild med
ett kryss för den som dog, namnet med en rand i sin färg, en titel till
den som ensam har mest av något (den girigaste, rövaren, jägaren,
upptäckaren …), guldet och under det hens största stund. Ett klick på ett
kort öppnar hens bok under raden med kortet, **guldboken** (`guldbok.go`,
[docs/guldboken.md](docs/guldboken.md),
[docs/berattelsen-i-guldboken.md](docs/berattelsen-i-guldboken.md)).
Den berättar vem hen var och hur det gick. Sedan kommer höjdpunkterna,
högst fyra av krönikans tyngsta händelser som handlar om hen, var och en
med ett spelkort bredvid och berättad med när den hände räknat från den
förra ("Två rundor senare vaknade ormen …") (`berattelse.go`,
[docs/berattelsen.md](docs/berattelsen.md)). Tornets egna händelser, som
en port som sluter sig, står hos dem som var inne när de hände, men bara
när de inte har nog med egna. Efter dem kommer guldets
väg, från det första myntet till porten, med vad hen förlorade på vägen,
utan det som en höjdpunkt redan har berättat, och sist slutet, där
vinnaren har kortet Vinnaren. Bakom knappen Runda för runda står en rad
för varje gång guldet ändrades, med plus eller minus och vad hen bar
efteråt. Det finns ingen gemensam berättelse om vandringen; man läser
var och ens vandring i hens bok.

Den egna boken har också knappen **Hela vandringen**, som under boken
visar den egna vandringen runda för runda. Under placeringen står epilogen. Vilka
händelser som räknas, hur mycket de väger och hur många som står i en
bok står under `spelkort.berattelse` i `data/texter.json`, texterna under
`ber_*` och böckernas under `gb_*`.

Knappen **Visa allas vandring** visar **reprisen** (`replay.go`,
`web/repris.js`, [docs/repris.md](docs/repris.md)): tornet som det blev,
platt som minikartan, där allas vägar växer fram runda för runda i var och
ens färg, med guldet var och en bar under kartan. Den spelar sig själv och
går att pausa, spola och stänga med Escape.

I ett torn i molnet står **Dela reprisen** bredvid. Den kopierar en länk
till sidan `repris.html` på GitHub Pages, där vem som helst med länken kan
se reprisen och placeringen i 30 dagar, utan att spela
([docs/niva4.md](docs/niva4.md), Delade repriser). Tornväktaren sparar
varje vandring i molnet, delad eller inte.

**Tornets annaler** står i Vandrarens bok på GitHub Pages: de tio som bar
ut mest guld från tornen i molnet, den här veckan och någonsin, för varje
svårighet. Bara den som kom ut och spelade hela vandringen själv räknas,
och ens egna rader märks du. Slutskärmen säger var man kom.

Krönikan, händelserna runda för runda (`kronika_*` i `data/texter.json`),
är det berättelsen och den största stunden byggs av. Den står inte längre
på skärmen sedan 2026-11-24.

### Klasser

I lobbyn står klasskorten i en rad (docs/klassen-i-lobbyn.md). Ett klick
på ett kort visar det stort, och Önska under kortet gör det till ens
önskan; ett klick till tar bort den. Korten visar hur många som önskar
dem, och vid varje namn står vad vandraren önskar, så att en krock syns i
tid. När vandringen börjar fördelar tornet klasserna (`onskan.go`): den
som ensam önskade en klass får den, och önskar flera samma klass avgör en
lott ur vandringens frö, så att samma frö och samma önskningar ger samma
klasser. Den som förlorade lotten eller inte önskade något får en klass
som ingen annan har, och inträdeskortet säger vem som fick ens önskan.
Ingen klass finns två gånger i samma torn förrän alla sex är tagna; med
sju eller åtta vandrare kommer klasserna igen. AI-spelarna får sina
klasser sist, efter sin personlighet. Klassen står i listan över
vandrare och gäller en vandring: i nästa torns lobby önskar alla
igen.

| Klass | Kraft / Försvar | Styrka | Svaghet |
|---|---|---|---|
| Legoknekten | 3 / 2 | slår hårdast av alla | får hälften av guldet på ett myntkort i rummens lek |
| Tjuven | 2 / 2 | en fjärdedel mer guld ur kammaren och dubbelt så mycket av den dödes guld (det extra kommer ur tornet), vänder ett kort till när ett rum är tomt (en gång per rum, vad det än är), ingen märker när ormen rör sig vid hens näve, river hälften i strid mot vandrare | tar aldrig en dryck hen hittar; dryckeskortet läggs underst i leken |
| Örtkvinnan | 1 / 2 | börjar med två drycker, en dryck ger tre liv, en dryck hon hittar ger ett liv genast, tål gift | tappar mycket mer skatt när ormen vaknar |
| Kartritaren | 1 / 2 | ser det dolda i sitt eget rum: fällan i tid så att hen kliver förbi (utom i mörker), en egen chans (en på fyra) till en hemlig gång i ett nytt rum, utöver rummens lek, och dörrarna också i mörker | flyr hen ur en strid träffar slaget mot ryggen alltid |
| Ormtjusaren | 2 / 2 | känner ormens värme ett rum längre bort än andra, ser i kammaren hur många vakna-kort som är kvar, ormen skadar inte hen när den vaknar | får hälften av guldet på ett myntkort i rummens lek |
| Pilgrimen | 0 / 3 | starkare garde, en dryck när tornet förändras, känner igen förbannade föremål | slår aldrig andra vandrare, kan bara värja sig |

Kraft är hur lätt klassen träffar i strid och Försvar hur svår den är att
träffa (se Strider). Namn, beskrivningar, texter och siffror står i `data/klasser.json`. Vad
styrkan och svagheten gör styrs av klassens `id` i `classes.go` och där
spelet händer. `styrka` står på klasskortet. När vandringen börjar står
på inträdeskortet ens egen klass och de andras ("Du är pilgrimen. Med
dig går tjuven, örtkvinnan och legoknekten.", `klass_vald`). Klasserna går
inte att stänga av.

### Strid mellan vandrare

Står två vandrare i samma rum utan någon varelse kan de slåss med A, som mot
varelserna. Står flera där väljer
tornet motståndaren: den som anföll dig förra rundan, annars den som kom
först in i tornet. Panelen Nu säger vem. Anfaller båda slår båda, och var
och en träffar med sin chans. Den som inte anfaller kan bli träffad även om
den går ut ur rummet; den som väntar håller garden och är svårare att
träffa, den som dricker eller tar skatt lättare. Varje träff kostar 1 liv och river
åt sig en tredjedel av motståndarens guld (minst 1). Den som dödar tar allt.
Hur mycket någon bär syns inte, men man får en vink när man möter dem,
som också säger om hen bär mer eller mindre än du.
Portrummen är fredade, och varje runda med strid gör ormen lite oroligare.
AI-spelare anfaller bara människor, utom när alla vandrare är AI-spelare.
Striden går inte att stänga av.

### Spela mot datorn

AI-spelare fyller upp varje torn till fyra vandrare, och den som går in
ensam spelar mot tre. Datorspelarna står redo vid portarna och har inga
röster; omgången börjar när människorna är redo. I prickarnas
förklaringar står de som "(dator)".

- De ser bara det en människa skulle se: kända rum, varelser i kända rum och
  sin egen skatt. De ser inte okända rum, ormkorten eller andras skatt.
- De utforskar mot mitten tills de har hört ormen (andetagen genom väggen,
  andetagen på nivå 2 eller någon som tar en näve) och sedan åt det hållet,
  tar skatt i kammaren så länge ormen sover djupt nog, och går mot närmaste
  port när solen börjar bli låg, väskan är full eller livet tryter.
- Har de tappat vägen ut, till exempel efter ett fall genom golvet, letar
  de sig mot portarna i stället för mot mitten när de bär skatt eller
  solen börjar sjunka.
- Hur lite liv de går hem eller dricker vid står i `data/ai.json` för
  liven i datafilerna och räknas om efter vandrarens egna liv, så att en
  försiktig vandrare med få liv på Mardröm inte vänder redan i porten.
- I strid anfaller de, och flyr när nästa slag kan döda dem.
- Hör de mynt rassla när någon dör går de ibland dit, till rummet om de
  stod bredvid och annars till den del av tornet skriket kom från, men
  bara med minst halva livet kvar och gott om tid. Hur gärna står som
  `guldlust` i `data/ai.json`. De ger upp efter tio rundor. På väg ut
  tar de en omväg på högst två steg till ett rum de vet var det ligger.
- Bär de ormens blick går de mot den vandrare de senast såg för att bli av
  med den, och de stridslystna jagar och anfaller den som har ett pris på
  sig (`ai_blick.go`). De vet bara var de andra är när de har sett dem,
  och minns det i sex rundor.
- Det finns tre personligheter som turas om: en djärv, en försiktig och
  en plundrare.
- Ledtrådarna om vad tornet är går bara till människor.

Namn, personligheter och betänketid ligger i `data/ai.json`.

### Spelkorten

Det som händer dig under en runda blir ett kort ur samma lek som
ormkorten (`spelkort.go`, bilderna i `web/kort.js`). Efter rundan vänds
det viktigaste upp till höger på kartan med en bild, en rubrik och
händelsens text, och under den står rundans rader. Händer flera saker
samma runda står på datorn de två nästa till vänster om det i en rad,
lika stora och med sin text, och raden står längre ju fler kort den har.
Fler kort än tre står som små
kort längst ner på kortet. Ordningen,
det viktigaste först, står under `spelkort` i `data/texter.json`. En
runda utan eget kort har Runda N som rubrik och en fackla som bild.

Korten visar bara det som hände dig. Fällor
och varelser har sin korta beskrivning som rubrik, aldrig namnet.

- **Fällorna** har var sin bild: gallret, golvet som ger efter, golvet som
  vrider sig, pilarna, dimman, ormgropen, skinnet, klockan, vindpusten
  och ekot. Klev du förbi en fälla med amuletten får du samma kort
  nedtonat.
- **Varelserna** har var sin bild. Kortet kommer när varelsen dyker upp,
  med varelsens egen text, och i varje stridsrunda med hur rundan
  gick. Fäller du den är bilden överkorsad, och kortet säger hur slaget
  gick och vad du fick. I mörkret syns varelsen inte,
  och då kommer inget kort när den dyker upp.
- **Striden mot en vandrare** ger båda ett kort med två skuggor och den
  andras namn, och hur slaget föll. Liv och guld står på kortets rader.
- **Föremålen** har var sin bild. Kortet har föremålets namn och vad det
  gör. Visar ett förbannat föremål
  sin baksida vänds kortet en gång till och blir mörkt.
- **Drycker** och **guld** du hittar när du vänder ett rums kort, och drycken du
  dricker, ger var sitt kort. Siffrorna står på kortets rader.
- **Källarvalven** ger ett kort när du kommer upp; att du föll ner står
  på fällans kort. Försöker du gå när du sitter fast svarar panelen att
  du inte kommer vidare, och tillståndskorten visar båda.
- **Ledtrådarna** kommer mellan
  rundorna och visas genast som ett eget kort (meddelandet `kort`). Står
  ett spelkort redan uppe läggs det nya i raden på datorn; annars
  väntar det tills det första har gått undan.
- **Stora kort** mitt på kartan: uppvaknandet, en port som stängs och
  solen när tre rundor är kvar och när den går ner visas för alla som är
  kvar inne (meddelandet `storkort`), solen också för den som är ute
  eller död, och att du kommer ut bara för dig. Inträdeskortet kommer
  när vandringen börjar (meddelandet `intrade`).
  En ny runda ersätter spelkortet som står uppe; ett stort kort väntar
  bara på ett annat stort kort.
- **Vandringens sista kort**, ute, död eller kvar när solen gick ner,
  står överst i Din vandring.
- **Bokens kort**: i vandrarens bok i slutet har varje höjdpunkt sitt
  spelkort bredvid sig, och vinnarens bok kortet Vinnaren vid slutet.
  Korten vänds upp ett i taget när boken öppnas.
- **Klasskortet**: klassen står uppe till höger på kartan som ett litet
  klasskort. Ett klick visar det stort, med styrkan och svagheten.
- **Inträdeskortet**: när vandringen börjar, stort mitt på kartan med
  klassens bild (se Vad en spelare ser).
- **Minikorten**: varje runda i Din vandring har rundans kort som
  små spelkort med bilden och rubriken. Ett klick på ett minikort, eller Enter,
  visar kortet stort med sin text; ett klick till eller Escape stänger
  det. På raden med siffror i Din vandring står ormkorten ihopslagna,
  "Ormen sover ×3".

### Tornets händelser

Från runda 4 kan något hända i tornet i slutet av en runda: guld rasar
ur en spricka, ljus faller genom gluggarna så att mörkret inte biter, ett
tak rasar, den döde vandrar eller en klocka slår. Klockan kan också
stanna, en tung pung klirra, en glömd packning falla ur taket, ett yngel krypa ut ur väggen eller ormen drömma.
En kall källa kan porla fram nära den som har minst liv, fällorna kan
somna en stund eller visa sig, så att var och en ser nästa fälla i tid
och kliver förbi, golvet bli varmt så att värmen känns två rum längre
bort en stund, en ny gång öppna sig mot kammaren eller en varelse dra
sig undan mitt i en lång strid. Det som märks i hela tornet får alla inne
ett spelkort om, utan att veta var; det som händer i ett rum, som ett ras
eller en ny gång, märker bara den som står där (docs/bara-det-egna.md). Händelserna och deras texter står i
`data/handelser.json` (se [docs/handelser.md](docs/handelser.md)).

Sex händelser låter vandrarna påverka varandra (`vandrarhandelser.go`).
Porten kan låta den som bär minst guld dra tillbaka den som gick ut med
mest (T, eller knappen Dra tillbaka), utan att säga vem det är, med hälften av guldet kvar säkert
ute, men bara när solen räcker minst sex rundor till (`sol_minst_rundor`
i `data/handelser.json`). Den som dras in hamnar tre rum in längs vägen hen gick ut, och en
fjärdedel av guldet som följer med in går till den som drar. Den som drar
får också ormens blick, som väcker ormen lättare och går vidare till den
man möter. Tornet kan sätta ett pris på den som bär mest (bara den och
den som möter hen hör guldet klinga),
en skata kan flytta ett föremål från en vandrare till en annan, en kista med två lås har ett lås för var
och en (ensam tar man hälften, nästa tar resten, och med två i rummet tar den som bänder allt), och golvet kan vrida sig så att två vandrare byter plats.
Den som drogs in och sedan dog står i placeringen med guldet som redan
var säkert ute ("drogs in och dog, 30 guld säkert ute").

### Skattkammaren och ormen

Kammaren kan ligga nästan var som helst i tornet: inte i den yttre ringen,
inte närmare någon port än tre rum, och ingen har den mer än tre rum
närmare än de andra (`plats` i `data/ormen.json`, se
[docs/ormens-plats.md](docs/ormens-plats.md)). Ormens andetag känns som
värme i det rum du står i, utan riktning (`varme.go`,
docs/bara-det-egna.md): bredvid kammaren är väggarna varma och golvet
darrar, två rum bort är luften ljum, och från nivå 2 sitter en svag värme
i stenen också tre rum bort. Värmen står sist på rumskortet, också i
mörkret. Golvet i korsvägarna sluttar mot kammaren. Där kan du ta skatt (S)
en gång per runda. Varje gång
dras ett ormkort ur en lek:

- **Sover** eller **rör sig**: du får 15–45 guld och kortet tas bort ur leken.
  De andra i kammaren ser vem som tog (utom när Tjuven tar), och märker
  det om ormen rör sig. Ingen annan i tornet hör näven.
- **Vaknar**: kortet blir kvar i leken. Alla i kammaren förlorar hälften av
  sin skatt och 2 liv och kastas ut genom en slumpad öppning. Väsandet hörs
  i hela tornet.

När ormen har vaknat kryper den till en ny kammare, med samma regler. Den gamla blir ett vanligt rum, där 15–45 guld ligger kvar
på golvet åt den som kommer först, och alla i tornet hör att ormen flyttar
sig.

Eftersom bara sovkorten tas bort ökar risken för varje näve. Leken börjar med
13 sovkort och 2 vakna-kort på Normal. När ormen har vaknat blandas en ny lek med 2
färre sovkort än förra gången. Står du i kammaren ser du hur djupt ormen
sover och hör andetagen bli tätare.

Korten syns så här:

- **Ormkortet.** Kortet du drar är rundans spelkort till höger på
  kartan: namnet (Ormen sover, Ormen rör sig), en bild av ormen, kortets
  text och guldet. Bara du ser det.
- **Sömnmätaren.** I kammaren visar vandringspanelen en mätare i tre steg för
  hur djupt ormen sover, som andas långsamt när den sover djupt och fort
  när den är nära att vakna. Ormtjusaren ser också vakna-korten som är
  kvar som små kort bredvid.
- **Uppvaknandet.** När ormen vaknar ser alla kortet Ormen vaknar stort mitt
  på kartan, med det de märkte. Den som stod i kammaren ser vad den
  förlorade.
- **Leken.** Bredvid guldhögen på kartan ligger leken med baksidan upp och
  de dragna korten med framsidan upp. Står du i kammaren krymper leken och
  de dragna korten växer, i samma tre steg som sömnmätaren. Andra ser
  högar som inte ändras. När ormen vaknar flyger de dragna korten tillbaka
  in i leken.
- **Krönikan.** Din vandring visar kortet du drog med ett litet kort
  bredvid. I slutet säger guldboken hur många nävar var och en tog och
  vilket kort varje näve gav (Runda för runda); hela krönikan med raden
  med siffror står inte längre där sedan 2026-11-24.

Kortens namn står under `namn` i `data/ormen.json`.

### Strider

Ett nytt rum kan i stället för en fälla ha en varelse. Den syns på kartan för
alla. Står du i samma rum som en varelse är du i strid. Det enda stridsvalet
är **anfall** (A): då slår både du och varelsen, och var och en träffar med
sin chans (se [docs/bara-anfall.md](docs/bara-anfall.md)).

Chansen kommer av två värden. **Kraft** är hur lätt man träffar och
**Försvar** hur svår man är att träffa. Varje klass har sina
(`kraft` och `forsvar` i `data/klasser.json`), och varje varelse sina
(`data/monster.json`). Träffchansen är `bas + per_steg × (Kraft −
motståndarens Försvar)` inom `min` och `max` (`traff` i
`data/monster.json`). Föremål som svärdet, skölden och brynjan lägger
till sitt (`kraft` och `forsvar` i `data/foremal.json`). Dina egna värden
står bland tecknen (svärdet för Kraft och skölden för Försvar, gröna när
ett föremål höjer dem)
och på klasskorten; varelsernas ser du aldrig. Panelen Nu säger i ord hur
striden ser ut: "Du träffar lätt · den träffar ibland".

En lång strid blir lättare åt båda hållen. När någon har stridit mot samma
varelse fyra rundor i rad (`trott_efter`) träffar båda 10 procentenheter
lättare för varje runda till (`trott_per_runda`), och den som strider får
en rad om att slagen kommer lättare nu. Ett uppehåll börjar om räkningen.

Du kan också göra något annat medan varelsen står där, men då kanske den
anfaller. Hur ofta beror på dess **lynne** (`lynne`, i procent), så det
lönar sig att lära sig varelserna:

- **vänta** (mellanslag) är att hålla garden: varelsen träffar sämre
  (`garden`), och du slår inte,
- **drick** och **ta** går, men varelsen träffar lättare (`oberedd`),
- **gå** är att fly: varelsen kanske slår mot din rygg innan du är ute.

Står du still utan att välja något hålls ingen garden. Besegrar du en
varelse får du dess guld. Den som bär Myntet med hål gör varelserna mer
lynniga.

Varelserna vandrar också av sig själva. I början av varje runda kan en
varelse gå genom en öppen dörr till ett grannrum, ibland ut i delar av
tornet som ingen har hittat än. Där väntar den tills någon går in. En
varelse som står hos en vandrare stannar och strider, och ingen vandrar
på egen hand in till en vandrare. Portrummen och kammaren går varelserna
aldrig in i. Står du bredvid kan du höra den röra sig genom väggen. Hur
ofta de vandrar står i `vandra_chans` i `data/monster.json`, och en sort
kan ha en egen chans i `vandrar` (benväktaren rör sig nästan aldrig,
gallgasten ofta, ruvaren aldrig).

Varelserna är åtta. Tre är lätta: fladdrarna är svåra att träffa men
tål bara ett slag, fjällhunden anfaller nästan alltid men tål lite, och
ruvaren lämnar aldrig sitt rum och låter en vara men tar tid att fälla och
bär mycket guld. På kartan är varelserna figurer ur Blender
(docs/figurer-ur-blender.md); `modell.storlek` i `data/monster.json`
gör en större eller mindre.

Varelserna sköts alltid av tornet. Den som dör väntar rundan inte på.

Den som dör stannar på kartan och väntar på slutskärmen (sedan
2026-12-14): Nu säger "Du är död och väntar på slutet", och tidigare
rundor går inte att fälla ut. Den döda ser inget om var de andra är och
kan inte avslöja något för de levande. **Din vandring**, rundans kort
runda för runda, står i slutet i den egna boken (Hela vandringen): där
kortet bara säger "−2 liv" säger den vad det kom av ("Pilar ur små hål i
väggen: −2 liv"), vad som dödade en och vilken varelse man fällde. Rundor
där man bara stod kvar slås ihop ("Runda 10–12"), en runda då man satt
fast säger "Du satt fast", och det står när tornet styrde vandraren.

### Rum och fällor

När någon går in i ett nytt rum kan en fälla slå till. Ett tecken i rummet
visar sedan för alla att något har hänt där.

| Fälla           | Vad som händer                                      |
|-----------------|-----------------------------------------------------|
| Fallgaller      | du sitter fast i 2 rundor                           |
| Rasande golv    | 1 skada, du faller ner i källarvalven i 2 rundor och kommer upp högst tre rum bort, bredvid ett rum du har varit i (`kallare_upp_inom` i `fallor.json`); ingen ser var du är |
| Roterande rum   | du kastas ut genom en slumpad öppning               |
| Pilar           | 2 skada                                             |
| Giftig dimma    | 1 skada nu och 1 skada per runda i 2 rundor         |
| Ormgrop         | 2 skada och fast i 1 runda                          |
| Ömsat skinn     | fast i 1 runda                                      |
| Klocka          | solen sjunker 2 extra steg för alla                 |
| Mörker          | lyktan slocknar i 4 rundor; du ser bara ditt eget rum |
| Eko             | alla får veta var du är                             |
| Sur pöl         | en femtedel av guldet fräts bort, inget liv         |
| Tänder          | 1 skada och fast i 1 runda                          |

Du har 7 liv på svårigheten Normal, och klassen kan ge fler (legoknekten
har 8). Den som når noll liv dör. Alla börjar med en dryck, och
Örtkvinnan med två.

**Rummens lek** (`leken.go`, `data/leken.json`, docs/rummens-lek.md):
tornet har ett kort för varje rum utom portarna och kammaren, blandat ur
fröet. När ett rum byggs drar det sitt kort. En varelse står där från
början och syns innan man går in, en fälla slår till på den som går in
först, och resten vänds av den som går in först: mynt (8–22 guld), en
dryck, ett föremål, en hemlig gång eller ingenting. Andelarna står i
`leken.json` som delar av antalet rum: på 9 × 9 är det 15 varelser, 24
fällor, 8 mynt, 5 föremål, 4 drycker och 4 gångar. Leken har också ett av
varje fast kort (`fasta`): källan, kistan med två lås, det lösa fjället,
kartbiten (rummen runt en på den egna kartan), den torra nischen (ett liv
för den som hittade den och väntar där, V), brynstenen (+1 Kraft i fem
rundor), offerskålen (25–35 guld med S, och ett vakna-kort i ormens lek)
och gömstället (S gömmer halva guldet under en lös sten, som bara den som
gömde det kan ta fram; dör hen tar nästa som kliver in det). Resten, 8, är
tomma. På nivå 2 och 3 byts tomma kort i resten av leken mot de mörka
(`morka`): boet, falluckan och handen i väggen (10–20 guld till kammaren),
och den lösa stenen, det kalla guldet, det ömsade skinnet (värmen två rum
längre ut i tre rundor) och det sjunkande ljuset (solen en runda för
alla, aldrig in i de fyra sista); docs/fler-kort-i-leken.md. När ett slag
är slut är det slut. Rummen bredvid portarna drar aldrig en varelse eller
en fälla. Det finns
inget att söka efter. Läget i vandringspanelen säger hur många kort som är
kvar, den som står i samma rum ser vad en annan vände, och Vandrarens bok
har fliken Rummens lek med alla korten och antalen. Den som bär ena delen
av en kombination och vänder ett tomt kort ser nästa kort, och är det den
andra delen tar hen den. En dryck (D) ger tillbaka 2 liv och tar bort gift.

### Föremål

Man bär högst tre föremål (`max_bara` i `data/foremal.json`). De står i
väskan uppe till höger på kartan, under tecknen: en plats för varje
föremål man kan bära, med föremålet som ett litet kort med sin bild, och
under vandringen en streckad ram för varje tom plats. Ett nytt föremål
lyser en stund. Ett klick visar föremålets kort stort, med namnet,
beskrivningen och Kraft eller Försvar. Ett förbannat föremål blir mörkt
med ordet förbannad först när förbannelsen har visat sig, och ett föremål
som vänder efter några rundor har rundorna kvar i hörnet. Alla
föremål verkar av sig själva; man använder dem aldrig. Hittar man ett
när väskan är full blir det kvar i rummet, och den som kommer in där
härnäst tar det. Den som dör tappar sina föremål och sitt guld i rummet.
Den som går in där, eller står kvar där när rundan är slut, tar guldet, och
den döda får i slutet veta om guldet kom ut och med vem. Föremålen följer
inte med till nästa torn. Krönikan berättar vem som hittade vad.

| Föremål | Vad det gör |
|---|---|
| Rep med kroken kvar | faller du genom golvet hamnar du inte i källarvalven (en gång) |
| Fjällamuletten | nästa fälla slår inte till, men tecknet syns (en gång) |
| Extra veke | lyktan tål ett mörker (en gång) |
| Bucklig sköld | Försvar +1, tills den har tagit tre träffar från varelser |
| Rostigt svärd | Kraft +1 |
| Fjällbrynja | Försvar +2, men flyr du ur en strid träffar slaget mot ryggen alltid |
| Väskan med dubbel botten | hälften av det du förlorar när ormen vaknar eller någon river guld är gömt |
| Slagruta | drar nedåt mot en dörr när det ligger guld i rummet bakom den och ingen har öppnat det (åtta gånger) |
| Sövande flöjt | drar du ett kort som väcker ormen får du dra om (en gång) |
| Rökpulver | flyr du ur en strid hinner varelsen inte slå (en gång) |
| Spegelskärva | kliver du in i en fälla ser du den i skärvan i tid och kliver förbi, utom i mörkret (tre gånger) |
| Kastkniv | dyker en varelse upp i ditt rum tar den en skada innan striden börjar (en gång) |
| Gillret | väntar du (V) i ett vanligt rum utan varelse och fälla, med minst två dörrar, gillrar du en fälla där (en gång). Den slår till på nästa som går in men inte på dig; du ser den på kartan och får ett kort med riktningen när den slår igen (`gillret.go`) |
| Timglas av ben | när solen går ner väntar porten en runda till på dig (en gång) |

Förbannade föremål ser värdefulla ut och är värda guld när man kommer ut,
men man märker baksidan först när man bär dem:

| Föremål | Värt | Baksidan |
|---|---|---|
| Den svarta pärlan | 40 | varje näve ur kammaren lägger ett vakna-kort i leken |
| Myntet med hål | 25 | varelserna anfaller oftare |
| Svärdet med rött fäste | 15 | Kraft +2, men varje runda i strid då du inte anfaller tar det ett liv |
| Kronan av rost | 30 | den som står i grannrummet ser dig |

Några föremål har två sidor: de **vänder** när solen har sjunkit en bit,
eller när man har burit dem länge nog ([docs/tva-sidor.md](docs/tva-sidor.md)):

| Föremål | Först | Sedan |
|---|---|---|
| Ormens öga | ormens värme känns två rum längre bort (`varme.go`) | från avslöjandets nivå 3 lägger varje näve ett vakna-kort i leken |
| Ägget | värt 50 guld | efter 12 rundor kläcks det: ett yngel i ditt rum |
| Kniven som minns | Kraft +1 för varje liv den tar, högst +3 | varelserna anfaller oftare, +10 i lynne för varje liv |
| Glödmasken | mörkret biter inte, och varelsen i ditt rum syns tydligt: Kraft +1 mot varelser | efter 10 rundor lockar ljuset, och varelserna i ditt rum anfaller oftare |

Bär man två föremål som hör ihop fogas de ihop till ett nytt, och en
plats i väskan blir ledig. Det går även när väskan är full. Beskrivningarna
antyder vad som passar ihop, utan att säga det. Det som verkar hela
vandringen i delarna verkar vidare, med sina förbannelser
([docs/kombinationer.md](docs/kombinationer.md)):

| Delarna | Blir | Vad det gör |
|---|---|---|
| Myntet med hål + repet | Pendeln | i ett tomt rum svänger den över guld under golvet, 5–10 guld (tre gånger, sedan blir myntet kvar); värd 25, varelserna anfaller oftare som med myntet |
| Spegelskärvan + extra veken | Ljusspegeln | lyktan slocknar inte, och kliver du in i en fälla ser du den i tid och kliver förbi (tre gånger) |
| Fjällamuletten + ormens skinn | Fjällmanteln | varelserna anfaller hälften så ofta när du inte anfaller; värd 30, med skinnets förbannelse |
| Den svarta pärlan + kronan av rost | Kronan med pärlan | värd 100 i stället för 70, med båda förbannelserna |

Namn, texter, hur ofta de dyker upp och hur länge de håller står i
`data/foremal.json`, och hur många föremålskort rummens lek har under
`andelar` → `foremal` i `leken.json`.

Om du laddar om sidan får du tillbaka din vandrare: sidan kommer ihåg namnet
tornet gav dig, i fliken och i webbläsaren. Efter 12 timmar utan spel glöms
namnet, så att varje kväll ger ett nytt.
I lobbyn startar vandringen inte förrän tio sekunder efter att någon har
gått, så att den som laddar om sidan hinner tillbaka.

## Avslöjandet (spoilervarning)

Läs inte det här om du ska spela utan att veta.

Tornet är ormen. Väggarna är dess kropp, valven dess revben, trappan dess
ryggrad, skattkammaren dess mage och porten dess mun. Spelarna upptäcker det
gradvis, i fyra nivåer som följer solen:

| Nivå | När (andel sol kvar) | Text | Bild | Ljud |
|------|----------------------|------|------|------|
| 1 | över 70 % | små konstigheter: varma väggar, söt lukt, fjällformade stenar | vanliga väggar | ett svagt, långsamt dunk |
| 2 | 70–40 % | tornet andas | kritstrecken sväller och krymper | dunket blir ett hjärta |
| 3 | 40–15 % | bevis: revben, kotor, halvt upplösta kvarlevor | väggar som revben, köttfärg, hjärtslag i vågor | snabbare hjärta, kluckande |
| 4 | under 15 % | det sägs nästan rakt ut; porten stänger sig | rött, porten blir en mun med tänder | starkt och snabbt hjärta |

- Varje rum har beskrivningar för alla fyra nivåerna, och spelare som står i
  samma rum kan få olika texter.
- Var fjärde runda, och vid varje nytt steg, får varje spelare en
  ledtråd. Alla drar ur samma texter, var och en ur sin egen lek, så att
  var och en kan förstå hela bilden själv.
- Ledtrådarna dras ur tornets nivå, eller ur vandrarens egen om hen har
  kommit längre: 2 när hen känner värmen från kammaren, 3 i kammaren och 4
  när hen har väckt ormen. Den som går förbi tornets nivå får genast en
  ledtråd (`clueLevelOf` i `reveal.go`, docs/ledtradarna.md).
- Den som har gått i en fälla, mött en varelse eller väckt ormen får en
  ledtråd om just det i stället för en vanlig, när nivån räcker (`upplevt`
  i `avslojande.json`, `livedClue` i `reveal.go`).
- En gång på varje nivå hör varje spelare ett **eko**, en röst från någon
  som gick i tornet förut: på nivå 1 med den första ledtråden och sedan
  när nivån byts (`ekon` och `eko_intro` i `avslojande.json`,
  `dealEchoes` i `reveal.go`). Ekona tog över brevens texter 2026-12-13.
  Ekot kommer också som ett spelkort, som står i Din vandring: Ett eko
  på nivå 1, och Tornet förändras med raden om nivåbytet när nivån byts
  (`kort_eko` och `kort_forandras`).
- Solmätaren har en skåra vid var och en av gränserna (`granser`), och
  skåran tänds när solen har passerat den och tornet har förändrats.
- När spelet är slut säger epilogen rakt ut vad tornet var, och porten
  stängs. Epilogen förklarar också för var och en de fällor och varelser
  hen har mött (gallret som rasade ner var tänderna, de roterande rummen
  tarmarna ...), ormen först och resten i den ordning hen mötte dem
  (`explanations` i `reveal.go`). Det gäller alla, också den som gick ut
  tidigt.

Tornet hade förut en hemlighet att tävla om: ormens namn i tre delar, som
man hittade i tornet och viskade med V för att bli invigd. Den togs bort
2026-12-13 ([docs/utan-hemligheten.md](docs/utan-hemligheten.md)); kvar
är tornet som vaknar.

Varslen, som förrådde ett rum två eller tre steg bort, togs bort
2026-12-16: man vet bara det man ser (docs/bara-det-egna.md).

### Tornet förändras

Tornet förändras:

- Från nivå 3 blir fällorna som hör till ormens kropp vanligare i nya rum:
  det rasande golvet, det roterande rummet, ormgropen och det ömsade
  skinnet (`forandring.fallvikter`).
- På nivå 4 sluter sig portarna en i taget, var tredje runda
  (`port_stangs_var`), först den som ligger längst från vandrarna. Rundan
  innan får alla som är inne en varning. Den sista porten stängs aldrig.
  Kartan visar en stängd port med dörrarna stängda och röda järnband, och
  ingen kommer ut genom den.

Avslöjandet går inte att stänga av (sedan 2026-11-23).

## Utveckla på den egna datorn

Tornen finns bara i molnet; det går inte att spela på ett lokalt nätverk
sedan 2026-12-13 ([docs/utan-spelledare.md](docs/utan-spelledare.md)). För
att prova en ändring utan att pusha till `main` startar `go run .` (eller
`./starta.sh`, som också bygger om kartan när `klient/` har ändrats) en
tornväktare på den egna datorn med sidorna, byggda som för GitHub Pages
(`dev.go`):

```bash
./starta.sh
```

Öppna <http://localhost:8080/>. Introt, salen, Kliv in och tornen
fungerar som på länken, och tornen läser `data/` när de startar, så en
ändring där gäller i nästa torn. Sidorna i `web/` byggs in i programmet,
så efter en ändring där behöver det startas om. Det kräver Go (`brew
install go`). Stäng med Ctrl+C.

Kortare vandringar för den som provar ges till tornen med
`-torn-flaggor`:

```bash
go run . -torn-flaggor "-sol 12 -turtid 5s"
```

Ett bortglömt torn stänger av sig självt:

- efter 10 minuter utan någon ansluten spelare,
- senast när ingen har gjort något på 12 timmar, även om flikar står öppna,
  och
- i lobbyn och slutet när ingen människa har gjort ett drag, tryckt Redo,
  valt klass på 30 minuter, även om förbindelser står öppna.

En minut innan får alla som är anslutna en varning. Tiderna ändras med
`-autostopp`, `-autostopp-max` och `-autostopp-lobby`, och `0` stänger av
regeln.

### Flaggor

Utan läge kör programmet tornväktaren för utveckling (se ovan).

- `-addr 127.0.0.1:8080` adress och port (för ett torn: `unix:/sökväg`)
- `-data data` mapp med datafilerna
- `-torn-flaggor "…"` fler flaggor till tornen, för den som provar, till exempel `"-sol 12 -turtid 3s -min 1"`
- `-sol 0` (till tornen) antal rundor innan solen går ner; `0` är automatiskt efter tornets storlek (40 på 9 × 9, 50 på 11 × 11, 60 på 13 × 13), och två rundor till för varje rum som kammaren ligger längre från en port än mitten gör
- `-turtid 0` (till tornen) längsta tid att välja drag per runda; `0` är automatiskt efter antalet människor (30–40 sekunder)
- `-min 2` (till tornen) minsta antal vandrare för att börja, datorspelare inräknade
- `-fro 0` (till tornen) frö för den första vandringen. Varje vandring skriver sitt frö i terminalen. Startar du med samma frö och vandrarna gör samma drag blir tornet detsamma, rum för rum, så att en konstig vandring kan spelas upp igen. `0` ger ett slumpat frö. En vandring med ett valt frö räknas inte i annalerna
- `-spara-drag fil` (till tornen) sparar varje vandrings drag i filen, så att vandringen kan spelas upp igen; den senaste vandringen skriver över den förra
- `-spela-om fil` spelar vandringen i filen en gång till och säger om det gick likadant (se Spela upp en vandring igen nedan)
- `-autostopp 10m`, `-autostopp-max 12h` och `-autostopp-lobby 30m` när tornen stänger av sig själva (se ovan; `0` = aldrig)
- `-simulera 500` spelar 500 vandringar med bara AI-spelare och skriver hur det gick (se Simulera nedan), med `-ai 4`, `-svarighet normal` och `-sprak sv`
- `-kontrollera` kontrollerar datafilerna och avslutar
- `-sida mapp` skriver sidorna för GitHub Pages till mappen och avslutar. Använd hellre `verktyg/bygg-sida.sh` (se Sidan för GitHub Pages nedan)
- `-moln` kör ett torn åt tornväktaren ([docs/server.md](docs/server.md)): språket läses som JSON på stdin, och tornet skriver en rad `{"t":"redo",…}` när det lyssnar. Används med `-addr unix:/sökväg`
- `-vaktare` kör tornväktaren på servern, som startar tornen i molnläge och skickar `/ormtornet/<kod>/` dit ([docs/server.md](docs/server.md)). Den har egna flaggor: `-origins` (webbplatserna som får använda tornen, standard `https://thohig.github.io`), `-uttag` (mappen för tornens uttag), `-tillstand` (mappen för utfallen och repriserna, standard `STATE_DIRECTORY` från systemd), `-max-torn 20` och `-livslangd 24h` (ett torn stängs senast då), och `-torn-flaggor` och de tre `-autostopp` går vidare till tornen
- `-version` skriver tornets version (början av commiten när det är byggt på GitHub, annars `utveckling`) och avslutar

## Ändra innehåll

Allt innehåll ligger i mappen `data/`. På länken gäller innehållet i
`main` när sidan senast byggdes, så en ändring syns där först efter en
push. På den egna datorn (se Utveckla på den egna datorn) läser varje
nytt torn filerna när det startar.

Tornet kontrollerar filerna när det startar och vägrar starta om något är
fel. Felet står i terminalen med filen och fältet, till exempel ett
felstavat fält, en chans som inte ligger mellan 0 och 1, ett id som finns
två gånger eller en klass i `ai.json` som inte finns i `klasser.json`.
Fält som börjar med `_` är kommentarer och får stå var som helst.

Rum, fällor och varelser har inga namn för spelarna. `namn` står bara i
filerna och i simuleringen. Spelarna får beskrivningen och det de ser och hör, och där en
text behöver nämna något står dess korta beskrivning: `kort` för rummen
("en smal gång under låga valv") och fällorna ("ett galler av spetsiga
järnstänger"), och `kort`, `kort_bestamd` och `kort_igen` för varelserna
("något blekt och mångbent", "det bleka mångbenta", "det mångbenta").
`kort_igen` används i striden från andra rundan. Ett test kräver att alla
har dem på båda språken.

Fällor, varelser, föremål och klasser har ett fält `bild`: motivet på
deras spelkort eller klasskort, ett av dem som `web/kort.js` kan rita. Tornet säger till om
bilden inte finns. `verktyg/kortbilder.html` visar alla motiv; öppna den
med `python3 -m http.server 8095` i repots rot och
<http://localhost:8095/verktyg/kortbilder.html>.

Varelser, fällor, händelser och ormkort har ett fält `bok`: vad de gör
eller hur de är, i ord, för Vandrarens bok (`data/monster.json`,
`data/fallor.json`, `data/handelser.json` och `data/ormen.json`). Tornet
vägrar starta om någon saknar det. Texten får inte nämna namnen eller
säga rakt ut vad tornet är, och inga chanser i siffror. Siffror som skada och
rundor är skrivna i texten, så de ska ändras där när de ändras i fälten.
Föremålen och klasserna visas med sina beskrivningar och behöver inget
`bok`. Se [docs/vandrarens-bok.md](docs/vandrarens-bok.md).

- `texter.json` rum, beskrivningar, allmänna texter och introts väntetid. Varje rumstyp har sin inredning på kartan under `modell.inredning`, med namnen i `klient/src/inredning.ts`
- `fallor.json` regler (liv, drycker, hur länge spåren syns, solen som sjunker fortare när hälften är ute eller döda och hur nära man kommer upp ur källarvalven) och fällor
- `leken.json` rummens lek: andelen av varje slag av kort, guldet på ett myntkort och texterna när ett kort vänds
- `ormen.json` ormkorten, skatten i kammaren och vad som händer när ormen vaknar
- `handelser.json` tornets slumpade händelser och deras spelkort (se
  [docs/handelser.md](docs/handelser.md))
- `monster.json` varelserna (liv, skada, guld, Kraft, Försvar och lynne, hur ofta de vandrar, texter, och modellens färg och storlek på kartan snett ovanifrån) och striderna
- `ai.json` datorspelarnas namn, personligheter och betänketid
- `svarighet.json` förvalen för svårighet (se nedan)
- `klasser.json` klasserna: namn, styrka (på klasskortet), svaghet, liv, drycker, siffror och texter, och figurens färg och storlek på kartan snett ovanifrån
- `foremal.json` föremålen: tecken i väskan, namn, beskrivning, hur ofta, hur länge och texter
- `avslojande.json` nivågränser, ledtrådar, texter vid nivåbyte, ekona, nya
  förklaringar till fällorna, epilogen och hur tornet förändras. Rumsbeskrivningarna för varje
  nivå (`"1"` till `"4"`) ligger i `texter.json`.
- `spelarsidan.json` spelarsidans egna texter: introt, salen och lobbyn, styrningen, panelerna och knapparna, och Vandrarens bok (`bok_*`, med Grundernas avsnitt i ordningen under `bok_grunder`)
- `en/` översättningarna till engelska (se Språk nedan)

### Språk

Tornet kan visas på svenska eller engelska, och varje vandrare ser det på
sitt eget språk, också när två står i samma rum. Introt och salen har
knappen **In English** (**På svenska**) uppe till höger, och inne i tornet
står samma val i frågetecknet. Valet sparas i webbläsaren; utan val blir
det svenska om webbläsarens första språk är svenska, annars engelska
(`PageLang` i `web/app.js`). Byts språket mitt i en vandring står
rumskortet och korten som redan står kvar, och resten kommer på det nya
språket. Salen visar
tornets namn på ens eget språk och det andra svagare under.

Tornet läser datafilerna på båda språken och lägger ihop dem till en Data
där varje text som skiljer sig står på båda språken som en markör
(`tvasprak.go`). Spelets kod använder texterna som vanligt, och språket
väljs för varje mottagare när något skickas. Utfallen och repriserna
sparas med båda språken, och tornväktaren lämnar ut annalerna och en
delad repris på läsarens språk (parametern `sprak`). Simuleringen läser
ett språk (`-sprak`). Bygget lägger spelarsidans texter på båda språken i
`texter/`, med introts rykten.

De svenska filerna är grunden. Översättningen ligger i `data/en/` med samma
filnamn och innehåller bara texter. Siffror och val står bara i de svenska
filerna, så att en ändring av balansen görs på ett ställe. Listor som
klasser, varelser, fällor och svårigheter kopplas ihop med sina id:n:

```json
{ "klasser": [ { "id": "kartritare", "namn": "The Mapmaker" } ] }
```

Det som inte är översatt visas på svenska. Tornet vägrar starta på
engelska om översättningen har ett fält som inte finns på svenska, ett id
som inte finns, ett tal, eller en platshållare som `{namn}` som den
svenska texten inte har. `-kontrollera` skriver hur många texter i varje
fil som är översatta, och ett test kräver att allt är översatt.

Sidorna hämtar sina texter från `/texter/spelarsidan.js?sprak=en` (se
`web/texter.js`), och `/intro` och `/bok` tar samma parameter. HTML:en har bara nycklar
(`data-t="nyckel"`), och skripten skriver texter med `t("nyckel")`. Byts
språket hämtar öppna sidor de nya texterna utan att laddas om.

Undantaget är sidornas titel. Den står som "Ormtornet" redan i HTML:en,
så att en delad länk visar namnet och fliken har ett namn medan sidan
laddar. Sedan byts den mot titeln på tornets språk:

| Sida | Svenska | Engelska |
|---|---|---|
| Spelarsidan | Ormtornet | The Serpent Tower |

Titeln är `sidans_titel` i `data/spelarsidan.json`.


### Svårighet

`svarighet.json` har fyra förval: Lätt, Normal, Svår och Mardröm. Ett förval
kan ändra antal liv (`liv`), andelen fällor (`fallchans`) och varelser
(`varelsechans`) i rummens lek, antalet sovkort (`sovkort`) och
vakna-kort (`vaknakort`) i ormleken, skadan när ormen vaknar (`ormskada`)
och hur stor andel av skatten som går förlorad (`skatt_forlust`). `skada`
läggs till skadan från alla fällor och varelser som skadar (ingen skadar
mindre än 1), och `sol` gångrar solens rundor när solen är automatisk
(1,25 ger 50 rundor i stället för 40). `kammarskatt` gångrar guldet i
varje näve ur skattkammaren. Det som inte
står med i ett förval tas från de andra datafilerna. Normal står därför tom,
och då gäller filerna som de är. `standard` är förvalet som gäller när inget
annat är valt. När vandringen börjar får alla veta svårigheten och hur många
liv de har.

| Förval  | Liv | Fälla | Varelse | Skada | Sol    | Sovkort | Vakna-kort | Ormskada | Förlust | Näven  |
|---------|-----|-------|---------|-------|--------|---------|------------|----------|---------|--------|
| Lätt    | 8   | 35 %  | 12 %    |       | × 1,25 | 17      | 2          | 1        | 35 %    | 15–45  |
| Normal  | 7   | 45 %  | 20 %    |       |        | 13      | 2          | 2        | 50 %    | 15–45  |
| Svår    | 5   | 50 %  | 24 %    |       |        | 11      | 2          | 2        | 60 %    | 19–56  |
| Mardröm | 6   | 60 %  | 30 %    | +1    |        | 9       | 3          | 3        | 75 %    | 23–68  |

För varje fälla kan du ändra namn, vikt (hur ofta den dyker upp), skada,
antal rundor, tecknet på kartan och texterna. Vad fällan gör styrs av dess
`id` i `events.go`. I texterna kan du använda
`{namn}`, `{horn}`, `{riktning}`, `{region}` och `{rum}` där de passar.
Beskrivningarna för rummen ligger under nivåerna `"1"` till `"4"`.

## Struktur

- `main.go` läser flaggorna och startar tornväktaren, ett torn eller ett verktyg
- `dev.go` tornväktaren med sidorna på den egna datorn, för utveckling
- `game.go` tornet, rummen, vandrarna, rundorna och vad var och en ser
- `seed.go` fröet: varje vandrings frö
- `settings.go` tornets inställningar och AI-spelarna som fyller upp
- `klivin.go` tornens fasta inställningar och AI-spelarna som ger plats
- `rosterna.go` rösterna: när vandringen börjar och när en vandring till börjar
- `host.go` sidornas adresser i tornet: `/intro`, `/bok` och `/texter/`
- `activity.go` autostopp för ett bortglömt torn
- `takeover.go` AI tar över en frånvarande vandrare eller en som står still
- `pvp.go` strid mellan vandrare
- `events.go` fällor och drycker
- `leken.go` rummens lek: korten, hur de dras och vänds
- `serpent.go` skattkammaren och ormkorten
- `monster.go` varelser, strider och hur varelserna vandrar
- `reveal.go` avslöjandet: nivåer, ledtrådar och epilog
- `chronicle.go` krönikan över vandringen
- `here.go` rumskortet: rummets beskrivning och vad som finns där, och inträdeskortet
- `sounds.go` spår och ljud från grannrummen
- `summary.go` rundans sammanfattning, raderna på spelkortet
- `spelkort.go` spelkorten: rundans kort i ordning, korten mellan
  rundorna och de stora korten (bilderna i `web/kort.js`)
- `berattelse.go` höjdpunkterna i vandrarnas böcker, titlarna och den
  största stunden i slutet
- `guldbok.go` guldboken: vandrarens bok i slutet, med höjdpunkterna och
  hur hen fick sitt guld
- `vaktare_annaler.go` Tornets annaler: listorna och `GET /ormtornet/annaler`
- `vaktare_repris.go` tornväktarens repriser: `utfall.jsonl`,
  `repriser/<id>.json.gz`, städningen och `GET /ormtornet/repris/<id>`
- `replay.go` reprisen: var alla stod runda för runda, i slutet
- `difficulty.go` förvalen för svårighet
- `classes.go` klasserna och valet av klass
- `items.go` föremålen
- `bok.go` Vandrarens bok: bokens innehåll på `GET /bok`, och som
  `texter/bok.<språk>.json` för salen på Pages
- `items.go` också timglasets runda när solen har gått ner (`portGrace`)
- `varme.go` ormens värme i det egna rummet, och hur AI:n letar efter den
- `lattare.go` händelserna som gör vägen till kammaren lite lättare: källan, fällorna, den varma vägen, gången och varelsen som drar sig undan
- `change.go` tornet som förändras: fällvikterna och portarna som sluter sig
- `ai.go` datorstyrda vandrare, och `ai_lockelse.go` det de hör och går efter
- `data.go` läser in datafilerna
- `validate.go` kontrollerar datafilerna när tornet startar
- `simulate.go` simulerar vandringar med bara AI-spelare (`-simulera`)
- `verktyg/provspelare.mjs` en robot som provspelar som människa över
  websocketen och samlar alla texter (se Provspela med robotar)
- `verktyg/provsammanfattning.mjs` räknar ihop vad provspelarna såg och
  säger vad som aldrig syntes
- `verktyg/textkontroll.mjs` reglerna som märker trasiga texter, och
  `verktyg/textkontroll.prov.mjs` som provar dem
- `verktyg/webbprov.mjs` webbläsarprovet: en kort vandring på två datorer
  i Chromium (se Webbläsarprovet)
- `verktyg/kortbilder.html` visar alla spelkortens och klasskortens bilder
- `lang.go` språken: översättningarna i `data/en/` läggs över de svenska texterna
- `tvasprak.go` varje vandrare sitt språk: datan med båda språken som markörer, och språket som väljs när något skickas
- `web/texter.js` sidornas texter: `t()`, `applyTexts()` och språkbytet
- `ws.go` en liten websocket-implementation utan beroenden
- `sida.go` skriver sidorna för GitHub Pages (`-sida`).
  Det lägger också det som sökmotorer och delade länkar läser sist i
  sidans huvud (`metaTags`): beskrivningen på båda språken
  (`meta_titel` och `meta_beskrivning` i `data/spelarsidan.json`) och
  bilden `web/bilder/delning.png`.
- `verktyg/bygg-sida.sh` bygger allt för GitHub Pages till `sida/`
- `verktyg/rendera-introt.py` bygger introts torn i Blender, sparar det i
  `modeller/intro/tornet.blend` och renderar bilderna i `web/bilder/`:
  `/Applications/Blender.app/Contents/MacOS/Blender --background
  --factory-startup --python verktyg/rendera-introt.py`
  (docs/introt-i-blender.md)
- `verktyg/anpassa-kaykit.py` anpassar KayKit Knight (CC0) till spelets stil
  i Blender, som ett prov; modellen ligger inte i repot (docs/fria-modeller.md)
- `.github/workflows/kontroll.yml` kontrollerar formateringen, testerna och
  skripten vid varje push, och `sida.yml` publicerar på GitHub Pages vid
  varje push till `main`
- `web/` klienten: HTML, CSS och JavaScript utan ramverk
  - `index.html` och `app.js` spelarsidan: introt, salen med lobbyn
    och spelet
  - `natet.js` vägen till tornet i molnet från GitHub Pages och från
    tornväktaren på den egna datorn
  - `salen.js` salen med alla torn i molnet
  - `map.js` räknar ut kartans utsnitt och zoom, så att kartan följer
    rummet vandraren står i. Den skapar kartan snett ovanifrån, eller visar en
    text där WebGL saknas
  - `minikarta.js` minikartan med allt vandraren har upptäckt
  - `repris.js` reprisen på slutskärmen
  - `repris.html` och `repris-sida.js` en delad repris från tornet i
    molnet, på GitHub Pages
  - `bok.js` Vandrarens bok: flikarna och korten
  - `audio.js` allt ljud, skapat med Web Audio API, även stormen i introt,
    och volymen och musiken som spelaren väljer
  - `kort.js` spelkortens och klasskortens bilder, ritade som SVG, och
    minikorten
  - `bilder/` tornet i introt och bakom salen, renderat i Blender av
    `verktyg/rendera-introt.py` (rör dem inte för hand)
  - `style.css` utseendet
  - `ikon.svg`, `ikon.png`, `ikon-32.png` och `favicon.ico` tornets ikon
    i flikarna och på hemskärmen. De små ritas av `verktyg/appikon`
    (`icon_32x32.png`), eftersom Safari inte använder SVG:n
  - `iso/iso.js` kartan snett ovanifrån, byggd från `klient/` (rör den inte
    för hand). Den läser utsnittet från `map.js`
- `klient/` kartan snett ovanifrån i TypeScript med Three.js (se
  [docs/isometrisk.md](docs/isometrisk.md)), byggd med Vite. Kartan är `src/karta.ts` (tornet,
  ljuset, brickorna och ormleken), `src/modeller.ts` (vandrarna,
  varelserna, socklarna och fällorna), `src/inredning.ts` (rummens
  inredning) och `src/krita.ts` (texturerna: sten, murverk, trä, krita och
  korten). Det byggda skriptet `web/iso/iso.js` checkas in, så att
  spelet byggs utan Node. Efter en
  ändring i `klient/src/`:

  ```bash
  cd klient && npm install && npm run bygg
  ```

  `starta.sh` bygger om skriptet av sig själv när källkoden är nyare och
  Node finns.

## Testa lokalt

Starta tornväktaren på den egna datorn (se Utveckla på den egna datorn)
och öppna `http://localhost:8080` i två flikar: den ena startar ett nytt
torn i salen och den andra går in i det. Varje flik i samma webbläsare är
en egen vandrare. För ett snabbt test passar
`go run . -torn-flaggor "-sol 8 -turtid 10s"`.

Spellogiken har tester:

```bash
go test ./...
```

### Sidan för GitHub Pages

Från GitHub Pages ligger tornen på servern, hos tornväktaren
([docs/server.md](docs/server.md), [docs/salen.md](docs/salen.md)).
Sidorna får serverns adress från miljövariabeln `ORMTORNET_MOLN` när de
byggs, och `web/natet.js` skickar tornets `fetch` och WebSocket dit när
länken har `&moln=1`. Utan länk visar introt salen. `go run .` gör
detta av sig självt (dev.go); för hand blir det:

```bash
go run . -vaktare -addr 127.0.0.1:8790 -origins http://localhost:8000
```

```bash
ORMTORNET_MOLN=http://127.0.0.1:8790/ormtornet verktyg/bygg-sida.sh
```

```bash
python3 -m http.server 8000 -d sida
```

Öppna `http://localhost:8000/`. Bygget sätter ett versionsnummer (`?v=`)
på sidornas skript, stilar och bilder, så att en ny version slår igenom på
en gång trots att Pages låter webbläsaren spara filerna en stund.

Vid varje push till `main` bygger GitHub Action `Sida`
(`.github/workflows/sida.yml`) samma sak och publicerar den på GitHub
Pages, på `https://<namn>.github.io/ormtornet/`. Det kräver att repot är
publikt och att Pages är påslaget i repots inställningar (Settings, Pages,
Source: GitHub Actions).

Samma arbetsflöde lägger ut tornväktaren på servern i jobbet
`tornvaktaren`, före sidan, med filerna i `deploy/`
([docs/server.md](docs/server.md), Utläggningen). Jobbet hoppas över så
länge hemligheterna saknas. Misslyckas
utläggningen publiceras sidan inte, utom när arbetsflödet körs för hand
med valet `utan-servern`.

### Spela upp en vandring igen

Tornet skriver ner varje vandrares drag runda för runda, också
AI-spelarnas, så att en vandring kan spelas upp igen på den egna datorn
och samma sak hända (`spelaom.go`):

```bash
go run . -torn-flaggor "-spara-drag /tmp/drag.json"
```

```bash
go run . -spela-om /tmp/drag.json
```

Uppspelningen skriver var varje vandrare står och vad hen väljer varje
runda, och sist om det gick som när vandringen spelades. Den varnar om
tornets version eller reglerna (`version` under `regler`) har ändrats
sedan dess; då kan det gå annorlunda, och det är så man prövar en
rättelse på en vandring som verkligen spelades. I molnet står dragen i
utfallet, och tornväktaren sparar dem i reprisens fil men lämnar inte ut
dem. `-spela-om` läser också en sådan fil, packad eller inte.

AI-spelarna väljer sina drag med en egen slump (`botRng`), skild från
tornets, eftersom de väljer när deras tidtagare går. Tornets slump beror
därför bara på fröet och dragen.

### Simulera

För att se hur siffrorna i `data/` verkar kan tornet spela många
vandringar med bara AI-spelare, utan webbläsare och utan väntetider:

```bash
go run . -simulera 500 -ai 4 -svarighet svar
```

Det tar under en sekund. Utskriften säger hur många som kom ut med och
utan skatt, dog eller blev kvar i mörkret, hur mycket skatt de bar, vad de
dog av, hur ofta ormen vaknade och hur det gick för varje klass.
Inställningarna kommer från `-ai`, `-svarighet`, `-sprak` och `-sol`. Vandringarna får frön i följd
från `-fro`, så samma kommando ger samma resultat, och en enskild vandring
kan köras om med `-simulera 1 -fro` och dess frö.

I simuleringen får AI-spelarna klasserna i tur och ordning i stället för
efter sin personlighet, så att varje klass spelas lika ofta och lika ofta
av varje personlighet. Tabellen Personligheterna visar hur det gick för
den djärva, den försiktiga och plundraren, med andelen som vann (hade
mest skatt av dem som kom ut), guld per vandrare och andelen som nådde
kammaren (tog minst en näve). Tabellen Klasserna
har längst till höger en kolumn per personlighet med andelen som kom ut
med skatt, och två tabeller till visar guld per vandrare och andelen som
vann för varje klass och personlighet. Med `-ai 6` spelar varje
personlighet lika ofta. I riktiga vandringar väljer AI-spelarna
fortfarande efter sin personlighet.

### Provspela med robotar

Simuleringen spelar inne i Go-koden. För att prova det en människa möter,
med anslutningen, lobbyn med önskan, slutet och alla texter, finns en
robot som ansluter som en människa över websocketen:

```bash
go run . -addr 127.0.0.1:8096 -torn-flaggor "-turtid 15s"
```

och i en annan terminal, en robot per spelare:

```bash
ORMTORNET_ANTAL=2 node verktyg/provspelare.mjs 8096 Alva 10 provlogg.txt & ORMTORNET_ANTAL=2 node verktyg/provspelare.mjs 8096 Bertil 10 provlogg.txt & wait
```

Robotarna går in med Kliv in och hamnar i samma torn, och väntar med Redo
tills så många som `ORMTORNET_ANTAL` är där (förval 1); AI-spelare fyller
upp till fyra. Med `ORMTORNET_SPRAK=en` spelar de på engelska. Varje robot
spelar tio vandringar och skriver allt den får till `provlogg.txt`, med
namnet först på varje rad: spelkorten (`▣` med rubriken), rumskortet
(`▢`), beskeden (`»`) och svaren i Nu i vandringspanelen (`…`). Rader som ser trasiga ut
märks med `<<< MISSTÄNKT` och regeln, till exempel en platshållare som
står kvar, "1 rundor", "1 lives", samma ord två gånger eller svenska ord
i en engelsk vandring. Texterna i rundans kort, spelkorten, krönikan och
resten av det tornet skickar kontrolleras också, och en trasig text där
står en gång på en rad som börjar med `MISSTÄNKT`, så att
`grep MISSTÄNKT provlogg.txt` visar allt. Reglerna står i
`verktyg/textkontroll.mjs`; lägg till ett fel i
`verktyg/textkontroll.prov.mjs` när en regel behöver bli skarpare, och kör
`node verktyg/textkontroll.prov.mjs` (det görs också i CI). Resultatet av varje vandring står på en
rad som börjar med `RESULTAT`.

Varje robot har ett **lynne** som avgör hur den spelar: `forsiktig` går ut
tidigt och flyr ur strider, `girig` tar nävar tills ormen nästan vaknar,
`nyfiken` går in i alla okända rum bredvid och går efter allt den hör, `vild` slåss med alla
och drar tillbaka den som gick ut, och `vilsen` går ofta fel. Lynnet står
efter namnet (`Alva:girig`) eller i `ORMTORNET_LYNNE`, och annars lottas
det. Alla lynnen lyssnar: en riktning i det de hör drar dem dit, och det
står på en rad som börjar med `HÖR` (docs/manskliga-provspelare.md).
Med `ORMTORNET_TAKT=manniska` tänker robotarna som människor, oftast 2–8
sekunder och ibland så länge att rundan går ut (`HANN INTE`), och låter
ibland tiden välja klass; förval är den snabba takten. I båda takterna
trycker de ibland fel, mot en vägg, S i ett vanligt rum eller tomhänta mot
porten, eller ändrar sig, på en rad som börjar med `FELSTEG`; raden efter
visar vad tornet svarade.

Med chansen `ORMTORNET_FRANVARO` per vandring (förval 0.3, 0 stänger av)
gör en robot dessutom något som människor gör: står still tills AI:n tar
över och tar sedan tillbaka vandraren (`STILLA`), stänger sidan och
kommer tillbaka efter 10–30 sekunder (`BORTA` och `TILLBAKA`) eller byter
språk mitt i vandringen (`SPRÅK`). I slutet går den ibland Till salen och
kliver in i ett nytt torn (`TILL SALEN`). Med `ORMTORNET_SEN=<sekunder>`
väntar roboten och går sedan in i ett öppet torn i salen där det redan
finns människor, eller kliver in om det inte kommer något inom en minut
(`SEN`). Hinner vandringen börja innan den kommer in, säger tornet att
vandringen redan har börjat, och roboten går tillbaka till salen och letar
igen. En robot som inte har fler i lobbyn blir redo efter 20 sekunder.

Efter varje vandring skriver roboten en rad `SÅG` med spelkorten den
fick, tillstånden, föremålen, om den nådde kammaren och hur det slutade.
Räkna ihop dem efteråt:

```bash
node verktyg/provsammanfattning.mjs provlogg.txt
```

Sammanfattningen säger hur ofta robotarna nådde kammaren, vad de gjorde
som människor och vilka händelser, föremål och spelkort som aldrig
syntes, alltså vad provet inte har provat.
Kräver Node 22 eller senare. Provspelet 2026-11-21
beskrivs i [docs/provspel/provspel-2026-11-21.md](docs/provspel/provspel-2026-11-21.md).

### Molnprovet

`verktyg/molnprov.mjs` öppnar många torn på en tornväktare på samma dator,
låter robotarna spela i dem och mäter minnet och processortiden per torn
([docs/server.md](docs/server.md)):

```bash
go run . -vaktare -addr 127.0.0.1:8790 -origins http://localhost:8000 -torn-flaggor "-turtid 3s -min 1"
```

```bash
node verktyg/molnprov.mjs --torn 20 --ai 7 --vandringar 2
```

Med `--robotar 8 --ai 0` spelar åtta robotar i varje torn, och med
`--klivin 8` kliver åtta robotar dessutom in med Kliv in. Till sist provas
att tornväktaren har sparat repriserna och att annalerna svarar. Robotarnas
loggar hamnar i en tillfällig mapp (eller `--loggar`), och till sist står
antalet vandringar, misstänkta rader och en tabell över minnet. En robot
kan också ansluta till ett torn i molnet för sig, med hela adressen i
stället för porten:
`node verktyg/provspelare.mjs "ws://127.0.0.1:8790/ormtornet/<kod>/ws?nyckel=<nyckel>" Alva 1`.

### Webbläsarprovet

Robotarna ser bara det tornet skickar. Det som går fel på sidan, som ett
minikort som inte går att klicka på eller tangenterna vid dörrarna som
ligger över varandra, hittar webbläsarprovet:

```bash
node verktyg/webbprov.mjs webbprov sv
```

Det bygger och startar tornväktaren på den egna datorn (solen 8 rundor)
och spelar en vandring i två webbläsare samtidigt, en stor dator
(1440 × 900) och en liten (1024 × 700). Den stora startar ett nytt torn i
salen och den lilla går in i det från salen; AI-spelare fyller upp till
fyra. Den stora spelar med piltangenterna och den lilla klickar med musen
på tangenterna vid dörrarna. Under vägen letar det efter

- fel i skripten och i konsolen, och filer som inte går att hämta,
- trasiga texter på sidan (samma regler som robotarna),
- en sida som är bredare än skärmen,
- tangenter vid dörrarna som ligger över varandra, eller som inte går att
  klicka på (med det som låg över, eller varför klicket inte gick),
- ett minikort som inte öppnar kortvisningen, och att mellanslag
  spelar efter att kortvisningen har stängts,
- en omladdning mitt i vandringen som inte berättar rummet igen,
- och vandrare som saknas i resultatet.

Det tar en bild av varje fas i båda webbläsarna (introt, salen, lobbyn,
vandringen, kortvisningen, omladdningen och slutet) och
skriver allt det hittade till `rapport.txt` i mappen (`webbprov/` om
ingen anges; den checkas inte in). Går något inte att klicka på för den
lilla datorn, för att till exempel spelkortet ligger över, står det på en
rad som börjar med `OBS` och säger vad som låg över; det räknas inte som
ett fynd, och provet trycker på tangenten i stället. Ett klick som inte går
igenom på tio sekunder, till exempel på en vandrare på slutskärmen, blir
ett fynd som säger vad som låg över eller varför. Med `en` spelas vandringen på
engelska. Det slutar med 1 om något hittades och tar ett par minuter.
Det körs också vid varje push, som jobbet `webbprov` i Kontroll
(`.github/workflows/kontroll.yml`), och hittar det något sparas bilderna
som artefakten `webbprov` i två veckor.

Provet kräver Go, Node 22 och Playwright med Chromium. Har du inte
Playwright:

```bash
cd klient && npm install --no-save playwright && npx playwright install chromium
```

## Licens

Ormtornet har MIT-licensen ([LICENSE](LICENSE)): koden, texterna i `data/`
och bilderna får användas, ändras och spridas fritt, så länge
upphovsrätten och licenstexten följer med.

Det som kommer från andra har sina egna villkor:

- Kartan använder [three.js](https://threejs.org/) (MIT, Copyright ©
  2010–2026 three.js authors), som är inbyggt i `web/iso/iso.js`.
- Figurerna bygger på modeller från KayKit och Quaternius, som är CC0
  ([docs/fria-modeller.md](docs/fria-modeller.md)).
