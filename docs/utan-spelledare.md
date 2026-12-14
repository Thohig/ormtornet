# Förslag: tornet utan spelledare

*Förslag 2026-12-12, beslutat samma dag: förslagen under Att bestämma
gäller som de står. Stegen byggs i ordning; avsnittet Steg säger vad som
är byggt.*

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
| Språk | Var och en har sitt eget. Se nedan. |
| Fröet | Slumpas varje vandring. Samma igen och att skriva in ett frö försvinner. |
| Starta nu | Försvinner. Majoriteten startar. |
| Stäng tornet | Försvinner. Ett torn som ingen är i stänger av sig självt (autostoppet). |
| Läs om innehållet | Försvinner från spelet. Den som ändrar i `data/` startar om servern. |

## Språket

**Varje vandrare får sitt eget språk.** Tornet har inget språk längre;
var och en ser allt på det språk hen har valt, också när två står i samma
rum.

- **Var man väljer:** språkvalet i salen (In English / På svenska) är ens
  språk, och det följer med in i tornet. Inne i tornet byter samma knapp,
  i frågetecknet eller i boken, språket för en själv, när som helst, också
  mitt i en vandring. Det sparas i webbläsaren som idag (`PageLang`).
- **Salen** visar inte längre tornens språk, och Kliv in behöver inte
  välja ett torn på ens språk. Alla torn är öppna för alla.
- **Namnen:** tornets namn och vandrarnas namn visas på ens eget språk
  (Kråktornet, Crow Tower), eftersom de ligger översatta i
  `data/en/namn.json`. Två vänner med olika språk ser olika namn på samma
  torn; salen kan visa båda, det andra svagare.
- **Det som redan finns kvar:** översättningarna i `data/en/` räcker,
  och testet som kräver att allt är översatt gäller som förut.

Vad det betyder i koden:

- **Tornet läser alla språk** när det startar, inte bara ett, och varje
  vandrare har sitt språk (`Player.Lang`).
- **Texterna skrivs för mottagaren.** Idag skrivs en text en gång och
  skickas till alla (`logTo`, `logAll` och `logOthers` i `game.go`, och
  omkring 200 ställen som använder dem). Det blir en text som skrivs per
  mottagare, på hens språk. När en text väljs bland flera varianter
  (`pick` i `data.go`) väljs samma nummer på båda språken, så att två i
  samma rum hör samma sak.
- **Det som byggs i slutet** (placeringen, titlarna, berättelsen,
  guldböckerna, Din vandring och spelkorten) byggs per språk, och varje
  vandrare får sitt.
- **Det som sparas** (utfallet, annalerna och repriserna) sparas utan
  språk, med id:n i stället för texter där det går, så att annalerna och
  en delad repris visas på läsarens språk.
- **Loggen som redan står** byts inte när man byter språk mitt i; det nya
  språket gäller från nästa rad. Spelkorten, tecknen och boken byts direkt.

Det här är det största steget i förslaget, eftersom det rör nästan alla
filer som skriver texter. Det är byggt för två språk men fungerar för fler.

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
   *Byggt 2026-12-13.* Alla torn i molnet har de fasta inställningarna
   (`walkinSettings`) och väntar på majoriteten (`klivin.go`).
   `POST /ormtornet/nytt` tar bara språket, och `/mitt` är borta. Kliv in
   fyller bara torn som Kliv in har öppnat, inte ett som någon har
   startat.
2. **Slutet.** En vandring till och Till salen i slutet, och Till
   värdsidan bort.
   *Byggt 2026-12-13.* Knappen heter En vandring till, översta raden
   säger hur många som vill, och Till salen (`toHall` i `web/app.js`) tar
   en till salen förbi stormen. Till värdsidan försvinner med värdsidan i
   steg 4.
3. **Varje vandrare sitt språk.** Tornet läser alla språk, texterna
   skrivs per mottagare, slutet byggs per språk och det som sparas blir
   utan språk. Språket i salen följer med, och knappen i tornet byter det.
   *Byggt 2026-12-13, efter steg 4 och 5*, som gjorde det enklare.
   Tornet läser datafilerna på båda språken och lägger ihop dem till en
   Data där varje text som skiljer sig står på båda språken som en
   markör (`tvasprak.go`, `loadBilingual`). Spelets kod väljer, fyller i
   och lägger ihop texterna som förut, och `g.send` väljer mottagarens
   språk ur varje markör när meddelandet skickas. Så blev det inte 200
   ändrade ställen utan en handfull: `fill`, `upperFirst`, viskningens
   svar, namnen som känns igen på båda språken och berättelsen. Det som
   sparas (utfallen och repriserna) behåller markörerna, och tornväktaren
   väljer läsarens språk när den lämnar ut annalerna och en delad repris.
   Salen visar tornets namn på ens eget språk med det andra svagare
   under, och Kliv in samlar alla språk i samma torn. Språket skickas
   med när man går in, och raden In English / På svenska i frågetecknet
   byter det. Tester och simuleringen läser ett språk och ser inga
   markörer.
4. **Städningen.** Värdsidan, `host.go`, inställningarna, svårigheterna i
   annalerna och texterna tas bort ur koden och dokumenten.
   *Byggt 2026-12-13, tillsammans med steg 5*, eftersom båda skrev om
   `main.go`. Värdsidan (`web/spelledare.html`, `data/vardsidan.json`),
   utkastningen, Läs om innehållet, fröet och inställningarna från
   värdsidan, `vard` i tillståndet och spelledarens märke är borta.
   Annalerna är en lista (`lista` i svaret); en gammal vandring på en
   annan svårighet står kvar, märkt med svårigheten. Salen visar inte
   längre svårigheten.
5. **Det lokala läget.** `go run .` startar en lokal tornväktare med
   sidorna, robotarna och webbläsarprovet går mot den, och adressen på
   samma wifi, `isLocal`, inställningsfilen, appen och flaggorna tas bort.
   *Byggt 2026-12-13.* `go run .` och `./starta.sh` kör tornväktaren på
   `127.0.0.1:8080` med sidorna byggda som för Pages (`dev.go`). Robotarna
   går in med Kliv in och väntar med Redo tills `ORMTORNET_ANTAL` är där;
   webbläsarprovet startar ett torn i salen och går in i det från salen.
   `-installningar`, `-oppna`, `-vaken`, `-lank`, `-ai` och `-sprak`
   (utom för `-simulera`), `skapa-app.sh` och `verktyg/app-start.zsh` är
   borta. Flera som klivit in samtidigt hamnar nu i samma torn i stället
   för i var sitt.

Varje steg provas med robotarna och webbläsarprovet och läggs ut för sig.

## Att bestämma

| # | Fråga | Förslag |
|---|---|---|
| 1 | Ska det lokala läget tas bort? | Beslutat 2026-12-12: som ett sätt att spela, ja; för att utveckla finns det kvar, som en lokal tornväktare. |
| 2 | Ska alla torn vara Normal, eller ska en annan svårighet vara den gemensamma? | Normal. Balansen är gjord för den, och placeringarna och annalerna går att jämföra. |
| 3 | Ska AI-spelare fylla upp till fyra, eller inte alls? | Fyra. Tornet är byggt för att man ska mötas, och människorna tar AI-spelarnas platser. |
| 4 | Var ska språket kunna ändras? | Varje vandrare har sitt eget språk, valt i salen och bytt i tornet. |
| 5 | Ska Kliv in och Starta ett nytt torn båda finnas? | Ja. Kliv in samlar dem som vill möta vem som helst, ett nytt torn är hur vänner får ett eget. |
| 6 | Ska Dagens torn, som nu är parkerat, följa samma regler när det öppnas igen? | Ja; det är redan ett kliv in-torn med Normal och fyra vandrare, och med eget språk blir det ett för alla. *Dagens torn togs bort 2026-12-14.* |
| 7 | Ska annalerna bli en lista, eller behålla svårigheterna för det som redan står där? | En lista. De gamla raderna ligger kvar i Någonsin, märkta med svårigheten. |
| 8 | Hur står tornets namn i salen när språken skiljer sig? | På ens eget språk, med det andra svagare under, så att vänner med olika språk hittar samma torn. |
