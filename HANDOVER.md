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

## Bygget
- Bygge hemma: `tools/bygg_start.cmd bygg:<nr> <nr> 1.0` (byggkön, `jobb.mjs kor`), logg i `bygg-1.0.log`.
- Version 1.0 bygge 1 startades 22 dec (byggkön rad 306). Första försöket stoppade på ett syntaxfel i asc-xtool.mjs,
  som är rättat (logg `bygg-1.0-forsok1.log`).

## Kvar till inskick
1. Bygget VALID → `node app/tools/asc-testflight.mjs --bundle io.eightbitcat.bubbleducks` (IN_BETA_TESTING, Carl
   ACCEPTED/INSTALLED).
2. Beställ apprapporten i tornet (`POST /api/rapport`, «Första rapporten efter 1.0 i TestFlight»).
3. `node app/tools/asc-app.mjs bilder` (butiksbilderna i `app/store/skarmbilder/<språk>/`), `bygge`, `koll`.
4. Inga kraschrapporter i TestFlight (`betaFeedbackCrashSubmissions`), sedan `asc-app.mjs skicka` (köpen följer med).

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
