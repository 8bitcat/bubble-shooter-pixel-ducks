// Banorna: 200 st i fem vikar runt dammen Vassvik. Varje vik tillför ett nytt hinder.
// Bana n byggs av ett frö (samma bana för alla, varje gång). Dragen per bana kommer från provspelaren
// (tools/banor.mjs, som spelar varje bana och sparar resultatet i js/drag.js) och ger svårighetskurvan.
import { makeGrid, cols, neighbors, get, each, set } from './grid.js';
import { rng } from './px.js';
import { DRAG } from './drag.js';

export const PER_VIK = 40, VIKAR = 5, ANTAL = PER_VIK * VIKAR;
// vikarnas namn och hinder (namnen översätts i i18n)
export const VIK = [
  { namn: 'Vassviken', nytt: null },
  { namn: 'Isviken', nytt: 'is' },
  { namn: 'Stenviken', nytt: 'sten' },
  { namn: 'Maskrosviken', nytt: 'mask' },
  { namn: 'Åskviken', nytt: 'aska' },
];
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

// bana n → { n, vik, grid, colors, ducks, drag, first }
export function level(n) {
  n = Math.max(1, Math.min(ANTAL, n | 0));
  const vik = vikOf(n);
  if (HAND[n]) { const g = fromHand(HAND[n]); return { n, vik, grid: g, colors: n === 1 ? 3 : 4, ducks: countDucks(g), drag: DRAG[n] || HAND[n].drag, first: HAND[n].first }; }
  const rnd = rng(n * 7919 + 13), k = (n - 1) % PER_VIK;
  const ncol = [k < 14 ? 4 : 5, 5, 5, 5, k < 16 ? 5 : 6][vik];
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
  dropLoose(g);
  return { n, vik, grid: g, colors: ncol, ducks: countDucks(g), drag: DRAG[n] || fallbackDrag(g), palette };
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
