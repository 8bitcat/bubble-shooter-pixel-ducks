// Dammens gränssnitt i canvas: pergamentrutor med träskylt, knappar som plattor med en läpp som försvinner när man
// trycker, mätare och ikonknappar med text under (K3). Allt ritas om varje bildruta i hela bildpunkter.
// Tryckytor registreras medan rutan ritas; den översta som träffas vinner.
import { text, tw, para, paraH, lineH, wrap } from './font.js';
import { icon } from './gfx.js';
import { css, PAL, mix } from './px.js';
import { sfx } from './sfx.js';

export const V = { W: 195, H: 422, S: 6, safeT: 0, safeB: 0, t: 0, M: 0 };
const c = (n) => css(n);
export const K = {
  ink: '#2a1c1e', brun: '#5a3a26', brun2: '#7c4a2a', cream: '#fff8ec', papper: c(PAL.papper[1]), papper0: c(PAL.papper[0]), papper2: c(PAL.papper[2]), papper3: c(PAL.papper[3]), papper4: c(PAL.papper[4]),
  gul: c(PAL.gul[1]), gul2: c(PAL.gul[2]), rod: c(PAL.rod[1]), rod2: c(PAL.rod[2]), gron: c(PAL.gras[1]), gron2: c(PAL.gras[3]),
  vatten: c(PAL.vatten[2]), vatten2: c(PAL.vatten[3]), vatten3: c(PAL.vatten[4]), himmel: c(PAL.vatten[0]), sten: c(PAL.sten[2]), gra: '#8a8278',
};

// ---------- tryck ----------
let areas = [], held = null;
export const hits = {
  begin() { areas = []; },
  add(x, y, w, h, f, o = {}) { areas.push({ x, y, w, h, f, o }); },
  block(x = 0, y = -50, w = 999, h = 2000) { areas.push({ x, y, w, h, f: null, o: { block: true } }); },
  top(px, py) { for (let i = areas.length - 1; i >= 0; i--) { const a = areas[i]; if (px >= a.x && px < a.x + a.w && py >= a.y && py < a.y + a.h) return a; } return null; },
  down(px, py) { held = this.top(px, py); return held; },
  // ytorna skapas på nytt varje bildruta: samma knapp = samma läge och storlek (±2 för små rörelser), inte samma objekt.
  // Med === gick bara tryck kortare än en bildruta fram, och ett riktigt fingertryck är 50–150 ms (rapporten 22 dec).
  up(px, py) { const a = this.top(px, py); const h = held; held = null; if (a && h && a.f && Math.abs(a.x - h.x) <= 2 && Math.abs(a.y - h.y) <= 2 && a.w === h.w && a.h === h.h) { if (a.o.sound !== false) sfx(a.o.sound || 'klick'); a.f(px, py); return true; } return !!a; },
  cancel() { held = null; },
  isHeld: (x, y, w, h) => !!held && held.x <= x && held.y <= y && held.x + held.w >= x + w && held.y + held.h >= y + h,
  list: () => areas.slice(),
};

// ---------- rutor ----------
export function dim(ctx, a = 0.55) { ctx.fillStyle = `rgba(42,28,30,${a})`; ctx.fillRect(-10 - V.M, -60, V.W + 20 + 2 * V.M, V.H + 120); }
// pergamentruta med hörnprydnader; titel på en träskylt överst. Ger den inre ytan.
export function panel(ctx, x, y, w, h, title, onClose) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const f = (col, a, b, c0, d) => { ctx.fillStyle = col; ctx.fillRect(a, b, c0, d); };
  f('rgba(30,26,20,0.3)', x + 2, y + h, w - 3, 3);   // skugga
  f(K.ink, x + 1, y - 1, w - 2, h + 2); f(K.ink, x - 1, y + 1, w + 2, h - 2); f(K.ink, x, y, w, h);
  // träram: ljus överkant och vänsterkant, mörk nederkant
  f(c(PAL.tra[2]), x, y + 1, w, h - 2); f(c(PAL.tra[2]), x + 1, y, w - 2, h); f(c(PAL.tra[0]), x + 1, y, w - 2, 1); f(c(PAL.tra[1]), x, y + 1, 1, h - 3); f(c(PAL.tra[3]), x + 1, y + h - 1, w - 2, 1); f(c(PAL.tra[3]), x + w - 1, y + 2, 1, h - 3);
  // pergamentet med en tunn linje innanför och hörnprydnader
  f(K.papper, x + 1, y + 1, w - 2, h - 2); f(K.papper0, x + 1, y + 1, w - 2, 1); f(K.papper0, x + 1, y + 1, 1, h - 3); f(K.papper3, x + 1, y + h - 3, w - 2, 2); f(K.papper2, x + w - 2, y + 2, 1, h - 4);
  const L = K.papper2; f(L, x + 7, y + 3, w - 14, 1); f(L, x + 7, y + h - 6, w - 14, 1); f(L, x + 3, y + 7, 1, h - 16); f(L, x + w - 5, y + 7, 1, h - 16);
  for (const [px, py, sx, sy] of [[x + 3, y + 3, 1, 1], [x + w - 5, y + 3, -1, 1], [x + 3, y + h - 6, 1, -1], [x + w - 5, y + h - 6, -1, -1]]) { f(K.papper4, px - (sx < 0 ? 1 : 0), py - (sy < 0 ? 1 : 0), 2, 2); f(K.papper3, px + sx * 3, py, 1, 1); f(K.papper3, px, py + sy * 3, 1, 1); f(K.papper3, px + sx * 2, py + sy * 2, 1, 1); }
  hits.add(x, y, w, h, null, { block: true });
  let top = y + 8;
  if (title) {
    const bw = Math.min(w - 20, tw(title, { bold: true }) + 22), bx = x + ((w - bw) >> 1), by = y - 9;
    plank(ctx, bx, by, bw, 18);
    text(ctx, title, x + w / 2, by + 6, { align: 'center', bold: true, color: K.cream, shadow: K.ink });
    top = y + 15;
  }
  if (onClose) closeBtn(ctx, x + w - 22, y - 8, onClose);
  return { x: x + 8, y: top, w: w - 16, h: y + h - top - 8 };
}
// träskylt (bräda med fogar och spikar)
export function plank(ctx, x, y, w, h, ramp) {
  const T = (ramp || PAL.tra).map(c), f = (col, a, b, c0, d) => { ctx.fillStyle = col; ctx.fillRect(a, b, c0, d); }, m = y + (h >> 1);
  x = Math.round(x); f(K.ink, x + 1, y, w - 2, h); f(K.ink, x, y + 1, w, h - 2);
  f(T[1], x + 1, y + 1, w - 2, h - 2); f(T[0], x + 1, y + 1, w - 2, 1); f(T[2], x + 1, y + h - 3, w - 2, 1); f(T[3], x + 1, y + h - 2, w - 2, 1); f(T[0], x + 1, y + 2, 1, h - 5); f(T[2], x + w - 2, y + 2, 1, h - 4);
  if (h >= 16 && !ramp) { f(T[2], x + 1, m, w - 2, 1); f(T[0], x + 1, m + 1, w - 2, 1); for (let i = 0; i < w - 16; i += 13) { f(T[2], x + 8 + i, y + 3 + (i % 3), 5, 1); f(T[2], x + 4 + i, m + 3 + (i % 2), 4, 1); } }   // skarven och ådringen
  for (const nx of [x + 3, x + w - 5]) { f(K.sten, nx, y + 3, 2, 2); f(c(PAL.sten[0]), nx, y + 3, 1, 1); if (h >= 16) { f(K.sten, nx, y + h - 6, 2, 2); f(c(PAL.sten[0]), nx, y + h - 6, 1, 1); } }
}
// knappar: gron (Spela), gul (köp), tra, bla, rod, papper
const STIL = {
  gron: [PAL.gras[0], PAL.gras[1], PAL.gras[3], '#fff8ec', '#2f5c28'], gul: [PAL.gul[0], PAL.gul[1], PAL.gul[3], '#2a1c1e', null],
  tra: [PAL.tra[0], PAL.tra[1], PAL.tra[3], '#fff8ec', '#56321e'], bla: [PAL.vatten[1], PAL.vatten[2], PAL.vatten[4], '#fff8ec', '#1e4c84'],
  rod: [PAL.rod[0], PAL.rod[1], PAL.rod[3], '#fff8ec', '#8c2636'], papper: [PAL.papper[0], PAL.papper[1], PAL.papper[3], '#2a1c1e', null],
  gra: [PAL.sten[1], PAL.sten[2], PAL.sten[3], '#f0e4cc', '#443e3c'],
};
// button(ctx, x, y, w, h, etikett, onTap, { stil, ikon, sub, disabled, dot, sound, onDisabled, pulse })
// kortar en text med … så att den får plats på bredden w
export const fit = (s, w, o) => { if (tw(s, o) <= w) return s; while (s.length > 1 && tw(s + '…', o) > w) s = s.slice(0, -1); return s.trimEnd() + '…'; };
export function button(ctx, x, y, w, h, label, onTap, o = {}) {
  x = Math.round(x); y = Math.round(y);
  const [ljus, bas, mork, ink, skugga] = STIL[o.disabled ? 'gra' : o.stil || 'tra'];
  const ex = Math.max(0, Math.ceil((22 - h) / 2));   // tryckytan minst 22 bildpunkter (44 pt) hög
  const down = onTap && hits.isHeld(x, y - ex, w, h + 2 * ex), d = down ? 2 : 0;
  const L = c(ljus), B = c(bas), M = c(mork);
  // plattan har två bildpunkters rundade hörn, en ljus kant, ett svagt sken på övre halvan och en läpp som trycks in
  const f = (col, a, b, c0, e) => { ctx.fillStyle = col; ctx.fillRect(a, b, c0, e); }, yd = y + d, hd = h - d, lapp = down ? 1 : 3;
  f(K.ink, x + 2, yd, w - 4, hd); f(K.ink, x, yd + 2, w, hd - 4); f(K.ink, x + 1, yd + 1, w - 2, hd - 2);
  f(M, x + 2, yd + 1, w - 4, hd - 2); f(M, x + 1, yd + 2, w - 2, hd - 4);
  f(B, x + 2, yd + 1, w - 4, hd - 2 - lapp); f(B, x + 1, yd + 2, w - 2, hd - 4 - lapp);
  f(c(mix(bas, ljus, 0.35)), x + 1, yd + 3, w - 2, Math.max(1, (hd >> 1) - 4)); f(L, x + 2, yd + 1, w - 4, 1); f(L, x + 1, yd + 2, 1, hd - 5 - lapp); f(L, x + 3, yd + 2, 3, 1); f(c(mix(bas, mork, 0.45)), x + 2, yd + hd - 2 - lapp, w - 4, 1);
  if (o.pulse) { const a = 0.25 + 0.25 * Math.sin(V.t * 6); ctx.fillStyle = `rgba(255,248,236,${a})`; ctx.fillRect(x + 1, y + 1 + d, w - 2, h - 5); }
  const iw = o.ikon ? 12 + (label ? 3 : 0) : 0, lw = label ? tw(label, { bold: true }) : 0;
  let pen = x + Math.round((w - iw - lw) / 2);
  const mid = y + d + Math.round((h - 3) / 2) - (o.sub ? 5 : 0);
  if (o.ikon) { ctx.drawImage(icon(o.ikon), pen, mid - 6); pen += iw; }
  if (label) text(ctx, label, pen, mid - 3, { bold: true, color: ink, shadow: skugga || undefined });
  if (o.sub) text(ctx, o.sub, x + w / 2, mid + 8, { align: 'center', color: ink });
  if (o.dot) reddot(ctx, x + w - 4, y - 2);
  if (onTap) {
    hits.add(x, y - ex, w, h + 2 * ex, () => { if (o.disabled) { o.onDisabled?.(); sfx('fel'); return; } onTap(); }, { sound: o.disabled ? false : o.sound });
  }
}
export function reddot(ctx, x, y) { ctx.fillStyle = K.ink; ctx.fillRect(x - 1, y, 7, 5); ctx.fillRect(x, y - 1, 5, 7); ctx.fillStyle = K.rod; ctx.fillRect(x, y, 5, 5); ctx.fillStyle = '#ff9a84'; ctx.fillRect(x + 1, y + 1, 1, 1); }
// rund ikonknapp med ett ord under (K3): 24×24 + text, tryckytan täcker båda
export function iconButton(ctx, x, y, ikon, label, onTap, o = {}) {
  x = Math.round(x); y = Math.round(y);
  const down = hits.isHeld(x - 4, y - 2, 32, 37), d = down ? 1 : 0;
  ctx.fillStyle = K.ink; ctx.fillRect(x + 2, y + d, 20, 24); ctx.fillRect(x, y + 2 + d, 24, 20); ctx.fillRect(x + 1, y + 1 + d, 22, 22);
  const st = STIL[o.stil || 'papper'];
  const f = (n, a, b, w, h) => { ctx.fillStyle = c(n); ctx.fillRect(a, b, w, h); };
  f(st[2], x + 2, y + 1 + d, 20, 22); f(st[2], x + 1, y + 2 + d, 22, 20);
  f(st[1], x + 2, y + 1 + d, 20, 20 - d); f(st[1], x + 1, y + 2 + d, 22, 18 - d);
  f(mix(st[1], st[0], 0.6), x + 3, y + 3 + d, 18, 8); f(st[0], x + 2, y + 1 + d, 20, 1); f(st[0], x + 1, y + 2 + d, 1, 17);
  f(mix(st[1], st[2], 0.45), x + 3, y + 19 + d, 18, 1); f(mix(st[1], st[2], 0.45), x + 21, y + 4 + d, 1, 15);
  for (const [a, b] of [[3, 3], [20, 3], [3, 18], [20, 18]]) f(mix(st[1], st[2], 0.7), x + a, y + b + d, 1, 1);
  ctx.drawImage(icon(ikon), x + 6, y + 5 + d);
  // ordet hålls innanför skärmens kanter («Duraklat» på turkiska under pausknappen skars av)
  if (label) text(ctx, label, Math.max(Math.ceil(tw(label) / 2) + 2, Math.min(V.W - Math.ceil(tw(label) / 2) - 2, x + 12)), y + 27, { align: 'center', color: o.color || K.cream, outline: o.outline === undefined ? K.ink : o.outline });
  if (o.dot) reddot(ctx, x + 19, y - 1);
  if (o.badge != null) { const s = String(o.badge), bw = tw(s) + 5; ctx.fillStyle = K.ink; ctx.fillRect(x + 24 - bw + 2, y + 15, bw, 10); ctx.fillStyle = K.rod2; ctx.fillRect(x + 25 - bw + 2, y + 16, bw - 2, 8); text(ctx, s, x + 26 - bw / 2, y + 17, { align: 'center', color: K.cream }); }
  if (onTap) hits.add(x - 4, y - 2, 32, 37, onTap, { sound: o.sound });
}
export function closeBtn(ctx, x, y, onTap) {
  x = Math.round(x); y = Math.round(y);
  ctx.fillStyle = K.ink; ctx.fillRect(x + 2, y, 16, 20); ctx.fillRect(x, y + 2, 20, 16); ctx.fillRect(x + 1, y + 1, 18, 18);
  ctx.fillStyle = c(PAL.rod[2]); ctx.fillRect(x + 1, y + 2, 18, 16); ctx.fillRect(x + 2, y + 1, 16, 18);
  ctx.fillStyle = c(PAL.rod[1]); ctx.fillRect(x + 2, y + 1, 16, 15); ctx.fillRect(x + 1, y + 2, 18, 13);
  ctx.fillStyle = c(PAL.rod[0]); ctx.fillRect(x + 2, y + 1, 16, 1); ctx.fillRect(x + 1, y + 2, 1, 12);
  ctx.drawImage(icon('close'), x + 4, y + 3);
  hits.add(x - 2, y - 2, 24, 24, onTap, { sound: 'stang' });   // 24 bildpunkter = 48 pt
}
// mätare: tråg och fyllning
export function bar(ctx, x, y, w, v, h = 8, fill = K.gul) {
  x = Math.round(x); y = Math.round(y);
  ctx.fillStyle = K.ink; ctx.fillRect(x + 1, y, w - 2, h); ctx.fillRect(x, y + 1, w, h - 2);
  ctx.fillStyle = '#5a3a26'; ctx.fillRect(x + 1, y + 1, w - 2, h - 2); ctx.fillStyle = '#7c4a2a'; ctx.fillRect(x + 1, y + 2, w - 2, h - 3);
  const fw = Math.round((w - 2) * Math.max(0, Math.min(1, v)));
  if (fw > 0) { ctx.fillStyle = fill; ctx.fillRect(x + 1, y + 1, fw, h - 2); ctx.fillStyle = 'rgba(255,248,236,0.55)'; ctx.fillRect(x + 1, y + 1, fw, 1); ctx.fillStyle = 'rgba(120,60,20,0.35)'; ctx.fillRect(x + 1, y + h - 2, fw, 1); ctx.fillStyle = 'rgba(120,60,20,0.18)'; for (let i = 9; i < fw - 1; i += 10) ctx.fillRect(x + 1 + i, y + 2, 1, h - 4); }
}
// en räknare i HUD:en: ikon + tal på en liten bräda (trycket öppnar t.ex. butiken)
export function counter(ctx, x, y, ikon, val, onTap, o = {}) {
  const s = String(val), w = Math.max(o.minW || 30, tw(s, { bold: true }) + 22);
  const f = (col, a, b, c0, d) => { ctx.fillStyle = col; ctx.fillRect(a, b, c0, d); };
  f('rgba(30,26,20,0.3)', x + 7, y + 16, w - 8, 2); f(K.ink, x + 6, y + 1, w - 7, 15); f(K.ink, x + 5, y + 2, w - 5, 13);
  f('#6a4430', x + 6, y + 2, w - 7, 13); f('#8a5c3c', x + 6, y + 2, w - 7, 1); f('#4a2e22', x + 6, y + 13, w - 7, 2); f('#5c3a2a', x + 16, y + 10, w - 20, 1);
  f(K.ink, x, y + 3, 12, 11); f(K.ink, x + 1, y + 2, 10, 13); f('#4a2e22', x + 1, y + 3, 10, 11);   // brickan bakom ikonen
  ctx.drawImage(icon(ikon), x, y + 2 + (o.bump || 0));   // bump: ikonen och talet studsar (räknas upp)
  text(ctx, s, x + 15, y + 5 + (o.bump || 0), { bold: true, color: K.cream });
  if (o.plus) { f(K.ink, x + w - 11, y + 2, 11, 13); f(K.gron2, x + w - 10, y + 3, 9, 11); f(K.gron, x + w - 10, y + 3, 9, 8); f(c(PAL.gras[0]), x + w - 10, y + 3, 9, 1); text(ctx, '+', x + w - 5, y + 5, { align: 'center', bold: true, color: K.cream }); }
  if (onTap) hits.add(x - 2, y - 4, w + 4, 24, onTap);
  return w;
}
export { text, tw, para, paraH, lineH, wrap };
