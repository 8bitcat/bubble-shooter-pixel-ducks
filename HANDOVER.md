# HANDOVER – Bubble Shooter Pixel: Ducks (2026-12-22)

## Läget nu
- Spelet är spelbart och klart för 1.0: 200 banor i fem vikar, dammen med tolv byggen, guiden (5 steg, spelaren
  trycker), köpen, notiserna och 15 språk. Allt ritas i kod i Drömgården-stilen.
- Appen finns i App Store Connect: **Apple ID 6850623860**, bundle `io.eightbitcat.bubbleducks`, namn
  «Bubble Shooter Pixel: Ducks», på telefonen «Bubble Ducks».
- I App Store Connect är det här klart: texter på 15 språk, kategorier, åldersgräns 4+, App Privacy (anonym statistik),
  EU-status (DSA), granskningsuppgifter, gratis i alla länder utom Kina. De sju köpen är READY_TO_SUBMIT och har
  granskningsbild.
- GitHub: `8bitcat/bubble-shooter-pixel-ducks` med Pages (`https://8bitcat.github.io/bubble-shooter-pixel-ducks/`,
  integritetssidan `privacy.html`). Pusha som 8bitcat med `gh auth token --user 8bitcat` som http-extraheader.

## Bygget och inskicket
- Bygge hemma: `tools/bygg_start.cmd bygg:<nr> <nr> 1.0` (byggkön, `jobb.mjs kor`), logg i `bygg-1.0.log`.
- **1.0 bygge 1** VALID 22 dec 12:14, IN_BETA_TESTING i gruppen «Intern», Carl INSTALLED.
- **Inskickad till App Review 22 dec** (reviewSubmission `343d1731…`) med alla sju köpen, WAITING_FOR_REVIEW,
  släpps efter godkännande (AFTER_APPROVAL).
- **1.0 bygge 2** (dfc5132: knapparna tar riktiga fingertryck, «Köp mynt» leder tillbaka till «Slut på drag!») VALID 22 dec
  14:10, IN_BETA_TESTING. Bygge 1 i granskningen har knappfelet: vid avslag, koppla bygge 2 (`asc-app.mjs bygge`) och skicka igen.
- **1.0 bygge 4** (22 dec 15:58) i TestFlight: 47 av 49 rapportdelar (BESLUT.md, tools/rapportval/logg-*.md). Vid avslag på
  bygge 1: koppla bygge 4 och skicka igen (köpet ankbank följer med). p8/p10 väntar på READY_FOR_SALE.
- Till nästa version: nya butiksbilder (skalan ändrad, u6) och texter om stränderna, vinterdammen och ankboken.
- Apprapporten: https://kingensdator.taildec823.ts.net/rapport/bubble-shooter-pixel-ducks/ (49 förslag, Carl väljer).
- Butiksbilder: 15 språk × 6,9" / 6,5" / iPad 13" × 5 bilder. `asc-app.mjs` försöker nu igen vid tillfälligt 401.

## Medan versionen granskas
- Ändringar byggs som nytt bygge med samma version och nästa byggnummer (`bygg_start.cmd … 2 1.0`) till TestFlight.
  Koppla aldrig om bygget i versionen som granskas.
- Avslag: läs svaret i App Store Connect via API, rätta, nytt bygge, skicka igen.

## Efter 1.0
- AI-ljud och musik via grafikkortets kö (KO.md) → `audio/` + `audio/lista.json`, släpps med `node tools/slapp.mjs`
  (självuppdatering). Se BESLUT.md.

## Verktyg
- `node tools/shot.mjs shots --scen start|rutor` – skärmbilder och konsolfel.
- `node tools/sprak.mjs [--koll]` – språknycklarna och kontrollen av alla 15 språk (översättarbrief: `tools/OVERSATT.md`).
- `node tools/storebilder.mjs`, `node tools/iapbild.mjs`, `node tools/ikon.mjs` – butiksbilder, köpbild, appikon.
- `node tools/banor.mjs` – banorna och dragen (`js/drag.js`).
- `node tools/slapp.mjs <version> "<text>"` – självuppdatering till appen.

## Öppna frågor
- Inga. Rekommenderade val står i BESLUT.md.
