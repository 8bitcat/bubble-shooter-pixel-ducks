// Vinterdammen (s8): 20 december–15 januari (sasong.js, ?vinter=1 för prov) har dammen snö, ankungarna halsdukar och
// det finns tio vinterbanor. Klarar spelaren alla tio står en snögubbe i Vassviken (pond.js SNOGUBBE), för alltid.
// Vinterbanorna har numren 1001–1010 (VINTER0 + 1…10), så att play.js, app.js och rutorna kan känna igen dem; stjärnorna
// sparas som vanligt i save.stars[1001…1010]. Banorna kommer ur bangeneratorn (levels.js): finns levels.vinterLevel(i)
// används den, annars tas Isvikens bana BAS[i] och får nya färger ur ett eget frö (samma form och drag, så att
// svårigheten stämmer med provspelarens drag i drag.js).
import * as LV from './levels.js';
import { rng, bild, PAL } from './px.js';
import { each } from './grid.js';
import { save, persist } from './save.js';
import { V, K, hits, button, text, tw, panel, para, paraH, fit } from './ui.js';
import { icon } from './gfx.js';
import { itemIcon, SNOGUBBE_ID, setVy } from './pond.js';
import { vinterNu } from './sasong.js';
import { t } from './i18n.js';
import { sfx } from './sfx.js';

export const VINTER0 = 1000, VINTER_ANTAL = 10, VINTER_FRO = 20261220;
// Isvikens banor med lagom många drag, i stigande svårighet (drag 10 → 23)
const BAS = [53, 66, 45, 49, 74, 64, 59, 79, 47, 65];
export const arVinter = (n) => n > VINTER0 && n <= VINTER0 + VINTER_ANTAL;
// vinterknappen syns under säsongen för den som har klarat tio banor (då har spelaren lärt sig spelet)
export const vinterOppen = () => vinterNu() && save.lvl > 10;
export const vinterStjarnor = (i) => save.stars[VINTER0 + i] || 0;
export const vinterKlara = () => { let k = 0; for (let i = 1; i <= VINTER_ANTAL; i++) if (vinterStjarnor(i)) k++; return k; };
// nästa vinterbana att spela (1–10), eller 0 när alla är klara
export const vinterNasta = () => { for (let i = 1; i <= VINTER_ANTAL; i++) if (!vinterStjarnor(i)) return i; return 0; };
// vinstrutans gröna knapp: vinterbanan efter n (0 efter den sista eller för vanliga banor)
export const nastaVinterbana = (n) => (arVinter(n) && n < VINTER0 + VINTER_ANTAL ? n + 1 : 0);
export const vinterSpelbar = (i) => i === 1 || vinterStjarnor(i - 1) > 0;
// rubriken på banan («Vinter 3» över «av 10», så att den ryms bredvid Ankor på 375 pt) och i vinstrutan
export const banaTitel = (n) => (arVinter(n) ? t('Vinter {0}', n - VINTER0) : t('Bana {0}', n));
export const vinstTitel = (n) => (arVinter(n) ? t('Vinterbana {0} klar!', n - VINTER0) : t('Bana {0} klar!', n));

// bana 1001–1010 → samma form som level() ger, med L.n = n, L.titel och L.vikText för banans HUD
export function vinterBana(n) {
  const i = Math.max(1, Math.min(VINTER_ANTAL, n - VINTER0));
  const L = LV.vinterLevel ? LV.vinterLevel(i) : omfarga(LV.level(BAS[i - 1]), rng(VINTER_FRO + i));
  return Object.assign(L, { n, vik: 1, titel: banaTitel(n), vikText: t('av {0}', VINTER_ANTAL), vinter: i });
}
// nya färger: en blandning av de sex färgerna (samma grupper, så banan är lika svår)
function omfarga(L, r) {
  const perm = [0, 1, 2, 3, 4, 5];
  for (let k = perm.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [perm[k], perm[j]] = [perm[j], perm[k]]; }
  each(L.grid, (v) => { if (v.k === 'b') v.c = perm[v.c]; });
  if (L.palette) L.palette = L.palette.map((c) => perm[c]);
  return L;
}

// snögubben: ges när alla tio är klara (ritas i Vassviken). Sant första gången, så att dammen kan fira.
export function vinterGava() {
  if (vinterKlara() < VINTER_ANTAL || save.built.includes(SNOGUBBE_ID)) return false;
  save.built.push(SNOGUBBE_ID); persist(); return true;
}

// knappen på dammen: en snöflinga med «3/10», mitt under fjäderräknaren (i luften ovanför dammen på höga skärmar)
export function vinterKnapp(ctx, G, L) {
  if (!vinterOppen()) return;
  if (vinterGava()) {
    setVy(0); sfx('stjarna', 2);
    G.dlg.show('reward', { title: t('Snögubben'), text: t('Du klarade alla tio vinterbanor. Snögubben står nu i dammen.'), ikon: 'sno' });
    G.st8?.('vinter_klar');
  }
  const x = Math.round(V.W / 2 - 12), y = Math.max(V.safeT + 26, L.py - 28), k = vinterKlara();
  const d = hits.isHeld(x - 4, y - 2, 32, 30) ? 1 : 0;
  ctx.fillStyle = K.ink; ctx.fillRect(x + 2, y + d, 20, 24); ctx.fillRect(x, y + 2 + d, 24, 20); ctx.fillRect(x + 1, y + 1 + d, 22, 22);
  ctx.fillStyle = K.vatten3; ctx.fillRect(x + 2, y + 1 + d, 20, 22); ctx.fillRect(x + 1, y + 2 + d, 22, 20);
  ctx.fillStyle = K.vatten; ctx.fillRect(x + 2, y + 1 + d, 20, 20 - d); ctx.fillRect(x + 1, y + 2 + d, 22, 18 - d);
  ctx.fillStyle = K.himmel; ctx.fillRect(x + 3, y + 2 + d, 18, 1);
  ctx.drawImage(icon('sno'), x + 6, y + 4 + d);
  const s = `${k}/${VINTER_ANTAL}`, bw = tw(s) + 5;
  ctx.fillStyle = K.ink; ctx.fillRect(x + 26 - bw, y + 16 + d, bw + 2, 10); ctx.fillStyle = k >= VINTER_ANTAL ? K.gron2 : K.rod2; ctx.fillRect(x + 27 - bw, y + 17 + d, bw, 8);
  text(ctx, s, x + 27 - bw / 2, y + 18 + d, { align: 'center', color: K.cream });
  hits.add(x - 4, y - 2, 32, 30, () => { G.st8?.('vinter_oppnad'); G.dlg.show('vinter'); });
  G.targets.vinter = [x - 4, y - 2, 32, 30];
}

// en liten stjärna (6×6) under varje bana, som i rutan Banor
const miniStjarna = (on) => bild('vstj:' + on, 6, 6, (P) => {
  const c = on ? PAL.gul : [PAL.sten[1], PAL.sten[2], PAL.sten[3], PAL.sten[4]];
  P.rect(2, 0, 2, 6, c[1]); P.rect(0, 2, 6, 2, c[1]); P.rect(1, 1, 4, 4, c[1]); P.px(2, 1, c[0]); P.px(1, 2, c[0]); P.rect(3, 4, 2, 1, c[2]); P.kontur();
});
// rutan Vinterdammen: tio banor (två rader), belöningen och Spela. Ritas av dialogs.js (R.vinter).
export function vinterRuta(ctx, G, close) {
  const w = Math.min(184, V.W - 8), x = (V.W - w) / 2, txt = t('Tio vinterbanor till mitten av januari. Klara alla så får du en snögubbe i dammen.');
  const th = paraH(txt, w - 16), h = 32 + th + 2 * 34 + 56 + 34, y = Math.max(V.safeT + 14, Math.round((V.H - h) / 2));
  const p = panel(ctx, x, y, w, h, t('Vinterdammen'), () => close());
  para(ctx, txt, p.x, p.y, p.w, { align: 'center', color: K.ink });
  const cw = Math.floor(p.w / 5), by0 = p.y + th + 6, nasta = vinterNasta();
  for (let i = 1; i <= VINTER_ANTAL; i++) {
    const bx = p.x + ((i - 1) % 5) * cw, by = by0 + Math.floor((i - 1) / 5) * 34, ok = vinterSpelbar(i), st = vinterStjarnor(i);
    button(ctx, bx, by, cw - 3, 22, ok ? String(i) : '', () => close(() => G.play(VINTER0 + i)), { stil: i === nasta ? 'bla' : ok ? 'papper' : 'gra', disabled: !ok, onDisabled: () => { G.flash = { s: t('Klara vinterbana {0} först', i - 1), life: 1.6 }; } });
    if (!ok) ctx.drawImage(icon('lock'), Math.round(bx + (cw - 3) / 2 - 6), by + 4);
    for (let s = 0; s < 3; s++) ctx.drawImage(miniStjarna(s < st), Math.round(bx + (cw - 3) / 2 - 11 + s * 7), by + 23);
  }
  // belöningen
  const ry = by0 + 2 * 34 + 2, klar = nasta === 0;
  ctx.fillStyle = 'rgba(184,216,255,0.45)'; ctx.fillRect(p.x, ry, p.w, 52);
  ctx.drawImage(itemIcon(SNOGUBBE_ID), p.x - 6, ry + 4);
  text(ctx, fit(t('Belöning'), p.w - 54), p.x + 48, ry + 10, { color: K.brun2 });
  text(ctx, fit(t('Snögubben'), p.w - 54, { bold: true }), p.x + 48, ry + 22, { bold: true, color: K.ink });
  if (klar) ctx.drawImage(icon('check'), p.x + 48, ry + 34);
  else text(ctx, `${vinterKlara()}/${VINTER_ANTAL}`, p.x + 48, ry + 36, { color: K.brun2 });
  const bt = klar ? t('Stäng') : t('Spela vinterbana {0}', nasta);
  button(ctx, x + 12, y + h - 32, w - 24, 24, fit(bt, w - 40, { bold: true }), () => close(klar ? null : () => G.play(VINTER0 + nasta)), { stil: klar ? 'tra' : 'gron' });
  G.targets.vinterSpela = [x + 12, y + h - 32, w - 24, 24];
}
