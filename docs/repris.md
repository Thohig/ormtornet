# Reprisen

Byggd 2026-11-25, idé 17 i [ideer.md](ideer.md). Allt är byggt.

## Vad den gör

På slutskärmen finns knappen **Visa allas vandring** (förut Se vandringen igen, och Visa kartan bredvid, som togs bort i slutet 2026-12-13)
(och i ett torn i molnet **Dela reprisen**, som ger en länk till reprisen
på sidan `repris.html`, docs/niva4.md). Se vandringen igen öppnar ett
lager över hela sidan med tornet som det blev, platt och vridet som
minikartan, så att norr pekar snett uppåt höger. Reprisen
spelar sig själv, en runda ungefär var 0,65 sekund:

- Allas vägar växer fram runda för runda som linjer i var och ens färg.
  Vägarna går lite vid sidan av rummens mitt, så att två vägar genom
  samma rum syns bredvid varandra.
- Var och en står som en prick där hen är. Den som har kommit ut är en
  ring vid porten, den som har dött ett kryss, och den som blev kvar i
  mörkret eller ligger i valven är blek.
- Under kartan står vandrarna i sin färg med guldet de bar just den
  rundan och hur det har gått (ute, död, kvar i mörkret, i valven).
- Knapparna är Till början, Spela eller Paus och ett reglage för rundan.
  Rundan står till höger: Före vandringen, Runda N och Slutet.
- Ett klick utanför, ✕ eller Escape stänger reprisen.

Rummen är alla som någon har sett, med dörrarna, portarna och kammaren
där den låg i den runda som visas. Har ormen vaknat och kammaren flyttat
har rummet där den låg förut en svag gulaktig kant, och den runda ormen
vaknar blinkar den gamla kammaren till och rundan står som "Runda 17 ·
ormen vaknar" (sedan 2026-12-13, se Kammaren som flyttar nedan). Inget i
reprisen säger något om ormens namn.

## Hur den är byggd

- `replay.go`: tornet skriver ner var alla står när vandringen börjar
  (`replayStart` i `startGame`), efter varje runda (`replayNote` efter
  tornets händelser) och när vandringen tar slut (`replayEnd` i
  `endGame`). Varje steg har rummet, hur det går (`inne`, `ute`, `dod`,
  `forlorad`), guldet och om man ligger i valven.
- Reprisen skickas i tillståndet som `repris` bara när vandringen är
  slut, till alla, och töms med krönikan inför nästa vandring.
- `web/repris.js` ritar den i SVG; stilen står under `#repris` i
  `web/style.css` och texterna under `repris_` i `data/spelarsidan.json`
  och `data/en/spelarsidan.json`.

## Att prova

- Är 0,65 sekund per runda lagom i en lång vandring med 40 rundor?
- Syns vägarna tydligt med åtta vandrare, och går det att följa en?
- Fungerar den på telefonen, där lagret är smalt?

## Kammaren som flyttar (2026-12-13)

*Byggt 2026-12-13, med kanten och "ormen vaknar" i rundan. Ett förslag
efter reprisen `nugd7s8sdzra` (Torn 1, 2026-12-13, frö 665566305).*
Byggt som förslaget säger: `replayChamber`, `replayWake` (anropas i
`wakeSerpent` efter `moveChamber`) och listorna `kammare` och `vaknar`
i `replay.go`; `rp-gammal` och `rp-blink` i `web/repris.js` och
`web/style.css`; `repris_vaknar` på båda språken; testet
`TestReplayChamberMoves`. `vaknar` skrivs också när kammaren inte kunde
flytta. Ritningen provades med en påhittad repris i webbläsaren, och
webbläsarprovet gick igenom. Repriser från före 2026-12-13 ritas som
förut.

### Problemet

Reprisen ritar kammaren där den låg när vandringen tog slut (`K: r.Kind`
i `replayEnd`). När ormen vaknar flyttar kammaren (`moveChamber` i
`serpent.go`), och den gamla blir ett vanligt rum med löst guld. I
reprisen ser det då ut som om ingen var i kammaren förrän den nya
hittades. I `nugd7s8sdzra` tog Runa fem nävar i (5,6) och bar 163 guld,
men (5,6) är grått och det ljusa rummet är (6,3), där Sigge tog sina 96
guld efter uppvaknandet. Reprisen säger alltså fel om vandringens största
stund.

### Förslaget

1. **Kammaren runda för runda.** Tornet skriver ner varje gång kammaren
   flyttar: rundan, den gamla platsen och den nya (`replayChamber` i
   `moveChamber`). Reprisen får en lista `kammare` med platserna och
   rundan de gäller från, till exempel
   `[{"x":5,"y":6,"fran":0},{"x":6,"y":3,"fran":17}]`. Ett rum som ingen
   hade sett när kammaren låg där kommer inte med, som i dag.
2. **Det ljusa rummet följer reglaget.** Kammaren är ljus där den låg i
   den runda som visas. Före uppvaknandet är (5,6) ljust, efter det (6,3).
3. **Den gamla kammaren.** Ett rum där kammaren har legat får en svag
   gulaktig kant efter flytten, så att man ser att det var där den låg.
   Rummet blir inte ljust igen.
4. **Uppvaknandet syns.** Den runda ormen vaknar blinkar den gamla
   kammaren till, och rundan står som "Runda 17 · ormen vaknar" till
   höger. Rummen ritas som förut; inget nytt lager.
5. **Guldet i vägarna.** Inget nytt: guldet under kartan visar redan
   hur mycket var och en bar.

Inget av detta säger något om ormens namn eller att tornet är ormen;
reprisen visas bara i slutet, efter avslöjandet. Kortet Ormen vaknar
finns redan i spelet.

### Vad som ändras

- `replay.go`: `replayView` får `Chambers []replayChamber
  json:"kammare"`, med platsen och rundan. `replayStart` skriver ner
  kammaren som den är, och `moveChamber` lägger till den nya.
- `web/repris.js`: `draw()` väljer kammaren efter `at`, ritar de gamla
  med en egen klass (`rp-gammal`) och skriver "ormen vaknar" i rundan.
  `web/repris-sida.js` och `repris.html` får samma sak, eftersom de
  använder samma ritning.
- `web/style.css`: `rp-gammal` och blinket, avstängt med
  `prefers-reduced-motion`.
- Texterna `repris_vaknar` på båda språken.
- Repriser som redan är sparade har ingen lista `kammare`. Då ritas
  kammaren som i dag, från `k`.
- Tester: en vandring där ormen vaknar ger två platser i rätt runda.
- Prov: reprisen `nugd7s8sdzra` kan inte ritas om (den saknar listan),
  så jag provar med `-fro 665566305` på datorn, eller med en vandring
  där ormen tvingas vakna, och tittar på reprisen i webbläsaren.

### Att bestämma

- Ska den gamla kammaren ha en kant efter flytten, eller bara bli grå
  som i dag? Jag föreslår en svag kant.
- Ska uppvaknandet stå i rundan ("ormen vaknar")? Jag föreslår ja.
