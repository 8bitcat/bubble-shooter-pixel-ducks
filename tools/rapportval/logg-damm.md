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
