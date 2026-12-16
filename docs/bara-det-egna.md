# Förslag: bara det egna

Status: förslag 2026-12-16. Inget är byggt.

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
  flöjten, och flöjtens text säger att tonerna "saknade ett horn". Pipan
  behöver en annan del, eller tas bort med benluren, se frågorna.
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

### Krönikan och slutet

Ingenting ändras. I slutet ser alla allt: krönikan, guldböckerna och
reprisen. Det blir där man får veta vad som hände de andra.

## Steg

| Steg | Vad |
|---|---|
| 1 | Skriket, En annan går ut och ljuden i hela tornet bara för dem i samma rum |
| 2 | Ljud genom väggarna och det kalla guldets riktning borta |
| 3 | Prickarna och beskeden visar bara det man vet |
| 4 | Händelserna: Tornet drar tillbaka utan namn, klirrandet, det klingande guldet och den döde |
| 5 | Ormen: värmen på rumskortet i stället för andetagen, och näven bara i kammaren |
| 6 | Varslen borta, benluren, och texterna i boken som säger att man hör |
| 7 | Proven (robotarna och webbläsarprovet) och ett provspel |

Varje steg ändrar texter på båda språken och boken där den beskriver det
som försvinner.

## Att bestämma

1. ~~Ormens andetag~~: bestämt, de känns i det egna rummet.
2. ~~Spåren i rummet~~: bestämt, de blir kvar. De står i rummet man är
   i och säger att någon har varit där, inte vem eller hur det gick.
3. ~~Varslen~~: bestämt, de tas bort.
4. ~~Benluren~~: bestämt, den tas bort.
5. ~~Prickarna~~: bestämt, bara den egna under vandringen.
6. Ormens pipa: av flöjten och ett annat föremål, eller bort med
   benluren?
