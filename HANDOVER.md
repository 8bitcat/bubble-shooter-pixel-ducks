# HANDOVER – Bubble Shooter Pixel: Ducks (2026-12-22 kväll)

## Läget nu
- **App Store:** version 1.0 med **bygge 1** är inskickad till App Review sedan 22 dec (reviewSubmission `343d1731…`) med alla
  7 köp. Status WAITING_FOR_REVIEW, släpps efter godkännandet (AFTER_APPROVAL). Apple ID 6850623860, bundle `io.eightbitcat.bubbleducks`.
- **TestFlight:** byggena 1–5 är VALID och IN_BETA_TESTING, och Carl står som INSTALLED. **Bygge 5** (22 dec 18:25, omritningen) är det senaste.
- **Bygge 1 har ett knappfel som stoppar spelet:** ett fingertryck som varar längre än en bildruta går inte fram. Det är rättat i
  bygge 2 och senare (dfc5132). Räkna med avslag på bygge 1.
- **Omritningen är klar** (grenen omritning, mergad till master): all grafik och appikonen. Sidan med före och efter:
  https://kingensdator.taildec823.ts.net/rapport/bubble-shooter-pixel-ducks-omritning/. Den ligger i **bygge 5** (TestFlight), inte i
  inskicket. Butiksbilderna visar fortfarande den gamla grafiken och ska tas om i 1.0.1.
- **Apprapporten:** https://kingensdator.taildec823.ts.net/rapport/bubble-shooter-pixel-ducks/. 47 av 49 delar är byggda och ligger i
  bygge 4. En rad per del står i BESLUT.md och en logg per agent i `tools/rapportval/logg-*.md`.
- **Nytt köp:** `io.eightbitcat.bubbleducks.ankbank` (Ankbanken, $2.99, förbrukningsköp) står som READY_TO_SUBMIT och skickas med nästa inskick.
- GitHub `8bitcat/bubble-shooter-pixel-ducks` (master pushad), Pages med privacy.html. Pusha som 8bitcat (`gh auth token --user 8bitcat`
  som http-extraheader).

## När tornet väcker dig
1. **Avslag på 1.0 (bygge 1):** läs svaret via API. Koppla bygge 5 (`node app/tools/asc-app.mjs bygge`, som tar det senaste VALID)
   och kolla med `asc-app.mjs koll`. Skicka igen med `asc-app.mjs skicka`, så följer köpet ankbank med. Ändra inga priser.
2. **1.0 godkänd och ute (READY_FOR_SALE), med bygge 1:**
   - Kör först självuppdateringen med omritningen och knappfelet: `node tools/slapp.mjs 1.0.1 "Ny grafik i hela spelet"`.
   - Gör nästa version 1.0.1 med ett nytt bygge från master (`asc-app.mjs nyversion`).
   - Ta nya butiksbilder (`node tools/storebilder.mjs`, eftersom all grafik är omritad) och ladda upp dem (`asc-app.mjs bilder --om`).
   - Uppdatera texterna med stränderna, Vinterdammen, Ankboken och Ankbanken, och skicka in med köpet ankbank.
   - Gör sedan p8 (In-App Event «Rädda ankungarna i vinterdammen», Vinterdammen pågår 20 dec–15 jan) och p10 (PPO-prov på första
     butiksbilden). Markera dem i tornet: `node D:/GamesProjects/kontrolltorn/app/tools/framsteg.mjs --rapport bubble-shooter-pixel-ducks --klar p8,p10`.
3. **1.0 godkänd med bygge 1, och det är bråttom med knappfelet:** självuppdatering är tillåten när versionen är ute. Kör
   `node tools/slapp.mjs 1.0.1 "<text>"` med koden från master, så får spelarna rättningen utan nytt bygge.
4. Väntar en version på granskning: bygg ändringar som nästa byggnummer till TestFlight (`tools/bygg_start.cmd bygg:<nr> <nr> 1.0`
   via byggkön, `jobb.mjs ny --ko bygg`). Koppla inte om bygget och dra inte tillbaka inskicket.

## Väntar på
- **Apple:** granskningen av 1.0, och därefter p8/p10 (står som «väntar» i tornet).
- Inget i byggkön, inget på grafikkortet och inga bakgrundsskal eller vakter i den här sessionen.

## Efter 1.0
- AI-ljud och musik via grafikkortets kö (KO.md) → `audio/` + `audio/lista.json`, släpps med `node tools/slapp.mjs` (självuppdatering).
  1.0 har syntade ljud (BESLUT.md).

## Verktyg
- `node tools/omrit.mjs fore|efter [filter] [--w --h --lang --ut]`: 38 scener på ~20 s. `python tools/omrit-sida.py` gör tornsidan.
- `node tools/shot.mjs <mapp> --scen start|rutor [--w 430 --h 932] [--lang de]`: skärmbilder och konsolfel. Startscenen
  vinner bana 1 med ett skott och missar ibland på 430, och då skrivs «saknar mål». Det är bara provet, inte spelet.
- `node tools/sprak.mjs [--koll]` kollar språknycklarna (218 nycklar, alla 15 språk kompletta).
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
