# HANDOVER – Bubble Shooter Pixel: Ducks (2026-12-23 eftermiddag)

## Läget nu
- **App Store:** 1.0 (bygge 1) är ute. **1.1 med bygge 6 är inskickad** 23 dec (reviewSubmission `39e67b1f…`) med köpet ankbank.
  AFTER_APPROVAL. Apple ID 6850623860, bundle `io.eightbitcat.bubbleducks`.
- **Självuppdatering 1.0.2 är ute** till 1.0-appen: omritningen, knappfelet och iPad-rättningen, utan nytt innehåll.
- **TestFlight:** bygge 6 är IN_BETA_TESTING och INSTALLED.
- Butiksbilderna (15 språk, bytta 23 dec) och texterna hör till 1.1 och syns först när den är godkänd.
- **Balansen** är rättad i 1.1.1 på grenen `balans` och släpps när 1.1 är godkänd (BESLUT.md 23 dec kväll). Prov: `node tools/balansprov.mjs`.
  «balans fixaren» äger ekonomin. Mät igen:
  `cd ../balansagenten && node agent.mjs bubbleducks --fron 3 --samtidigt 2`, sedan `node krav.mjs bubbleducks`.
- GitHub `8bitcat/bubble-shooter-pixel-ducks`, pusha som 8bitcat (`gh auth token --user 8bitcat` som http-extraheader).

## NYTT i js/conf.js (viktigt)
- **Tills 1.1 är godkänd:** en självuppdatering måste ha `NYTT = false`, annars når ogranskat innehåll och ett ogranskat köp 1.0-spelarna.
  Kör `node tools/nyttprov.mjs app/www` (10 kontroller) före släppet. Sätt tillbaka `true` efteråt.
- **När 1.1 är ute:** självuppdateringar har `NYTT = true`. Tänk på dem som är kvar på 1.0: köpet ankbank är då godkänt.

## När tornet väcker dig
1. **1.1 godkänd:** gör p8 (In-App Event om nytt innehåll, inga prisord; Vinterdammen till 15 jan) och p10 (PPO-prov på första bilden).
   Markera: `node D:/GamesProjects/kontrolltorn/app/tools/framsteg.mjs --rapport bubble-shooter-pixel-ducks --klar p8,p10`.
2. **1.1 avslagen:** läs svaret via API, rätta, kolla med `asc-app.mjs koll` och skicka igen med `asc-app.mjs skicka`.
3. **Medan 1.1 granskas:** nya ändringar byggs bara som nästa byggnummer till TestFlight (byggkön). Rör inte inskicket.

## Väntar på
- **Apple:** granskningen av 1.1, och därefter p8/p10.

## Efter 1.0
- AI-ljud och musik via grafikkortets kö (KO.md) → `audio/` + `audio/lista.json`, släpps med `node tools/slapp.mjs` (självuppdatering).
  1.0 har syntade ljud (BESLUT.md).

## Verktyg
- `node tools/omrit.mjs fore|efter [filter] [--w --h --lang --ut]`: 38 scener på ~20 s. `python tools/omrit-sida.py` gör tornsidan.
- `node tools/shot.mjs <mapp> --scen start|rutor [--w 430 --h 932] [--lang de]`: skärmbilder och konsolfel. Startscenen
  vinner bana 1 med ett skott och missar ibland på 430, och då skrivs «saknar mål». Det är bara provet, inte spelet.
- `node tools/sprak.mjs [--koll]` kollar språknycklarna (215 nycklar, alla 15 språk kompletta).
  `node tools/rapportval/las-in.mjs` läser in `strangar-*.json` i js/lang.
- `node tools/banor.mjs` räknar banorna och dragen (`js/drag.js`). Utan `--alla` räknas bara banor som saknar drag.
- `node tools/storebilder.mjs`, `tools/iapbild.mjs`, `tools/ikon.mjs` gör butiksbilder, köpbild och ikon.
  `node tools/slapp.mjs <version> "<text>"` gör en självuppdatering.
- App Store Connect: `app/tools/asc-app.mjs` (koll, bygge, bilder, skicka, nyversion), `asc-iap.mjs` (lista, allt),
  `asc-testflight.mjs --bundle io.eightbitcat.bubbleducks`.

## Bevis
- Byggloggen `bygg-1.0.log` (bygge 1–5; bygge 5 VALID kollat 19:04, loggen slutar med 429 i statuskollen), BESLUT.md (alla val, nyast överst), `tools/rapportval/logg-*.md` (prov per del).
- Rapporten med bilder och klipp: `D:\GamesProjects\kontrolltorn\app\rapporter\bubble-shooter-pixel-ducks\` (verktygen i `_verktyg\bubble\`).

## Öppna frågor
- Inga. Rekommenderade val står i BESLUT.md. Ett av dem kan Carl vilja ändra: byggena på stränderna kostar 30–90 fjädrar i stället för
  rapportens «från 300», så att de räcker till ungefär bana 200.
