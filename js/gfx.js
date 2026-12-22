// Bilderna i Drömgården-stilen, ritade i kod (inga bildfiler): bubblorna, ankungarna, hindren, slungan, dammvaktaren,
// ikonerna och handen. Allt i bildpunkter med ljus uppifrån vänster, 3–5 toner per material och sel-out-kontur.
import { PAL, Pix, bild, mix, mul, hash } from './px.js';
import { vinterNu } from './sasong.js';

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
const MONSTER = [
  [[7, 8], [8, 8], [7, 9], [8, 9]],
  [[8, 7], [7, 8], [8, 8], [9, 8], [8, 9]],
  [[7, 7], [8, 7], [6, 8], [9, 8], [6, 9], [9, 9], [7, 10], [8, 10]],
  [[8, 7], [7, 8], [9, 8], [8, 9]],
  [[8, 7], [7, 8], [8, 8], [9, 8], [6, 9], [7, 9], [8, 9], [9, 9], [10, 9]],
  [[6, 7], [7, 7], [8, 7], [9, 7], [6, 9], [7, 9], [8, 9], [9, 9]],
];
const CREAM = 0xfff8ec;
// rund kropp: ramp = [ljus, bas, skugga, mörk]
function klot(P, ramp, cx = 7.5, cy = 7.5, rad = 6.6, al = 1) {
  for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) {
    const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy); if (d > rad) continue;
    const s = (dx * 0.55 + dy * 0.8) / rad;
    P.px(x, y, ramp[s < -0.5 ? 0 : s < 0.15 ? 1 : s < 0.62 ? 2 : 3], al);
  }
}
const glans = (P, x = 4, y = 4) => { P.px(x, y, CREAM); P.px(x + 1, y, CREAM); P.px(x, y + 1, CREAM); };

// bubble(typ, färg, is) → canvas 16×16
export function bubble(k, c = 0, is = 0) {
  return bild(`bub:${k}:${c}:${is}`, 16, 16, (P) => {
    if (k === 'b') {
      const ramp = RAMP[c % 6]; klot(P, ramp); glans(P);
      for (const [x, y] of MONSTER[c % 6]) P.px(x, y, ramp[3]);
      P.kontur();
      if (is) {   // frusen: isskal runt kanten och sprickor
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
          const d = Math.hypot(x - 7.5, y - 7.5); if (d > 7.3) continue;
          if (d > 5 || hash(x, y, 9) < 0.12) P.px(x, y, mix(P.get(x, y) < 0 ? 0xd8f4ff : P.get(x, y), 0xe8f8ff, d > 6.7 ? 0.5 : 0.7));
        }
        P.linje(3, 6, 6, 4, 0xffffff); P.px(11, 10, 0xffffff); P.px(12, 9, 0xffffff); P.px(10, 12, 0xffffff);
        P.px(2, 8, 0x8cc8e4); P.px(13, 6, 0x8cc8e4);
      }
    } else if (k === 'duck') {   // genomskinlig bubbla med en ankunge i
      klot(P, [0xe8f8ff, 0xc8ecf8, 0xa8dcf0, 0x8ccce8], 7.5, 7.5, 6.6, 0.55);
      ankunge(P, 2, 3, 0, 0);
      for (let a = 0; a < 40; a++) { const t = a / 40 * Math.PI * 2, x = Math.round(7.5 + Math.cos(t) * 6.6), y = Math.round(7.5 + Math.sin(t) * 6.6); P.px(x, y, t > 2.3 && t < 4.4 ? 0xffffff : 0xb8e4f4); }
      P.kontur(); glans(P, 3, 3); P.px(12, 11, 0xffffff);
    } else if (k === 'sten') {
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const dx = x - 7.5, dy = y - 7.5, ang = Math.atan2(dy, dx), d = Math.hypot(dx, dy);
        if (d > 6.2 + Math.sin(ang * 3 + 1) * 0.6) continue;
        const s = (dx * 0.55 + dy * 0.8) / 6.6; P.px(x, y, PAL.sten[s < -0.5 ? 0 : s < 0.1 ? 1 : s < 0.6 ? 2 : 3]);
      }
      P.linje(6, 5, 8, 8, PAL.sten[4]); P.px(9, 8, PAL.sten[4]); P.px(9, 9, PAL.sten[3]); P.px(4, 10, PAL.sten[3]); P.px(11, 5, PAL.sten[3]);
      P.px(5, 4, PAL.sten[0]); P.px(4, 5, PAL.sten[0]); P.kontur();
    } else if (k === 'mask') {   // maskrosboll: vita frön runt en brun mitt
      klot(P, [0xfff8ec, 0xf0e4cc, 0xd8c8ac, 0xb8a888]);
      for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2, x = Math.round(7.5 + Math.cos(t) * 4.5), y = Math.round(7.5 + Math.sin(t) * 4.5); P.px(x, y, 0xa89878); }
      P.rect(7, 7, 2, 2, PAL.jord[2]); P.px(7, 7, PAL.jord[1]);
      for (const [x, y] of [[2, 4], [13, 3], [1, 10], [14, 11]]) P.px(x, y, CREAM);
      P.kontur(); glans(P);
    } else if (k === 'aska') {   // åskbubbla: mörkt moln med en blixt
      klot(P, PAL.skiffer.slice().reverse().map((v, i) => [0x8cb0c0, 0x6a8ea4, 0x4e6e86, 0x364e68][i]));
      for (const [x, y] of [[9, 3], [8, 4], [7, 5], [6, 6], [7, 6], [8, 6], [9, 6], [8, 7], [7, 8], [6, 9], [7, 9], [8, 9], [9, 9], [8, 10], [7, 11], [6, 12]]) P.px(x, y, PAL.gul[1]);
      P.px(9, 4, PAL.gul[0]); P.px(8, 5, PAL.gul[0]); P.kontur(); glans(P);
    } else if (k === 'bomb') {
      klot(P, [0x8c6a5c, 0x5e4038, 0x46302a, 0x342220], 7.5, 8.5, 6.2);
      P.rect(10, 2, 2, 3, PAL.sten[2]); P.px(12, 1, PAL.gul[1]); P.px(13, 0, PAL.rod[1]); P.px(11, 0, PAL.gul[0]);
      P.kontur(); P.px(4, 5, 0xb89a8c); P.px(5, 5, 0xb89a8c); P.px(4, 6, 0xb89a8c);
    } else if (k === 'regn') {   // regnbåge: alla färgerna i band
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const dx = x - 7.5, dy = y - 7.5; if (Math.hypot(dx, dy) > 6.6) continue;
        const band = Math.max(0, Math.min(5, Math.floor((x + y - 2) / 4.2))); const s = (dx * 0.55 + dy * 0.8) / 6.6;
        P.px(x, y, RAMP[band][s < -0.4 ? 0 : s < 0.5 ? 1 : 2]);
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
// ritar en ankunge vänd åt höger med övre vänstra hörnet i (ox, oy); f = vingläge 0/1/2, simmar = bara överdelen
function ankunge(P, ox, oy, f = 0, simmar = 0, ras = 'gul') {
  const r = ANK[ras] || ANK.gul;
  const kropp = (x, y) => { const dx = (x - 5.5) / 4.3, dy = (y - 6.8) / 2.9; return dx * dx + dy * dy <= 1; };
  const huvud = (x, y) => Math.hypot(x - 7.6, y - 3.4) <= 2.7;
  for (let y = 0; y < 11; y++) for (let x = 0; x < 12; x++) {
    if (simmar && y > 7) continue;
    const ik = kropp(x, y), ih = huvud(x, y), stj = x <= 1 && y >= 4 && y <= 6 && x >= 5 - y;
    if (!ik && !ih && !(x === 1 && y === 5) && !(x === 0 && y === 4)) continue;
    const s = ih ? ((x - 7.6) * 0.5 + (y - 3.4) * 0.8) / 2.7 : ((x - 5.5) * 0.4 + (y - 6.8) * 0.9) / 3.5;
    P.px(ox + x, oy + y, r[s < -0.45 ? 0 : s < 0.3 ? 1 : s < 0.75 ? 2 : 3]);
    void stj;
  }
  P.px(ox + 10, oy + 3, 0xf08a28); P.px(ox + 11, oy + 3, 0xf08a28); P.px(ox + 10, oy + 4, 0xc8621f);   // näbben
  P.px(ox + 8, oy + 2, PAL.kontur); P.px(ox + 9, oy + 4, 0xf4a8a0);                                  // ögat och kinden
  if (f === 1) { P.px(ox + 3, oy + 4, r[0]); P.px(ox + 4, oy + 4, r[0]); P.px(ox + 2, oy + 3, r[0]); P.px(ox + 4, oy + 5, r[1]); }   // vingen uppe
  else if (f === 2) { P.px(ox + 3, oy + 8, r[2]); P.px(ox + 4, oy + 9, r[2]); }
  else { P.px(ox + 4, oy + 6, r[2]); P.px(ox + 5, oy + 7, r[2]); P.px(ox + 6, oy + 7, r[2]); }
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
  const tjock = (x0, y0, x1, y1) => { for (let i = 0; i <= 20; i++) { const t = i / 20, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; P.px(x - 1, y, PAL.tra[0]); P.px(x, y, PAL.tra[1]); P.px(x + 1, y, PAL.tra[2]); P.px(x + 2, y, PAL.tra[3]); } };
  tjock(11, 29, 11, 17); tjock(11, 18, 4, 5); tjock(11, 18, 18, 5);
  P.px(11, 22, PAL.tra[4]); P.px(12, 25, PAL.tra[4]);   // knasten
  P.rect(3, 3, 3, 2, PAL.tra[3]); P.rect(17, 3, 3, 2, PAL.tra[3]);
  P.px(6, 10, PAL.gras[1]); P.px(5, 9, PAL.gras[0]); P.px(17, 12, PAL.gras[1]);   // ett blad
  P.kontur();
});
export const keeper = (f = 0) => bild('vakt:' + f, 16, 28, (P) => {
  const b = f ? 1 : 0, hud = PAL.hud[0];
  P.rect(3, 23, 4, 4, PAL.gul[2]); P.rect(9, 23, 4, 4, PAL.gul[2]); P.rect(3, 23, 1, 4, PAL.gul[1]); P.rect(9, 23, 1, 4, PAL.gul[1]);   // gummistövlarna
  P.rect(3, 27, 5, 1, PAL.gul[3]); P.rect(9, 27, 5, 1, PAL.gul[3]);
  P.rect(3, 13 + b, 10, 10 - b, PAL.gras[2]); P.rect(3, 13 + b, 2, 10 - b, PAL.gras[1]); P.rect(11, 13 + b, 2, 10 - b, PAL.gras[3]);   // rocken
  P.rect(7, 14 + b, 1, 8, PAL.gras[4]); P.px(5, 17 + b, PAL.gul[1]); P.px(9, 17 + b, PAL.gul[1]);
  P.rect(1, 14 + b, 2, 6, PAL.gras[2]); P.rect(13, 14 + b, 2, 6, PAL.gras[3]); P.rect(1, 20 + b, 2, 2, hud[1]); P.rect(13, 20 + b, 2, 2, hud[1]);
  P.ellips(8, 8 + b, 4, 4, hud[1]); P.rect(5, 6 + b, 3, 2, hud[0]);   // huvudet
  P.px(6, 9 + b, PAL.kontur); P.px(10, 9 + b, PAL.kontur); P.px(5, 10 + b, 0xf4a8a0); P.px(11, 10 + b, 0xf4a8a0); P.px(8, 11 + b, hud[2]);
  P.rect(2, 4 + b, 13, 2, PAL.gras[3]); P.rect(4, 1 + b, 9, 4, PAL.gras[2]); P.rect(4, 1 + b, 3, 1, PAL.gras[1]); P.rect(4, 3 + b, 9, 1, PAL.jord[2]);   // hatten
  P.kontur();
});

// ---------- ikonerna 12×12 ----------
const form = (P, inside, ramp, sx = 0.55, sy = 0.8, cx = 5.5, cy = 5.5) => {
  for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) if (inside(x, y)) { const s = ((x - cx) * sx + (y - cy) * sy) / 5; P.px(x, y, ramp[s < -0.45 ? 0 : s < 0.2 ? 1 : s < 0.65 ? 2 : 3]); }
};
const inPoly = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const stjarna = (cx, cy, R1, R2) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i & 1 ? R2 : R1; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const ICON = {
  // ett riktigt hjärta (två rundade bågar, inskärning i mitten och spets nertill), inte en ädelsten (rapportens u10)
  heart: (P) => {
    const H = ['.XXX..XXX.', 'XXXXXXXXXX', 'XXXXXXXXXX', 'XXXXXXXXXX', '.XXXXXXXX.', '..XXXXXX..', '...XXXX...', '....XX....'];
    form(P, (x, y) => H[y - 2]?.[x - 1] === 'X', PAL.rod, 0.55, 0.8, 5.5, 4.5);
    P.px(2, 3, CREAM); P.px(3, 3, CREAM); P.px(2, 4, CREAM); P.px(3, 2, PAL.rod[0]); P.px(7, 2, PAL.rod[0]); P.px(8, 2, PAL.rod[0]);
  },
  coin: (P) => { form(P, (x, y) => Math.hypot(x - 5.5, y - 5.5) <= 4.8, PAL.gul); P.ram(4, 3, 4, 6, PAL.gul[2]); P.rect(5, 4, 2, 4, PAL.gul[0]); P.px(3, 3, CREAM); },
  feather: (P) => {
    form(P, (x, y) => { const t = (x - y + 1) / 2, u = (x + y - 11) / 2; void t; const along = (x - 1) * 0.6 - (y - 10) * 0.8; return along > 1 && along < 11 && Math.abs((x - 1) * 0.8 + (y - 10) * 0.6) < (along < 6 ? along * 0.55 : (11 - along) * 0.7) && u > -9; }, [0xfff8ec, 0xf0e4cc, 0xd8c8ac, 0xb0a088], 0.3, 0.9);
    P.linje(1, 10, 8, 1, PAL.jord[2]); P.px(1, 11, PAL.jord[3]); P.px(0, 11, PAL.jord[3]); P.px(5, 4, 0x7ec4d8); P.px(6, 3, 0x7ec4d8);
  },
  star: (P) => { const s = stjarna(5.5, 6, 5.6, 2.4); form(P, (x, y) => inPoly(s, x + 0.5, y + 0.5), PAL.gul); P.px(5, 2, CREAM); P.px(4, 4, PAL.gul[0]); },
  star0: (P) => { const s = stjarna(5.5, 6, 5.6, 2.4); form(P, (x, y) => inPoly(s, x + 0.5, y + 0.5), [0xb0a898, 0x8a8278, 0x645e58, 0x544e48]); },
  gear: (P) => { form(P, (x, y) => { const d = Math.hypot(x - 5.5, y - 5.5), a = Math.atan2(y - 5.5, x - 5.5); return d <= 3.6 || (d <= 5.2 && Math.cos(a * 8) > 0.3); }, PAL.sten); P.rect(5, 5, 2, 2, -1); P.del(5, 5); P.del(6, 5); P.del(5, 6); P.del(6, 6); },
  shop: (P) => { form(P, (x, y) => y >= 5 && y <= 10 && x >= 1 + (y > 9 ? 1 : 0) && x <= 10 - (y > 9 ? 1 : 0), PAL.tra); for (let x = 2; x <= 9; x += 2) P.linje(x, 6, x, 9, PAL.tra[3]); P.linje(3, 5, 4, 1, PAL.tra[3]); P.linje(8, 5, 7, 1, PAL.tra[3]); P.linje(4, 1, 7, 1, PAL.tra[3]); P.rect(1, 5, 10, 1, PAL.tra[0]); },
  gift: (P) => { form(P, (x, y) => y >= 4 && y <= 10 && x >= 1 && x <= 10, PAL.rod); P.rect(1, 4, 10, 2, PAL.rod[1]); P.rect(5, 4, 2, 7, PAL.gul[1]); P.rect(1, 5, 10, 1, PAL.gul[2]); P.px(3, 2, PAL.gul[1]); P.px(4, 3, PAL.gul[1]); P.px(8, 2, PAL.gul[1]); P.px(7, 3, PAL.gul[1]); P.px(5, 3, PAL.gul[0]); P.px(6, 3, PAL.gul[0]); },
  map: (P) => { form(P, (x, y) => x >= 1 && x <= 10 && y >= 2 && y <= 9, PAL.papper); P.linje(4, 2, 4, 9, PAL.papper[3]); P.linje(7, 2, 7, 9, PAL.papper[3]); P.px(2, 7, PAL.rod[1]); P.px(3, 6, PAL.rod[1]); P.px(5, 5, PAL.rod[1]); P.px(6, 6, PAL.rod[1]); P.px(8, 4, PAL.rod[2]); P.px(9, 3, PAL.rod[2]); P.px(9, 5, PAL.rod[2]); P.px(8, 3, PAL.rod[2]); P.px(8, 5, PAL.rod[2]); },
  duck: (P) => { form(P, (x, y) => ((x - 4.5) / 4.6) ** 2 + ((y - 7.5) / 3) ** 2 <= 1 || Math.hypot(x - 7, y - 3.5) <= 2.6 || (x <= 1 && y >= 5 && y <= 6), PAL.gul); P.rect(9, 3, 3, 1, 0xf08a28); P.px(9, 4, 0xc8621f); P.px(10, 4, 0xc8621f); P.px(7, 2, PAL.kontur); P.px(3, 7, PAL.gul[2]); P.px(4, 8, PAL.gul[2]); P.px(5, 8, PAL.gul[2]); P.px(6, 2, CREAM); },
  lock: (P) => { P.ram(3, 1, 6, 6, PAL.sten[2]); P.ram(4, 2, 4, 5, PAL.sten[1]); form(P, (x, y) => x >= 2 && x <= 9 && y >= 5 && y <= 10, PAL.gul); P.rect(5, 7, 2, 2, PAL.gul[3]); },
  bomb: (P) => { form(P, (x, y) => Math.hypot(x - 5, y - 6.5) <= 4.4, [0x8c6a5c, 0x5e4038, 0x46302a, 0x342220]); P.rect(7, 1, 2, 2, PAL.sten[2]); P.px(9, 0, PAL.gul[1]); P.px(10, 1, PAL.rod[1]); P.px(3, 4, 0xb89a8c); },
  regn: (P) => { for (let i = 0; i < 4; i++) for (let a = 0; a <= 32; a++) { const t = Math.PI * a / 32, r = 5.2 - i; P.px(Math.round(5.5 + Math.cos(t) * r), Math.round(9 - Math.sin(t) * r), RAMP[[0, 1, 3, 2][i]][1]); } },
  aim: (P) => { for (let a = 0; a < 40; a++) { const t = a / 40 * Math.PI * 2; P.px(Math.round(5.5 + Math.cos(t) * 4), Math.round(5.5 + Math.sin(t) * 4), PAL.rod[1]); } P.linje(5, 0, 5, 3, PAL.rod[2]); P.linje(5, 8, 5, 11, PAL.rod[2]); P.linje(0, 5, 3, 5, PAL.rod[2]); P.linje(8, 5, 11, 5, PAL.rod[2]); P.px(5, 5, PAL.rod[1]); },
  pause: (P) => { form(P, (x, y) => (x >= 2 && x <= 4 || x >= 7 && x <= 9) && y >= 1 && y <= 10, PAL.papper); },
  close: (P) => { for (let i = 1; i <= 9; i++) { P.rect(i, i, 2, 2, CREAM); P.rect(10 - i, i, 2, 2, CREAM); } },
  note: (P) => { form(P, (x, y) => Math.hypot(x - 3.5, y - 8.5) <= 2.2 || (x >= 5 && x <= 5 && y >= 1 && y <= 8) || (y >= 1 && y <= 2 && x >= 5 && x <= 9), PAL.papper); },
  sound: (P) => { form(P, (x, y) => (x >= 1 && x <= 3 && y >= 4 && y <= 7) || (x >= 3 && x <= 6 && Math.abs(y - 5.5) <= x - 1.5), PAL.papper); P.px(8, 3, PAL.papper[1]); P.px(9, 5, PAL.papper[1]); P.px(9, 6, PAL.papper[1]); P.px(8, 8, PAL.papper[1]); },
  check: (P) => { for (let i = 0; i < 4; i++) P.rect(1 + i, 5 + i, 2, 2, PAL.gras[1]); for (let i = 0; i < 6; i++) P.rect(4 + i, 8 - i, 2, 2, PAL.gras[1]); },
  play: (P) => { form(P, (x, y) => x >= 2 && Math.abs(y - 5.5) <= (10 - x) * 0.65, PAL.papper); },
  clock: (P) => { form(P, (x, y) => Math.hypot(x - 5.5, y - 5.5) <= 5, PAL.papper); P.linje(5, 5, 5, 2, PAL.jord[3]); P.linje(5, 5, 8, 5, PAL.jord[3]); },
  globe: (P) => { form(P, (x, y) => Math.hypot(x - 5.5, y - 5.5) <= 5, PAL.vatten); P.rect(3, 3, 3, 2, PAL.gras[1]); P.rect(6, 6, 3, 3, PAL.gras[1]); P.px(4, 5, PAL.gras[2]); },
  more: (P) => { form(P, (x, y) => (x <= 4 || x >= 7) && (y <= 4 || y >= 7) && x >= 1 && x <= 10 && y >= 1 && y <= 10, PAL.vatten); },
  book: (P) => { form(P, (x, y) => x >= 1 && x <= 10 && y >= 1 && y <= 10, PAL.rod); P.rect(2, 2, 1, 8, PAL.rod[3]); P.rect(4, 3, 5, 3, PAL.papper[0]); P.rect(9, 1, 1, 10, PAL.papper[1]); },
  // s5/s8: pilarna mellan stränderna och snöflingan på vinterknappen
  vanster: (P) => { form(P, (x, y) => x >= 2 && x <= 8 && Math.abs(y - 5.5) <= x - 1.5, PAL.papper, -0.2, 0.8); },
  hoger: (P) => { form(P, (x, y) => x >= 3 && x <= 9 && Math.abs(y - 5.5) <= 9.5 - x, PAL.papper, 0.2, 0.8); },
  sno: (P) => {
    for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; for (let k = -5; k <= 5; k++) P.px(Math.round(5.5 + Math.cos(a) * k), Math.round(5.5 + Math.sin(a) * k), Math.abs(k) > 3 ? PAL.bla[0] : 0xfff8ec); }
    for (const [x, y] of [[2, 3], [9, 3], [2, 8], [9, 8], [5, 1], [6, 10]]) P.px(x, y, PAL.bla[0]);
    P.rect(5, 5, 2, 2, PAL.bla[1]);
  },
  arrow: (P) => { form(P, (x, y) => (y <= 5 && x >= 4 && x <= 7) || (y > 5 && Math.abs(x - 5.5) <= 11 - y), PAL.gul); },
};
export const icon = (n) => bild('ikon:' + n, 12, 12, (P) => { (ICON[n] || ICON.star0)(P); P.kontur(); });
export const bigStar = (on) => bild('stj:' + on, 22, 22, (P) => {
  const s = stjarna(10.5, 11.5, 10, 4.4);
  for (let y = 0; y < 22; y++) for (let x = 0; x < 22; x++) if (inPoly(s, x + 0.5, y + 0.5)) { const v = ((x - 10.5) * 0.55 + (y - 11) * 0.8) / 9, r = on ? PAL.gul : [0xc8c0b0, 0xa8a090, 0x8a8278, 0x645e58]; P.px(x, y, r[v < -0.45 ? 0 : v < 0.2 ? 1 : v < 0.65 ? 2 : 3]); }
  if (on) { P.px(10, 4, CREAM); P.px(9, 6, CREAM); P.px(10, 5, CREAM); }
  P.kontur();
});
// handen som pekar (guiden): fingret uppåt
export const hand = () => bild('hand', 14, 17, (P) => {
  const h = PAL.hud[0];
  P.rect(5, 0, 3, 8, h[1]); P.rect(5, 0, 1, 8, h[0]);
  P.rect(2, 7, 10, 7, h[1]); P.rect(2, 7, 2, 7, h[0]); P.rect(10, 7, 2, 7, h[2]); P.px(8, 7, h[2]); P.px(10, 6, h[1]); P.px(8, 6, h[1]);
  P.rect(3, 14, 8, 3, PAL.bla[2]); P.rect(3, 14, 8, 1, PAL.bla[1]);
  P.kontur();
});
// små puffar och fjädrar för effekterna
export const puff = (c) => bild('puff:' + c, 5, 5, (P) => { P.rect(1, 0, 3, 5, c); P.rect(0, 1, 5, 3, c); P.px(1, 1, mix(c, 0xffffff, 0.5)); });
export const sparkle = () => bild('glitter', 5, 5, (P) => { P.rect(2, 0, 1, 5, CREAM); P.rect(0, 2, 5, 1, CREAM); P.px(2, 2, PAL.gul[0]); });
export const dark = (c, f = 0.6) => mul(c, f);
