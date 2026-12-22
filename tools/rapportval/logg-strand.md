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
