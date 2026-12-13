# Modigare AI-spelare

Förslag 2026-12-13. Inget är byggt. Användaren bad om ett förslag efter
frågan om vilken del av spelet som borde utvecklas härnäst.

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
- På vägen undviker den skadade rum med en känd varelse, om det finns en
  annan väg (`explore` räknar dem i dag bara som återvändsgränder).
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

## Stegen

Inget är byggt.
