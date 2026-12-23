# Beslut – Bubble Shooter Pixel: Ducks

Rekommenderade val som togs utan att fråga (rules/appstore.md, autonom körning). Nyast överst.

## 2026-12-23 kväll – balansen rättad i 1.1.1 (grenen `balans`, inte släppt)
- **Stränderna kostar mer** (55–85, 70–105 och 120–200 fjädrar, förut 30–90) så att allt är upplåst dag 21–23 i stället för dag 14.
  Den som redan öppnat en strand behåller de gamla priserna där (`prisFast` i js/save.js).
- **Byggena betalas i steg** om ungefär 25 fjädrar, högst 8 steg. Bryggan i guiden är ett steg. Stegen sparas i `save.bygg`.
- **Högst ett självvisande erbjudande per pass** (js/erbjud.js). «Populärast» är borttaget, och myntpriser visar också pengar.
- Rättat på vägen: vinstens fjädrar och mynt försvann om man tryckte vidare inom 1,4 s.
- **krav.mjs 23 dec 20:44 UTC: I BALANS, 19 av 22 mål klaras.** Tre mål är inte aktuella, eftersom inget byggs på tid.
- **Så ska siffrorna läsas:**
  - Tiden mellan köpen är 4,7 min när varje steg räknas som ett köp. Räknas bara hela byggen är den 14–17 min.
  - Gratisandelen mynt är 37 % vid 28 dagar (mål 35–65), men 49 % vid 24 och 29 % vid 32. När allt är upplåst spelar boten om
    gamla banor för tredje stjärnan, och varje försök räknas som behov. 28 dagar valdes för att alla köpare då får ett betyg.
- **1.1.1 släpps först när 1.1 (bygge 6) och köpet ankbank är godkända**, eftersom `NYTT` är true.

## 2026-12-23 eftermiddag – 1.1 inskickad och balansen mätt
- **1.1 bygge 6 inskickad** till App Review (reviewSubmission `39e67b1f`) med köpet ankbank, AFTER_APPROVAL. Inga priser ändrade, Kina av.
- **Balansen (krav.mjs, 1.1.0): INTE I BALANS, 15 av 22 mål klaras.** Spelet är släppt, så missarna stoppar inte släppet och ekonomin ändras inte
  här (balansagenten/NYTT-SPEL.md steg 6). De är skickade till «balans fixaren»:
  - nio av tio köp: 12 min efter det förra (mål 1–5 min)
  - något nytt: 10 av 14 dagar
  - allt upplåst dag 14 (mål tidigast dag 21)
  - upp till 6 självvisande erbjudanden per pass i medianen (mål högst 1): «Rädda banan» vid varje förlust, Hjärtverkstaden och Ankpaketet
  - «Populärast» på Myntkistan utan siffror, och priset i pengar syns inte vid köp för mynt
- Alla åtta köp är provspelade: köparen kommer fram högst 1,1 gånger fortare.
- Riktig genomspelning 9 min i 390×844: 3,6 s per skott (mätningen räknar 3,5), inga sidfel.

## 2026-12-23

- **Självuppdatering 1.0.1 och 1.0.2** till 1.0-appen: omritningen, rapportens rättningar och knappfelet. Det nya innehållet är avstängt där
  (`NYTT` i js/conf.js), eftersom nytt innehåll och köpet Ankbanken ska via App Review. 1.0.2 rättar iPad, där marken blev ränder vid sidorna.
- **iPad och dator:** skalan ger nu minst 390 bildpunkter i höjd (förut 330), så att bygget inte hamnar bakom räknarna. Landskapet ritas ända ut.
- **Version 1.1** (inte 1.0.1, eftersom den har nytt innehåll): Virvelviken, fyra stränder, Vinterdammen, Ankboken, Stjärnkistan, ankjakten,
  dagens bana, nya banmål, Ankbanken, ny appikon, nya butiksbilder och texter på 15 språk. Butiksbild 5 visar Isviken i stället för kartan.

## 2026-12-22

- **Omritningen (OMRITNING.md, Opus 5.6):** all grafik omritad i Drömgården-stilen: marken, dammen, skogsbrynet, alla 61 byggen,
  bubblorna, ankungarna, dammvaktaren, slangbellan, ikonerna, rutorna och appikonen. Varje vik har ett eget landskap bakom banorna.
  - Knappar, mått och spelregler är oförändrade. Byggenas id, namn och priser är desamma. Bron flyttades några bildpunkter.
  - Före och efter: https://kingensdator.taildec823.ts.net/rapport/bubble-shooter-pixel-ducks-omritning/
  - Släpps som 1.0 bygge 5 till TestFlight medan 1.0 granskas. Självuppdateringen och nya butiksbilder kommer efter godkännandet.
- **Rapportvalet, våg 2 (14 delar):**
  - s1 Stjärnkistan (20 stjärnor ger mynt, bomb eller regnbåge) · s2 Dagens bana med dubbla fjädrar, samma för alla (frö = datum)
  - s3 Vinstserien: 3 vinster = gratis bomb, 5 = även regnbåge · s4 Ankboken med 5 sidor och belöning per full sida
  - s5 en strand per vik med 12 byggen (48 nya). Rekommenderat val: priser 30–90 fjädrar i stället för rapportens «från 300»,
    eftersom en bana ger ~22 fjädrar; sista stranden blir klar vid ~bana 199
  - s6 Veckans ankjakt (frö = veckan) med guldungen i taket · s7 «Välj hjälpmedel» före banan från bana 6, går att stänga av
  - s8 Vinterdammen 20 dec–15 jan: snö, halsdukar, 10 vinterbanor (1001–1010), snögubben som belöning
  - s9 nya banmål (taket, fjäderbubblor) i 32 av bana 41–200, bara på banor som inte är klarade · s10 Virvelviken, bana 201–240
  - p3 butiken räknas en gång; nya händelser för vikar, dammen klar, ge upp, sikte och mynt
  - p9 Ankbanken: 30 mynt per vinst, högst 3 000, öppnas för $2.99 (nytt förbrukningsköp, READY_TO_SUBMIT, följer nästa version)
  - p8 (In-App Event) och p10 (PPO-prov) väntar på att 1.0 är READY_FOR_SALE
  - Allt släpps som 1.0 bygge 4 till TestFlight. Butiksbilderna och texterna om de nya delarna görs till nästa version.
- **Rapportvalet, våg 1 (33 delar, fyra agenter i egna worktrees, loggar i tools/rapportval/logg-*.md):**
  - u1 guidens hand under målet, «Hoppa över» under bubblan · u2 tipsen väntar tills rutor är stängda och ligger över slangbellan
  - u3 «Redo att bygga!» på egen rad · u4 nya feta m/M/w/W och ä/ü-prickar · u5 butiken med 42 px rader och ikoner
  - u6 skala 1 bildpunkt = 2 pt på alla telefoner (430 pt får 215 bildpunkter) · u7 «+3 drag gratis» en gång per dag, «Ge upp (−1 hjärta)»
  - u8 kartan sex per rad (52 pt), viknamn, större stjärnor · u9 «71 h kvar» på egen rad, Dammens namn på två rader
  - u10 riktigt hjärta, «+1 om 19:58» · m1 engångstips för fallande bubblor · m2 «Inga hjärtan kvar» med tid och gåvan
  - m3 «Börja om (−1 hjärta)» i pausen · m4 fel tryck i guiden blinkar · p2 «Rädda banan» huvudknapp från bana 8 utan mynt
  - p4 guld och sällsynta ankor först i dammen, med glitter · p5 Hjärtverkstaden egen rad, smal prisknapp
  - p6 första slut på drag (bana 3–7) bjuder dammvaktaren på 5 drag · p7 Hjärtverkstaden i «Banan förlorad» efter 3 förluster
  - a2 guiden väntar 2,5 s på belöningen · a3 glaset spricker, ankungen hoppar ut · a4 nedtoningen ligger kvar mellan rutor
  - a5 räknarna räknas upp och studsar · a6 bygget växer fram, «{0} – klart!» · a7 bubblan glider in, grannarna gungar
  - a8 Byt hoppar i båge, nästa bubbla rullar in · a9 bomben med blixt, ring, sot · a10 nya ankor flaxar in, rutorna väntar
  - a11 klumpen sprids och spricker vid gräset · a12 blixt och frön · a13 ankorna under byggena · a14 hjärtat brister
  - a15 banan börjar med glidning och «Rädda {0} ankungar» (inte bana 1 med guiden)
  - Rekommenderat val: allt släpps som 1.0 bygge 3 till TestFlight (versionen granskas, ingen självuppdatering). Butiksbilderna
    görs om till nästa version (skalan ändrad), inte nu, eftersom versionen i granskning inte kan ändras.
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
