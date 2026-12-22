// Stränderna (s5): varje vik har en egen strand runt samma damm, med egen mark och tolv byggen som köps för fjädrar och
// öppnas när viken öppnas. Allt ritas i kod i Drömgården-stilen (rules/pixelstil.md, materialen i rita.js): ljus uppifrån
// vänster, ingen kontur på marken (byggena får sel-out-kontur i pond.js) och samma bildpunkt som dammen.
// Varje sak: { id, namn, x, y (foten), rita(P, x, y), skugga: [dx, dy, rx, ry] | 0, vatten: står i vattnet (ankorna simmar bakom) }.
// Priserna sätts i pond.js efter ordningen (billigast först), så att alla 48 räcker till ungefär bana 200.
import { PAL, hash } from './px.js';
import { PW, PH, inWater, boll, lov, buske, gran, trad, tak, vagg, stock, mur, fonster, dorr, stolpe, sten, vassar, damm, BARR } from './rita.js';
export { PW, PH, inWater };
const G = PAL.gras, J = PAL.jord, T = PAL.tra, V = PAL.vatten, S = PAL.sten, W = PAL.vitt, SA = PAL.sand, SK = PAL.skiffer, TK = PAL.tak;
const GU = PAL.gul, R = PAL.rod, B = PAL.bla, LI = PAL.lila, PA = PAL.papper, KR = PAL.kricka, RO = PAL.rosa;
const IS4 = [W[0], W[0], 0xd8e8ec, 0xa8c8d8], ORA = [0xffc070, 0xf08a28, 0xc8621f, 0x8c4018], RODA = [0xe8705a, 0xc8503e, 0xa83c34, 0x7a2a2a];
// ringar i vattnet runt det som står i det
const ring = (P, x, y, rx, ry) => { for (let a = 0; a < 40; a++) { if (a % 10 > 6) continue; const v = a / 40 * 6.283; P.px(Math.round(x + Math.cos(v) * rx), Math.round(y + Math.sin(v) * ry), V[0]); } };
const rep = (P, x0, y0, x1, y1, hang, c = PA[3]) => { const n = Math.abs(x1 - x0) || 1; for (let i = 0; i <= n; i++) P.px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n + Math.sin(i / n * Math.PI) * hang), c); };
const skorsten = (P, x, y, h, sno) => { mur(P, x, y - h, 5, h); P.rect(x - 1, y - h - 1, 7, 2, S[2]); P.rect(x - 1, y - h - 1, 5, 1, S[0]); if (sno) P.rect(x - 1, y - h - 2, 7, 1, W[0]); };
// en blomma på skaft
const blomma = (P, x, y, h, c) => { P.linje(x, y, x, y - h, G[3]); P.px(x + 1, y - (h >> 1), G[1]); P.px(x - 1, y - (h >> 1) + 1, G[2]); P.rect(x - 1, y - h - 2, 3, 3, c[1]); P.rect(x - 1, y - h - 2, 2, 1, c[0]); P.px(x + 1, y - h, c[2]); P.px(x, y - h - 1, c === GU ? ORA[1] : GU[0]); };

// ---------- Vassviken ----------
export const VASS = {
  brygga(P, x, y) {
    for (const j of [-26, -6, 14]) for (const dx of [-8, 7]) { stolpe(P, x + dx, y + j - 5, 10, 2, T.slice(1)); P.px(x + dx, y + j - 6, T[0]); P.px(x + dx + 1, y + j - 6, T[1]); }
    for (let j = -30; j <= 17; j += 3) { const k = hash(j, 1, 31) < 0.3 ? 1 : 0; P.rect(x - 6, y + j, 13, 3, T[1 + k]); P.rect(x - 6, y + j, 13, 1, T[k]); P.rect(x - 6, y + j + 2, 13, 1, T[3]); P.px(x - 4, y + j + 1, T[3]); P.px(x + 4, y + j + 1, T[3]); if (hash(j, 2, 31) < 0.4) P.rect(x - 1, y + j + 1, 3, 1, T[2]); }
    P.rect(x + 1, y - 27, 4, 3, S[1]); P.rect(x + 1, y - 27, 4, 1, V[0]); P.rect(x + 1, y - 24, 4, 1, S[3]); P.linje(x + 1, y - 28, x + 4, y - 28, S[2]);   // hinken
    rep(P, x - 8, y - 9, x - 8, y + 9, 0); for (let i = 0; i < 18; i++) P.px(x - 8 - Math.round(Math.sin(i / 17 * Math.PI) * 2), y - 9 + i, PA[2]);
  },
  nackros(P, x, y) {
    for (const [dx, dy, r] of [[-10, 10, 4], [20, 4, 5], [14, -14, 5], [0, 0, 7], [8, 13, 3]]) {
      const ry = Math.max(2, r - 3); P.ellips(x + dx, y + dy + 1, r, ry, G[4]); boll(P, x + dx, y + dy, r, ry, [G[0], G[1], G[2], G[3]]);
      P.linje(x + dx, y + dy, x + dx + r, y + dy + 1, G[3]); P.px(x + dx + r, y + dy, -1); P.del(x + dx + r, y + dy); P.del(x + dx + r - 1, y + dy); P.linje(x + dx, y + dy, x + dx - r + 2, y + dy - 1, G[2]);
    }
    for (const [dx, dy, c] of [[-1, -2, RO], [14, -16, [W[0], W[0], 0xf4d8dc, RO[1]]], [-10, 8, RO]]) { P.rect(x + dx - 3, y + dy, 7, 2, c[2]); P.rect(x + dx - 2, y + dy - 2, 5, 3, c[1]); P.px(x + dx - 3, y + dy - 1, c[0]); P.px(x + dx + 3, y + dy - 1, c[1]); P.px(x + dx, y + dy - 3, c[0]); P.px(x + dx - 2, y + dy - 2, c[0]); P.rect(x + dx, y + dy - 1, 2, 1, GU[1]); P.px(x + dx, y + dy, GU[2]); }
  },
  vass(P, x, y) { for (const [bx, by, n] of [[10, 14, 6], [0, 0, 7], [146, 50, 7]]) { P.ellips(x + bx, y + by, 7, 1, G[4]); vassar(P, x + bx, y + by, n, bx + 3, 17); } },
  ankhus(P, x, y) {
    P.rect(x - 14, y + 8, 28, 4, T[2]); P.rect(x - 14, y + 8, 28, 1, T[0]); for (let i = -14; i < 14; i += 5) P.rect(x + i, y + 8, 1, 4, T[4]); P.rect(x - 14, y + 11, 28, 1, T[3]);
    vagg(P, x - 9, y - 5, 18, 13, T); tak(P, x - 13, x + 12, y - 6, 12, TK, 1);
    P.ellips(x, y + 2, 3, 4, W[1]); P.ellips(x, y + 3, 2, 3, J[4]); P.rect(x - 2, y + 6, 5, 2, J[4]); P.rect(x - 2, y + 7, 5, 1, GU[2]);
    P.px(x - 4, y - 1, W[0]); P.rect(x - 2, y - 11, 4, 4, W[0]); P.rect(x - 1, y - 10, 2, 2, RO[2]); P.px(x + 12, y + 7, G[1]); P.linje(x + 11, y + 7, x + 12, y + 2, G[2]); P.linje(x + 12, y + 7, x + 10, y, G[1]);
    P.rect(x - 4, y + 9, 9, 2, T[1]); P.rect(x - 4, y + 9, 9, 1, T[0]);
  },
  blommor(P, x, y) {
    P.rect(x - 17, y - 3, 34, 9, J[3]); P.rect(x - 17, y - 3, 34, 1, J[4]); for (let i = 0; i < 12; i++) P.px(x - 16 + i * 3, y - 1 + (i % 3), J[1]);
    const F = [R, GU, LI, RO, [W[0], W[0], W[2], W[2]], ORA];
    for (let i = 0; i < 9; i++) blomma(P, x - 15 + i * 4, y - 1, 4 + (i % 3) * 2, F[(i * 5) % 6]); for (let i = 0; i < 8; i++) blomma(P, x - 13 + i * 4, y + 2, 3 + (i % 2), F[(i * 5 + 3) % 6]);
    for (let i = 0; i < 17; i++) { P.px(x - 16 + i * 2, y + 2, G[i % 3 ? 2 : 1]); P.px(x - 15 + i * 2, y + 1, G[1]); }
    P.rect(x - 18, y + 3, 36, 4, T[1]); P.rect(x - 18, y + 3, 36, 1, T[0]); P.rect(x - 18, y + 6, 36, 1, T[3]); for (const i of [-18, -6, 6, 16]) stolpe(P, x + i, y + 1, 7, 2);
  },
  bank(P, x, y) {
    for (const dx of [-11, 9]) { stolpe(P, x + dx, y - 12, 19, 2, T.slice(1)); P.rect(x + dx - (dx < 0 ? 1 : 0), y - 4, 3, 1, T[2]); }
    for (const j of [-12, -8]) { P.rect(x - 12, y + j, 24, 3, T[1]); P.rect(x - 12, y + j, 24, 1, T[0]); P.rect(x - 12, y + j + 2, 24, 1, T[3]); P.rect(x - 6 + j, y + j + 1, 4, 1, T[2]); }
    P.rect(x - 13, y - 3, 26, 4, T[1]); P.rect(x - 13, y - 3, 26, 1, T[0]); P.rect(x - 13, y - 1, 26, 1, T[2]); P.rect(x - 13, y + 1, 26, 1, T[3]);
    P.rect(x - 8, y - 7, 6, 4, R[1]); P.rect(x - 8, y - 7, 6, 1, R[0]); P.rect(x - 3, y - 6, 1, 3, R[2]); P.px(x - 6, y - 5, W[0]);   // kudden
    P.rect(x + 3, y - 5, 5, 2, W[0]); P.rect(x + 3, y - 4, 5, 1, B[1]);   // boken
  },
  lykta(P, x, y) {
    P.rect(x - 4, y + 2, 9, 3, S[2]); P.rect(x - 4, y + 2, 7, 1, S[0]); P.rect(x - 3, y, 7, 2, S[3]); P.rect(x - 3, y, 3, 1, S[1]);
    stolpe(P, x - 1, y - 18, 19, 3, [S[1], S[2], S[3], S[4]]); P.rect(x - 2, y - 9, 5, 1, S[3]);
    P.rect(x - 4, y - 19, 9, 2, S[4]); P.rect(x - 4, y - 27, 9, 8, GU[1]); P.rect(x - 3, y - 26, 3, 6, GU[0]); P.rect(x + 2, y - 23, 2, 4, 0xf0a838); P.px(x - 1, y - 24, 0xfff8ec); P.px(x - 1, y - 23, 0xfff8ec);
    P.rect(x, y - 27, 1, 8, S[4]); P.rect(x - 4, y - 27, 1, 8, S[3]); P.rect(x + 4, y - 27, 1, 8, S[4]); P.rect(x - 5, y - 29, 11, 2, S[3]); P.rect(x - 5, y - 29, 8, 1, S[1]); P.rect(x - 3, y - 31, 7, 2, S[3]); P.rect(x - 2, y - 31, 3, 1, S[1]); P.px(x, y - 32, S[2]);
    P.linje(x + 2, y - 15, x + 6, y - 15, S[3]); boll(P, x + 6, y - 12, 2, 2, G); P.px(x + 5, y - 11, RO[1]); P.px(x + 7, y - 13, RO[0]);
  },
  stenar(P, x, y) { for (const [dx, dy, r] of [[0, 0, 4], [10, 4, 4], [21, 2, 5], [32, 6, 4]]) { P.ellips(x + dx, y + dy + 2, r + 1, 2, V[4]); boll(P, x + dx, y + dy, r, 2, S); P.rect(x + dx - 2, y + dy - 2, 3, 1, 0xece4d4); P.px(x + dx + 2, y + dy, G[2]); P.px(x + dx + 1, y + dy - 1, G[1]); P.rect(x + dx - r - 1, y + dy + 3, 3, 1, V[0]); } },
  bat(P, x, y) {
    for (let yy = -16; yy <= 8; yy++) { const k = (yy + 4) / 12.5, w = Math.round(Math.sqrt(Math.max(0, 1 - Math.abs(k) ** 2.6)) * 7); for (let xx = -w; xx <= w; xx++) P.px(x + xx, y + yy, xx <= -w + 1 ? T[0] : xx >= w - 1 ? T[2] : (xx + 9) % 4 === 0 ? T[4] : T[3]); }
    P.rect(x - 2, y - 16, 5, 1, T[0]); P.rect(x - 2, y + 7, 5, 2, T[2]);
    for (const j of [-10, -3, 4]) { P.rect(x - 5, y + j, 11, 2, T[1]); P.rect(x - 5, y + j, 11, 1, T[0]); P.rect(x - 5, y + j + 2, 11, 1, T[4]); }
    P.linje(x - 6, y + 1, x + 11, y - 17, T[1]); P.linje(x - 5, y + 1, x + 12, y - 17, T[3]); P.rect(x + 10, y - 22, 4, 6, T[1]); P.rect(x + 10, y - 22, 1, 6, T[0]); P.rect(x + 13, y - 22, 1, 6, T[2]);
    P.rect(x - 1, y - 14, 3, 2, R[1]); P.px(x - 1, y - 14, R[0]);
  },
  bro(P, x, y) {
    for (let i = -17; i <= 17; i++) { const h = Math.round(Math.cos(i / 17 * 1.35) * 8); P.rect(x + i, y - h, 1, 6, (i + 40) % 4 ? T[1] : T[3]); P.px(x + i, y - h, T[0]); P.px(x + i, y - h + 5, T[3]); P.rect(x + i, y - h - 8, 1, 2, T[2]); P.px(x + i, y - h - 8, T[0]); P.px(x + i, y - h - 4, T[2]); }
    for (const i of [-17, -9, 0, 9, 16]) { const h = Math.round(Math.cos(i / 17 * 1.35) * 8); stolpe(P, x + i - 1, y - h - 10, 12, 3, T); P.rect(x + i - 1, y - h - 11, 3, 1, T[0]); }
    for (const [dx, dy] of [[-14, 1], [-11, 2], [12, 1], [15, 2]]) { P.px(x + dx, y + dy + 2, G[1]); P.px(x + dx + 1, y + dy + 1, G[2]); } P.rect(x - 6, y + 1, 13, 1, V[2]); P.rect(x - 8, y + 2, 17, 2, V[1]); P.rect(x - 5, y + 2, 4, 1, V[0]);
  },
  batus(P, x, y) {
    vagg(P, x - 17, y - 9, 34, 17, [0xe8705a, 0xc8503e, 0xa83c34, 0x7a2a2a]); P.rect(x - 17, y - 9, 2, 17, W[0]); P.rect(x + 15, y - 9, 2, 17, W[1]);
    tak(P, x - 21, x + 20, y - 10, 13, SK, 0.75);
    P.rect(x - 11, y - 5, 17, 13, W[0]); P.rect(x - 10, y - 4, 15, 12, SK[3]); P.rect(x - 10, y - 4, 15, 2, 0x26384c); P.rect(x - 10, y + 3, 15, 5, V[3]); P.rect(x - 8, y + 4, 5, 1, V[1]); P.rect(x - 1, y + 6, 4, 1, V[1]);
    P.rect(x - 5, y, 6, 3, T[1]); P.rect(x - 5, y, 6, 1, T[0]); P.px(x - 6, y, T[1]);   // båten där inne
    fonster(P, x + 8, y - 5, 6, 6); P.rect(x + 8, y + 2, 6, 4, RO[1]); P.rect(x + 8, y + 2, 6, 1, W[0]); P.rect(x + 8, y + 4, 6, 1, W[0]);   // fönstret och livbojen
    P.rect(x + 10, y + 3, 2, 2, RODA[1]); P.rect(x - 2, y - 24, 3, 3, W[0]); P.px(x - 1, y - 25, GU[1]);
  },
  fagel(P, x, y) {
    P.linje(x - 8, y + 6, x - 4, y - 16, T[1]); P.linje(x - 7, y + 6, x - 3, y - 16, T[3]); P.linje(x + 8, y + 6, x + 4, y - 16, T[3]); P.linje(x + 7, y + 6, x + 3, y - 16, T[2]);
    P.linje(x - 6, y - 2, x + 5, y - 10, T[2]); P.linje(x + 6, y - 2, x - 5, y - 10, T[3]); P.rect(x - 7, y - 2, 15, 2, T[1]); P.rect(x - 7, y - 2, 15, 1, T[0]);
    for (let j = 4; j > -16; j -= 4) P.rect(x - 1, y + j, 4, 1, T[0]); P.rect(x - 1, y - 16, 1, 22, T[2]); P.rect(x + 2, y - 16, 1, 22, T[3]);
    P.rect(x - 9, y - 18, 19, 2, T[1]); P.rect(x - 9, y - 18, 19, 1, T[0]); vagg(P, x - 7, y - 28, 15, 10, T); P.rect(x - 5, y - 25, 11, 4, J[4]); P.rect(x - 5, y - 21, 11, 1, T[0]); P.rect(x - 1, y - 24, 3, 3, PAL.hud[0][1]); P.rect(x - 2, y - 25, 5, 1, G[2]);
    tak(P, x - 10, x + 10, y - 29, 8, G, 1.1); P.rect(x + 7, y - 39, 1, 5, T[3]); P.rect(x + 8, y - 39, 4, 3, GU[1]); P.rect(x + 8, y - 39, 3, 1, GU[0]);
  },
};

// ---------- Isviken ----------
const IS = [
  { id: 'i_flak', namn: 'Isflaken', x: 62, y: 112, skugga: 0, vatten: false, rita(P, x, y) {
    for (const [dx, dy, rx, ry] of [[0, 0, 9, 3], [17, 7, 6, 2], [-6, 10, 5, 2]]) { P.ellips(x + dx, y + dy + 3, rx, ry, 0x58a0c8); P.ellips(x + dx, y + dy + 2, rx, ry, 0x90c8e0); P.ellips(x + dx, y + dy, rx, ry, W[0]); P.rect(x + dx - 2, y + dy + ry - 1, rx, 1, 0xdcecf0); P.linje(x + dx - 3, y + dy - 1, x + dx + 1, y + dy + 1, 0xc0dce8); P.px(x + dx - rx + 2, y + dy + 3, V[0]); }
  } },
  { id: 'i_gran', namn: 'Granarna', x: 24, y: 46, skugga: [2, 0, 15, 3], rita(P, x, y) { gran(P, x - 6, y - 2, 34, BARR, true); gran(P, x + 9, y + 1, 25, BARR, true); boll(P, x + 1, y, 4, 2, IS4); } },
  { id: 'i_kalke', namn: 'Kälken', x: 140, y: 152, skugga: [0, 2, 12, 2], rita(P, x, y) {
    P.rect(x - 11, y, 21, 1, S[3]); P.rect(x - 11, y - 1, 19, 1, S[1]); P.linje(x + 9, y - 1, x + 12, y - 5, S[2]); P.px(x + 11, y - 6, S[2]); for (const i of [-8, 0, 6]) stolpe(P, x + i, y - 4, 4, 2, T.slice(1));
    P.rect(x - 11, y - 7, 22, 3, T[1]); P.rect(x - 11, y - 7, 22, 1, T[0]); P.rect(x - 11, y - 5, 22, 1, T[3]); for (let i = -7; i < 10; i += 5) P.px(x + i, y - 6, T[3]);
    P.rect(x - 6, y - 11, 10, 4, R[1]); P.rect(x - 6, y - 11, 10, 1, R[0]); P.rect(x + 2, y - 10, 2, 3, R[2]); P.rect(x - 2, y - 11, 2, 4, GU[1]); rep(P, x + 11, y - 5, x + 16, y - 1, 1, R[2]);
  } },
  { id: 'i_lykta', namn: 'Islyktorna', x: 40, y: 154, skugga: 0, rita(P, x, y) {
    for (const [dx, dy] of [[0, -4], [-10, 1], [10, 2]]) {
      P.ellips(x + dx, y + dy + 1, 7, 2, 0xffe8a8); for (const [bx, by] of [[-4, -2], [0, -1], [4, -2]]) boll(P, x + dx + bx, y + dy + by, 2, 2, IS4); P.rect(x + dx - 2, y + dy - 7, 5, 4, GU[1]); P.rect(x + dx - 1, y + dy - 7, 2, 4, GU[0]); P.rect(x + dx + 2, y + dy - 6, 1, 3, ORA[1]);
      boll(P, x + dx - 3, y + dy - 6, 1, 2, IS4); boll(P, x + dx + 4, y + dy - 6, 1, 2, IS4); boll(P, x + dx, y + dy - 10, 3, 2, IS4); P.px(x + dx - 1, y + dy - 12, 0xfff8ec);
    }
  } },
  { id: 'i_isbana', namn: 'Isbanan', x: 140, y: 84, skugga: 0, rita(P, x, y) {
    P.ellips(x, y + 3, 23, 9, 0x5ca4cc); P.ellips(x, y + 1, 23, 9, W[2]); P.ellips(x, y, 23, 9, W[0]); P.ellips(x, y + 1, 19, 6, 0x98d0e4); P.ellips(x, y, 19, 6, 0xc4ecf4); P.ellips(x - 5, y - 2, 9, 2, 0xe4f8fa);
    for (let a = 0; a < 60; a++) { const t = a / 60 * 6.283; P.px(Math.round(x + 1 + Math.sin(t) * 12), Math.round(y + 1 + Math.sin(t * 2) * 3), 0x7cbcd8); }
    for (const [dx, dy] of [[-22, -2], [-12, -8], [12, -8], [22, -2]]) { P.rect(x + dx, y + dy - 5, 1, 6, T[3]); P.rect(x + dx - 1, y + dy - 8, 3, 3, GU[1]); P.px(x + dx - 1, y + dy - 8, GU[0]); } rep(P, x - 22, y - 9, x - 12, y - 15, 2, T[3]); rep(P, x - 12, y - 15, x + 12, y - 15, 3, T[3]); rep(P, x + 12, y - 15, x + 22, y - 9, 2, T[3]); for (const [i, c] of [[-6, R], [0, GU], [6, B]]) P.rect(x + i, y - 12, 2, 2, c[1]);
  } },
  { id: 'i_skridsko', namn: 'Skridskorna', x: 184, y: 66, skugga: [0, 1, 6, 2], rita(P, x, y) {
    stolpe(P, x - 1, y - 24, 25, 3); P.rect(x - 8, y - 22, 17, 3, T[1]); P.rect(x - 8, y - 22, 17, 1, T[0]); P.rect(x - 8, y - 20, 17, 1, T[3]); P.rect(x - 8, y - 24, 17, 2, W[0]); P.rect(x - 2, y - 26, 5, 2, W[0]); boll(P, x, y, 4, 2, IS4);
    for (const [dx, c] of [[-7, R], [3, B]]) { P.linje(x + dx + 2, y - 19, x + dx + 1, y - 16, PA[2]); P.rect(x + dx, y - 16, 4, 7, W[0]); P.rect(x + dx + 3, y - 16, 1, 7, W[2]); P.rect(x + dx, y - 16, 4, 1, c[1]); P.rect(x + dx, y - 10, 6, 2, W[0]); P.rect(x + dx, y - 8, 6, 1, J[3]); P.rect(x + dx - 1, y - 6, 8, 1, S[1]); P.px(x + dx + 1, y - 7, S[2]); P.px(x + dx + 4, y - 7, S[2]); P.px(x + dx + 1, y - 13, c[1]); P.px(x + dx + 1, y - 11, c[1]); }
  } },
  { id: 'i_ved', namn: 'Vedtraven', x: 76, y: 30, skugga: [0, 1, 14, 2], rita(P, x, y) {
    stolpe(P, x - 14, y - 19, 20, 2, T.slice(1)); stolpe(P, x + 13, y - 19, 20, 2, T.slice(1));
    for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) { const bx = x - 10 + i * 5 + (r & 1 ? 1 : 0), by = y - 2 - r * 4; boll(P, bx, by, 2, 2, [0xf4d0a0, T[0], T[1], T[2]]); P.px(bx, by, T[2]); P.px(bx + 2, by + 2, T[4]); P.px(bx - 2, by + 2, T[4]); }
    P.rect(x - 16, y - 21, 33, 2, T[2]); P.rect(x - 16, y - 21, 33, 1, T[0]); P.rect(x - 16, y - 23, 33, 2, W[0]); P.rect(x - 13, y - 24, 26, 1, W[0]); P.rect(x - 16, y - 21, 6, 1, W[0]); P.rect(x + 3, y - 21, 7, 1, W[0]); P.px(x - 5, y - 20, 0xc4e4f0); P.rect(x + 9, y - 19, 1, 3, 0xc4e4f0);
  } },
  { id: 'i_isfiske', namn: 'Isfisket', x: 44, y: 94, skugga: 0, rita(P, x, y) {
    P.ellips(x, y + 3, 13, 5, 0x5ca4cc); P.ellips(x, y + 1, 13, 5, 0xc0dce8); P.ellips(x, y, 13, 5, W[0]); P.ellips(x + 5, y + 1, 4, 2, 0x90c8e0); P.ellips(x + 5, y + 1, 3, 1, V[4]);
    P.rect(x - 8, y - 5, 7, 2, T[1]); P.rect(x - 8, y - 5, 7, 1, T[0]); P.linje(x - 8, y - 3, x - 9, y, T[3]); P.linje(x - 2, y - 3, x - 1, y, T[3]); P.rect(x - 7, y - 7, 5, 2, R[1]); P.rect(x - 7, y - 7, 5, 1, R[0]);
    P.linje(x - 1, y - 2, x + 7, y - 14, T[2]); P.linje(x + 7, y - 14, x + 5, y, W[2]); P.rect(x + 4, y - 1, 2, 2, R[1]); P.rect(x - 1, y + 2, 4, 1, SK[1]); P.px(x + 3, y + 1, SK[0]); P.px(x - 2, y + 2, SK[2]);
  } },
  { id: 'i_igloo', namn: 'Igloon', x: 118, y: 34, skugga: [1, 1, 17, 2], rita(P, x, y) {
    for (let yy = -15; yy <= 0; yy++) for (let xx = -15; xx <= 15; xx++) {
      const nx = xx / 15.4, ny = yy / 15.4; if (nx * nx + ny * ny > 1) continue;
      const rad = Math.floor((yy + 15) / 4), q = (yy + 15) % 4, u = (xx + 30 + (rad & 1) * 3) % 7, s = nx * 0.6 + (ny + 0.4) * 0.7; let c = s < -0.2 ? W[0] : s < 0.4 ? 0xe8f2f2 : 0xc8dfe8; if (q === 3 || u === 6) c = s < 0.2 ? 0xc4dce6 : 0xa0c4d6; else if (q === 0 && s < 0.4) c = W[0]; P.px(x + xx, y + yy, c);
    }
    P.ellips(x + 9, y - 4, 7, 6, W[0]); P.rect(x + 3, y - 4, 14, 5, W[0]); P.rect(x + 14, y - 5, 3, 6, 0xc8dfe8); P.ellips(x + 9, y - 3, 4, 4, SK[3]); P.rect(x + 5, y - 3, 9, 4, SK[3]); P.rect(x + 7, y - 2, 5, 3, 0xf0a838); P.rect(x + 8, y - 1, 3, 2, GU[0]);
    P.rect(x - 7, y - 19, 1, 6, T[3]); P.rect(x - 6, y - 19, 5, 3, R[1]); P.rect(x - 6, y - 19, 4, 1, R[0]);
  } },
  { id: 'i_spark', namn: 'Sparken', x: 26, y: 134, skugga: [0, 1, 12, 2], rita(P, x, y) {
    P.rect(x - 12, y, 25, 1, S[3]); P.rect(x - 12, y - 1, 24, 1, S[1]); P.linje(x - 12, y - 1, x - 14, y - 4, S[2]); P.linje(x - 4, y - 1, x - 5, y - 7, S[3]); P.linje(x + 5, y - 1, x + 3, y - 7, S[3]);
    P.rect(x - 9, y - 8, 12, 2, T[1]); P.rect(x - 9, y - 8, 12, 1, T[0]); P.rect(x - 9, y - 10, 11, 2, R[1]); P.rect(x - 9, y - 10, 11, 1, R[0]); P.linje(x + 5, y - 1, x + 8, y - 20, T[2]); P.linje(x + 6, y - 1, x + 9, y - 20, T[3]);
    for (const j of [-18, -14]) { P.rect(x + 2, y + j, 6, 2, T[1]); P.rect(x + 2, y + j, 6, 1, T[0]); } P.linje(x + 2, y - 8, x + 2, y - 18, T[2]); P.rect(x + 6, y - 21, 6, 2, J[3]); P.rect(x + 6, y - 21, 6, 1, J[1]);
    P.rect(x - 7, y - 14, 6, 4, W[1]); P.rect(x - 7, y - 14, 6, 1, W[0]); P.rect(x - 5, y - 14, 1, 4, G[2]); P.rect(x - 7, y - 12, 6, 1, G[2]);
  } },
  { id: 'i_bastu', namn: 'Bastun', x: 166, y: 36, skugga: [0, 1, 17, 2], rita(P, x, y) {
    skorsten(P, x + 5, y - 17, 7, 1); stock(P, x - 13, y - 13, 26, 13, T); tak(P, x - 17, x + 16, y - 14, 9, [W[0], W[0], 0xdcecf0, 0xa8c8d8], 1); P.rect(x - 17, y - 13, 34, 1, T[3]);
    dorr(P, x - 5, y - 10, 6, 10, [T[2], T[3], T[4], T[4]]); fonster(P, x + 5, y - 10, 6, 5, T[4]); P.rect(x - 12, y - 4, 5, 4, T[1]); P.rect(x - 12, y - 4, 5, 1, V[0]); P.rect(x - 12, y - 2, 5, 1, S[3]);
    for (const [dx, dy, r] of [[8, -28, 2], [11, -31, 2]]) boll(P, x + dx, y + dy, r, r - 1, [W[0], W[0], 0xe4ecec, 0xd0dce0]); boll(P, x + 12, y, 4, 2, IS4); P.rect(x - 11, y - 11, 1, 5, 0xd4ecf4); P.rect(x + 3, y - 12, 1, 2, 0xd4ecf4);
  } },
  { id: 'i_stuga', namn: 'Stugan', x: 176, y: 162, skugga: [0, 1, 20, 3], rita(P, x, y) {
    skorsten(P, x + 7, y - 19, 10, 1); stock(P, x - 16, y - 15, 32, 15, RODA); P.rect(x - 16, y - 15, 2, 15, W[0]); P.rect(x + 14, y - 15, 2, 15, W[1]); P.rect(x - 16, y - 2, 32, 2, S[2]); P.rect(x - 16, y - 2, 28, 1, S[0]);
    tak(P, x - 20, x + 19, y - 16, 12, [W[0], W[0], 0xdcecf0, 0xa8c8d8], 1); P.rect(x - 20, y - 15, 40, 1, T[3]); for (const i of [-17, -9, 3, 12]) P.rect(x + i, y - 14, 1, 2 + (i & 1), 0xd4ecf4);
    dorr(P, x - 3, y - 11, 6, 10, B); boll(P, x, y - 8, 1, 1, [G[1], G[2], G[3], G[3]]); P.px(x, y - 7, R[1]);
    for (const wx of [-13, 6]) { fonster(P, x + wx, y - 12, 7, 7); P.rect(x + wx, y - 5, 7, 1, W[0]); } P.rect(x - 4, y - 1, 8, 1, S[1]); boll(P, x - 16, y, 4, 2, IS4); boll(P, x + 14, y, 5, 3, IS4);
  } },
];

// ---------- Stenviken ----------
const STEN = [
  { id: 's_snacka', namn: 'Snäckorna', x: 48, y: 156, skugga: 0, rita(P, x, y) {
    const mussla = (cx, cy, c) => { for (let j = 0; j < 6; j++) { const w = [2, 4, 5, 5, 4, 1][j]; for (let i = -w; i <= w; i++) P.px(cx + i, cy - 5 + j, (i + 12) % 3 === 0 ? c[2] : i < 0 && j < 3 ? c[0] : c[1]); } P.rect(cx - 2, cy + 1, 5, 1, c[3]); };
    mussla(x - 10, y, RO); mussla(x + 11, y + 2, [W[0], W[1], W[2], SA[3]]);
    boll(P, x + 1, y - 4, 4, 3, [0xffe0b0, 0xf4b880, 0xd88c58, 0xa86038]); for (const [i, j] of [[0, -4], [1, -5], [2, -4], [1, -3], [-1, -3], [-1, -5]]) P.px(x + i, y + j, 0xa86038); P.rect(x + 4, y - 2, 3, 1, 0xf4b880);
    const sx = x + 1, sy = y + 5; for (let k = 0; k < 5; k++) { const a = -1.57 + k * 1.257; for (let q = 0; q < 5; q++) P.rect(Math.round(sx + Math.cos(a) * q), Math.round(sy + Math.sin(a) * q * 0.8), q < 3 ? 2 : 1, 1, q > 2 ? ORA[0] : ORA[1]); } P.px(sx, sy, ORA[2]);
  } },
  { id: 's_boj', namn: 'Bojen', x: 140, y: 108, skugga: 0, vatten: true, rita(P, x, y) {
    ring(P, x, y, 9, 3); boll(P, x, y - 3, 6, 4, RODA); P.rect(x - 6, y - 4, 13, 2, W[0]); P.rect(x + 3, y - 4, 4, 2, W[2]); P.rect(x - 5, y + 1, 11, 1, 0x245e9c);
    for (let j = 0; j < 9; j++) { const w = 3 - Math.floor(j / 4); P.rect(x - w, y - 8 - j, w * 2 + 1, 1, j < 5 ? RODA[1] : W[0]); P.px(x - w, y - 8 - j, j < 5 ? RODA[0] : W[0]); P.px(x + w, y - 8 - j, j < 5 ? RODA[2] : W[2]); }
    P.rect(x - 2, y - 21, 5, 4, GU[1]); P.rect(x - 2, y - 21, 2, 3, GU[0]); P.rect(x - 2, y - 22, 5, 1, S[3]); P.rect(x, y - 24, 1, 2, S[3]);
  } },
  { id: 's_ros', namn: 'Stenröset', x: 22, y: 34, skugga: [0, 1, 14, 2], rita(P, x, y) {
    sten(P, x - 8, y, 6, 4, 1); sten(P, x + 8, y, 6, 4); sten(P, x, y + 1, 5, 3); sten(P, x - 3, y - 7, 6, 4); sten(P, x + 5, y - 8, 5, 3, 1); sten(P, x, y - 14, 5, 3); sten(P, x + 1, y - 20, 4, 2); sten(P, x, y - 24, 3, 2); P.rect(x, y - 31, 1, 4, S[3]); P.rect(x + 1, y - 31, 4, 2, R[1]); P.px(x + 1, y - 31, R[0]);
  } },
  { id: 's_slott', namn: 'Sandslottet', x: 30, y: 134, skugga: [0, 1, 15, 2], rita(P, x, y) {
    const Q = [0xf8e8b4, SA[1], SA[2], SA[3]], torn = (tx, h, w) => { P.rect(x + tx, y - h, w, h, Q[1]); P.rect(x + tx, y - h, 2, h, Q[0]); P.rect(x + tx + w - 2, y - h, 2, h, Q[2]); for (let i = 0; i < w; i += 3) P.rect(x + tx + i, y - h - 2, 2, 2, i ? Q[1] : Q[0]); P.rect(x + tx, y - h, w, 1, Q[2]); for (let k = 0; k < 4; k++) P.px(x + tx + 2 + Math.floor(hash(tx, k, 41) * (w - 4)), y - 3 - Math.floor(hash(tx, k, 42) * (h - 5)), Q[2]); };
    P.ellips(x, y, 15, 2, Q[2]); torn(-5, 21, 11); torn(-13, 13, 8); torn(6, 13, 8); P.rect(x - 6, y - 8, 13, 8, Q[1]); P.rect(x - 6, y - 8, 13, 1, Q[0]); P.ellips(x, y - 4, 2, 2, Q[3]); P.rect(x - 2, y - 4, 5, 4, Q[3]); P.rect(x - 1, y - 16, 2, 3, Q[3]); P.rect(x - 10, y - 9, 2, 2, Q[3]); P.rect(x + 9, y - 9, 2, 2, Q[3]);
    P.rect(x, y - 30, 1, 7, T[3]); P.rect(x + 1, y - 30, 5, 3, R[1]); P.rect(x + 1, y - 30, 4, 1, R[0]); P.rect(x + 14, y - 4, 4, 4, B[1]); P.rect(x + 14, y - 4, 1, 4, B[0]); P.rect(x + 14, y - 5, 4, 1, B[2]); P.linje(x - 16, y, x - 14, y - 6, R[1]); P.rect(x - 17, y - 1, 3, 2, R[1]);
  } },
  { id: 's_ankare', namn: 'Ankaret', x: 180, y: 136, skugga: [0, 1, 10, 2], rita(P, x, y) {
    const F = [SK[0], SK[1], SK[2], SK[3]]; P.ellips(x, y, 10, 2, SA[2]); stolpe(P, x - 1, y - 22, 20, 3, F); for (let a = 0; a < 30; a++) { const v = Math.PI * a / 29; for (let k = 0; k < 2; k++) P.px(Math.round(x + Math.cos(v) * (9 - k)), Math.round(y - 9 + Math.sin(v) * (7 - k)), F[k ? 1 : v > 2 ? 0 : 2]); }
    for (const s of [-1, 1]) { P.rect(x + s * 9 - 1, y - 12, 3, 3, F[s < 0 ? 0 : 2]); P.px(x + s * 9, y - 13, F[1]); } P.rect(x - 7, y - 19, 15, 2, F[1]); P.rect(x - 7, y - 19, 15, 1, F[0]); P.px(x - 7, y - 18, F[2]);
    for (let a = 0; a < 20; a++) { const v = a / 20 * 6.283; P.px(Math.round(x + Math.cos(v) * 3), Math.round(y - 25 + Math.sin(v) * 3), F[v > 3 && v < 5.4 ? 0 : 2]); } for (let i = 0; i < 26; i++) { const k = i / 25; P.px(Math.round(x + 2 + Math.sin(k * 7) * 5), Math.round(y - 23 + k * 23), i % 3 ? PA[2] : PA[4]); P.px(Math.round(x + 3 + Math.sin(k * 7) * 5), Math.round(y - 23 + k * 23), PA[3]); }
  } },
  { id: 's_nat', namn: 'Fiskenätet', x: 76, y: 32, skugga: [0, 1, 15, 2], rita(P, x, y) {
    for (let yy = -17; yy < -2; yy++) for (let xx = -11; xx <= 11; xx++) { const h = Math.round(Math.sin((xx + 11) / 22 * Math.PI) * 3); if ((xx + yy + 40) % 4 === 0 || (xx - yy + 40) % 4 === 0) P.px(x + xx, y + yy + h, (xx + yy) & 1 ? KR[2] : KR[1]); }
    for (const dx of [-14, 12]) { stolpe(P, x + dx, y - 22, 23, 3); P.rect(x + dx, y - 23, 3, 1, T[0]); } for (let i = -11; i <= 11; i++) P.px(x + i, y - 18 + Math.round(Math.sin((i + 11) / 22 * Math.PI) * 3), PA[2]);
    for (const [fx, c] of [[-8, R], [-2, W], [4, R], [9, W]]) { const h = Math.round(Math.sin((fx + 11) / 22 * Math.PI) * 3); boll(P, x + fx, y - 17 + h, 1, 1, c === R ? RODA : [W[0], W[1], W[2], W[2]]); } P.rect(x - 4, y - 9, 6, 2, SK[0]); P.px(x + 2, y - 10, SK[1]); P.px(x + 2, y - 7, SK[1]); P.px(x - 3, y - 9, SK[3]); P.px(x + 6, y - 6, ORA[1]); P.px(x + 7, y - 5, ORA[1]);
  } },
  { id: 's_tinor', namn: 'Hummertinorna', x: 150, y: 160, skugga: [0, 1, 16, 2], rita(P, x, y) {
    const tina = (cx, cy) => { for (let j = 0; j < 9; j++) { const w = j > 6 ? 8 - (j - 6) * 2 : 8; P.rect(cx - w, cy - j, w * 2, 1, j === 0 ? T[3] : 0x4c3020); } for (let i = -8; i < 8; i += 3) { P.rect(cx + i, cy - 7, 1, 8, i < 0 ? T[0] : T[1]); } for (const j of [0, 4, 7]) { P.rect(cx - 8 + (j === 7 ? 2 : 0), cy - j, 16 - (j === 7 ? 4 : 0), 1, T[1]); } P.rect(cx - 6, cy - 8, 11, 1, T[0]); };
    tina(x - 8, y); tina(x + 9, y); tina(x, y - 9); P.rect(x + 5, y - 3, 5, 2, R[1]); P.px(x + 4, y - 4, R[1]); P.px(x + 11, y - 4, R[1]); P.px(x + 6, y - 3, R[0]);
    rep(P, x + 6, y - 16, x + 18, y - 3, 3, PA[2]); boll(P, x + 18, y - 1, 2, 2, ORA); P.rect(x + 16, y - 1, 5, 1, W[0]);
  } },
  { id: 's_flagga', namn: 'Vimpeln', x: 186, y: 60, skugga: [0, 1, 5, 2], rita(P, x, y) {
    sten(P, x - 3, y + 1, 4, 2); sten(P, x + 4, y + 1, 3, 2); stolpe(P, x - 1, y - 36, 36, 3, [W[0], W[0], W[2], W[2]]); boll(P, x, y - 38, 2, 2, GU);
    for (let i = 0; i < 12; i++) { const v = Math.round(Math.sin(i * 0.55) * 1.2), h = 8 - Math.floor(i / 6); for (let j = 0; j < h; j++) P.px(x - 2 - i, y - 35 + v + j, i >= 4 && i <= 5 || j >= 3 && j <= 4 ? GU[1] : B[i % 6 > 3 ? 2 : j === 0 ? 0 : 1]); }
  } },
  { id: 's_segel', namn: 'Segelbåten', x: 82, y: 86, skugga: 0, vatten: true, rita(P, x, y) {
    P.rect(x - 13, y + 2, 27, 1, 0x245e9c); ring(P, x, y + 1, 15, 3);
    for (let j = 0; j < 7; j++) { const a = x - 13 + Math.round(j * 1.2), b = x + 14 - j; P.rect(a, y - 5 + j, b - a, 1, j === 0 ? T[0] : j === 1 ? W[0] : j < 4 ? RODA[1] : RODA[2]); P.px(a, y - 5 + j, j > 1 ? RODA[0] : W[0]); } P.rect(x - 9, y - 6, 18, 1, T[1]);
    P.rect(x - 1, y - 33, 2, 28, T[1]); P.rect(x, y - 33, 1, 28, T[3]);
    for (let j = 0; j < 23; j++) { const w = Math.round(j * 0.56) + 1; for (let i = 0; i < w; i++) P.px(x + 2 + i, y - 31 + j, j % 7 === 6 ? W[2] : i > w - 3 ? W[1] : W[0]); } for (let j = 0; j < 19; j++) { const w = Math.round(j * 0.48); for (let i = 0; i < w; i++) P.px(x - 2 - i, y - 27 + j, (j >> 2) & 1 ? W[0] : i > w - 2 ? RO[2] : RO[1]); }
    P.rect(x + 1, y - 7, 14, 1, T[2]); P.rect(x - 1, y - 36, 5, 3, GU[1]); P.rect(x - 1, y - 36, 4, 1, GU[0]); P.rect(x + 7, y - 27 + 8, 3, 3, B[1]);
  } },
  { id: 's_stenbro', namn: 'Stenbron', x: 124, y: 34, skugga: 0, rita(P, x, y) {
    P.ellips(x, y + 1, 20, 3, 0x2a84ac); P.ellips(x, y, 19, 2, 0x40aec4); P.rect(x - 9, y + 2, 6, 1, 0x7ed4dc); P.rect(x + 3, y + 1, 5, 1, 0x7ed4dc);
    for (let i = -20; i <= 20; i++) {
      const top = y - 15 + Math.round((i * i) / 62), inne = Math.abs(i) < 9, under = inne ? y - 1 - Math.round(Math.sqrt(81 - i * i) * 0.82) : y + 1;
      for (let yy = top; yy < under; yy++) { const j = yy - top, rad = Math.floor(j / 3), u = (i + 60 + (rad & 1) * 3) % 6; P.px(x + i, yy, j % 3 === 2 || u === 5 ? S[3] : j % 3 === 0 ? S[0] : hash(Math.floor((i + 60 + (rad & 1) * 3) / 6), rad, 43) < 0.35 ? S[2] : S[1]); }
      if (inne) { P.px(x + i, under - 1, S[i < 0 ? 0 : 2]); for (let yy = under; yy < y; yy++) if (yy < under + 2) P.px(x + i, yy, S[4]); }
      P.rect(x + i, top - 2, 1, 2, i % 5 ? S[1] : S[3]); P.px(x + i, top - 2, S[0]);
    }
    for (const dx of [-19, 17]) { P.rect(x + dx, y - 14, 4, 5, S[1]); P.rect(x + dx, y - 14, 3, 1, 0xece4d4); P.rect(x + dx + 3, y - 14, 1, 5, S[3]); } for (const [dx, dy] of [[-14, -3], [13, -5], [-6, -12], [-15, -4]]) { P.rect(x + dx, y + dy, 2, 1, G[1]); P.px(x + dx, y + dy + 1, G[2]); }
  } },
  { id: 's_bod', namn: 'Fiskeboden', x: 30, y: 72, skugga: 0, vatten: true, rita(P, x, y) {
    for (const sx of [-11, -2, 9]) stolpe(P, x + sx, y - 7, 9, 2, T.slice(2)); P.rect(x - 14, y - 9, 28, 3, T[1]); P.rect(x - 14, y - 9, 28, 1, T[0]); P.rect(x - 14, y - 7, 28, 1, T[3]);
    vagg(P, x - 11, y - 22, 22, 13, RODA); P.rect(x - 11, y - 22, 1, 13, W[0]); P.rect(x + 10, y - 22, 1, 13, W[1]); tak(P, x - 15, x + 14, y - 23, 9, SK, 1); P.rect(x - 15, y - 22, 30, 1, W[0]);
    dorr(P, x - 8, y - 18, 5, 9, [W[0], W[1], W[2], W[2]]); fonster(P, x + 1, y - 19, 7, 6, W[0], 1); boll(P, x + 5, y - 11, 2, 2, RODA); P.px(x + 5, y - 11, W[0]); P.px(x + 3, y - 11, W[0]); P.px(x + 7, y - 11, W[0]);
    P.rect(x + 11, y - 12, 3, 3, GU[1]); P.rect(x + 11, y - 12, 3, 1, GU[0]);
  } },
  { id: 's_fyr', namn: 'Fyren', x: 164, y: 48, skugga: [0, 1, 15, 2], rita(P, x, y) {
    sten(P, x - 8, y + 1, 7, 4, 1); sten(P, x + 8, y + 1, 7, 4); sten(P, x, y + 1, 6, 3);
    for (let j = 0; j < 30; j++) { const w = 7 - Math.floor(j / 9), yy = y - 5 - j, C = Math.floor(j / 6) % 2 ? RODA : [W[0], W[0], W[1], W[2]]; for (let i = -w; i <= w; i++) { const s = i / w; P.px(x + i, yy, C[s < -0.5 ? 0 : s < 0.3 ? 1 : s < 0.75 ? 2 : 3]); } }
    dorr(P, x - 2, y - 11, 4, 7, B); P.rect(x - 1, y - 22, 3, 4, SK[3]); P.px(x - 1, y - 22, V[0]); P.rect(x - 7, y - 36, 15, 2, S[3]); P.rect(x - 7, y - 36, 12, 1, S[1]); for (let i = -7; i < 8; i += 2) P.px(x + i, y - 37, S[3]);
    P.rect(x - 4, y - 42, 9, 6, GU[1]); P.rect(x - 4, y - 42, 4, 6, GU[0]); P.rect(x - 2, y - 41, 2, 4, 0xfff8ec); P.rect(x, y - 42, 1, 6, S[3]); P.rect(x + 4, y - 42, 1, 6, S[3]); for (let j = 0; j < 4; j++) { P.rect(x - 5 + j, y - 43 - j, 11 - j * 2, 1, RODA[1]); P.rect(x - 5 + j, y - 43 - j, 3, 1, RODA[0]); } P.px(x, y - 47, S[2]);
  } },
];

// ---------- Maskrosviken ----------
const MASK = [
  { id: 'm_maskros', namn: 'Maskrosorna', x: 52, y: 158, skugga: 0, rita(P, x, y) {
    for (const [dx, s] of [[-9, -1], [-4, 1], [1, -1], [5, 1], [9, 1], [-1, 1]]) for (let k = 0; k < 6; k++) { P.px(x + dx + s * k, y - Math.round(Math.sin(k / 5 * 2.4) * 3), G[k % 2 ? 1 : 2]); P.px(x + dx + s * k, y - Math.round(Math.sin(k / 5 * 2.4) * 3) + 1, G[3]); }
    for (const [dx, h] of [[-8, 9], [-2, 14], [4, 8]]) { P.linje(x + dx, y, x + dx, y - h, G[2]); P.px(x + dx, y - h + 2, G[3]); boll(P, x + dx, y - h - 2, 3, 2, GU); P.px(x + dx - 1, y - h - 4, GU[0]); P.px(x + dx + 1, y - h - 2, ORA[1]); P.px(x + dx - 1, y - h - 1, ORA[1]); }
    P.linje(x + 10, y, x + 11, y - 14, G[2]); boll(P, x + 11, y - 18, 4, 4, [W[0], W[0], W[1], W[2]]); P.px(x + 11, y - 18, J[1]); for (const [i, j] of [[-2, -1], [1, -3], [2, 1], [-1, 2]]) P.px(x + 11 + i, y - 18 + j, W[2]); P.px(x + 18, y - 23, W[0]); P.px(x + 17, y - 26, W[0]);
  } },
  { id: 'm_svamp', namn: 'Svamparna', x: 16, y: 128, skugga: [0, 1, 11, 2], rita(P, x, y) {
    for (const [dx, dy, s] of [[4, -3, 5], [-6, 0, 6], [10, 1, 3]]) {
      const h = s + 1; P.rect(x + dx - 1, y + dy - h, s > 3 ? 4 : 2, h, W[0]); P.rect(x + dx + (s > 3 ? 2 : 0), y + dy - h, 1, h, W[2]); for (let j = 0; j < s; j++) { const w = Math.round(Math.sqrt(1 - ((s - 1 - j) / s) ** 2) * (s + 1)); for (let i = -w; i <= w; i++) { const q = i / (w + 1) + j / s * 0.7; P.px(x + dx + i, y + dy - h - s + j, R[q < -0.1 ? 0 : q < 0.75 ? 1 : 2]); } }
      P.rect(x + dx - s, y + dy - h, s * 2 + 1, 1, W[2]); for (const [i, j] of [[-3, -2], [1, -3], [3, -1], [-1, -1]]) if (Math.abs(i) < s) { P.px(x + dx + i, y + dy - h + j, W[0]); if (s > 4) P.px(x + dx + i + 1, y + dy - h + j, W[0]); }
    } P.px(x - 1, y, G[2]); P.px(x, y - 1, G[1]); P.px(x + 6, y + 1, G[1]);
  } },
  { id: 'm_holk', namn: 'Fågelholken', x: 12, y: 66, skugga: [0, 1, 5, 1], rita(P, x, y) {
    stolpe(P, x - 1, y - 17, 18, 3); vagg(P, x - 6, y - 29, 12, 12, [B[0], B[1], B[2], B[3]]); P.ellips(x, y - 24, 2, 2, W[0]); P.ellips(x, y - 24, 1, 1, J[4]); P.rect(x - 1, y - 20, 3, 1, T[0]); P.rect(x - 6, y - 18, 12, 1, W[0]); tak(P, x - 9, x + 8, y - 30, 7, TK, 1.1);
    P.rect(x + 4, y - 20, 4, 3, ORA[1]); P.px(x + 4, y - 20, ORA[0]); P.rect(x + 6, y - 22, 3, 2, B[1]); P.px(x + 9, y - 21, GU[1]); P.px(x + 7, y - 22, PAL.kontur);   // fågeln
  } },
  { id: 'm_ang', namn: 'Ängen', x: 180, y: 128, skugga: 0, rita(P, x, y) {
    for (let i = 0; i < 20; i++) { const fx = x - 14 + Math.round(i * 1.45), h = 6 + Math.floor(hash(i, 1, 44) * 9); P.linje(fx, y + (i % 3), fx + (i % 3) - 1, y - h, G[[2, 1, 3, 0][i % 4]]); }
    const C = [LI, B, R, [W[0], W[0], W[2], W[2]], GU, RO]; for (let i = 0; i < 11; i++) { const fx = x - 14 + i * 3, h = 8 + (i * 5) % 9, c = C[i % 6]; P.rect(fx - 1, y - h - 1, 3, 3, c[1]); P.rect(fx - 1, y - h - 1, 2, 1, c[0]); P.px(fx + 1, y - h + 1, c[2]); P.px(fx, y - h, c === GU ? ORA[1] : GU[0]); }
    P.rect(x + 2, y - 21, 2, 2, ORA[1]); P.rect(x + 5, y - 21, 2, 2, ORA[1]); P.px(x + 4, y - 20, PAL.kontur); P.px(x + 2, y - 21, ORA[0]);
  } },
  { id: 'm_picknick', namn: 'Picknicken', x: 76, y: 32, skugga: 0, rita(P, x, y) {
    for (let j = 0; j < 14; j++) for (let i = 0; i < 26; i++) { const ck = ((i >> 2) & 1) + ((j >> 1) & 1); P.px(x - 16 + i + (j >> 1), y - 12 + j, ck === 0 ? W[0] : ck === 1 ? RO[1] : R[1]); } P.rect(x - 9, y + 2, 26, 1, R[3]);
    P.rect(x - 2, y - 11, 11, 7, T[1]); for (let j = 0; j < 7; j++) for (let i = 0; i < 11; i++) if ((i + (j >> 1) * 2) % 4 === 0) P.px(x - 2 + i, y - 11 + j, T[3]); P.rect(x - 3, y - 12, 13, 2, T[0]); P.rect(x - 3, y - 11, 13, 1, T[2]); P.rect(x - 2, y - 5, 11, 1, T[3]); for (let a = 0; a < 16; a++) { const v = Math.PI * a / 15; P.px(Math.round(x + 3 + Math.cos(v) * 5), Math.round(y - 12 - Math.sin(v) * 5), T[a < 8 ? 2 : 0]); } P.rect(x + 6, y - 12, 4, 3, W[0]); P.rect(x + 6, y - 11, 4, 1, R[1]);
    boll(P, x - 7, y - 5, 2, 2, R); P.px(x - 7, y - 8, G[2]); boll(P, x - 9, y - 1, 3, 1, [W[0], W[0], W[2], W[2]]); P.rect(x - 10, y - 3, 4, 2, GU[1]); P.rect(x - 10, y - 3, 3, 1, GU[0]); P.rect(x + 11, y - 6, 3, 5, W[0]); P.rect(x + 11, y - 5, 3, 3, B[0]); P.rect(x + 4, y - 1, 4, 2, ORA[0]); P.rect(x + 4, y - 1, 4, 1, G[1]);
  } },
  { id: 'm_bikupa', namn: 'Bikupan', x: 184, y: 62, skugga: [0, 1, 9, 2], rita(P, x, y) {
    P.rect(x - 9, y - 5, 18, 2, T[1]); P.rect(x - 9, y - 5, 18, 1, T[0]); for (const i of [-8, 6]) stolpe(P, x + i, y - 3, 4, 2, T.slice(1));
    for (let j = 0; j < 17; j++) { const w = Math.round(Math.sqrt(1 - Math.max(0, (j - 4) / 13.4) ** 2) * 8), yy = y - 6 - j; for (let i = -w; i <= w; i++) { const s = i / (w + 1); P.px(x + i, yy, j % 4 === 3 ? GU[3] : s < -0.4 ? GU[0] : s < 0.3 ? GU[1] : GU[2]); } }
    P.ellips(x, y - 8, 2, 2, J[4]); P.rect(x - 3, y - 6, 7, 1, T[1]); for (const [bx, by] of [[-11, -18], [9, -24], [11, -12], [-7, -4]]) { P.rect(x + bx, y + by, 3, 2, GU[1]); P.px(x + bx + 1, y + by, PAL.kontur); P.px(x + bx + 1, y + by + 1, PAL.kontur); P.rect(x + bx, y + by - 1, 2, 1, W[0]); }
  } },
  { id: 'm_land', namn: 'Grönsakslandet', x: 150, y: 162, skugga: 0, rita(P, x, y) {
    P.rect(x - 17, y - 14, 34, 14, J[2]); for (let j = -14; j < 0; j += 5) { P.rect(x - 17, y + j, 34, 1, J[1]); P.rect(x - 17, y + j + 3, 34, 2, J[3]); } for (let i = 0; i < 14; i++) P.px(x - 16 + Math.floor(hash(i, 1, 45) * 32), y - 13 + Math.floor(hash(i, 2, 45) * 12), J[i & 1 ? 1 : 4]);
    for (let i = 0; i < 6; i++) { const bx = x - 14 + i * 6; P.rect(bx - 1, y - 12, 2, 2, ORA[1]); P.px(bx - 1, y - 12, ORA[0]); P.linje(bx - 1, y - 13, bx - 3, y - 16, G[1]); P.linje(bx, y - 13, bx, y - 17, G[2]); P.linje(bx + 1, y - 13, bx + 2, y - 16, G[0]); }
    for (let i = 0; i < 5; i++) { const bx = x - 13 + i * 7; boll(P, bx, y - 7, 2, 2, [G[0], G[0], G[1], G[2]]); P.px(bx - 1, y - 7, G[2]); P.px(bx + 2, y - 6, G[3]); } for (const bx of [-11, 1, 12]) { boll(P, x + bx, y - 2, 3, 2, ORA); P.rect(x + bx, y - 4, 1, 3, ORA[2]); P.px(x + bx, y - 5, G[3]); }
    P.rect(x + 7, y - 22, 1, 8, T[2]); P.rect(x + 4, y - 23, 8, 5, T[1]); P.rect(x + 4, y - 23, 8, 1, T[0]); P.rect(x + 6, y - 21, 3, 2, ORA[1]); P.px(x + 9, y - 22, G[1]);
  } },
  { id: 'm_skramma', namn: 'Fågelskrämman', x: 110, y: 36, skugga: [0, 1, 6, 2], rita(P, x, y) {
    stolpe(P, x - 1, y - 12, 13, 2); P.rect(x - 12, y - 21, 24, 2, T[1]); P.rect(x - 12, y - 20, 24, 1, T[3]); for (let j = 0; j < 11; j++) { const w = 5 + (j > 7 ? 1 : 0); for (let i = -w; i <= w; i++) P.px(x + i, y - 21 + j, (i + 12) % 4 === 0 || j % 4 === 2 ? R[2] : i < -2 ? R[0] : R[1]); }
    for (const s of [-1, 1]) { P.rect(s < 0 ? x - 10 : x + 5, y - 22, 6, 4, R[1]); P.rect(s < 0 ? x - 10 : x + 5, y - 22, 6, 1, R[0]); P.rect(x + s * 11 - (s < 0 ? 1 : 0), y - 21, 2, 3, GU[1]); P.px(x + s * 12, y - 18, GU[2]); } P.rect(x - 2, y - 14, 4, 3, B[1]); P.rect(x - 2, y - 14, 4, 1, B[0]); for (let i = -5; i < 6; i += 2) P.px(x + i, y - 9, GU[1]);
    boll(P, x, y - 26, 4, 4, [PA[0], PA[1], PA[2], PA[3]]); P.px(x - 2, y - 27, PAL.kontur); P.px(x + 1, y - 27, PAL.kontur); P.px(x, y - 25, ORA[1]); P.linje(x - 2, y - 24, x + 1, y - 24, T[3]); P.rect(x - 8, y - 30, 17, 2, GU[2]); P.rect(x - 8, y - 30, 13, 1, GU[1]); P.rect(x - 4, y - 34, 9, 4, GU[1]); P.rect(x - 4, y - 34, 4, 2, GU[0]); P.rect(x + 3, y - 34, 2, 4, GU[2]); P.rect(x - 4, y - 31, 9, 1, G[3]); P.rect(x + 7, y - 27, 3, 3, SK[3]); P.px(x + 10, y - 26, GU[1]);
  } },
  { id: 'm_vagn', namn: 'Blomvagnen', x: 30, y: 152, skugga: [0, 1, 13, 2], rita(P, x, y) {
    const F = [R, GU, LI, RO, [W[0], W[0], W[2], W[2]], ORA, B]; lov(P, x - 1, y - 14, 10, 3, G, 3); for (let i = 0; i < 9; i++) { const fx = x - 10 + Math.round(i * 2.3), fy = y - 15 - (i * 3) % 4, c = F[i % 7]; P.rect(fx - 1, fy - 1, 3, 3, c[1]); P.rect(fx - 1, fy - 1, 2, 1, c[0]); P.px(fx, fy, c === GU ? ORA[1] : GU[0]); }
    P.rect(x - 11, y - 11, 20, 7, KR[1]); P.rect(x - 11, y - 11, 20, 1, KR[0]); P.rect(x - 11, y - 5, 20, 1, KR[3]); for (let i = -7; i < 9; i += 4) P.rect(x + i, y - 10, 1, 5, KR[2]); P.linje(x + 9, y - 9, x + 16, y - 13, T[2]); P.rect(x + 15, y - 14, 3, 2, T[1]);
    for (const dx of [-6, 5]) { P.ellips(x + dx, y - 2, 4, 4, T[2]); P.ellips(x + dx, y - 2, 3, 3, 0x4c3020); P.rect(x + dx - 3, y - 2, 7, 1, T[1]); P.rect(x + dx, y - 5, 1, 7, T[1]); P.px(x + dx, y - 2, GU[1]); P.px(x + dx - 3, y - 4, T[0]); }
  } },
  { id: 'm_gunga', namn: 'Gungan', x: 172, y: 44, skugga: [-2, 1, 15, 3], rita(P, x, y) {
    trad(P, x + 3, y, 15, 12, [0xb4d85c, 0x8cbc48, 0x689c3c, 0x4a7c34, 0x34602c], 9, 15); P.rect(x - 12, y - 19, 14, 2, T[2]); P.rect(x - 12, y - 19, 14, 1, T[1]);
    for (const dx of [-11, -4]) for (let j = 0; j < 13; j++) P.px(x + dx, y - 18 + j, j % 3 ? PA[1] : PA[3]); P.rect(x - 13, y - 6, 12, 2, T[1]); P.rect(x - 13, y - 6, 12, 1, T[0]); P.rect(x - 13, y - 4, 12, 1, T[3]);
    for (const [dx, dy] of [[-4, -34], [10, -30], [2, -26], [12, -22], [-6, -26]]) { boll(P, x + dx, y + dy, 1, 1, R); P.px(x + dx, y + dy - 2, G[4]); }
  } },
  { id: 'm_lusthus', namn: 'Lusthuset', x: 32, y: 44, skugga: [0, 1, 18, 3], rita(P, x, y) {
    P.rect(x - 16, y - 3, 32, 3, S[1]); P.rect(x - 16, y - 3, 32, 1, S[0]); P.rect(x - 16, y - 1, 32, 1, S[3]); P.rect(x - 14, y - 19, 28, 16, 0x5c7c58); P.rect(x - 14, y - 19, 28, 5, 0x486848); P.rect(x - 5, y - 8, 10, 2, T[1]); P.rect(x - 1, y - 6, 2, 3, T[3]); P.rect(x - 2, y - 11, 3, 3, W[0]); P.px(x + 1, y - 10, W[1]);
    for (const px of [-15, -6, 4, 13]) stolpe(P, x + px, y - 19, 16, 2, [W[0], W[0], W[2], W[2]]); for (const [a, b] of [[-13, -6], [6, 13]]) { P.rect(x + a, y - 9, b - a, 1, W[0]); for (let i = a; i < b; i += 2) P.rect(x + i, y - 8, 1, 5, W[1]); } P.rect(x - 15, y - 18, 30, 1, W[0]); for (let i = -13; i < 14; i += 3) P.px(x + i, y - 17, W[0]);
    tak(P, x - 19, x + 18, y - 20, 11, RO, 1.4); P.rect(x - 19, y - 19, 38, 1, W[0]); P.rect(x - 2, y - 33, 4, 2, W[0]); P.rect(x, y - 37, 1, 4, GU[2]); P.px(x, y - 38, GU[0]); for (const [dx, dy, c] of [[-14, -15, LI], [-13, -11, RO], [-15, -7, LI], [13, -14, RO], [14, -10, LI]]) { P.rect(x + dx, y + dy + 1, 2, 2, G[2]); P.px(x + dx, y + dy, c[1]); P.px(x + dx + 1, y + dy, c[0]); }
  } },
  { id: 'm_ko', namn: 'Fjärilsbusken', x: 138, y: 38, skugga: [0, 1, 12, 2], rita(P, x, y) {
    buske(P, x, y, 12, 8, G, 6); for (const [dx, dy, c] of [[-8, -9, LI], [-3, -13, LI], [4, -14, RO], [9, -8, LI], [1, -7, LI], [-5, -4, RO], [6, -3, LI]]) for (let k = 0; k < 4; k++) { P.rect(x + dx + (k >> 1), y + dy - k, 2, 1, c[k > 2 ? 0 : 1]); P.px(x + dx + 1 + (k >> 1), y + dy - k, c[2]); }
    for (const [dx, dy, c] of [[-14, -20, B], [8, -23, GU], [14, -13, ORA]]) { P.rect(x + dx - 1, y + dy - 1, 2, 3, c[1]); P.rect(x + dx + 2, y + dy - 1, 2, 3, c[1]); P.px(x + dx - 1, y + dy - 1, c[0]); P.px(x + dx + 2, y + dy - 1, c[0]); P.px(x + dx - 1, y + dy + 1, c[2]); P.rect(x + dx + 1, y + dy - 1, 1, 3, PAL.kontur); }
  } },
];

// ---------- Åskviken ----------
const ASKA = [
  { id: 'a_stovlar', namn: 'Stövlarna', x: 50, y: 158, skugga: [0, 1, 10, 2], rita(P, x, y) {
    P.ellips(x + 7, y + 1, 7, 2, SK[1]); P.rect(x + 5, y, 6, 1, SK[0]);
    for (const [dx, dy] of [[4, -1], [-6, 0]]) { const bx = x + dx, by = y + dy; P.rect(bx - 3, by - 14, 6, 12, GU[1]); P.rect(bx - 3, by - 14, 2, 12, GU[0]); P.rect(bx + 2, by - 14, 1, 12, GU[2]); P.rect(bx - 3, by - 4, 10, 3, GU[1]); P.rect(bx + 3, by - 5, 3, 1, GU[1]); P.rect(bx - 3, by - 4, 2, 3, GU[0]); P.rect(bx + 5, by - 4, 2, 3, GU[2]); P.rect(bx - 3, by - 1, 10, 1, J[3]); P.rect(bx - 3, by - 14, 6, 2, W[0]); P.rect(bx - 3, by - 15, 6, 1, J[4]); P.rect(bx - 1, by - 9, 2, 1, ORA[1]); }
  } },
  { id: 'a_tunna', namn: 'Regntunnan', x: 22, y: 136, skugga: [0, 1, 9, 2], rita(P, x, y) {
    for (let j = 0; j < 17; j++) { const w = 7 + (j > 3 && j < 13 ? 1 : 0), yy = y - 1 - j; for (let i = -w; i < w; i++) { const s = i / w; P.px(x + i, yy, (i + 16) % 4 === 0 ? T[3] : T[s < -0.5 ? 0 : s < 0.4 ? 1 : 2]); } } for (const j of [3, 13]) { P.rect(x - 8, y - 1 - j, 16, 2, S[3]); P.rect(x - 7, y - 1 - j, 6, 1, S[1]); }
    P.ellips(x, y - 18, 7, 2, T[3]); P.ellips(x, y - 18, 6, 1, V[2]); P.rect(x - 4, y - 18, 4, 1, V[0]); stolpe(P, x + 9, y - 34, 34, 2, T.slice(1)); P.rect(x + 3, y - 28, 6, 2, S[2]); P.rect(x + 3, y - 28, 6, 1, S[0]); P.rect(x + 3, y - 28, 2, 5, S[1]); P.rect(x + 3, y - 22, 1, 3, V[1]); P.px(x + 1, y - 20, V[0]);
  } },
  { id: 'a_paraply', namn: 'Paraplyet', x: 72, y: 34, skugga: [0, 1, 12, 2], rita(P, x, y) {
    stolpe(P, x, y - 24, 24, 2, T); for (let j = 0; j < 12; j++) { const w = Math.round(Math.sqrt(1 - ((11 - j) / 12) ** 2) * 16); for (let i = -w; i <= w; i++) { const seg = Math.floor((i / (w + 0.01) + 1) * 3.5), rd = seg % 2 === 0, s = i / (w + 1) + j / 22; P.px(x + i, y - 34 + j, rd ? R[s < -0.3 ? 0 : s < 0.5 ? 1 : 2] : s < 0.4 ? W[0] : W[1]); } }
    for (let i = -16; i <= 16; i++) if ((i + 16) % 5 < 4) P.px(x + i, y - 22, (Math.floor((i / 16.01 + 1) * 3.5)) % 2 ? W[2] : R[2]); P.rect(x, y - 37, 2, 3, GU[1]);
    P.rect(x - 11, y - 5, 9, 2, T[1]); P.rect(x - 11, y - 5, 9, 1, T[0]); P.linje(x - 10, y - 3, x - 11, y, T[3]); P.linje(x - 4, y - 3, x - 3, y, T[3]); P.linje(x - 11, y - 5, x - 13, y - 11, T[1]); P.rect(x + 5, y - 6, 8, 2, T[1]); P.rect(x + 5, y - 6, 8, 1, T[0]); P.rect(x + 8, y - 4, 2, 4, T[3]); P.rect(x + 7, y - 9, 3, 3, W[0]); P.px(x + 10, y - 8, W[1]);
  } },
  { id: 'a_flojel', namn: 'Vindflöjeln', x: 10, y: 66, skugga: [0, 1, 5, 2], rita(P, x, y) {
    sten(P, x, y + 1, 4, 2); stolpe(P, x - 1, y - 27, 26, 3, [S[1], S[2], S[3], S[4]]); P.rect(x - 8, y - 20, 17, 1, S[3]); P.rect(x - 8, y - 21, 17, 1, S[1]); boll(P, x - 8, y - 20, 1, 1, R); boll(P, x + 8, y - 20, 1, 1, B);
    P.rect(x - 5, y - 34, 9, 5, GU[1]); P.rect(x - 5, y - 34, 6, 1, GU[0]); P.rect(x - 4, y - 30, 8, 1, GU[2]); P.rect(x + 2, y - 38, 4, 5, GU[1]); P.rect(x + 2, y - 38, 2, 2, GU[0]); P.rect(x + 6, y - 36, 2, 1, ORA[1]); P.px(x + 4, y - 37, PAL.kontur); P.rect(x + 2, y - 40, 3, 2, R[1]); P.px(x + 6, y - 34, R[1]);
    P.linje(x - 5, y - 32, x - 8, y - 38, GU[2]); P.linje(x - 6, y - 32, x - 9, y - 36, GU[1]); P.linje(x - 4, y - 34, x - 6, y - 39, GU[3]); P.rect(x - 2, y - 32, 4, 1, GU[3]);
  } },
  { id: 'a_brasa', namn: 'Lägerelden', x: 150, y: 158, skugga: 0, rita(P, x, y) {
    P.ellips(x, y, 9, 3, J[4]); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; if (Math.sin(a) < 0.2) boll(P, Math.round(x + Math.cos(a) * 10), Math.round(y + Math.sin(a) * 4), 2, 1, S); }
    P.linje(x - 7, y + 1, x + 5, y - 4, T[1]); P.linje(x - 7, y + 2, x + 5, y - 3, T[3]); P.linje(x + 7, y + 1, x - 5, y - 4, T[1]); P.linje(x + 7, y + 2, x - 5, y - 3, T[3]);
    const flamma = (fx, fy, w, h, c) => { for (let j = 0; j < h; j++) { const k = j / h, b = Math.round(w * Math.sin(Math.min(1, (1 - k) * 1.5) * 1.57) * (1 - k * 0.35)); P.rect(fx - b + Math.round(Math.sin(j * 0.7) * 1), fy - j, b * 2 + 1, 1, c); } }; flamma(x, y - 1, 5, 17, R[1]); flamma(x - 4, y - 2, 2, 9, R[1]); flamma(x + 4, y - 2, 2, 11, ORA[1]); flamma(x, y - 1, 4, 12, ORA[1]); flamma(x, y - 1, 3, 8, GU[1]); flamma(x, y - 1, 1, 5, 0xfff8ec);
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; if (Math.sin(a) >= 0.2) boll(P, Math.round(x + Math.cos(a) * 10), Math.round(y + Math.sin(a) * 4), 2, 1, S); } P.px(x + 5, y - 17, GU[1]); P.px(x - 5, y - 15, ORA[1]); P.px(x + 2, y - 21, ORA[1]);
  } },
  { id: 'a_talt', namn: 'Tältet', x: 180, y: 136, skugga: [0, 1, 16, 2], rita(P, x, y) {
    P.linje(x - 14, y - 1, x - 18, y + 1, PA[2]); P.linje(x + 14, y - 1, x + 18, y + 1, PA[2]); for (let j = 0; j < 21; j++) { const w = Math.round(j * 0.7) + 1, yy = y - 21 + j; for (let i = -w; i <= w; i++) { const s = i / (w + 1); let c = KR[s < -0.55 ? 0 : s < 0.12 ? 1 : s < 0.7 ? 2 : 3]; if (Math.abs(Math.abs(i) - Math.round(w * 0.62)) < 1) c = i < 0 ? W[0] : W[2]; P.px(x + i, yy, c); } }
    for (let j = 7; j < 21; j++) { const w = Math.round((j - 7) * 0.4); P.rect(x - w, y - 21 + j, w * 2 + 1, 1, 0x2c4640); if (w > 2) { P.px(x - w, y - 21 + j, W[0]); P.px(x + w, y - 21 + j, KR[0]); } } P.rect(x - 3, y - 3, 7, 2, ORA[1]); P.rect(x - 3, y - 3, 7, 1, ORA[0]); P.rect(x - 3, y - 4, 2, 1, W[0]); P.rect(x, y - 25, 1, 5, T[3]); P.rect(x + 1, y - 25, 4, 2, R[1]); P.rect(x - 14, y, 29, 1, KR[3]);
  } },
  { id: 'a_snurror', namn: 'Vindsnurrorna', x: 124, y: 36, skugga: 0, rita(P, x, y) {
    for (const [dx, h, c1, c2] of [[0, 24, B, RO], [-10, 16, R, GU], [10, 15, LI, GU]]) {
      const bx = x + dx, by = y - h; stolpe(P, bx, by, h + 1, 1, [T[1], T[1], T[1]]); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.35, c = i & 1 ? c1 : c2; for (let k = 1; k <= 6; k++) for (let m = 0; m <= (k < 5 ? Math.min(k, 3) : 6 - k); m++) P.px(Math.round(bx + Math.cos(a) * k - Math.sin(a) * m), Math.round(by + Math.sin(a) * k + Math.cos(a) * m), c[m === 0 ? 2 : m > 1 ? 0 : 1]); }
      P.rect(bx, by, 2, 2, W[0]); P.px(bx + 1, by + 1, GU[2]); P.px(bx - 1, y, G[2]); P.px(bx + 1, y - 1, G[1]);
    }
  } },
  { id: 'a_lykta', namn: 'Stormlyktan', x: 100, y: 30, skugga: [0, 1, 6, 1], rita(P, x, y) {
    sten(P, x - 2, y + 1, 4, 2); stolpe(P, x - 1, y - 27, 27, 3); P.rect(x - 2, y - 28, 12, 3, T[1]); P.rect(x - 2, y - 28, 12, 1, T[0]); P.linje(x + 2, y - 20, x + 6, y - 25, T[2]); P.rect(x + 7, y - 25, 1, 3, S[3]);
    P.rect(x + 5, y - 22, 5, 2, R[1]); P.rect(x + 5, y - 22, 3, 1, R[0]); P.rect(x + 4, y - 20, 7, 8, GU[1]); P.rect(x + 5, y - 19, 3, 5, GU[0]); P.rect(x + 6, y - 17, 2, 3, 0xfff8ec); P.rect(x + 4, y - 20, 1, 8, R[2]); P.rect(x + 10, y - 20, 1, 8, R[2]); P.rect(x + 3, y - 12, 9, 2, R[1]); P.rect(x + 3, y - 12, 5, 1, R[0]);
  } },
  { id: 'a_vindskydd', namn: 'Vindskyddet', x: 158, y: 32, skugga: [0, 1, 18, 2], rita(P, x, y) {
    P.rect(x - 14, y - 18, 28, 18, 0x4c3020); stock(P, x - 14, y - 16, 28, 13, [T[2], T[3], T[4], T[4]]); P.rect(x - 14, y - 3, 28, 3, T[1]); P.rect(x - 14, y - 3, 28, 1, T[0]); P.rect(x - 14, y - 1, 28, 1, T[3]);
    P.rect(x - 9, y - 6, 12, 3, R[1]); P.rect(x - 9, y - 6, 12, 1, R[0]); P.rect(x - 9, y - 8, 4, 2, W[0]); P.rect(x - 2, y - 6, 1, 3, W[0]); P.rect(x + 7, y - 8, 3, 5, GU[1]); P.rect(x + 7, y - 8, 1, 4, GU[0]); P.rect(x + 7, y - 9, 3, 1, S[3]);
    for (const dx of [-16, 14]) stolpe(P, x + dx, y - 20, 21, 3); tak(P, x - 20, x + 19, y - 20, 10, G, 0.55); P.rect(x - 20, y - 19, 40, 1, T[3]); for (let i = 0; i < 8; i++) P.px(x - 14 + i * 4, y - 23 - (i % 3) * 2, i & 1 ? GU[1] : W[0]);
  } },
  { id: 'a_station', namn: 'Väderstationen', x: 184, y: 64, skugga: [0, 1, 9, 2], rita(P, x, y) {
    stolpe(P, x - 7, y - 11, 12, 2); stolpe(P, x + 5, y - 11, 12, 2); P.linje(x - 5, y - 1, x + 4, y - 9, T[2]); P.linje(x + 4, y - 1, x - 5, y - 9, T[3]); P.rect(x - 8, y - 23, 16, 12, W[0]); for (let j = -21; j < -12; j += 2) { P.rect(x - 7, y + j, 14, 1, W[2]); } P.rect(x + 6, y - 23, 2, 12, W[2]); P.rect(x - 1, y - 21, 1, 9, W[1]); P.rect(x - 8, y - 12, 16, 1, S[2]);
    tak(P, x - 10, x + 9, y - 24, 3, SK, 1); P.rect(x, y - 36, 1, 9, S[3]); P.rect(x - 6, y - 36, 13, 1, S[2]); for (const [dx, c] of [[-6, R], [0, GU], [6, B]]) boll(P, x + dx, y - 37, 2, 1, c); boll(P, x - 4, y - 16, 2, 2, [W[0], W[0], W[1], W[1]]); P.px(x - 4, y - 17, R[1]); P.px(x - 4, y - 16, R[1]);
  } },
  { id: 'a_askledare', namn: 'Åskledaren', x: 150, y: 84, skugga: 0, vatten: true, rita(P, x, y) {
    ring(P, x, y + 1, 14, 5); boll(P, x, y - 1, 12, 4, S); sten(P, x - 8, y + 2, 4, 2, 1); sten(P, x + 8, y + 1, 4, 2);
    for (let j = 0; j < 27; j++) { const w = Math.max(1, 5 - Math.floor(j / 6)), yy = y - 4 - j; P.px(x - w, yy, SK[0]); P.px(x + w, yy, SK[2]); if (j % 6 === 0) { P.rect(x - w, yy, w * 2 + 1, 1, SK[1]); } else { const k = (j % 6) / 6 * 2 - 1; P.px(Math.round(x + k * w), yy, SK[2]); P.px(Math.round(x - k * w), yy, SK[1]); } }
    P.rect(x, y - 41, 1, 11, GU[2]); boll(P, x, y - 33, 2, 2, GU); P.px(x, y - 42, 0xfff8ec); for (const [a, b] of [[3, -42], [2, -41], [3, -40], [4, -40], [3, -39], [2, -38]]) P.px(x + a, y + b, GU[0]); rep(P, x + 1, y - 29, x + 11, y - 1, -3, ORA[2]);
  } },
  { id: 'a_kvarn', namn: 'Väderkvarnen', x: 38, y: 46, skugga: [0, 1, 14, 3], rita(P, x, y) {
    mur(P, x - 11, y - 5, 22, 5); for (let j = 0; j < 24; j++) { const w = 10 - Math.floor(j / 6), yy = y - 6 - j; for (let i = -w; i < w; i++) { const s = i / w; P.px(x + i, yy, s < -0.45 ? PA[0] : s < 0.35 ? PA[1] : s < 0.75 ? PA[2] : PA[3]); } } dorr(P, x - 3, y - 10, 6, 10, B); fonster(P, x - 2, y - 20, 5, 5, T[3]); P.rect(x - 9, y - 12, 2, 1, PA[3]); P.rect(x + 4, y - 16, 2, 1, PA[3]); tak(P, x - 9, x + 8, y - 30, 8, RODA, 1);
    const hx = x, hy = y - 28; for (const [a, b] of [[0.62, 1], [2.19, 0], [3.76, 1], [5.33, 0]]) { const c = Math.cos(a), s = Math.sin(a); for (let k = 2; k < 19; k++) { P.px(Math.round(hx + c * k), Math.round(hy + s * k), T[2]); if (k > 5) for (let m = 1; m <= 4; m++) P.px(Math.round(hx + c * k - s * m), Math.round(hy + s * k + c * m), k % 4 === 0 || m === 4 ? T[1] : b ? W[1] : W[0]); } } boll(P, hx, hy, 2, 2, S);
  } },
];

// strandens vik (index i VIK), marken och byggena i köpordning
export const STRANDER_NYA = [
  { vik: 1, typ: 'is', mark: (P) => damm(P, 'is'), items: IS },
  { vik: 2, typ: 'sten', mark: (P) => damm(P, 'sten'), items: STEN },
  { vik: 3, typ: 'mask', mark: (P) => damm(P, 'mask'), items: [...MASK.slice(0, 5), MASK[11], ...MASK.slice(5, 11)] },
  { vik: 4, typ: 'aska', mark: (P) => damm(P, 'aska'), items: ASKA },
];

// Snögubben: vinterns belöning (s8), står i Vassviken när alla tio vinterbanor är klara. Köps aldrig.
export const SNOGUBBE = { id: 'snogubbe', namn: 'Snögubben', x: 161, y: 154, skugga: [0, 1, 9, 2], rita(P, x, y) {
  P.linje(x - 5, y - 15, x - 12, y - 21, T[2]); P.px(x - 13, y - 20, T[2]); P.px(x - 12, y - 23, T[2]); P.linje(x + 5, y - 15, x + 11, y - 19, T[3]); P.px(x + 12, y - 21, T[3]); P.px(x + 13, y - 18, T[3]);
  boll(P, x, y - 5, 8, 6, IS4); boll(P, x, y - 15, 6, 5, IS4); boll(P, x, y - 23, 5, 4, IS4);
  P.rect(x - 3, y - 25, 1, 2, PAL.kontur); P.rect(x + 2, y - 25, 1, 2, PAL.kontur); P.rect(x, y - 23, 4, 1, ORA[1]); P.px(x + 4, y - 23, ORA[2]); P.px(x, y - 22, ORA[2]); for (const [i, j] of [[-2, -21], [-1, -20], [1, -20], [2, -21]]) P.px(x + i, y + j, S[4]);
  for (const j of [-15, -12, -6]) P.rect(x, y + j, 1, 1, S[4]); P.rect(x - 5, y - 19, 10, 2, R[1]); P.rect(x - 5, y - 19, 10, 1, R[0]); P.rect(x + 2, y - 17, 3, 6, R[1]); P.rect(x + 2, y - 15, 3, 1, W[0]); P.rect(x + 2, y - 11, 3, 1, W[0]); P.rect(x + 4, y - 17, 1, 5, R[2]);
  P.rect(x - 6, y - 28, 12, 1, 0x3a4a5c); P.rect(x - 4, y - 34, 8, 6, 0x4c6074); P.rect(x - 4, y - 34, 2, 6, SK[1]); P.rect(x + 3, y - 34, 1, 6, 0x34485c); P.rect(x - 4, y - 30, 8, 2, R[1]); P.px(x - 4, y - 30, R[0]);
} };
void KR; void V;
