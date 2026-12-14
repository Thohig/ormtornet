# Utan telefonen

Beslutat och byggt 2026-12-14. Användaren lade ner mobilversionen: spelet
görs bara för en dator med tangentbord och mus.

## Det som togs bort

- **Telefonens layout** i `web/style.css`: alla regler för en smal skärm
  (`max-width: 700px`), med kolumnen där kartan, bordet och knapparna stod
  under varandra, vandrarkortet som band i översta raden och spelkortet
  nere till höger.
- **Knapparna under kartan** (`#pad`): pilarna, Vänta, Anfall, Sök, Drick
  och Redo, och läget `touch` i `web/app.js` som visade dem så fort någon
  rörde vid skärmen. Texterna som bara de hade (`knapp_norrut` med flera,
  `tryck_knapp`, `slut_nytt_torn_tryck`, `klassval_tryck_kort`,
  `intro_ljud_tryck`) är borta på båda språken.
- **Boken i översta raden** (`#bokBtn`); boken öppnas med B, i
  styrningen och med knappen i salen och lobbyn.
- **Zoomen Rummet**, nivån närmare än Nära på en smal skärm
  (`web/map.js`), och att två fingrar zoomar.
- **Den stora minikartan**, som ett tryck gjorde stor över kartan
  (`web/minikarta.js`).
- **Pekpilarna** vid dörrarna (`data-pek` i `klient/src/karta.ts`) och
  att kartan ritade högst 30 bilder i sekunden på en pekskärm. Pilarna vid
  dörrarna går fortfarande att klicka på med musen.
- **Telefonen i webbläsarprovet**: provet spelar nu med en stor och en
  liten dator, och den lilla klickar på tangenterna vid dörrarna.
- [historik/mobilvyn.md](historik/mobilvyn.md), förslaget till telefonen,
  ligger i historiken.

## Det som kom till

- **Varningen**: den som öppnar spelet på en pekskärm (`pointer: coarse`)
  får läsa "Ormtornet fungerar bäst på en dator, med tangentbord och mus."
  på introt och i salen (`telefon_varning`, `.telefonvarning`). Spelet
  går fortfarande att öppna, men det finns inga knappar att spela med.

## Det som är kvar

- Regeln för ett lågt fönster (`max-height: 500px`), som gör bordet
  tätare.
- Att kartan sänker kvaliteten när den går trögt, för svaga datorer.

## Att prova

- I det lilla fönstret (1024 × 700) ligger spelkortet och det stora kortet
  ibland över tangenterna vid dörrarna. Piltangenterna fungerar ändå, men
  den som spelar med musen får vänta tills kortet glider undan.
