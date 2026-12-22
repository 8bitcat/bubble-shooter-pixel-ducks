// Rutorna för metaspelet (meta.js): Stjärnkistan. Läggs in i dialogs.js kö med metaRutor(G, D, R, close).
import { V, K, panel, button, bar, text, tw, para, paraH, fit } from './ui.js';
import { icon, duckling } from './gfx.js';
import { VIK } from './levels.js';
import { hits, reddot } from './ui.js';
import { save, persist } from './save.js';
import { sfx } from './sfx.js';
import { fx } from './fx.js';
import { t } from './i18n.js';
import { KISTA_MAL, kistaFull, kistaVisat, kistaGava, oppnaKista, kistaBild, SIDOR, bokAntal, bokRedo, bokHamta, bokSett, ankSkugga, jaktOppen, jaktDagar, ritaGuldbubbla } from './meta.js';
import { tn } from './i18n.js';

// en belöning som ikoner med antal på en rad, centrerad kring mx
const gavaDelar = (g) => [g.coins && ['coin', t('{0}', g.coins)], g.bomb && ['bomb', '×' + g.bomb], g.regn && ['regn', '×' + g.regn], g.sikte && ['aim', '×' + g.sikte]].filter(Boolean);
export function ritaGava(ctx, g, mx, y, o = {}) {
  const d = gavaDelar(g), w = d.reduce((s, [, s0]) => s + 14 + tw(s0, { bold: true }) + 6, -6);
  let x = Math.round(o.left ? mx : mx - w / 2);
  for (const [ik, s] of d) { ctx.drawImage(icon(ik), x, y); text(ctx, s, x + 14, y + 3, { bold: true, color: o.color || K.ink }); x += 14 + tw(s, { bold: true }) + 6; }
  return w;
}
// belöningen flyger från (x, y) till mynträknaren eller ner mot hjälpmedlen
export function flygGava(g, from) {
  if (g.coins) for (let i = 0; i < 5; i++) fx.fly({ ikon: 'coin', from, to: [V.W - 50, V.safeT + 12], dur: 0.7, delay: 0.1 + i * 0.06, onArrive: () => sfx('mynt') });
  for (const b of ['bomb', 'regn', 'sikte']) if (g[b]) fx.fly({ ikon: b === 'sikte' ? 'aim' : b, from, to: [V.W / 2, V.H - 40], dur: 0.8, onArrive: () => sfx('stjarna', 1) });
}

// rasernas namn och var de finns (texterna står här så att tools/sprak.mjs hittar nycklarna)
export const rasNamn = (ras) => ({ gul: t('Gul ankunge'), grasand: t('Gräsand'), mandarin: t('Mandarinand'), ejder: t('Ejder'), guld: t('Guldunge') }[ras] || ras);
const rasVar = (s) => (s.ras === 'guld' ? t('Veckans ankjakt') : s.vikar.length > 1 ? t('{0} och {1}', t(VIK[s.vikar[0]].namn), t(VIK[s.vikar[1]].namn)) : t(VIK[s.vikar[0]].namn));

export function metaRutor(G, D, R, close) {
  // ---------- s1 Stjärnkistan ----------
  R.kista = (ctx) => {
    const a = D.arg || (D.arg = {});
    const w = Math.min(176, V.W - 16), full = kistaFull(), info = t('Varje ny stjärna läggs i kistan. Vid {0} öppnas den.', KISTA_MAL), ih = paraH(info, w - 16);
    const h = 112 + ih, x = (V.W - w) / 2, y = Math.max(V.safeT + 22, (V.H - h) / 2);
    const p = panel(ctx, x, y, w, h, t('Stjärnkistan'), a.g ? null : () => close());
    // kistan skakar när den är full, och öppnas med glitter
    const skak = full && !a.g ? Math.round(Math.sin(V.t * 18) * (Math.sin(V.t * 2.5) > 0.5 ? 1 : 0)) : 0;
    ctx.drawImage(kistaBild(a.g ? 1 : 0), Math.round(x + w / 2 - 9) + skak, p.y - 2);
    const by = p.y + 18;
    ctx.drawImage(icon('star'), p.x, by - 2);
    const v = a.g ? KISTA_MAL : kistaVisat(), s = `${v}/${KISTA_MAL}`, sw = tw(s, { bold: true });
    bar(ctx, p.x + 14, by, p.w - 18 - sw, v / KISTA_MAL, 8, K.gul);
    text(ctx, s, p.x + p.w, by, { align: 'right', bold: true, color: K.ink });
    para(ctx, info, p.x, by + 14, p.w, { align: 'center', color: K.brun2 });
    const gy = by + 18 + ih;
    if (a.g) {
      text(ctx, t('Du fick:'), x + w / 2, gy, { align: 'center', color: K.ink });
      ritaGava(ctx, a.g, x + w / 2, gy + 11);
      button(ctx, x + 12, y + h - 32, w - 24, 24, t('Toppen!'), () => close(), { stil: 'gron' });
    } else {
      text(ctx, t('I kistan:'), x + w / 2, gy, { align: 'center', color: K.ink });
      ritaGava(ctx, kistaGava(), x + w / 2, gy + 11, { color: K.brun2 });
      if (full) button(ctx, x + 12, y + h - 32, w - 24, 24, t('Öppna'), () => {
        const g = oppnaKista(); if (!g) return;
        a.g = g; sfx('vinst'); fx.glitter(x + w / 2, p.y + 4, 10); fx.confetti(V.W, V.H * 0.5);
        flygGava(g, [x + w / 2, p.y + 6]); G.st8('kista_oppnad', { plats: 'kista' + save.kistor });
      }, { stil: 'gron', pulse: true });
      else button(ctx, x + 12, y + h - 30, w - 24, 22, fit(t('Spela för fler stjärnor'), w - 30, { bold: true }), () => close(), { stil: 'tra' });
    }
    G.targets.kistaOppna = [x + 12, y + h - 32, w - 24, 24];
  };

  // ---------- s4 Ankboken: fem sidor (flikar med ankungen), en plats per räddad anka och en belöning per full sida ----------
  R.ankbok = (ctx) => {
    const a = D.arg || (D.arg = {});
    a.sida ??= Math.max(0, SIDOR.findIndex(bokRedo) >= 0 ? SIDOR.findIndex(bokRedo) : SIDOR.findIndex((s) => s.vikar.includes(Math.min(4, Math.floor((save.lvl - 1) / 40)))));
    const COLS = 6, RADER = 5, CH = 17, w = Math.min(200, V.W - 6), h = 40 + 24 + 26 + RADER * CH + 44, x = (V.W - w) / 2, y = Math.max(V.safeT + 22, (V.H - h) / 2);
    const p = panel(ctx, x, y, w, h, t('Ankboken'), () => close());
    const tabW = Math.floor(p.w / SIDOR.length);
    SIDOR.forEach((s, i) => {
      const tx = p.x + i * tabW, har = (save.raser[s.ras] || 0) > 0;
      button(ctx, tx, p.y, tabW - 2, 22, '', () => { a.sida = i; a.g = null; }, { stil: a.sida === i ? 'gul' : har ? 'papper' : 'gra', sound: 'klick' });
      const im = duckling(0, 0, s.ras), d = hits.isHeld(tx, p.y - 1, tabW - 2, 24) ? 2 : 0;
      ctx.drawImage(har ? im : ankSkugga(im), Math.round(tx + (tabW - 2 - 13) / 2), p.y + 4 + d);
      if (bokRedo(s)) reddot(ctx, tx + tabW - 7, p.y - 2);
      G.targets['bok_' + s.ras] = [tx, p.y - 1, tabW - 2, 24];
    });
    const s = SIDOR[a.sida], n = bokAntal(s), ny = p.y + 28;
    text(ctx, fit(rasNamn(s.ras), p.w - 40, { bold: true }), p.x, ny, { bold: true, color: K.ink });
    text(ctx, `${n}/${s.mal}`, p.x + p.w, ny, { align: 'right', bold: true, color: n >= s.mal ? K.gron2 : K.ink });
    text(ctx, fit(t('Finns i: {0}', rasVar(s)), p.w), p.x, ny + 12, { color: K.brun2 });
    // platserna: en ankunge per räddad, tomma platser som skuggor
    const gy = ny + 26, cols = Math.min(COLS, s.mal), cw = Math.floor(p.w / COLS), gx = Math.round(p.x + (p.w - cols * cw) / 2);
    const im = duckling(0, 0, s.ras);
    for (let i = 0; i < s.mal; i++) {
      const cx0 = gx + (i % COLS) * cw + Math.round((cw - 13) / 2), cy0 = gy + Math.floor(i / COLS) * CH + (s.mal <= COLS ? Math.round((RADER - 1) * CH / 2) : 0);
      const bob = i < n && Math.floor(V.t * 2 + i * 0.7) % 4 === 0 ? -1 : 0;
      ctx.drawImage(i < n ? im : ankSkugga(im), cx0, cy0 + bob);
    }
    if (s.ras === 'guld' && n > 0 && Math.random() < 0.06) fx.glitter(gx + Math.random() * cols * cw, gy + (RADER - 1) * CH / 2 + 4, 1);
    // belöningen för en full sida
    const ry = gy + RADER * CH + 4;
    if (a.g) ritaGava(ctx, a.g, p.x + text(ctx, t('Du fick:'), p.x, ry + 3, { color: K.ink }) + 6, ry, { left: true });
    else if (save.bok?.[s.ras]) { ctx.drawImage(icon('check'), p.x, ry); text(ctx, fit(t('Sidan är full – belöningen är hämtad.'), p.w - 15), p.x + 15, ry + 3, { color: K.gron2 }); }
    else ritaGava(ctx, s.gava, p.x + text(ctx, t('Full sida:'), p.x, ry + 3, { color: K.ink }) + 6, ry, { left: true, color: K.brun2 });
    const redo = bokRedo(s);
    button(ctx, x + 12, y + h - 30, w - 24, 22, redo ? t('Hämta') : t('Stäng'), () => {
      if (!redo) { close(); return; }
      const g = bokHamta(s); if (!g) return;
      a.g = g; sfx('vinst'); fx.confetti(V.W, V.H * 0.5); flygGava(g, [x + w / 2, gy + 30]); G.st8('ankbok_sida', { plats: s.ras });
    }, { stil: redo ? 'gron' : 'tra', pulse: redo });
    G.targets.bokKnapp = [x + 12, y + h - 30, w - 24, 22];
  };
  // ---------- s6 Veckans ankjakt ----------
  R.jakt = (ctx) => {
    const j = jaktOppen(); if (j && save.jaktSett !== j.v) { save.jaktSett = j.v; persist(); }
    const w = Math.min(176, V.W - 16), info = t('En guldunge sitter fast i taket. Rädda den så flyttar den in i dammen och Ankboken.'), ih = paraH(info, w - 16);
    const h = 104 + ih, x = (V.W - w) / 2, y = Math.max(V.safeT + 22, (V.H - h) / 2);
    const p = panel(ctx, x, y, w, h, t('Veckans ankjakt'), () => close());
    const mx = Math.round(x + w / 2);
    ritaGuldbubbla(ctx, mx - 8, p.y - 1 + (Math.floor(V.t * 2) % 2));
    if (Math.random() < 0.06) fx.glitter(mx, p.y + 6, 1);
    para(ctx, info, p.x, p.y + 20, p.w, { align: 'center', color: K.ink });
    text(ctx, j ? tn(jaktDagar(), '{0} dag kvar', '{0} dagar kvar') : t('Klar! En ny jakt kommer på måndag.'), mx, p.y + 24 + ih, { align: 'center', bold: true, color: j ? K.rod2 : K.gron2 });
    if (j) button(ctx, x + 12, y + h - 56, w - 24, 26, t('Spela'), () => close(() => G.play(j.n, { jakt: true })), { stil: 'gron', pulse: true });
    button(ctx, x + 12, y + h - 28, w - 24, 20, t('Stäng'), () => close(), { stil: 'tra' });
    G.targets.jaktSpela = [x + 12, y + h - 56, w - 24, 26];
  };
  // en ny ras första gången den räddas: ankungen på en gul platta med glitter
  R.nyras = (ctx) => {
    const a = D.arg || (D.arg = {}), s = SIDOR.find((q) => q.ras === a.ras) || SIDOR[0];
    if (!a.sett) { a.sett = 1; bokSett(s.ras); sfx('stjarna', 2); }
    const w = Math.min(176, V.W - 16), info = t('Den finns nu i Ankboken. En full sida ger en belöning.'), ih = paraH(info, w - 16);
    const h = 126 + ih, x = (V.W - w) / 2, y = Math.max(V.safeT + 22, (V.H - h) / 2);
    const p = panel(ctx, x, y, w, h, t('Ny anka!'));
    const mx = Math.round(x + w / 2);
    ctx.fillStyle = K.ink; ctx.fillRect(mx - 14, p.y - 1, 28, 22); ctx.fillStyle = K.gul; ctx.fillRect(mx - 13, p.y, 26, 20); ctx.fillStyle = K.gul2; ctx.fillRect(mx - 13, p.y + 17, 26, 3);
    ctx.drawImage(duckling(Math.floor(V.t * 3) % 3, 0, s.ras), mx - 6, p.y + 4);
    if (Math.random() < 0.08) fx.glitter(mx, p.y + 10, 1);
    text(ctx, rasNamn(s.ras), mx, p.y + 26, { align: 'center', bold: true, color: K.ink });
    text(ctx, fit(t('Finns i: {0}', rasVar(s)), p.w), mx, p.y + 38, { align: 'center', color: K.brun2 });
    para(ctx, info, p.x, p.y + 52, p.w, { align: 'center', color: K.ink });
    button(ctx, x + 12, y + h - 56, w - 24, 24, t('Öppna Ankboken'), () => G.dlg.swap('ankbok', { sida: SIDOR.indexOf(s) }), { stil: 'gron', ikon: 'book' });
    button(ctx, x + 12, y + h - 28, w - 24, 20, t('Okej'), () => close(), { stil: 'tra' });
    G.targets.nyrasBok = [x + 12, y + h - 56, w - 24, 24];
  };
}
