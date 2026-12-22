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
2. **Spelskärmens layout.** Kartan fyller skärmen, tecknen står på en
   egen rad under översta raden, vandringspanelen är en skiva längst ned
   som dras upp, spelkortet visas ett i taget och minikartan öppnas med
   en knapp.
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

## Kostnaden

Varje ändring på spelarsidan ska sedan provas på både datorn och
telefonen.
