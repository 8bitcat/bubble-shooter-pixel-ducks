# Logg – agenten «meta» (rapportvalet 22 dec, våg 2)

- **s1** – Stjärnkistan. Ny js/meta.js (logik + bilder i kod: kistan 18×16 på stranden, 12×12 på kartan) och
  js/metarutor.js (rutan «Stjärnkistan», kopplas in i dialogs.js med metaRutor(G, D, R, close)). Varje ny stjärna
  (bara skillnaden när en bana spelas om) läggs i `save.kista`; vid 20 kan kistan öppnas och ger i tur och ordning
  250 mynt, en bomb, en regnbåge (`save.kistor` räknar). Kistan står på stranden ovanför dammen (mellan bänken och bron)
  med «17/20» under, hoppar och får röd prick när den är full; kartan har kistan + stapel + 17/20 till höger om
  «Stjärnor». app.js: G.win lägger nya stjärnor i kistan, G.afterRound öppnar kistrutan när den är full.
  Provat: prov med CDP-tryck (100 ms) i 390×844: tryck på kistan → rutan, full kista → «Öppna» → +250 mynt,
  kista 21→1, «Toppen!» stänger; kartans rad; vinst med 3 nya stjärnor 18→21 och rutan öppnas efter «Till dammen».
  Inga konsolfel.
- **s2** – Dagens bana på riktigt. meta.js `dagens()`: en bana om dagen, fröet är dagens nummer (samma för alla), vald bland
  de senaste 15 klarade banorna och nästa (aldrig bana 1), står fast hela dagen (`save.dag = {d, n, klar}`). Vinst på den
  dubblar fjädrarna en gång; den gamla regeln «dagens första vinst dubblas» (`save.bonusDay`) är borta ur G.win.
  Märkt på Spela-knappen («Bana 12 · Dagens bana» + gul ×2-skylt med fjädern) när det är nästa bana, annars som en egen
  ikonknapp till vänster om Spela (fjädern, ×2, «Bana 7») som startar den; på kartan är dagens bana gul med en fjäder.
  Dagens gåva säger «Dagens bana 7 ger dubbla fjädrar.» och notisen «Dagens bana ger dubbla fjädrar i dag» planeras bara
  när dagens bana finns (guiden klar, bana ≥ 3). Provat i 390×844 med CDP-tryck: knappen till vänster startar bana 7,
  vinst ger fj 10 (5×2, bonus), samma bana igen 5 utan bonus; skärmbilder av Spela, gåvan, kartan. Inga konsolfel.
- **s3** – Vinstserien. `save.serie` räknas upp i G.win och nollas i G.loseHeart (Ge upp, Lämna banan, Börja om). Vid
  3 i rad får nästa bana en gratis bomb, vid 5 i rad även en regnbåge (`serieGava()`): G.play lägger dem i save.boost och i
  `G.arm`, och meta.js `armera(G)` (anropas i app.js frame efter scenen) lägger dem i slungan när banans början är klar,
  genom samma tryckyta som knappen nertill (play.js har inget anrop; se slutrapporten för ett S.arm(k)). Bomb och regnbåge
  en i taget. «Gratis från vinstserien!» stiger över slungan. Spela-knappen visar serien som fem små ankor på överkanten
  (gula = vinster i rad) och bomben/regnbågen som väntar. Provat: serie 2 → vinst → 3; bana med bomben i slungan
  (special=bomb, bomb-antalet oförändrat 1→2→1); serie 5: bomb, skott, sedan regnbåge; loseHeart → 0. Inga konsolfel.
- **s4** – Ankboken. meta.js `SIDOR`: fem sidor (gul ankunge 30 – Vassviken och Åskviken, gräsand 30 – Isviken, mandarinand
  30 – Stenviken, ejder 30 – Maskrosviken, guldunge 4 – Veckans ankjakt), räknade ur `save.raser` som G.win redan fyllde.
  En full sida ger en belöning en gång (`save.bok`): 300 mynt + bomb, 400 + regnbåge, 500 + bomb + regnbåge, 600 + en av
  varje, guldsidan 1 500 + två av varje. Rutan «Ankboken» (metarutor.js): fem flikar med ankungen (skugga när rasen inte
  räddats), namn, «12/30», «Finns i: …», 6×5 platser (ankungen eller dess skugga, ritad med gfx.js duckling()), «Full sida:»
  med belöningen och «Hämta». En ny ras visas i rutan «Ny anka!» första gången (G.afterRound, från bana 4 efter guiden,
  `save.bokSett`) med «Öppna Ankboken». Hemskärmen har nu fem ikonknappar: Banor, Gåva, Ankbok (röd prick när en sida
  kan hämtas), Butik, Meny; orden kortas med fit() till 1/5 av bredden. Provat i 390×844, 375×667 och 430×932 med
  CDP-tryck: «Ny anka!» → «Öppna Ankboken» → gräsandssidan, fliken Gul (30/30) → «Hämta» +300 mynt och bomb, guldsidan,
  «Stäng», ikonknappen öppnar boken. Inga konsolfel.
- **s6** – Veckans ankjakt. meta.js `jakten()`: fröet är ISO-veckonumret (samma för alla) och väljer en av de sex senaste
  banorna spelaren klarat (svårigheten följer spelaren, aldrig nästa bana), byggd av bangeneratorn i levels.js utan
  ändring; står fast hela veckan (`save.jakt = {v, n, klar}`), från bana 6 efter guiden. Den översta ankungen i taket blir
  guldungen: `ritaJakt()` (anropas i app.js frame) ritar en guldunge med blinkande gul ring ovanpå play.js glasbubbla
  (samma läge som play.js lay(), taket V.safeT + 40) och «Rädda guldungen!» när banan börjar. G.play(n, {jakt:true})
  sätter G.jaktAktiv («Försök igen» behåller den, dammen nollar den). Vinst: `save.raser.guld + 1` (dammen och Ankbokens
  guldsida, rutan «Ny anka!» första gången), +50 mynt, men inga stjärnor, ingen kista och inget framsteg på kartan;
  vinstrutan heter «Veckans ankjakt» med «Guldungen är räddad!». Knappen «Ankjakt» (guldungen, röd prick tills rutan
  setts) till höger om Spela öppnar rutan med «6 dagar kvar» och Spela. Med sidoknappar är Spela 104 bred.
  Provat i 390×844 och 375×667 med CDP-tryck: knappen → rutan → Spela → bana 49 med guldungen överst (rad 0), vinst →
  guld 1, lvl och stjärnor oförändrade, jakten klar och knappen borta, «Ny anka!» för guldungen. Inga konsolfel.
- **s7** – Välj hjälpmedel före banan. G.play visar rutan «fore» från bana 6 (efter guiden) i stället för att starta
  direkt: banans mål («Rädda 3 ankungar», «Drag: 6»), «Börja med:» och tre rutor (bomb, regnbåge, sikte). En ruta
  spelaren har är gratis (×N), annars kostar den samma mynt som «Köp 1» i spelet (300/400/200, `BOOST_MYNT` flyttad
  till meta.js); vinstseriens gåvor står redan valda som «Gratis». Mynten visas med vad valet drar. Räcker de inte
  öppnas butiken och rutan kommer tillbaka efter. «Spela» betalar och startar banan med `G.play(n, {direkt, arm,
  gratis, jakt})`, och valet läggs i slungan av `armera()` (gåvan först, sedan bomb/regnbåge en i taget, sikte direkt).
  Valt alternativ: «Visa inte igen» i rutan, och Meny → «Välj hjälpmedel: På/Av» (från bana 6) slår på den igen;
  menyraderna krymper till 24 när de inte får plats. ✕ över en bana («Försök igen», «Börja om») går till dammen.
  «Nästa bana» visar nu rutorna efter rundan (kistan, ny anka …) före rutan för nästa bana.
  Provat i 390×844 och 375×667 med CDP-tryck: 650 mynt, serie 3 → bomben «Gratis» och vald, regnbåge + sikte →
  650 −600, Spela → 50 mynt, i banan bomben i slungan och sikte 5 kvar; 100 mynt + regnbåge → butiken → rutan igen;
  «Visa inte igen» → nästa start direkt; menyraden slår på igen; Börja om → rutan → ✕ → dammen. Inga konsolfel.
- **p9** – Ankbanken (bara koden). meta.js `bankVinst()`: varje vinst (G.win i app.js) lägger 30 mynt i `save.bank`,
  högst 3 000. Bössan (en rosa ankformad sparbössa, `bankBild()`, med ett mynt i springan från 1 200) står på stranden
  med summan under, från första vinsten efter guiden. Rutan «Ankbanken» (metarutor.js): summan mot 3 000, vad banken
  gör, «Kan öppnas vid 1 200 mynt» / «Ankbanken kan öppnas.» / «Ankbanken är full!» och «Öppna · {pris}». Knappen är
  grå under 1 200 och när priset inte kommit från App Store (canBuy() && !pris); på webben «Köp finns i appen».
  Köpet: kop.js `ankbank` ($2.99, inte i butikens ORDER), `coins` läser save.bank, grantProduct sparar summan i
  `save.bankSist` och tömmer banken; tackrutan «{0} mynt har lagts till.» med den summan. Restore rör den inte (inte
  once). Kistan och banken placeras nu per strand (home.js `platser()`): närmast önskat läge där inget bygge, inget
  vatten, ingen snöflinga och inga räknare finns – stränderna från s5 har byggen överallt i övre kanten.
  Rättat i s7: rutan före banan är 186 bred (Regnbåge får plats) och menyraden heter «Välj hjälpmedel: På/Av».
  tools/shot.mjs: `--scen rutor` sätter foreAv (G.play annars öppnar rutan före banan) och fotar fore, kista, ankbok,
  jakt och bank. Provat med testkop i 390×844: 0 → vinst → 30 i banken och bössan syns; 30: knappen grå; 1 500 →
  Öppna → +1 500 mynt, banken 0, tackrutan; 2 990 + vinst → 3 000. Alla fem stränderna fullbyggda i 390×844 och 375×667.
  `shot.mjs --scen rutor` och `--scen start` i 390×844, 430×932 och 375×667: inga konsolfel. («saknar mål spela» i
  start-scenen i 430×932 finns också på master utan mina ändringar.)
