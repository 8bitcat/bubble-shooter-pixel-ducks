// Spelskärmen: bubbeltaket med ankungarna, slungan, sikte med prickad linje (studs mot kanterna), hjälpmedlen och
// dammremsan nertill dit de räddade ankungarna flaxar. Logiken ligger i grid.js; här är ritning, inmatning och känsla.
import { V, K, hits, iconButton, text, tw, counter, plank, fit } from './ui.js';
import { bubble, duckling, sling, keeper, icon, klot, RAMP } from './gfx.js';
import { banScen, molnBild, stolpbild, balkbild } from './rita.js';
import { vinterNu } from './sasong.js';
import { css, PAL, hash, Pix } from './px.js';
import { trace, resolve, virvla, clone, colorsLeft, count, each, cx, cy, BW, D, R, SHOT_GAP, SHOT_Y, lowestRow, get, neighbors } from './grid.js';
import { level, VIK, malKvar, TAK_RADER } from './levels.js';
import { vinterBana, banaTitel } from './vinter.js';
import { save, persist } from './save.js';
import { sfx } from './sfx.js';
import { fx } from './fx.js';
import { t, tn } from './i18n.js';

const DEG = Math.PI / 180, SPEED = 470;
// ---------- de nya bubblorna och målens ikoner (s9, s10), ritade här i Drömgården-stilen ----------
const BILD = new Map(), CREAM = 0xfff8ec;
const lagra = (key, f) => { let c = BILD.get(key); if (!c) { c = f(); BILD.set(key, c); } return c; };
// fjädern som ligger snett över fjäderbubblan: gräddvit fana med ljuset från vänster, brun penna och egen kontur
const fjader16 = () => lagra('fjader16', () => {
  const P = Pix(16, 16), x0 = 4, y0 = 12, ux = 7, uy = -9, len = Math.hypot(ux, uy);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const ax = x - x0, ay = y - y0, al = (ax * ux + ay * uy) / len, pe = (ax * -uy + ay * ux) / len;
    if (al < 1.5 || al > len - 0.3) continue;
    const w = 2.4 * Math.pow(Math.sin(Math.PI * (al - 1.5) / (len - 1.2)), 0.7);
    if (Math.abs(pe) <= w) P.px(x, y, pe < -0.6 ? PAL.vitt[0] : pe < 0.9 ? PAL.vitt[1] : PAL.vitt[2]);
  }
  P.linje(3, 13, 10, 4, PAL.jord[2]); P.px(3, 13, PAL.jord[3]); P.px(6, 8, 0x7ec4d8); P.px(7, 7, 0x7ec4d8);
  P.kontur(); return P.canvas();
});
export const fjBubbla = (c, is = 0) => lagra(`fjb:${c}:${is}`, () => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 16; const x = cv.getContext('2d');
  x.drawImage(bubble('b', c, is), 0, 0); x.drawImage(fjader16(), 0, 0); return cv;
});
// virveln (vik 6): en vattenbubbla med två gräddvita spiralarmar som snurrar medsols, åt samma håll som den vrider grannarna
export const virvelBild = (f = 0) => lagra('virvel:' + (f & 3), () => {
  const P = Pix(16, 16), V0 = PAL.vatten; klot(P, [V0[1], V0[2], V0[3], V0[4]]);
  for (let arm = 0; arm < 2; arm++) for (let t = 0; t <= 1; t += 0.02) {
    const a = (f & 3) * Math.PI / 4 + arm * Math.PI + t * 2.2 * Math.PI, r = 0.7 + t * 5.2;
    P.px(Math.round(7.5 + Math.cos(a) * r - 0.5), Math.round(7.5 + Math.sin(a) * r - 0.5), t < 0.55 ? CREAM : V0[0]);
  }
  P.px(7, 7, V0[4]); P.px(8, 8, V0[4]); P.kontur(); P.rect(4, 2, 2, 1, CREAM); P.px(3, 3, CREAM); P.px(2, 4, CREAM); return P.canvas();
});
// takets ikon (målet «rensa de översta raderna»): en bjälke med fem små bubblor under
export const takIkon = () => lagra('ikon:tak', () => {
  const P = Pix(12, 12), T = PAL.tra; P.rect(0, 0, 12, 3, T[1]); P.rect(0, 0, 12, 1, T[0]); P.rect(0, 2, 12, 1, T[3]);
  for (const [bx, by, c] of [[1.5, 5.5, 0], [5.5, 5.5, 2], [9.5, 5.5, 1], [3.5, 9, 3], [7.5, 9, 4]]) {
    const ramp = RAMP[c];
    for (let y = 3; y < 12; y++) for (let x = 0; x < 12; x++) { const dx = x - bx, dy = y - by; if (Math.hypot(dx, dy) > 1.95) continue; P.px(x, y, ramp[dx + dy < -1 ? 0 : dx + dy < 1 ? 1 : 2]); }
  }
  P.kontur(); return P.canvas();
});
// bilden för en cell i taket
const cellBild = (v) => (v.k === 'b' ? (v.fj ? fjBubbla(v.c, v.is) : bubble('b', v.c, v.is)) : v.k === 'virvel' ? virvelBild(Math.floor(V.t * 8)) : bubble(v.k, 0, 0));

// stubben som nästa bubbla ligger på
const stubbe = () => lagra('stubbe', () => { const P = Pix(22, 13), T = PAL.tra; P.rect(2, 3, 18, 8, T[2]); P.rect(2, 3, 4, 8, T[1]); P.rect(16, 3, 4, 8, T[3]); for (const x of [8, 12, 15]) P.rect(x, 6, 1, 5, T[3]); P.rect(1, 10, 3, 2, T[2]); P.rect(18, 10, 3, 2, T[3]); P.ellips(10, 3, 9, 2, 0xf4d0a0); P.ellips(11, 3, 9, 2, 0xf4d0a0); P.ellips(10, 3, 5, 1, T[1]); P.rect(9, 3, 4, 1, 0xf4d0a0); P.kontur(); return P.canvas(); });

export function makePlay(G, n) {
  // s8: vinterbanorna 1001–1010. En bana som spelaren redan har klarat spelas alltid som förut, med ankmålet (s9)
  const L = n > 1000 ? vinterBana(n) : level(n, { utanMal: !!save.stars[n] }), g = clone(L.grid);
  L.mal ||= 'ankor';
  const S = { n, L, g, left: L.drag, total: L.ducks, freed: 0, shots: 0, over: false, scroll: 0, scrollV: 0, extra: 0, used: { bomb: 0, regn: 0, sikte: 0 }, mal: L.mal };
  // målet: ankungarna (räknas när de landat), fjäderbubblorna (när fjädern flugit upp till räknaren) eller taket
  const fjStart = count(g, (v) => v.fj), klart = () => (L.mal === 'ankor' ? S.freed >= S.total : malKvar(L, g) === 0);
  let fjTog = 0;
  S.malKvar = () => (L.mal === 'ankor' ? S.total - S.freed : malKvar(L, g));
  // raden i «Slut på drag!»: bild + text om vad som är kvar av målet
  S.malRad = () => {
    const k = S.malKvar();
    if (L.mal === 'fjader') return { bild: fjBubbla(1), text: tn(k, '{0} fjäderbubbla kvar', '{0} fjäderbubblor kvar') };
    if (L.mal === 'tak') return { bild: takIkon(), text: tn(k, '{0} bubbla kvar i taket', '{0} bubblor kvar i taket') };
    return { bild: bubble('duck'), text: tn(k, '{0} ankunge kvar', '{0} ankungar kvar') };
  };
  const first = (L.first || []).slice();
  const pal = () => { const c = colorsLeft(g); return c.length ? c : (L.palette || [0, 1, 2, 3].slice(0, L.colors)); };
  const ny = () => (first.length ? first.shift() : pal()[Math.floor(Math.random() * pal().length)]);
  let cur = ny(), nxt = ny(), special = null, sikte = 0;
  let aim = null, ball = null, swapT = 0, shake = 0, pops = [], falls = [], thaw = [], bump = 0, dangerT = 0, idleT = 0;
  // ankungarna: glaset som väntar på att spricka, de som flaxar ner till remsan och hur många som landat (räknaren Ankor)
  let glass = [], flyers = [], landed = 0, slot = 0, settle = 0;
  // timrar i speltid (dt), så att Playwrights pausade klocka kan filma allt
  const timers = [], later = (s, f) => timers.push({ t: s, f });
  // bubblan som fastnar glider sista biten till sin plats, och grannarna gungar 1 bildpunkt utåt (a7)
  const nud = new Map();
  // Byt: bubblorna hoppar över varandra (0,15 s). Efter ett skott rullar nästa bubbla från Byt in i slungan (a8)
  let flashT = 0;
  const bolts = [], seeds = [];   // åskans blixt och maskrosens frön (a12)   // bombens gräddvita blixt (a9)
  const SWAP = 0.15; let load = null, dropT = 0;
  const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
  // layouten räknas om varje bildruta (telefonens storlek och säkra yta)
  const lay = () => {
    const bx = Math.round((V.W - BW) / 2), top = V.safeT + 40;
    const shotY = Math.min(SHOT_Y + 50, V.H - V.safeB - top - 84);   // höga skärmar: lite längre skott i stället för tomt gräs
    return { bx, top, shotY, sx: bx + BW / 2, sy: top + shotY };
  };
  // taket på skärmen (överkanten av rad 0 när kameran står i toppen): meta.js ritaJakt ritar guldungen efter det
  Object.defineProperty(S, 'taketY', { get: () => lay().top, enumerable: false });
  const targetScroll = (ly) => Math.max(0, cy(Math.max(0, lowestRow(g))) + SHOT_GAP - ly.shotY);
  S.scroll = targetScroll(lay());
  // banans början (a15): kameran glider över taket (0,8 s), ankungarna vinkar och «Rädda N ankungar» syns innan slungan
  // laddas. Ett tryck hoppar direkt till spel. Bana 1 med guiden får ingen början (guidens första steg ska inte störas).
  let intro = !save.guide.klar && n === 1 ? null : { t: 0, dur: 1.5, from: S.scroll > 0 ? 0 : null, to: S.scroll };
  if (intro?.from === 0) S.scroll = 0;
  function endIntro() { if (!intro) return; intro = null; load = { t: 0, dur: 0.24, fran: 'byt' }; dropT = 0.3; }
  const toScreen = (ly, x, y) => [ly.bx + x, ly.top + y - Math.round(S.scroll)];
  const shooterBoard = (ly) => [BW / 2, ly.shotY + S.scroll];
  const angleTo = (ly, x, y) => { let a = Math.atan2(ly.sy - y, x - ly.sx); a = Math.max(8 * DEG, Math.min(172 * DEG, a < -Math.PI / 2 ? Math.PI : a < 0 ? 0 : a)); return a; };
  const shotKind = () => special || 'b';
  const fixColors = () => { const p = pal(); if (!special && !p.includes(cur)) cur = p[Math.floor(Math.random() * p.length)]; if (!p.includes(nxt)) nxt = p[Math.floor(Math.random() * p.length)]; };

  function fire(ang) {
    const ly = lay(), [x0, y0] = shooterBoard(ly);
    const tr = trace(g, x0, y0, ang);
    if (!tr.cell) return;
    ball = { tr, k: shotKind(), c: cur, d: 0, len: pathLen(tr.path), bounced: 0 };
    S.shots++; S.left--; aim = null; idleT = 0;
    sfx('skott');
    if (special) { save.boost[special] = Math.max(0, (save.boost[special] || 0) - 1); persist(); S.used[special === 'bomb' ? 'bomb' : 'regn']++; special = null; load = { t: 0, dur: 0.18, fran: 'ovan' }; }
    else { cur = nxt; nxt = ny(); load = { t: 0, dur: 0.24, fran: 'byt' }; dropT = 0.3; swapT = 0; }
    if (sikte > 0) sikte--;
    G.guide?.event('skott');
  }
  const pathLen = (p) => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
  const posAt = (p, d) => { for (let i = 1; i < p.length; i++) { const s = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (d <= s) { const k = s ? d / s : 0; return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k, i]; } d -= s; } const e = p[p.length - 1]; return [e[0], e[1], p.length]; };

  function land(b) {
    const [r, c] = b.tr.cell;
    const res = resolve(g, r, c, { c: b.c, typ: b.k === 'bomb' ? 'bomb' : b.k === 'regn' ? 'regn' : 'b' });
    if (b.k === 'bomb') { sfx('bomb'); shake = 0.35; flashT = 0.033; }   // blixten: två bildrutor i 60 Hz
    const ly = lay();
    const at = (p) => toScreen(ly, cx(p.r, p.c), cy(p.r));
    const vis = (v) => (v.k === 'b' ? (v.fj ? fjBubbla(v.c) : bubble('b', v.c, 0)) : v.k === 'virvel' ? virvelBild(0) : bubble(v.k, 0, 0));
    if (!res.popped.length && !res.freed.length && b.k === 'b') sfx('fast');
    if (b.k !== 'bomb' && get(g, r, c)) {
      const [ex, ey] = b.tr.end || [cx(r, c), cy(r)];
      nud.set(r * 64 + c, { t: 0, dur: 0.06, ox: ex - cx(r, c), oy: ey - cy(r), glide: 1 });
      for (const [a, b2] of neighbors(r, c)) {
        if (!get(g, a, b2)) continue;
        const vx = cx(a, b2) - cx(r, c), vy = cy(a) - cy(r), l = Math.hypot(vx, vy) || 1;
        nud.set(a * 64 + b2, { t: -0.05, dur: 0.16, dx: vx / l, dy: vy / l });
      }
    }
    const boom = b.k === 'bomb';
    // bomben: allt inom räckhåll spricker utifrån och in i takt med tryckvågen
    const del = res.popped.map((p, i) => (boom ? Math.hypot(cx(p.r, p.c) - cx(r, c), cy(p.r) - cy(r)) / 27 * 0.12 : i * 0.035));
    if (!boom && (res.bolts.length || res.seeds.length)) {
      // blixten springer längs raden (bubblorna spricker i dess riktning); fröna når grannarna innan de spricker
      const grp = []; for (const q of res.bolts) for (let k = q.i + 1; k < q.i + q.n; k++) grp[k] = ['b', q]; for (const q of res.seeds) for (let k = q.i + 1; k < q.i + q.n; k++) grp[k] = ['s', q];
      let tt = 0;
      for (let k = 0; k < del.length; k++) {
        const q = grp[k];
        if (!q) { del[k] = tt; tt += 0.035; continue; }
        del[k] = del[q[1].i] + (q[0] === 'b' ? 0.03 + Math.abs(res.popped[k].c - q[1].c) * 0.016 : 0.16 + (k - q[1].i) * 0.015);
        tt = Math.max(tt, del[k] + 0.035);
      }
      const L = (q) => at(q);
      for (const q of res.bolts) { const [x0, y0] = L(q); bolts.push({ x0, y: y0, xa: ly.bx + R, xb: ly.bx + BW - R, t: -del[q.i] }); }
      for (const q of res.seeds) {
        const [x0, y0] = L(q);
        for (let k = q.i + 1; k < q.i + q.n; k++) { const [x1, y1] = L(res.popped[k]); for (let j = 0; j < 3; j++) seeds.push({ x0, y0, x1: x1 + (j - 1) * 3, y1: y1 - 2 + j * 2, t: -del[q.i] - j * 0.02, h: hash(k, j, 7) }); }
        for (let j = 0; j < 5; j++) { const a = -Math.PI * (0.15 + 0.7 * hash(q.r, j, 8)); seeds.push({ x0, y0, x1: x0 + Math.cos(a) * 26, y1: y0 + Math.sin(a) * 22, t: -del[q.i] - 0.03 * j, h: hash(q.c, j, 9) }); }
      }
    }
    res.popped.forEach((p, i) => { const [x, y] = at(p); pops.push({ x, y, im: p.v.k === 'bomb' ? null : vis(p.v), t: -del[i], c: p.v.k === 'b' ? RAMP[p.v.c][1] : p.v.k === 'bomb' ? PAL.gul[1] : p.v.k === 'mask' ? 0xf0e4cc : p.v.k === 'aska' ? PAL.skiffer[1] : p.v.k === 'virvel' ? PAL.vatten[1] : PAL.sten[1], i, n: boom ? 9 : 6, sp: boom ? 85 : 55, fj: p.v.fj }); });
    if (boom) {   // ring som växer, sot och gnistor
      const [x, y] = at({ r, c });
      fx.ring(x, y, 4, 34, 0.3, 0xfff8ec, 2); fx.ring(x, y, 2, 20, 0.22, PAL.gul[0], 1);
      fx.soot(x, y, 14); fx.burst(x, y, PAL.gul[1], 6, 90); fx.burst(x, y, PAL.rod[1], 4, 70);
    }
    // det som lossnar sprids åt sidorna med olika fart och spricker mot gräset (a11)
    const fc = (v) => (v.k === 'b' ? RAMP[v.c][1] : v.k === 'mask' ? 0xf0e4cc : v.k === 'aska' ? PAL.skiffer[1] : v.k === 'virvel' ? PAL.vatten[1] : PAL.sten[1]);
    const mx = res.fell.reduce((a, p) => a + cx(p.r, p.c), 0) / (res.fell.length || 1);
    let topY = Infinity;
    res.fell.forEach((p, i) => { const [x, y] = at(p); topY = Math.min(topY, y); falls.push({ x, y, im: vis(p.v), c: fc(p.v), vx: (hash(p.r, p.c, 1) - 0.5) * 110 + (cx(p.r, p.c) - mx) * 1.2, vy: -25 - hash(p.r, p.c, 2) * 55, t: -0.06 - i * 0.008, i, fj: p.v.fj }); });
    if (res.fell.length) G.guide?.event('fall');
    res.thawed.forEach((p) => { const [x, y] = at(p); fx.burst(x, y, 0xe8f8ff, 5, 40); sfx('is'); });
    if (res.chain) sfx('aska');
    // ankungen sitter kvar i glaset tills grannen bredvid spricker (a3)
    const when = new Map(); res.popped.forEach((p, i) => when.set(p.r * 64 + p.c, del[i]));
    res.freed.forEach((p, i) => {
      let d = Infinity; for (const [a, b2] of neighbors(p.r, p.c)) { const w = when.get(a * 64 + b2); if (w != null && w < d) d = w; }
      d = d === Infinity ? 0.08 + i * 0.06 : d + 0.06;
      glass.push({ r: p.r, c: p.c, t: -d });
      S.freed++;
      G.guide?.event('anka');
    });
    // virvlarna (vik 6): när allt har spruckit vrider de sina grannar ett steg medsols, i en båge runt virveln
    const vr = virvla(g);
    if (vr.moved.length) {
      const dv = Math.max(0.12, ...del.map((d) => d + 0.05));
      for (const m of vr.moved) {
        const tx = cx(m.r, m.c), ty0 = cy(m.r), ox = cx(m.fr, m.fc) - tx, oy = cy(m.fr) - ty0;
        const runt = Math.hypot(cx(m.vr, m.vc) - tx, cy(m.vr) - ty0) < D + 1 && Math.hypot(cx(m.vr, m.vc) - cx(m.fr, m.fc), cy(m.vr) - cy(m.fr)) < D + 1;
        nud.set(m.r * 64 + m.c, { t: -dv, dur: 0.26, glide: 1, ox, oy, arc: runt ? [cx(m.vr, m.vc) - tx, cy(m.vr) - ty0] : null });
      }
      later(dv, () => sfx('studs'));
      vr.fell.forEach((p, i) => { const [x, y] = at(p); falls.push({ x, y, im: vis(p.v), c: fc(p.v), vx: (hash(p.r, p.c, 1) - 0.5) * 90, vy: -20 - hash(p.r, p.c, 2) * 40, t: -dv - 0.28 - i * 0.008, i, fj: p.v.fj }); });
      vr.freed.forEach((p, i) => { glass.push({ r: p.r, c: p.c, t: -dv - 0.3 - i * 0.06 }); S.freed++; G.guide?.event('anka'); });
    }
    const big = res.popped.length + res.fell.length;
    const ty = res.fell.length ? Math.max(ly.top + 10, Math.round(topY) - 18) : V.H * 0.4;   // «Plums!» ovanför klumpen
    const tw0 = res.bolts.length || res.seeds.length ? Math.max(0.2, Math.max(...del) + 0.1) : 0.2;   // efter blixten och fröna
    if (big >= 10) later(tw0, () => fx.rise(t('Plums!'), V.W / 2, ty, K.gul));
    else if (big >= 6) later(tw0, () => fx.rise(t('Bra!'), V.W / 2, V.H * 0.4, K.cream));
    if (res.popped.length || res.freed.length) G.guide?.event('pop');
    fixColors();
    persist();
    settle = 0.9;   // check() när allt har lagt sig (ankungarna landat)
  }
  // glaset spricker: ljusblå puffar och en vit ring, sedan hoppar ankungen ut och flaxar ner till remsan
  function burstGlass(x, y) {
    sfx('pop', 9);
    fx.burst(x, y, 0xb8e4f4, 6, 55); fx.burst(x, y, 0xe8f8ff, 4, 35);
    fx.ring(x, y, 6, 12, 0.18, 0xfff8ec);
    const n = ++slot, dest = () => [Math.round(V.W * (0.2 + ((n * 37) % 60) / 100)), V.H - Math.max(6, V.safeB - 2)];
    flyers.push({ x0: x, y0: y, t: 0, dest, dir: dest()[0] < x ? -1 : 1 });
    later(0.05, () => sfx('kvack'));
  }
  function arrive(f) {
    sfx('plask'); const [dx, dy] = f.dest(); fx.burst(dx, dy - 2, PAL.vatten[0], 6, 30);
    bump = 0.25; landed++; pond.push({ x: dx, t: 0 });
  }
  const pond = [];   // ankungar som landat i remsan nertill (simmar en stund)
  function check() {
    if (S.over) return;
    if (klart()) { S.over = true; later(0.5, () => G.win(S)); return; }
    if (S.left <= 0 && !ball) { S.over = true; sfx('forlust'); later(0.3, () => G.lose(S)); }
  }
  // «Rädda banan» eller +5 drag för mynt: spelet fortsätter
  S.more = (k = 5) => { S.left += k; S.extra += k; S.over = false; fixColors(); };

  // fjädern ur en fjäderbubbla flyger upp till räknaren, och talet går ner när den kommer fram
  function fjaderFlyger(x, y) {
    fx.fly({ ikon: 'feather', from: [x, y], to: () => [V.W - 80, V.safeT + 11], dur: 0.55, arc: 18, onArrive: () => { fjTog++; bump = 0.25; sfx('fjader'); } });
  }
  // första gången ett nytt mål eller virveln dyker upp: en ruta som säger vad det går ut på (bild = canvas 16×16)
  if (save.guide.klar) {
    const TIPS = {
      mal_tak: ['Nytt mål: taket', 'Spräck bubblorna i de 3 översta raderna. Allt som hänger under faller då också.', takIkon],
      mal_fjader: ['Nytt mål: fjädrar', 'Spräck bubblorna med en fjäder i. De spricker som vanliga bubblor i sin färg.', () => fjBubbla(1)],
      hinder_virvel: ['Virvlar', 'Virveln vrider bubblorna runt sig ett steg efter varje skott. Spräck något bredvid den så försvinner den.', () => virvelBild(0)],
    };
    const nya = [L.mal !== 'ankor' && 'mal_' + L.mal, count(g, (v) => v.k === 'virvel') && 'hinder_virvel'].filter((id) => id && !save.tips[id]);
    for (const id of nya) { save.tips[id] = 1; const [ti, tx, im] = TIPS[id]; later(0, () => G.dlg.show('tip', { title: t(ti), text: t(tx), bild: im() })); }
    if (nya.length) persist();
  }

  // ---------- hjälpmedlen ----------
  // Bomb och regnbåge dras ur förrådet först när skottet går (fire), så att ett hjälpmedel som byts bort eller ångras
  // aldrig försvinner. Sikte dras direkt (det gäller fem skott).
  function boost(k) {
    endIntro();
    if (ball || S.over) return;
    if ((save.boost[k] || 0) <= 0) { G.dlg.show('boost', { k, play: S }); return; }
    if (k !== 'sikte' && special === k) { special = null; return; }   // tryck igen = ångra (inget dras)
    S.arm(k);
  }
  // lägg hjälpmedlet k i slungan utan knappen (meta.js: gratisbomben och rutan före banan) → true om det ligger där
  S.arm = (k) => {
    if (ball || S.over || (save.boost[k] || 0) <= 0) return false;
    if (k === 'sikte') { if (sikte > 0) return false; save.boost.sikte--; sikte = 5; S.used.sikte++; sfx('stjarna', 1); persist(); G.st8?.('hjalpmedel_sikte'); return true; }
    if (special === k) return true;
    special = k; sfx('klick'); G.st8?.('hjalpmedel_' + k);
    return true;
  };
  function swap() { if (intro) { endIntro(); load = null; dropT = 0; } if (ball || special || load) return; [cur, nxt] = [nxt, cur]; swapT = SWAP; sfx('klick'); G.guide?.event('byt'); }

  // ---------- ritning ----------
  function draw(ctx, dt) {
    const ly = lay();
    for (let i = timers.length - 1; i >= 0; i--) { const tm = timers[i]; tm.t -= dt; if (tm.t <= 0) { timers.splice(i, 1); tm.f(); } }
    if (settle > 0) { settle -= dt; if (settle <= 0) { if (glass.length || flyers.length) settle = 0.05; else check(); } }
    // kameran följer den lägsta raden
    const ts = targetScroll(ly);
    if (intro && !G.dlg.open) { intro.t += dt; if (intro.t >= intro.dur) endIntro(); }
    if (intro && intro.from != null) { const k = Math.max(0, Math.min(1, (intro.t - 0.1) / 0.8)); S.scroll = intro.from + (ts - intro.from) * ease(k); }
    else S.scroll += (ts - S.scroll) * Math.min(1, dt * 6);
    let sh = 0; if (shake > 0) { shake -= dt; sh = Math.round(Math.sin(V.t * 70) * 3); }
    ctx.save(); ctx.translate(sh, 0);
    // vikens landskap (rita.js): himlen, bergen eller kullarna, sjön, skogen, hitre stranden och dammremsan; molnen driver
    const wy = V.H - Math.max(8, V.safeB), mark = ly.sy + 14, vinter = vinterNu(), vik = L.vik | 0;
    ctx.drawImage(banScen(vik, vinter, V.W + 2 * V.M, V.H, mark, wy), -V.M, 0);
    for (let i = 0; i < 4; i++) ctx.drawImage(molnBild(vinter ? 1 : vik, i), Math.round(((V.t * (2 + i * 0.7) + i * 71 + 20) % (V.W + 90)) - 45), Math.round(ly.top - 26 + i * (mark - ly.top) * 0.19));
    // vintern och Isviken: glesa snöflingor bakom bubblorna. Åskviken: regn. Maskrosviken: frön som driver
    if (vinter || vik === 1) for (let i = 0; i < 26; i++) { const y = (V.t * (9 + i % 5 * 3) + i * 47) % mark, x = (i * 37 + Math.sin(V.t * 0.8 + i) * 5 + V.W) % V.W; ctx.fillStyle = i % 3 ? '#fff8ec' : '#dceef4'; ctx.fillRect(Math.round(x), Math.round(y), i % 4 ? 1 : 2, i % 4 ? 1 : 2); }
    else if (vik === 4) { ctx.fillStyle = '#c4d4dc'; for (let i = 0; i < 30; i++) { const y = (V.t * 150 + i * 61) % (mark + 20) - 10, x = (i * 43 - y * 0.2 + V.W * 2) % V.W; ctx.fillRect(Math.round(x), Math.round(y), 1, 3); ctx.fillRect(Math.round(x) - 1, Math.round(y) + 3, 1, 2); } }
    else if (vik === 3) for (let i = 0; i < 9; i++) { const x = Math.round((V.t * (5 + i % 3) + i * 53) % (V.W + 10)) - 5, y = Math.round(ly.top + 60 + i * 24 + Math.sin(V.t * 0.7 + i * 2) * 7); if (y > mark - 8) continue; ctx.fillStyle = '#fff8ec'; ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 1); ctx.fillStyle = css(PAL.jord[1]); ctx.fillRect(x, y + 1, 1, 2); }
    // sidostolparna (bollen studsar mot dem) står på marken, och bjälken i taket
    const bw = ly.bx, topp = ((-Math.round(S.scroll) % 48) + 48) % 48 - 48;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, V.W, mark + 4); ctx.clip();
    for (let y = topp; y < mark + 4; y += 48) { ctx.drawImage(stolpbild(bw, vik, vinter, 0), 0, y); ctx.drawImage(stolpbild(V.W - ly.bx - BW, vik, vinter, 1), ly.bx + BW, y); }
    ctx.restore(); ctx.fillStyle = 'rgba(30,26,20,0.28)'; ctx.fillRect(0, mark + 4, bw + 1, 2); ctx.fillRect(ly.bx + BW - 1, mark + 4, bw + 1, 2);
    const beamY = ly.top - Math.round(S.scroll) - 6;
    if (beamY < ly.top - 6) { ctx.fillStyle = K.ink; ctx.fillRect(ly.bx, ly.top - 7, BW, 1); ctx.fillStyle = 'rgba(42,28,30,0.25)'; ctx.fillRect(ly.bx, ly.top - 6, BW, 3); }
    if (beamY > -8 && beamY >= ly.top - 6) ctx.drawImage(balkbild(BW + 6, vinter), ly.bx - 3, beamY - 2);
    // bubblorna
    const clipY = ly.top - 6;   // bubblorna syns aldrig bakom HUD:en
    ctx.save(); ctx.beginPath(); ctx.rect(ly.bx, clipY, BW, ly.sy - 6 - clipY); ctx.clip();
    // målet «rensa taket» (s9): de översta raderna är ljusare, och en gul streckad linje ovanpå bubblorna visar gränsen
    const takY = L.mal === 'tak' ? Math.round(toScreen(ly, 0, 0)[1] + cy(TAK_RADER - 1) + R - 1) : null;
    if (takY != null) { ctx.fillStyle = 'rgba(255,240,160,0.18)'; ctx.fillRect(ly.bx, takY - cy(TAK_RADER - 1) - R, BW, cy(TAK_RADER - 1) + R + 1); }
    const wob = (r, c) => (Math.sin(V.t * 2 + r * 0.7 + c) > 0.97 ? 1 : 0);
    for (const [k, nd] of nud) { nd.t += dt; if (nd.t >= nd.dur) nud.delete(k); }
    each(g, (v, r, c) => {
      let [x, y] = toScreen(ly, cx(r, c), cy(r)); if (y < -10 || y > V.H) return;
      const nd = nud.get(r * 64 + c);
      if (nd?.arc) {   // virveln: bågen runt virvelns mitt (arc = mitten sett från målet)
        const k = ease(Math.max(0, nd.t / nd.dur)), [mx0, my0] = nd.arc, a0 = Math.atan2(nd.oy - my0, nd.ox - mx0), a1 = Math.atan2(-my0, -mx0);
        let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
        const rr = Math.hypot(nd.ox - mx0, nd.oy - my0) * (1 - k) + Math.hypot(mx0, my0) * k;
        x += mx0 + Math.cos(a0 + da * k) * rr; y += my0 + Math.sin(a0 + da * k) * rr;
      } else if (nd?.glide) { const k = Math.max(0, nd.t / nd.dur); x += nd.ox * (1 - k); y += nd.oy * (1 - k); }
      else if (nd && nd.t > 0) { const a = Math.sin((nd.t / nd.dur) * Math.PI); x += Math.round(nd.dx * a); y += Math.round(nd.dy * a); }
      const im = cellBild(v);
      const wave = intro && v.k === 'duck' && Math.floor(intro.t * 6 + c) % 2, X = Math.round(x - 8), Y = Math.round(y - 8 + (v.k === 'duck' ? wob(r, c) : 0));
      ctx.drawImage(im, X, Y);
      if (wave) {   // vingen uppe: tre bildpunkter som vinkar ovanför ryggen
        ctx.fillStyle = css(PAL.gul[0]); ctx.fillRect(X + 4, Y + 6, 1, 1); ctx.fillRect(X + 5, Y + 7, 2, 1);
        ctx.fillStyle = css(PAL.gul[1]); ctx.fillRect(X + 6, Y + 8, 1, 1); ctx.fillStyle = css(0xb8862c); ctx.fillRect(X + 3, Y + 5, 1, 1);
      }
    });
    if (takY != null) for (let x = ly.bx + 2; x < ly.bx + BW - 2; x += 7) { ctx.fillStyle = K.ink; ctx.fillRect(x, takY + 1, 4, 1); ctx.fillStyle = css(PAL.gul[1]); ctx.fillRect(x, takY, 4, 1); }
    // ankungar i glas som väntar på att grannen ska spricka
    for (let i = glass.length - 1; i >= 0; i--) {
      const q = glass[i]; q.t += dt;
      const [x, y] = toScreen(ly, cx(q.r, q.c), cy(q.r));
      if (q.t < 0) { ctx.drawImage(bubble('duck'), Math.round(x - 8), Math.round(y - 8)); continue; }
      glass.splice(i, 1); burstGlass(Math.round(x), Math.round(y));
    }
    // det som spricker och faller
    for (let i = pops.length - 1; i >= 0; i--) {
      const p = pops[i]; p.t += dt;
      if (p.t < 0) { if (p.im) ctx.drawImage(p.im, p.x - 8, p.y - 8); continue; }
      if (!p.done) { p.done = 1; sfx('pop', p.i); fx.burst(p.x, p.y, p.c, p.n || 6, p.sp || 55); if (p.fj) fjaderFlyger(p.x, p.y); }
      if (p.t < 0.08 && p.im) { ctx.drawImage(p.im, p.x - 9, p.y - 9, 18, 18); continue; }
      pops.splice(i, 1);
    }
    ctx.restore();
    // ritas före marken, slungan och knapparna, så att de faller bakom dem och spricker vid gräslinjen
    const grass = ly.sy + 14; let fallPops = 0;
    for (let i = falls.length - 1; i >= 0; i--) {
      const f = falls[i]; f.t += dt;
      if (f.t > 0) {
        f.vy += 420 * dt; f.x += f.vx * dt; f.y += f.vy * dt;
        if (f.x < ly.bx + 8) { f.x = ly.bx + 8; f.vx = Math.abs(f.vx) * 0.5; } else if (f.x > ly.bx + BW - 8) { f.x = ly.bx + BW - 8; f.vx = -Math.abs(f.vx) * 0.5; }
      }
      if (f.y >= grass - 7) {
        falls.splice(i, 1); fx.burst(f.x, grass - 4, f.c, 5, 45); fx.burst(f.x, grass - 3, 0xfff8ec, 2, 30); if (f.fj) fjaderFlyger(f.x, grass - 6);
        if (fallPops++ < 2) sfx('pop', 4 + (f.i % 8));
        continue;
      }
      ctx.drawImage(f.im, Math.round(f.x - 8), Math.round(f.y - 8));
    }
    // åskans blixt: gul sicksack längs raden i 0,2 s, fronten når kanten efter 0,17 s
    for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i]; b.t += dt; if (b.t < 0) continue; if (b.t > 0.2) { bolts.splice(i, 1); continue; }
      const reach = Math.min(1, b.t / 0.17) * Math.max(b.x0 - b.xa, b.xb - b.x0), fl = Math.floor(b.t / 0.05);
      const pts = []; for (let x = b.xa; x <= b.xb; x += 6) if (Math.abs(x - b.x0) <= reach) pts.push([x, b.y + ((Math.round(x / 6) + fl) % 2 ? -3 : 3) + Math.round((hash(x, fl, 3) - 0.5) * 2)]);
      if (b.t > 0.15 && fl % 2) continue;   // flimrar innan den slocknar
      for (let j = 1; j < pts.length; j++) {
        const [xa, ya] = pts[j - 1], [xb, yb] = pts[j], n = Math.max(Math.abs(xb - xa), Math.abs(yb - ya));
        for (let q = 0; q <= n; q++) { const X = Math.round(xa + (xb - xa) * q / n), Y = Math.round(ya + (yb - ya) * q / n); ctx.fillStyle = css(PAL.gul[3]); ctx.fillRect(X, Y - 2, 1, 6); ctx.fillStyle = css(PAL.gul[1]); ctx.fillRect(X, Y - 1, 1, 4); ctx.fillStyle = css(PAL.gul[0]); ctx.fillRect(X, Y, 1, 2); }
      }
    }
    // maskrosens frön: blåser ut till grannarna (0,16 s) och driver sedan vidare uppåt
    for (let i = seeds.length - 1; i >= 0; i--) {
      const f = seeds[i]; f.t += dt; if (f.t < 0) continue; if (f.t > 0.6) { seeds.splice(i, 1); continue; }
      let x, y;
      if (f.t < 0.16) { const k = f.t / 0.16; x = f.x0 + (f.x1 - f.x0) * k; y = f.y0 + (f.y1 - f.y0) * k - Math.sin(k * Math.PI) * 4; }
      else { const k = (f.t - 0.16) / 0.44; x = f.x1 + (f.x1 - f.x0) * 0.4 * k + Math.sin(f.t * 9 + f.h * 6) * 2; y = f.y1 - 14 * k; }
      if (f.t > 0.45 && Math.floor(f.t * 20) % 2) continue;
      ctx.fillStyle = css(PAL.vitt[2]); ctx.fillRect(Math.round(x), Math.round(y) + 1, 1, 2);
      ctx.fillStyle = '#fff8ec'; ctx.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); ctx.fillRect(Math.round(x), Math.round(y) - 1, 1, 1);
    }
    // siktet
    if (aim && !ball) {
      const [x0, y0] = shooterBoard(ly), tr = trace(g, x0, y0, aim.a, sikte > 0 ? 2000 : 150 + 0);
      let acc = 0; ctx.fillStyle = sikte > 0 ? K.gul : '#fff8ec';
      const p = tr.path; let shownBounce = false;
      for (let i = 1; i < p.length; i++) {
        const s = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
        for (let d = (6 - acc % 6) % 6; d < s; d += 6) { const k = d / s, [sx, sy] = toScreen(ly, p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k); if (sy < ly.sy - 10) { const X = Math.round(sx) - 1, Y = Math.round(sy) - 1, f = ctx.fillStyle; ctx.fillStyle = 'rgba(42,28,30,0.5)'; ctx.fillRect(X, Y + 1, 3, 2); ctx.fillStyle = f; ctx.fillRect(X, Y, 2, 2); } }
        acc += s; if (i > 1) shownBounce = true;
      }
      void shownBounce;
      if (sikte > 0 && tr.cell) { const [gx, gy] = toScreen(ly, cx(tr.cell[0], tr.cell[1]), cy(tr.cell[0])); ctx.globalAlpha = 0.45; ctx.drawImage(bubble(special || 'b', cur), Math.round(gx - 8), Math.round(gy - 8)); ctx.globalAlpha = 1; }
    }
    // bollen i luften
    if (ball) {
      const before = posAt(ball.tr.path, ball.d)[2];
      ball.d += SPEED * dt;
      const [bx, by, seg] = posAt(ball.tr.path, Math.min(ball.d, ball.len));
      if (seg > before && seg < ball.tr.path.length) sfx('studs');
      const [x, y] = toScreen(ly, bx, by);
      ctx.drawImage(bubble(ball.k === 'b' ? 'b' : ball.k, ball.c), Math.round(x - 8), Math.round(y - 8));
      if (ball.d >= ball.len) { const b = ball; ball = null; land(b); }
    }
    // marken, slungan, dammvaktaren och nästa bubbla
    // allt som faller stannar bakom markens kant: rita om marken från landskapet ovanpå
    ctx.drawImage(banScen(vik, vinter, V.W + 2 * V.M, V.H, mark, wy), V.M + bw + 1, mark + 1, V.W - 2 * bw - 2, V.H - mark - 1, bw + 1, mark + 1, V.W - 2 * bw - 2, V.H - mark - 1);
    ctx.fillStyle = 'rgba(30,26,20,0.26)'; for (const [x, w] of [[ly.sx - 46, 18], [ly.sx - 8, 16]]) { ctx.fillRect(x, mark, w, 3); ctx.fillRect(x + 2, mark - 1, w - 4, 5); }
    const sl = sling(); ctx.drawImage(sl, ly.sx - 12, ly.sy - 8);
    // gummibandet och bubblan i slungan
    const pull = aim ? 3 : 0;
    for (const s of [-1, 1]) for (let k = 0; k <= 7; k++) { const X = ly.sx + s * (9 - k) - (s < 0 ? 1 : 0), Y = ly.sy - 3 + Math.round(k / 7 * (3 + pull)); ctx.fillStyle = css(PAL.rod[1]); ctx.fillRect(X, Y, 1, 1); ctx.fillStyle = css(PAL.rod[3]); ctx.fillRect(X, Y + 1, 1, 1); }
    const kp = keeper(Math.floor(V.t * 2) % 2 && !aim ? 1 : 0); ctx.drawImage(kp, ly.sx - 48, ly.sy - 16);
    // bubblan i slungan och nästa bubbla (tryck = byt) med ordet «Byt» under (K3); mittpunkterna P0 och P1
    const nx = ly.sx + 30, ny0 = ly.sy - 2, P0 = [ly.sx, ly.sy + pull], P1 = [nx, ny0 + 1];
    let cp = P0, np = P1, visN = true;
    if (swapT > 0) {   // den nya bubblan i slungan hoppar över i en båge, den gamla går under tillbaka till Byt
      swapT -= dt; const k = Math.min(1, 1 - Math.max(0, swapT) / SWAP), e = ease(k), h = Math.sin(k * Math.PI);
      cp = [P1[0] + (P0[0] - P1[0]) * e, P1[1] + (P0[1] - P1[1]) * e - h * 10];
      np = [P0[0] + (P1[0] - P0[0]) * e, P0[1] + (P1[1] - P0[1]) * e + h * 3];
    }
    if (load) {   // efter skottet: nästa bubbla rullar från Byt (två små studsar), eller släpps ner när ett hjälpmedel använts
      load.t += dt; const k = Math.min(1, load.t / load.dur), e = ease(k);
      cp = load.fran === 'byt' ? [P1[0] + (P0[0] - P1[0]) * e, P1[1] + (P0[1] - P1[1]) * e - Math.abs(Math.sin(k * Math.PI * 2)) * 2] : [P0[0], P0[1] - 10 * (1 - e)];
      if (k >= 1) load = null;
    }
    if (dropT > 0) { dropT -= dt; if (dropT > 0.15) visN = false; else np = [P1[0], P1[1] - 10 * Math.max(0, dropT) / 0.15]; }   // ny bubbla faller ner vid Byt
    ctx.drawImage(stubbe(), nx - 11, ny0 + 5);
    if (intro) ctx.drawImage(bubble('b', cur), P1[0] - 8, P1[1] - 8);   // slungan laddas när början är klar
    else {
      if (visN) ctx.drawImage(bubble('b', nxt), Math.round(np[0] - 8), Math.round(np[1] - 8));
      ctx.drawImage(bubble(special || 'b', cur), Math.round(cp[0] - 8), Math.round(cp[1] - 8));
    }
    if (special) { const a = 0.35 + 0.35 * Math.sin(V.t * 8); ctx.globalAlpha = a; ctx.drawImage(icon(special === 'bomb' ? 'bomb' : 'regn'), ly.sx - 6, ly.sy - 22); ctx.globalAlpha = 1; }
    text(ctx, t('Byt'), nx, ny0 + 12, { align: 'center', color: K.cream, outline: K.ink });
    hits.add(nx - 13, ny0 - 13, 26, 34, swap, { sound: false });
    G.targets.byt = [nx - 13, ny0 - 13, 26, 34];
    // hjälpmedlen nertill
    const by = ly.sy + 22, bxs = [V.W / 2 - 64, V.W / 2 - 12, V.W / 2 + 40];   // luft mellan orden (Farbjoker, Tähtäin)
    [['bomb', t('Bomb')], ['regn', t('Regnbåge')], ['sikte', t('Sikte')]].forEach(([k, lab], i) => {
      const on = (k === 'sikte' && sikte > 0) || special === k;
      iconButton(ctx, bxs[i], by, k === 'regn' ? 'regn' : k === 'bomb' ? 'bomb' : 'aim', on && k === 'sikte' ? t('{0} kvar', sikte) : lab, () => boost(k), { badge: (save.boost[k] || 0) - (special === k ? 1 : 0) || (special === k ? '0' : '+'), stil: on ? 'gul' : 'papper' });
      G.targets['boost_' + k] = [bxs[i] - 4, by - 2, 32, 37];
    });
    // dammremsan längst ner: vattnet och ankungarna som landat
    for (let i = 0; i < 9; i++) { const x = Math.floor((i * 29 + V.t * 5) % (V.W + 8)) - 4, y = wy + 5 + (i * 5) % 11; if (y >= V.H - 1) continue; ctx.fillStyle = i % 3 ? css(PAL.vatten[0]) : '#fff8ec'; ctx.fillRect(x, y, 3 + i % 3, 1); }
    for (const d of pond) { d.t += dt; d.x += Math.sin(d.t * 0.8) * 0.15; ctx.drawImage(duckling(0, 1), Math.round(d.x - 6), wy - 3 + (Math.floor(d.t * 2) % 2)); }
    // ankungarna som hoppat ur glaset: ett hopp uppåt (0,22 s), sedan flaxar de i en båge ner till remsan (1 s)
    for (let i = flyers.length - 1; i >= 0; i--) {
      const f = flyers[i]; f.t += dt;
      const HOP = 0.22, FLY = 1.0; let x, y, im;
      if (f.t < HOP) { const k = f.t / HOP; x = f.x0 + f.dir * 4 * k; y = f.y0 - Math.sin(k * Math.PI / 2) * 9; im = duckling(1); }
      else {
        const k = Math.min(1, (f.t - HOP) / FLY), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, [dx, dy] = f.dest(), hx = f.x0 + f.dir * 4, hy = f.y0 - 9;
        x = hx + (dx - hx) * e; y = hy + (dy - 6 - hy) * e + Math.sin(k * Math.PI) * 20; im = duckling(Math.floor(f.t * 12) % 2 ? 1 : 2);
        if (k >= 1) { flyers.splice(i, 1); arrive(f); continue; }
      }
      if (f.dir < 0) { ctx.save(); ctx.translate(Math.round(x + im.width / 2), Math.round(y - im.height / 2)); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0); ctx.restore(); }
      else ctx.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height / 2));
    }
    ctx.restore();
    // HUD: paus, banan, ankorna kvar och dragen
    hud(ctx, ly, dt);
    if (intro && intro.t > 0.1) {
      const s1 = L.mal === 'tak' ? t('Rensa de {0} översta raderna', TAK_RADER) : L.mal === 'fjader' ? tn(L.malAntal, 'Spräck {0} fjäderbubbla', 'Spräck {0} fjäderbubblor', L.malAntal) : tn(S.total, 'Rädda {0} ankunge', 'Rädda {0} ankungar', S.total);
      const bold = tw(s1, { bold: true }) <= V.W - 46, s0 = bold ? s1 : fit(s1, V.W - 46), w = Math.min(V.W - 12, tw(s0, { bold }) + 34), x = Math.round((V.W - w) / 2);   // lång text: vanlig stil
      const low = ly.top + cy(Math.max(0, lowestRow(g))) - Math.round(S.scroll) + 18, y = Math.round(Math.max(ly.top + 30, Math.min(ly.sy - 70, low)));
      const k = Math.min(1, (intro.t - 0.1) / 0.15), out = Math.max(0, (intro.t - (intro.dur - 0.2)) / 0.2);
      ctx.globalAlpha = Math.min(k, 1 - out); plank(ctx, x, y + Math.round((1 - k) * 6), w, 20);
      ctx.drawImage(L.mal === 'tak' ? takIkon() : icon(L.mal === 'fjader' ? 'feather' : 'duck'), x + 7, y + 4 + Math.round((1 - k) * 6));
      text(ctx, s0, x + 23, y + 7 + Math.round((1 - k) * 6), { bold, color: K.cream, shadow: K.ink }); ctx.globalAlpha = 1;
    }
    if (flashT > 0) { ctx.fillStyle = 'rgba(255,248,236,0.85)'; ctx.fillRect(-V.M, 0, V.W + 2 * V.M, V.H); flashT -= dt; }
    // tips om spelaren står still länge (K14: dolda gester)
    idleT += dt;
  }
  function hud(ctx, ly, dt) {
    const y = V.safeT + 3;
    ctx.fillStyle = 'rgba(42,28,30,0.0)';
    iconButton(ctx, 6, y, 'pause', t('Paus'), () => G.dlg.show('pause', S));
    const vik = fit(L.vikText || t(VIK[L.vik].namn), V.W - 126);
    text(ctx, banaTitel(n), 36, y + 3, { bold: true, color: K.cream, outline: K.ink });
    text(ctx, vik, 36, y + 15, { color: K.cream, outline: K.ink });
    // ankor kvar
    if (bump > 0) bump -= dt;
    const ax = V.W - 86;
    if (L.mal === 'ankor') {
      const kvar = Math.max(0, S.total - landed);   // går ner när ankungen landar i remsan (a3)
      counter(ctx, ax, y + 1, 'duck', `${kvar}`, null, { minW: 30, bump: bump > 0 ? -1 : 0 });
      text(ctx, t('Ankor'), ax + 15, y + 18, { align: 'center', color: K.cream, outline: K.ink });
    } else {
      // målet (s9): fjäderbubblorna går ner när fjädern flugit upp hit, taket när bubblorna i de översta raderna är borta
      const kvar = L.mal === 'fjader' ? Math.max(0, fjStart - fjTog) : malKvar(L, g);
      counter(ctx, ax, y + 1, L.mal === 'fjader' ? 'feather' : 'duck', `${kvar}`, null, { minW: 30, bump: bump > 0 ? -1 : 0 });
      if (L.mal === 'tak') { ctx.fillStyle = K.brun; ctx.fillRect(ax, y + 2, 13, 13); ctx.drawImage(takIkon(), ax, y + 3 + (bump > 0 ? -1 : 0)); }
      text(ctx, t(L.mal === 'fjader' ? 'Fjädrar' : 'Taket'), ax + 15, y + 18, { align: 'center', color: K.cream, outline: K.ink });
    }
    G.targets.mal = [ax, y, 40, 30];
    // dragen (röda och pulserande de sista tre)
    const low = S.left <= 3, dx = V.W - 46, s = String(Math.max(0, S.left));
    plank(ctx, dx, y, 40, 18, low ? (Math.sin(V.t * 10) > 0 ? PAL.rod : [PAL.rod[1], PAL.rod[2], PAL.rod[3], PAL.rod[3]]) : null);
    text(ctx, s, dx + 20, y + 5, { align: 'center', bold: true, color: K.cream, shadow: K.ink });
    text(ctx, t('Drag'), dx + 20, y + 21, { align: 'center', color: K.cream, outline: K.ink });
    G.targets.drag = [dx, y, 40, 30];
  }

  // ---------- inmatning ----------
  return {
    S, draw,
    down(x, y) { if (intro) { endIntro(); return; } const ly = lay(); if (ball || S.over || S.left <= 0 || klart() || y > ly.sy - 4) return; aim = { a: angleTo(ly, x, y) }; },
    move(x, y) { if (!aim) return; const ly = lay(); aim.a = angleTo(ly, x, y); G.guide?.event('sikta'); },
    up(x, y) { if (!aim) return; const ly = lay(); if (y == null || y > ly.sy - 4) { aim = null; return; } aim.a = angleTo(ly, x, y); const a = aim.a; aim = null; fire(a); },
    cancel() { aim = null; },
    info: () => ({ intro: !!intro, left: S.left, freed: S.freed, total: S.total, mal: L.mal, malKvar: S.malKvar(), fjTog, cur, nxt, special, sikte, ball: !!ball, shooter: (() => { const ly = lay(); return [ly.sx, ly.sy]; })(), top: lay().top, scroll: S.scroll }),
    // proven: skjut i en vinkel (grader)
    testShoot(deg) { if (!ball && !S.over) fire(deg * DEG); },
    ducksLeft: () => count(g, (v) => v.k === 'duck'),
    grid: g, get: (r, c) => get(g, r, c), R, D,
  };
}
