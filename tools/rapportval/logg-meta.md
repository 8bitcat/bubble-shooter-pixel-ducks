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
