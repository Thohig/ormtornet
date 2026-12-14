# Fria modeller för vandrarna och varelserna

Undersökning 2026-12-14. Inget är nedladdat eller byggt. Det hör till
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

## Förslaget

1. **Prova en figur först.** Ladda ner KayKit Adventurers och Quaternius
   Snake till en mapp utanför repot. Visa Knight och Snake på skissidan
   bredvid dagens Legoknekt och yngel, med kartans ljus och kontur, i 40
   punkter. Det svarar på om det är värt det innan något görs i Blender.
2. Om det är det: KayKit för vandrarna, skelettet och fjällvakten, och
   Quaternius för kryparen, ynglet och skepnaden. Kännetecknen görs i
   Blender och färgerna i GIMP, som ovan.
3. Ormen behåller sin kod, med ett nytt huvud.

Förslagen i vandrarnas-grafik.md (ljuset, konturen, rörelserna och
tillstånden) gäller med eller utan modellerna och kan byggas först.
