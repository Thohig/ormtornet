# Förslag: vilka idéer som kan strykas, och vilka som är värda att överväga

Förslag 2027-01-01, på ägarens begäran. Alla 24 öppna idéer i
[ideer.md](ideer.md) (med nummer) och [att-gora.md](att-gora.md) är
prövade mot koden och besluten. Av de fem som var värda att
överväga valde ägaren samma dag att bygga 1 och 4 och stryka 2, 3 och 5.
**De elva under Kan strykas är inte strukna än**; de väntar på ägarens ja.

Tre beslut avgör det mesta: man vet bara det man ser själv
([bara-det-egna.md](bara-det-egna.md)), spelet är en individuell tävling
([individuell-tavling.md](individuell-tavling.md)), och rummens lek har
redan många av de små händelserna
([fler-kort-i-leken.md](fler-kort-i-leken.md)).

## Värda att överväga

I den ordning jag föreslår dem:

| | Idé | Varför | Storlek |
|---|---|---|---|
| 1 | **Symboler för färgblinda** | Upp till åtta vandrare skiljs åt bara med färg, och flera av färgerna ligger nära varandra (`PLAYER_COLORS` i `web/map.js`). Det enda på listan som gör att någon kan spela som inte kan det i dag. | liten |
| 2 | **Spår av tidigare vandringar** (12) | Tornet minns riktiga vandrare med namn. Passar berättelsen, och ekona finns redan som kort med fasta texter. Tornväktaren sparar namn, klass, guld och titel, men tornen får dem inte i dag. | mellan |
| 3 | **Rum som minns strider** (2, resten) | Man läser själv i rummet vad som har hänt. Bygger på rumskortet och på rummet som minns en död. | liten |
| 4 | **Tjuvormen** | En varelse som tar guld i stället för liv. Ger en ny sorts strid, där man jagar i stället för att fly. Kräver en ny regel i `monster.go` och en mätning. | mellan |
| 5 | **Märken på väggen**, med **falska spår** (6) | Ett sätt att lura de andra som syns bara i rummet. De två idéerna gör samma sak och bör bli en. Ger mest med flera människor i tornet. | mellan |

Planen för 1 och 4 står i [fem-ideer.md](fem-ideer.md).

## Kan strykas

| Idé | Varför |
|---|---|
| **Lögnen** (9) | Varslen den byggde på är borta. |
| **Låsta dörrar** (4) | Kistan med två lås gör redan något liknande, och en dörr som ingen har nyckeln till kan stänga vägen ut. |
| **En kampanj** (16) | Ligger nära ställningen för kvällen, som valdes bort. Kräver också samma vandrare tre gånger i rad. |
| **Åskådare** (18) | Den levande skulle få veta något hen inte ser själv. |
| **Tornets vrede** | Andras strider skulle straffa en utan att man ser varför. Tornet blir redan farligare med solen (`change.go`). |
| **Altaret** | Källan, den torra nischen, offerskålen och det sjunkande ljuset täcker det mesta. |
| **Svalget** | Samma sak som händelsen Gången mot kammaren. |
| **Hjärtslaget** | Samma sak som Ormen drömmer och offerskålen. |
| **Tungan** | För lik det långa väsande. |
| **Ormtanden** | För lik Kniven som minns. |
| **Nytt namn i lobbyn** | Valdes bort 2026-11-22; namnet glöms i stället efter 12 timmar. |

## Får vila

Bra idéer, men inte nu:

| Idé | Vad som talar emot just nu |
|---|---|
| **Fler ormar** (10) | Störst omväxling av allt, men många regler och mycket text. Den bästa av de stora, om ett stort steg önskas. |
| **Tornets tema** (3) | Mest text på två språk, och texterna får inte avslöja ormen. |
| **Hemliga uppdrag** | Drar uppmärksamhet från guldet, som är tävlingen. Behöver plats på telefonens skärm. |
| **Våningar** (1) | Ändrar kartan, AI-spelarna, reprisen och balansen på en gång. |
| **Byteshandel** (8) | Kräver ett samtal mellan två vandrare mitt i en runda, och ger lite med AI-spelare. |
| **Den täta dimman** | Den enda fällan som slår mot kartan, men det kan kännas orättvist att förlora den. Prova med människor först. |
| **Varelsen som man minns den** (21) | En riktig men liten lucka i att man bara vet det man ser. Ta den nästa gång varelserna på kartan ändå ändras. |

## Att bestämma

1. Ska de elva strykas? De flyttas då till Valt bort med skälet i en rad.
