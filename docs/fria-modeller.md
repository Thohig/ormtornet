# Fria modeller för vandrarna och varelserna

Undersökning 2026-12-14. Inget är byggt i spelet. Fyra modeller är
provade på skissidan (avsnittet Provet nedan). Det hör till
förslaget i [vandrarnas-grafik.md](vandrarnas-grafik.md) och det vilande
[blender.md](blender.md).

Tre sökningar gick igenom GitHub och de stora källorna för fria
3D-modeller (KayKit, Quaternius, Kenney, Poly Pizza, OpenGameArt, itch.io,
Sketchfab, Mixamo) efter figurer som passar kartans stil: små målade
tennfigurer på rund sockel, lågpoly, platt ljus och tjock kontur, cirka 40
punkter höga. Licenserna lästes på källsidorna och i LICENSE-filerna.

## Det som passar

| Paket | Licens | Ger oss | Format och rörelser | Storlek |
|---|---|---|---|---|
| [KayKit Adventurers](https://kaylousberg.itch.io/kaykit-adventurers) (gratisdelen) | CC0 | Knight → Legoknekten, Rogue_Hooded → Tjuven, Mage och Ranger som underlag till Pilgrimen, Kartritaren och Ormtjusaren; sköld, svärd, stav, dolk | glTF/GLB, en gemensam rigg (Rig_Medium) | cirka 6 000 trianglar per figur; färgen i en atlas |
| [KayKit Skeletons](https://kaylousberg.itch.io/kaykit-skeletons) (gratisdelen) | CC0 | Väsenet av vita ben; ett skelett med sköld som underlag till fjällvakten | samma rigg, med `Skeletons_Awaken_Floor` | som ovan |
| [KayKit Character Animations](https://kaylousberg.itch.io/kaykit-character-animations) | CC0 | rörelserna för allt på Rig_Medium: `Idle`, gång, hugg, `Block`, `Hit_A`, `Death_A`, `PickUp`, `Use_Item` | glTF, 150+ klipp | |
| Quaternius Snake, Spider, Ghost ([Poly Pizza](https://poly.pizza/m/x9x0viZs8V) / quaternius.com) | CC0 | Det långa väsande (och underlag till ormen), Det bleka mångbenta, Den grönaktiga skepnaden | glTF, egna riggar; Snake har `Snake_Attack`, `Snake_Idle` | Snake 1 600 trianglar, 217 kB; platta namngivna material |
| [Kenney Graveyard Kit / Mini Dungeon](https://kenney.nl/assets/graveyard-kit) | CC0 | spöke och skelett, mycket små | GLB, stela delar, 32 klipp | 400–900 trianglar |

KayKit och Quaternius har själva sina filer i publika repon, och CC0 gör
att de får ligga i vårt. Ingen kräver att de nämns, men ett tack i README
är rimligt.

**Inte gratis:** KayKits Extra (Druid) och Series 5 (Witch, Hiker) kostar
pengar. De är CC0 när de är köpta, men bör inte läggas i repot.

**Förkastat:**
- Quaternius nyare paket under QAL, som förbjuder att filerna sprids.
  Kontrollera licenslänken på varje Quaternius-sida.
- Mixamo, där filerna inte får spridas.
- Ödlekrigare på Sketchfab, CGTrader och Fab, som saknar licens eller kostar.
- Lizardman på OpenGameArt, som är CC-BY-SA eller GPL och kräver att
  ändringar delas.

## Det som saknas

Inget fritt paket har:
- Örtkvinnan,
- Ormtjusarens turban och flöjt,
- Pilgrimens och Kartritarens hattar, kartrullen och korgen,
- fjällrustningen,
- trasorna på skepnaden,
- en hoprullad jätteorm på guld.

Det är just det som gör figurerna till Ormtornets.

## Vad Blender och GIMP kan göra

Modellerna passar inte som de är. De är byggda för större bild, har sina
färger i en atlas och saknar klassernas kännetecken. Båda verktygen finns
i den här miljön.

### Blender: gör om modellerna

- **Kännetecknen:** hattarna, turbanen, sjalen, korgen, kartrullen och
  flöjten modelleras och fästs på huvud- och handbenen i KayKits rigg, så
  att de följer rörelserna. Örtkvinnan blir Mage med sjal och korg, och
  Ormtjusaren Mage med turban, flöjt och en liten orm.
- **Manteln som eget material:** manteln delas ut ur atlasen till ett
  material som heter `mantel`, så att koden kan färga den i vandrarens
  färg, som i dag.
- **Fjällvakten:** Knight eller skelettet med sköld får fjällplattor på
  bröstet och ett spjut, i grönt.
- **Skepnaden:** Quaternius Ghost får trasor som plan viktade till riggen.
- **Ormen:** Quaternius Snake ställs i en hoprullad pose på högen och får
  ett eget klipp där huvudet reser sig. Det är troligen enklare att behålla
  kodens orm och bara byta huvudet.
- **Lättare:** klippen läggs i en fil per rigg, figurerna decimeras till
  kanske 1 500–2 500 trianglar, och allt exporteras till GLB med meshopt.
  Då blir en figur cirka 200–400 kB.
- **Kontrollen:** alla figurer renderas i kartans vinkel och 40 punkter
  innan något når spelet.

### GIMP: gör om färgerna

- **Atlasen:** KayKits färgatlas skalas från 1024 till 128 punkter och
  tonas mot tennfigurernas matta färger, så att paketen från KayKit och
  Quaternius ser ut att höra ihop.
- **Mönster:** fjällmönstret på fjällvakten och fläckarna på ynglet kan
  målas i atlasen i stället för att modelleras.
- **Manteln:** om manteln inte delas ut i Blender kan dess ruta i atlasen
  målas i en ren nyckelfärg, som en shader byter mot vandrarens färg.
- **Mätningen:** kontrasten mot golvet mäts som i steg 1 i förslaget.

## Vad det kostar i spelet

Det är ett större steg än förslagen i vandrarnas-grafik.md:

- **Laddaren:** kartan behöver `GLTFLoader` och `AnimationMixer`, cirka
  40–60 kB till `iso.js`, och sidan får 3–5 MB modeller att hämta. Den
  måste visa dagens figurer tills modellerna har kommit.
- **Rörelserna:** `steg`, `rorelse` och `dor` i `modeller.ts` byggs om
  till klipp. Varelsernas egna dödar (kryparen som viker in benen,
  benväsenet som rasar ihop, skepnaden som stiger och bleknar) finns inte
  som klipp. De måste göras i Blender eller ligga kvar i kod ovanpå
  modellen.
- **Konturen:** det inverterade skalet måste vara en `SkinnedMesh` med
  samma skelett.
- **Stilen:** två upphovsmäns stilar blandas. Vår kontur och vårt ljus
  jämnar ut det i 40 punkter, men det bör provas.

## Provet

KayKit Knight, Rogue_Hooded och Mage (från KayKits repo på GitHub,
LICENSE.txt: CC0) och Quaternius Snake (Poly Pizza, CC0) är provade i
avsnitt 9 på [skisser/vandrarnas-grafik.html](skisser/vandrarnas-grafik.html),
bredvid Legoknekten, Tjuven, Ormtjusaren och Det långa väsande. De står i
kartans ljus, på samma sockel och lika höga, i Mellan (cirka 40 punkter)
och Nära. Varje modell visas som den är och med spelets stil: platt ljus,
den målade ytan, konturen (ett skinnat skal) och kantljuset. Klippen
spelas i en slinga: vilar, anfaller, träffad, söker och dör.

Modellerna ligger inte i repot. Sidan hämtar dem från
`docs/skisser/modeller-prov`, en länk till en mapp utanför repot som git
inte ser (`.git/info/exclude`). Utan länken står en rad i deras ställe.

Fynden:

| | Knight | Rogue_Hooded | Mage | Snake |
|---|---|---|---|---|
| Trianglar | 6 952 | 6 035 | 5 683 | 1 618 |
| Fil | 3,7 MB (76 klipp) | 3,6 MB | 3,6 MB | 217 kB (4 klipp) |

- **KayKit läser bäst.** Hjälmen, huvan och hatten syns redan i Mellan,
  och klippen (hugget, träffen, att plocka upp, att falla och bli liggande)
  är mer levande än dagens rörelser av hela figuren.
- **Stilen är gullig och ljus:** stora huvuden och klara färger, mer
  leksak än mörk tennfigur. Vår kontur och vårt ljus ändrar lite. Färgerna
  behöver tonas ned och mattas, i atlasen (GIMP) eller i shadern.
- **Vandrarens färg saknas framifrån.** Den enda delen som kan bära den är
  capen, som sitter på ryggen. Knight är silver och Rogue grön sett från
  kartans vinkel. Färgen måste flyttas till bålen eller en tabard: i
  Blender som ett eget material, eller i GIMP som en nyckelfärg i atlasen.
  Det är det största arbetet, och nödvändigt eftersom färgen är hur man
  känner igen varandra.
- **Varje figur bär alla sina tillbehör** (Knight har fyra sköldar och två
  svärd); skissen döljer dem som inte hör till klassen. I spelet görs det
  i Blender före exporten.
- **Quaternius Snake** är tecknad, med stora ögon och röd mun, och står
  upprätt i vilan. Den passar sämre än KayKit och sämst till ormen.
- **Konturen** fungerar på skinnade modeller, men måste räknas i varje
  dels egen skala (Snakes nod är skalad).

## Provet i Blender

KayKit Knight är anpassad i Blender med `verktyg/anpassa-kaykit.py`
(Blender 5.3 i bakgrunden; GIMP och Blenders MCP-server var inte igång,
så atlasen tonas i samma skript):

- **Delarna:** bara klassens; tre sköldar och två svärd är borttagna.
- **Färgen:** bålens grå och mörka ytor mellan höften och huvudet (760
  ytor) och capen flyttas till den vita rutan i atlasen och får ett eget
  material, `mantel`, som koden färgar i vandrarens färg.
- **Atlasen:** 30 procent mattare och 20 procent mörkare, nedskalad från
  1024 till 128 punkter (4,5 kB).
- **Klippen:** sex av 76: `Idle`, `Walking_A`, `1H_Melee_Attack_Chop`,
  `Hit_A`, `PickUp` och `Death_A`.
- **Filen:** 500 kB i stället för 3,7 MB, med 5 296 trianglar. Utan Draco
  eller meshopt; med dem bör den bli under 200 kB.

Den står som KayKit Knight, anpassad, i avsnitt 9 på skissidan.

Det provet visade:

- **Färgen fungerar:** i Nära har den anpassade Knight ett tydligt rött
  bröst. I Mellan är färgen svagare än på dagens Legoknekt, som är röd
  över hela kroppen, eftersom armarna, benen och hjälmen är grå rustning.
  För att färgen ska bära i Mellan behöver också axlarna eller en plym på
  hjälmen få den. Det är enkelt i samma skript.
- **Tonen räcker inte:** atlasen är mattare, men hjälmen och ansiktet är
  fortfarande ljusa i fackelljuset. Figuren ser fortfarande mer ut som en
  leksak än en tennfigur. Proportionerna (det stora huvudet) går inte att
  ändra med färg.
- **Arbetet per klass:** delarna, färgen, tonen och klippen går att göra
  med ett skript. Kännetecknen som saknas (turbanen, hattarna, korgen,
  kartrullen) måste modelleras för hand.

## Förslaget

1. **Provat** (se Provet): KayKit läser bättre än dagens figurer men är
   för ljus och gullig, och saknar vandrarens färg framifrån.
2. **Provat i Blender** (se Provet i Blender): färgen, delarna, klippen
   och storleken går att lösa med ett skript; stilen, det stora huvudet
   och kännetecknen gör det inte.
3. Om den håller: KayKit för vandrarna, skelettet och fjällvakten.
   Varelserna utan KayKit-motsvarighet (kryparen, ynglet, skepnaden)
   behåller sin kod, eftersom Quaternius stil skiljer sig för mycket.
4. Ormen behåller sin kod.

Förslagen i vandrarnas-grafik.md (ljuset, konturen, rörelserna och
tillstånden) gäller med eller utan modellerna och kan byggas först.
