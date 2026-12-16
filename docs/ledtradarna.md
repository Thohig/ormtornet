# Ledtrådarna efter det egna

Status: byggt 2026-12-16, i tre steg efter en utvärdering av avslöjandet
samma dag. Avslöjandet i stort beskrivs i README (spoilervarning) och i
[avslojandet.md](avslojandet.md).

## Varför

Avslöjandet följer solen i fyra nivåer. I 400 simulerade vandringar med
fyra AI-spelare var vandrarna inne som längst på:

| Nivå | Börjar vid runda | Andel vandrare |
|---|---|---|
| 1 | 1 | 25 % |
| 2 | 13 | 42 % |
| 3 | 25 | 18 % |
| 4 | 35 | 15 % |

Två av tre såg alltså aldrig nivå 3 eller 4, där ledtrådarna börjar
berätta vad tornet är. En vandrare fick omkring sex ledtrådar och två
ekon. Ledtrådarna var desamma för alla, oavsett vad man hade varit med
om, och fem fällor och varelser från 2026-12-15 saknade förklaring på
kortet Sanningen.

## Steg 1: förklaringarna

Den sura pölen, tänderna, fladdrarna, fjällhunden och ruvaren har fått
förklaringar på kortet Sanningen (`forklaringar` i `avslojande.json`), och
kontrollen av datafilerna säger till om en fälla eller varelse saknar
förklaring (`validate.go`).

## Steg 2: en egen nivå för ledtrådarna

Solen styr som förut det som händer i tornet: rumsbeskrivningarna, ekona,
de mörka korten, fällorna som ändras och portarna som sluter sig. Men
ledtrådarna dras ur den högsta av tornets nivå och vandrarens egen
(`clueLevelOf` i `reveal.go`). Den egna nivån följer det vandraren själv
har varit med om (`personalLevel`):

| Egen nivå | När |
|---|---|
| 2 | hen känner värmen från kammaren |
| 3 | hen står i kammaren |
| 4 | hen har väckt ormen |

Den egna nivån sjunker aldrig. När den går förbi tornets nivå får
vandraren genast en ledtråd från den nya nivån, om hen inte redan fick en
den rundan. Ledtrådarna var fjärde runda dras sedan ur den nya nivån.
AI-spelarna får som förut inga ledtrådar.

Med samma 400 vandringar nådde 40 % nivå 3 eller 4 för ledtrådarna, mot
33 % för tornet. Det är de som går mot kammaren som får de starka
ledtrådarna tidigare, och avslöjandet blir något man kommer närmare genom
att våga gå in.

## Steg 3: ledtrådar om det man har varit med om

Ledtrådarna var desamma för alla. "Gallret som föll var inget galler"
kunde komma till den som aldrig hade sett något galler. Nu finns en
ledtråd för varje fälla och varelse och en för ormen (`upplevt` i
`avslojande.json`), som bara kommer till den som har gått i fällan, mött
varelsen eller väckt ormen (`livedClue` i `reveal.go`).

- Varje sådan ledtråd har en lägsta nivå (`niva`). Den kommer i stället
  för en vanlig ledtråd när vandrarens nivå räcker, en gång, och den
  äldsta upplevelsen först. Finns ingen kvar dras en vanlig.
- Nivå 2 är de lättaste antydningarna: dimman kom i stötar som när någon
  andas ut, skinnet hade samma fjäll som muren. Nivå 3 är bevisen:
  pilen var av horn, äggen under ruvaren. Nivå 4 säger det nästan rakt ut,
  som de vanliga ledtrådarna på nivå 4: gallret var tänder, golvet som
  vred sig förde er dit där ni smälts, och kammaren drog ihop sig när
  ormen vaknade.
- Två vanliga ledtrådar på nivå 4 handlade om gallret och golvet som vred
  sig. De blev ledtrådar om det upplevda, och nivå 4 fick två nya
  allmänna i stället.
- Kontrollen av datafilerna säger till om en sådan ledtråd hör till något
  som inte finns, står två gånger eller saknar text.

Med fler ledtrådar som beror på vad man varit med om blir två vandringar
mindre lika för den som spelar ofta.
