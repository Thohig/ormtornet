# Idéer för framtiden

Idéer som spånades 2026-11-25 för hur spelet kan byggas ut. Inget här är
bestämt; ta fram ett förslag och fråga innan något byggs. Alla följer den
individuella tävlingen (docs/individuell-tavling.md), och ingen säger
tornets hemlighet rakt ut. Numren står kvar, eftersom andra dokument
hänvisar till dem.

Städat 2026-12-15 efter en utvärdering mot koden och besluten, och
2026-12-19 mot att man bara vet det man ser själv
([bara-det-egna.md](bara-det-egna.md), 2026-12-16). Omdömena står i
kursiv: *stort* (behöver ett eget förslag), *tveksam* (liknar något som
redan finns eller går emot ett beslut) eller *inaktuell*. Idéer från
[att-gora.md](att-gora.md) som säger samma sak är ihopslagna här.

Alla öppna idéer är utvärderade 2027-01-01, med förslag på vad som kan
strykas: [ideerna-utvarderade.md](ideerna-utvarderade.md).

Byggt: idé 5, fällor man lägger själv (gillret, 2026-12-15), 7, ett pris på huvudet (som en av händelserna mellan
vandrarna, docs/handelser.md), 14, föremålen med två sidor
(docs/tva-sidor.md), 15, kombinationerna (docs/kombinationer.md), och 17,
reprisen (docs/repris.md). Idé 13, de nya klasserna, byggdes 2026-11-25
och togs bort igen 2026-12-13 (docs/historik/nya-klasser.md). Inaktuella
sedan 2026-12-13, när spelledaren, värdsidan och de invigda togs bort
(docs/utan-spelledare.md, docs/utan-hemligheten.md): idé 11, ormens gåta,
19, spelledarens kort, och 20, egna torn.

## Tornet

1. **Våningar.** En trappa leder ner till en mörkare våning med mer guld
   och farligare varelser. Det ger ett val mellan att gå djupare och att
   hinna ut. *Stort.* Källarvalven är redan en sorts våning under tornet.
2. **Rum som minns.** *Delvis byggt: rummet där någon dog minns det
   (docs/den-dodes-guld.md).* Ett rum där någon har slagits eller dött
   ändrar sin beskrivning: blod på golvet, en trasig sköld. Man kan läsa
   vad som hänt utan att någon berättar. Resten, striderna, kan läggas
   till i rumskortet (`here.go`).
3. **Tornets tema.** Ett frö med ett tema, som "det drunknade tornet"
   med vatten och rost eller "det brända" med aska och värme, ger andra
   rumsbeskrivningar, fällor och bilder. Det mesta skulle ligga i
   `data/`. Ger omväxling mellan kvällar, men kräver mycket text på två
   språk. (Hette Tornets humör; idén om ett torn som blir argt av strid
   heter nu Tornets vrede i [att-gora.md](att-gora.md).)
4. **Låsta dörrar** som kräver en nyckel någon annan kanske har hittat,
   och som man kan sälja eller ta. *Tveksam:* kistan med två lås gör redan
   något liknande.

21. **Varelsen som man minns den.** En varelse i ett annat känt rum syns
    bara stå där (2026-12-22), men när den försvinner ur rummet vet man
    ändå att något hände där. Att täppa den luckan kräver att var och en
    minns varelsen som hen senast såg den.

## Vandrarna mot varandra

6. **Falska spår.** Ett föremål som lämnar spår åt fel håll. Spåren i
   rummet finns kvar (kortet Spåren), så det går att bygga på dem.
   Märken på väggen i [att-gora.md](att-gora.md) är ett annat sätt att
   lura. Fällan Rösterna, ett falskt ljud från ett grannrum, hörde hit
   men är *inaktuell*: inget hörs från andra rum längre.
8. **Byteshandel.** När två möts kan de byta föremål eller guld. Det är
   ett utbyte, inte samarbete, och kan vara en lögn. Hit hör också att
   släppa ett föremål med flit
   ([historik/foremal-och-hemligheten.md](historik/foremal-och-hemligheten.md)).
9. **Lögnen.** En vandrare kan skicka ett falskt varsel till den hen
   möter. *Inaktuell* sedan 2026-12-16: varslen är borta.

## Ormen

10. **Fler ormar.** Ormen är olika varje vandring, med olika lynnen och
    regler för näven: en som vaknar av ljud, en som vaknar av ljus, en som
    räknar guldet. *Stort:* mycket text och många regler.
12. **Spår av tidigare vandringar.** Ekona (breven till 2026-12-13)
    kommer från förra kvällens vandrare, med deras namn och vad de gjorde,
    så att tornet minns mellan vandringarna. I dag är ekona fasta texter.
    Lättare nu än när idén skrevs: tornväktaren sparar redan utfallen för
    annalerna (`vaktare_annaler.go`).

## Kvällen och slutet

16. **En kampanj.** Tre vandringar i rad i samma torn, där kartan, den
    döde och guldet som blev kvar följer med. *Tveksam:* ställningen för
    kvällen valdes bort förut (docs/individuell-tavling.md, steg 3), och
    det här ligger nära den.
18. **Åskådare.** Den som har dött ser hela tornet och kan, en gång,
    viska en ledtråd till en levande. I dag väntar den döde på kartan
    utan att göra något. Viskningen får inte bli samarbete; den kunde
    lika gärna leda fel. *Tveksam* sedan 2026-12-16: den levande skulle
    få veta något hen inte ser själv, och att någon har dött.

Förslaget 2026-11-25 var att börja med fällor man lägger själv (5), fler
ormar (10) och reprisen (17). Reprisen och fällorna är byggda, och fler
ormar är *stort*.
