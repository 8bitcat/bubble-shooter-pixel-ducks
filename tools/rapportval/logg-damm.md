# Logg – agenten «damm» (rapportvalet 22 dec)

- **u4** – font.js: egna feta m, M, w och W (8 punkter, en punkts luft mellan staplarna) som ritas utan breddning. Fetstilens
  accenter följer nu den breddade bokstaven och lyfts en rad över gemenerna (fet «ä» och «ü» såg ut som «a» och «O»).
  Provat: testbild med «Till dammen», «Hämta», «Dammkungen», «Zurück zum Teich», «Komm Menü», cs/pl-accenter; butiken och
  vinstrutan på sv och de i 390×844; shot.mjs --scen rutor i 390×844 och 430×932 utan konsolfel.
- **u6** – app.js resize(): telefoner (≤ 440 pt breda) får alltid 1 bildpunkt = 2 pt (skala round(2·dpr)) så länge det ger
  minst 180 × 330; annars (iPad, dator, liggande) största skalan med minst 195 i bredd och 330 i höjd. Mätt (S, W, H):
  375×667@2 4/187/334 (som förut), 390×844 6/195/422, 393×852 6/196/426, 402×874 6/201/437, 414×896@2 4/207/448,
  430×932 6/215/466 (förut 7/184), 440×956 6/220/478 (förut 7/188), iPad 1032×1376@2 8/220/344 (som förut). Startskärmen
  och bana 150 fotade i alla storlekar utan konsolfel; dammen hel på 430 och 440. Kvar för play.js (inte min fil):
  viknamnet bör kortas med fit() mot Ankor – på 375 pt (187 px, oförändrat) nuddar «Maskrosviken» fortfarande Ankor.
- **u10** – gfx.js: ikonen 'heart' är en ritad hjärtform (två bågar, inskärning, spets, glans uppe till vänster) i stället
  för stenen; gäller överallt där hjärtikonen visas. home.js: timern under hjärträknaren skrivs «+1 om 19:58» (ny nyckel
  '+1 om {0}'), på fast plats så att den inte hoppar när siffrorna ändras. Provat: ikonen i 10× förstoring, startskärmen
  i 390×844 och 430×932 utan konsolfel.
- **a5** – home.js: mynt- och fjäderräknarna visar ett eget «visat värde». Ökar talet (gåvan, köp, vinst) väntar räknaren
  0,75 s och tills ingen ruta är öppen, och räknas sedan upp (6–8 steg à 50 ms) med en studs på 1 bildpunkt (ui.js counter:
  bump flyttar nu ikonen också). Minskning visas direkt. Byggkortets stapel följer fjäderräknaren. Export `counterLand(kind, n)`
  för exakta landningar och `counterBusy()`. Den gamla fjäderstudsen som aldrig startades är borttagen. Provat: filmat
  dagens gåva (1250 → 1259 → 1281 → 1300 medan mynten landar) och vinst → Till dammen (44 → 64 fjädrar, 1250 → 1275 mynt),
  inga konsolfel.
- **a6** – home.js: ett nytt bygge växer upp ur marken på 0,3 s (easeOutBack, studsar upp till ~2 punkter och tillbaka),
  avskuret vid varje kolumns egen markkant så att vassen, näckrosorna och stenarna växer ur sin egen plats (pond.js
  `itemLayer(id)`). Texten är nu «{0} – klart!» (neutral i alla språk, i stället för «Näckrosorna är byggd!») och flyttas in
  så att den syns hela. Rättat på köpet: byggkortet visade ingen bild för Vassen (tuvan på andra sidan dammen drog bilden
  utanför), itemIcon tar nu bara den vänstra delen. Provat: filmat bygget av Vassen och Näckrosorna i 390×844, alla tolv
  kortbilder ritade, inga konsolfel.
- **a13** – pond.js drawDucks(): en ankunge som simmar bakom bryggan, roddbåten, ankhuset, lyktan eller vassen (överlappar
  och ligger högre upp än sakens fot) ritas först och saken läggs ovanpå (`itemLayer`), så att ankorna simmar under bryggan
  och bakom båten i stället för över. Ankor framför sakerna ritas sist som förut. Under ett bygge göms saken även där
  (`drawDucks(..., { dolj })`). Ny export `duckPos(i, t)`. Provat: dammen med 12 byggen och 14 ankor fotad i fyra lägen.
- **a10** – home.js: dammen minns vilka ankungar den har visat (`save.dammSett` = antal per ras, sparas i ankor.save). Finns
  fler när dammen öppnas (vinst, Ankpaketets guldunge) flaxar de nya in från närmaste kant i en båge, 0,3 s isär, och landar
  på sin plats med plask (fx.burst + sfx 'plask'). En ny spelare (wins ≤ 1, inget minne) ser sina första ankungar komma; en
  spelare som uppdaterat ser ingen gammal flock flyga in. pond.js: `duckList(nya)` (platserna i ordning, de nya får de första
  platserna av sin ras så att de syns och står kvar) och `drawDucks(..., { nya, hoppa })`. Export `homeBusy()`: sant tills de
  har landat. **Kvar för app.js (inte min del):** afterRound() öppnar notisfrågan/Ankpaketet direkt när dammen öppnas och
  täcker ankorna – den måste vänta på homeBusy(). Provat: vinst bana 12 med 3 räddade → Till dammen, filmat (två flaxar in
  från höger, plask); homeBusy() sant i ~2 s och sedan falskt; dammSett {gul: 11}; shot.mjs --scen start utan konsolfel.
- **p4** – pond.js: platserna fylls i ordningen guld, ejder, mandarin, gräsand och sist gul (förut gul först, så guldungen
  föll utanför de 14 som ritas efter ca bana 7). Guldungen blinkar ofta med ett litet glitterkors, de sällsynta raserna ibland
  med en punkt, och guldungen har en egen bana till vänster om bryggan så att den aldrig göms under den. gfx.js: guldungens
  färger är djupare guld (#ffc830/#e08a10) så att den skiljer sig från de gula – syns även i Ankpaketet och Tack-rutan.
  Provat: sparfil med 22 gula, 5 gräsänder, 3 mandariner och 1 guldunge (30 ankor) – guldungen, mandarinerna och gräsänderna
  syns i dammen, förstorade bilder i fyra lägen, inga konsolfel. **Kvar (dialogs.js/kop.js):** Dammkungens rad ska säga att
  guldbåthuset syns när Båthuset är byggt.
