// Materialen, marken och landskapen i Drömgården-stilen (omritningen med Opus 5.6, 22 dec 2026). Allt ritas i kod i
// bildpunkter: ljus uppifrån vänster, 3–5 toner per material och varma skuggor. Föremålen får sel-out-kontur av den som
// ritar dem (P.kontur), marken får aldrig någon kontur.
// - material: boll, lov, buske, gran, trad, tall, tak, vagg, stock, mur, fonster, dorr, stolpe, sten, tuva, blomst
// - damm(P, typ): marken och vattnet runt dammen · bakgrund(…): hela skärmen runt dammen, med skogsbrynet överst
// - banScen(…): landskapet bakom en bana, ett per vik · stolpbild/balkbild: träet som bubblorna studsar mot
import { PAL, Pix, bild, hash, mix } from './px.js';
const G = PAL.gras, J = PAL.jord, T = PAL.tra, V = PAL.vatten, S = PAL.sten, W = PAL.vitt, SA = PAL.sand, SK = PAL.skiffer;
const GU = PAL.gul, R = PAL.rod, B = PAL.bla, LI = PAL.lila, KR = PAL.kricka, RO = PAL.rosa;
export const PW = 200, PH = 168;
// dammens form: en ellips med lite vågig kant (samma för alla stränder, så att ankornas banor stämmer)
export const inWater = (x, y) => { const dx = (x - 100) / 80, dy = (y - 92) / 50, a = Math.atan2(dy, dx); return dx * dx + dy * dy <= (1 + Math.sin(a * 5) * 0.03 + Math.cos(a * 3) * 0.04) ** 2; };
const H = (v) => v - Math.floor(v);
// mjukt brus (0–1) med rutan k: fläckar i mark och vatten
export function brus(x, y, s, k) {
  const a = x / k, b = y / k, X = Math.floor(a), Y = Math.floor(b), u = H(a), v = H(b), f = u * u * (3 - 2 * u), g = v * v * (3 - 2 * v);
  const p = hash(X, Y, s), q = hash(X + 1, Y, s), r = hash(X, Y + 1, s), t = hash(X + 1, Y + 1, s);
  return (p + (q - p) * f) * (1 - g) + (r + (t - r) * f) * g;
}
// en bild som textrader: tecknen slås upp i pal, punkt är tomt
export function sprite(P, rader, pal, ox = 0, oy = 0) { rader.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const c = pal[r[x]]; if (c != null) P.px(ox + x, oy + y, c); } }); }

// ---------- material ----------
export function boll(P, cx, cy, rx, ry, r) {
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
    const nx = x / (rx + 0.35), ny = y / (ry + 0.35); if (nx * nx + ny * ny > 1) continue;
    const s = nx * 0.55 + ny * 0.8; P.px(cx + x, cy + y, r[Math.min(r.length - 1, s < -0.5 ? 0 : s < 0.1 ? 1 : s < 0.6 ? 2 : 3)]);
  }
}
// lövverk: små klumpar som ligger på varandra som fjäll, ljusa uppåt vänster och mörka nedåt höger (r = 5 toner)
export function lov(P, cx, cy, rx, ry, r, frö = 1, tat = 1) {
  P.ellips(cx, cy, rx - 1, ry - 1, r[3]);
  const n = Math.round(rx * ry * 0.34 * tat), L = [];
  for (let i = 0; i < n; i++) { const a = hash(i, frö, 1) * 6.283, d = Math.sqrt(hash(i, frö, 2)) * 0.86; L.push([Math.cos(a) * d, Math.sin(a) * d, hash(i, frö, 3)]); }
  L.sort((a, b) => a[1] - b[1]);
  for (const [nx, ny, h] of L) {
    const s = nx * 0.55 + ny * 0.8, k = s < -0.42 ? 0 : s < 0.02 ? 1 : s < 0.45 ? 2 : 3, w = rx > 6 && h > 0.4 ? 2 : 1;
    const x = Math.round(cx + nx * rx), y = Math.round(cy + ny * ry);
    P.rect(x - w, y, w * 2 + 1, 1, r[Math.min(4, k + 1)]); P.rect(x - w, y - 1, w * 2, 1, r[k]); P.px(x + w, y - 1, r[Math.min(4, k + 1)]);
    P.rect(x - w + 1, y - 2, w, 1, r[Math.max(0, k - (h > 0.5 ? 1 : 0))]);
  }
}
export function buske(P, x, y, rx, ry, r, frö = 1, blommor = null) {
  lov(P, x, y - ry, rx, ry, r, frö);
  if (blommor) for (let i = 0; i < rx; i++) { const a = hash(i, frö, 7) * 6.283, d = 0.75 * Math.sqrt(hash(i, frö, 8)), c = blommor[i % blommor.length], bx = Math.round(x + Math.cos(a) * rx * d), by = Math.round(y - ry + Math.sin(a) * ry * d); P.px(bx, by, c[1]); P.px(bx + 1, by, c[0]); }
}
export const BARR = [0x7cb84e, 0x52923e, 0x3a7638, 0x2a5a34, 0x1f4430], MORKLOV = [0x86b048, 0x5c8e3c, 0x437434, 0x325a30, 0x25442a];
export const BLOMLOV = [0xffe0e4, 0xffc0c8, 0xf08c98, 0xc86878, 0x9c4c60], HOSTLOV = [0xffe08a, 0xf6b848, 0xe08a34, 0xb4602c, 0x844226];
const SNOBARR = [0x6ca68c, 0x4a8674, 0x356a5e, 0x28524c, 0x1e403e];
// gran i våningar: ljus vänstersida, fransig nederkant; sno = snö på varje våning
export function gran(P, x, y, h, r = BARR, sno = false) {
  P.rect(x - 1, y - 3, 3, 3, T[3]); P.px(x - 1, y - 2, T[2]);
  const n = Math.max(3, Math.round(h / 7)), vh = (h - 3) / n;
  for (let i = 0; i < n; i++) {   // nedifrån och upp, så att varje våning täcker toppen av den under
    const y1 = Math.round(y - 3 - i * vh), full = (h * 0.36) * (1 - i / (n + 0.35)), hh = Math.round(vh * 1.55);
    for (let j = 0; j < hh; j++) {
      const w = Math.round(full * (1 - j / hh)), yy = y1 - j;
      for (let k = -w; k <= w; k++) {
        if (j === 0 && (k + i * 2 + 40) % 3 === 0) continue;
        const s = k / (w + 1); let c = r[s < -0.45 ? 1 : s < 0.25 ? 2 : 3];
        if (j < 2) c = r[4]; else if (s < -0.62 && j > 2) c = r[0];
        if (hash(x + k, yy, 12) < 0.12) c = r[s < 0 ? 1 : 4];
        if (sno && j > hh * 0.34 && s < 0.55 - (hash(k, i, 13) * 0.5)) c = s < 0 ? W[0] : 0xdcecf0;
        P.px(x + k, yy, c);
      }
    }
  }
  P.px(x, y - h - 1, sno ? W[0] : r[1]);
}
// lövträd: stam med bark och en rund krona
export function trad(P, x, y, rx, ry, r = G, frö = 1, stam = 8) {
  const w = rx > 8 ? 4 : 3;
  for (let j = 0; j < stam + 3; j++) { P.rect(x - (w >> 1), y - 1 - j, w, 1, T[2]); P.px(x - (w >> 1), y - 1 - j, T[1]); P.px(x - (w >> 1) + w - 1, y - 1 - j, T[3]); if (hash(j, frö, 5) < 0.3) P.px(x, y - 1 - j, T[3]); }
  P.px(x - (w >> 1) - 1, y - 1, T[2]); P.px(x - (w >> 1) + w, y - 1, T[3]);
  P.rect(x - (w >> 1), y - stam - 2, w, 2, T[4]);
  lov(P, x, y - stam - ry, rx, ry, r, frö);
}
// tall: hög rödbrun stam med ett par flata barrkuddar
export function tall(P, x, y, h, frö = 1) {
  for (let j = 0; j < h - 3; j++) { const k = Math.round(Math.sin(j / h * 2.4) * 2); P.rect(x + k - 1, y - 1 - j, 3, 1, 0xb8683c); P.px(x + k - 1, y - 1 - j, 0xdc8c50); P.px(x + k + 1, y - 1 - j, T[3]); if (j % 5 === 2) P.px(x + k, y - 1 - j, T[3]); }
  lov(P, x + 6, y - h + 8, 5, 2, MORKLOV, frö); lov(P, x - 4, y - h + 5, 6, 3, MORKLOV, frö + 1); lov(P, x + 2, y - h, 7, 3, MORKLOV, frö + 2);
}
// tak: rader av plattor. Nedersta raden går från x0 till x1 på y0, varje rad uppåt smalnar av med sl på båda sidor
export function tak(P, x0, x1, y0, h, r, sl = 1) {
  P.rect(x0, y0 + 1, x1 - x0 + 1, 1, r[3]);
  for (let j = 0; j < h; j++) {
    const a = x0 + Math.round(j * sl), b = x1 - Math.round(j * sl), q = j % 3, rad = Math.floor(j / 3);
    for (let x = a; x <= b; x++) {
      const s = (x - a) / Math.max(1, b - a), fog = (x + (rad & 1) * 2 + 60) % 5 === 0;
      let c = q === 0 ? r[2] : q === 2 ? r[s < 0.55 ? 0 : 1] : r[1]; if (fog && q !== 2) c = r[q ? 2 : 3];
      if (s > 0.86) c = r[q === 0 ? 3 : 2];
      P.px(x, y0 - j, c);
    }
  }
  const a = x0 + Math.round(h * sl), b = x1 - Math.round(h * sl); if (b >= a) { P.rect(a, y0 - h, b - a + 1, 1, r[0]); P.px(b, y0 - h, r[1]); }
}
// vägg av stående brädor; de två översta raderna ligger i takfotens skugga
export function vagg(P, x, y, w, h, r, st = 4) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = i % st; let c = k === 0 ? r[2] : k === 1 ? r[0] : r[1];
    if (i >= w - 2) c = r[k === 0 ? 3 : 2]; if (j === 0) c = r[3]; else if (j === 1) c = r[2];
    if (k === 2 && hash(i, j, 21) < 0.06) c = r[2];
    P.px(x + i, y + j, c);
  }
}
// vägg av liggande stockar, tre bildpunkter höga
export function stock(P, x, y, w, h, r) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = j % 3; let c = r[q === 0 ? 0 : q === 1 ? 1 : 3]; if (i >= w - 2 && q < 2) c = r[2]; if (q === 1 && hash(i >> 1, j, 22) < 0.12) c = r[2]; P.px(x + i, y + j, c); }
}
export function mur(P, x, y, w, h, r = S) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const rad = Math.floor(j / 3), q = j % 3, u = (i + (rad & 1) * 3) % 6, n = Math.floor((i + (rad & 1) * 3) / 6);
    let c = q === 2 || u === 5 ? r[3] : q === 0 ? r[0] : r[1]; if (c !== r[3] && hash(n, rad, 23) < 0.3) c = r[q === 0 ? 1 : 2]; if (i >= w - 2 && c !== r[3]) c = r[2];
    P.px(x + i, y + j, c);
  }
}
// fönster med karm: varmt ljus innanför, himmelsblått med kall = 1
export function fonster(P, x, y, w, h, karm = W[0], kall = 0) {
  P.rect(x, y, w, h, karm); P.rect(x, y + h - 1, w, 1, W[2]);
  const L = kall ? [V[0], V[1], V[2]] : [GU[0], GU[1], 0xf0a838];
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const s = i + j; P.px(x + i, y + j, L[s < (w + h) * 0.32 ? 0 : s < (w + h) * 0.62 ? 1 : 2]); }
  if (w >= 7) P.rect(x + (w >> 1), y + 1, 1, h - 2, karm); if (h >= 7) P.rect(x + 1, y + (h >> 1), w - 2, 1, karm);
}
export function dorr(P, x, y, w, h, r) {
  P.rect(x - 1, y - 1, w + 2, h + 1, T[4]); P.rect(x, y, w, h, r[1]); P.rect(x, y, 1, h, r[0]); P.rect(x + w - 1, y, 1, h, r[2]);
  if (w > 3) P.rect(x + (w >> 1), y, 1, h, r[2]); P.rect(x, y + 1, w, 1, r[0]); P.px(x + w - 2, y + (h >> 1), GU[1]);
}
export function stolpe(P, x, y0, h, w = 2, r = T) { P.rect(x, y0, w, h, r[1]); P.rect(x, y0, 1, h, r[0]); P.rect(x + w - 1, y0, 1, h, r[w > 2 ? 3 : 2]); if (w > 3) P.rect(x + w - 2, y0, 1, h, r[2]); }
export function sten(P, x, y, rx, ry, mossa = 0) { boll(P, x, y - ry, rx, ry, S); P.px(x - rx + 2, y - ry - 1, 0xece4d4); if (mossa) { P.rect(x - 1, y - ry * 2, 3, 1, G[2]); P.px(x - 1, y - ry * 2 - 0, G[1]); } }
export function tuva(P, x, y, r, stor = 0) {
  P.px(x, y, r[3]); P.px(x + 1, y, r[3]); P.px(x + 2, y, r[3]); P.px(x + 1, y - 1, r[2]); P.px(x - 1, y - 1, r[2]); P.px(x + 3, y - 1, r[2]); P.px(x + 1, y - 2, r[0]);
  if (stor) { P.px(x - 2, y - 2, r[1]); P.px(x + 4, y - 2, r[1]); P.px(x + 1, y - 3, r[0]); P.px(x + 3, y, r[4] ?? r[3]); }
}
// en blomma på marken: kors med gul mitt
export function blomst(P, x, y, c) { P.px(x, y - 1, c[0]); P.px(x - 1, y, c[0]); P.px(x + 1, y, c[1]); P.px(x, y + 1, c[1]); P.px(x, y, GU[1]); }

// ---------- marktyperna ----------
// ton: grundfärgen per bildpunkt · strö: vad som ligger utspritt i rutor om 14×11 · vatten: skum, ljus, mellan, djup, djupast
const ANGG = [0xc4e46c, 0x9ccc50, 0x78b044, 0x55903a, 0x3e7030], STORMG = [0x7cae4c, 0x5a9040, 0x467a38, 0x366430, 0x284c2a], MOSS = [0xa0dc9c, 0x74c088, 0x54a078, 0x3c7e68, 0x2c5e54];
const grasTon = (g) => (x, y) => {
  const n = brus(x, y, 3, 19) * 0.7 + brus(x, y, 4, 6) * 0.3, h = hash(x >> 1, y, 5), h2 = hash(x, y, 6);
  if (h < 0.035 + (n > 0.6 ? 0.1 : 0)) return g[0]; if (h > 0.965 - (n < 0.4 ? 0.12 : 0)) return g[2];
  if (n > 0.72 && h2 < 0.35) return mix(g[0], GU[1], 0.35); return g[1];
};
const grasStro = (g, blom, andel = 0.3) => (P, x, y, h, i) => {
  if (h < 0.42) tuva(P, x, y, g, i % 3 === 0); else if (h < 0.42 + andel) blomst(P, x, y, blom[i % blom.length]);
  else if (h < 0.84) { P.px(x, y, g[2]); P.px(x + 1, y, g[3]); P.px(x + 2, y - 1, g[2]); } else if (h < 0.9) { P.rect(x, y, 2, 1, S[0]); P.rect(x, y + 1, 2, 1, S[2]); }
};
export const TYP = {
  gras: { g: G, ton: grasTon(G), stro: grasStro(G, [[W[0], W[1]], [GU[0], GU[1]], [RO[0], RO[1]]]), vatten: [W[0], 0x7ed0ea, 0x4aa8da, V[3], 0x245e9c], bank: [J[1], J[2], J[3]], strand: [SA[1], SA[2], J[1]] },
  is: {
    g: [W[0], W[0], 0xe4ece8, 0xc4d8dc, 0xa4c0cc], vatten: [W[0], 0xb8e8f2, 0x82cce6, 0x56a8d4, 0x3e88bc], bank: [0xe4f2f4, 0xb0d4e0, 0x84b0c8], strand: [0xe8f4f4, 0xc8e2ea, 0xa8ccdc],
    ton: (x, y) => { const n = brus(x, y, 23, 21) * 0.7 + brus(x, y, 24, 7) * 0.3, h = hash(x, y, 25); if (n < 0.36) return h < 0.75 ? 0xe8eeec : W[0]; if (n < 0.42) return h < 0.5 ? 0xf4f4ec : W[0]; return h < 0.012 ? 0xc8dce0 : W[0]; },
    stro: (P, x, y, h, i) => { if (h < 0.22) { P.px(x, y, G[3]); P.px(x + 2, y, G[3]); P.px(x + 1, y - 1, G[4]); P.px(x + 3, y - 2, G[3]); P.rect(x - 1, y + 1, 6, 1, 0xd4e4e8); } else if (h < 0.55) { P.rect(x, y, 5, 1, 0xd4e4e8); P.rect(x + 1, y + 1, 5, 1, 0xe4ecec); } else if (h < 0.66) { P.px(x, y, 0xb8d0dc); P.px(x + 2, y + 1, 0xb8d0dc); P.px(x + 4, y, 0xb8d0dc); P.px(x + 6, y + 1, 0xb8d0dc); } void i; },
  },
  sten: {
    g: SA, vatten: [W[0], 0x7ed4dc, 0x40aec4, 0x2a84ac, 0x1e6490], bank: [S[1], S[2], S[3]], strand: [0xd8b474, SA[2], 0xb08850],
    ton: (x, y) => { const n = brus(x, y, 33, 23) * 0.65 + brus(x, y, 34, 6) * 0.35, h = hash(x >> 1, y, 35); if (n > 0.64) return h < 0.6 ? 0xeace90 : SA[1]; if (n < 0.34) return h < 0.4 ? 0xd4b06c : SA[1]; return h < 0.03 ? SA[2] : h > 0.97 ? SA[0] : SA[1]; },
    stro: (P, x, y, h, i) => { if (h < 0.3) { P.rect(x, y, 3, 2, S[1]); P.rect(x, y - 1, 2, 1, S[0]); P.rect(x + 1, y + 1, 3, 1, S[3]); P.rect(x + 1, y + 2, 4, 1, SA[2]); } else if (h < 0.55) { P.rect(x, y, 4, 1, SA[2]); P.rect(x + 4, y + 1, 4, 1, SA[2]); P.rect(x + 1, y - 1, 3, 1, SA[0]); } else if (h < 0.7) tuva(P, x, y, [0xb8c468, 0x98a850, 0x788c44, 0x5c7038], i % 2); else if (h < 0.78) { P.rect(x, y, 2, 1, RO[0]); P.px(x + 2, y, RO[1]); P.rect(x, y + 1, 3, 1, RO[2]); } },
  },
  mask: { g: ANGG, ton: grasTon(ANGG), stro: grasStro(ANGG, [[GU[0], GU[1]], [GU[0], GU[1]], [W[0], W[1]], [LI[0], LI[1]]], 0.42), vatten: [W[0], KR[0], KR[1], 0x56a294, 0x44857c], bank: [J[1], J[2], J[3]], strand: [SA[1], SA[2], J[1]] },
  aska: { g: STORMG, ton: grasTon(STORMG), stro: (P, x, y, h, i) => { if (h < 0.09) { P.ellips(x, y, 5, 2, SK[2]); P.ellips(x, y, 4, 1, SK[1]); P.rect(x - 2, y - 1, 3, 1, SK[0]); } else grasStro(STORMG, [[LI[0], LI[1]], [W[1], W[2]]], 0.1)(P, x, y, h, i); }, vatten: [0xe4e8e4, 0x94b4c0, 0x6e94a8, 0x52748c, 0x40607a], bank: [J[2], J[3], J[4]], strand: [0xa89468, 0x8c7850, J[3]] },
  virvel: { g: MOSS, ton: grasTon(MOSS), stro: grasStro(MOSS, [[LI[0], LI[1]], [RO[0], RO[1]], [W[0], W[1]]], 0.3), vatten: [W[0], 0x9cd8e8, 0x6cb0dc, 0x5c84c8, 0x4c60a4], bank: [0xa890a8, 0x7c6888, 0x5c4c6c], strand: [0xd8c8b8, 0xb8a4a0, 0x988090] },
};
export const VIKTYP = ['gras', 'is', 'sten', 'mask', 'aska', 'virvel'];
function stro(P, typ, x0, y0, x1, y1, ox, oy, fri) {
  for (let cy = Math.floor(y0 / 11) - 1; cy <= y1 / 11; cy++) for (let cx = Math.floor(x0 / 14) - 1; cx <= x1 / 14; cx++) {
    if (hash(cx, cy, 71) < 0.38) continue;
    const x = cx * 14 + 3 + Math.floor(hash(cx, cy, 72) * 8), y = cy * 11 + 3 + Math.floor(hash(cx, cy, 73) * 6);
    if (fri && !fri(x, y)) continue; TYP[typ].stro(P, x + ox, y + oy, hash(cx, cy, 74), Math.floor(hash(cx, cy, 75) * 12));
  }
}
// avståndet till strandkanten i dammbilden: plus i vattnet, minus på land (räknas en gång)
let AVST = null;
function avst() {
  if (AVST) return AVST;
  const n = PW * PH, inne = new Uint8Array(n), d = new Float32Array(n).fill(99);
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) inne[y * PW + x] = inWater(x, y) ? 1 : 0;
  for (let y = 1; y < PH - 1; y++) for (let x = 1; x < PW - 1; x++) { const i = y * PW + x; if (inne[i] !== inne[i - 1] || inne[i] !== inne[i + 1] || inne[i] !== inne[i - PW] || inne[i] !== inne[i + PW]) d[i] = 0.5; }
  const g = (i, j, w) => { if (d[j] + w < d[i]) d[i] = d[j] + w; };
  for (let y = 1; y < PH - 1; y++) for (let x = 1; x < PW - 1; x++) { const i = y * PW + x; g(i, i - 1, 1); g(i, i - PW, 1); g(i, i - PW - 1, 1.4); g(i, i - PW + 1, 1.4); }
  for (let y = PH - 2; y > 0; y--) for (let x = PW - 2; x > 0; x--) { const i = y * PW + x; g(i, i + 1, 1); g(i, i + PW, 1); g(i, i + PW + 1, 1.4); g(i, i + PW - 1, 1.4); }
  for (let i = 0; i < n; i++) if (!inne[i]) d[i] = -d[i];
  return (AVST = d);
}
// marken och vattnet: jordkanten syns under gräset på bortre stranden, sand eller grus på den hitre
export function damm(P, typ) {
  const D = TYP[typ], A = avst(), v = D.vatten;
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    const d = A[y * PW + x];
    if (d < 0) {
      if (d > -4.5 && y > 60) { const k = -d + (brus(x, y, 81, 5) - 0.5) * 2; if (k < 3.6) { P.px(x, y, D.strand[k < 1.2 ? 2 : k < 2.4 ? 1 : 0]); continue; } }
      P.px(x, y, D.ton(x, y)); continue;
    }
    let u = 1; while (u < 7 && inWater(x, y - u)) u++;
    if (y < 92 && u <= 4) { P.px(x, y, u === 1 ? D.g[3] : u === 2 ? D.bank[hash(x >> 1, 1, 82) < 0.3 ? 1 : 0] : u === 3 ? D.bank[hash(x >> 1, 2, 82) < 0.25 ? 2 : 1] : D.bank[2]); continue; }
    if (y < 92 && u === 5) { P.px(x, y, v[4]); continue; }
    if ((y < 92 && u === 6 && hash(x >> 1, 3, 82) < 0.65) || (d < 1.6 && y >= 70 && hash(x >> 1, y >> 1, 83) < 0.8)) { P.px(x, y, v[0]); continue; }
    const k = d + (brus(x, y, 84, 11) - 0.5) * 7; P.px(x, y, v[k < 5 ? 1 : k < 15 ? 2 : k < 31 ? 3 : 4]);
  }
  // vågstreck, tätare mot kanten
  for (let y = 48; y < 140; y += 4) for (let i = 0; i < 9; i++) {
    const x = 18 + Math.floor(hash(i, y, 85) * 162), l = 2 + Math.floor(hash(i, y, 86) * 5); if (hash(i, y, 87) < 0.42) continue;
    if (!inWater(x - 4, y - 7) || !inWater(x + l + 4, y + 2)) continue; const k = A[y * PW + x], c = k < 15 ? 1 : k < 31 ? 2 : 3;
    P.rect(x, y, l, 1, v[c]); if (l > 4) { P.px(x - 1, y + 1, v[c]); P.rect(x + 1, y, 2, 1, v[Math.max(0, c - 1)]); }
  }
  stro(P, typ, 0, 0, PW, PH, 0, 0, (x, y) => { if (x < 0 || y < 0 || x >= PW || y >= PH) return true; return A[y * PW + x] < -7 && !(inWater(x + 5, y) || inWater(x - 3, y) || inWater(x, y + 4)); });
  // stenar i strandkanten
  for (let i = 0; i < 11; i++) { const a = 0.25 + i * 0.57, c = Math.cos(a), s = Math.sin(a); let r = 1.12; while (r > 0.8 && !inWater(100 + c * 80 * r, 92 + s * 50 * r)) r -= 0.01; const x = Math.round(100 + c * 80 * r), y = Math.round(92 + s * 50 * r); if (y < 62) continue; const b = hash(i, 1, 88) < 0.5 ? 2 : 1; boll(P, x, y, b + 1, b, typ === 'is' ? [W[0], W[0], 0xd8e8ec, 0xa8c8d8] : S); if (hash(i, 2, 88) < 0.5) boll(P, x + b + 3, y + 1, 1, 1, S); }
}
// ett träd i den strandens skog
function skogstrad(P, typ, x, y, i, vinter) {
  const h = hash(i, 5, 91);
  if (vinter || typ === 'is') { if (h < 0.8) gran(P, x, y, 24 + Math.floor(h * 14), SNOBARR, true); else trad(P, x, y, 8, 7, [W[0], W[0], 0xdcecf0, 0xb8d4e0, 0x90b4c8], i, 8); return; }
  if (typ === 'sten') { if (h < 0.55) tall(P, x, y, 26 + Math.floor(h * 16), i); else { sten(P, x, y, 8, 6, 1); sten(P, x + 8, y + 1, 5, 3); } return; }
  if (typ === 'mask') { trad(P, x, y, 9 + Math.floor(h * 3), 8, h < 0.35 ? BLOMLOV : h < 0.7 ? ANGG : G, i, 8); return; }
  if (typ === 'aska') { if (h < 0.7) gran(P, x, y, 26 + Math.floor(h * 14), BARR); else trad(P, x, y, 9, 8, MORKLOV, i, 8); return; }
  if (h < 0.3) gran(P, x, y, 28, BARR); else trad(P, x, y, 9 + Math.floor(h * 3), 8 + (i & 1), h < 0.62 ? G : [0xb4d85c, 0x8cbc48, 0x689c3c, 0x4a7c34, 0x34602c], i, 9);
}
const sta = (P, w, h, f) => { const L = Pix(w, h); f(L); L.kontur(); for (let i = 0; i < w * h; i++) if (L.d[i] >= 0) P.d[i] = L.d[i]; };
export function lagg(P, L) { for (let i = 0; i < P.d.length; i++) if (L.d[i] >= 0) P.px(i % P.w, Math.floor(i / P.w), L.d[i]); }
// hela skärmen runt dammen: samma mark som i dammbilden (ox, oy = dammens plats), ett skogsbryn överst och buskar nertill
export const bakgrund = (typ, vinter, w, h, ox, oy) => bild(`bak:${typ}:${vinter ? 1 : 0}:${w}:${h}:${ox}:${oy}`, w, h, (P) => {
  const mt = vinter ? 'is' : typ, D = TYP[mt];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) P.px(x, y, D.ton(x - ox, y - oy));
  stro(P, mt, -ox, -oy, w - ox, h - oy, ox, oy);
  // skogen: rader bakifrån och fram, den främsta slutar strax ovanför dammbilden
  const fot = oy - 3; let i = 0;
  if (fot > 24) {
    P.rect(0, 0, w, Math.max(0, fot - 17), vinter || typ === 'is' ? 0x5c8c90 : typ === 'sten' ? 0x8c9458 : typ === 'mask' ? 0x5c9440 : typ === 'aska' ? 0x2c5030 : 0x3c7434);
    for (let y = 14 + (fot - 14) % 10; y <= fot; y += 10) for (let x = -6 + (Math.round((fot - y) / 10) & 1) * 8; x < w + 8; x += 16) {
      i++; const fx = x + Math.floor(hash(i, 1, 92) * 5), fy = y - Math.floor(hash(i, 2, 92) * 4);
      if (y > fot - 9 && hash(i, 3, 92) < 0.34) { if (!vinter && typ !== 'is' && typ !== 'sten') { P.skugga(fx, fy, 7, 2, 0.24); sta(P, w, h, (L) => buske(L, fx, fy, 6, 4, D.g, i, typ === 'aska' ? null : [RO, W])); } continue; }
      P.skugga(fx + 1, fy, 9, 2, 0.26); sta(P, w, h, (L) => skogstrad(L, typ, fx, fy, i, vinter));
    }
  }
  // nertill: en låg häck med blommor (snödrivor, stenar) som ramar in skärmen
  for (let x = -4, k = 0; x < w + 8; x += 11, k++) {
    const y = h + 2 - Math.floor(hash(k, 1, 93) * 4) - (x < 30 || x > w - 30 ? 5 : 0);
    sta(P, w, h, (L) => {
      if (vinter || typ === 'is') { lov(L, x, y - 7, 9, 7, SNOBARR, k + 5); boll(L, x - 1, y - 11, 7, 3, [W[0], W[0], 0xe0ecee, 0xc0d8e0]); for (const [a, b] of [[-6, -7], [5, -8], [1, -6]]) L.rect(x + a, y + b, 2, 1, 0xe0ecee); }
      else if (typ === 'sten') { if (k % 3) sten(L, x, y, 8, 6, k & 1); else buske(L, x, y, 8, 6, [0xb8c468, 0x98a850, 0x788c44, 0x5c7038, 0x445830], k); }
      else buske(L, x, y, 9, 7, D.g, k + 5, typ === 'aska' ? (k % 3 ? null : [LI]) : [[RO, W], [GU, W], [LI, RO]][k % 3]);
    });
  }
});

// ---------- banornas landskap ----------
// himmel: från toppen och ner i platta band · hav: vattnet vid horisonten · langt/mitt: kullarnas toner
const SCEN = [
  { himmel: [0x86d0ea, 0x9cdcf0, 0xb4e8f2, 0xccf0ee], langt: [0xa8d8cc, 0x94c8b8], mitt: [0x94cc84, 0x7cb870], moln: [W[0], 0xe4f2f0, 0xbcdfe8] },
  { himmel: [0x98c8e4, 0xaed8ec, 0xc4e4f0, 0xdceef0], langt: [0xf4f6f0, 0xb4d0e0], mitt: [0xe8f0ee, 0xc4dce6], moln: [W[0], 0xe8f0f0, 0xc8dce8] },
  { himmel: [0x7cc8e0, 0x98d8e8, 0xb4e4ea, 0xdcecdc], langt: [0xb0c4c4, 0x94acb4], mitt: [0xe8d4a4, 0xd0b888], moln: [W[0], 0xf0f0e4, 0xc4e0e4] },
  { himmel: [0x94d8dc, 0xace4dc, 0xc8ecdc, 0xe8f2d4], langt: [0xb4dca8, 0x9ccc98], mitt: [0xb8dc78, 0x98c464], moln: [W[0], 0xf0f4e8, 0xcce4dc] },
  { himmel: [0x7c98ac, 0x90acbc, 0xa4bcc8, 0xbccccc], langt: [0x84a0a4, 0x708c94], mitt: [0x6c9478, 0x587e68], moln: [0xd0d8d8, 0xa8b8c0, 0x8498a8] },
  { himmel: [0xa8b0e4, 0xbcc0ec, 0xd4d0f0, 0xf0dce8], langt: [0xb8a8d8, 0xa494c8], mitt: [0x94bcc8, 0x7ca4b8], moln: [0xfff4f4, 0xf0dcec, 0xd0c4e4] },
];
export const molnBild = (vik, k) => bild(`moln:${vik}:${k}`, 40, 17, (P) => {
  const c = SCEN[vik].moln, L = [[[12, 9, 7, 4], [20, 7, 7, 6], [28, 10, 6, 3], [6, 11, 4, 2]], [[14, 9, 6, 4], [21, 10, 6, 3], [8, 11, 4, 2]], [[18, 8, 8, 5], [9, 10, 6, 3], [29, 9, 6, 4], [34, 11, 4, 2]]][k % 3];
  for (const [x, y, a, b] of L) P.ellips(x, y + 1, a, b, c[2]); for (const [x, y, a, b] of L) P.ellips(x, y, a, b, c[1]); for (const [x, y, a, b] of L) P.ellips(x - 1, y - 1, a - 1, Math.max(1, b - 1), c[0]);
});
const kulle = (x, s, a, k) => Math.sin(x / k + s) * a + Math.sin(x / (k * 0.43) + s * 2.7) * a * 0.4;
export const banScen = (vik, vinter, w, h, gy, vy) => bild(`scen:${vik}:${vinter ? 1 : 0}:${w}:${h}:${gy}:${vy}`, w, h, (P) => {
  const C = SCEN[vinter ? 1 : vik], mt = vinter ? 'is' : VIKTYP[vik], D = TYP[mt], v = D.vatten;
  // himlen i fyra platta band med mjukt vågig kant
  for (let y = 0; y < gy; y++) for (let x = 0; x < w; x++) { const k = (y + kulle(x, 1, 3, 17)) / gy; P.px(x, y, C.himmel[k < 0.3 ? 0 : k < 0.54 ? 1 : k < 0.76 ? 2 : 3]); }
  const dis = (c, t = 0.4) => mix(c, C.himmel[3], t);
  // långt bort: berg med snö, kullar eller öar
  for (let x = 0; x < w; x++) {
    let top; if (mt === 'is') { const q = Math.abs(((x + 14) % 58) - 29) / 29; top = gy - 68 + q * 40 + (hash(x >> 1, 1, 95) - 0.5) * 3; } else top = gy - 50 + kulle(x, vik * 2 + 1, 7, 21);
    top = Math.round(top);
    for (let y = top; y < gy; y++) { let c = C.langt[0]; if (mt === 'is') { const hog = (x + 14) % 58 >= 29; c = y - top < 11 + (hash(x >> 1, 2, 95) * 7) ? (hog ? 0xd4e4ec : W[0]) : hog ? 0x98b8d0 : C.langt[1]; } else if (y - top > 6 + kulle(x, 4, 3, 9)) c = C.langt[1]; P.px(x, y, c); }
  }
  const lager = (f) => { const L = Pix(w, h); f(L); L.kontur(); for (let i = 0; i < w * h; i++) if (L.d[i] >= 0) P.d[i] = dis(L.d[i], 0.42); };
  // sjön vid horisonten
  const sj = gy - 24; for (let y = sj; y < gy; y++) for (let x = 0; x < w; x++) P.px(x, y, dis(y - sj < 2 ? v[1] : v[2], 0.3));
  for (let i = 0; i < 22; i++) P.rect(Math.floor(hash(i, 1, 96) * w), sj + 3 + Math.floor(hash(i, 2, 96) * 16), 3 + (i % 4), 1, dis(v[i % 3 ? 1 : 0], 0.2));
  // skogen eller klipporna på andra sidan sjön
  lager((L) => {
    for (let i = 0, x = -4; x < w + 10; i++, x += 11 + Math.floor(hash(i, 3, 96) * 7)) {
      if (mt === 'sten' && i % 3 !== 1) { sten(L, x, sj + 1, 8 + (i & 1) * 3, 5 + (i % 2) * 2, 1); continue; }
      if (hash(i, 4, 96) < 0.16) continue; skogstrad(L, vik === 5 ? 'mask' : mt === 'is' ? 'is' : mt, x, sj + 1, i + 20, vinter);
    }
    if (mt === 'sten') { const fx = w - 34; for (let j = 0; j < 26; j++) { const a = 4 - Math.floor(j / 10); L.rect(fx - a, sj - 8 - j, a * 2, 1, Math.floor(j / 5) % 2 ? R[1] : W[0]); } L.rect(fx - 3, sj - 39, 6, 5, GU[1]); L.rect(fx - 4, sj - 40, 8, 1, R[2]); L.rect(fx - 2, sj - 42, 4, 2, R[1]); sten(L, fx, sj + 2, 13, 5, 1); }
  });
  // hitre stranden: marken går ner till dammremsan
  for (let x = 0; x < w; x++) { const top = gy - 2 + Math.round(kulle(x, 3, 1.2, 13)); for (let y = top; y < h; y++) P.px(x, y, y - top === 0 ? D.g[0] : D.ton(x, y)); if (hash(x, 1, 97) < 0.4 && mt !== 'is' && mt !== 'sten') { P.px(x, top - 1, D.g[hash(x, 2, 97) < 0.5 ? 1 : 2]); if (hash(x, 3, 97) < 0.3) P.px(x, top - 2, D.g[0]); } }
  stro(P, mt, 0, gy + 6, w, vy - 4, 0, 0, (x, y) => y > gy + 5 && y < vy - 6);
  // vass, buskar, snödrivor eller stenar i hörnen vid stolparna
  sta(P, w, h, (L) => {
    for (const [x, k] of [[8, 1], [w - 10, 2]]) {
      if (mt === 'is') { boll(L, x, gy + 1, 12, 7, [W[0], W[0], 0xe0ecee, 0xc0d8e0]); gran(L, x + (k > 1 ? 3 : -2), gy + 3, 26, SNOBARR, true); }
      else if (mt === 'sten') { sten(L, x, gy + 5, 10, 7, 1); sten(L, x + (k > 1 ? -9 : 9), gy + 6, 5, 3); }
      else { buske(L, x, gy + 5, 11, 8, D.g, k + vik, vik === 4 ? null : [[RO, W], [GU, W], [GU], [GU, W], [LI], [LI, RO]][vik]); vassar(L, x + (k > 1 ? -9 : 9), gy + 5, 5, k); }
    }
  });
  // dammremsan: strandkant, skum och två toner vatten
  for (let x = 0; x < w; x++) { const t = vy - 2 + Math.round(kulle(x, 6, 1.1, 11)); for (let y = t; y < h; y++) { const q = y - t; P.px(x, y, q === 0 ? D.g[3] : q === 1 ? D.bank[0] : q === 2 ? D.bank[1] : q === 3 ? v[4] : q === 4 && hash(x >> 1, 1, 98) < 0.6 ? v[0] : q < 9 + kulle(x, 2, 1.5, 7) ? v[2] : v[3]); } }
  for (let i = 0; i < 6; i++) { const x = Math.floor(hash(i, 1, 99) * w); if (Math.abs(x - w / 2) < 20) continue; boll(P, x, vy + 1, 3, 2, mt === 'is' ? [W[0], W[0], 0xd8e8ec, 0xa8c8d8] : S); }
});
// en ruggad vass: strån i två toner och bruna kolvar
export function vassar(P, x, y, n, frö = 1, hojd = 13) {
  for (let i = 0; i < n * 2; i++) { const sx = x + i - n, h = Math.round(hojd * (0.55 + hash(i, frö, 101) * 0.45)), lut = Math.round((i - n) / n * 2.4); P.linje(sx, y, sx + lut, y - h, [G[1], G[2], G[3], G[2]][(i + frö) % 4]); if (i % 3 === 1) { P.rect(sx + lut, y - h - 5, 2, 5, J[3]); P.rect(sx + lut, y - h - 5, 1, 4, J[1]); P.px(sx + lut, y - h - 6, G[1]); } }
}
// sidostolparna: grova plankor med ådring; ett varv är 48 bildpunkter och glider med taket
export const stolpbild = (w, vik, vinter, hoger) => bild(`stolpe:${w}:${vik}:${vinter ? 1 : 0}:${hoger}`, w, 48, (P) => {
  for (let y = 0; y < 48; y++) for (let x = 0; x < w; x++) {
    const j = y % 24, s = x / (w - 1), a = brus(x * 3, y, 111 + hoger + Math.floor(y / 24), 9);
    let c = T[1]; if (s < 0.14) c = T[0]; else if (s > 0.82) c = T[2]; if (a > 0.66) c = T[2]; else if (a < 0.25 && s > 0.14 && s < 0.8) c = 0xd89c60;
    if (j === 0) c = T[4]; else if (j === 1) c = T[0]; else if (j === 23) c = T[3]; P.px(x, y, c);
  }
  for (const y of [5, 29]) for (const x of [3, w - 5]) { P.rect(x, y, 2, 2, S[2]); P.px(x, y, S[0]); P.px(x + 1, y + 1, S[4]); }
  P.ellips(w >> 1, 15, 2, 3, T[3]); P.ellips(w >> 1, 15, 1, 2, T[2]); P.px(w >> 1, 15, T[4]);
  const mt = vinter ? 'is' : VIKTYP[vik], kx = hoger ? 0 : w - 1;
  if (mt === 'is') for (const y of [1, 25]) { P.rect(1, y - 1, w - 2, 2, W[0]); for (let x = 1; x < w - 1; x++) if (hash(x, y, 112) < 0.5) P.px(x, y + 1, 0xd8e8ec); }
  else if (mt === 'sten') for (const y of [36, 38, 40]) { P.rect(0, y, w, 1, SA[0]); P.rect(0, y + 1, w, 1, SA[2]); for (let x = 0; x < w; x += 3) P.px(x, y + 1, SA[3]); }
  else { const g = TYP[mt].g; for (let y = 0; y < 48; y++) { const x = Math.round((hoger ? 5 : w - 6) + Math.sin(y / 48 * 6.283) * 2.6); P.px(x, y, g[3]); if (y % 5 === 2) { const d = y % 10 < 5 ? -1 : 1; P.rect(x + d * 2 - 1, y - 1, 3, 2, g[2]); P.rect(x + d * 2 - 1, y - 1, 2, 1, g[0]); P.px(x + d * 2, y + 1, g[3]); if (y % 20 === 7) { const c = vik === 5 ? LI : vik === 3 ? GU : vik === 4 ? KR : RO; P.px(x - d, y, c[1]); P.px(x - d, y - 1, c[0]); } } } }
  for (let y = 0; y < 48; y++) { P.px(kx, y, T[4]); P.px(hoger ? w - 1 : 0, y, hoger ? T[3] : T[2]); }
});
// bjälken i taket: rundat trä med järnband och rep
export const balkbild = (w, vinter) => bild(`balk:${w}:${vinter ? 1 : 0}`, w, 10, (P) => {
  for (let x = 0; x < w; x++) for (let y = 1; y < 8; y++) { const a = brus(x, y * 5, 121, 8); P.px(x, y, y === 1 ? T[0] : y > 5 ? T[3] : a > 0.62 ? T[2] : T[1]); }
  for (let x = 14; x < w; x += 33) { P.rect(x, 1, 4, 7, S[3]); P.rect(x, 1, 4, 1, S[1]); P.rect(x, 1, 1, 7, S[2]); P.px(x + 2, 4, S[0]); }
  if (vinter) for (let x = 0; x < w; x++) { P.px(x, 1, W[0]); if (hash(x >> 1, 1, 122) < 0.7) P.px(x, 2, W[0]); if (hash(x >> 1, 2, 122) < 0.25) P.px(x, 3, 0xdcecf0); }
  P.rect(0, 0, w, 1, PAL.kontur); P.rect(0, 8, w, 1, T[4]); P.rect(0, 9, w, 1, 0x2a1c1e, 0.22);
});
void B;
