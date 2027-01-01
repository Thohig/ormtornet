# Att göra och idéer

Samlat 2026-11-18 och städat efter provspelen. Städat 2026-12-15, då
frågorna att prova med människor ströks (ägaren bevakar dem själv),
varje punkt utvärderades mot koden och besluten, det inaktuella ströks
och dubbletterna slogs ihop med [ideer.md](ideer.md). Senast städat
2026-12-19: det som har byggts sedan dess ströks, och det som inte går
ihop med att man bara vet det man ser själv
([bara-det-egna.md](bara-det-egna.md), 2026-12-16) står under Valt bort.
Git-historiken har det som ströks. Spelet är en renodlat individuell tävling
([individuell-tavling.md](individuell-tavling.md)). Inget här är
bestämt. Användaren väljer vad som byggs, och förslag tas fram innan
något byggs.

Omdömena står i kursiv efter punkterna: *stort* (behöver ett eget
förslag) eller *tveksam* (liknar något som redan finns).

## Bygg först

Alla sex punkterna från utvärderingen 2026-12-15 byggdes samma dag:
ljudet, `-spela-om`, gillret, de tre lätta varelserna, de två mildare
fällorna och webbläsarprovet i CI ([bygg-forst.md](bygg-forst.md)).
Ingenting nytt står på tur; nästa väljs bland idéerna nedan.

## Att göra

Ett förslag för allt under den här rubriken, i åtta steg, står i
[att-gora-i-steg.md](att-gora-i-steg.md) (2027-01-01).

### Mätningen 2026-12-19

Mätt med regelversion 4, efter bara anfall, de modigare AI-spelarna,
klassen i lobbyn, rummens lek, bara det egna och slagrutan. Kör om med
`go run . -simulera 1000` (och `-ai 6` för sex AI-spelare).

| | 4 AI-spelare, 1000 vandringar | 6 AI-spelare, 3000 vandringar |
|---|---|---|
| Kom ut med skatt | 69 % | 75 % |
| Dog | 17 % | 16 % |
| Blev kvar i mörkret | 12 % | 7 % |
| Nådde kammaren | 29 % | 31 % |
| Skatt hos dem med skatt | 72 | 72 |
| Rundor | 42 | 50 |
| Ormen vaknade | 0,7 | 1,0 |

Klasserna, andel som vann (jämnt vore 25 % med fyra och 17 % med sex):

| Klass | 4 AI-spelare | 6 AI-spelare | Dog (6) |
|---|---|---|---|
| Legoknekten | 30 % | 20 % | 12 % |
| Tjuven | 29 % | 18 % | 13 % |
| Ormtjusaren | 26 % | 18 % | 13 % |
| Pilgrimen | 23 % | 16 % | 14 % |
| Kartritaren | 24 % | 14 % | 23 % |
| Örtkvinnan | 18 % | 15 % | 19 % |

Det mätningen säger:

- Balansen på Normal är som 2026-11-23: 69 % kommer ut med skatt, och 17
  % dör (14 % då). Med 7 liv dör de flesta av varelser; fällorna står för
  några få procent av dödsfallen.
- Nästan var tredje når kammaren, och guldet kommer lika mycket från
  kammaren som från varelserna (31 % var), 20 % ur rummens lek.
- Klasserna vinner 14–20 % med sex AI-spelare (13–21 % den 2026-11-24).
  Legoknekten och Tjuven ligger överst, Kartritaren och Örtkvinnan
  sist. Kartritaren dör oftast (23 %), nästan dubbelt så ofta som
  Legoknekten.
- Den som startar närmast kammaren vinner oftare än den som startar
  längst bort: 32 % mot 20 % med fyra, 21 % mot 12 % med sex. Med sex
  är det som när kammarens plats bestämdes (21 % mot 13 %,
  [ormens-plats.md](ormens-plats.md)).
- Den djärva AI-spelaren dör tre gånger så ofta som de andra (29 % mot 9
  %) men vinner oftast med sex (22 % mot 14 %).

### Justera efter provet

Det här kan bara människor svara på:

- Är 7 liv på Normal lagom, och går någon till kammaren för guldets
  skull?
- Rummen bredvid porterna är utan fällor sedan 2026-11-21. Känns början
  lagom?
- Blir vandringar med AI-spelare fortfarande tama, nu när de når
  kammaren i var tredje vandring ([modigare-ai.md](modigare-ai.md))?

Justerat efter mätningen:

- **Kartritaren och Örtkvinnan** låg sist och dog oftast, och har Kraft
  1 i stället för 0 sedan 2026-12-19
  ([klasserna-efter-matningen.md](klasserna-efter-matningen.md)).
  Tabellerna ovan är från före ändringen. Efter den vinner klasserna
  13–18 % med sex AI-spelare, och Pilgrimen är sist. Är hen för svag
  med människor också?

### Kvar efter buggjakten och mobilvyn

Samlat 2026-12-23, när buggjakten
([provspel-2026-12-22.md](provspel/provspel-2026-12-22.md), del
[2](provspel/provspel-2026-12-22-2.md) och
[3](provspel/provspel-2026-12-22-3.md)) och mobilvyn
([mobilvyn.md](mobilvyn.md)) var klara och låg på main.

Inte provat:

- **Mobilvyn på en riktig telefon och i Safari.** Allt är kört i
  Chromium som härmar en telefon.
- **Pekknapparna** Ta skatt, Bänd, Ta mynten, Göm guld och Dra
  tillbaka kom aldrig upp i en provad vandring.
- **Raden med spelkort som krymper** (`trimRow` i `web/app.js`) är inte
  sedd i en webbläsare för sig. Den vilar på två gröna körningar i
  Kontroll, och felet kom bara ibland.
- **Molnprovet** med 20 torn, och med kliv in mot en full tornväktare.
- **Firefox.** Två saker hänger på webbläsaren: Enter på en knapp med
  fokus, och mellanslag efter ett musklick på en knapp.

Kända småsaker i mobilvyn:

- Två pilar vid dörrarna låg över varandra i en runda i webbläsarprovet
  2027-01-01. Sett en gång, inte undersökt.

Två frågor om hur det ska vara:

- Kortet Dina steg igen visas aldrig i ett torn där alla andra är
  AI-spelare.
- Klasskortet bland tecknen håller tillbaka rundans kort i tolv
  sekunder när man har det stort.

Aldrig belagt i buggjakten:

- Guldljuset där kammaren låg.
- Ljuden som hopar sig efter en omladdning.
- Att tornet verkligen ställer en varelse i rummet med kistan med två
  lås (kartan ställer den bredvid kistan sedan 2026-12-22, provat med
  ett påhittat läge).
- Varför webbläsarprovets tidsberoende kontroller faller när datorn är
  hårt belastad.

### Väntar på ägaren

Inget från steg 9 i [smasakerna.md](smasakerna.md): repot har
MIT-licensen sedan 2026-12-19 (`LICENSE`).

- Se om miljön `tornvaktaren` på GitHub bara tillåter main. Jobbet går
  att starta för hand från vilken gren som helst och lägger då ut den
  grenens tornväktare; skyddet syns inte i repot.
- Kopian av det gamla utläggningsskriptet ligger kvar på servern som
  `/root/ormtornet-deploy.fore-2026-12-23` och kan tas bort.

(De fem gamla grenarna `claude/...` finns inte längre på GitHub; bara
`main` är kvar, kontrollerat 2026-12-19.)

## Kvar från förslagen

Från [slumpade-namn.md](slumpade-namn.md):

- Knappen Nytt namn i lobbyn, som lottar ett nytt namn (steg 3). Valdes
  bort 2026-11-22; i stället glöms namnet efter 12 timmar. Kan tas upp
  igen efter ett provspel. *Vilande.*

Att släppa ett föremål med flit eller byta med en annan vandrare
([historik/foremal-och-hemligheten.md](historik/foremal-och-hemligheten.md))
står nu under idé 8, byteshandel, i [ideer.md](ideer.md).

## Nya idéer

### Spelet

Spelet är sedan 2026-11-24 en individuell tävling. Idéer som bygger på
samarbete (lag, gå tillsammans, spakar och dörrar som samarbete, bonus vid
porten) passar inte längre och står under Valt bort längst ned.

- **Uppdrag:** varje vandrare får ett hemligt mål i lobbyn, till exempel
  "kom ut med kronan" eller "se till att ormen vaknar två gånger", som ger
  extra guld. Passar tävlingen och syns i slutet. *Stort:* mycket text,
  och uppdraget måste synas under vandringen.
- **Tornets vrede:** tornet reagerar på vandrarna. Mycket strid gör
  väggarna "irriterade", med fler fällor och varelser som rör sig. (Hette
  Tornets humör, som idé 3 i [ideer.md](ideer.md), som är något annat:
  ett tema per frö.)

Spelmekaniker (förslag 2026-11-22):

- **Märken på väggen:** var och en kan rita ett av tre märken i rummet:
  fara, skatt eller vägen ut. Den som kommer in efteråt ser det på
  rumskortet och på kartan. I en individuell tävling mest ett sätt att
  lura de andra. Hör ihop med idé 6, falska spår, i
  [ideer.md](ideer.md). Passar bara det egna: man ser märket i rummet
  man står i.
- **Altaret:** offra guld för ett liv eller en handsbredd sol. Ju djupare
  in, desto bättre byte. *Tveksam* sedan 2026-12-19: rummens lek har
  redan källan och den torra nischen (ett liv), offerskålen (guld mot
  ormens sömn) och det sjunkande ljuset (solen). Kvar av idén är att
  betala med guld.

Nya fällor (förslag 2026-11-22). Fällornas verkan styrs av id:t i
`events.go`, så varje ny fälla behöver en rad kod, en kortbild och texter
på båda språken. Den sura pölen och tänderna byggdes 2026-12-15:

- **Den täta dimman** ("en vit dimma som suddar ut"): kartan glömmer de
  två–tre senaste rummen. Den enda fällan som slår mot kartan.
- **Svalget** ("ett golv som lutar inåt"): du glider ett rum närmare
  skattkammaren. *Tveksam:* gör samma sak som händelsen Gången mot
  kammaren.
- **Hjärtslaget** ("ett dovt dunkande"): ormen sover lättare, sömnmätaren
  sjunker ett steg. *Tveksam:* gör samma sak som händelsen Ormen drömmer
  och som offerskålen.

Nya varelser (förslag 2026-11-22). Fladdrarna, fjällhunden och ruvaren
byggdes 2026-12-15. Kvar:

- **Tungan** ("en kluven tunga ur väggen"): liv 3, skada 2, guld 20,
  vandrar aldrig. Går att lägga till med bara data, en form i
  `klient/src/modeller.ts` och en kortbild. *Tveksam:* för lik det långa
  väsande.
- **Tjuvormen** ("en smal, svart orm med guld i munnen"): stjäl 10–20
  guld per träff i stället för liv och flyr; dödar man den får man
  guldet tillbaka. Kräver en ny regel i `monster.go`, men passar ett
  spel om guld. Handen i väggen i rummens lek (2026-12-19) tar också
  guld, men är ett kort och ingen varelse.

Nytt föremål (förslag 2026-11-22):

- **Ormtanden** gör att dina träffar mot varelser tar två liv, tre
  gånger. *Tveksam:* för lik Kniven som minns.

(Chanskorten vid sökning blev rummens lek, som ersätter sökandet sedan
2026-12-15 ([rummens-lek.md](rummens-lek.md),
[fler-kort-i-leken.md](fler-kort-i-leken.md)), och slagrutan byggdes
2026-12-19 i kompassens ställe.)

### Tekniskt

- **Färgblindhet:** ett läge där vandrarna skiljs åt med symboler, inte
  bara färger. Socklarna kan få en initial eller en form. Figurerna
  skiljs i dag bara åt med färg, för upp till åtta vandrare.

## Valt bort

- **Samarbete** (2026-11-24): lag, gå tillsammans, spakar och dörrar som
  kräver två, bonus vid porten när alla kommer ut, och förslaget att vänta
  skulle hjälpa den som står bredvid (garden framför någon, delat byte,
  vakt i kammaren). Spelet blev i stället en renodlat individuell tävling
  ([individuell-tavling.md](individuell-tavling.md)).
- **Ställningen för kvällen** (2026-11-24): poäng över flera torn. Varje
  vandring är en tävling för sig.
- **Kvällens krönika:** samma sak som ställningen för kvällen; se ovan.
- **Loggens tecken efter innehåll:** ⚔, ♪ och ✦ i loggens marginal.
  Loggen togs bort 2026-12-13 ([utan-loggen.md](utan-loggen.md)).
- **Andra kartstilar** (struket 2026-12-15): terminal, ritade rum och
  kartritarens karta var stilar för den platta kartan, som togs bort
  2026-11-22. Kartan är 3D snett ovanifrån
  ([isometrisk.md](isometrisk.md)).

- **Det som hörs i andra rum** (2026-12-19): man vet bara det man ser
  själv sedan 2026-12-16 ([bara-det-egna.md](bara-det-egna.md)), och
  ljuden genom väggarna och varslen är borta. Därför passar de här inte
  längre: **Smyga eller springa** (att springa hördes i hela tornet, och
  måttet `strid_hors_rum` finns inte kvar), fällan **Rösterna** (ett
  falskt ljud från ett grannrum) och **Lögnen**, idé 9 i
  [ideer.md](ideer.md) (ett falskt varsel).

Struket 2026-12-19: att AI-spelarna inte vet om ett ras förrän de har
gått in i rummet. Ingen hör raset längre, så de vet lika mycket som en
människa (`botBlocked` i `ai_lockelse.go`).

Struket som inaktuellt 2026-12-15: att AI-spelarna inte går efter ormens
skinn (händelsen Ömsat skinn finns inte längre) och att webbläsarprovet
två gånger inte nådde sitt torn (2026-11-24, före salen och tornen i
molnet; det har inte hänt sedan).
