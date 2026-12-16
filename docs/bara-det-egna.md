# Förslag: bara det egna

Status: byggt 2026-12-16, alla tio steg (provspelet i docs/provspel/provspel-2026-12-16.md).

Spelkorten ska bara handla om det som händer en själv och det man ser i
rummet man står i. Korten som berättar vad som händer i andra delar av
tornet tas bort: ljuden genom väggarna, skriken, att någon går ut och
ledtrådarna om rummen bredvid eller långt bort. Man vet inte vilka av de
andra som lever, har dött eller har gått ut, förrän man ser det själv.

## Varför

- Ett kort om ett rum man inte ser är svårt att förstå. "Åt nordost
  skrapar något" kräver att man vrider kartan i huvudet, och kortet
  försvinner innan man har gjort det.
- Kort om andra tar plats från det man själv gör. Rundans kort ska handla
  om en själv.
- Att inte veta är spännande. Den som tror sig vara ensam kvar kan ha fel,
  och den som går mot porten vet inte om någon har hunnit före. Det passar
  den individuella tävlingen och synligheten: man ser bara sitt eget.
- Slutet blir en större upplösning. Krönikan och guldböckerna berättar
  vem som dog, var och hur, och det har ingen vetat förut.

## Regeln

En vandrare får bara veta något om en annan vandrare, eller om ett annat
rum, när hen ser det själv:

- **Står i samma rum:** man ser varandra, striden, vem som tar en näve i
  kammaren och vem som går ut genom porten (kortet En annan går ut blir
  kvar, men bara för dem i samma rum).
- **Kommer in där någon har dött:** rumskortet säger redan "Här föll
  {namn}" (`har_fall` i `here.go`). Den som står i rummet när någon dör
  får skriket som i dag (`dod_andra`).
- **Annars:** ingenting. Inget kort, inget besked, inget ljud.

Det som händer hela tornet blir kvar, eftersom det händer en själv också:
solen, nivåerna i avslöjandet, en port som sluter sig, uppvaknandet och
tornets händelser som märks överallt (ljuset genom gluggarna, klockan som
stannar, fällorna som somnar eller visar sig).

## Det som tas bort

| Vad | Var | I dag |
|---|---|---|
| Ljud genom väggarna | `hear`, `hearFight`, `hearOthers` i `sounds.go`; fällorna i `events.go`, drycken, porten, varelserna, källarvalven | strid, fällor, drycker, portar och varelser i grannrummen, med riktning; vissa i hela tornet med del av tornet |
| Skriket | `announceDeath` i `guld.go` | alla får veta att någon dog, med namn, och var (riktning eller del av tornet), och om mynt rasslade |
| En annan går ut | `andra_ut` i `game.go` | alla får veta vem som gick ut |
| Det kalla guldet | `kalla_guldet_andra` i `leken.go` | alla hör åt vilket håll mynten låg |
| Ljuden i hela tornet | `soundAll` för död, fallgaller, rasande golv, klocka, eko, gång och skatt | ett ljud för alla |
| Prickarna | `renderCrew` i `web/app.js`, `Status` och `Chosen` i `playerView` | ✕ för död, ◌ för ute, och fylld när någon har valt drag, så att man ser vilka som lever |

Spåren står i rummet man är i (rumskortet), men pekar mot någon man inte
ser. De kan bli kvar eller tas bort, se frågorna.

## Det som behöver ändras

### Prickarna

Prickarna i översta raden säger i dag vem som lever, vem som har dött
och vem som har gått ut, och vem som har valt drag.

**Beslut 2026-12-16: under vandringen står bara den egna pricken.** De
andras prickar syns i lobbyn och i slutet, med namnen, som i dag. Servern
skickar inte heller de andras läge och val under vandringen (`Status` och
`Chosen` i `playerView`), utom för dem man står i samma rum som.

Tiden i översta raden räknar ned som förut. Att rundan slutar när alla
har valt avslöjar lite (går det fort är det få kvar), men inte vem.

### Beskeden

Beskeden om att någon ansluter, lämnar sidan eller tas över av tornet
handlar om människorna, inte vandrarna, men "tornet tar över Sigge" säger
att Sigge lever. Under vandringen säger beskeden bara att någon kom
tillbaka eller lämnade, utan att säga om vandraren lever. I lobbyn och
slutet som i dag.

### Händelserna som säger något om andra

| Händelse | I dag | Förslag |
|---|---|---|
| Tornet drar tillbaka | säger namnet på den som gick ut med mest guld | "en vandrare som gick ut med {guld} guld", utan namn; den sista vet då bara att någon har gått ut |
| Det klirrar | alla hör åt vilket håll den rikaste står | bara den som bär och den bredvid |
| Det klingande guldet | hela tornet hör det | bara den som bär det, och den som möter hen ser det på figuren |
| Den döde vandrar | säger åt vilket håll någon dog | bara för den som står i rummet eller bredvid ("har") |
| Skatan | fågeln flyger åt ett håll, till någon | som i dag: man får ett föremål, inte vems |

### Ormen

Andetagen och näven hörs i dag genom väggarna och från andra delar av
tornet, och de visar vägen till kammaren: genom väggen bredvid kammaren
med riktning (`breathThroughWall` i `serpent.go`), och från nivå 2 för
alla åt vilket håll (`breathForAll`).

**Beslut 2026-12-16: andetagen känns i det egna rummet.** Kortet
Andetagen försvinner. I stället säger rumskortet hur det känns där man
står, utan riktning, starkare ju närmare kammaren:

| Rum från kammaren | Rumskortet |
|---|---|
| 1 (granne) | väggarna är varma, och golvet darrar i takt med något som andas |
| 2 | luften är ljum, och golvet darrar svagt |
| 3, från nivå 2 | en svag värme i stenen |
| längre bort | ingenting |

- Avståndet räknas i rum, rakt över, utan hänsyn till väggar och dörrar,
  som "bredvid" i dag.
- Raden står bland det man ser (eller känner) på rumskortet, varje gång
  man står i rummet. Ändras den medan man står kvar (ormen vaknar och
  kammaren flyttar, eller nivå 2 börjar) står ändringen en stund under,
  som allt annat på rumskortet.
- Man letar alltså genom att gå och känna efter: varmare eller kallare.
  Minikartan minns inte värmen; den som vill komma ihåg får göra det själv.
- I mörkret känns värmen ändå, eftersom den inte ses.
- Ormtjusaren känner värmen ett rum längre bort än de andra.
- Nivå 2 säger inte längre åt vilket håll ormen andas. Nivåns kort kan i
  stället säga att stenen har börjat bli varm längre ut.

Näven (att någon tar guld i kammaren) hörs i dag åt vilket håll. Den tas
bort; bara de i kammaren ser vem som tog.

### Föremålen och klasserna

Några föremål och klasser bygger på det som tas bort:

- **Benluren** tas bort (beslut 2026-12-16): den hör ljud två rum bort,
  och de ljuden finns inte längre (`benlur.go`, `foremal.json` på båda
  språken, boken, bilden i `web/kort.js` och figurens föremål i
  `klient/src/modeller.ts`). Ormens pipa fogas i dag ihop av benluren och
  flöjten. **Pipan tas också bort** (beslut 2026-12-16), och flöjtens text
  om hornet den saknar stryks.
- **Kartritaren** ser alla rum som någon har gått i, alltså var de andra
  har varit. Det är kartan och inte ett kort, men det säger något om de
  andra. Det kan bli kvar som klassens styrka.
- **Varslen** tas bort (beslut 2026-12-16). Från nivå 2 är varannan
  ledtråd i dag ett varsel om ett rum två eller tre steg bort
  (`dealOmens` i `omens.go`). Den blir en vanlig ledtråd, och rummen dras
  ur rummens lek när de byggs som alla andra. AI-spelarna slutar minnas
  varslen (`bot.omens`).

### AI-spelarna

AI:n går mot guldet där någon dog efter skriket (`botTowardGold` i
`guld.go`). Utan skriket vet den inte det, som en människa. Den går dit
bara om den själv har sett rummet. Ljuden används inte av AI:n i övrigt.

### Den döda

Den som dör väntar i dag på kartan till slutet och ser den ändras: varelserna
i de rum hen har gått igenom, solen och portarna som sluter sig.

**Beslut 2026-12-16: den döda ser ingenting av kartan.** När dödskortet
har visats blir kartan mörk, utan rum, figurer, minikarta, tecken eller
sol. Kvar står dödskortet, Din vandring och tiden, tills slutet kommer
och krönikan visas för alla. Servern skickar inga rum, varelser eller
vandrare till den döda under vandringen (`stateFor` i `game.go`), så
att inget går att läsa ut ur tillståndet heller.

### Krönikan och slutet

Ingenting ändras. I slutet ser alla allt: krönikan, guldböckerna och
reprisen. Det blir där man får veta vad som hände de andra.

## Rum man inte har varit i

Tillägg 2026-12-16: allt som ger kunskap om ett rum man inte har varit i
revideras, inte bara korten. En vandrare vet bara det som finns i rummet
hen står i och det hen minns från rummen hen har gått igenom. Det som
pekar eller ser in i andra rum får en ny verkan som handlar om det egna
rummet. Värmen från ormen (avsnittet Ormen) är det enda som säger något
om var något ligger, och den känns där man står.

### Klasserna

| Klass | I dag | Förslag |
|---|---|---|
| Kartritaren | ser genom dörrarna in i rummen bredvid och om en fälla väntar där (`seesDanger`), ser alla rum som någon har hittat och var någon har dött (`knowsRoom`, `Fell`) | **ser det dolda i sitt eget rum** (beslut 2026-12-16): hittar en hemlig gång i ett nytt rum oftare (en egen chans, utöver rummens lek), och ser dörrarna i sitt rum också i mörker. Svagheten (slaget i ryggen) blir kvar. |
| Ormtjusaren | ser i kammaren hur många vakna-kort som är kvar | som i dag, och **känner värmen ett rum längre bort** än de andra |
| Pilgrimen | ledtrådar och varsel dubbelt så ofta | ledtrådar dubbelt så ofta (varslen finns inte längre) |

Legoknekten, Tjuven och Örtkvinnan ger ingen kunskap om andra rum.

### Föremålen

| Föremål | I dag | Förslag |
|---|---|---|
| Kompass utan nord | pekar mot närmaste öppna port, också en man aldrig har sett | **pekar mot porten du kom in genom**, och mot närmaste port du har sett när den har slutit sig |
| Pendeln | drar mot närmaste guld på ett golv var som helst | **svänger över dolt guld i rummet du står i**: i ett tomt rum hittar du 5–10 guld, tre gånger |
| Ormens öga | pekar mot kammaren | **värmen känns två rum längre bort** så länge du bär det; baksidan (varje näve väcker ormen mer) som i dag |
| Spegelskärvan | visar ett rum bakom dörrarna i ett nytt rum, tre gånger | **visar fällan i tid** (beslut 2026-12-16): kliver du in i en fälla ser du den i skärvan och kliver förbi, tre gånger |
| Ljusspegeln | lyktan slocknar inte, och skärvan visar två rum, tre gånger | lyktan slocknar inte, och skärvan som ovan |
| Glödmasken | mörkret biter inte, och du ser varelser i rummen bredvid; baksidan: den bredvid ser dig | mörkret biter inte, och **varelsen i ditt rum syns tydligt: Kraft +1 mot varelser**; baksidan: ljuset lockar, och varelserna i ditt rum anfaller oftare |
| Benluren | hör ljud två rum bort | tas bort (beslut ovan) |

Spegelskärvan och fjällamuletten gör då nästan samma sak. Amuletten tar
nästa fälla en gång; skärvan tre fällor men bara i nya rum. Den skillnaden
kan räcka, eller skärvan får en annan verkan.

### Händelserna

| Händelse | I dag | Förslag |
|---|---|---|
| Fällorna visar sig | tecknen på fällorna i rummen bakom ens dörrar, och rummen kommer med på kartan | **nästa fälla var och en kliver in i syns i tid**, och man kliver förbi |
| Den varma vägen | före nivå 2 känner alla värmen åt det håll kammaren ligger | **värmen känns två rum längre bort** i några rundor, utan riktning |
| Gången mot kammaren | en vägg glider undan i ens rum mot kammaren; de andra hör åt vilket håll | som i dag för den som står där; de andra hör inget |
| Ett ras | de andra hör åt vilket håll taket rasade | bara den som drabbas vet; rummet står som rasat på kartan för den som har varit där |
| Väggen faller | en vägg mellan två vandrare rasar, och båda vet åt vilket håll den andra står | **tas bort** (beslut 2026-12-16): den finns för att två ska hitta varandra |
| Det klirrar, Det klingande guldet, Den döde vandrar, Tornet drar tillbaka | se Händelserna som säger något om andra | som där |

Golvet vrider sig, Varelsen drar sig undan och tornets händelser som
märks överallt ger ingen kunskap om ett visst rum och blir kvar.

### Inträdeskortet

Inträdeskortet säger i dag vilka portar man hör de andra gå in genom
(`atTheGate` i `here.go`). Det tas bort: man vet bara sin egen port.

### Ledtrådarna

Avslöjandets ledtrådar handlar om tornet, inte om ett visst rum ("Väggarna
är varma, och varmare ju längre in du går"). De blir kvar.

## Steg

| Steg | Vad |
|---|---|
| 1 | Skriket, En annan går ut och ljuden i hela tornet bara för dem i samma rum, och den döda utan karta |
| 2 | Ljud genom väggarna och det kalla guldets riktning borta |
| 3 | Prickarna och beskeden visar bara det man vet |
| 4 | Händelserna: Tornet drar tillbaka utan namn, klirrandet, det klingande guldet och den döde |
| 5 | Ormen: värmen på rumskortet i stället för andetagen, och näven bara i kammaren |
| 6 | Varslen borta, benluren, och texterna i boken som säger att man hör |
| 7 | Kartritaren, Ormtjusaren och Pilgrimen |
| 8 | Föremålen: kompassen, pendeln, ormens öga, spegelskärvan, ljusspegeln och glödmasken |
| 9 | Händelserna och inträdeskortet |
| 10 | Proven (robotarna och webbläsarprovet) och ett provspel |

Varje steg ändrar texter på båda språken och boken där den beskriver det
som försvinner.

## Besluten

Allt i förslaget är bestämt 2026-12-16:

1. Ormens andetag känns som värme i det egna rummet.
2. Spåren i rummet blir kvar.
3. Varslen tas bort.
4. Benluren tas bort, och ormens pipa med den.
5. Under vandringen står bara den egna pricken.
6. Kartritaren ser det dolda i sitt eget rum.
7. Spegelskärvan visar fällan i tid.
8. Väggen faller tas bort.
9. Den döda ser ingenting av kartan.
