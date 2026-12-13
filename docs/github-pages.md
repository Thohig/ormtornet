# Ormtornet på GitHub Pages

Sidorna ligger på <https://thohig.github.io/ormtornet/> och publiceras
vid varje push till `main`. Tornen ligger på servern
([server.md](server.md)), och introt leder till salen
([salen.md](salen.md)). Pages lämnar bara ut sidorna.

Förslaget från 2026-11-21, med tornet i spelledarens flik, WebAssembly
och WebRTC, som byggdes samma dag och togs bort 2026-12-12, står i
[historik/github-pages-forslaget.md](historik/github-pages-forslaget.md).

## Bygget

`verktyg/bygg-sida.sh` kör `go run . -sida <mapp>`, som skriver sidorna
(`writeSite` i `sida.go`):

- filerna i `web/`, med skripten från `klient/` incheckade i `web/iso/`,
  så att bygget inte behöver Node,
- sidornas texter i `texter/` på båda språken, introts texter och
  Vandrarens bok (`texter/bok.<språk>.json`),
- versionen (början av commiten) och protokollet (`version.go`) på
  sidornas filer, eftersom Pages låter webbläsaren spara filerna i tio
  minuter,
- serverns adress som `window.ORMTORNET_MOLN`, från miljövariabeln
  `ORMTORNET_MOLN`. Adressen står aldrig i repot, bara i hemligheterna
  på GitHub.

Prova lokalt med `python3 -m http.server 8000 -d sida` (README, Sidan
för GitHub Pages).

## Publiceringen

GitHub Action `Sida` (`.github/workflows/sida.yml`) har tre jobb:

```
bygg -> tornvaktaren -> publicera
```

- **bygg** kör `go test ./...` och `verktyg/bygg-sida.sh sida`.
- **tornvaktaren** lägger ut tornväktaren på servern
  ([server.md](server.md), Utläggningen).
- **publicera** lägger ut sidorna på Pages när tornväktaren är utlagd,
  eller när arbetsflödet körs för hand med `utan-servern`.

En push vars sista commit har `[skip ci]` startar inget av jobben.

Pages måste vara påslaget i repots inställningar med källan "GitHub
Actions", och repot måste vara publikt (eller ha en betald plan).

## Delade repriser

`repris.html` på Pages visar en delad repris, som tornväktaren lämnar ut i
30 dagar ([niva4.md](niva4.md), [repris.md](repris.md)).
