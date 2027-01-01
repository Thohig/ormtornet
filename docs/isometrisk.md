# Förslag: Tornet snett ovanifrån

Status: förslaget skrevs 2026-11-21. Skisserna visade två alternativ,
platta kritfigurer (A) och 3D-modeller (B). Användaren valde B. Alla fyra
stegen är byggda, och kartan snett ovanifrån är förval sedan 2026-11-21.
Sedan 2026-11-22 är den den enda kartan: den platta kartan i krita och
inställningen Kartan är borttagna. `web/map.js` räknar bara ut utsnittet
och zoomen (teckenförklaringen togs bort 2026-11-22), och där WebGL saknas visar spelarsidan en
text i stället för kartan. Resten av dokumentet beskriver hur det var när
den platta kartan fanns kvar.

Kartan ritas i dag med Canvas 2D i `web/map.js`, rakt ovanifrån, med tecken
i ett rutnät. Förslaget är en ny karta i isometrisk vy, ritad med Three.js
och WebGL (`THREE.WebGLRenderer`), skriven i TypeScript och byggd med Vite.
Vandrarna och varelserna blir enkla 3D-modeller med ljus och skuggor.

## Så ser det ut

- Kameran tittar snett uppifrån med en ortografisk kamera och vrids aldrig.
  Norr pekar upp åt höger, och en kompass står i hörnet. Piltangenterna
  betyder alltid samma sak.
- Golven är skifferplattor. Ett rum ingen har varit i är en svag platta.
- Väggarna är låga, så att ingen figur göms bakom en vägg. Dörrarna är
  luckor mitt på väggen, och portarna har en båge.
- Fällornas märken, kritpilarna och föremålen står i krita på golvet.
  Kammaren har en kritring och en hög av guld med ormen hoprullad på
  (`orm` i `klient/src/modeller.ts`, 2026-11-24).
- Vandrarna är low-poly-figurer i sin färg, med det klassen bär: skölden,
  kartan, staven. Varje klass har en egen kropp (`FORM` i
  `klient/src/modeller.ts`), och alla har ögon och en mantel med kappa i
  vandrarens färg (2026-11-24). De vänder sig och går mellan rummen i
  stället för att hoppa. Sedan 2026-12-16 är klasserna figurer ur
  Blender (`web/iso/modeller/`, docs/figurer-ur-blender.md) med egna
  rörelser, och formerna i kod är borta.
- Figurerna, socklarna och ormen ser målade ut (2026-11-24): en tunn
  mörk kontur, ett mörkt skal bakom varje del (`konturera` i
  `klient/src/modeller.ts`), och en yta där det som vetter uppåt fångar
  ljuset, det som vetter nedåt är mörkare och kanterna mörknar
  (`malad`). Konturen slås av med skuggorna när kartan går trögt
  (`sankKvalitet` i `klient/src/karta.ts`).
- När de har gått klart gör figurerna det de gjorde under rundan:
  utfall, parering, ett kliv åt sidan, på knä för att ta eller söka
  (parering och kliv åt sidan används inte sedan striden fick bara
  anfall 2026-11-24, [bara-anfall.md](bara-anfall.md)),
  huvudet bakåt för att dricka, och ett ryck med en röd ring när de blir
  träffade. Den som slåss vänder sig mot den den slåss med. Tillståndet
  säger det i `gjorde` och `traffad` för vandrarna och varelserna, och
  varelserna som föll under rundan står i `fallna` (`clearMoves` i
  `monster.go`, `nyaRorelser` och `rorelse` i `klient/src/karta.ts`).
- En vandrare som dör faller framåt och blir liggande, grå. Varelserna
  faller var på sitt sätt (`dor` i `klient/src/modeller.ts`): det
  mångbenta viker in benen, det långa sjunker ihop, fjällvakten faller
  baklänges och tappar skölden, den grönaktiga skepnaden stiger och
  bleknar bort och benväsendet rasar till en hög ben. Den som redan låg
  när kartan kom dit ligger bara där. Den egna har en ring på golvet, och draget är en pil vid dörren.
- Varelserna har en modell var. En varelse i `data/` som saknar modell
  visas med sitt tecken.
- Avslöjandet: kritan andas på nivå 2, revben och hjärtslag på nivå 3, och
  på nivå 4 blir väggarna kött och portarna munnar med tänder.

## Det som är bestämt

- Den platta kartan finns kvar. Spelledaren väljer på värdsidan om kartan
  är platt eller snett ovanifrån, och den platta används av sig själv där
  WebGL saknas.
- Spelledarbordet får samma val, eftersom det använder samma `MapView`.
- Den nya kartan har samma gränssnitt som `MapView` (`setup`, `draw`,
  `zoom` och så vidare), så att `app.js` och `bord.js` knappt ändras.
- Teckenförklaringen finns kvar.

## Hur koden byggs

- Källkoden ligger i `klient/`, med TypeScript i `klient/src/`. Vite bygger
  den till ett enda skript, `web/iso/iso.js`, som laddas som de andra
  skripten och nås genom den globala `IsoKarta`.
- Det byggda skriptet checkas in. Då bygger `go build`, `starta.sh` och
  Ormtornet.app spelet utan Node, och Three.js följer med i programmet, så
  tornet fungerar utan internet.
- Node behövs bara för den som ändrar i `klient/`. `starta.sh` bygger om
  skriptet när källkoden är nyare och Node finns.

## Stegen

1. Vite och TypeScript i `klient/`, med bygget till `web/iso/` och
   kopplingen i `starta.sh`. Ingenting ändras på skärmen. **Byggt.**
2. Den isometriska kartan: golv, väggar, dörrar, portar, kammaren och
   kritan på golvet, med enkla figurer för vandrarna och varelserna och
   samma gränssnitt som `MapView`. Valet platt eller snett ovanifrån på
   värdsidan. **Byggt.**
3. Modellerna: vandrarna med klassernas föremål, varelserna, guldet, och
   rörelsen mellan rummen. Ekot och de dolda vandrarnas ringar. **Byggt.**
4. Avslöjandet: nivåerna 2–4, ormens ögon och munnarna. **Byggt.**

Efter varje steg görs en commit, och användaren provar innan nästa steg.

## Så är steg 2 byggt

Sedan 2026-11-22 finns inställningen Kartan och den platta kartan inte
längre.

- Inställningen Kartan (`karta` i inställningarna, `-karta`) är `platt`
  eller `snett`. Först var `platt` förval; när alla stegen var byggda blev
  det `snett`. Den följer
  med tillståndet som `karta`, både till spelarna och spelledarbordet.
- `MapView` i `web/map.js` väljer kartan. Den platta (`FlatMap`) räknar
  alltid ut utsnittet, zoomen och teckenförklaringen, men ritar inget när
  kartan snett ovanifrån visas. Den kartan (`klient/src/karta.ts`) ritar
  på en egen canvas bredvid och läser utsnittet och rummet den följer från
  den platta.
- Kameran står över rummet kartan följer och glider efter när vandraren
  byter rum. Utsnittet är en romb på skärmen, och hörnen skärs av så att
  rummen närmast blir större. Utan någon att följa visas hela utsnittet.
- Vandrarna är en kropp och ett huvud i sin färg, den egna med en ring som
  pulserar. Varelserna står som sitt tecken. Fällornas märken, kritpilarna,
  föremålen och de döda (x) står i krita på golvet, och draget är en pil
  vid dörren som blinkar. Ekot färgar rummets golv.
- Kompassen och pilarna vid kanten kom senare (se Efter stegen nedan).

## Så är steg 3 byggt

- Modellerna står i `klient/src/modeller.ts`. Tillståndet har klassens id
  (`klassId`) för varje vandrare och varelsens id (`typ`) för varje
  varelse, så att modellen hittas oavsett språk.
- Vandrarna har kropp, huvud, armar och ben, i sin färg. Klasserna bär sitt:
  Legoknekten hjälm, sköld och svärd, Tjuven mörk huva, säck och dolk,
  Örtkvinnan stav med en blomma och korg, Kartritaren en kartrulle,
  Ormtjusaren en orm kring halsen och en flöjt, Spårfinnaren hatt och
  käpp, Lyktbäraren en lysande lykta och Pilgrimen bredbrättad hatt och
  stav med kalebass. Utan klasser bär alla en huva. Sedan 2026-12-16 är
  det figurerna ur Blender; tills en har laddats står en kåpa med huva.
- Varelserna: Blekkryparen med sex ben, Ormynglet rest ur dammet,
  Fjällvakten i fjällrustning med sköld och spjut, Gallgasten som en
  genomskinlig grön skepnad i trasor och Benväktaren av ben och revben. En
  ny varelse i `monster.json` utan modell visas med sitt tecken.
- Figurerna står kvar mellan rundorna och går till sin nya plats. Till ett
  rum bredvid går de genom dörren; längre bort, som ur källarvalven, står
  de bara där. De vänder sig åt det håll de går, och benen och armarna
  rör sig. Den som dör lägger sig grå på golvet, med ett x i krita.
- Den egna ringen följer figuren.
- Modellerna står i koden, inte i `data/`. Det går att flytta dem dit
  senare, om de ska kunna ändras utan att bygga om.

## Så är steg 4 byggt

- Utseendet följer avslöjandets nivå med samma färger och takt som den
  platta kartan (`LOOK` i `klient/src/karta.ts` och `web/map.js`).
- Väggarnas färg räknas ut i en shader. På nivå 2 andas kritan; på nivå 3
  och 4 går hjärtslaget som en våg från tornets mitt, två slag tätt efter
  varandra och sedan vila.
- Från nivå 3 mörknar golvet mot kött i takt med slagen, och revben syns
  genom golvet. På nivå 4 är väggarna kött och de öppna portarna munnar med
  tänder som tuggar. När vandringen är slut har munnarna slutit sig.
- Ormen ligger i två varv uppe på guldhögen, så att leken och vandrarnas
  platser runt högen är fria, med huvudet framtill mot kameran. Den andas
  i takt med sömnmätaren för den som står i kammaren (långsamt när den
  sover djupt, snabbare och oroligt när den nästan vaknar) och lugnt för
  andra. När den vaknar reser den huvudet på halsen, öppnar ögonen och
  munnen och smakar luften med tungan, och lägger sig sedan igen, medan
  guldet glöder och kritringen blinkar som förut (2026-11-24; förut
  syntes bara två ögon över guldet).

## Efter stegen

- Kompassen: ett N med en pil åt det håll norr ligger på skärmen.
  Riktningen räknas ut från kamerans vinkel. Den står ovanför zoomen när
  loggen står på kartan. På telefonen står minikartan i dess ställe
  sedan 2026-11-24 ([minikartan.md](minikartan.md)).
- Loggen på kartan (2026-11-22, [historik/frot-och-bredden.md](historik/frot-och-bredden.md)):
  `web/map.js` mäter hur stor del av kartans bredd loggen täcker och ger
  den till kartan (`tackt` i `Val`, `klient/src/typer.ts`). Kameran ritar
  då kartan bredare och flyttar den åt höger, så att utsnittet står i den
  del som syns, och pilarna vid kanten står vid den delens kant.
  På en bred skärm (minst 760 punkter) mäts också spelkortets plats till
  höger (`tacktHoger`, 2026-11-24), så att utsnittet står mellan loggen
  och kortet och kortet inte täcker den egna figuren.
- Zoomen glider (2026-11-22): zoomen i `web/map.js` är ett tal från 0
  (Nära) till 3 (Allt). Hjulet och två fingrar ändrar det gradvis med en
  kort glidning; knapparna och Z går hela nivåer med den långa zoomen.
- Pilarna vid kanten: portarna och kammaren man känner till, och vandrarna
  man ser, får en pil vid kanten med sitt tecken när de ligger utanför
  bilden, bara när kartan följer någon.
- Dörrarna som lyser (2027-01-01): i rummet vandraren står i lyser varje
  öppen dörr och port på golvet (`ritaDorrar` i `klient/src/karta.ts`).
  Skenet ligger i kartan, så figurerna står framför det. Över det ligger
  två lager att trycka på, dörren (`.isodorrar`) och rummet bakom
  (`.isobakom`). Det valda draget lyser i vandrarens färg, och i mörkret
  lyser det svagt och streckat vid varje vägg. Förut stod en tangent med
  pilen vid varje dörr; den täckte rummet och pekade inte åt det håll man
  går på skärmen. Vilken piltangent som går vart står i styrningen.
- Föremålen på figuren: det vandraren bär syns på den egna figuren,
  vid bältet, på bröstet, på ryggen eller på huvudet (`fastPa` i
  `klient/src/modeller.ts`). Andras väskor är hemliga och syns inte, men
  spelledarbordet visade föremålen på alla, tills det togs bort
  2026-11-22. Förbannade föremål ser ut som andra.
- Teckenförklaringen med bilder: med kartan snett ovanifrån stod en liten
  bild av modellen i stället för tecknet (`bild` i `klient/src/karta.ts`).
  Teckenförklaringen och bilderna på krönikans rader togs bort
  2026-11-22; loggen säger i ord vad som finns i rummet (`here.go`).
  `bild` finns kvar i `karta.ts` men används inte.
- Telefoner och svaga enheter: på en pekskärm ritas högst 30 bilder i
  sekunden. Kartan mäter hur lång tid bildrutorna tar, och går det trögt
  (median över 45 ms på en pekskärm, 30 ms annars) slår den av skuggorna
  och ritar med en pixel per punkt. Enheter med högst två kärnor eller 2 GB
  minne börjar så. `?kvalitet=lag` i adressen tvingar fram det. Zoomen Nära
  går lite närmare än förut.
- Modellerna i `data/`: varje klass i `klasser.json` och varelse i
  `monster.json` har `modell` med `farg` (#rrggbb) och `storlek` (0,5–2).
  För en varelse är färgen kroppens, för en klass färgen på det klassen
  bar (sedan figurerna ur Blender, 2026-12-16, är klassens färg bakad i
  figuren och `farg` används inte för klasserna). Formerna står i koden. Ändringar gäller efter Läs om innehållet,
  eftersom färgen och storleken följer med tillståndet. Kontrollen säger
  till om en färg eller storlek är fel. `storlek` är mot de andra figurerna:
  kartan gör alla 1,35 gånger större och socklarna 1,15 (`FIGUR_SKALA` och
  `SOCKEL_SKALA` i `modeller.ts`, 2027-01-01).

## Spelbrädet (2026-11-22)

Kartan fick en mer fantasyaktig stil, som ett spelbräde i fackelsken, i
fem steg. Allt ritas i koden, utan bilder.

1. **Sten och trä.** Golven är huggna stenplattor (`stengolv` i
   `klient/src/krita.ts`), murarna murverk med krön (`murverk`), tjockare
   och lite högre än förut. Murverket läses efter platsen i världen
   (`varldsUv`), så blocken är lika stora på alla murar. Dörrarna har
   dörrposter och en uppslagen trädörr (`tra`). Portarna är portvalv med
   torn, spetsiga tak och trädörrar som står utåt, eller är stängda med
   röda järnband (`portGeometri`, som teckenförklaringen också använder).
2. **Fackelsken.** Varje rum har två facklor på murarna mot kameran, med
   fladdrande lågor och ett sken på golvet. Rummet kartan följer lyses av
   ett varmt punktljus, och resten av tornet blir mörkare med avståndet
   (`dunklaShader`). Utan någon att följa får tornet ett jämnare ljus.
   Ramen runt kartan (`.isoram` i `web/style.css`) är en tunn
   pergamentkant med mörker mot kanterna.
3. **Inredning.** `klient/src/inredning.ts` bygger pelare, en brunn,
   bänkar, ett spjut, ett altare, en spiraltrappa, hyllor, tunnor, säckar,
   lyktor, stenblock, en ässja, ett städ, bokhyllor, ett bord och en hög
   med stenar och ben. Vilken rumstyp som har vad står under
   `modell.inredning` i `data/texter.json`; tillståndet skickar det som
   `in` för varje rum, och kontrollen säger till om ett namn inte finns.
   Det höga står mot norra och västra muren. Sedan 2026-11-25 står allt i
   hörnen mellan vandrarnas åtta platser (`SLOTS` i `karta.ts`) och
   utanför dörröppningarna; förut stod trappan mitt på den första
   platsen.
4. **Miniatyrer och fällor.** Vandrarna och varelserna står på socklar
   (`miniatyr` i `klient/src/modeller.ts`) med en kant i vandrarens färg
   eller mörkröd för varelserna. Den döda läggs ner på sockeln. En fälla
   som har slagit till är en modell (`falla`), och tillståndet säger
   vilken fälla märket hör till (`marki`). Vandrarna står på sina platser
   i rummet (`SLOTS` i `karta.ts`) och varelsen mellan cellerna, snett
   framför mitten (`VARELSE`), så att ingen vandrare står rakt bakom den
   sett från kameran (2026-11-24; förut skymde en hög varelse den första
   vandraren). Plats 4 och 6 står ut mot östra muren, så att den fjärde
   vandraren inte skymmer varelsen eller ormens huvud (2027-01-01).
5. **Brickorna.** Ett nytt rum faller ner som en bricka, vänds i luften och
   landar, och byggs först då (`laggBricka` och `landa` i `karta.ts`). Ett
   nytt torn eller fler än tre rum på en gång läggs utan brickor, liksom
   för den som har bett om mindre rörelse.

## Inte byggt

- Formerna i `data/`: modellernas delar står i `klient/src/modeller.ts`.
  En ny klass eller varelse får en vanlig figur eller sitt tecken tills
  någon bygger en form åt den där, eller en figur ur Blender (`BLENDER`).
