// Stränderna (s5): varje vik efter Vassviken får en egen strand runt samma damm, med egen mark och tolv byggen som köps
// för fjädrar och öppnas när viken öppnas. Allt ritas i kod i Drömgården-stilen (rules/pixelstil.md): rampernas toner,
// ljus uppifrån vänster, ingen kontur på marken (byggena får sel-out-kontur i pond.js) och samma bildpunkt som dammen.
// Varje sak: { id, namn, x, y (foten), rita(P, x, y), skugga: [dx, dy, rx, ry] | 0, vatten: står i vattnet (ankorna simmar bakom) }.
// Priserna sätts i pond.js efter ordningen (billigast först), så att alla 48 räcker till ungefär bana 200.
import { PAL, hash } from './px.js';

export const PW = 200, PH = 168;
// dammens form: en ellips med lite vågig kant (samma för alla stränder, så att ankornas banor stämmer)
export const inWater = (x, y) => { const dx = (x - 100) / 80, dy = (y - 92) / 50, a = Math.atan2(dy, dx); return dx * dx + dy * dy <= (1 + Math.sin(a * 5) * 0.03 + Math.cos(a * 3) * 0.04) ** 2; };
export const djup = (x, y) => { const dx = (x - 100) / 80, dy = (y - 92) / 50; return Math.sqrt(dx * dx + dy * dy); };
const G = PAL.gras, J = PAL.jord, T = PAL.tra, V = PAL.vatten, S = PAL.sten, W = PAL.vitt, SA = PAL.sand, SK = PAL.skiffer, TK = PAL.tak;
const GU = PAL.gul, R = PAL.rod, B = PAL.bla, LI = PAL.lila, PA = PAL.papper, KR = PAL.kricka, RO = PAL.rosa;

// ---------- marken: gemensam stomme, varje strand ger sina färger ----------
function markBas(P, o) {
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    if (inWater(x, y)) { const d = djup(x, y); P.px(x, y, d > 0.93 ? o.vatten[0] : d > 0.7 ? o.vatten[1] : o.vatten[2]); }
    else P.px(x, y, o.mark(x, y));
  }
  for (let y = 1; y < PH - 1; y++) for (let x = 1; x < PW - 1; x++) {
    if (!inWater(x, y)) continue;
    const kant = !inWater(x - 1, y) || !inWater(x + 1, y) || !inWater(x, y - 1) || !inWater(x, y + 1);
    if (kant) P.px(x, y, typeof o.kant === 'function' ? o.kant(x, y) : o.kant);
    else if (!inWater(x, y - 2) || !inWater(x - 2, y) || !inWater(x + 2, y)) P.px(x, y, hash(x, y, 5) < 0.5 ? o.skum : o.vatten[0]);
  }
  o.extra?.(P);
  // vågstreck
  for (let i = 0; i < 26; i++) { const x = 40 + Math.floor(hash(i, 3, 8) * 120), y = 55 + Math.floor(hash(i, 4, 8) * 75); if (inWater(x - 3, y) && inWater(x + 4, y)) { P.px(x, y, o.vag[0]); P.px(x + 1, y, o.vag[0]); P.px(x + 2, y, o.vag[1]); } }
}
// små tuvor och prickar på marken (inte i vattnet)
const prickar = (P, n, s, f) => { for (let i = 0; i < n; i++) { const x = Math.floor(hash(i, 1, s) * PW), y = Math.floor(hash(i, 2, s) * PH); if (inWater(x, y) || inWater(x, y + 2) || inWater(x + 2, y)) continue; f(x, y, i); } };

const MARK = {
  // Isviken: snö (gräddvit med varma skuggor), ett och annat strå som sticker upp, isig strandkant
  is: (P) => markBas(P, {
    mark: (x, y) => { const h = hash(x >> 2, y >> 2, 21), k = hash(x, y, 22); return h < 0.18 ? W[1] : k < 0.04 ? W[2] : W[0]; },
    vatten: [V[0], V[1], V[2]], kant: SK[0], skum: W[0], vag: [V[0], W[0]],
    extra: (P) => prickar(P, 60, 23, (x, y, i) => { if (i % 3) { P.px(x, y, W[2]); P.px(x + 1, y, W[1]); } else { P.px(x, y, G[3]); P.px(x + 1, y - 1, G[4]); } }),
  }),
  // Stenviken: sand med stenfläckar och småsten, mörkare djupt vatten och stenig strandkant
  sten: (P) => markBas(P, {
    mark: (x, y) => { const h = hash(x >> 2, y >> 2, 31), k = hash(x, y, 32); return h < 0.12 ? SA[2] : h > 0.9 ? SA[0] : k < 0.05 ? SA[2] : SA[1]; },
    vatten: [V[1], V[2], V[3]], kant: (x, y) => (hash(x >> 1, y >> 1, 33) < 0.5 ? S[2] : S[3]), skum: W[0], vag: [V[1], V[0]],
    extra: (P) => prickar(P, 70, 34, (x, y, i) => { if (i % 4 === 0) { P.px(x, y, RO[1]); return; } P.rect(x, y, 2, 1, S[i & 1 ? 1 : 2]); P.px(x, y - 1, S[0]); P.px(x + 1, y + 1, SA[3]); }),
  }),
  // Maskrosviken: ljust ängsgräs fullt av maskrosor och frön, turkost vatten
  mask: (P) => markBas(P, {
    mark: (x, y) => { const h = hash(x >> 1, y >> 1, 41); return h < 0.08 ? G[2] : h > 0.62 ? G[0] : G[1]; },
    vatten: [KR[0], KR[1], KR[2]], kant: 0x8a7a3e, skum: W[0], vag: [KR[0], W[0]],
    extra: (P) => prickar(P, 120, 42, (x, y, i) => {
      if (i % 4 === 0) { P.px(x, y, W[0]); P.px(x, y + 1, G[3]); return; }
      if (i % 2) { P.px(x, y, GU[1]); P.px(x + 1, y, GU[1]); P.px(x, y - 1, GU[0]); P.px(x, y + 1, G[3]); } else { P.px(x, y, G[3]); P.px(x + 1, y - 1, G[2]); }
    }),
  }),
  // Åskviken: mörkt gräs, vattenpölar och grå stormvatten med vita gäss
  aska: (P) => markBas(P, {
    mark: (x, y) => { const h = hash(x >> 1, y >> 1, 51); return h < 0.1 ? G[4] : h > 0.85 ? G[2] : G[3]; },
    vatten: [SK[0], SK[1], SK[2]], kant: J[3], skum: W[1], vag: [W[1], SK[0]],
    extra: (P) => {
      for (const [x, y] of [[20, 26], [58, 152], [170, 22], [130, 160]]) { if (inWater(x, y)) continue; P.ellips(x, y, 5, 2, SK[1]); P.rect(x - 3, y - 1, 3, 1, SK[0]); P.px(x + 3, y + 1, SK[2]); }
      prickar(P, 70, 52, (x, y, i) => { P.px(x, y, i % 3 ? G[2] : G[1]); P.px(x + 1, y - 1, G[4]); });
    },
  }),
};

// en gran med snö på grenarna
function gran(P, x, y, h) {
  P.rect(x - 1, y - 3, 2, 4, T[3]);
  for (let j = 0; j < h; j++) {
    const yy = y - 3 - j, tier = (h - j) % 5, w = Math.floor((h - j) * 0.42) + 1 - (tier === 0 ? 1 : 0);
    P.rect(x - w, yy, w, 1, G[3]); P.rect(x, yy, w, 1, G[4]);
    if (tier === 4 || j === h - 1) P.rect(x - w, yy, w * 2, 1, W[0]); else if (tier === 3) P.rect(x - w + 1, yy, Math.max(1, w - 1), 1, W[1]);
  }
}
// en blomma (stjälk + 3×3-huvud)
const blomma = (P, x, y, h, c) => { P.linje(x, y, x, y - h, G[3]); P.rect(x - 1, y - h - 2, 3, 3, c[1]); P.px(x - 1, y - h - 2, c[0]); P.px(x, y - h - 1, GU[0]); };

// ---------- Isviken ----------
const IS = [
  { id: 'i_flak', namn: 'Isflaken', x: 62, y: 112, skugga: 0, vatten: false, rita(P, x, y) {
    for (const [dx, dy, rx, ry] of [[0, 0, 8, 3], [16, 7, 5, 2], [-5, 10, 4, 2]]) { P.ellips(x + dx, y + dy + 1, rx, ry, V[0]); P.ellips(x + dx, y + dy, rx, ry, W[0]); P.rect(x + dx - rx + 2, y + dy - 1, Math.max(2, rx - 2), 1, W[1]); P.px(x + dx + 1, y + dy + 1, W[1]); }
  } },
  { id: 'i_gran', namn: 'Granarna', x: 24, y: 46, skugga: [2, 0, 14, 3], rita(P, x, y) { gran(P, x - 6, y, 26); gran(P, x + 8, y + 2, 20); } },
  { id: 'i_kalke', namn: 'Kälken', x: 140, y: 152, skugga: [0, 2, 11, 2], rita(P, x, y) {
    P.rect(x - 9, y, 18, 1, S[3]); P.px(x + 9, y - 1, S[3]); P.px(x + 10, y - 2, S[3]); P.px(x + 10, y - 3, S[3]);
    P.rect(x - 7, y - 2, 2, 2, T[3]); P.rect(x + 5, y - 2, 2, 2, T[3]);
    P.rect(x - 9, y - 4, 18, 2, T[1]); P.rect(x - 9, y - 4, 18, 1, T[0]); for (let i = -6; i < 9; i += 4) P.px(x + i, y - 3, T[2]);
    P.linje(x + 9, y - 4, x + 13, y - 1, R[1]); P.px(x + 13, y, R[2]);
  } },
  { id: 'i_lykta', namn: 'Islyktorna', x: 40, y: 154, skugga: 0, rita(P, x, y) {
    for (const [dx, dy] of [[-9, 0], [0, -3], [9, 1]]) {
      P.ellips(x + dx, y + dy - 2, 4, 3, W[1]); P.ellips(x + dx - 1, y + dy - 3, 2, 2, W[0]); P.ellips(x + dx, y + dy - 6, 3, 3, W[0]);
      P.rect(x + dx - 1, y + dy - 4, 2, 2, GU[1]); P.px(x + dx, y + dy - 5, GU[0]); P.px(x + dx - 2, y + dy - 7, 0xfff8ec);
    }
  } },
  { id: 'i_isbana', namn: 'Isbanan', x: 140, y: 84, skugga: 0, rita(P, x, y) {
    P.ellips(x, y + 1, 21, 9, SK[0]); P.ellips(x, y, 21, 9, V[0]); P.ellips(x - 3, y - 1, 16, 6, W[1]); P.ellips(x - 6, y - 3, 6, 2, W[0]);
    for (let a = 0; a < 26; a++) { const t = a / 26 * Math.PI * 1.6; P.px(Math.round(x + 2 + Math.cos(t) * (10 - a * 0.2)), Math.round(y + Math.sin(t) * (4 - a * 0.08)), SK[0]); }
    P.linje(x - 14, y + 4, x - 4, y + 6, SK[0]);
  } },
  { id: 'i_skridsko', namn: 'Skridskorna', x: 184, y: 66, skugga: [0, 1, 5, 2], rita(P, x, y) {
    P.rect(x - 1, y - 20, 2, 21, T[3]); P.rect(x - 1, y - 20, 1, 21, T[2]); P.rect(x - 6, y - 20, 12, 2, T[2]); P.rect(x - 6, y - 20, 12, 1, T[1]);
    for (const dx of [-5, 3]) { P.linje(x + dx + 1, y - 18, x + dx + 1, y - 15, PA[3]); P.rect(x + dx, y - 15, 3, 6, W[0]); P.rect(x + dx + 2, y - 15, 1, 6, W[1]); P.rect(x + dx, y - 10, 5, 2, W[0]); P.rect(x + dx, y - 8, 6, 1, S[1]); P.px(x + dx + 5, y - 9, S[1]); P.px(x + dx + 1, y - 13, R[1]); }
  } },
  { id: 'i_ved', namn: 'Vedtraven', x: 76, y: 30, skugga: [0, 1, 13, 2], rita(P, x, y) {
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - (r === 2 ? 1 : 0); i++) {
      const cx = x - 9 + i * 6 + (r === 2 ? 3 : 0) + (r === 1 ? 0 : 0), cy = y - 3 - r * 5;
      P.ellips(cx, cy, 3, 2, T[2]); P.ellips(cx - 1, cy - 1, 1, 1, J[0]); P.px(cx, cy, T[1]); P.px(cx + 2, cy + 1, T[3]);
    }
    P.rect(x - 11, y - 18, 22, 2, W[0]); P.rect(x - 9, y - 19, 18, 1, W[0]); P.rect(x - 11, y - 16, 22, 1, W[1]);
  } },
  { id: 'i_isfiske', namn: 'Isfisket', x: 44, y: 94, skugga: 0, rita(P, x, y) {
    P.ellips(x, y + 1, 11, 4, V[0]); P.ellips(x, y, 11, 4, W[0]); P.ellips(x + 3, y, 3, 1, V[4]); P.px(x + 2, y - 1, V[3]);
    P.rect(x - 6, y - 4, 5, 2, T[1]); P.rect(x - 6, y - 4, 5, 1, T[0]); P.rect(x - 6, y - 2, 1, 2, T[3]); P.rect(x - 2, y - 2, 1, 2, T[3]);
    P.linje(x - 1, y - 3, x + 6, y - 11, T[3]); P.linje(x + 6, y - 11, x + 4, y - 1, S[1]); P.px(x + 4, y - 1, R[1]);
  } },
  { id: 'i_igloo', namn: 'Igloon', x: 118, y: 34, skugga: [0, 1, 15, 2], rita(P, x, y) {
    for (let yy = -12; yy <= 0; yy++) for (let xx = -13; xx <= 13; xx++) {
      if ((xx * xx) / 182 + (yy * yy) / 156 > 1) continue;
      const s = (xx * 0.5 + yy * 0.8) / 10, rad = ((yy + 12) % 4 === 0) || ((xx + ((yy + 12) >> 2) * 3 + 20) % 7 === 0 && (yy + 12) % 4 !== 0);
      P.px(x + xx, y + yy, rad ? W[2] : s < -0.6 ? W[0] : s < 0.3 ? W[0] : W[1]);
    }
    P.ellips(x + 10, y - 3, 5, 4, W[1]); P.rect(x + 8, y - 4, 8, 5, W[1]); P.ellips(x + 13, y - 1, 2, 3, SK[3]); P.rect(x + 11, y - 1, 5, 2, SK[3]);
    P.px(x - 6, y - 9, 0xfff8ec); P.px(x - 5, y - 10, 0xfff8ec);
  } },
  { id: 'i_spark', namn: 'Sparken', x: 26, y: 134, skugga: [0, 1, 10, 2], rita(P, x, y) {
    P.rect(x - 10, y, 20, 1, S[2]); P.px(x - 11, y - 1, S[2]); P.rect(x - 4, y - 4, 1, 4, S[3]); P.rect(x + 6, y - 4, 1, 4, S[3]);
    P.rect(x - 7, y - 6, 8, 2, R[1]); P.rect(x - 7, y - 6, 8, 1, R[0]); P.rect(x - 7, y - 12, 2, 6, R[2]); P.rect(x - 7, y - 12, 1, 6, R[1]);
    P.linje(x + 6, y - 4, x + 7, y - 15, S[3]); P.linje(x - 6, y - 12, x + 7, y - 15, S[3]); P.rect(x + 5, y - 16, 4, 1, T[3]);
  } },
  { id: 'i_bastu', namn: 'Bastun', x: 166, y: 36, skugga: [0, 1, 15, 2], rita(P, x, y) {
    P.rect(x - 12, y - 12, 24, 12, T[2]); for (let j = 0; j < 12; j += 3) P.rect(x - 12, y - 12 + j, 24, 1, T[3]); P.rect(x - 12, y - 12, 2, 12, T[1]);
    P.rect(x - 3, y - 9, 6, 9, T[4]); P.rect(x - 3, y - 9, 6, 1, T[3]); P.rect(x + 6, y - 9, 4, 3, GU[1]); P.px(x + 6, y - 9, GU[0]);
    for (let j = 0; j < 7; j++) P.linje(x - 15 + j, y - 12 - j, x + 14 - j, y - 12 - j, j < 2 ? W[1] : W[0]);
    P.rect(x + 5, y - 22, 3, 6, S[3]); P.rect(x + 5, y - 22, 1, 6, S[2]); P.rect(x + 5, y - 23, 3, 1, W[0]);
    P.rect(x + 6, y - 27, 3, 2, W[1]); P.rect(x + 8, y - 30, 2, 2, W[1]); P.px(x + 10, y - 32, W[1]);
  } },
  { id: 'i_stuga', namn: 'Stugan', x: 176, y: 162, skugga: [0, 1, 18, 3], rita(P, x, y) {
    for (let j = 0; j < 14; j += 2) { P.rect(x - 15, y - 14 + j, 30, 2, j % 4 ? T[2] : T[1]); P.px(x - 16, y - 13 + j, T[2]); P.px(x + 15, y - 13 + j, T[3]); }
    P.rect(x - 4, y - 10, 7, 10, T[4]); P.rect(x - 4, y - 10, 7, 1, T[3]); P.px(x + 1, y - 5, GU[1]);
    for (const wx of [x - 12, x + 6]) { P.rect(wx, y - 10, 6, 5, GU[1]); P.rect(wx, y - 10, 6, 1, GU[0]); P.rect(wx + 2, y - 10, 1, 5, T[3]); P.rect(wx, y - 8, 6, 1, T[3]); }
    for (let j = 0; j < 11; j++) { P.linje(x - 18 + j, y - 14 - j, x + 17 - j, y - 14 - j, j < 2 ? TK[2] : TK[1]); if (j >= 2) { P.px(x - 18 + j, y - 14 - j, W[0]); P.px(x - 17 + j, y - 14 - j, W[0]); P.px(x + 17 - j, y - 14 - j, W[1]); } }
    P.rect(x - 8, y - 25, 16, 1, W[0]); P.rect(x - 6, y - 26, 12, 1, W[0]); P.rect(x - 3, y - 27, 6, 1, W[0]);
    P.rect(x + 8, y - 27, 3, 6, S[3]); P.rect(x + 8, y - 28, 3, 1, W[0]);
  } },
];

// ---------- Stenviken ----------
const STEN = [
  { id: 's_snacka', namn: 'Snäckorna', x: 48, y: 156, skugga: 0, rita(P, x, y) {
    for (const [dx, dy] of [[-8, 0], [3, -3], [10, 2]]) { P.ellips(x + dx, y + dy, 3, 2, RO[0]); P.rect(x + dx - 3, y + dy, 7, 1, RO[1]); P.px(x + dx - 1, y + dy - 1, RO[1]); P.px(x + dx + 1, y + dy - 1, RO[1]); P.rect(x + dx - 1, y + dy + 2, 3, 1, RO[2]); }
    const sx = x - 2, sy = y + 4; P.rect(sx - 3, sy, 7, 1, R[0]); P.rect(sx, sy - 3, 1, 7, R[0]); P.px(sx - 2, sy - 2, R[0]); P.px(sx + 2, sy - 2, R[0]); P.px(sx, sy, R[1]);
  } },
  { id: 's_boj', namn: 'Bojen', x: 140, y: 108, skugga: 0, vatten: true, rita(P, x, y) {
    P.ellips(x, y, 6, 2, V[0]); P.ellips(x, y - 3, 5, 3, R[1]); P.rect(x - 5, y - 4, 10, 1, W[0]); P.rect(x - 4, y - 3, 3, 1, R[0]);
    P.rect(x - 2, y - 11, 4, 5, R[1]); P.rect(x - 2, y - 9, 4, 1, W[0]); P.rect(x - 2, y - 11, 1, 5, R[0]);
    P.rect(x, y - 16, 1, 5, S[3]); P.rect(x + 1, y - 16, 4, 2, GU[1]); P.px(x + 1, y - 16, GU[0]);
  } },
  { id: 's_ros', namn: 'Stenröset', x: 22, y: 34, skugga: [0, 1, 12, 2], rita(P, x, y) {
    for (const [dx, dy, rx, ry] of [[-6, -3, 6, 4], [6, -3, 6, 4], [0, -9, 6, 4], [-2, -15, 4, 3], [0, -20, 3, 2]]) { P.ellips(x + dx, y + dy, rx, ry, S[2]); P.ellips(x + dx - 1, y + dy - 1, rx - 2, ry - 2, S[1]); P.px(x + dx - rx + 2, y + dy - 1, S[0]); P.px(x + dx + rx - 1, y + dy + 1, S[3]); }
    P.px(x - 8, y - 1, G[2]); P.px(x + 4, y - 7, G[2]); P.px(x + 5, y - 7, G[1]);
  } },
  { id: 's_slott', namn: 'Sandslottet', x: 30, y: 134, skugga: [0, 1, 13, 2], rita(P, x, y) {
    P.rect(x - 11, y - 7, 22, 7, SA[1]); P.rect(x - 11, y - 7, 22, 1, SA[0]); P.rect(x + 8, y - 7, 3, 7, SA[2]);
    for (const tx of [-11, 5]) { P.rect(x + tx, y - 14, 6, 7, SA[1]); P.rect(x + tx, y - 14, 1, 7, SA[0]); P.rect(x + tx + 5, y - 14, 1, 7, SA[2]); for (let i = 0; i < 6; i += 2) P.px(x + tx + i, y - 15, SA[1]); }
    P.rect(x - 3, y - 18, 6, 11, SA[1]); P.rect(x - 3, y - 18, 1, 11, SA[0]); P.rect(x + 2, y - 18, 1, 11, SA[2]); P.px(x - 3, y - 19, SA[1]); P.px(x - 1, y - 19, SA[1]); P.px(x + 1, y - 19, SA[1]);
    P.rect(x - 1, y - 4, 3, 4, SA[3]); P.px(x, y - 12, SA[3]); P.rect(x, y - 25, 1, 6, T[3]); P.rect(x + 1, y - 25, 3, 2, R[1]);
  } },
  { id: 's_ankare', namn: 'Ankaret', x: 180, y: 136, skugga: [0, 1, 7, 2], rita(P, x, y) {
    P.rect(x - 1, y - 18, 2, 16, S[3]); P.rect(x - 1, y - 18, 1, 16, S[2]); P.rect(x - 5, y - 15, 10, 2, S[3]); P.rect(x - 5, y - 15, 10, 1, S[2]);
    P.ellips(x, y - 20, 2, 2, S[3]); P.px(x, y - 20, -1); P.del(x, y - 20);
    for (let i = 0; i < 7; i++) { P.px(x - i, y - 2 - Math.round(Math.sqrt(i) * 1.6), S[3]); P.px(x + i, y - 2 - Math.round(Math.sqrt(i) * 1.6), S[3]); }
    P.rect(x - 1, y - 2, 2, 2, S[3]); P.px(x - 7, y - 7, S[2]); P.px(x + 7, y - 7, S[2]);
    P.linje(x + 1, y - 20, x + 7, y - 12, T[1]); P.linje(x + 7, y - 12, x + 4, y - 1, T[1]);
  } },
  { id: 's_nat', namn: 'Fiskenätet', x: 76, y: 32, skugga: [0, 1, 13, 2], rita(P, x, y) {
    for (let yy = -14; yy < -2; yy++) for (let xx = -9; xx <= 9; xx++) if ((xx + yy + 40) % 3 === 0 || (xx - yy + 40) % 3 === 0) P.px(x + xx, y + yy + Math.round(Math.sin((xx + 9) / 18 * Math.PI) * 2), PA[3]);
    P.rect(x - 11, y - 18, 2, 18, T[3]); P.rect(x + 9, y - 18, 2, 18, T[3]); P.rect(x - 11, y - 18, 1, 18, T[2]);
    for (const fx of [-6, 0, 6]) { P.rect(x + fx - 1, y - 15 + Math.round(Math.sin((fx + 9) / 18 * Math.PI) * 2), 3, 2, R[1]); }
  } },
  { id: 's_tinor', namn: 'Hummertinorna', x: 150, y: 160, skugga: [0, 1, 13, 2], rita(P, x, y) {
    const tina = (cx, cy) => { P.rect(cx - 6, cy - 7, 12, 7, T[1]); for (let i = -6; i < 6; i += 3) P.rect(cx + i, cy - 7, 1, 7, T[3]); P.rect(cx - 6, cy - 7, 12, 1, T[0]); P.rect(cx - 6, cy - 1, 12, 1, T[2]); for (let i = -5; i < 6; i += 2) P.px(cx + i, cy - 4, PA[3]); };
    tina(x - 6, y); tina(x + 7, y); tina(x, y - 7);
    P.linje(x + 6, y - 14, x + 12, y - 9, PA[2]); P.rect(x + 11, y - 10, 3, 2, R[1]);
  } },
  { id: 's_flagga', namn: 'Vimpeln', x: 186, y: 60, skugga: [0, 1, 4, 1], rita(P, x, y) {
    P.rect(x - 1, y - 32, 2, 32, W[1]); P.rect(x - 1, y - 32, 1, 32, W[0]); P.rect(x - 2, y - 34, 4, 2, GU[1]);
    for (let i = 0; i < 14; i++) { const h = Math.max(1, 3 - Math.floor(i / 5)), w = Math.round(Math.sin(i * 0.6) * 0.8); P.rect(x + 1 + i, y - 31 + w, 1, h, i < 4 ? B[1] : i < 8 ? GU[1] : B[1]); }
    P.rect(x - 4, y - 1, 8, 2, S[2]);
  } },
  { id: 's_segel', namn: 'Segelbåten', x: 82, y: 86, skugga: 0, vatten: true, rita(P, x, y) {
    P.ellips(x, y + 1, 12, 2, V[0]);
    for (let j = 0; j < 5; j++) P.rect(x - 11 + j, y - 5 + j, 22 - j * 2, 1, j < 1 ? W[0] : j < 3 ? B[1] : B[2]);
    P.rect(x - 1, y - 26, 1, 21, T[3]);
    for (let j = 0; j < 19; j++) { const w = Math.floor(j * 0.55) + 1; P.rect(x + 1, y - 25 + j, w, 1, j < 4 ? W[0] : W[1]); P.px(x + 1, y - 25 + j, W[0]); }
    for (let j = 0; j < 12; j++) { const w = Math.floor(j * 0.6); if (w) P.rect(x - 1 - w, y - 18 + j, w, 1, R[1]); }
    P.rect(x - 1, y - 28, 3, 2, R[1]);
  } },
  { id: 's_stenbro', namn: 'Stenbron', x: 124, y: 34, skugga: 0, rita(P, x, y) {
    P.ellips(x, y + 1, 18, 3, V[2]); P.rect(x - 18, y, 36, 1, V[1]);
    for (let i = -17; i <= 17; i++) {
      const top = y - 12 + Math.round((i * i) / 60), under = Math.abs(i) < 9 ? y - 6 + Math.round((i * i) / 20) : y;
      for (let yy = top; yy < under; yy++) { const blk = ((yy - top) % 4 === 3) || ((i + 40 + ((yy - top) >> 2) * 3) % 6 === 0); P.px(x + i, yy, blk ? S[3] : yy - top < 2 ? S[1] : S[2]); }
      P.px(x + i, top - 1, S[0]);
    }
  } },
  { id: 's_bod', namn: 'Fiskeboden', x: 30, y: 72, skugga: 0, vatten: true, rita(P, x, y) {
    for (const sx of [-9, -1, 8]) P.rect(x + sx, y - 6, 2, 7, T[3]);
    P.rect(x - 11, y - 8, 22, 2, T[2]); P.rect(x - 11, y - 8, 22, 1, T[1]);
    P.rect(x - 10, y - 20, 20, 12, R[2]); for (let i = -10; i < 10; i += 3) P.rect(x + i, y - 20, 1, 12, R[3]); P.rect(x - 10, y - 20, 1, 12, R[1]);
    P.rect(x - 7, y - 16, 5, 8, T[4]); P.rect(x - 7, y - 16, 5, 1, W[0]); P.rect(x + 2, y - 17, 5, 4, V[3]); P.ram(x + 1, y - 18, 7, 6, W[0]);
    for (let j = 0; j < 8; j++) P.linje(x - 13 + j, y - 20 - j, x + 12 - j, y - 20 - j, j < 2 ? SK[3] : SK[2]);
    P.rect(x - 13, y - 21, 26, 1, W[0]);
  } },
  { id: 's_fyr', namn: 'Fyren', x: 164, y: 48, skugga: [0, 1, 12, 2], rita(P, x, y) {
    for (const [dx, dy, rx, ry] of [[-6, -1, 6, 3], [5, 0, 7, 3], [0, -3, 5, 2]]) { P.ellips(x + dx, y + dy, rx, ry, S[2]); P.ellips(x + dx - 1, y + dy - 1, rx - 2, ry - 1, S[1]); }
    for (let j = 0; j < 30; j++) { const w = 6 - Math.floor(j / 8), yy = y - 4 - j, band = Math.floor(j / 6) % 2; P.rect(x - w, yy, w * 2, 1, band ? R[1] : W[0]); P.px(x - w, yy, band ? R[0] : W[0]); P.rect(x + w - 2, yy, 2, 1, band ? R[2] : W[1]); }
    P.rect(x - 2, y - 14, 3, 4, SK[3]); P.rect(x - 5, y - 35, 10, 1, S[4]); P.rect(x - 3, y - 40, 6, 5, GU[0]); P.rect(x - 3, y - 40, 1, 5, 0xfff8ec); P.rect(x + 2, y - 40, 1, 5, GU[1]);
    for (let j = 0; j < 4; j++) P.rect(x - 4 + j, y - 41 - j, 8 - j * 2, 1, R[2]); P.px(x, y - 45, S[3]);
  } },
];

// ---------- Maskrosviken ----------
const MASK = [
  { id: 'm_maskros', namn: 'Maskrosorna', x: 52, y: 158, skugga: 0, rita(P, x, y) {
    for (const [dx, s] of [[-7, -1], [-3, 1], [3, -1], [7, 1]]) { P.linje(x + dx, y, x + dx + s * 3, y - 3, G[2]); P.px(x + dx + s * 2, y - 3, G[1]); P.px(x + dx + s * 3, y - 2, G[3]); }
    for (const [dx, h] of [[-5, 9], [0, 12], [5, 8]]) { P.linje(x + dx, y, x + dx, y - h, G[3]); P.ellips(x + dx, y - h - 2, 2, 2, GU[1]); P.px(x + dx - 1, y - h - 3, GU[0]); P.px(x + dx + 1, y - h - 1, GU[2]); }
    P.linje(x + 9, y, x + 10, y - 13, G[3]); P.ellips(x + 10, y - 16, 3, 3, W[0]); P.px(x + 11, y - 15, W[1]); P.px(x + 12, y - 18, W[1]);
  } },
  { id: 'm_svamp', namn: 'Svamparna', x: 16, y: 128, skugga: [0, 1, 10, 2], rita(P, x, y) {
    for (const [dx, dy, s] of [[-5, 0, 4], [4, -2, 3], [9, 1, 2]]) {
      P.rect(x + dx - 1, y + dy - s - 2, 2 + (s > 3 ? 1 : 0), s + 2, W[1]); P.px(x + dx - 1, y + dy - s - 2, W[0]);
      P.ellips(x + dx, y + dy - s - 3, s + 1, s - 1 || 1, R[1]); P.rect(x + dx - s, y + dy - s - 3, s * 2 + 1, 1, R[2]); P.px(x + dx - 1, y + dy - s - 4, R[0]);
      P.px(x + dx - 2, y + dy - s - 4, W[0]); P.px(x + dx + 1, y + dy - s - 3, W[0]);
    }
  } },
  { id: 'm_holk', namn: 'Fågelholken', x: 12, y: 66, skugga: [0, 1, 4, 1], rita(P, x, y) {
    P.rect(x - 1, y - 16, 2, 16, T[3]); P.rect(x - 1, y - 16, 1, 16, T[2]);
    P.rect(x - 5, y - 26, 10, 10, T[1]); P.rect(x - 5, y - 26, 2, 10, T[0]); P.rect(x + 3, y - 26, 2, 10, T[2]); P.ellips(x, y - 22, 1, 1, J[4]); P.rect(x - 1, y - 19, 2, 1, T[3]);
    for (let j = 0; j < 4; j++) P.linje(x - 7 + j, y - 26 - j, x + 6 - j, y - 26 - j, TK[j < 1 ? 2 : 1]);
  } },
  { id: 'm_ang', namn: 'Ängen', x: 180, y: 128, skugga: 0, rita(P, x, y) {
    for (let i = 0; i < 9; i++) { const fx = x - 12 + i * 3, h = 8 + (i * 5) % 7; P.linje(fx, y, fx + (i & 1), y - h, G[i & 1 ? 2 : 3]); P.px(fx - 1, y - 2, G[2]); }
    for (let i = 0; i < 9; i++) { const fx = x - 12 + i * 3 + (i & 1), h = 8 + (i * 5) % 7, c = [LI, B, W, R][i % 4]; if (c === W) { P.rect(fx - 1, y - h - 1, 3, 2, W[0]); P.px(fx, y - h - 1, GU[1]); } else { P.rect(fx - 1, y - h - 1, 2, 2, c[1]); P.px(fx - 1, y - h - 1, c[0]); } }
  } },
  { id: 'm_picknick', namn: 'Picknicken', x: 76, y: 32, skugga: 0, rita(P, x, y) {
    for (let j = 0; j < 10; j++) for (let i = 0; i < 22; i++) { const ck = ((i >> 2) + (j >> 1)) & 1; P.px(x - 12 + i + (j >> 2), y - 10 + j, ck ? R[1] : W[0]); }
    P.rect(x - 10, y, 22, 1, R[3]);
    P.rect(x - 1, y - 9, 9, 5, T[1]); P.rect(x - 1, y - 9, 9, 1, T[0]); for (let i = 0; i < 9; i += 2) P.px(x - 1 + i, y - 7, T[2]); P.rect(x - 1, y - 5, 9, 1, T[3]);
    P.linje(x, y - 9, x + 3, y - 13, T[3]); P.linje(x + 3, y - 13, x + 6, y - 9, T[3]);
    P.ellips(x - 6, y - 5, 2, 2, R[2]); P.px(x - 7, y - 6, R[0]); P.px(x - 6, y - 8, G[1]); P.rect(x + 9, y - 5, 2, 3, PA[1]);
  } },
  { id: 'm_bikupa', namn: 'Bikupan', x: 184, y: 62, skugga: [0, 1, 8, 2], rita(P, x, y) {
    P.rect(x - 7, y - 4, 14, 2, T[2]); P.rect(x - 6, y - 2, 2, 3, T[3]); P.rect(x + 4, y - 2, 2, 3, T[3]);
    for (let j = 0; j < 14; j++) { const w = Math.round(Math.sqrt(1 - ((j - 12) / 14) ** 2) * 7); const yy = y - 5 - j; P.rect(x - w, yy, w * 2, 1, j % 3 === 2 ? GU[3] : GU[2]); P.px(x - w, yy, GU[1]); }
    P.ellips(x, y - 7, 2, 2, J[4]);
    for (const [bx, by] of [[-10, -16], [9, -20], [12, -12]]) { P.rect(x + bx, y + by, 2, 1, GU[1]); P.px(x + bx + 1, y + by, PAL.kontur); P.px(x + bx, y + by - 1, W[0]); }
  } },
  { id: 'm_land', namn: 'Grönsakslandet', x: 150, y: 162, skugga: 0, rita(P, x, y) {
    P.rect(x - 16, y - 10, 32, 10, J[2]); P.rect(x - 16, y - 10, 32, 1, J[1]); for (let j = -8; j < 0; j += 3) P.rect(x - 16, y + j, 32, 1, J[3]);
    for (let i = 0; i < 5; i++) { const cx = x - 13 + i * 6; P.px(cx, y - 9, G[1]); P.px(cx - 1, y - 10, G[2]); P.px(cx + 1, y - 10, G[0]); P.px(cx, y - 8, R[0]); }
    for (let i = 0; i < 4; i++) { const cx = x - 11 + i * 7; P.ellips(cx, y - 4, 2, 2, G[1]); P.px(cx - 1, y - 5, G[0]); P.px(cx + 1, y - 3, G[2]); }
    for (let i = -17; i <= 16; i += 5) { P.rect(x + i, y - 13, 1, 13, T[2]); P.px(x + i, y - 14, T[1]); } P.rect(x - 17, y - 11, 34, 1, T[1]);
  } },
  { id: 'm_skramma', namn: 'Fågelskrämman', x: 110, y: 36, skugga: [0, 1, 5, 1], rita(P, x, y) {
    P.rect(x - 1, y - 24, 2, 24, T[3]); P.rect(x - 9, y - 18, 18, 2, T[3]);
    P.rect(x - 5, y - 18, 10, 9, B[2]); P.rect(x - 5, y - 18, 3, 9, B[1]); P.rect(x + 1, y - 14, 3, 3, R[1]); P.rect(x - 9, y - 18, 4, 3, B[2]); P.rect(x + 5, y - 18, 4, 3, B[2]);
    P.px(x - 10, y - 16, GU[1]); P.px(x + 9, y - 16, GU[1]); P.px(x - 1, y - 9, GU[1]); P.px(x + 1, y - 8, GU[1]);
    P.ellips(x, y - 22, 3, 3, PA[1]); P.px(x - 1, y - 23, PAL.kontur); P.px(x + 1, y - 23, PAL.kontur); P.rect(x - 1, y - 21, 3, 1, PA[3]);
    P.rect(x - 6, y - 25, 12, 1, GU[2]); P.rect(x - 3, y - 28, 6, 3, GU[2]); P.rect(x - 3, y - 28, 6, 1, GU[1]); P.rect(x - 3, y - 26, 6, 1, R[1]);
  } },
  { id: 'm_vagn', namn: 'Blomvagnen', x: 30, y: 152, skugga: [0, 1, 11, 2], rita(P, x, y) {
    P.rect(x - 9, y - 9, 16, 6, T[1]); P.rect(x - 9, y - 9, 16, 1, T[0]); P.rect(x - 9, y - 4, 16, 1, T[3]); for (let i = -6; i < 7; i += 4) P.px(x + i, y - 6, T[2]);
    P.ellips(x - 5, y - 1, 3, 3, T[3]); P.ellips(x - 5, y - 1, 1, 1, T[1]); P.ellips(x + 4, y - 1, 3, 3, T[3]); P.ellips(x + 4, y - 1, 1, 1, T[1]);
    P.linje(x + 7, y - 7, x + 13, y - 10, T[3]);
    for (let i = 0; i < 6; i++) { const fx = x - 8 + i * 3, c = [R, GU, LI, RO, W, GU][i]; P.px(fx, y - 10, G[2]); P.rect(fx - 1, y - 13 - (i & 1), 3, 2, c[1]); P.px(fx, y - 13 - (i & 1), c[0]); }
  } },
  { id: 'm_gunga', namn: 'Gungan', x: 172, y: 44, skugga: [-2, 1, 14, 3], rita(P, x, y) {
    P.rect(x - 2, y - 18, 5, 18, T[2]); P.rect(x - 2, y - 18, 2, 18, T[1]); P.rect(x + 2, y - 18, 1, 18, T[3]); P.px(x - 3, y - 1, T[2]); P.px(x + 3, y - 1, T[3]);
    P.ellips(x - 2, y - 28, 15, 10, G[3]); P.ellips(x - 5, y - 31, 11, 7, G[2]); P.ellips(x - 8, y - 33, 6, 4, G[1]); P.px(x - 10, y - 35, G[0]); P.px(x - 3, y - 36, G[0]);
    P.linje(x - 12, y - 20, x - 12, y - 7, PA[3]); P.linje(x - 6, y - 20, x - 6, y - 7, PA[3]); P.rect(x - 13, y - 7, 8, 2, T[1]); P.rect(x - 13, y - 7, 8, 1, T[0]);
    P.px(x + 4, y - 30, R[1]); P.px(x - 9, y - 26, R[1]);
  } },
  { id: 'm_lusthus', namn: 'Lusthuset', x: 32, y: 44, skugga: [0, 1, 16, 3], rita(P, x, y) {
    P.rect(x - 14, y - 2, 28, 2, W[1]); P.rect(x - 14, y - 2, 28, 1, W[0]);
    for (const px of [-13, -5, 4, 12]) { P.rect(x + px, y - 16, 2, 14, W[0]); P.px(x + px + 1, y - 16, W[1]); }
    P.rect(x - 13, y - 8, 26, 1, W[1]); for (let i = -12; i < 13; i += 2) P.px(x + i, y - 6, W[1]);
    for (let j = 0; j < 9; j++) P.linje(x - 16 + j * 1.6, y - 17 - j, x + 15 - j * 1.6, y - 17 - j, RO[j < 2 ? 3 : j < 5 ? 2 : 1]);
    P.rect(x - 16, y - 17, 32, 1, W[0]); P.rect(x, y - 29, 1, 3, W[0]); P.rect(x - 1, y - 30, 3, 1, GU[1]);
    P.px(x - 11, y - 12, G[1]); P.px(x - 10, y - 11, LI[1]); P.px(x + 11, y - 11, G[1]); P.px(x + 10, y - 12, RO[1]);
  } },
  { id: 'm_ko', namn: 'Fjärilsbusken', x: 138, y: 38, skugga: [0, 1, 10, 2], rita(P, x, y) {
    P.ellips(x, y - 6, 10, 7, G[2]); P.ellips(x - 2, y - 8, 7, 5, G[1]); P.ellips(x - 4, y - 9, 3, 2, G[0]); P.rect(x - 9, y - 1, 18, 1, G[3]);
    for (const [dx, dy, c] of [[-6, -9, LI], [4, -11, RO], [6, -4, LI], [-3, -3, RO]]) { P.px(x + dx, y + dy, c[1]); P.px(x + dx + 1, y + dy, c[0]); P.px(x + dx, y + dy + 1, c[2]); }
    for (const [dx, dy, c] of [[-12, -18, B], [9, -20, GU], [14, -10, RO]]) { P.rect(x + dx, y + dy, 2, 2, c[1]); P.rect(x + dx + 3, y + dy, 2, 2, c[1]); P.px(x + dx + 2, y + dy, PAL.kontur); P.px(x + dx + 2, y + dy + 1, PAL.kontur); P.px(x + dx, y + dy, c[0]); }
  } },
];

// ---------- Åskviken ----------
const ASKA = [
  { id: 'a_stovlar', namn: 'Stövlarna', x: 50, y: 158, skugga: [0, 1, 8, 2], rita(P, x, y) {
    for (const dx of [-5, 3]) { P.rect(x + dx - 2, y - 11, 5, 9, GU[1]); P.rect(x + dx - 2, y - 11, 1, 9, GU[0]); P.rect(x + dx + 2, y - 11, 1, 9, GU[2]); P.rect(x + dx - 2, y - 3, 8, 3, GU[1]); P.rect(x + dx - 2, y - 1, 8, 1, GU[3]); P.rect(x + dx - 2, y - 12, 5, 1, GU[3]); }
    P.px(x + 9, y + 1, SK[1]); P.rect(x + 7, y + 1, 4, 1, SK[1]);
  } },
  { id: 'a_tunna', namn: 'Regntunnan', x: 22, y: 136, skugga: [0, 1, 8, 2], rita(P, x, y) {
    for (let j = 0; j < 14; j++) { const w = 6 + (j > 2 && j < 11 ? 1 : 0), yy = y - 1 - j; P.rect(x - w, yy, w * 2, 1, T[2]); P.rect(x - w, yy, 2, 1, T[1]); P.rect(x + w - 2, yy, 2, 1, T[3]); }
    for (const j of [2, 11]) P.rect(x - 7, y - 1 - j, 14, 1, S[3]);
    P.ellips(x, y - 15, 6, 1, V[2]); P.rect(x - 3, y - 15, 3, 1, V[0]);
    P.rect(x + 7, y - 26, 2, 12, S[2]); P.rect(x + 7, y - 26, 2, 1, S[1]); P.rect(x + 3, y - 16, 5, 2, S[2]);
  } },
  { id: 'a_paraply', namn: 'Paraplyet', x: 72, y: 34, skugga: [0, 1, 6, 2], rita(P, x, y) {
    P.rect(x, y - 22, 1, 22, S[3]); P.linje(x, y, x - 2, y - 1, S[3]);
    for (let j = 0; j < 9; j++) { const w = Math.round(Math.sqrt(1 - ((8 - j) / 9) ** 2) * 13), yy = y - 30 + j; for (let i = -w; i <= w; i++) { const seg = Math.floor((i + 14) / 5) & 1; P.px(x + i, yy, seg ? W[0] : R[1]); } }
    for (let i = -13; i <= 13; i += 2) P.px(x + i, y - 21 + ((i + 13) % 4 ? 0 : 1), R[2]);
    P.px(x, y - 31, S[3]); P.px(x - 6, y - 27, 0xfff8ec);
  } },
  { id: 'a_flojel', namn: 'Vindflöjeln', x: 10, y: 66, skugga: [0, 1, 4, 1], rita(P, x, y) {
    P.rect(x - 1, y - 26, 2, 26, S[3]); P.rect(x - 1, y - 26, 1, 26, S[2]); P.rect(x - 6, y - 18, 12, 1, S[3]); P.px(x - 7, y - 18, R[1]); P.px(x + 6, y - 18, S[2]);
    P.rect(x - 4, y - 31, 7, 4, GU[2]); P.rect(x - 4, y - 31, 7, 1, GU[1]); P.rect(x + 1, y - 34, 3, 3, GU[2]); P.px(x + 4, y - 33, R[1]); P.px(x + 2, y - 35, R[1]);
    P.rect(x - 7, y - 33, 3, 3, GU[3]); P.px(x - 7, y - 34, GU[3]); P.rect(x - 1, y - 27, 2, 1, GU[3]);
  } },
  { id: 'a_brasa', namn: 'Lägerelden', x: 150, y: 158, skugga: 0, rita(P, x, y) {
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, sx = Math.round(x + Math.cos(a) * 8), sy = Math.round(y + Math.sin(a) * 3); P.ellips(sx, sy, 2, 1, S[2]); P.px(sx - 1, sy - 1, S[1]); }
    P.linje(x - 5, y + 1, x + 5, y - 2, T[3]); P.linje(x - 5, y - 2, x + 5, y + 1, T[2]);
    P.ellips(x, y - 4, 4, 4, R[1]); P.ellips(x, y - 3, 3, 3, GU[1]); P.ellips(x, y - 2, 1, 2, GU[0]); P.px(x - 2, y - 9, R[1]); P.px(x + 1, y - 10, R[1]); P.px(x, y - 8, GU[1]);
    P.px(x + 3, y - 13, W[2]); P.px(x + 2, y - 15, W[2]);
  } },
  { id: 'a_talt', namn: 'Tältet', x: 180, y: 136, skugga: [0, 1, 13, 2], rita(P, x, y) {
    for (let j = 0; j < 16; j++) { const w = Math.round(j * 0.75) + 1, yy = y - 16 + j; P.rect(x - w, yy, w, 1, KR[1]); P.rect(x, yy, w, 1, KR[2]); P.px(x - w, yy, KR[0]); }
    for (let j = 6; j < 16; j++) { const w = Math.round((j - 6) * 0.45); P.rect(x - w, y - 16 + j, w * 2 + 1, 1, KR[3]); }
    P.rect(x, y - 18, 1, 3, T[3]); P.linje(x - 12, y - 1, x - 16, y + 1, PA[3]); P.linje(x + 12, y - 1, x + 16, y + 1, PA[3]);
  } },
  { id: 'a_snurror', namn: 'Vindsnurrorna', x: 124, y: 36, skugga: 0, rita(P, x, y) {
    for (const [dx, h, c1, c2] of [[-8, 16, R, GU], [0, 22, B, RO], [8, 14, LI, GU]]) {
      const cx = x + dx, cy = y - h; P.linje(cx, y, cx, cy, T[2]);
      for (let i = 0; i < 4; i++) for (let k = 1; k <= 4; k++) { const a = i * Math.PI / 2, c = i & 1 ? c1 : c2; P.px(Math.round(cx + Math.cos(a) * k - Math.sin(a) * Math.min(k, 2)), Math.round(cy + Math.sin(a) * k + Math.cos(a) * Math.min(k, 2) * 0.5), c[1]); }
      P.px(cx, cy, W[0]);
    }
  } },
  { id: 'a_lykta', namn: 'Stormlyktan', x: 100, y: 30, skugga: [0, 1, 5, 1], rita(P, x, y) {
    P.rect(x - 1, y - 24, 2, 24, T[3]); P.rect(x - 1, y - 24, 1, 24, T[2]); P.rect(x - 1, y - 24, 8, 2, T[3]); P.rect(x + 5, y - 22, 1, 2, S[3]);
    P.rect(x + 3, y - 20, 5, 1, R[2]); P.rect(x + 3, y - 19, 5, 6, GU[1]); P.rect(x + 4, y - 18, 2, 3, GU[0]); P.rect(x + 3, y - 19, 1, 6, R[2]); P.rect(x + 7, y - 19, 1, 6, R[2]); P.rect(x + 3, y - 13, 5, 2, R[2]);
    P.rect(x - 4, y - 1, 8, 2, S[2]);
  } },
  { id: 'a_vindskydd', namn: 'Vindskyddet', x: 158, y: 32, skugga: [0, 1, 16, 2], rita(P, x, y) {
    for (let j = 0; j < 16; j++) { const yy = y - 1 - j, x0 = x - 14 + Math.round(j * 0.25), x1 = x + 8 - Math.round(j * 0.9); if (x1 > x0) { P.rect(x0, yy, x1 - x0, 1, j % 3 ? T[2] : T[3]); } }
    for (let j = 0; j < 17; j++) { const xx = x + 8 - Math.round(j * 0.9); P.rect(xx, y - 1 - j, 2, 1, T[1]); P.px(xx + 2, y - 1 - j, T[0]); }
    P.rect(x - 14, y - 2, 4, 2, T[3]); P.rect(x - 15, y - 18, 2, 18, T[3]); P.rect(x - 15, y - 18, 1, 18, T[2]);
    P.rect(x - 10, y - 5, 14, 2, T[0]); P.rect(x - 10, y - 3, 14, 1, T[2]); P.rect(x - 4, y - 8, 6, 3, R[1]); P.rect(x - 4, y - 8, 6, 1, R[0]);
  } },
  { id: 'a_station', namn: 'Väderstationen', x: 184, y: 64, skugga: [0, 1, 7, 2], rita(P, x, y) {
    P.rect(x - 5, y - 10, 1, 10, T[3]); P.rect(x + 4, y - 10, 1, 10, T[3]); P.linje(x - 5, y - 1, x + 4, y - 8, T[3]);
    P.rect(x - 6, y - 20, 12, 10, W[0]); for (let j = -18; j < -10; j += 2) P.rect(x - 5, y + j, 10, 1, W[2]); P.rect(x - 6, y - 20, 1, 10, 0xfff8ec); P.rect(x + 5, y - 20, 1, 10, W[1]);
    P.rect(x - 7, y - 21, 14, 1, S[3]); P.rect(x, y - 29, 1, 8, S[3]); P.rect(x - 4, y - 29, 9, 1, S[3]);
    P.ellips(x - 4, y - 30, 1, 1, R[1]); P.ellips(x + 4, y - 30, 1, 1, R[1]); P.ellips(x, y - 31, 1, 1, R[1]);
  } },
  { id: 'a_askledare', namn: 'Åskledaren', x: 150, y: 84, skugga: 0, vatten: true, rita(P, x, y) {
    P.ellips(x, y + 1, 11, 3, V[0]); P.ellips(x, y - 1, 10, 4, S[2]); P.ellips(x - 2, y - 2, 6, 2, S[1]); P.px(x - 6, y - 2, S[0]); P.px(x + 7, y, S[3]);
    for (let j = 0; j < 22; j++) { const w = Math.max(1, 3 - Math.floor(j / 8)), yy = y - 4 - j; P.px(x - w, yy, S[3]); P.px(x + w, yy, S[4]); if (j % 4 === 0) P.rect(x - w, yy, w * 2 + 1, 1, S[3]); else if (j % 4 === 2) P.px(x, yy, S[3]); }
    P.rect(x, y - 34, 1, 8, GU[2]); P.px(x, y - 35, GU[0]); P.px(x - 1, y - 30, GU[3]); P.px(x + 1, y - 30, GU[3]);
    P.linje(x + 1, y - 26, x + 9, y - 1, GU[3]);
  } },
  { id: 'a_kvarn', namn: 'Väderkvarnen', x: 38, y: 46, skugga: [0, 1, 13, 3], rita(P, x, y) {
    for (let j = 0; j < 26; j++) { const w = 9 - Math.floor(j / 6), yy = y - 1 - j; P.rect(x - w, yy, w * 2, 1, PA[1]); P.rect(x - w, yy, 2, 1, PA[0]); P.rect(x + w - 3, yy, 3, 1, PA[2]); }
    P.rect(x - 2, y - 8, 4, 7, T[3]); P.rect(x - 2, y - 8, 4, 1, T[2]); P.rect(x - 1, y - 18, 3, 3, V[3]);
    for (let j = 0; j < 6; j++) P.rect(x - 6 + j, y - 27 - j, 12 - j * 2, 1, j < 2 ? SK[3] : SK[2]);
    const hx = x, hy = y - 24;
    for (const [ax, ay] of [[1, 1], [-1, -1], [1, -1], [-1, 1]]) { for (let k = 2; k < 15; k++) { const px = Math.round(hx + ax * k * 0.75), py = Math.round(hy + ay * k * 0.65); P.px(px, py, T[3]); if (k > 4) { P.px(px + ax, py, (k & 1) ? T[0] : PA[0]); P.px(px + ax * 2, py, PA[0]); } } }
    P.rect(hx - 1, hy - 1, 3, 3, S[3]); P.px(hx, hy, S[1]);
  } },
];

// strandens vik (index i VIK), marken och byggena i köpordning
export const STRANDER_NYA = [
  { vik: 1, mark: MARK.is, items: IS },
  { vik: 2, mark: MARK.sten, items: STEN },
  { vik: 3, mark: MARK.mask, items: [...MASK.slice(0, 5), MASK[11], ...MASK.slice(5, 11)] },
  { vik: 4, mark: MARK.aska, items: ASKA },
];

// Snögubben: vinterns belöning (s8), står i Vassviken när alla tio vinterbanor är klara. Köps aldrig.
export const SNOGUBBE = { id: 'snogubbe', namn: 'Snögubben', x: 161, y: 154, skugga: [0, 1, 8, 2], rita(P, x, y) {
  P.ellips(x, y - 5, 7, 5, W[1]); P.ellips(x - 1, y - 6, 6, 4, W[0]);
  P.ellips(x, y - 14, 5, 4, W[1]); P.ellips(x - 1, y - 15, 4, 3, W[0]);
  P.ellips(x, y - 21, 4, 3, W[1]); P.ellips(x - 1, y - 22, 3, 2, W[0]);
  P.px(x - 2, y - 22, PAL.kontur); P.px(x + 1, y - 22, PAL.kontur); P.rect(x, y - 21, 3, 1, 0xf08a28); P.px(x + 3, y - 21, 0xc8621f);
  P.px(x, y - 14, PAL.kontur); P.px(x, y - 12, PAL.kontur); P.px(x, y - 7, PAL.kontur);
  P.rect(x - 4, y - 18, 8, 2, R[1]); P.rect(x - 4, y - 18, 8, 1, R[0]); P.rect(x + 2, y - 17, 2, 5, R[1]); P.px(x + 2, y - 13, W[0]);
  P.rect(x - 4, y - 26, 8, 1, J[4]); P.rect(x - 3, y - 30, 6, 4, J[4]); P.rect(x - 3, y - 27, 6, 1, R[2]);
  P.linje(x - 5, y - 14, x - 10, y - 19, T[3]); P.px(x - 11, y - 20, T[3]); P.px(x - 10, y - 21, T[3]);
  P.linje(x + 5, y - 14, x + 10, y - 17, T[3]); P.px(x + 11, y - 19, T[3]);
} };
