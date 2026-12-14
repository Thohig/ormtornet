# Introt i Blender

Förslag 2026-12-14, byggt samma dag i fem steg. Se Så blev det sist.

Användaren frågade om introt går att förbättra med Blender. Det här är ett
eget, litet förslag bredvid [blender.md](blender.md), som gäller kartans
figurer och väntar på svar. Introt behöver inget av kartans laddning av
modeller: det blir bilder, inte 3D på sidan.

## Så är det nu

- Scenen är en SVG i `#scene` i `web/index.html`, 680 × 300 i
  `#intro` mitt på sidan: stjärnorna, solen med sina band, två lager moln
  som glider (`#clouds .far` och `.near`), horisonten, skuggan, tornet
  med tinnarna, fjällen (`#scales`), ögat (`#eye`, som blinkar) och
  porten.
- Regnet ritas på en canvas över hela sidan (`#rain`), och blixten är
  ett lager med en ljus himmel (`#flash`) som blinkar i några steg
  (`flash` i `Intro`, `web/app.js`). Under blixten får scenen klassen
  `lit`, och tornet blir en mörk siluett mot den ljusa himlen
  (`#scene.lit` i `web/style.css`).
- Med `prefers-reduced-motion` står regnet still och blixten tonas i
  stället för att blinka.
- Salen har ett eget torn, en SVG med lyktorna (`lobbyScene` i
  `web/app.js`), och boken och spelkorten är platta, tecknade bilder i
  jordfärger (`web/kort.js`).

Allt är platta former. Tornet har ingen form, inget ljus och ingen
skugga, och blixten lyser upp himlen men inte tornet.

## Förslaget: renderade lager under det som rör sig

Tornet i stormen modelleras i Blender och renderas till några få
stillbilder, som ersätter de platta formerna i scenen. Det som rör sig
ligger kvar i kod ovanpå, så att scenen lever som i dag.

**Lagren**, nerifrån och upp:

1. **Himlen och tornet i skymningen** (`intro-skymning.webp`): solen
   som går ned bakom tornet, horisonten och tornet med tinnar, murverk och
   porten, i ljuset från solen. Ingen regn och inga moln i bilden.
2. **Tornet i blixten** (`intro-blixt.webp`): samma bild med samma
   kamera, men med ett starkt, kallt ljus snett ovanifrån, så att murarna
   får skarpa skuggor och tornet syns i en blink. Den tonas in i stället
   för klassen `lit` när `flash` blinkar och ut igen efteråt.
3. **Fjällen och ögat** (`intro-fjall.webp`, med genomskinlighet):
   samma kamera, bara fjällen som ett svagt mönster i muren och ögat.
   Lagret står nästan osynligt och syns tydligare i blixten, och ögat
   kan blinka som i dag (ett eget litet lager, eller ögat kvar i SVG
   ovanpå). Antydan får inte bli tydligare än i dag: tornet ska inte se
   ut som en orm förrän i slutet.
4. **Molnen, regnet och blixtens himmel** som i dag, i kod.

Bilderna renderas i 1360 × 600 (dubbla scenens mått, för skarpa skärmar)
och sparas som WebP. Två hela bilder och ett lager blir ungefär 150–400 kB
tillsammans.

**Laddningen:** SVG:n står kvar som den är och visas först. När bilderna
har laddats tonas de in bakom SVG:ns moln, och SVG:ns torn och sol göms.
Den som har en långsam förbindelse ser alltså introt som i dag, och ingen
väntar på bilderna.

**Stilen:** renderingen ska se ut som samma spel som korten och salen,
inte som ett foto. Det betyder få färger (jordfärgerna, tornets
sandsten, den orange solen och blixtens kalla blå), platt eller
stegvis skuggning (Blenders Toon-shader eller färgbanden från
`ColorRamp`) och gärna en tecknad kontur med Freestyle. Det första provet
får avgöra hur långt från dagens platta SVG det kan gå.

**Salen:** samma modell kan renderas en gång till, i mörkare skymning och
utan blixten, och stå bakom salen i stället för SVG:ns torn i
`lobbyScene`. Lyktorna ligger kvar i SVG ovanpå, där de tänds när
vandrarna är redo. Då är introts torn och salens torn samma torn. Det är
ett eget steg, och [salen-och-lobbyn.md](salen-och-lobbyn.md) behöver
inte ändras för det.

## Andra sätt

- **En renderad film som går runt.** Mest stämning: molnen, regnet och
  ljuset i samma bild. Men den blir flera MB, blixtarna går inte att
  hålla i takt med åskan i `web/audio.js`, och språkvalet och texten
  måste ändå ligga ovanpå. Den går inte heller att visa stilla för den
  som har valt mindre rörelse.
- **Tornet i 3D på sidan** med Three.js och en `.glb`, som kartan.
  Kameran kunde glida runt tornet, men WebGL måste startas redan på
  första sidan, och den som bara läser introt laddar mest och väntar
  längst. Introt vinner inte så mycket på att kunna röra kameran.

## Filerna

- Källfilen `modeller/intro/tornet.blend`, incheckad. Den är troligen
  under 1 MB. Mappen `modeller/` är den som [blender.md](blender.md)
  föreslår för figurerna.
- Ett skript, `verktyg/rendera-introt.py`, som Blender kör i bakgrunden
  och som renderar alla lager med rätt kamera och storlek:

  ```bash
  /Applications/Blender.app/Contents/MacOS/Blender --background modeller/intro/tornet.blend --python verktyg/rendera-introt.py
  ```

- Bilderna i `web/bilder/`, incheckade, så att Go bäddar in dem och Pages
  lägger ut dem utan något nytt steg i bygget. Bara den som ändrar
  tornet behöver Blender.

## Vad Claude kan göra

Genom Blender-verktygen kan Claude bygga ett första tornet: kroppen,
tinnarna, porten, murverket, solen och ljuset, kameran och
renderingen, och visa bilderna här. Det räcker för att se om stilen
passar. Formen och ljuset blir bäst om du sedan justerar dem i Blender;
Claude kan läsa av filen igen efter dina ändringar och rendera om.

## Att bestämma

| Fråga | Förslag |
|---|---|
| Ska introt få renderade bilder? | Ja, som lager under molnen och regnet |
| Vilka lager? | Skymningen, blixten och fjällen med ögat |
| Stilen? | Toon-skuggning med få färger och en tecknad kontur; det första provet avgör |
| Ska salen få samma torn? | Ja, men i ett eget steg efter introt |
| Var ligger filerna? | `modeller/intro/tornet.blend` och `web/bilder/intro-*.webp`, incheckade |
| Vem modellerar? | Claude gör utkastet, du justerar det |

## Stegen

En commit för varje, och du provar innan nästa:

1. **Provet.** Tornet modelleras i Blender och renderas i skymningen och
   i blixten. Bilderna visas här, inget i spelet ändras. Du avgör om
   stilen passar.
2. **Introt.** Lagren i `#scene`, blixten som byter bild, laddningen med
   SVG:n som reserv, och mindre rörelse. Webbläsarprovet tar bilden av
   introt som förut.
3. **Fjällen och ögat** som eget lager, med blinkningen.
4. **Salen.** Tornet i mörkare skymning bakom salen, med lyktorna kvar i
   SVG.
5. **Dokumenten.** README, andringar.md och Så blev det här.

## Provet

Gjort 2026-12-14 med `verktyg/rendera-introt.py`, som bygger hela scenen
från grunden i Blender 5.3.1 och sparar den i
`modeller/intro/tornet.blend`. Blender kördes i bakgrunden; MCP-tillägget
behövdes inte.

- Tornet är fyrkantigt och vridet 28°, så att två sidor syns, med en list
  och tinnar, en port i ett valv och fem skottgluggar. Murverket är ett
  tegelmönster i sandsten med fogar.
- Skuggningen går i tre fasta steg (Shader to RGB och en ColorRamp), och
  Freestyle ritar en mörk kontur bara runt tornet.
- **Skymningen:** solen med sina band bakom tornet till höger, ett lågt,
  varmt ljus från vänster som lyser upp ena sidan och kastar en lång
  skugga, och den andra sidan i skugga.
- **Blixten:** ljus, kall himmel, ingen sol, och ett hårt ljus snett
  framifrån.
- Bilderna renderas i 1360 × 600 på ett par sekunder. Som PNG är de
  omkring 770 kB var; i WebP blir de mycket mindre.

Användaren tyckte att stilen passade och bad om steg 2.

## Så blev det

- **Bilderna** är bara tornet, utan himmel och mark, som WebP med
  genomskinlighet i `web/bilder/`: `intro-skymning.webp` och
  `intro-blixt.webp` (8 kB var) och `intro-fjall.webp` (18 kB). Solen,
  stjärnorna, horisonten, skuggan, molnen, regnet och blixtens himmel är
  kvar i SVG:n och koden. Det var enklare än att rendera hela scenen, och
  bilderna blev en hundradel så stora som i förslaget.
- **Tornet** är högre än i provet (12 m) och står lägre, så att det har
  ungefär SVG:ns mått och står på horisonten (y = 248 av 300). Stenarna
  är större och fogarna ljusare än i provet: på sidan är tornet runt 100
  punkter brett, och mörka fogar gjorde hela muren grå.
- **Laddningen:** bilderna laddas i bakgrunden när sidan öppnas
  (`TORNBILDER` i `Intro`, `web/app.js`), och när alla finns får scenen
  klassen `renderad` och tonas över till dem. Till dess, och om de inte
  går att ladda, står SVG:ns torn kvar.
- **Blixten** byter skymningen mot tornet i blixtens ljus i stället för
  SVG:ns svarta siluett; med mindre rörelse tonas bytet.
- **Fjällen** är bågar i rader som i SVG:n, bara linjerna, på tornets
  mitt. De står med 22 % täckning och framträder med 75 % i blixten.
- **Ögat** är kvar i SVG, så att det blinkar och glöder, men sitter där
  tornets översta glugg mitt på framsidan skulle ha suttit; den gluggen
  finns inte i modellen. Skriptet skriver ut platsen (`OGAT`).
- **Porten** i SVG flyttas till den renderade porten, så att den glimmar
  när Gå in i tornet visas, och övergången in i tornet går in genom den.
- **Salen** visar samma skymningsbild bakom tornlistan (`lobbyScene`),
  med lyktorna framför. En egen mörkare rendering provades, men med
  skuggningen i steg blev tornet jämnbrunt och försvann nästan bakom
  salens låga täckning (22 %).
- Allt i scenen står i `verktyg/rendera-introt.py`. Efter en ändring där
  renderas bilderna om med kommandot under Filerna, och bilderna och
  `modeller/intro/tornet.blend` checkas in. Med `-- <mapp> hela`
  renderas hela scenen med himmel och sol som i provet.

### Att prova

- Om ljuset från vänster stör, när solen står bakom tornet.
- Om fjällen syns lagom: nästan inte i skymningen, och tydligt men kort
  i blixten.
- Hur tornet ser ut på en stor skärm, där bilderna (1360 punkter breda)
  kan bli mjuka.
