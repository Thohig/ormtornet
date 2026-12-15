# Uppdrag: för över Legoknekten från Blender till three.js (testkedja)

> Flyttat till repot 2026-12-16. Allt ligger nu i `modeller/figurer/`: arbetsfilen
> `ormtornet-skulptur.blend` (en kopia; originalet och de äldre versionerna ligger kvar i
> `~/blender/ormtornet/`), skripten i `skript/`, utdata i `export/` och testsidan i `testsida/`.
> .blend-filerna och kontrollbilderna är för stora för git och står i `.gitignore`.

Jag gör om figurerna i mitt spel Ormtornet (GitHub: Thohig/ormtornet, three.js) i Blender. Nu vill jag testa hela kedjan från Blender till spelet med EN figur, Legoknekten, innan vi gör resten. Svara på svenska.

## Regler
- Ändra INGET i ormtornet-repot utan att fråga mig först. Läs gärna koden.
- Behåll alla gamla versioner. Arbeta på kopior, skriv aldrig över befintliga .blend-filer eller objekt.
- Alla nya filer ska ligga i ~/blender/ormtornet/ (t.ex. ~/blender/ormtornet/export/ och ~/blender/ormtornet/testsida/).
- Rör inte ~/blender/karaktärer mt.blend.

## Blender
- Blender 5.x. Använd Blender-MCP om den finns, annars kör Blender i bakgrunden från kommandoraden
  (/Applications/Blender.app/Contents/MacOS/Blender -b <fil> --python <skript>).
- Arbetsfil: ~/blender/ormtornet/ormtornet-skulptur.blend. Spara ditt arbete som en NY fil:
  ~/blender/ormtornet/export/legoknekt-export.blend.
- Scen "Spelet (referens)", samling "Utvalda". Objekt:
  - "Legoknekten v2 skulptur": mesh, högupplöst (voxel-remesh, cirka 100–190k punkter), Armature-modifierare.
  - "Legoknekten v2 skelett": armatur med 22 ben: modell, kropp, brost, huvud, arm_hoger_over/under,
    arm_vanster_over/under, ben_hoger_lar/vad/fot, ben_vanster_lar/vad/fot, samt faste_* (faste_hand_hoger,
    faste_hand_vanster, faste_huvud, faste_brost, faste_rygg, faste_balte_fram/hoger/vanster).
    faste_* är INTE deformerande. Det är fästpunkter för föremål, och deras pose är inte linjerad med vilan.
    Vikta aldrig punkter till dem. Vapnet i högerhanden är viktat till arm_hoger_under.
  - "Legoknekten v2 sockel": sockeln (ska inte med i figuren).
- Rörelser: actions "Legoknekten v2 skulptur|<slag>" för vila, ga, anfall, traffad, ta, sok, drick, garden,
  fast och dod. "…|drick (gammal)" är en sparad äldre version (fake user) och ska inte exporteras.
  Actions är "slotted" (Blender 5): sätt både animation_data.action och action_slot = act.slots[0].
  Varje rörelse har nycklar på varje bild. Kontrollera scenens bildfrekvens och klippens längd.
- Figuren tittar mot -Y i Blender, fötterna vid origo, 1 Blender-enhet = 1 enhet i spelet.
- Materialen är procedurella Principled-material (brus, smuts, bump) med namn som "Legoknekten v2 stal",
  "… jarn", "… lader", "… spelarfarg", "… klassfarg". three.js kan inte läsa dem, så de måste bakas.
  "spelarfarg" är spelarens färg och ska kunna färgas om när spelet körs.
- Lärdomar: kör view_layer.update() innan du läser matrix_world efter ändringar. Iterera inte över
  modifierare medan du tar bort dem.

## Spelet (läs i repot: klient/src/modeller.ts, rorelser.ts, karta.ts)
- Kamera: ortografisk, riktning från (30, 26, 30) i three-koordinater (Blender: x, -z, y).
- Ljus: DirectionalLight 0xc8d2ea 1.25 från (-10, 22, -4); PointLight (fackla) 0xffa64a intensitet 34 på höjd 2.6,
  decay 1.5; HemisphereLight 0x9a9284 / 0x0c0a08 0.8; bakgrund 0x0f0c09; ingen tonemapping.
- Rörelsetider (RORELSE_MS): anfall 650, traffad 520, ta 800, sok 800, drick 900, garden 2400, fast 2000;
  död 1300 ms. Gång och vila loopar.
- Spelarfärger: ["#ffcc66","#66e0ff","#ff7a9a","#9dff7a","#c9a0ff","#ff9a3c","#3fd0b0","#f2f2f2"].

## Steg
1. Kopiera Legoknekten (mesh + skelett + actions) till den nya filen. Originalet lämnas orört.
2. Förenkla meshen till cirka 4 000–6 000 trianglar (decimering eller remesh + shrinkwrap). Föra över
   viktningen från högupplöst till förenklad (Data Transfer). Kontrollera deformationen i alla tio rörelserna
   med några stillbilder per rörelse, särskilt armar, vapen och knän.
3. UV-mappa och baka från den högupplösta till den förenklade: färg (base color), normal map, och gärna AO
   inbakad i färgen. 1024×1024 räcker. Spelarfärgen ska ligga kvar som ett eget material eller en mask,
   så att den går att färga om i three.js.
4. Ge den förenklade figuren enkla Principled-material med de bakade bildtexturerna.
5. Exportera som glTF binärt (.glb) till ~/blender/ormtornet/export/legoknekten.glb: mesh + armatur,
   alla tio rörelserna som separata namngivna klipp (vila, ga, anfall, …), faste_*-benen med som noder
   (de behövs som fästpunkter), +Y upp. Rapportera filstorlek och antal trianglar och ben.
6. Gör en fristående testsida i ~/blender/ormtornet/testsida/ (utanför repot) med three.js:
   GLTFLoader + AnimationMixer, spelets kamera och ljus, knappar för varje rörelse med mjuk övergång
   (crossFade), väljare för spelarfärg, och ett läge som visar till exempel 30 kopior samtidigt så att vi
   ser bildfrekvensen. Starta en lokal server och ge mig adressen.
7. Rapportera kort: vad som fungerade, vad som såg fel ut (jämför med Blender), siffror (trianglar,
   filstorlek, fps med 30 figurer) och ett förslag på hur spelets kod skulle behöva ändras.
   Ändra inte repot. Föreslå bara.
