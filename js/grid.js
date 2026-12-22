// Bubbeltaket: ett hexrutnät där varannan rad är förskjuten en halv bubbla åt höger och har en plats mindre.
// Ren logik utan ritning, så att samma kod används av spelet och av bangeneratorns provspelare (tools/banor.mjs).
//   cell = { k: 'b' bubbla | 'duck' ankunge | 'sten' | 'mask' maskros | 'aska' åskbubbla | 'virvel', c: färg 0–5,
//            is: 1 = frusen, fj: 1 = fjäderbubbla (spricker som en vanlig bubbla i sin färg, räknas för banmålet) }
export const COLS = 10, D = 16, R = 8, RH = 14, BW = COLS * D;
export const cols = (r) => (r & 1 ? COLS - 1 : COLS);
export const cx = (r, c) => R + c * D + (r & 1 ? R : 0);
export const cy = (r) => R + r * RH;
export const valid = (r, c) => r >= 0 && c >= 0 && c < cols(r);

export function makeGrid(rows) { return { rows: rows.map((row, r) => Array.from({ length: cols(r) }, (_, c) => row[c] || null)) }; }
export const get = (g, r, c) => (valid(r, c) && g.rows[r] ? g.rows[r][c] || null : null);
export function set(g, r, c, v) {
  while (g.rows.length <= r) g.rows.push(Array(cols(g.rows.length)).fill(null));
  g.rows[r][c] = v;
}
export const clone = (g) => ({ rows: g.rows.map((row) => row.map((v) => (v ? { ...v } : null))) });
export function each(g, f) { g.rows.forEach((row, r) => row.forEach((v, c) => { if (v) f(v, r, c); })); }
export function lowestRow(g) { for (let r = g.rows.length - 1; r >= 0; r--) if (g.rows[r].some(Boolean)) return r; return -1; }
export function count(g, pred) { let n = 0; each(g, (v) => { if (pred(v)) n++; }); return n; }
export function colorsLeft(g) { const s = new Set(); each(g, (v) => { if (v.k === 'b') s.add(v.c); }); return [...s].sort(); }

export function neighbors(r, c) {
  const o = r & 1;
  const n = [[r, c - 1], [r, c + 1], [r - 1, c - 1 + o], [r - 1, c + o], [r + 1, c - 1 + o], [r + 1, c + o]];
  return n.filter(([a, b]) => valid(a, b));
}

// ---------- skottet ----------
// trace(g, x, y, vinkel) – bollen går från (x, y) åt vinkeln (radianer, 0 = höger, π/2 = rakt upp), studsar mot
// kanterna och fastnar mot taket eller en bubbla. → { path: [[x,y] … ], cell: [r, c] | null, bounces }
export function trace(g, x, y, ang, maxLen = 2000) {
  let dx = Math.cos(ang), dy = -Math.sin(ang);
  const path = [[x, y]], step = 2, hit2 = (D - 3) * (D - 3);
  let len = 0, bounces = 0;
  while (len < maxLen) {
    x += dx * step; y += dy * step; len += step;
    if (x < R) { x = 2 * R - x; dx = -dx; bounces++; path.push([R, y]); }
    else if (x > BW - R) { x = 2 * (BW - R) - x; dx = -dx; bounces++; path.push([BW - R, y]); }
    let hit = y <= R;
    if (!hit) {
      const r0 = Math.floor((y - R) / RH);
      for (let r = r0 - 1; r <= r0 + 1 && !hit; r++) {
        if (r < 0 || !g.rows[r]) continue;
        const c0 = Math.round((x - R - (r & 1 ? R : 0)) / D);
        for (let c = c0 - 1; c <= c0 + 1; c++) {
          if (!get(g, r, c)) continue;
          const ex = cx(r, c) - x, ey = cy(r) - y;
          if (ex * ex + ey * ey < hit2) { hit = true; break; }
        }
      }
    }
    if (hit) { const cell = snap(g, x, Math.max(y, R)); path.push([x, y]); return { path, cell, bounces, end: [x, y] }; }
  }
  path.push([x, y]);
  return { path, cell: null, bounces, end: [x, y] };
}
// den tomma platsen närmast bollen som sitter fast i taket eller i en granne
export function snap(g, x, y) {
  const r0 = Math.round((y - R) / RH);
  let best = null, bd = 1e9;
  for (let r = Math.max(0, r0 - 1); r <= r0 + 1; r++) {
    const c0 = Math.round((x - R - (r & 1 ? R : 0)) / D);
    for (let c = c0 - 1; c <= c0 + 1; c++) {
      if (!valid(r, c) || get(g, r, c)) continue;
      if (r > 0 && !neighbors(r, c).some(([a, b]) => get(g, a, b))) continue;
      const ex = cx(r, c) - x, ey = cy(r) - y, d = ex * ex + ey * ey;
      if (d < bd) { bd = d; best = [r, c]; }
    }
  }
  return best;
}

// ---------- vad som händer när bollen fastnat ----------
// shot = { c: färg, typ: 'b' | 'bomb' | 'regn' } → { popped, fell, freed, thawed, placed, color }
// popped/fell/freed: [{ r, c, v }] i den ordning de sprack (för animationen)
// bolts/seeds: { r, c, i, n } = åskan/maskrosen i (r, c) tog popped[i … i+n-1] (bara för animationen, ändrar inga regler)
export function resolve(g, r, c, shot) {
  const out = { popped: [], fell: [], freed: [], thawed: [], placed: [r, c], color: shot.c, chain: 0, bolts: [], seeds: [] };
  const gone = new Set(), key = (a, b) => a * 64 + b;
  const take = (a, b, list) => {
    const v = get(g, a, b); if (!v || gone.has(key(a, b))) return;
    gone.add(key(a, b)); g.rows[a][b] = null;
    (v.k === 'duck' ? out.freed : list).push({ r: a, c: b, v });
  };
  if (shot.typ === 'bomb') {
    set(g, r, c, null);
    const x0 = cx(r, c), y0 = cy(r);
    each(g, (v, a, b) => { const ex = cx(a, b) - x0, ey = cy(a) - y0; if (ex * ex + ey * ey <= 27 * 27) take(a, b, out.popped); });
    out.popped.unshift({ r, c, v: { k: 'bomb' } });
  } else {
    let color = shot.c;
    if (shot.typ === 'regn') {   // regnbågen tar den färg som ger störst grupp bland grannarna
      let bestN = 0;
      for (const [a, b] of neighbors(r, c)) {
        const v = get(g, a, b); if (!v || v.k !== 'b') continue;
        set(g, r, c, { k: 'b', c: v.c }); const n = group(g, r, c).length;
        if (n > bestN) { bestN = n; color = v.c; }
      }
    }
    out.color = color;
    set(g, r, c, { k: 'b', c: color });
    const grp = group(g, r, c);
    if (grp.length >= 3) {
      for (const [a, b] of grp) {
        const v = get(g, a, b);
        if (v.is) { v.is = 0; out.thawed.push({ r: a, c: b, v }); } else take(a, b, out.popped);
      }
    } else return out;
  }
  // grannarna till det som sprack: ankungar blir fria, maskrosor blåser bort sina grannar, åskan tar hela raden
  const queue = out.popped.map((p) => [p.r, p.c]).concat(out.thawed.map((p) => [p.r, p.c]));
  for (let i = 0; i < queue.length; i++) {
    const [a, b] = queue[i];
    for (const [na, nb] of neighbors(a, b)) {
      const v = get(g, na, nb); if (!v) continue;
      if (v.k === 'duck') take(na, nb, out.popped);
      else if (v.k === 'virvel') take(na, nb, out.popped);   // virveln stillnar när något spricker bredvid den (vik 6)
      else if (v.k === 'mask') {
        out.chain++; const i0 = out.popped.length; take(na, nb, out.popped);
        for (const [ma, mb] of neighbors(na, nb)) { const w = get(g, ma, mb); if (w && w.k !== 'aska' && w.k !== 'mask') { take(ma, mb, out.popped); queue.push([ma, mb]); } }
        out.seeds.push({ r: na, c: nb, i: i0, n: out.popped.length - i0 });
      } else if (v.k === 'aska') {
        out.chain++; const i0 = out.popped.length; take(na, nb, out.popped);
        (g.rows[na] || []).forEach((w, k) => { if (w && w.k !== 'mask' && w.k !== 'aska') { take(na, k, out.popped); queue.push([na, k]); } });
        out.bolts.push({ r: na, c: nb, i: i0, n: out.popped.length - i0 });
      }
    }
  }
  // allt som inte längre hänger i taket faller (ankungarna flaxar ner till dammen)
  const held = new Set(), st = [];
  (g.rows[0] || []).forEach((v, k) => { if (v) { held.add(key(0, k)); st.push([0, k]); } });
  while (st.length) { const [a, b] = st.pop(); for (const [na, nb] of neighbors(a, b)) if (get(g, na, nb) && !held.has(key(na, nb))) { held.add(key(na, nb)); st.push([na, nb]); } }
  each(g, (v, a, b) => { if (!held.has(key(a, b))) take(a, b, out.fell); });
  return out;
}
// ---------- virvlarna (vik 6) ----------
// efter varje skott vrider varje virvel sina grannar ett steg medsols (vänster → uppe vänster → uppe höger → höger →
// nere höger → nere vänster). Taket (rad 0), kanterna och andra virvlar står still. Det som inte längre hänger i
// taket faller. → { moved: [{ r, c, fr, fc, vr, vc }] (från fr,fc till r,c runt virveln vr,vc), fell, freed }
export function virvla(g) {
  const out = { moved: [], fell: [], freed: [] }, vs = [];
  each(g, (v, r, c) => { if (v.k === 'virvel') vs.push([r, c]); });
  if (!vs.length) return out;
  const fran = new Map(); each(g, (v, r, c) => fran.set(v, [r, c]));
  const runt = new Map();
  for (const [r, c] of vs) {
    const o = r & 1;
    const ring = [[r, c - 1], [r - 1, c - 1 + o], [r - 1, c + o], [r, c + 1], [r + 1, c + o], [r + 1, c - 1 + o]]
      .filter(([a, b]) => a > 0 && valid(a, b) && get(g, a, b)?.k !== 'virvel');
    if (ring.length < 2) continue;
    const vals = ring.map(([a, b]) => get(g, a, b));
    if (!vals.some(Boolean)) continue;
    ring.forEach(([a, b], i) => { const v = vals[(i + ring.length - 1) % ring.length]; if (v || g.rows[a]) set(g, a, b, v); if (v) runt.set(v, [r, c]); });
  }
  each(g, (v, r, c) => { const f = fran.get(v); if (f && (f[0] !== r || f[1] !== c)) { const [vr, vc] = runt.get(v); out.moved.push({ r, c, fr: f[0], fc: f[1], vr, vc }); } });
  const key = (a, b) => a * 64 + b, held = new Set(), st = [];
  (g.rows[0] || []).forEach((v, k) => { if (v) { held.add(key(0, k)); st.push([0, k]); } });
  while (st.length) { const [a, b] = st.pop(); for (const [na, nb] of neighbors(a, b)) if (get(g, na, nb) && !held.has(key(na, nb))) { held.add(key(na, nb)); st.push([na, nb]); } }
  each(g, (v, a, b) => { if (!held.has(key(a, b))) { g.rows[a][b] = null; (v.k === 'duck' ? out.freed : out.fell).push({ r: a, c: b, v }); } });
  return out;
}
// bubblorna med samma färg som sitter ihop med (r, c)
export function group(g, r, c) {
  const v0 = get(g, r, c); if (!v0 || v0.k !== 'b') return [];
  const seen = new Set([r * 64 + c]), st = [[r, c]], out = [];
  while (st.length) {
    const [a, b] = st.pop(); out.push([a, b]);
    for (const [na, nb] of neighbors(a, b)) { const v = get(g, na, nb); if (v && v.k === 'b' && v.c === v0.c && !seen.has(na * 64 + nb)) { seen.add(na * 64 + nb); st.push([na, nb]); } }
  }
  return out;
}

// skyttens plats i taket-koordinater: lika långt under den lägsta raden, men aldrig högre än SHOT_Y
export const SHOT_Y = 250, SHOT_GAP = 124;
export const shooterY = (g) => Math.max(SHOT_Y, cy(lowestRow(g)) + SHOT_GAP);
