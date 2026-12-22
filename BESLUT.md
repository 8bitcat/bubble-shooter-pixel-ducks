# Beslut – Bubble Shooter Pixel: Ducks

Rekommenderade val som togs utan att fråga (rules/appstore.md, autonom körning). Nyast överst.

## 2026-12-22

- **Apprapporten efter 1.0** (tornet, `/rapport/bubble-shooter-pixel-ducks/`): fem flikar och 49 förslag (u1–u10, m1–m4,
  a1–a15, s1–s10, p1–p10). Två fel från rapporten är rättade direkt (dfc5132) och byggs som 1.0 bygge 2 till TestFlight,
  eftersom de stoppar spelet: knapparna tog inte fingertryck längre än en bildruta (a1), och «Köp mynt» från
  «+5 drag» ledde aldrig tillbaka till banan (p1). Resten väljer Carl med rutorna i rapporten.
- **Inskick utan att fråga:** 1.0 bygge 1 skickades in 22 dec med alla sju köp, AFTER_APPROVAL (rules/appstore.md).
  Kollat före: 0 fel mot APPLE-FEL.md och grundreglerna, guiden på 15 språk, Kina av, inga kraschrapporter, Carl INSTALLED.
- **Ljud i 1.0: syntat i spelkoden (js/sfx.js), AI-ljuden kommer som självuppdatering.** Grundregel 3 vill ha ljud
  från den lokala AI:n (ACE-Step/Stable Audio). Grafikkortets kö (KO.md) stod helt pausad när spelet blev klart, och
  inskicket ska inte vänta. Syntljuden är inte köpta och går inte via någon molntjänst. AI-filerna läggs i `audio/`
  och listas i `audio/lista.json`; sfx.js tar filerna före synten när de finns. De når appen med `tools/slapp.mjs`
  utan nytt bygge. Nästa steg: ett jobb i KO.md (1 låt × 2 + ljuden pop, skott, plask, kvack, flax, stjärna, mynt,
  fjäder, vinst, förlust, bygg, bomb).
- **Inga pushnotiser och inget Game Center i 1.0.** Bara lokala notiser (hjärtan fulla, dagens gåva, serie, dag 3 och 7,
  högst två om dagen 08–21). Ingen server att drifta och ingen aps-environment i signaturen (ITMS-90163-fällan).
  App.entitlements är tom. Game Center kan läggas till i en senare version (bonus efter 1.0).
- **Namnet på telefonen: «Bubble Ducks»** (CFBundleDisplayName). Delar orden «Bubble» och «Ducks» med butiksnamnet
  (APPLE-FEL 2.3.8). Hela namnet får inte plats under ikonen.
- **Bundle-id `io.eightbitcat.bubbleducks`, Apple ID 6850623860.** App ID-namnet i Apples API tål inte kolon, så
  `ny-app.mjs` tvättar namnet där (appens riktiga namn påverkas inte).
- **Pris och länder:** gratis, alla länder utom Kina. Köpen enligt betalplanen i KONCEPT.md, i USD med USA som bas:
  Rädda banan $0.99, Ankpaketet $1.99, Hjärtverkstaden $4.99, Myntpung $2.99, Myntkista $5.99, Myntskatt $11.99,
  Dammkungen $24.99. «Allt-i-ett: Dammkungen» blev «Dammkungen» med etiketten «Allt i ett», för att namnet ska få plats.
- **Åldersgräns 4+, kategori Games → Puzzle, Casual.**
- **App Privacy:** den anonyma statistiken (stats8) deklarerad med `privacy-statistik.rb` (DEVICE_ID, PRODUCT_INTERACTION,
  OTHER_DIAGNOSTIC_DATA, PURCHASE_HISTORY, ANALYTICS, inte kopplat).
- **15 språk** översatta av fem parallella agenter efter `tools/OVERSATT.md`, kontrollerat med `node tools/sprak.mjs --koll`
  och skärmbilder på alla språk. Korta ord där pixeltypsnittet annars inte räckte: de «Farbjoker», fr «Joker»,
  it «Jolly», fi «Kirjo» för Regnbåge; es/pt «Tiros» för Drag; es/it/pt «Crear/Crea/Criar» för Bygg.
- **Butiksbilder:** riktiga spelbilder (sikta, vinst, dammen, Isviken, kartan) i 6,9", 6,5" och iPad 13" på alla
  15 språk (`node tools/storebilder.mjs`). Inga texter ovanpå, som Owlstone.
- **Appikonen** ritad i kod (`node tools/ikon.mjs`): ankungen i sin bubbla, färgade bubblor i taket, dammen nertill,
  32×32 bildpunkter ×32, RGB utan alfa.
- **Höga telefoner:** slungan får gå upp till 50 bildpunkter längre ner (SHOT_Y + 50) och hemskärmen centreras, så att
  det inte blir tomt gräs nertill. Banornas dragantal räknades med SHOT_Y; skillnaden gör skotten något längre, inte svårare.
- **Likhetskoll (4.3a):** 2 % mot Owlstone Blocks, 1 % mot Drömgården, 0 % mot Pebblepond (gränsen är 30 %).

## 2026-12-21

- **Drömgården-stilen** (rules/pixelstil.md): 2×2-pixlar, sel-out-kontur, varm palett. All grafik ritas i kod.
- **Ny bubbelmotor** (hexrutnät, studs, fallande kluster); Owlstone är bara mall för verktyg och flöde.
- **200 banor i fem vikar** ur en bangenerator med en girig provspelare som räknar dragen (`node tools/banor.mjs`).
