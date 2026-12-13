# Modigare AI-spelare

Förslag 2026-12-13, byggt samma dag (Stegen). Användaren bad om ett
förslag efter frågan om vilken del av spelet som borde utvecklas härnäst.

## Varför

Varje torn fylls upp till fyra vandrare med AI-spelare (`klivin.go`).
Med få människor i salen är AI-spelarna ofta hälften av motståndarna
eller fler. Sedan tävlingen om ormens namn togs bort
(utan-hemligheten.md) är guldet det enda att tävla om, och då behöver
motståndarna gå efter det: till kammaren, mot guldet de hör och mot den
som bär mest.

Simuleringen mäter också balansen med AI-spelarna. Spelar de tamt räknas
klassernas styrkor i kammaren och i strid mot vandrare för lågt.

## Läget

En mätversion av simuleringen räknade varje drag AI-spelarna valde
(2000 vandringar, 4 AI-spelare, Normal, 8000 vandrare, 205 579 drag):

| | |
| --- | --- |
| Gå | 65 % av dragen |
| Anfalla varelser | 19 % |
| Söka | 7,6 % |
| Vänta | 2,6 % |
| Ta en näve | 3,1 % |
| Slå andra vandrare | 1,0 % |
| Dra tillbaka | 110 gånger på 2000 vandringar |
| Nävar per vandrare | 0,7 |
| Ormen vaknade | 0,5 gånger per vandring |

Varför AI-spelarna vände hem, första gången:

| Skäl | Vandrare | Av dem utan en enda näve |
| --- | --- | --- |
| Skadad (`ga_hem_vid_liv`) | 4332 | 3919 (90 %) |
| Solen | 1691 | 1183 (70 %) |
| Väskan full (`skatt_mal`) | 833 | 37 (4 %) |

**Det största felet:** mer än hälften vänder hem för att de är skadade,
och nio av tio av dem har aldrig varit i kammaren. Varelserna på vägen
tar några liv, och vid 2–3 liv av 7 går AI:n hem, ofta med tomma
händer. Drycker dricker den redan vid samma gräns, så den som vänder hem
har inga kvar.

**I kammaren:** plundraren tar bara en näve när ormen sover djupast, och
då med chansen 0,3 (`ta_vid_somn` [0.3, 0, 0]). Den går oftare därifrån
(2026 drag) än den tar (635 nävar).

**Det AI:n inte känner till** (handelser.md, Inte byggt):

- Varsel och ledtrådar. `dealOmens` hoppar över AI-spelarna, så de får
  inga varsel alls.
- Guldet ur sprickan, det lösa guldet efter kammaren, skinnet och den
  glömda packningen.
- Klirret och skottpengen: ingen jagar den rike.
- Ormens blick: ingen söker upp någon för att bli av med den.
- Kistan: AI:n bänder upp den om någon står där, men går inte dit.

## Förslaget, i fyra steg

### Steg 1: inte hem med tomma händer

- `ga_hem_vid_liv` gäller fullt bara när väskan har något i sig; utan
  guld är gränsen ett liv lägre, och den som vet var kammaren är och
  har den nära fortsätter dit.
- Ett mått i simuleringen: **Nådde kammaren** (andel vandrare med minst
  en näve), och **Gick hem utan skatt**.

Mål: minst hälften av AI-vandrarna når kammaren på Normal, utan att fler
än en av fem dör.

### Steg 2: kammaren

- Plundraren tar när ormen sover djupt (`ta_vid_somn` [1.0, 0.3, 0.0]).
  Den är en sökare, men den ska inte gå förbi guldet.
- AI:n räknar med hur mycket den bär: den som har lite tar en näve till
  också när ormen rör sig, den som har mycket går.
- Den som bär ormens blick tar inga fler nävar (som i dag) och söker upp
  en annan vandrare för att bli av med den.

### Steg 3: guldet man hör

- AI:n går mot guldet ur sprickan, det lösa guldet och den glömda
  packningen, på samma sätt som mot guldet där någon har dött
  (`botTowardGold`, med `guldlust`).
- Den djärva jagar den som bär mest efter klirret och skottpengen, om
  den har liv och sol (`stridslust`).
- AI:n går till kistan med två lås när den har hört var den står.
- AI:n undviker rasade rum.

### Steg 4: varsel och ledtrådar

- AI-spelarna får varsel som människorna, utan att något syns: guld och
  föremål drar, en varelse eller en fälla stöter bort.
- Breven pekar redan mot kammaren eller närmaste varelse. AI:n kan följa
  dem på samma sätt som ormens andetag (`hasHint`).

## Att mäta

Efter varje steg körs simuleringen med 4 och 6 AI-spelare på Normal och
Svår:

- andelen som når kammaren, går hem utan skatt, dör och blir kvar,
- nävar per vandrare och hur ofta ormen vaknar,
- klassernas andel vinster (balansen 2026-12-13 i utan-hemligheten.md),
- personligheterna: de ska fortfarande skilja sig åt.

Om klasserna glider isär justeras de igen.

## Att bestämma

| Fråga | Förslag |
| --- | --- |
| Hur starka ska AI-spelarna vara? | Som en ganska ny människa: de ska nå kammaren och chansa, men inte spela perfekt. Svårigheten styr fortfarande liv och sol, inte AI:n. |
| Ska AI-spelarna få varsel (steg 4)? | Ja, men sist, och bara om steg 1–3 inte räcker. |
| En fjärde personlighet, den giriga, som går rakt mot kammaren? | Nej, först justeras de tre som finns. |
| Ska fler AI-spelare dö? | Ja, lite. Den dödes guld är ett av spelets bästa kort, och i dag dör 17 %. |

## Vad mätningarna visade i steg 1

Måttet **Nådde kammaren** (andel AI-vandrare med minst en näve) var 23 %
på Normal med fyra AI-spelare. Steg 1 som det föreslogs gav 25 %. För att
se varför provades fler varianter (3000 vandringar var):

| Variant | Nådde kammaren | Dog |
| --- | --- | --- |
| Som förut | 24 % | 17 % |
| Steg 1, tomma händer | 25 % | 16 % |
| Hem först vid 1 liv | 25 % | 27 % |
| Dricker ett liv tidigare | 24 % | 15 % |
| Flyr när två slag kan döda | 26 % | 8 % |
| Vet var kammaren är från början | 27 % | 16 % |
| Vet det och flyr | 27 % | 8 % |

Inte ens en AI-spelare som vet var kammaren ligger från första rundan
når den oftare. Det som stoppar dem är vägen dit: kammaren ligger i snitt
åtta rum bort, dörrarna och återvändsgränderna syns först när man går in,
och liven går åt på vägen, mest i fällorna i okända rum (2,5 per
vandrare, ofta 2 liv var) och i långa strider. En tredjedel kommer in i
kammaren, i snitt runt runda 18, och en tredjedel av dem går därifrån
utan en näve (steg 2).

Målet på hälften går alltså inte att nå med AI:n ensam. Det skulle kräva
att tornet ändras för alla, till exempel färre fällor på vägen in eller
kammaren närmare, och det är en fråga om spelets balans, inte om AI:n.
Att fly oftare halverar dödsfallen men tar bort mycket av den dödes guld
och byggdes inte.

## Stegen

1. Inte hem med tomma händer: den som inte har tagit en näve och bär
   mindre än halva `skatt_mal` går hem ett liv senare, och vid gränsen
   fortsätter den om kammaren eller ormens andetag är högst tre rum bort
   (`botHurt` i `ai.go`). Måttet Nådde kammaren i simuleringen.
   *Byggt 2026-12-13.*
2. Kammaren: plundraren tar när ormen sover djupt (`ta_vid_somn`
   [1.0, 0.3, 0.0]), den som bär mindre än en tredjedel av `skatt_mal`
   chansar som om ormen sov ett steg djupare, och den som bär ormens blick
   som om den sov ett steg lättare (`botTakeChance`). Nådde kammaren
   26 % (plundraren 24 % i stället för 16 %), ormen vaknade 0,7 gånger
   per vandring i stället för 0,5. Att söka upp någon för att bli av med
   blicken byggdes inte: AI:n ser de andra bara i samma rum.
   *Byggt 2026-12-13.*
3. Guldet man hör: AI:n går efter guldet ur sprickan, den glömda
   packningen och kistan med två lås (med `guldlust`), och efter klirret
   från den som bär mest (med `stridslust`, dubbelt när det står ett pris
   på hen). Som med den dödes guld vet den bara tornets del, om den inte
   stod högst två rum bort, och letar i tio rundor. Den minns rasade rum
   den har gått in i väggen av och går runt dem (`ai_lockelse.go`).
   Händelserna är sällsynta, så det märks lite: guld per vandrare 35,7 i
   stället för 35,4, och vandrare som dödar varandra 3 % av dödsfallen i
   stället för 2 %. Det lösa guldet där kammaren låg och skinnet går AI:n
   inte efter: ingen hör var det ligger.
   *Byggt 2026-12-13.*
4. Varsel och brev: AI-spelarna får varsel som människorna och går hellre
   fyra rum längre än in i ett rum där varslet lovar en fälla eller en
   varelse (`omenCost`). Ett brev som pekar mot kammaren ger AI:n samma
   ledtråd som ormens andetag (`letterTarget` i `items.go`). Ingen mätbar
   skillnad i simuleringen (Nådde kammaren 25 %): varslen kommer från
   nivå 2 och bara varannan gång, och de flesta breven pekar mot en
   varelse. Ändringen står kvar, så att AI:n vet lika mycket som en
   människa.
   *Byggt 2026-12-13.*

## Efter alla fyra stegen

Nådde kammaren 26 % (förut 23 %) på Normal med fyra AI-spelare, 14 % på
Svår. Ormen vaknade 0,6 gånger per vandring med fyra och 0,9 med sex.
Klasserna vinner fortfarande lika ofta:

| Klass | 4, Normal | 6, Normal | 4, Svår |
| --- | --- | --- | --- |
| Legoknekten | 28 % | 16 % | 27 % |
| Tjuven | 27 % | 16 % | 24 % |
| Ormtjusaren | 25 % | 15 % | 24 % |
| Pilgrimen | 24 % | 17 % | 28 % |
| Kartritaren | 24 % | 19 % | 20 % |
| Örtkvinnan | 23 % | 18 % | 24 % |

Med fyra 6000 vandringar, med sex 6000 och på Svår 3000. Balansen från
2026-12-13 (utan-hemligheten.md) behövde inte ändras.

Det som återstår är frågan i Vad mätningarna visade: om fler ska nå
kammaren måste vägen dit bli lättare för alla, och det prövas bäst med
människor.

