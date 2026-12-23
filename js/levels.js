// Banorna: 240 st i sex vikar runt dammen Vassvik. Varje vik tillför ett nytt hinder.
// Bana n byggs av ett frö (samma bana för alla, varje gång). Dragen per bana kommer från provspelaren
// (tools/banor.mjs, som spelar varje bana och sparar resultatet i js/drag.js) och ger svårighetskurvan.
// Banmålen (s9): de flesta banor går ut på att rädda ankungarna. Från vik 2 har ungefär var 5:e bana ett annat mål,
// «rensa de 3 översta raderna» (tak) eller «spräck 5 fjäderbubblor» (fjader). Provspelaren väljer bara de banor den
// klarar, och de står i MAL i js/drag.js. En bana som spelaren redan klarat spelas alltid med ankmålet (utanMal).
import { makeGrid, cols, neighbors, get, each, set } from './grid.js';
import { rng, PAL } from './px.js';
import { DRAG, MAL } from './drag.js';
import { NYTT } from './conf.js';

export const PER_VIK = 40, VIKAR = NYTT ? 6 : 5, ANTAL = PER_VIK * VIKAR;
// vikarnas namn, hinder och färg på kartan (namnen översätts i i18n). Vik 6 öppnas efter bana 200 (s10).
export const VIK = [
  { namn: 'Vassviken', nytt: null, farg: PAL.gras[1] },
  { namn: 'Isviken', nytt: 'is', farg: PAL.vatten[0] },
  { namn: 'Stenviken', nytt: 'sten', farg: PAL.sten[1] },
  { namn: 'Maskrosviken', nytt: 'mask', farg: PAL.gul[1] },
  { namn: 'Åskviken', nytt: 'aska', farg: PAL.skiffer[1] },
  { namn: 'Virvelviken', nytt: 'virvel', farg: PAL.lila[1] },
];
// målen: hur många som ska klaras (tak = de översta raderna, fjader = fjäderbubblor)
export const TAK_RADER = 3, FJADRAR = 5;
// bangeneratorns förslag på mål för blocket som bana n ligger i: ett mål per block om fem banor, från vik 2 (bana 41),
// aldrig i bana 1–20 och inte i de två första banorna i en vik (där kommer det nya hindret). Provspelaren
// (tools/banor.mjs) provar banorna i ordning och skriver den första den klarar i MAL. → { blk, mal, banor } | null
const BLOCK = new Map();
export function malBlock(n) {
  if (n <= 40 || n > ANTAL) return null;
  const blk = Math.floor((n - 1) / 5);
  if (BLOCK.has(blk)) return BLOCK.get(blk);
  const r = rng(blk * 4099 + 71), pos = Math.floor(r() * 5), mal = r() < 0.5 ? 'tak' : 'fjader';
  const banor = [0, 1, 2, 3, 4].map((i) => blk * 5 + 1 + (pos + i) % 5).filter((m) => (m - 1) % PER_VIK >= 2);
  const b = banor.length ? { blk, mal, banor } : null;
  BLOCK.set(blk, b); return b;
}
export const vikOf = (n) => Math.min(VIKAR - 1, Math.floor((n - 1) / PER_VIK));

// de tre första banorna är ritade för hand (guiden): bokstaven = färg, D = ankunge, . = tomt
const HAND = {
  1: { rows: ['GGYYRRYYGG', 'GYYRDRYYG'], first: [0, 0, 1, 3, 0, 1, 3], drag: 8 },
  2: { rows: ['BBYYRRYYBB', 'BYYDRRDYB', 'RRBBYYBBRR', 'RBBYDYBBR'], first: [2, 1, 0, 2, 1], drag: 14 },
  3: { rows: ['YYRRBBRRYY', 'YRRBBBRRY', 'GGDGGGGDGG', 'GRRBBBRRG', '.R.BD.B.R.'], first: [3, 0, 2], drag: 16 },
};
const BOK = { R: 0, Y: 1, B: 2, G: 3, P: 4, T: 5 };

function fromHand(h) {
  return makeGrid(h.rows.map((s) => [...s].map((ch) => (ch === '.' ? null : ch === 'D' ? { k: 'duck' } : { k: 'b', c: BOK[ch] }))));
}

// bana n → { n, vik, grid, colors, ducks, drag, first, mal: 'ankor' | 'tak' | 'fjader', malAntal }
//   o.utanMal: banan med ankmålet (spelaren har redan klarat den) · o.mal: tvinga ett mål (provspelaren)
export function level(n, o = {}) {
  n = Math.max(1, Math.min(ANTAL, n | 0));
  const vik = vikOf(n);
  if (HAND[n]) { const g = fromHand(HAND[n]); return { n, vik, grid: g, colors: n === 1 ? 3 : 4, ducks: countDucks(g), drag: DRAG[n] || HAND[n].drag, first: HAND[n].first, mal: 'ankor', malAntal: countDucks(g) }; }
  const k = (n - 1) % PER_VIK, { g, ncol, palette } = generera(n, vik, k, rng(n * 7919 + 13));
  // målet läggs på efteråt med ett eget frö, så att banan i övrigt är exakt densamma som med ankmålet
  const mal = o.mal !== undefined ? o.mal : o.utanMal ? null : (NYTT && MAL[n] ? MAL[n][0] : null);
  const L = { n, vik, grid: g, colors: ncol, ducks: countDucks(g), drag: DRAG[n] || fallbackDrag(g), palette, mal: 'ankor', malAntal: countDucks(g) };
  if (!mal || mal === 'ankor') return L;
  L.mal = mal; L.drag = (o.mal === undefined && MAL[n]?.[1]) || fallbackDrag(g);
  if (mal === 'tak') L.malAntal = TAK_RADER;
  else if (mal === 'fjader') {
    // fem fjäderbubblor utspridda över banan: en vanlig bubbla med en fjäder i (spricker som sin färg)
    const rf = rng(n * 6151 + 29), b = []; each(g, (v, r, c) => { if (v.k === 'b') b.push([r, c]); });
    const lag = Math.max(1, ...b.map(([r]) => r));
    for (let i = 0; i < FJADRAR && b.length; i++) {
      const band = b.filter(([r]) => Math.floor(r / (lag + 1) * FJADRAR) === i), fran = band.length ? band : b;
      const [r, c] = fran[Math.floor(rf() * fran.length)]; get(g, r, c).fj = 1; b.splice(b.findIndex(([x, y]) => x === r && y === c), 1);
    }
    L.malAntal = FJADRAR;
  }
  return L;
}
// hur mycket som är kvar av målet i rutnätet g: tak = bubblor i de översta raderna, fjader = fjäderbubblor
export const malKvar = (L, g) => {
  if (L.mal === 'tak') { let n = 0; for (let r = 0; r < TAK_RADER; r++) for (const v of g.rows[r] || []) if (v) n++; return n; }
  if (L.mal === 'fjader') { let n = 0; each(g, (v) => { if (v.fj) n++; }); return n; }
  return countDucks(g);
};
// bangeneratorn: bana n i vik vik, k = platsen i viken (0–39), rnd = banans frö. Formen, färgerna, ankungarna och hindren.
function generera(n, vik, k, rnd) {
  const ncol = [k < 14 ? 4 : 5, 5, 5, 5, k < 16 ? 5 : 6, 6][vik];
  const nrow = Math.min(16, 7 + Math.floor(k / 5) + vik + (k % 10 === 9 ? 1 : 0));
  const shape = ['full', 'tri', 'zig', 'pelare', 'hal', 'diamant', 'full', 'vag'][Math.floor(rnd() * 8)];
  const palette = [0, 1, 2, 3, 4, 5].sort(() => rnd() - 0.5).slice(0, ncol);
  const rows = [];
  for (let r = 0; r < nrow; r++) {
    const row = [];
    for (let c = 0; c < cols(r); c++) {
      const x = c / (cols(r) - 1), m = Math.abs(x - 0.5) * 2;
      let on = true;
      if (shape === 'tri') on = m <= 1 - r / (nrow + 2);
      else if (shape === 'zig') on = !(r > 2 && ((c + Math.floor(r / 2)) % 5 === 0));
      else if (shape === 'pelare') on = r < 3 || c % 3 !== 1;
      else if (shape === 'hal') on = r < 2 || rnd() > 0.12;
      else if (shape === 'diamant') on = m <= 0.35 + 0.6 * Math.sin(Math.PI * (r + 1) / (nrow + 1));
      else if (shape === 'vag') on = r < nrow - 2 || Math.sin(c * 1.3 + n) > -0.2;
      if (!on) { row.push(null); continue; }
      // färgfläckar: ofta samma färg som grannen till vänster eller ovanför
      let col = palette[Math.floor(rnd() * ncol)];
      const left = row[c - 1], up = rows[r - 1]?.[c - (r & 1 ? 0 : 1) + (rnd() < 0.5 ? 0 : 1)];
      const same = 0.42 - vik * 0.03;
      if (left && left.k === 'b' && rnd() < same) col = left.c; else if (up && up.k === 'b' && rnd() < same * 0.8) col = up.c;
      row.push({ k: 'b', c: col });
    }
    rows.push(row);
  }
  const g = makeGrid(rows);
  const cells = []; each(g, (v, r, c) => cells.push([r, c]));
  const pick = (pred) => { for (let t = 0; t < 60 && cells.length; t++) { const i = Math.floor(rnd() * cells.length), [r, c] = cells[i]; if (pred(r, c)) { cells.splice(i, 1); return [r, c]; } } return null; };
  // ankungarna sitter helst i övre halvan
  const nduck = Math.min(7, vik === 0 ? 2 + Math.floor(k / 10) : 3 + Math.floor(k / 12) + (vik >= 3 ? 1 : 0));
  const djup = Math.max(1, Math.floor(nrow * (0.3 - Math.min(0.15, k * 0.004))));
  for (let i = 0; i < nduck; i++) { const p = pick((r) => r <= djup); if (p) set(g, p[0], p[1], { k: 'duck' }); }
  if (vik >= 1) { const frac = vik === 1 ? 0.05 + k * 0.0025 : 0.07; each(g, (v) => { if (v.k === 'b' && rnd() < frac) v.is = 1; }); }
  if (vik >= 2) { const ns = (vik === 2 ? 1 : 2) + Math.floor(k / 9); for (let i = 0; i < ns; i++) { const p = pick((r) => r >= 1); if (p) set(g, p[0], p[1], { k: 'sten' }); } }
  if (vik >= 3) { const nm = 1 + Math.floor(k / 14); for (let i = 0; i < nm; i++) { const p = pick((r) => r >= 2); if (p) set(g, p[0], p[1], { k: 'mask' }); } }
  if (vik >= 4) { const na = 1 + Math.floor(k / 18); for (let i = 0; i < na; i++) { const p = pick((r) => r >= 2); if (p) set(g, p[0], p[1], { k: 'aska' }); } }
  // vik 6: virvlar som vrider sina grannar ett steg efter varje skott (grid.js virvla)
  if (vik >= 5) { const nv = 1 + Math.floor(k / 16); for (let i = 0; i < nv; i++) { const p = pick((r, c) => r >= 2 && r <= nrow - 3 && c > 0 && c < cols(r) - 1); if (p) set(g, p[0], p[1], { k: 'virvel' }); } }
  dropLoose(g);
  return { g, ncol, palette };
}
// Vinterdammen (s8): tio vinterbanor (i = 1–10) ur bangeneratorn med Isvikens inställningar och ett eget frö, i stigande
// svårighet (platsen i viken 4 → 31). Dragen räknar provspelaren (tools/banor.mjs) och skriver i DRAG[1000 + i].
export const VINTER_N0 = 1000;
// fröna valdes så att provspelarens median stiger från 7 till 16 drag, som Isvikens banor (tools/banor.mjs)
const VINTER_FRO = [19, 9, 11, 6, 20, 2, 11, 19, 5, 3];
export function vinterLevel(i, fro = VINTER_FRO[i - 1]) {
  i = Math.max(1, Math.min(10, i | 0));
  const n = VINTER_N0 + i, k = 4 + (i - 1) * 3, { g, ncol, palette } = generera(n, 1, k, rng(20261220 + i * 7919 + fro * 104729));
  return { n, vik: 1, grid: g, colors: ncol, ducks: countDucks(g), drag: DRAG[n] || fallbackDrag(g), palette, mal: 'ankor', malAntal: countDucks(g) };
}
const countDucks = (g) => { let d = 0; each(g, (v) => { if (v.k === 'duck') d++; }); return d; };
function fallbackDrag(g) { let n = 0; each(g, () => n++); return Math.ceil(n * 0.3 + countDucks(g) * 2 + 4); }
// sådant som inte sitter ihop med taket tas bort (formerna kan lämna öar)
function dropLoose(g) {
  const held = new Set(), st = [];
  (g.rows[0] || []).forEach((v, c) => { if (v) { held.add(c); st.push([0, c]); } });
  while (st.length) { const [a, b] = st.pop(); for (const [x, y] of neighbors(a, b)) if (get(g, x, y) && !held.has(x * 64 + y)) { held.add(x * 64 + y); st.push([x, y]); } }
  each(g, (v, r, c) => { if (!held.has(r * 64 + c)) g.rows[r][c] = null; });
}
// stjärnor efter hur många drag som blev över
export function starsFor(left, drag) { return left >= Math.ceil(drag * 0.4) ? 3 : left >= Math.ceil(drag * 0.18) ? 2 : 1; }
