// Metaspelet runt banorna (rapportvalet 22 dec): Stjärnkistan (s1). Logiken och bilderna här, rutorna i metarutor.js,
// platserna på dammen i home.js och anropen från spelet i app.js.
import { save, persist } from './save.js';
import { PAL, bild } from './px.js';

// ---------- s1 Stjärnkistan: varje ny stjärna läggs i kistan, vid 20 öppnas den (ca var 8:e bana) ----------
// Bara nya stjärnor räknas (en bana som spelas om för tre stjärnor ger skillnaden). Det som blir över går till nästa kista.
export const KISTA_MAL = 20;
const KISTA_GAVOR = [{ coins: 250 }, { bomb: 1 }, { regn: 1 }];
export const kistaGava = () => KISTA_GAVOR[(save.kistor || 0) % KISTA_GAVOR.length];
export const kistaFull = () => (save.kista || 0) >= KISTA_MAL;
export const kistaVisat = () => Math.min(KISTA_MAL, save.kista || 0);
export function kistaStjarnor(n) { if (n > 0) save.kista = (save.kista || 0) + n; }
export function oppnaKista() {
  if (!kistaFull()) return null;
  const g = kistaGava();
  save.kista -= KISTA_MAL; save.kistor = (save.kistor || 0) + 1;
  ge(g); persist();
  return g;
}
// en belöning { coins, bomb, regn, sikte } läggs till
export function ge(g) {
  if (g.coins) save.coins += g.coins;
  for (const b of ['bomb', 'regn', 'sikte']) if (g[b]) save.boost[b] = (save.boost[b] || 0) + g[b];
}

// ---------- bilderna (Drömgården-stilen: ljus uppifrån vänster, sel-out-kontur, markskugga) ----------
const T = PAL.tra, GU = PAL.gul;
// kistan på dammens strand, 18×16; oppen = locket uppfällt och guldet syns
export const kistaBild = (oppen = 0) => bild('kista:' + oppen, 18, 16, (P) => {
  P.skugga(9, 14, 8, 1, 0.3);
  P.rect(2, 7, 14, 7, T[1]); P.rect(2, 7, 1, 7, T[0]); P.rect(15, 7, 1, 7, T[3]); P.rect(3, 12, 12, 2, T[2]);
  P.rect(3, 9, 12, 1, T[2]);
  for (const x of [5, 11]) { P.rect(x, 7, 2, 7, GU[2]); P.rect(x, 7, 1, 7, GU[1]); }
  if (!oppen) {
    P.rect(2, 3, 14, 4, T[1]); P.rect(3, 2, 12, 1, T[0]); P.rect(2, 3, 14, 1, T[0]); P.rect(2, 6, 14, 1, T[3]);
    for (const x of [5, 11]) { P.rect(x, 2, 2, 5, GU[2]); P.rect(x, 2, 1, 5, GU[1]); }
    P.rect(8, 5, 2, 4, GU[1]); P.px(8, 5, GU[0]); P.px(9, 8, GU[3]);
  } else {
    P.rect(3, 6, 12, 1, T[4]); P.rect(4, 5, 10, 2, GU[1]); P.px(5, 5, GU[0]); P.px(9, 4, GU[0]); P.px(10, 5, GU[0]); P.px(12, 5, GU[2]);
    P.rect(2, 0, 14, 3, T[2]); P.rect(3, 0, 12, 1, T[1]); P.rect(2, 3, 14, 1, T[3]);
    for (const x of [5, 11]) P.rect(x, 0, 2, 3, GU[2]);
  }
  P.kontur();
});
// kistan som liten ikon (kartans rad), 12×12
export const kistaIkon = () => bild('kista:ikon', 12, 12, (P) => {
  P.rect(1, 5, 10, 5, T[1]); P.rect(1, 5, 1, 5, T[0]); P.rect(10, 5, 1, 5, T[3]); P.rect(2, 9, 8, 1, T[2]);
  P.rect(1, 2, 10, 3, T[1]); P.rect(2, 1, 8, 1, T[0]); P.rect(1, 4, 10, 1, T[3]);
  P.rect(5, 3, 2, 3, GU[1]); P.px(5, 3, GU[0]);
  P.kontur();
});
