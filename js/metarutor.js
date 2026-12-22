// Rutorna för metaspelet (meta.js): Stjärnkistan. Läggs in i dialogs.js kö med metaRutor(G, D, R, close).
import { V, K, panel, button, bar, text, tw, para, paraH, fit } from './ui.js';
import { icon } from './gfx.js';
import { save } from './save.js';
import { sfx } from './sfx.js';
import { fx } from './fx.js';
import { t } from './i18n.js';
import { KISTA_MAL, kistaFull, kistaVisat, kistaGava, oppnaKista, kistaBild } from './meta.js';

// en belöning som ikoner med antal på en rad, centrerad kring mx
const gavaDelar = (g) => [g.coins && ['coin', t('{0}', g.coins)], g.bomb && ['bomb', '×' + g.bomb], g.regn && ['regn', '×' + g.regn], g.sikte && ['aim', '×' + g.sikte]].filter(Boolean);
export function ritaGava(ctx, g, mx, y, o = {}) {
  const d = gavaDelar(g), w = d.reduce((s, [, s0]) => s + 14 + tw(s0, { bold: true }) + 6, -6);
  let x = Math.round(mx - w / 2);
  for (const [ik, s] of d) { ctx.drawImage(icon(ik), x, y); text(ctx, s, x + 14, y + 3, { bold: true, color: o.color || K.ink }); x += 14 + tw(s, { bold: true }) + 6; }
  return w;
}
// belöningen flyger från (x, y) till mynträknaren eller ner mot hjälpmedlen
export function flygGava(g, from) {
  if (g.coins) for (let i = 0; i < 5; i++) fx.fly({ ikon: 'coin', from, to: [V.W - 50, V.safeT + 12], dur: 0.7, delay: 0.1 + i * 0.06, onArrive: () => sfx('mynt') });
  for (const b of ['bomb', 'regn', 'sikte']) if (g[b]) fx.fly({ ikon: b === 'sikte' ? 'aim' : b, from, to: [V.W / 2, V.H - 40], dur: 0.8, onArrive: () => sfx('stjarna', 1) });
}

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
}
