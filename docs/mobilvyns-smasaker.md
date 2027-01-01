# Mobilvyns småsaker

Förslag 2027-01-01. Båda stegen byggdes samma dag. Gäller de två kända småsakerna i
[mobilvyn.md](mobilvyn.md): Vandrarens bok nämner tangenter på telefonen,
och spelkortet och pilarna vid dörrarna hamnar på varandra.

## 1. Boken utan tangenter

### Så är det i dag

Tangenterna står på fler ställen än i Grunder:

| Var | Texter | Tangenter |
|---|---|---|
| Grunder | Rundan, Striden, De andra vandrarna, Skatten och ormen | pilarna, mellanslag, S, D, A |
| Rummens lek | Kistan med två lås, Offerskålen, Gömstället, Den torra nischen | S, mellanslag |
| Föremål | Gillret | mellanslag |
| I spelet, inte i boken | två texter om den torra nischen (`data/leken.json`, `data/texter.json`) | mellanslag |

Korten i Rummens lek och Föremål kommer från tornet, som inte vet om den
som läser har en pekskärm.

### Förslaget

Tangenterna samlas på ett ställe, och resten av texterna säger bara vad
man gör:

- **Rundan** räknar upp alla dragen, nu också anfall med A. Den får en
  egen text på en pekskärm (`bok_rundan_pek`): "Tryck på pilen vid en
  dörr för att gå. Knapparna nere till höger är de andra dragen: vänta,
  anfall, drick och ta skatt."
- **Alla andra** texter i tabellen blir av med tangenten, likadant på
  datorn och telefonen: "Anfall är det enda stridsvalet", "Den som bänder
  ensam får upp ett av låsen", "Väntar du där, utan någon varelse i
  rummet, får du ett liv". Gömstället: "Den första som gömmer guld här
  lägger halva sitt guld under stenen".

På datorn står tangenterna kvar i Rundan, i styrningen bakom ? och i
läget när de behövs. Det behövs ingen ny kod i tornet, bara texter på
båda språken och ett val i `ritaGrunder` (`web/bok.js`).

Valdes bort: en pektext för var och en av texterna. Det blir dubbla
texter på två språk att hålla lika, och tornet skulle behöva veta vilken
skärm läsaren har.

## 2. Spelkortet och pilarna

### Så är det i dag

Dokumenten säger att kortet ligger över en pil tills man trycker bort
det. Så är det inte längre: sedan steg 5 (`9dc9a85`) ligger pilarna
överst (`z-index` 6 mot kortets 3). Pilen går alltid att trycka på, men
den täcker en bit av kortets text.

Mätt 2027-01-01 i en vandring med webbläsarprovets telefon (390 × 844),
i de fem rundor där ett kort mättes:

- Kortet är 165 punkter brett och var 221 till 377 punkter högt.
- I en av rundorna, den med det högsta kortet, låg högerpilen helt på
  kortet. Trycket skulle ha träffat pilen.
- En vandring är för lite för att säga hur ofta det händer.

### Förslaget: ett liggande kort på telefonen

På en smal skärm ligger spelkortet ned under tecknen, över hela bredden:
bilden till vänster (omkring 64 punkter), rubriken, texten och rundans
rader till höger. Raderna blir nästan dubbelt så långa, så det högsta
kortet bör bli omkring 160 punkter i stället för 377. Det är en
uppskattning. Det slutar då en bra bit ovanför pilarna i mätningen, där
högerpilen stod 300 punkter under kortets överkant.

- Kortet täcker zoomen och knappen Karta medan det står uppe. De kommer
  tillbaka när det glider undan eller man trycker på det.
- Att det vänds upp, hur länge det står och att ett tryck lägger undan
  det är som i dag. Det stora kortet och datorn ändras inte.
- Pilarna ligger kvar överst, så att en dörr aldrig blir täckt om kortet
  ändå når dit.
- Det är bara stil, i `web/style.css` under `@media (max-width: 700px)`.

Valdes bort:

- **Bara en mindre bild** på dagens kort: sparar omkring 40 punkter,
  och det högsta kortet når ändå pilen.
- **Flytta kartan** åt vänster medan kortet står uppe: kartan skulle
  röra sig fram och tillbaka varje runda.
- **Låta det vara:** pilen går att trycka på, men texten under den går
  inte att läsa utan Tidigare rundor.

## Stegen

Varje steg är en commit, och ägaren provar innan nästa.

1. **Boken** (byggt 2027-01-01): texterna på båda språken, och i
   webbläsarprovet att boken på telefonen inte nämner någon tangent.
2. **Det liggande kortet** (byggt 2027-01-01): stilen, och i webbläsarprovet att kortet och
   en pil inte ligger på varandra. [mobilvyn.md](mobilvyn.md) och
   [att-gora.md](att-gora.md) rättas om vad som ligger överst.

## Så blev kortet

- Minikorten står under bilden, två i bredd, så att de inte gör kortet
  högre. Zoomen, knappen Karta och minikartan göms medan kortet står uppe.
- Mätt i två vandringar med den härmade telefonen: korten var 86 till 200
  punkter höga (de 200 före flytten av minikorten) och slutade minst 50
  punkter ovanför den översta pilen. Ingen pil låg på ett kort.
- Ett påhittat kort med 350 tecken, tre rader och tre minikort är 239
  punkter högt och slutar också ovanför. Med 450 tecken når det 30 punkter
  för långt; då ligger pilen överst och går att trycka på.
