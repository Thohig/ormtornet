# Mobilvyn

Beslutat 2026-12-22: spelet får en vy för en stående telefon, byggd i fem
steg. Mobilversionen som lades ner 2026-12-14
([utan-telefonen.md](utan-telefonen.md), [historik/mobilvyn.md](historik/mobilvyn.md))
byggs inte tillbaka som den var; det här är en ny vy på dagens sida.

## Grundtanken

Samma delar som på datorn, flyttade för en smal skärm (omkring
390 × 844). Reglerna står sist i `web/style.css` under
`@media (max-width: 700px)`, så datorn rörs inte. Det som bara gäller ett
finger (en uppmaning som säger tryck) frågar efter `pointer: coarse`.

## Stegen

Varje steg är en commit, och ägaren provar innan nästa.

1. **Introt, salen och lobbyn.** Byggt 2026-12-22, se nedan.
2. **Spelskärmens layout.** Byggt 2026-12-23, se nedan.
3. **Pekstyrningen.** Större pilar vid dörrarna, tre knappar nere till
   höger (Vänta, Anfall i strid, Drick med en dryck) och två fingrar som
   zoomar. Varningen `telefon_varning` tas bort här, när det går att
   spela med fingret.
4. **Korten, boken och slutet.** Kortvisningen, boken, krönikan,
   guldboken och reprisen på en smal skärm.
5. **Proven.** En telefon i webbläsarprovet, och texterna på båda
   språken.

## Steg 1: introt, salen och lobbyn

- **Språket och ljudet** står på en rad överst, i stället för under
  varandra över rubriken.
- **Introt:** knappen är hög nog för ett finger, och på en pekskärm står
  "tryck för att höra stormen" (`intro_ljud_tryck`, `listenText` i
  `web/app.js`).
- **Salen:** en kolumn. Ett torn man väljer i listan rullas fram, eftersom
  det står under listan (`web/salen.js`).
- **Lobbyn:** den som står i ett torn har lobbyn överst och salens lista
  under. Klasskorten står i två rader om tre, knapparna är stora nog att
  trycka på, och Redo ligger kvar i nederkanten medan man rullar.

Varningen om att spelet fungerar bäst på en dator står kvar till steg 3.

## Steg 2: spelskärmen

- **Översta raden** är en rad: solmätaren, rundan och tiden. Titeln är
  dold.
- **Tecknen** och väskan står som en mörk rad över kartans överkant, med
  frågetecknet sist. Raden mäts (`--hudh`, `measureBars` i `web/app.js`),
  så att det som står under den vet var den slutar.
- **Kartan** fyller resten av skärmen. Zoomen börjar på Nära på en smal
  skärm (`loadLevel` i `web/map.js`), eftersom fem rum i bredd blir för
  små på en stående telefon.
- **Skivan:** vandringspanelen ligger över kartans nederkant. Hopfälld
  visar den nuet och rummets två första rader. Knappen överst på den
  (`#skivknapp`, `setSheet` i `web/app.js`, "mer" och "mindre") drar upp
  den med hela rumskortet, läget och Tidigare rundor, och ett tryck på
  kartan fäller ned den. Tidigare rundor fyller kartan under tecknen.
- **Spelkortet** står uppe till höger under tecknen, ett i taget med
  resten som minikort; raden med flera kort ryms inte.
- **Zoomen** står uppe till vänster under tecknen, med knappen Karta
  (`#miniBtn`) som visar och döljer **minikartan**. Den är dold från
  början på en smal skärm.
- **Tangenterna vid dörrarna** hålls mellan tecknen och skivan
  (`freeBand` i `web/map.js`).
- **Styrningen** bakom frågetecknet öppnas inte av sig själv på en smal
  skärm, eftersom den räknar upp tangenterna.

Kvar till steg 3: pilarna vid dörrarna är små, och vänta, anfall och
drick går inte att välja utan tangentbord.

## Kostnaden

Varje ändring på spelarsidan ska sedan provas på både datorn och
telefonen.
