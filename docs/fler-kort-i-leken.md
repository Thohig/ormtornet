# Förslag: fler kort i rummens lek

Status: valt och byggt 2026-12-19 (ägaren: "gör alla 8"), alla fyra steg.

Åtta nya kort i rummens lek ([rummens-lek.md](rummens-lek.md)). Alla tar
ett tomt korts plats, så antalet varelser och fällor är detsamma. Inget
av dem säger något om de andra vandrarna eller om rum man inte ser
([bara-det-egna.md](bara-det-egna.md)), och inget belönar samarbete
([individuell-tavling.md](individuell-tavling.md)).

## De goda korten, från början

De står under `fasta` i `data/leken.json`, ett av varje.

| Kort | Verkan |
| --- | --- |
| Kartbiten | Rummen runt dig, en ring ut (också snett), syns på din egen karta. Bara rummen och dörrarna, inte vad som ligger i dem: varelserna, kistan, offerskålen, gömstället, fällornas tecken och inredningen syns först när du själv har stått i rummet. Inte heller syns det att ett ritat rum är kammaren. |
| Offerskålen | 25–35 guld i en stenskål. Tar du dem (S) läggs ett vakna-kort i ormens lek, och Ormtjusaren känner det. Lämnar du dem står skålen kvar för nästa. |
| Den torra nischen | Väntar du (mellanslag) i rummet, utan varelse, får du ett liv, en gång. Bara den som vände kortet kan vila där. |
| Brynstenen | Tillståndskortet Slipad: +1 Kraft i fem rundor. |
| Gömstället | En lös sten. Den första som trycker S gömmer halva sitt guld där, och bara hen kan hämta det (S igen). Gömt guld tappar man inte när man dör och kan inte tas i strid. Dör hen tar nästa som kliver in guldet. Går hen ut utan att hämta det blir det kvar i tornet. |

## De mörka korten

De står under `morka` och byts mot tomma kort i resten av leken när
tornet når nivån, som boet och falluckan.

| Kort | Nivå | Verkan |
| --- | --- | --- |
| Handen i väggen | 2 | En hand ur väggen tar 10–20 guld ur väskan, och guldet hamnar som löst guld i kammaren, åt den som kliver in där härnäst. |
| Det ömsade skinnet | 3 | Ett stort, torrt skinn. I tre rundor känns värmen två rum längre ut för dig (tillståndskortet Skinnet). Det säger inget rakt ut. |
| Det sjunkande ljuset | 3 | Solen sjunker en runda för alla, men aldrig in i de fyra sista rundorna. Alla inne får kortet, eftersom solen hör till hela tornet. |

## Leken

Med 76 kort på 9 × 9: 60 varelser, fällor och gåvor som förut, 8 fasta
kort (källan, kistan, fjället och de fem nya) och 8 tomma. De mörka korten
är 7 (två bon, två falluckor och handen på nivå 2, stenen, det kalla
guldet, skinnet och ljuset på nivå 3) och tar tomma kort som är kvar i
leken; finns inga kvar blir de inte med.

## Det som kan behöva justeras

- **Guldet ur leken** var 18 % (målet 15–25 %). Offerskålen lägger till
  och handen tar bort; simuleringen säger hur mycket.
- **Gömstället** skyddar guld mot döden och mot Tornet drar tillbaka; det
  mäts.
- **Tjuven** och kombinationerna lever på tomma kort, som blir färre.

## Steg

| Steg | Vad | Läge |
| --- | --- | --- |
| 1 | Kartbiten, den torra nischen och brynstenen, med texter på båda språken, bilder och boken. AI:n vilar i nischen. | Byggt 2026-12-19. |
| 2 | Offerskålen och gömstället: S i ett vanligt rum, rumskortet, läget och styrningen, och guldboken. AI:n tar oftast ur skålen. Flyttar kammaren dit går skålen tillbaka i leken och det gömda guldet blir löst guld i kammaren. | Byggt 2026-12-19. |
| 3 | Handen i väggen, det ömsade skinnet (tillståndskortet Skinnet) och det sjunkande ljuset, med texter, bild och guldboken. | Byggt 2026-12-19. |
| 4 | Simulering, provspelen, regelversion 4 och ändringarna. | Byggt 2026-12-19, se nedan. |

### Steg 4 som det byggdes

Simuleringen, 1000 vandringar med fröet 1, före och efter de åtta korten:

| | Före | Efter |
| --- | --- | --- |
| Kom ut med skatt | 67 % | 67 % |
| Dog | 19 % | 19 % |
| Kvar i mörkret | 12 % | 13 % |
| Skatt hos dem med skatt | 71,5 | 71,8 |
| Ormen vaknade | 0,7 | 0,8 |
| Vända kort per vandrare | 3,2 | 3,8 |
| Guld ur rummens lek | 17 % | 20 % |

Faran är densamma, och guldet ur leken ligger mitt i målet 15–25 %.
Simuleringen räknar nu offerskålens guld till rummens lek, det gömda
guldet som någon annan hittar till andra vandrare, och inte guldet man
tar fram ur sitt eget gömställe. AI:n gömmer inget, så gömstället mäts
bara i provspelen. Antalen ändrades inte.

Robotarna (sex vandringar på svenska och sex på engelska) och
webbläsarprovet hittade inga trasiga texter. Regelversionen är 4.
