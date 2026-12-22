// Startskärmen är dammen: hjärtan, mynt och fjädrar överst, dammen med ankungarna, nästa sak att bygga (med stapel),
// den stora Spela-knappen och fyra ikonknappar med text under: Banor, Gåva, Butik och Meny.
import { V, K, hits, button, iconButton, counter, bar, text, tw, panel, plank, fit } from './ui.js';
import { pondImage, drawDucks, nextItem, build, itemIcon, ITEMS, PW, PH } from './pond.js';
import { save, hearts, maxHearts, nextHeartIn } from './save.js';
import { VIK, vikOf, ANTAL } from './levels.js';
import { css, PAL } from './px.js';
import { sfx } from './sfx.js';
import { fx } from './fx.js';
import { icon } from './gfx.js';
import { t, tn } from './i18n.js';
import { giftReady } from './gift.js';
import { offerLeft } from './store.js';

export const fmtTid = (ms) => { const s = Math.ceil(ms / 1000), m = Math.floor(s / 60); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m}:${String(s % 60).padStart(2, '0')}`; };
export function makeHome(G) {
  let anim = null, bumpF = 0;
  const lay = () => {
    const kort = V.H < 380;
    let py = V.safeT + (kort ? 6 : 24); const px = Math.round((V.W - PW) / 2);
    // höga skärmar: dammen och knapparna flyttas ner mot mitten i stället för att lämna tomt gräs nertill
    const extra = V.H - V.safeB - 8 - (py + PH + 4 + 48 + 40 + 37);
    if (!kort && extra > 0) py += Math.floor(extra / 2);
    return { px, py, cardY: py + PH + (kort ? -14 : 4) };
  };
  function doBuild(it) {
    if (!build(it.id)) return;
    anim = { it, t: 0, done: false }; sfx('bygg');
    G.st8('bygge', { plats: it.id }); if (save.built.length === 1) G.st8Once('forsta_bygge');
    G.guide.event('bygg');
  }
  return {
    draw(ctx, dt) {
      const L = lay();
      ctx.fillStyle = css(PAL.gras[1]); ctx.fillRect(0, 0, V.W, V.H);
      // dammen (byggena ritas in när dammolnet lagt sig)
      const shown = anim && anim.t < 0.45 ? save.built.filter((b) => b !== anim.it.id) : save.built;
      ctx.drawImage(pondImage(shown), L.px, L.py);
      drawDucks(ctx, L.px, L.py, V.t);
      if (anim) {
        anim.t += dt; const it = anim.it, x = L.px + it.x, y = L.py + it.y;
        if (anim.t < 0.6 && Math.random() < 0.5) fx.burst(x + (Math.random() - 0.5) * 20, y, PAL.jord[0], 2, 30);
        if (anim.t >= 0.45 && !anim.done) { anim.done = true; fx.glitter(x, y - 6, 8); fx.rise(t('{0} är byggd!', t(it.namn)), x, y - 16, K.gul, 1.4); sfx('stjarna', 2); }
        if (anim.t > 1.4) anim = null;
      }
      // HUD
      const y = V.safeT + 4, hn = hearts();
      const hw = counter(ctx, 6, y, 'heart', `${hn}/${maxHearts()}`, () => G.dlg.show('hearts'));
      // «+1 om 19:58»: säger vad timern räknar mot (u10)
      if (hn < maxHearts()) text(ctx, t('+1 om {0}', fmtTid(nextHeartIn())), Math.max(2, 6 + Math.round(hw / 2) + 4 - Math.round(tw(t('+1 om {0}', '19:58')) / 2)), y + 18, { color: K.cream, outline: K.ink });
      G.targets.coins = [V.W - 66, y - 4, 64, 24];
      counter(ctx, V.W - 66, y, 'coin', save.coins, () => { G.st8('butik_oppnad', { plats: 'mynt' }); G.dlg.show('shop', 'mynt'); }, { plus: true, minW: 60 });
      if (bumpF > 0) bumpF -= dt;
      counter(ctx, V.W / 2 - 22, y, 'feather', save.feathers, () => G.dlg.show('dammen'), { minW: 44, bump: bumpF > 0 ? -1 : 0 });
      G.targets.feathers = [V.W / 2 - 22, y - 4, 48, 24];
      // nästa sak att bygga (K10, K11): stapel, vad som fattas och knappen
      const it = nextItem(), cy = L.cardY;
      const cx = 6, cw = V.W - 12;
      const inner = panel(ctx, cx, cy, cw, 40);
      if (it) {
        ctx.drawImage(itemIcon(it.id), inner.x - 14, inner.y - 13 + 2);
        const tx = inner.x + 38;
        const bw = Math.max(44, tw(t('Bygg'), { bold: true }) + 12), bx = cx + cw - bw - 8;
        // bara namnet (bilden och stapeln visar att det är nästa sak), kortat så att knappen får plats
        text(ctx, fit(t(it.namn), bx - 4 - tx, { bold: true }), tx, inner.y - 1, { bold: true, color: K.ink });
        bar(ctx, tx, inner.y + 11, 62, save.feathers / it.kost, 8, K.gul);
        ctx.drawImage(icon('feather'), tx + 63, inner.y + 9);
        text(ctx, `${Math.min(save.feathers, it.kost)}/${it.kost}`, tx, inner.y + 21, { color: K.brun2 });
        const ok = save.feathers >= it.kost;
        button(ctx, bx, inner.y + 1, bw, 22, t('Bygg'), () => doBuild(it), { stil: ok ? 'gul' : 'gra', pulse: ok, disabled: !ok, onDisabled: () => G.flash = { s: tn(it.kost - save.feathers, 'Saknas {0} fjäder – spela en bana', 'Saknas {0} fjädrar – spela en bana'), life: 2.2 } });
        G.targets.bygg = [bx, inner.y - 1, bw, 26];
      } else text(ctx, t('Dammen är klar! Fler saker kommer snart.'), inner.x + 2, inner.y + 6, { color: K.ink });
      // Spela
      const n = save.lvl, py = cy + 48;
      button(ctx, V.W / 2 - 70, py, 140, 32, t('Spela'), () => G.play(n), { stil: 'gron', sub: t('Bana {0} · {1}', n, t(VIK[vikOf(n)].namn)) });
      G.targets.spela = [V.W / 2 - 70, py, 140, 32];
      // ikonknapparna
      const iy = py + 40, xs = [0.14, 0.38, 0.62, 0.86].map((f) => Math.round(V.W * f) - 12);
      iconButton(ctx, xs[0], iy, 'map', t('Banor'), () => G.dlg.show('banor'));
      iconButton(ctx, xs[1], iy, 'gift', t('Gåva'), () => G.dlg.show('gift'), { dot: giftReady() });
      iconButton(ctx, xs[2], iy, 'shop', t('Butik'), () => { G.st8('butik_oppnad', { plats: 'start' }); G.dlg.show('shop'); }, { dot: offerLeft() > 0 });
      iconButton(ctx, xs[3], iy, 'gear', t('Meny'), () => G.dlg.show('meny'));
      G.targets.gava = [xs[1] - 4, iy - 2, 32, 37];
      void plank; void ITEMS; void ANTAL;
    },
  };
}
