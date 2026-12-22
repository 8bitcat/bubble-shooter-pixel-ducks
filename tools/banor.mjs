// Bangeneratorns provspelare: spelar varje bana (girigt, fem frön) och sätter dragen per bana efter en
// svårighetskurva. Skriver js/drag.js: DRAG (ankmålet) och MAL (banor med ett annat mål, s9: [mål, drag]).
// Kör: node tools/banor.mjs [--fran 1 --till 240] [--alla] [--koll]
//   Utan --fran/--till räknas också vinterbanorna 1001–1010 (levels.js vinterLevel). Utan --alla räknas bara banor utan drag om (de som redan finns ändras inte, så att spelarnas banor står still).
//   MAL räknas alltid om från bangeneratorns förslag (levels.js malBlock): ett mål per block om fem banor, och bara
//   där provspelaren klarar det i alla fem försöken med en median på högst 50 drag.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { level, ANTAL, PER_VIK, malBlock, malKvar, vinterLevel, VINTER_N0 } from '../js/levels.js';
import { trace, resolve, virvla, clone, colorsLeft, count, BW, shooterY, each, cx, cy } from '../js/grid.js';
import { rng } from '../js/px.js';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const fran = +arg('fran', 1), till = +arg('till', ANTAL);

// ett skott: bollen fastnar, det som spricker spricker och virvlarna vrider sig (vik 6)
const skott = (g, cell, col) => { const res = resolve(g, cell[0], cell[1], { k: 'b', c: col, typ: 'b' }), v = virvla(g); res.freed.push(...v.freed); res.fell.push(...v.fell); return res; };
export function spela(L, seed, max = 160) {
  const g = clone(L.grid), rnd = rng(seed), mal = L.mal || 'ankor';
  const pal = () => { const c = colorsLeft(g); return c.length ? c : (L.palette || [0, 1, 2, 3]); };
  const ny = () => { const c = pal(); return c[Math.floor(rnd() * c.length)]; };
  const first = (L.first || []).slice();
  let cur = first.length ? first.shift() : ny(), nxt = first.length ? first.shift() : ny();
  let kvar = malKvar(L, g), moves = 0;
  while (kvar > 0 && moves < max) {
    const sy = shooterY(g); let best = null;
    // målen som provspelaren siktar mot: ankungarna, fjäderbubblorna eller taket
    const dl = []; each(g, (v, r, c) => { if (mal === 'ankor' ? v.k === 'duck' : mal === 'fjader' ? v.fj : r < 3) dl.push([cx(r, c), cy(r)]); });
    const tried = new Set();
    for (const [col, swap] of [[cur, false], [nxt, true]]) {
      if (swap && col === cur) continue;
      for (let a = 8; a <= 172; a += 2) {
        const tr = trace(g, BW / 2, sy, a * Math.PI / 180);
        if (!tr.cell) continue;
        const key = tr.cell[0] * 64 + tr.cell[1] + ':' + col; if (tried.has(key)) continue; tried.add(key);
        const h = clone(g), res = skott(h, tr.cell, col);
        const [x, y] = [cx(tr.cell[0], tr.cell[1]), cy(tr.cell[0])];
        const near = dl.length ? Math.min(...dl.map(([a2, b2]) => Math.hypot(a2 - x, b2 - y))) : 0;
        const tog = mal === 'ankor' ? res.freed.length : kvar - malKvar(L, h);
        const s = tog * 1000 + (mal !== 'ankor' && malKvar(L, h) === 0 ? 1e6 : 0) + res.popped.length * 10 + res.fell.length * 14 + res.thawed.length * 6 - near / 8 + rnd() * 0.01;
        if (!best || s > best.s) best = { s, cell: tr.cell, col, swap };
      }
    }
    moves++;
    if (!best) { cur = nxt; nxt = ny(); continue; }
    skott(g, best.cell, best.col);
    kvar = malKvar(L, g);
    if (best.swap) nxt = first.length ? first.shift() : ny(); else { cur = nxt; nxt = first.length ? first.shift() : ny(); }
  }
  return kvar > 0 ? max : moves;
}
// marginalen över provspelarens median: generös i början, stramare längre in i varje vik och mot slutet
export function marginal(n) {
  if (n <= 10) return 1.9 - n * 0.04;
  const k = (n - 1) % PER_VIK, vik = Math.floor((n - 1) / PER_VIK);
  return Math.max(1.12, 1.55 - vik * 0.06 - k * 0.006 + (k < 3 ? 0.12 : 0));
}
const prova = (L, n) => [1, 2, 3, 4, 5].map((s) => spela(L, n * 101 + s)).sort((a, b) => a - b);
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const F = path.join(ROOT, 'js', 'drag.js'), alla = process.argv.includes('--alla');
  const gammal = fs.existsSync(F) ? await import('../js/drag.js') : {};
  const out = { ...(gammal.DRAG || {}) }, mal = {}; const t0 = Date.now(); const rad = [];
  for (const [k, v] of Object.entries(gammal.MAL || {})) if (+k < fran || +k > till) mal[k] = v;
  for (let n = fran; n <= till; n++) {
    const L = level(n, { utanMal: true });
    let s = `${n}\tvik ${L.vik + 1}\tankor ${L.ducks}\tfärger ${L.colors}`;
    if (alla || !out[n]) { const runs = prova(L, n); out[n] = Math.max(6, Math.ceil(runs[2] * marginal(n))); s += `\tbot ${runs.join(',')}`; }
    rad.push(s + `\tdrag ${out[n]}`);
  }
  // vinterdammen (s8): vinterbana i = 1–10 har numret 1000 + i och marginalen för samma plats i Isviken
  if (!arg('fran') && !arg('till')) for (let i = 1; i <= 10; i++) {
    const n = VINTER_N0 + i, L = vinterLevel(i);
    let s = `vinter ${i} (${n})\tankor ${L.ducks}\tfärger ${L.colors}`;
    if (alla || !out[n]) { const runs = prova(L, n); out[n] = Math.max(6, Math.ceil(runs[2] * marginal(41 + 4 + (i - 1) * 3))); s += `\tbot ${runs.join(',')}`; }
    rad.push(s + `\tdrag ${out[n]}`);
  }
  // målen: ett per block om fem banor. Bangeneratorns förslag först (målet på sin bana), sedan samma mål på blockets
  // andra banor och sist det andra målet. Ett mål blir av när provspelaren klarar alla fem försöken på högst 50 drag.
  const block = new Set(); for (let n = fran; n <= till; n++) { const b = malBlock(n); if (b) block.add(b); }
  for (const b of [...block].sort((x, y) => x.blk - y.blk)) {
    let s = `block ${b.blk}`;
    for (const m of [b.mal, b.mal === 'tak' ? 'fjader' : 'tak']) {
      for (const n of b.banor) {
        if (n < fran || n > till) continue;
        const runs = prova(level(n, { mal: m }), n), ok = runs[4] < 160 && runs[2] <= 50;
        s += `\t${n} ${m} ${runs.join(',')}`;
        if (ok) { mal[n] = [m, Math.max(6, Math.ceil(runs[2] * marginal(n)))]; s += ` → drag ${mal[n][1]}`; break; }
      }
      if (b.banor.some((n) => mal[n])) break;
    }
    if (!b.banor.some((n) => mal[n])) s += '\t– inget mål klaras, ankmålet';
    rad.push(s);
  }
  console.log(rad.join('\n'));
  if (!process.argv.includes('--koll')) {
    const keys = Object.keys(out).map(Number).sort((a, b) => a - b), mk = Object.keys(mal).map(Number).sort((a, b) => a - b);
    fs.writeFileSync(F, '// Skrivs av tools/banor.mjs: drag per bana (provspelarens median × marginal). Ändra inte för hand.\nexport const DRAG = {\n' + keys.map((k) => `  ${k}: ${out[k]},`).join('\n') + '\n};\n' +
      '// banor med ett annat mål än ankungarna (s9): [mål, drag]. Bara banor som spelaren inte har klarat spelas med målet.\nexport const MAL = {\n' + mk.map((k) => `  ${k}: ['${mal[k][0]}', ${mal[k][1]}],`).join('\n') + '\n};\n');
    console.log(`✓ js/drag.js: ${keys.length} banor, ${mk.length} med annat mål (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  }
}
