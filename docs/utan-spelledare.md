# Förslag: tornet utan spelledare

*Förslag 2026-12-12. Inget är byggt. Frågorna under Att bestämma behöver
svar innan steg 1.*

## Idén

Spelledaren fyller ingen funktion längre. Hen ser inte mer än någon annan
och kan inte gripa in, och alla torn står redan i salen. Det som är kvar
är en sida med inställningar som de flesta aldrig ändrar, och en roll som
gör att den som startade tornet har knappar som de andra inte har.

Förslaget är att ta bort spelledaren och värdsidan helt:

- **Salen är den enda vyn utanför tornen.** Där väljer man ett torn,
  Kliv in eller Starta ett nytt torn.
- **Alla torn är likadana**, som kliv in-tornen är idag: inga
  inställningar, ingen ägare, samma svårighet.
- **Den som startar ett torn spelar.** Starta ett nytt torn tar en direkt
  till lobbyn i det nya tornet.
- **Vandringen börjar när en majoritet är redo**, och inte av sig själv
  efter en väntetid.
- **Tornen finns bara i molnet.** Reserven att spela på en Mac i ett
  lokalt nätverk tas bort. Att köra lokalt finns kvar bara för att
  utveckla (se Det lokala läget).

## Så blir det för en spelare

1. Introt, sedan salen.
2. **Starta ett nytt torn** öppnar ett torn och tar en till dess lobby,
   som vandrare. **Kliv in** tar en till ett torn som väntar och har
   plats, eller öppnar ett nytt. Ett klick på en rad i salen tar en till
   just det tornet.
3. Alla kommer in genom salen på GitHub Pages. Vänner som vill spela
   ihop säger tornets namn ("gå in i Kråktornet") och väljer det i salen.
   Det finns ingen länk att bjuda in med.
4. Vandringen börjar när fler än hälften av människorna i lobbyn är redo,
   efter en nedräkning på 10 sekunder. En människa ensam är en majoritet.
   Tornet väntar så länge det behövs; det finns ingen väntetid som
   startar det ändå.
5. Slutet: se nedan.

## Vad tornen får i stället för inställningarna

| Inställningen idag | Utan spelledare |
|---|---|
| Svårighet | **Normal** för alla torn. |
| AI-spelare | Fyller upp till **fyra vandrare**, som i kliv in-tornen idag. Fler människor tar AI-spelarnas platser. |
| Tornets storlek, solen och turtiden | Följer antalet vandrare, som idag. |
| Frånvarande vandrare | AI:n tar över efter **2 rundor**, som i kliv in-tornen. |
| Språk | Se nedan. |
| Fröet | Slumpas varje vandring. Samma igen och att skriva in ett frö försvinner. |
| Starta nu | Försvinner. Majoriteten startar. |
| Stäng tornet | Försvinner. Ett torn som ingen är i stänger av sig självt (autostoppet). |
| Läs om innehållet | Försvinner från spelet. Den som ändrar i `data/` startar om servern. |

## Språket

Det går att ändra språket på tre ställen. Förslaget är A och B tillsammans.

- **A. När tornet startas.** Språkvalet i salen (In English / På svenska)
  avgör språket för Starta ett nytt torn och Kliv in, som idag. Salen visar
  varje torns språk.
- **B. I lobbyn.** En knapp i lobbyn byter tornets
  språk för alla. Det går bara i lobbyn och i slutet, inte under
  vandringen, och loggen säger att språket byttes. Det räcker för en
  grupp där någon inte läser svenska.
- **C. För var och en.** Varje vandrare får tornets texter på sitt eget
  språk. Det är det bästa för spelarna men den största ändringen, eftersom
  tornet idag skriver alla texter på ett språk (`lang.go`). Den passar
  bättre som ett eget steg senare.

## Slutsidan

Idag har slutet Nytt torn (en röst), Se vandringen igen, Dela reprisen
och, för spelledaren, Till värdsidan. Utan spelledare är frågan efter
slutet bara: **en vandring till med samma sällskap, eller något annat?**

Förslaget:

- **Placeringen, berättelsen och guldböckerna** står kvar som idag, och
  raden om annalerna.
- **En vandring till** ersätter Nytt torn. Det är samma röst: när fler än
  hälften av dem som är kvar har tryckt, börjar nedräkningen och alla
  kommer till lobbyn med ett nytt torn. Översta raden säger läget,
  "2 av 3 vill en vandring till".
- **Till salen** är ny och står bredvid. Den tar en ut ur tornet till
  salen, för att välja ett annat torn eller sluta. Den som går räknas inte
  längre i rösten.
- **Se vandringen igen** och **Dela reprisen** står kvar.
- **Till värdsidan** försvinner.
- **Ett torn i slutet står i salen** och går att kliva in i, som idag.
  Den som kommer in där väntar till nästa vandring.
- När alla har gått till salen går tornet tillbaka till lobbyn och kan ta
  emot nya, som kliv in-tornen gör idag (`walkinEmptyEnd`).

## Det lokala läget

Idag går det att köra tornet på en Mac (`go run .` eller
`Ormtornet.app`) och låta spelarna ansluta på samma wifi. Det är reserven
om servern är nere. Som ett sätt att spela tas det bort, men för att
utveckla finns det kvar:

- **Spelet finns bara på länken.** Är tornväktaren nere eller full går det
  inte att spela, och salen säger det. Det är priset.
- **Att utveckla:** `go run .` på den egna datorn startar en tornväktare
  där, som visar sidorna från `web/` på `localhost`. Det blir samma väg
  som på Pages: introt, salen och tornen, utan värdsida. Robotarna och
  webbläsarprovet kör mot den. Det är så provspelet 2026-12-12 gjordes,
  bara enklare att starta.
- **Det som bara fanns för att spela lokalt tas bort:** adressen på samma
  wifi, sättet att känna igen tornets dator (`isLocal`, `localOnly`),
  inställningsfilen, `Ormtornet.app`, `skapa-app.sh` och flaggorna som
  bara gällde det lokala spelet. README säger att det lokala bara är till
  för att utveckla.

## Det här tas bort

- **Värdsidan**: `host.go`, `web/spelledare.html`, `web/spelledare.css`,
  `data/vardsidan.json` och `data/en/vardsidan.json`, och vägarna under
  `/spelledare/`.
- **Spelledaren på spelarsidan**: märket i översta raden, Gå in själv,
  Till spelet, Till värdsidan på slutskärmen och `vard` i tillståndet.
- **Länkarna att bjuda in med**: knapparna under Bjud in och inbjudan.
  Tornets kod och spelarnyckel står kvar i adressfältet, så att den som
  laddar om sidan kommer tillbaka till sitt torn, men de visas och
  kopieras ingenstans. Delade repriser har kvar sina länkar.
- **Värdnyckeln** i tornväktaren och sidan: huvudet, värdlänken,
  `ormtornet-vardnyckel` i webbläsaren och regeln om ett torn i taget per
  värdnyckel. Gränserna per IP-adress (docs/missbruk.md) blir skyddet mot
  den som öppnar många torn.
- **Skillnaden mellan kliv in-torn och andra torn**: alla torn blir
  likadana, och gränsen på 8 kliv in-torn av 20 försvinner.
- **Inställningarna som sparas**: `settings.go` sparar inget, och
  `towerChanged` i `seed.go` behövs inte.
- **Väntetiden på 30 sekunder** i kliv in-tornen (`walkinWait`).
- **Annalerna per svårighet** blir en lista, eftersom alla torn är Normal.
  Det som redan står i annalerna med andra svårigheter ligger kvar.
- **Salen**: Tillbaka till ditt torn byts mot en rad som säger att du har
  ett torn som väntar på dig, om du lämnade ett mitt i en vandring.

Ungefär 1 500 rader försvinner, och mer med det lokala spelet. Texterna i README, CLAUDE.md och docs
skrivs om; ordet "spelledare" försvinner ur spelets texter.

## Steg

1. **Tornen utan spelledare i molnet.** Alla torn i molnet startas som
   kliv in-torn utan väntetiden. Starta ett nytt torn tar en till lobbyn.
   Värdnyckeln, värdsidan i molnet och länkarna att bjuda in med tas bort.
2. **Slutet.** En vandring till och Till salen i slutet, och Till
   värdsidan bort.
3. **Språket i lobbyn** (B).
4. **Städningen.** Värdsidan, `host.go`, inställningarna, svårigheterna i
   annalerna och texterna tas bort ur koden och dokumenten.
5. **Det lokala läget.** `go run .` startar en lokal tornväktare med
   sidorna, robotarna och webbläsarprovet går mot den, och adressen på
   samma wifi, `isLocal`, inställningsfilen, appen och flaggorna tas bort.

Varje steg provas med robotarna och webbläsarprovet och läggs ut för sig.

## Att bestämma

| # | Fråga | Förslag |
|---|---|---|
| 1 | Ska det lokala läget tas bort? | Beslutat 2026-12-12: som ett sätt att spela, ja; för att utveckla finns det kvar, som en lokal tornväktare. |
| 2 | Ska alla torn vara Normal, eller ska en annan svårighet vara den gemensamma? | Normal. |
| 3 | Ska AI-spelare fylla upp till fyra, eller inte alls? | Fyra. Ensam i ett torn utan andra vandrare blir tomt, och tornet är byggt för att man ska mötas. |
| 4 | Var ska språket kunna ändras? | A och B, och C senare om det behövs. |
| 5 | Ska Kliv in och Starta ett nytt torn båda finnas? | Ja. Kliv in är för den som vill möta andra, ett nytt torn för den som vill spela med sina vänner. |
| 6 | Ska Dagens torn, som nu är parkerat, följa samma regler när det öppnas igen? | Ja; det är redan ett kliv in-torn med Normal och fyra vandrare. |
| 7 | Ska annalerna bli en lista, eller behålla svårigheterna för det som redan står där? | En lista framåt, och de gamla raderna ligger kvar i Någonsin. |
