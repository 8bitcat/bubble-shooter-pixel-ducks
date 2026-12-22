# Logg – agenten «spel» (play.js, fx.js, grid.js, sfx.js)

- **a3** – Ankungen sitter kvar i glaset tills den första grannen spricker (+60 ms). Glaset spricker med ljusblå puffar och en gräddvit ring (fx.ring), ankungen hoppar upp 9 px och flaxar ner till remsan. Räknaren Ankor räknar landade ankungar. Vinst/förlust väntar tills alla landat (timrar i dt i stället för setTimeout). Inga skott när dragen är slut eller alla är räddade. Provat: film.mjs vinst (bildruta 47–90), shot.mjs start + rutor ✓ inga fel, guiden går igenom bana 1.
- **a7** – Bubblan som fastnar glider från bollens slutläge till sin plats på 60 ms, och grannarna som sitter kvar gungar 1 bildpunkt utåt och tillbaka (0,16 s, startar efter 50 ms). Provat: film.mjs byt (bildruta 73–79, inzoomat), shot.mjs start ✓ inga fel.
