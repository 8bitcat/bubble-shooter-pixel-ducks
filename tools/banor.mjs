// Bangeneratorns provspelare: spelar varje bana (girigt, flera frön) och sätter dragen per bana efter en
// svårighetskurva. Skriver js/drag.js. Kör: node tools/banor.mjs [--fran 1 --till 200] [--koll]
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { level, ANTAL, PER_VIK } from '../js/levels.js';
import { trace, resolve, clone, colorsLeft, count, BW, shooterY, each, cx, cy } from '../js/grid.js';
import { rng } from '../js/px.js';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const fran = +arg('fran', 1), till = +arg('till', ANTAL);

export function spela(L, seed, max = 160) {
  const g = clone(L.grid), rnd = rng(seed);
  const pal = () => { const c = colorsLeft(g); return c.length ? c : (L.palette || [0, 1, 2, 3]); };
  const ny = () => { const c = pal(); return c[Math.floor(rnd() * c.length)]; };
  const first = (L.first || []).slice();
  let cur = first.length ? first.shift() : ny(), nxt = first.length ? first.shift() : ny();
  let ducks = count(g, (v) => v.k === 'duck'), moves = 0;
  while (ducks > 0 && moves < max) {
    const sy = shooterY(g); let best = null;
    const dl = []; each(g, (v, r, c) => { if (v.k === 'duck') dl.push([cx(r, c), cy(r)]); });
    const tried = new Set();
    for (const [col, swap] of [[cur, false], [nxt, true]]) {
      if (swap && col === cur) continue;
      for (let a = 8; a <= 172; a += 2) {
        const tr = trace(g, BW / 2, sy, a * Math.PI / 180);
        if (!tr.cell) continue;
        const key = tr.cell[0] * 64 + tr.cell[1] + ':' + col; if (tried.has(key)) continue; tried.add(key);
        const h = clone(g), res = resolve(h, tr.cell[0], tr.cell[1], { k: 'b', c: col, typ: 'b' });
        const [x, y] = [cx(tr.cell[0], tr.cell[1]), cy(tr.cell[0])];
        const near = dl.length ? Math.min(...dl.map(([a2, b2]) => Math.hypot(a2 - x, b2 - y))) : 0;
        const s = res.freed.length * 1000 + res.popped.length * 10 + res.fell.length * 14 + res.thawed.length * 6 - near / 8 + Math.random() * 0.01;
        if (!best || s > best.s) best = { s, cell: tr.cell, col, swap };
      }
    }
    moves++;
    if (!best) { cur = nxt; nxt = ny(); continue; }
    const res = resolve(g, best.cell[0], best.cell[1], { k: 'b', c: best.col, typ: 'b' });
    ducks -= res.freed.length;
    if (best.swap) nxt = first.length ? first.shift() : ny(); else { cur = nxt; nxt = first.length ? first.shift() : ny(); }
  }
  return ducks > 0 ? max : moves;
}
// marginalen över provspelarens median: generös i början, stramare längre in i varje vik och mot slutet
export function marginal(n) {
  if (n <= 10) return 1.9 - n * 0.04;
  const k = (n - 1) % PER_VIK, vik = Math.floor((n - 1) / PER_VIK);
  return Math.max(1.12, 1.55 - vik * 0.06 - k * 0.006 + (k < 3 ? 0.12 : 0));
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const F = path.join(ROOT, 'js', 'drag.js');
  const old = fs.existsSync(F) ? (await import('../js/drag.js')).DRAG : {};
  const out = { ...old }; const t0 = Date.now(); const rad = [];
  for (let n = fran; n <= till; n++) {
    const L = level(n);
    const runs = [1, 2, 3, 4, 5].map((s) => spela(L, n * 101 + s)).sort((a, b) => a - b);
    const med = runs[2];
    out[n] = Math.max(6, Math.ceil(med * marginal(n)));
    rad.push(`${n}\tvik ${L.vik + 1}\tankor ${L.ducks}\tfärger ${L.colors}\tbot ${runs.join(',')}\tdrag ${out[n]}`);
  }
  console.log(rad.join('\n'));
  if (!process.argv.includes('--koll')) {
    const keys = Object.keys(out).map(Number).sort((a, b) => a - b);
    fs.writeFileSync(F, '// Skrivs av tools/banor.mjs: drag per bana (provspelarens median × marginal). Ändra inte för hand.\nexport const DRAG = {\n' + keys.map((k) => `  ${k}: ${out[k]},`).join('\n') + '\n};\n');
    console.log(`✓ js/drag.js: ${keys.length} banor (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  }
}
