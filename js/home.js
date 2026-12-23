// Startskärmen är dammen: hjärtan, mynt och fjädrar överst, dammen med ankungarna, nästa sak att bygga (med stapel),
// den stora Spela-knappen och fyra ikonknappar med text under: Banor, Gåva, Butik och Meny.
import { NYTT } from './conf.js';
import { V, K, hits, button, iconButton, counter, bar, text, tw, panel, plank, fit, reddot } from './ui.js';
import { stegBar } from './stegbar.js';
import { pondImage, drawDucks, duckList, duckPos, nextItem, build, stegKost, stegAntal, stegKlara, itemIcon, itemLayer, ITEMS, PW, PH, nastaStrandBana, dammBakgrund, vy, strandItems } from './pond.js';
import { inWater } from './strand.js';
import { vinterOppen } from './vinter.js';
import { dammVal } from './dammval.js';
import { save, persist, hearts, maxHearts, nextHeartIn } from './save.js';
import { VIK, vikOf, ANTAL } from './levels.js';
import { css, PAL } from './px.js';
import { sfx } from './sfx.js';
import { fx } from './fx.js';
import { icon, duckling } from './gfx.js';
import { t, tn } from './i18n.js';
import { giftReady } from './gift.js';
import { offerLeft } from './store.js';
import { KISTA_MAL, kistaVisat, kistaFull, kistaBild, dagensOppen, x2, pipBild, bokNagonRedo, jaktOppen, bankSyns, bankBild, BANK_MIN, BANK_MAX } from './meta.js';

// Räknarna visar ett eget värde som följer save.coins och save.feathers (a5): när talet ökar (gåvan, köp, vinst) väntar
// räknaren tills mynten har flugit fram och ingen ruta är öppen, och räknas sedan upp med en studs på 1 bildpunkt.
// Minskar talet (köp för mynt, bygge) visas det direkt. counterLand() låter en ruta flytta fram värdet exakt när ett
// flygande mynt landar (t.ex. dialogs.js R.gift: onArrive: () => counterLand('coins', 10)).
const VISA = { coins: { v: null, sett: 0, vanta: 0, hand: 0, bump: 0, tick: 0 }, feathers: { v: null, sett: 0, vanta: 0, hand: 0, bump: 0, tick: 0 } };
export function counterLand(kind, n) {
  const r = VISA[kind]; if (!r || r.v == null) return;
  r.v = Math.min(save[kind], r.v + Math.max(1, Math.round(n))); r.bump = 0.12; r.hand = 1.2; r.sett = save[kind];
}
function visat(kind, dt, ruta) {
  const r = VISA[kind], real = save[kind];
  if (r.v == null || real < r.v) { r.v = real; r.sett = real; r.vanta = 0; return r.v; }
  if (real !== r.sett) { r.sett = real; r.vanta = Math.max(r.vanta, 0.75); }
  if (r.bump > 0) r.bump -= dt;
  if (r.hand > 0) { r.hand -= dt; return r.v; }
  if (r.vanta > 0) { r.vanta -= dt; return r.v; }
  if (r.v < real && !ruta) {
    r.tick -= dt;
    if (r.tick <= 0) { r.tick = 0.05; r.v = Math.min(real, r.v + Math.max(1, Math.ceil((real - r.v) / 6))); r.bump = 0.05; }
  }
  return r.v;
}
// bygget förskjutet dy nedåt och avskuret vid varje kolumns egen markkant, så att saker i flera delar (vassen,
// näckrosorna, stenarna) växer upp ur sin egen plats. 3 punkter luft överst för studsen.
let vaxC = null;
function vaxBild(lg, dy) {
  const w = lg.x1 - lg.x0 + 1, h = lg.y1 - lg.y0 + 1;
  if (!lg.px) {
    lg.px = lg.img.getContext('2d').getImageData(lg.x0, lg.y0, w, h).data;
    lg.bunn = Array.from({ length: w }, (_, x) => { for (let y = h - 1; y >= 0; y--) if (lg.px[(y * w + x) * 4 + 3]) return y; return -1; });
  }
  vaxC ||= document.createElement('canvas');
  if (vaxC.width !== w || vaxC.height !== h + 3) { vaxC.width = w; vaxC.height = h + 3; }
  const g = vaxC.getContext('2d'), im = g.createImageData(w, h + 3), o = im.data;
  for (let x = 0; x < w; x++) for (let y = -3; y <= lg.bunn[x]; y++) {
    const sy = y - dy; if (sy < 0 || sy >= h) continue;
    const si = (sy * w + x) * 4, di = ((y + 3) * w + x) * 4; if (!lg.px[si + 3]) continue;
    o[di] = lg.px[si]; o[di + 1] = lg.px[si + 1]; o[di + 2] = lg.px[si + 2]; o[di + 3] = lg.px[si + 3];
  }
  g.putImageData(im, 0, 0); return vaxC;
}
// a10: dammen minns vilka ankungar den har visat (save.dammSett = antal per ras). Finns det fler nu (vinst, Ankpaketet)
// flaxar de nya in från kanten och landar med ett plask. homeBusy() är sant tills de har landat, så att rutor som öppnas
// av sig själva (Ankpaketet, notisfrågan, betyget) kan vänta.
let busyTill = 0;
export const homeBusy = () => V.t < busyTill;
function nyaAnkor() {
  // utan minne: en ny spelare (första vinsten) ser sina första ankungar komma; en spelare som uppdaterat ser inget
  const nu = { ...save.raser }, sett = save.dammSett || (save.wins <= 1 ? {} : null);
  save.dammSett = nu; persist();
  if (!sett) return null;
  const nya = {}; let k = 0;
  for (const r of Object.keys(nu)) { const d = (nu[r] || 0) - (sett[r] || 0); if (d > 0) { nya[r] = d; k += d; } }
  return k ? nya : null;
}
export const counterBusy = () => Object.values(VISA).some((r) => r.v != null && r.v < r.sett);
export const fmtTid = (ms) => { const s = Math.ceil(ms / 1000), m = Math.floor(s / 60); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m}:${String(s % 60).padStart(2, '0')}`; };
export function makeHome(G) {
  let anim = null, ankomst = null;
  { const nya = nyaAnkor(); if (nya) { const k = duckList(nya).filter((d) => d.ny).length; if (k) { ankomst = { nya, t: 0, landat: new Set() }; busyTill = V.t + 0.35 + (k - 1) * 0.3 + 1.1 + 0.3; } } }
  const lay = () => {
    const kort = V.H < 380;
    let py = V.safeT + (kort ? 6 : 24); const px = Math.round((V.W - PW) / 2);
    // höga skärmar: dammen och knapparna flyttas ner mot mitten i stället för att lämna tomt gräs nertill
    const extra = V.H - V.safeB - 8 - (py + PH + 4 + 48 + 40 + 37);
    if (!kort && extra > 0) py += Math.floor(extra / 2);
    return { px, py, cardY: py + PH + (kort ? -14 : 4) };
  };
  function doBuild(it) {
    const n = stegAntal(it), fore = stegKlara(it), r = build(it.id); if (!r) return;
    anim = { it, t: 0, done: false, n, fran: fore / n, till: r === 'klar' ? 1 : (fore + 1) / n, steg: fore + 1, klar: r === 'klar' }; sfx('bygg');
    if (r === 'steg') { G.st8('bygge_steg', { plats: it.id }); G.guide.event('bygg'); return; }
    G.st8('bygge', { plats: it.id }); if (save.built.length === 1) G.st8Once('forsta_bygge');
    if (!nextItem()) G.st8Once('dammen_klar_' + (save.strand | 0));   // p3: en strand helt byggd
    G.guide.event('bygg');
  }
  // ett bygge i steg: det som är lagt syns nerifrån och upp till andelen k, resten som en svag skugga av det färdiga bygget
  function halvt(ctx, L, id, k) {
    const lg = itemLayer(id), y = Math.max(lg.y0, Math.min(lg.y1 + 1, Math.round(lg.y1 + 1 - k * (lg.y1 - lg.y0 + 1))));
    ctx.save(); ctx.globalAlpha *= 0.3; ctx.drawImage(lg.img, L.px, L.py); ctx.restore();
    if (y <= lg.y1) ctx.drawImage(lg.img, 0, y, PW, PH - y, L.px, L.py + y, PW, PH - y);
  }
  // en sak på stranden: bilden (18×16) på dammens plats (sx, sy), en rad text under och en tryckyta på 26×30
  function sak(ctx, L, sx, sy, im, s, f, o = {}) {
    const x = L.px + sx, y = L.py + sy, hopp = o.full ? -Math.round(Math.abs(Math.sin(V.t * 4)) * 2) : 0, d = hits.isHeld(x - 4, y - 4, 26, 30) ? 1 : 0;
    ctx.drawImage(im, x, y + hopp + d);
    text(ctx, s, x + 9, y + 17, { align: 'center', color: K.cream, outline: K.ink });
    if (o.full) { reddot(ctx, x + 15, y - 2); if (Math.random() < 0.03) fx.glitter(x + 9, y + 4, 2); }
    hits.add(x - 4, y - 4, 26, 30, f);
  }
  // Kistan och Ankbanken står på marken ovanför vattnet. Stränderna (s5) har byggen överallt, så platsen räknas ut per
  // strand: närmast önskat läge (kistan till vänster, banken till höger) där inget bygge (byggt eller inte), inget vatten,
  // ingen snöflinga (s8) och ingen pil finns. Sparas per strand, vinter och dammens höjd.
  const PLATS = new Map();
  function platser(L) {
    const s = vy(), vi = vinterOppen(), key = `${s}:${vi ? 1 : 0}:${L.px}:${L.py}`;
    if (PLATS.has(key)) return PLATS.get(key);
    const c = document.createElement('canvas'); c.width = PW; c.height = PH;
    const g = c.getContext('2d'); for (const it of strandItems(s)) g.drawImage(itemLayer(it.id).img, 0, 0);
    const a = g.getImageData(0, 0, PW, PH).data, fyllt = (x, y) => x < 0 || y < 0 || x >= PW || y >= PH ? false : a[(y * PW + x) * 4 + 3] > 0;
    const hinder = [];
    if (vi) { const vy0 = Math.max(V.safeT + 26, L.py - 28) - L.py, vx0 = Math.round(V.W / 2 - 12) - L.px; hinder.push([vx0 - 6, vy0 - 4, 36, 34]); }
    // överst får inget gå in under räknarna (på iPhone SE ligger de över dammens överkant)
    const xMin = Math.max(2, 4 - L.px), xMax = Math.min(PW - 20, V.W - L.px - 24), yMin = Math.max(2, V.safeT + 32 - L.py);
    // poäng: bygget som skyms (antal bildpunkter) väger tungt, avståndet till önskat läge lätt; vatten, snöflingan och
    // den andra saken är förbjudna
    const poang = (x, y, px0, py0) => {
      if (hinder.some(([hx, hy, hw, hh]) => x - 4 < hx + hw && x + 22 > hx && y - 4 < hy + hh && y + 26 > hy)) return 1e9;
      for (const [xx, yy] of [[x, y + 14], [x + 18, y + 14], [x + 9, y + 15], [x + 9, y + 24], [x, y + 24], [x + 18, y + 24]]) if (inWater(xx, yy)) return 1e9;
      let n = 0; for (let yy = y - 1; yy <= y + 24; yy++) for (let xx = x - 1; xx <= x + 19; xx++) if (fyllt(xx, yy)) n++;
      return n * 40 + (x - px0) ** 2 + 2 * (y - py0) ** 2;
    };
    const hitta = (px0, py0) => {
      let bast = [px0, Math.max(py0, yMin)], bp = 1e9;
      for (let y = yMin; y <= 46; y += 2) for (let x = xMin; x <= xMax; x += 2) { const q = poang(x, y, px0, py0); if (q < bp) { bp = q; bast = [x, y]; } }
      return bast;
    };
    const kista = hitta(58, 22); hinder.push([kista[0] - 4, kista[1] - 4, 26, 30]);
    const bank = hitta(124, 22);
    const r = { kista, bank }; PLATS.set(key, r); return r;
  }
  function strand(ctx, L) {
    if (!NYTT || !save.guide.klar) return;
    const pl = platser(L), [kx, ky] = pl.kista;
    sak(ctx, L, kx, ky, kistaBild(0), `${kistaVisat()}/${KISTA_MAL}`, () => G.dlg.show('kista', {}), { full: kistaFull() });
    G.targets.kista = [L.px + kx - 4, L.py + ky - 4, 26, 30];
    // p9: Ankbanken till höger på samma strandremsa, med mynten i den; myntet i springan och en prick när den kan öppnas
    if (bankSyns()) {
      const [bx, by] = pl.bank;
      sak(ctx, L, bx, by, bankBild(save.bank >= BANK_MIN ? 1 : 0), String(save.bank || 0), () => G.dlg.show('bank'), { full: save.bank >= BANK_MAX });
      G.targets.bank = [L.px + bx - 4, L.py + by - 4, 26, 30];
    }
  }
  return {
    draw(ctx, dt) {
      const L = lay();
      ctx.drawImage(dammBakgrund(V.W + 2 * V.M, V.H, L.px + V.M, L.py), -V.M, 0);
      // dammen; ett nytt bygge växer upp ur marken på 0,3 s (från 0,15 s, när dammolnet tätnat) med en liten studs (a6)
      const vaxer = anim && anim.t < 0.6;
      ctx.drawImage(pondImage(vaxer ? save.built.filter((b) => b !== anim.it.id) : save.built), L.px, L.py);
      // påbörjade byggen på stranden; steget som just lades växer upp på 0,4 s
      for (const it of strandItems()) if (save.bygg?.[it.id] && it !== anim?.it) halvt(ctx, L, it.id, stegKlara(it) / stegAntal(it));
      if (anim && anim.n > 1 && (vaxer || !anim.klar)) halvt(ctx, L, anim.it.id, anim.fran + (anim.till - anim.fran) * Math.max(0, Math.min(1, (anim.t - 0.15) / 0.4)));
      else if (vaxer && anim.t >= 0.15) {
        const lg = itemLayer(anim.it.id), bh = lg.y1 - lg.y0 + 1, k = Math.min(1, (anim.t - 0.15) / 0.3);
        const c1 = 2.2, e = 1 + (c1 + 1) * (k - 1) ** 3 + c1 * (k - 1) ** 2;   // easeOutBack: lite över, sedan på plats
        ctx.drawImage(vaxBild(lg, Math.round((1 - e) * Math.min(bh, 28))), L.px + lg.x0, L.py + lg.y0 - 3);
      }
      const hoppa = new Set(), flyg = [];
      if (ankomst) {
        ankomst.t += dt;
        const nya = duckList(ankomst.nya).map((d, i) => ({ ...d, i })).filter((d) => d.ny);
        nya.forEach((d, j) => {
          const k = (ankomst.t - 0.35 - j * 0.3) / 1.1, p = duckPos(d.i, V.t, d.ras), tx = L.px + p.x, ty = L.py + p.y;
          if (k >= 1) { if (!ankomst.landat.has(d.i)) { ankomst.landat.add(d.i); fx.burst(tx, ty + 6, PAL.vatten[0], 8, 34); fx.burst(tx, ty + 6, 0xfff8ec, 3, 20); sfx('plask'); } return; }
          hoppa.add(d.i); if (k >= 0) flyg.push({ d, k, tx, ty });
        });
        if (ankomst.landat.size >= nya.length) ankomst = null;
      }
      drawDucks(ctx, L.px, L.py, V.t, { dolj: vaxer ? anim.it.id : null, nya: ankomst?.nya, hoppa });
      // de nya flaxar in från närmaste kant i en båge och landar på sin plats (a10)
      for (const { d, k, tx, ty } of flyg) {
        const fran = tx < V.W / 2 ? -16 : V.W + 16, fy = ty - 70, e = 1 - (1 - k) * (1 - k);
        const x = fran + (tx - fran) * e, y = fy + (ty - fy) * e - Math.sin(k * Math.PI) * 16;
        const im = duckling(Math.floor(V.t * 12) % 2 ? 1 : 2, 0, d.ras);
        if (tx > fran) ctx.drawImage(im, Math.round(x - 6), Math.round(y - 1));
        else { ctx.save(); ctx.translate(Math.round(x + 7), Math.round(y - 1)); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0); ctx.restore(); }
      }
      if (anim) {
        anim.t += dt; const it = anim.it, x = L.px + it.x, y = L.py + it.y;
        if (anim.t < 0.6 && Math.random() < 0.5) fx.burst(x + (Math.random() - 0.5) * 20, y, PAL.jord[0], 2, 30);
        if (anim.t >= 0.45 && !anim.done) {
          anim.done = true; fx.glitter(x, y - 6, 8); sfx('stjarna', 2);
          // texten flyttas in så att den alltid syns hela (förut skars «Vassen är byggd!» av vid vänsterkanten)
          const s = anim.klar ? t('{0} – klart!', t(it.namn)) : `${anim.steg}/${anim.n}`, hw = Math.ceil(tw(s, { bold: true }) / 2) + 3;
          fx.rise(s, Math.max(hw, Math.min(V.W - hw, x)), Math.max(L.py + 4, y - 16), K.gul, 1.4);
        }
        if (anim.t > 1.4) anim = null;
      }
      dammVal(ctx, G, L);   // s5: pilarna mellan stränderna och strandens namn
      // på stranden ovanför vattnet (fri gräsremsa mellan bänken och bron): Stjärnkistan (s1)
      strand(ctx, L);
      // HUD
      const y = V.safeT + 4, hn = hearts();
      const hw = counter(ctx, 6, y, 'heart', `${hn}/${maxHearts()}`, () => G.dlg.show('hearts'));
      // «+1 om 19:58»: säger vad timern räknar mot (u10)
      if (hn < maxHearts()) text(ctx, t('+1 om {0}', fmtTid(nextHeartIn())), Math.max(2, 6 + Math.round(hw / 2) + 4 - Math.round(tw(t('+1 om {0}', '19:58')) / 2)), y + 18, { color: K.cream, outline: K.ink });
      G.targets.coins = [V.W - 66, y - 4, 64, 24];
      const ruta = !!G.dlg.open, mynt = visat('coins', dt, ruta), fj = visat('feathers', dt, ruta);
      counter(ctx, V.W - 66, y, 'coin', mynt, () => G.dlg.show('shop', 'mynt'), { plus: true, minW: 60, bump: VISA.coins.bump > 0 ? -1 : 0 });
      counter(ctx, V.W / 2 - 22, y, 'feather', fj, () => G.dlg.show('dammen'), { minW: 44, bump: VISA.feathers.bump > 0 ? -1 : 0 });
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
        stegBar(ctx, tx, inner.y + 11, 62, it, fj);
        ctx.drawImage(icon('feather'), tx + 63, inner.y + 9);
        text(ctx, `${Math.min(fj, stegKost(it))}/${stegKost(it)}`, tx, inner.y + 21, { color: K.brun2 });
        const ok = save.feathers >= stegKost(it);
        button(ctx, bx, inner.y + 1, bw, 22, t('Bygg'), () => doBuild(it), { stil: ok ? 'gul' : 'gra', pulse: ok, disabled: !ok, onDisabled: () => G.flash = { s: tn(stegKost(it) - save.feathers, 'Saknas {0} fjäder – spela en bana', 'Saknas {0} fjädrar – spela en bana'), life: 2.2 } });
        G.targets.bygg = [bx, inner.y - 1, bw, 26];
      } else text(ctx, fit(nastaStrandBana() ? t('Ny strand vid bana {0}', nastaStrandBana()) : t('Hela dammen är byggd!'), inner.w - 4), inner.x + 2, inner.y + 6, { color: K.ink });
      // Spela. Är nästa bana dagens bana (s2) står det på knappen, med ×2-skylten i hörnet. Är dagens bana en äldre bana
      // står den som en egen knapp till vänster (fjädern, ×2 och banans nummer), och Spela blir smalare.
      // s6: veckans ankjakt som en egen knapp till höger (guldungen, «Ankjakt»)
      const n = save.lvl, py = cy + 48, dag = dagensOppen(), dagHar = dag && dag.n === n, vanster = dag && !dagHar, jakt = jaktOppen();
      // med knappar vid sidan blir Spela 104 bred (orden under sidoknapparna får då 40 bildpunkter), och raden under
      // Spela blir bara «Bana 52» om viken inte ryms
      const sw = vanster || jakt ? 104 : 140, sx = Math.round(V.W / 2 - sw / 2);
      let sub = dagHar ? t('Bana {0} · Dagens bana', n) : t('Bana {0} · {1}', n, t(VIK[vikOf(n)].namn));
      if (tw(sub) > sw - 6) sub = fit(t('Bana {0}', n), sw - 6);
      button(ctx, sx, py, sw, 32, t('Spela'), () => G.play(n), { stil: 'gron', sub });
      if (dagHar) x2(ctx, sx - 5, py - 7);
      // s3: vinstserien som små ankor på knappens överkant, och bomben (3 i rad) och regnbågen (5 i rad) som väntar
      if (NYTT && save.serie > 0) {
        let px0 = sx + sw - 4 - 5 * 8;
        for (let i = 0; i < 5; i++) ctx.drawImage(pipBild(i < save.serie ? 1 : 0), px0 + i * 8, py - 4);
        if (save.serie >= 5) { px0 -= 13; ctx.drawImage(icon('regn'), px0, py - 7); }
        if (save.serie >= 3) { px0 -= 13; ctx.drawImage(icon('bomb'), px0, py - 7); }
      }
      G.targets.spela = [sx, py, sw, 32];
      if (vanster) {
        const fx0 = Math.round((sx - 24) / 2);
        iconButton(ctx, fx0, py, 'feather', fit(t('Bana {0}', dag.n), 2 * fx0 + 22), () => G.play(dag.n), { badge: '×2' });
        G.targets.dagens = [fx0 - 4, py - 2, 32, 37];
      }
      if (jakt) {
        const hx = Math.round(sx + sw + (V.W - sx - sw - 24) / 2), d = hits.isHeld(hx - 4, py - 2, 32, 37) ? 1 : 0;
        iconButton(ctx, hx, py, 'duck', fit(t('Ankjakt'), 2 * (V.W - hx - 12) - 2), () => G.dlg.show('jakt'), { dot: save.jaktSett !== jakt.v });
        ctx.fillStyle = css(PAL.papper[1]); ctx.fillRect(hx + 5, py + 4 + d, 14, 15); ctx.drawImage(duckling(Math.floor(V.t * 2) % 4 === 0 ? 1 : 0, 0, 'guld'), hx + 5, py + 6 + d);
        if (Math.random() < 0.02) fx.glitter(hx + 12, py + 8, 1);
        G.targets.jakt = [hx - 4, py - 2, 32, 37];
      }
      // ikonknapparna: Banor, Gåva, Ankbok (s4), Butik och Meny. Orden kortas så att de inte går in i grannens
      const iy = py + 40, xs = (NYTT ? [0.1, 0.3, 0.5, 0.7, 0.9] : [0.125, 0.375, 0, 0.625, 0.875]).map((f) => Math.round(V.W * f) - 12), lw = Math.floor(V.W / (NYTT ? 5 : 4)) - 1;
      iconButton(ctx, xs[0], iy, 'map', fit(t('Banor'), lw), () => G.dlg.show('banor'));
      iconButton(ctx, xs[1], iy, 'gift', fit(t('Gåva'), lw), () => G.dlg.show('gift'), { dot: giftReady() });
      if (NYTT) iconButton(ctx, xs[2], iy, 'book', fit(t('Ankbok'), lw), () => { G.st8('ankbok_oppnad'); G.dlg.show('ankbok', {}); }, { dot: bokNagonRedo() });
      iconButton(ctx, xs[3], iy, 'shop', fit(t('Butik'), lw), () => G.dlg.show('shop'), { dot: offerLeft() > 0 });
      iconButton(ctx, xs[4], iy, 'gear', fit(t('Meny'), lw), () => G.dlg.show('meny'));
      if (NYTT) G.targets.ankbok = [xs[2] - 4, iy - 2, 32, 37];
      G.targets.gava = [xs[1] - 4, iy - 2, 32, 37];
      void plank; void ITEMS; void ANTAL;
    },
  };
}
