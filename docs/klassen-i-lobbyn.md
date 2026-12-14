# Klassen i lobbyn

Förslag 2026-12-14, beslutat och byggt samma dag: A, med förslagets svar
under Att bestämma (önskningarna syns, lott vid krock, ett val). Se Så
blev det sist.

Användaren vill att vandrarna väljer klass medan de väntar i lobbyn, i
stället för på en egen skärm efter den, och frågade hur det går ihop med
att varje klass bara tas en gång.

## Så är det nu

- När alla är redo i lobbyn börjar fasen **klassvalet** (`klassval`,
  `startChoosing` i `classes.go`) på en egen skärm (`#classscreen`,
  `renderChoose` i `web/app.js`). Sex klasskort vänds upp ett i taget, och
  alla har `klassval_sekunder` (30) på sig.
- Var och en väljer ett kort som ingen annan har tagit (`takenClasses`).
  Med fler vandrare än klasser blir alla lediga igen när de sex är tagna,
  så den sjunde och åttonde väljer fritt (docs/utan-hemligheten.md).
- AI-vandrarna väljer när alla människor har valt (`botsChoose`). Den som
  inte har valt när tiden är slut får en ledig klass av tornet
  (`ensureClasses`, `classRandom`), och inträdeskortet säger det.
- `startGame` tar vandringens frö (`seedWandering`) före `ensureClasses`,
  så de lottade klasserna kommer ur fröet: samma frö och samma val ger
  samma klasser.

Att alla väljer samtidigt under en kort stund är det som gör regeln om en
klass var rättvis. I lobbyn kommer och går folk, och tornet startar först
när alla är redo. Tar man en klass där, tar den som kom först den bästa,
och den som kommer sent får det som blev över.

## Förslaget: en önskan i lobbyn, tornet fördelar vid start

### Det man ser

I lobbyn, till höger i salen, står en rad med de sex klasskorten, små som
föremålen i väskan, under vandrarnas namn. Ett klick visar kortet stort i
kortvisningen med bild, styrka och svaghet, och knappen **Önska**.

- Ens **önskan** står markerad i raden. Man kan byta den, eller ta bort
  den, ända tills vandringen börjar.
- Bredvid varje vandrares namn i lobbyn står hens önskan som ett litet
  klasskort, och på kortet i raden står hur många som önskar det. Då syns
  en krock medan det finns tid: man kan byta, eller stå kvar och chansa.
- Redo kräver ingen önskan.

### När vandringen börjar

När alla är redo går tornet direkt till vandringen. Skärmen för klassvalet
och dess 30 sekunder försvinner. Tornet fördelar klasserna i
`startGame`, efter fröet:

1. Den som ensam har önskat en klass får den.
2. Har flera önskat samma klass avgör **lotten** vem som får den.
3. Den som förlorade lotten, eller inte önskade något, får en klass som
   ingen har fått, lottad. Med fler än sex vandrare blir alla klasser
   lediga igen när de sex är fördelade, som i dag.
4. AI-vandrarna får sina klasser sist, av dem som blev över, efter vad
   deras personlighet helst vill ha (`botChooseClass`).

Lotten dras med tornets slump efter `seedWandering`, som `ensureClasses`
gör i dag. Önskningarna räknas som drag: samma frö och samma önskningar ger
samma klasser.

**Inträdeskortet** säger klassen man fick. Fick man inte sin önskan säger
det varför, i samma ton som när tornet valde åt en i dag (`classRandom`):
"Tjuven gick till Nanna. Tornet gav dig örtkvinnan."

### Det som försvinner

- Fasen `klassval`, skärmen `#classscreen` och `klassval_sekunder`.
- Besked och ljud för klassvalet (`klass_upptagen`, ljudet `val` när
  klassvalet börjar). Ljudet `val` kan i stället höras när man önskar.

Klasskorten (`buildClassCard`) finns kvar: i lobbyns rad, i kortvisningen,
bland tecknen under vandringen och i placeringen.

### Varför önskan och inte först till kvarn

En önskan är inte en plats man har tagit. Den som kommer sent förlorar
inget på det, och den som går ur lobbyn tar inte med sig någon klass. Det
blir ingen kapplöpning när lobbyn öppnar, och regeln om en klass var står
kvar.

## Andra sätt

### B. Samma klass får väljas av flera

Man väljer en klass i lobbyn och har den. Ingen krock och ingen lott.

- Det är enklast att bygga.
- Men om en klass är starkast väljer alla den, och vandringen blir fyra
  likadana vandrare. Klassernas förmågor när två har dem, och texterna
  ("Med dig går tjuven och tjuven"), måste gås igenom.
- Det ändrar regeln i docs/utan-hemligheten.md och bör provas med
  robotarna före.

### C. Först till kvarn i lobbyn

Man tar en klass som ingen har tagit, och den är ens egen direkt; dagens
regel flyttad till lobbyn. Enkelt, men den som kommer först tar den bästa,
och den som lämnar lobbyn släpper sin.

## Att bestämma

- **A, B eller C.** Förslaget är A.
- **Syns önskningarna?** Förslaget är ja, så att krockar syns i tid. Utan
  dem blir det en ren lott, och ingen kan undvika den.
- **Lott eller tid?** Lott vid krock, eller att den som önskade först får
  klassen. Tiden belönar den som kom tidigt, vilket var det som skulle
  undvikas; förslaget är lott.
- **Ett andra val?** Man kunde önska två klasser i ordning, så att den som
  förlorar lotten får sitt andra val. Det gör raden och fördelningen
  krångligare; förslaget är ett val.

## Stegen

En commit för varje, med test:

1. **Tornet.** Meddelandet `onska` och önskan i vandrarens tillstånd
   (med hur många som önskar varje klass), fördelningen i `startGame`
   med lotten efter fröet, och inträdeskortets rad när man inte fick sin
   önskan. Klassvalet finns kvar som förut, så att sidan fungerar.
2. **Lobbyn.** Raden med klasskorten, Önska i kortvisningen och
   önskningarna vid namnen (`renderLobby` i `web/app.js`), med texterna på
   båda språken.
3. **Utan klassvalet.** Lobbyn går direkt till vandringen; fasen
   `klassval`, `#classscreen` och `klassval_sekunder` tas bort, och
   robotarna och webbläsarprovet önskar i lobbyn.
4. **Docs.** README, CLAUDE.md (klassvalet och klasser under Ord, där
   klassvalet flyttar till Borttaget), docs/lobbyn.md och andringar.md.

## Så blev det

Byggt 2026-12-14 i de fyra stegen.

- Lobbyn har en rad med de sex klasskorten under vandrarna
  (`renderLobbyClasses` i `web/app.js`). Ett klick på kortet visar det
  stort i kortvisningen; Önska under kortet gör det till ens önskan, och
  ett klick till tar bort den. Korten visar hur många som önskar dem, och
  vid namnen står vad var och en önskar.
- Tornet tar emot `onska` bara i lobbyn och bara från människor
  (`onskan.go`). När vandringen börjar ger `grantWishes` klasserna efter
  vandringens frö, före `ensureClasses` och AI-spelarnas val.
- Den som förlorade lotten får på inträdeskortet "Tjuven gick till Nanna."
  (`klass_onskan_tagen` i `data/klasser.json`), och den som inte önskade
  något "Du önskade ingen klass. Tornet bestämmer vem du är."
- Fasen `klassval`, `#classscreen`, `klassval_sekunder`,
  `klassval_extra_per_kort` och texterna för klassvalet är borta.
- Robotarna önskar en klass på måfå i lobbyn, och ibland ingen; i
  människotakt står det `KLASS ingen önskan`. Webbläsarprovet låter båda
  önska samma klass, så att lotten avgör.

### Att prova

- Om raden med sex kort är lätt att läsa bredvid rösterna, och om
  önskan vid namnen syns.
- Om lotten känns rättvis när två vill ha samma klass, och om
  inträdeskortets rad räcker för att förstå vad som hände.
