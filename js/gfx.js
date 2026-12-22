// Bilderna i Drömgården-stilen, ritade i kod (inga bildfiler): bubblorna, ankungarna, hindren, slungan, dammvaktaren,
// ikonerna och handen. Allt i bildpunkter med ljus uppifrån vänster, 3–5 toner per material och sel-out-kontur.
import { PAL, Pix, bild, mix, mul, hash } from './px.js';
import { vinterNu } from './sasong.js';
import { sprite, boll } from './rita.js';

// ---------- färgerna på bubblorna (sex varma färger) och deras mönster för färgblinda ----------
export const RAMP = [
  [0xff9a84, 0xe8604c, 0xc23e3a, 0x8c2636],   // 0 röd: prick
  [0xfff0a0, 0xf6d050, 0xd8a030, 0xa87020],   // 1 gul: stjärna
  [0xb8d8ff, 0x5a90dc, 0x3d6cb8, 0x284a88],   // 2 blå: ring
  [0xc8e87a, 0x86c04a, 0x4c8a36, 0x2f5c28],   // 3 grön: romb
  [0xe0b8f0, 0xa874d0, 0x7a4ca8, 0x52307c],   // 4 lila: triangel
  [0xa8e0cc, 0x74c0a8, 0x4e8e7e, 0x2e5c54],   // 5 kricka: ränder
];
export const CSS = RAMP.map((r) => '#' + r[1].toString(16).padStart(6, '0'));
// mönstret i mitten (för färgblinda): en mörk, tydlig form
const MONSTER = [
  ['.xx.', 'xxxx', 'xxxx', '.xx.'],                          // prick
  ['...x...', '..xxx..', 'xxxxxxx', '.xxxxx.', '.xx.xx.'],   // stjärna
  ['.xxxx.', 'xx..xx', 'x....x', 'x....x', 'xx..xx', '.xxxx.'],   // ring
  ['..x..', '.xxx.', 'xxxxx', '.xxx.', '..x..'],             // romb
  ['...x...', '..xxx..', '.xxxxx.', 'xxxxxxx'],              // triangel
  ['xxxxxx', '......', 'xxxxxx', '......', 'xxxxxx'],        // ränder
];
const CREAM = 0xfff8ec, PA2 = 0xe0c890;
// rund kropp: ramp = [ljus, bas, skugga, mörk]. Ljuset träffar uppe till vänster, och nere till höger syns ett svagt
// återsken innanför kanten, så att bubblan blir blank och rund
export function klot(P, ramp, cx = 7.5, cy = 7.5, rad = 6.9, al = 1) {
  for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) {
    const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy); if (d > rad) continue;
    const l = Math.hypot(dx + rad * 0.38, dy + rad * 0.45) / rad, s = (dx * 0.6 + dy * 0.8) / rad;
    let c = ramp[l < 0.5 ? 0 : l < 1.02 ? 1 : l < 1.36 ? 2 : 3]; if (d > rad - 1.5 && s > 0.62) c = ramp[2]; if (d > rad - 1 && s < -0.75) c = mix(ramp[0], CREAM, 0.35);
    P.px(x, y, c, al);
  }
}
const glans = (P, x = 4, y = 3) => { P.rect(x, y, 2, 1, CREAM); P.rect(x - 1, y + 1, 2, 1, CREAM); P.px(x - 1, y + 2, CREAM); P.px(x + 3, y, CREAM); };
const praglat = (P, c, ramp) => { const M = MONSTER[c], ox = 8 - (M[0].length >> 1), oy = 8 - (M.length >> 1); M.forEach((r, y) => [...r].forEach((q, x) => { if (q === 'x') P.px(ox + x, oy + y + (c === 4 ? -1 : 0), ramp[3]); })); };

// bubble(typ, färg, is) → canvas 16×16
export function bubble(k, c = 0, is = 0) {
  return bild(`bub:${k}:${c}:${is}`, 16, 16, (P) => {
    if (k === 'b') {
      const ramp = RAMP[c % 6]; klot(P, ramp); praglat(P, c % 6, ramp); glans(P);
      P.kontur();
      if (is) {   // frusen: ett facetterat isskal med rimfrost upptill, sprickor och istappar
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
          const dx = x - 7.5, dy = y - 7.5, d = Math.hypot(dx, dy), v = Math.atan2(dy, dx), kant = 7.4 + Math.cos(v * 6) * 0.35; if (d > kant) continue;
          const s = (dx * 0.6 + dy * 0.8) / 7; if (d > 5.1 + Math.cos(v * 6) * 0.5) P.px(x, y, s < -0.45 ? 0xffffff : s < 0.2 ? 0xd4f0fa : s < 0.65 ? 0xa4d8ee : 0x78b8dc); else if (dy < -2.6 || Math.abs(dx - dy * 0.7 + 1) < 0.6) P.px(x, y, mix(P.get(x, y), 0xf0fcff, 0.6));
        }
        for (const [x, y] of [[4, 3], [5, 3], [3, 4], [3, 5], [11, 4], [10, 6], [11, 11]]) P.px(x, y, 0xffffff); P.rect(4, 13, 1, 2, 0xc4e8f6); P.rect(9, 14, 1, 2, 0xc4e8f6); P.px(12, 12, 0xc4e8f6);
      }
    } else if (k === 'duck') {   // genomskinlig bubbla med en ankunge i
      klot(P, [0xe4f8ff, 0xbce8f6, 0x98d4ec, 0x7cc0e0], 7.5, 7.5, 6.9, 0.62);
      ankunge(P, 2, 3, 0, 0);
      for (let a = 0; a < 64; a++) { const t = a / 64 * Math.PI * 2, x = Math.round(7.5 + Math.cos(t) * 6.7), y = Math.round(7.5 + Math.sin(t) * 6.7); P.px(x, y, t > 3 && t < 4.9 ? 0xffffff : t > 0.2 && t < 1.5 ? 0xf4c8e0 : t < 2.2 && t >= 1.5 ? 0xc8d0f4 : 0xb8ecf4); }
      P.kontur(); P.rect(4, 2, 2, 1, 0xffffff); P.rect(2, 4, 1, 2, 0xffffff); P.px(3, 3, 0xffffff); P.px(12, 11, 0xffffff); P.px(11, 12, 0xffffff);
    } else if (k === 'sten') {
      // kantig sten: tre plana ytor med skarpa brytningar, en spricka och lite mossa
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const dx = x - 7.5, dy = y - 7.5, v = Math.atan2(dy, dx), d = Math.hypot(dx, dy); if (d > 6.7 + Math.cos(v * 5 + 0.7) * 0.55) continue;
        const topp = dy < -1.4 + dx * 0.25, vanst = dx < 1.6 - dy * 0.35; P.px(x, y, PAL.sten[topp ? (dx < 1.5 ? 0 : 1) : vanst ? 1 : dy > 3.6 - dx * 0.2 ? 3 : 2]);
      }
      for (let x = 2; x < 9; x++) P.px(x, Math.round(6 + (x - 7) * 0.25), PAL.sten[2]); P.linje(9, 6, 7, 13, PAL.sten[3]); P.px(6, 8, PAL.sten[3]); P.px(6, 9, PAL.sten[3]); P.px(5, 10, PAL.sten[3]); P.px(11, 9, PAL.sten[3]); P.px(12, 10, PAL.sten[3]);
      P.rect(4, 3, 3, 1, 0xf0e8d8); P.px(3, 4, 0xf0e8d8); P.rect(10, 3, 2, 1, PAL.gras[1]); P.rect(10, 4, 3, 1, PAL.gras[2]); P.px(12, 5, PAL.gras[3]); P.px(4, 12, PAL.gras[2]); P.kontur();
    } else if (k === 'mask') {   // maskrosboll: fröfallskärmar i två ringar runt en brun mitt
      klot(P, [0xfff8ec, 0xf4ecdc, 0xdcd0b8, 0xb8a888]);
      for (const [n, r, o] of [[8, 3.4, 0.2], [12, 5.8, 0]]) for (let i = 0; i < n; i++) { const t = o + i / n * Math.PI * 2, x = Math.round(7.5 + Math.cos(t) * r), y = Math.round(7.5 + Math.sin(t) * r); P.px(x, y, r > 5 ? 0xffffff : 0xb8a07c); if (r > 5) P.px(Math.round(7.5 + Math.cos(t) * 4.6), Math.round(7.5 + Math.sin(t) * 4.6), 0xc8b898); }
      P.rect(6, 6, 4, 4, PAL.jord[1]); P.rect(6, 6, 2, 2, PAL.jord[0]); P.rect(8, 8, 2, 2, PAL.jord[3]); P.del(6, 6); P.px(6, 6, 0xf4ecdc); P.px(9, 9, 0xdcd0b8); P.px(9, 6, 0xf4ecdc); P.px(6, 9, 0xdcd0b8);
      P.kontur(); for (const [x, y] of [[1, 3], [14, 4], [2, 13], [13, 13], [8, 0]]) P.px(x, y, CREAM);
    } else if (k === 'aska') {   // åskbubbla: moln i toppen, mörk himmel och en gul blixt
      klot(P, [0x7c9cb4, 0x54708c, 0x40566e, 0x2e4058]);
      for (const [x, y, r] of [[4, 5, 2], [8, 3, 2], [11, 5, 2], [7, 5, 2]]) boll(P, x, y, r, r - 1, [0xe8ecec, 0xc4d0d4, 0x98acb8, 0x7c94a4]);
      for (const [x, y, w] of [[8, 6, 3], [7, 7, 3], [6, 8, 3], [6, 9, 5], [8, 10, 2], [7, 11, 2], [7, 12, 1]]) { P.rect(x, y, w, 1, PAL.gul[1]); P.px(x, y, PAL.gul[0]); } P.px(10, 9, PAL.gul[2]); P.px(9, 10, PAL.gul[2]);
      P.kontur();
    } else if (k === 'bomb') {
      klot(P, [0x9a7668, 0x664840, 0x4a332e, 0x362422], 7, 9, 5.9);
      P.rect(9, 2, 4, 3, PAL.sten[2]); P.rect(9, 2, 2, 1, PAL.sten[0]); P.rect(12, 3, 1, 2, PAL.sten[3]); P.px(12, 1, PA2); P.px(13, 1, PA2);
      P.rect(2, 9, 10, 1, PAL.rod[2]); P.rect(2, 9, 4, 1, PAL.rod[1]); P.rect(2, 10, 11, 1, PAL.rod[2]); P.rect(2, 10, 4, 1, PAL.rod[1]);
      P.kontur(); P.rect(4, 5, 2, 1, 0xd8b8a8); P.px(3, 6, 0xd8b8a8); P.px(3, 7, 0xd8b8a8); P.px(14, 0, PAL.gul[0]); P.px(15, 1, PAL.gul[1]); P.px(14, 1, 0xffffff); P.px(14, 2, PAL.rod[1]); P.px(13, 0, PAL.gul[1]);
    } else if (k === 'regn') {   // regnbåge: alla färgerna i band
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const dx = x - 7.5, dy = y - 7.5; if (Math.hypot(dx, dy) > 6.9) continue;
        const band = Math.max(0, Math.min(5, Math.floor((x + y - 2) / 4.2))); const s = (dx * 0.55 + dy * 0.8) / 6.6;
        P.px(x, y, RAMP[[0, 1, 3, 5, 2, 4][band]][s < -0.45 ? 0 : s < 0.45 ? 1 : 2]);
      }
      P.kontur(); glans(P);
    }
  });
}

// ---------- ankungen ----------
// färgvarianter: gul (Vassviken), gräsand, mandarin, ejder, guld (köpet)
const ANK = {
  gul: [PAL.gul[0], PAL.gul[1], PAL.gul[2], 0xb8862c],
  grasand: [0xd8b47c, 0xb08850, 0x8a6638, 0x664a2a],
  mandarin: [0xffc890, 0xf09850, 0xc8703a, 0x8c4a2a],
  ejder: [0xf0ece0, 0xd0c8b8, 0xa8a090, 0x7c7468],
  guld: [0xfffbe0, 0xffc830, 0xe08a10, 0x9a5a14],   // djupare guld än de gula, så att guldungen syns i flocken (p4)
};
export const RASER = Object.keys(ANK);
// ankungen vänd åt höger, 12×11: dun på hjässan, blankt öga, rosa kind, rund näbb och en vinge som fälls upp eller ner
const ANKA = [
  '......l.l...',
  '.....llbb...',
  '....llbbwb..',
  '....lbbbkboo',
  '....bbbbkbOO',
  's...sbbrrb..',
  'bs.llbbbbs..',
  'bbllbbbbbbs.',
  'sbbbbbbbbss.',
  '.sbbbbbbss..',
  '..mssssmm...',
];
const VINGE = [
  [[2, 7, 'l'], [3, 7, 'l'], [4, 7, 's'], [3, 8, 's'], [4, 8, 's'], [5, 8, 's'], [5, 7, 'b'], [6, 7, 's']],
  [[1, 2, 'l'], [2, 3, 'l'], [1, 3, 'l'], [2, 4, 'l'], [3, 4, 'b'], [3, 5, 'b'], [4, 5, 's'], [2, 5, 'l'], [4, 6, 's'], [3, 6, 's'], [5, 7, 's']],
  [[3, 7, 'l'], [4, 7, 'l'], [3, 8, 'b'], [4, 8, 's'], [2, 9, 's'], [3, 9, 'b'], [1, 10, 'm'], [2, 10, 's'], [3, 10, 'm']],
];
// ritar en ankunge med övre vänstra hörnet i (ox, oy); f = vingläge 0/1/2, simmar = bara det som syns ovanför vattnet
function ankunge(P, ox, oy, f = 0, simmar = 0, ras = 'gul') {
  const r = ANK[ras] || ANK.gul, pal = { l: r[0], b: r[1], s: r[2], m: r[3], k: 0x2a1c1e, w: r[0], o: 0xffa040, O: 0xd86820, r: 0xf8a898 };
  sprite(P, simmar ? ANKA.slice(0, 9) : ANKA, pal, ox, oy);
  // rasernas teckning
  if (ras === 'grasand') { P.rect(ox + 5, oy + 3, 3, 1, r[3]); P.rect(ox + 5, oy + 1, 4, 1, r[3]); P.rect(ox + 6, oy + 5, 3, 1, 0xf4dc9c); P.rect(ox + 6, oy + 4, 2, 1, 0xf4dc9c); P.px(ox + 9, oy + 6, 0xf4dc9c); }
  else if (ras === 'mandarin') { P.rect(ox + 5, oy + 1, 3, 1, 0xa84c6c); P.px(ox + 5, oy + 2, 0xa84c6c); P.rect(ox + 6, oy + 4, 2, 1, CREAM); P.rect(ox + 6, oy + 3, 2, 1, CREAM); P.rect(ox + 7, oy + 6, 2, 1, 0x6c7cc0); P.rect(ox + 1, oy + 7, 1, 1, 0x4e9080); }
  else if (ras === 'ejder') { P.rect(ox + 5, oy + 1, 4, 1, 0x4a4450); P.rect(ox + 4, oy + 2, 4, 1, 0x4a4450); P.px(ox + 6, oy, 0x4a4450); P.px(ox + 8, oy, 0x4a4450); P.rect(ox + 5, oy + 5, 2, 1, 0xa8d0b0); }
  else if (ras === 'guld') { P.px(ox + 5, oy + 2, CREAM); P.px(ox + 8, oy + 7, CREAM); P.px(ox + 5, oy + 9, CREAM); }
  for (const [x, y, c] of VINGE[f]) if (!simmar || y < 9) P.px(ox + x, oy + y, pal[c]);
  if (f === 1) P.px(ox + 3, oy + 7, r[1]);
  if (!simmar && f !== 0) { P.px(ox + 5, oy + 10, 0xf08a28); P.px(ox + 7, oy + 10, 0xf08a28); }
}
// vintern (s8): en randig halsduk runt halsen med en flik som hänger bakåt
function halsduk(P, ox, oy, simmar) {
  const H = [PAL.rod[1], PAL.rod[2], PAL.vitt[0]];
  for (let x = 5; x <= 9; x++) P.px(ox + x, oy + 5 + (x > 8 ? 1 : 0), x % 3 === 1 ? H[2] : H[0]);
  for (let x = 5; x <= 8; x++) P.px(ox + x, oy + 6, H[1]);
  P.px(ox + 4, oy + 6, H[0]); P.px(ox + 4, oy + 7, H[1]); if (!simmar) { P.px(ox + 3, oy + 8, H[0]); P.px(ox + 3, oy + 7, H[2]); }
}
export const duckling = (f = 0, simmar = 0, ras = 'gul') => { const v = vinterNu(); return bild(`ank:${f}:${simmar}:${ras}${v ? ':v' : ''}`, 13, 12, (P) => { ankunge(P, 0, 0, f, simmar, ras); if (v) halsduk(P, 0, 0, simmar); P.kontur(); }); };

// ---------- slungan (en ihålig gren) och dammvaktaren ----------
export const sling = () => bild('sling', 24, 30, (P) => {
  const T = PAL.tra, gren = (x0, y0, x1, y1, w0, w1) => { for (let i = 0; i <= 40; i++) { const t = i / 40, x = Math.round(x0 + (x1 - x0) * t), y = Math.round(y0 + (y1 - y0) * t), w = Math.round(w0 + (w1 - w0) * t); for (let k = 0; k < w; k++) P.px(x + k, y, T[k === 0 ? 0 : k < w * 0.55 ? 1 : k < w - 1 ? 2 : 3]); } };
  gren(9, 29, 9, 17, 6, 6); gren(9, 19, 2, 5, 5, 3); gren(11, 19, 18, 5, 5, 3);
  P.rect(10, 17, 4, 2, T[1]); P.px(11, 16, T[3]); P.px(12, 16, T[3]);
  for (const [x, y] of [[10, 21], [13, 24], [11, 27], [5, 11], [18, 11], [8, 16], [16, 15]]) { P.px(x, y, T[3]); P.px(x, y + 1, T[2]); }
  P.ellips(12, 22, 1, 1, T[4]); P.px(11, 21, T[0]);   // kvisthålet
  for (const x of [2, 18]) { P.rect(x, 5, 3, 1, 0xf4d0a0); P.rect(x - 1, 7, 5, 2, PAL.rod[1]); P.rect(x - 1, 7, 2, 1, PAL.rod[0]); P.rect(x - 1, 9, 5, 1, PAL.rod[3]); }   // lindningen
  P.linje(7, 14, 4, 13, PAL.gras[3]); P.rect(2, 12, 3, 2, PAL.gras[1]); P.px(2, 12, PAL.gras[0]); P.px(4, 13, PAL.gras[2]); P.rect(20, 13, 3, 2, PAL.gras[1]); P.px(20, 13, PAL.gras[0]); P.px(22, 14, PAL.gras[3]); P.px(19, 14, PAL.gras[3]);
  P.kontur();
});
// dammvaktaren framifrån, 22×32: stort huvud, bredbrättad hatt med fjäder, halsduk, rock och gula gummistövlar
const VAKT = [
  '.......HHHHHH.......',
  '.....hhHHHHHHH......',
  '....hhHHHHHHHHi.....',
  '....hHHHHHHHHii.wW..',
  '....nnNNNNNNnn.wW...',
  '....nnNNNNNNnnwW....',
  '..hhhHHHHHHHHHHiii..',
  '.hhHHHHHHHHHHHHHiii.',
  '...iiiiiiiiiiiiii...',
  '....jEEEEEEEEEEj....',
  '...jjFFFFFFFFFejj...',
  '...jfFkwFFFFkwFej...',
  '...FfFkkFFFFkkFeF...',
  '...FfFkkFeFFkkFeF...',
  '....frrFFeeFFrre....',
  '....fFFMFFFMFFe....',
  '.....fFFMMMFFe......',
  '......eFFFFFee......',
  '.....ssSSSSSSzz.....',
  '...gGGssSSSSzzGGI...',
  '..gGGGGGSSsGGGGGII..',
  '..gGgGGGSzGGGGIGII..',
  '..gGgGGGIyGGGGIGII..',
  '..gGgGGGIGGGGGIGII..',
  '..fFgGGGIyGGGGIFFe..',
  '..FegGGGIGGGGGIFee..',
  '....gGGGIyGGGGI.....',
  '....IIIIIIIIIII.....',
  '....qyyY...qyyY.....',
  '....qyyY...qyyY.....',
  '...qqyyYY..qqyyYY...',
];
export const keeper = (f = 0) => bild('vakt:' + f, 22, 33, (P) => {
  const h = PAL.hud[0], g = PAL.gras, pal = { h: 0xb4d470, H: 0x84a84c, i: 0x5c7c3c, n: PAL.jord[2], N: PAL.jord[1], w: CREAM, W: PAL.vatten[1], j: 0xc87c40, E: h[2], f: 0xffecd4, F: h[0], e: h[1], k: PAL.kontur, r: 0xf4a090, M: 0xa84c40, s: PAL.rod[0], S: PAL.rod[1], z: PAL.rod[2], g: g[1], G: g[2], I: g[3], y: PAL.gul[1], Y: PAL.gul[2], q: PAL.gul[0] };
  // andas: allt ovanför höften sjunker en bildpunkt
  const R = VAKT.slice(); if (f) { R.splice(25, 1); R.unshift('....................'); }
  sprite(P, R, pal, 1, 1); P.kontur();
});

// ---------- ikonerna 12×12 ----------
const form = (P, inside, ramp, sx = 0.55, sy = 0.8, cx = 5.5, cy = 5.5) => {
  for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) if (inside(x, y)) { const s = ((x - cx) * sx + (y - cy) * sy) / 5; P.px(x, y, ramp[s < -0.45 ? 0 : s < 0.2 ? 1 : s < 0.65 ? 2 : 3]); }
};
const inPoly = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const stjarna = (cx, cy, R1, R2) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i & 1 ? R2 : R1; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const ICON = {
  // ett riktigt hjärta (två rundade bågar, inskärning i mitten och spets nertill), inte en ädelsten (rapportens u10)
  heart: (P) => { sprite(P, ['', '..aa..bb.', '.allbabbbb', '.albbbbbbc', '.abbbbbbbc', '.bbbbbbbcc', '..bbbbbcc', '...bbbcc', '....bcc', '.....c'], { l: CREAM, a: PAL.rod[0], b: PAL.rod[1], c: PAL.rod[2] }); },
  coin: (P) => { sprite(P, ['', '...aaaa', '..abbbbbc', '.abbaabbbc', '.abaddbbcc', '.abadbbbcc', '.abadbbbcc', '.abaddbbcc', '.abbbbbbcc', '..cbbbbcc', '...cccc'], { l: CREAM, a: PAL.gul[0], b: PAL.gul[1], c: PAL.gul[2], d: PAL.gul[3] }); },
  feather: (P) => { sprite(P, ['', '.......aaa', '.....aaabb', '....aaabqb', '...aabbqbb', '...abbqbb', '..aabqbbc', '..abqbbc', '..bqbcc', '..qcc', '.j', 'j'], { a: CREAM, b: PAL.bla[0], c: 0x8cb0dc, q: PAL.jord[1], j: PAL.jord[2] }); },
  star: (P) => { const s = stjarna(6, 6.4, 5.6, 2.6); form(P, (x, y) => inPoly(s, x + 0.5, y + 0.5), PAL.gul); P.px(5, 2, CREAM); P.px(5, 3, CREAM); P.px(4, 4, CREAM); P.px(2, 4, PAL.gul[0]); },
  star0: (P) => { const s = stjarna(6, 6.4, 5.6, 2.6); form(P, (x, y) => inPoly(s, x + 0.5, y + 0.5), [0xb0a898, 0x8a8278, 0x645e58, 0x544e48]); },
  gear: (P) => { sprite(P, ['', '....abb', '.a.abbb.c', '.abbbbbbc', '..bbccbbb', 'abbc..bbbb', 'abbc..abbc', '..bbaabbc', '.bbbbbbbc', '.b.bbbc.c', '....bcc'], { a: PAL.sten[0], b: PAL.sten[1], c: PAL.sten[2] }); },
  shop: (P) => { sprite(P, ['', '.rrwwrrwwr', '.rrwwrrwwr', '.rrwwrrwwr', '.RrWwRrWwR', '.tyyyyyyyt', '.tyoyygyyt', '.tooyggryt', '.TTTTTTTTT', '.tuuuuuuut', '.tuuuuuuut'], { r: PAL.rod[1], R: PAL.rod[2], w: CREAM, W: PAL.vitt[2], t: PAL.tra[2], T: PAL.tra[0], u: PAL.tra[1], y: 0x5c3a28, o: 0xf08a28, g: PAL.gras[1] }); },
  gift: (P) => { sprite(P, ['', '..yy..yy', '.y.yyyy.y', '..yyyyyy', '.arrYyrrrR', '.arrYyrrrR', '.RRRYyRRRR', '..arYyrrR', '..arYyrrR', '..arYyrrR', '..RRYyRRR'], { a: PAL.rod[0], r: PAL.rod[1], R: PAL.rod[2], y: PAL.gul[1], Y: PAL.gul[0] }); },
  map: (P) => { sprite(P, ['', '.aa.......', '.abaacbbbb', '.abggcbbxb', '.abggcbxbx', '.abbgcbbqb', '.abbqcqqbb', '.abqbcbvvb', '.aqbbcvvvb', '.abbbcbbbb', '.cc..cccc'], { a: PAL.papper[0], b: PAL.papper[1], c: PAL.papper[3], g: PAL.gras[1], v: PAL.vatten[1], q: PAL.jord[2], x: PAL.rod[1] }); },
  duck: (P) => { sprite(P, ['', '....abbb', '...abbbbb', '...abbkboo', '...bbbbbOO', 'a..cbrrb', 'bacbbbbbb', 'bbbaabbbbc', 'cbbbccbbbc', '.cbbbbbcc', '..cccccc'], { a: PAL.gul[0], b: PAL.gul[1], c: PAL.gul[2], k: PAL.kontur, r: 0xf8b080, o: 0xf08a28, O: 0xc8621f }); },
  lock: (P) => { sprite(P, ['', '...sttt', '..st..tu', '..st..tu', '..st..tu', '.abbbbbbc', '.abbddbbc', '.abbddbbc', '.abbbdbbc', '.abbbbbcc', '.dccccccd'], { s: PAL.sten[0], t: PAL.sten[1], u: PAL.sten[2], a: PAL.gul[0], b: PAL.gul[1], c: PAL.gul[2], d: PAL.gul[3] }); },
  bomb: (P) => { sprite(P, ['.......qy', '......qp.r', '.....st', '...abbbtb', '..albbbbbc', '.albbbbbbc', '.abbbbbbbc', '.rrrrrrrrR', '.bbbbbbbcc', '..bbbbbcc', '...cccc'], { q: PAL.papper[2], p: PAL.gul[0], y: PAL.gul[1], r: PAL.rod[1], R: PAL.rod[2], s: PAL.sten[1], t: PAL.sten[2], l: 0xd8b8a8, a: 0x9a7668, b: 0x5e4038, c: 0x3e2a28 }); },
  regn: (P) => { for (let i = 0; i < 4; i++) for (let a = 0; a <= 32; a++) { const t = Math.PI * a / 32, r = 5.2 - i; P.px(Math.round(5.5 + Math.cos(t) * r), Math.round(9 - Math.sin(t) * r), RAMP[[0, 1, 3, 2][i]][a > 16 ? 0 : 1]); } },
  aim: (P) => { sprite(P, ['', '....rRr', '..rr.R.rr', '.r...w...r', '.r..www..r', 'rr.wrrrw.rr', 'RRwwrqrwwRR', 'rr.wrrrw.rr', '.r..www..r', '.r...w...r', '..rr.R.rr', '....rRr'], { r: PAL.rod[1], R: PAL.rod[2], w: CREAM, q: PAL.gul[1] }); },
  pause: (P) => { form(P, (x, y) => (x >= 2 && x <= 4 || x >= 7 && x <= 9) && y >= 1 && y <= 10, PAL.papper); },
  close: (P) => { for (let i = 1; i <= 9; i++) { P.rect(i, i, 2, 2, CREAM); P.rect(10 - i, i, 2, 2, CREAM); } },
  note: (P) => { form(P, (x, y) => Math.hypot(x - 3.5, y - 8.5) <= 2.2 || (x >= 5 && x <= 5 && y >= 1 && y <= 8) || (y >= 1 && y <= 2 && x >= 5 && x <= 9), PAL.papper); },
  sound: (P) => { form(P, (x, y) => (x >= 1 && x <= 3 && y >= 4 && y <= 7) || (x >= 3 && x <= 6 && Math.abs(y - 5.5) <= x - 1.5), PAL.papper); P.px(8, 3, PAL.papper[1]); P.px(9, 5, PAL.papper[1]); P.px(9, 6, PAL.papper[1]); P.px(8, 8, PAL.papper[1]); },
  check: (P) => { for (let i = 0; i < 4; i++) P.rect(1 + i, 5 + i, 2, 2, PAL.gras[1]); for (let i = 0; i < 6; i++) P.rect(4 + i, 8 - i, 2, 2, PAL.gras[1]); },
  play: (P) => { form(P, (x, y) => x >= 2 && Math.abs(y - 5.5) <= (10 - x) * 0.65, PAL.papper); },
  clock: (P) => { sprite(P, ['', '...bccb', '..bwwwwb', '.bwwkwwwb', '.cwwkwwwd', '.cwwkwwwd', '.cwwkkkwd', '.bwwwwwwb', '..bwwwwb', '...bddb'], { b: PAL.gul[2], c: PAL.gul[1], d: PAL.gul[3], w: CREAM, k: PAL.jord[4] }); },
  globe: (P) => { sprite(P, ['', '...abbb', '..aggbbb', '.aggggbbc', '.abggbbbc', '.bbbgbggc', '.bbbbgggc', '.bbbbbggc', '..bbbbgc', '...bccc'], { a: PAL.vatten[0], b: PAL.vatten[1], c: PAL.vatten[3], g: PAL.gras[2] }); },
  more: (P) => { form(P, (x, y) => (x <= 4 || x >= 7) && (y <= 4 || y >= 7) && x >= 1 && x <= 10 && y >= 1 && y <= 10, PAL.vatten); },
  book: (P) => { sprite(P, ['', '.arrrrrrr', '.arryyrrrR', '.aryaayrrR', '.arryyrrrR', '.arrrrrrrR', '.aryyyyrrR', '.arrrrrrrR', '.arrrrrrrR', '.awwwwwwww', '.RRRRRRRRR'], { a: PAL.rod[0], r: PAL.rod[1], R: PAL.rod[3], y: PAL.gul[1], w: CREAM }); },
  // s5/s8: pilarna mellan stränderna och snöflingan på vinterknappen
  vanster: (P) => { form(P, (x, y) => x >= 2 && x <= 8 && Math.abs(y - 5.5) <= x - 1.5, PAL.papper, -0.2, 0.8); },
  hoger: (P) => { form(P, (x, y) => x >= 3 && x <= 9 && Math.abs(y - 5.5) <= 9.5 - x, PAL.papper, 0.2, 0.8); },
  sno: (P) => { sprite(P, ['.....w', '...w.w.w', '..b.www.b', '.w...w...w', '..ww.w.ww', '...wwbww', '..ww.w.ww', '.w...w...w', '..b.www.b', '...w.w.w', '.....w'], { w: CREAM, b: PAL.bla[0] }); },
  arrow: (P) => { form(P, (x, y) => (y <= 5 && x >= 4 && x <= 7) || (y > 5 && Math.abs(x - 5.5) <= 11 - y), PAL.gul); },
};
export const icon = (n) => bild('ikon:' + n, 12, 12, (P) => { (ICON[n] || ICON.star0)(P); P.kontur(); });
export const bigStar = (on) => bild('stj:' + on, 22, 22, (P) => {
  const s = stjarna(11, 12, 10.4, 4.7), r = on ? PAL.gul : [0xc8c0b0, 0xa8a090, 0x8a8278, 0x645e58];
  for (let y = 0; y < 22; y++) for (let x = 0; x < 22; x++) if (inPoly(s, x + 0.5, y + 0.5)) {   // varje udde har en ljus och en mörk sida
    const v = Math.atan2(y + 0.5 - 12, x + 0.5 - 11) + Math.PI / 2, u = ((v / (Math.PI / 5)) % 2 + 2) % 2, l = (x - 11) * 0.5 + (y - 12) * 0.8;
    P.px(x, y, r[u > 1 ? (l < 1 ? 0 : 1) : (l < 0 ? 1 : l < 5 ? 2 : 3)]);
  }
  if (on) { P.rect(9, 5, 1, 4, CREAM); P.px(8, 8, CREAM); P.rect(3, 9, 4, 1, CREAM); }
  P.kontur();
});
// handen som pekar (guiden): fingret uppåt
export const hand = () => bild('hand', 14, 17, (P) => {
  const h = PAL.hud[0]; sprite(P, ['.....ab', '....abbc', '....abbc', '....abbc', '....abbc', '....abbc', '....abbcabc', '....abbcabcabc', '.a..abbbabbabc', '.bb.abbbbbbbbc', '.abbabbbbbbbbc', '..abbbbbbbbbbc', '...abbbbbbbbc', '....abbbbbbcc', '....qppppppr', '....rrrrrrrr'], { a: 0xfff0dc, b: h[0], c: h[2], q: PAL.bla[0], p: PAL.bla[1], r: PAL.bla[2] });
  P.kontur();
});
// små puffar och fjädrar för effekterna
export const puff = (c) => bild('puff:' + c, 5, 5, (P) => { P.rect(1, 0, 3, 5, c); P.rect(0, 1, 5, 3, c); P.px(1, 1, mix(c, 0xffffff, 0.5)); });
export const sparkle = () => bild('glitter', 5, 5, (P) => { P.rect(2, 0, 1, 5, CREAM); P.rect(0, 2, 5, 1, CREAM); P.px(2, 2, PAL.gul[0]); });
export const dark = (c, f = 0.6) => mul(c, f);
