# Logg – agenten «strand» (rapportvalet 22 dec)

- **s5** – En strand per vik efter Vassviken, 48 nya byggen. Ny fil `js/strand.js`: Isviken (snö, isig kant), Stenviken
  (sand, småsten, stenig kant), Maskrosviken (ängsgräs med maskrosor, turkost vatten) och Åskviken (mörkt gräs, pölar,
  grått stormvatten), var och en med tolv byggen ritade i kod i Drömgården-stilen (samma pixelstorlek, ramper från px.js,
  sel-out-kontur via pond.js, markskugga). Samma dammform på alla, så ankornas banor stämmer. `js/pond.js`: `STRANDER`
  (Vassviken = 0), `vy()`/`setVy()` (save.strand), `strandOppen` (när viken öppnas: save.lvl > vik·40), `nextItem()` tar
  strandens nästa, annars den första öppna strand som har något kvar, `build()` byter till sakens strand så att animationen
  syns där, `pondImage(..., s)`, `itemLayer`/`itemIcon` för alla 61 saker, ankorna simmar bakom strandens saker i vattnet.
  Priser 30 → 90 i köpordning (summa 2 815): räknat med provspelarens drag (js/drag.js, kvar ≈ 25 % av dragen, dagens
  bonus +10 %) blir Vassviken klar vid bana ~74, Isviken ~94, Stenviken ~121, Maskrosviken ~157 och Åskviken ~199 (svag
  spelare: 104/131/171, resten med omspel). Ny fil `js/dammval.js`: pilar 22×26 mitt på dammens sidor (röd prick när en
  ny strand öppnats som inte setts, save.strandSett), skylt med strandens namn och prickar nertill; trycket på skylten
  öppnar rutan Dammen. Syns först när två stränder är öppna (bana 41). Skärmens färg följer stranden (`dammFarg()`).
  Rutan Dammen visar strandens tolv byggen och har strandens namn som rubrik. Provat: alla fem stränder fullbyggda i 3×
  (sommar och vinter), alla 60 ikoner, startskärmen i 375×667, 390×844 och 430×932, pilarna och skylten med riktiga
  pekhändelser (CDP touchStart/touchEnd 100 ms) → save.strand byts och rutan öppnas, Bygg i Vassviken (klar) bygger
  Islyktorna och byter till Isviken med animationen, ny spelare (bana 30) ser ingen skillnad, de och es, inga konsolfel.
- **s8** – Vinterdammen. Ny fil `js/sasong.js`: `vinterNu()` sant 20 dec–15 jan, `?vinter=1` tvingar fram och `?vinter=0`
  stänger av. pond.js: snö på marken (lite gräs sticker upp), is i strandkanten och snö ovanpå byggena på alla stränder;
  skärmens färg blir snövit. gfx.js: ankungarna bär randig röd halsduk (även i banan och när de flaxar in), ikonen
  `sno`. Ny fil `js/vinter.js`: tio vinterbanor med numren 1001–1010; de tas ur bangeneratorn (`levels.vinterLevel(i)` om
  den finns, annars Isvikens banor 53, 66, 45, 49, 74, 64, 59, 79, 47, 65 med nya färger ur fröet 20261220 + i, så formen och
  dragen – 10 → 23 – stämmer med provspelaren). Snöflingeknappen «3/10» under fjäderräknaren (syns under säsongen från bana
  11) öppnar rutan Vinterdammen: tio banor i två rader med stjärnor och lås, belöningen och «Spela vinterbana N».
  Banans HUD visar «Vinter 3 / av 10», vinstrutan «Vinterbana 3 klar!» och «Nästa vinterbana». Stjärnorna sparas i
  save.stars[1001…1010]; save.lvl rörs inte. När alla tio är klara byggs Snögubben i Vassviken (för alltid, även efter
  säsongen), dammen byter till Vassviken och rutan «Snögubben» visas. Provat: 375×667, 390×844 och 430×932 med riktiga
  pekhändelser (snöflingan → rutan → Spela vinterbana 3 → banan 1003), vinst på 1001 (Nästa vinterbana) och 1010
  (save.lvl kvar 60, stjärnan sparad, snögubben byggd, rutan köad efter notisfrågan), isens tips kommer på första
  vinterbanan för den som inte sett det, alla tio banor laddas (4–6 ankungar, 61–114 bubblor), ?vinter=0 ser ut som förut,
  inga konsolfel.
