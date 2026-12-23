// Rutorna. Allt som öppnas går genom samma kö och visas en i taget (K9); rutorna glider in och tonas ut (K16).
// Varje ruta har ✕ uppe till höger (K7) eller en tydlig knapp ut.
import { V, K, hits, panel, button, iconButton, bar, dim, text, tw, para, paraH, wrap, fit, reddot } from './ui.js';
import { icon, bigStar, duckling, bubble } from './gfx.js';
import { save, persist, hearts, maxHearts, nextHeartIn, fullHeartsAt, refillHearts, totStars, resetSave, dayNo } from './save.js';
import { PRODUCTS, ORDER, owns } from './kop.js';
import { buy, restore, priceText, canBuy, offerLeft, pengar } from './store.js';
import { erbjud } from './erbjud.js';
import { stegBar } from './stegbar.js';
import { nextItem, stegKost, betalt, itemIcon, strandItems, dammTitel } from './pond.js';
import { vinstTitel, vinterRuta, nastaVinterbana } from './vinter.js';
import { VIK, PER_VIK, VIKAR, ANTAL } from './levels.js';
import { GAVOR, giftReady, claimGift, streakNext } from './gift.js';
import { LJUD, setLjud, sfx } from './sfx.js';
import { t, tn, LANGS, LANG, setLang } from './i18n.js';
import { fx } from './fx.js';
import { fmtTid } from './home.js';
import { APP_STORE_ID, BUNDLE, VERSION, WEB, NYTT } from './conf.js';
import { MORE_RESERV } from './more.js';
import { bild, PAL } from './px.js';
import { metaRutor } from './metarutor.js';
import { KISTA_MAL, kistaVisat, kistaFull, kistaIkon, dagensOppen, BOOST_MYNT } from './meta.js';

const EXTRA_DRAG_MYNT = 900, HJARTAN_MYNT = 600;
// en lång text kortas före priset, så att priset alltid syns helt
const prisText = (s, pr, w) => (tw(s, { bold: true }) <= w || !s.endsWith(pr) ? fit(s, w, { bold: true }) : fit(s.slice(0, -pr.length).replace(/[\s·]+$/, ''), w - tw(' · ' + pr, { bold: true }), { bold: true }) + ' · ' + pr);
const ease = (k) => 1 - (1 - k) * (1 - k);
// ett namn på högst två rader: delas vid mellanslag, bindestreck eller mellan stavelser (konsonant före vokal,
// med bindestreck), så jämnt som möjligt. Får inget ställe plats kortas raderna med … (u9)
const VOKAL = /[aeiouyæøœı]/i, BOKSTAV = /\p{L}/u;
const bas1 = (c) => (c || '').normalize('NFD')[0] || '';
// kartans stjärnor: 5×5 med sel-out-kontur, ljuset uppifrån (u8)
const STJ = ['..x..', '.xxx.', 'xxxxx', '.xxx.', '.x.x.'];
const miniStjarna = (on) => bild('ministj:' + on, 7, 7, (P) => {
  const R = on ? PAL.gul : [PAL.papper[3], PAL.papper[4], PAL.papper[4]];
  STJ.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'x') P.px(x + 1, y + 1, R[y < 2 ? 0 : y < 3 ? 1 : 2]); }));
  P.kontur();
});
// flikarnas korta viknamn på spelarens språk: ord som alla namnen delar (Bay, Cala, záliv …) och en gemensam ändelse
// (-viken, -bucht, -lahti …) tas bort, sedan det längsta ordet som är kvar. «Vassviken» → «Vass», «Reed Bay» → «Reed» (u8)
let vikKortL = null, vikKortN = null;
export function vikKort() {
  if (vikKortL === LANG) return vikKortN;
  const ord = VIK.map((v) => t(v.namn).split(/\s+/)), sm = (s) => s.toLocaleLowerCase();
  const delade = ord[0].filter((o) => ord.every((w) => w.some((x) => sm(x) === sm(o))));
  let n = ord.map((w, i) => w.filter((x) => !delade.some((a) => sm(a) === sm(x))).join(' ') || t(VIK[i].namn));
  let k = 0;
  while (n.every((s) => s.length > k + 2) && n.every((s) => sm(s[s.length - 1 - k]) === sm(n[0][n[0].length - 1 - k]))) k++;
  if (k >= 3) n = n.map((s) => s.slice(0, s.length - k));
  n = n.map((s) => s.trim().split(/\s+/).sort((a, b) => b.length - a.length)[0].replace(/^[ldLD]['’]/, '').replace(/^[-–]+|[-–]+$/g, ''));
  vikKortL = LANG; vikKortN = n.map((s) => s.charAt(0).toLocaleUpperCase() + s.slice(1));
  return vikKortN;
}
export function tvaRader(s, maxW) {
  if (tw(s) <= maxW) return [s];
  const ch = [...s]; let best = null;
  for (let i = 2; i <= ch.length - 2; i++) {
    const fore = ch.slice(0, i).join(''), efter = ch.slice(i).join('');
    let a, b, bonus = 0;
    if (ch[i - 1] === ' ') { a = fore.trimEnd(); b = efter; bonus = 40; }
    else if (ch[i - 1] === '-') { a = fore; b = efter; bonus = 40; }
    else if (BOKSTAV.test(ch[i - 1]) && BOKSTAV.test(ch[i]) && !VOKAL.test(bas1(ch[i])) && VOKAL.test(bas1(ch[i + 1]))) { a = fore + '-'; b = efter; }
    else continue;
    const wa = tw(a), wb = tw(b), ryms = wa <= maxW && wb <= maxW;
    const poang = (ryms ? 0 : 1000) + Math.max(wa, wb) - bonus;
    if (!best || poang < best[0]) best = [poang, [a, b]];
  }
  return best ? best[1].map((r) => fit(r, maxW)) : [fit(s, maxW)];
}
export function makeDialogs(G) {
  const D = { open: null, arg: null, t: 0, closing: 0, queue: [], scroll: 0 };
  const close = (then) => { if (D.closing) return; D.closing = 0.15; D.after = then; };
  const S8 = (fn, ...a) => { try { window.stats8?.[fn]?.(...a); } catch { /* ok */ } };
  let moreList = null, moreImgs = {};

  const R = {};
  // vinstens fjädrar och mynt ges en gång: när de flyger i rutan, eller när rutan stängs innan dess (ett snabbt tryck på
  // «Nästa bana» gav förut ingenting)
  const vinstGe = (a) => { if (a.given) return; a.given = 1; save.feathers += a.fj; save.coins += a.mynt; persist(); };
  // ---------- vinst ----------
  R.win = (ctx, a) => {
    const w = Math.min(176, V.W - 16), h = 214, x = (V.W - w) / 2, y = Math.max(V.safeT + 30, (V.H - h) / 2 - 10);
    const p = panel(ctx, x, y, w, h, a.jakt ? t('Veckans ankjakt') : vinstTitel(a.n));
    // stjärnorna tänds en i taget
    for (let i = 0; i < 3; i++) {
      const on = i < a.stars && D.t > 0.35 + i * 0.35;
      if (i < a.stars && !a['s' + i] && D.t > 0.35 + i * 0.35) { a['s' + i] = 1; sfx('stjarna', i); fx.glitter(x + w / 2 - 30 + i * 30, p.y + 14, 5); }
      const im = bigStar(on), yy = p.y + 4 + (i === 1 ? -4 : 0);
      ctx.drawImage(im, Math.round(x + w / 2 - 41 + i * 30), Math.round(yy));
    }
    // belöningarna flyger till räknarna i rutan
    const ry = p.y + 36;
    if (!a.flog && D.t > 1.4) {
      a.flog = 1; a.fjShown = 0; a.myntShown = 0;
      for (let i = 0; i < 6; i++) fx.fly({ ikon: 'feather', from: [x + w / 2, p.y + 10], to: [x + 26, ry + 6], dur: 0.6, delay: i * 0.07, onArrive: () => { a.fjShown = Math.min(a.fj, a.fjShown + Math.ceil(a.fj / 6)); a.bumpF = 0.15; sfx('fjader'); } });
      for (let i = 0; i < 4; i++) fx.fly({ ikon: 'coin', from: [x + w / 2, p.y + 10], to: [x + w - 52, ry + 6], dur: 0.6, delay: 0.3 + i * 0.07, onArrive: () => { a.myntShown = Math.min(a.mynt, a.myntShown + Math.ceil(a.mynt / 4)); sfx('mynt'); } });
      vinstGe(a);
    }
    const fjS = a.flog ? a.fjShown : 0, myS = a.flog ? a.myntShown : 0;
    ctx.drawImage(icon('feather'), x + 20, ry); text(ctx, `+${fjS}`, x + 34, ry + 3, { bold: true, color: K.ink });
    ctx.drawImage(icon('coin'), x + w - 58, ry); text(ctx, `+${myS}`, x + w - 44, ry + 3, { bold: true, color: K.ink });
    if (a.bonus) text(ctx, t('Dagens bonus: dubbla fjädrar!'), x + w / 2, ry + 18, { align: 'center', color: K.rod2 });
    if (a.jakt) text(ctx, fit(t('Guldungen är räddad!'), w - 16, { bold: true }), x + w / 2, ry + 18, { align: 'center', bold: true, color: K.gron2 });
    // nästa mål (K10): bilden under bonusraden och klippt till sin ruta, «Redo att bygga!» på en egen rad (u3)
    const it = nextItem(), gy = ry + 34, by = y + h - 64;
    if (it) {
      const have = save.feathers - (a.flog ? a.fj - fjS : 0);
      ctx.save(); ctx.beginPath(); ctx.rect(x + 4, gy - 4, 56, by - 4 - (gy - 4)); ctx.clip();
      ctx.drawImage(itemIcon(it.id), x + 4, gy - 2);
      ctx.restore();
      text(ctx, fit(t('Nästa: {0}', t(it.namn)), w - 66), x + 58, gy, { color: K.ink });
      stegBar(ctx, x + 58, gy + 12, w - 72, it, have);
      text(ctx, `${Math.min(have, stegKost(it))}/${stegKost(it)}`, x + 58, gy + 23, { color: K.brun2 });
      if (have >= stegKost(it)) text(ctx, fit(t('Redo att bygga!'), w - 66, { bold: true }), x + 58, gy + 35, { bold: true, color: K.gron2 });
    }
    const nv = nastaVinterbana(a.n);   // s8: efter en vinterbana kommer nästa vinterbana
    // rutorna efter rundan (kistan, ny anka …) först, sedan nästa bana (rutan före banan köas efter dem)
    button(ctx, x + 12, by, w - 24, 28, nv ? t('Nästa vinterbana') : a.n >= ANTAL ? t('Dammen') : t('Nästa bana'), () => close(() => { if (nv) { G.afterRound(); G.play(nv); } else if (a.n >= ANTAL) { G.goto('home'); G.afterRound(); } else { G.afterRound(); G.play(save.lvl); } }), { stil: 'gron' });
    button(ctx, x + 12, by + 32, w - 24, 22, t('Till dammen'), () => close(() => { G.goto('home'); G.afterRound(); }), { stil: 'tra', ikon: 'duck' });
    G.targets.dammen = [x + 12, by + 32, w - 24, 22];
  };
  // ---------- slut på drag (K11, K20, K22) ----------
  // Första gången dragen tar slut (bana 3–7) bjuder dammvaktaren på 5 drag (p6). Sedan +3 drag gratis en gång per dag
  // (u7), +5 drag för mynt och från bana 8 Rädda banan. Räcker inte mynten blir Rädda banan den stora gula knappen och
  // myntknappen den lilla under (p2). «Ge upp» säger vad det kostar.
  R.lose = (ctx, S) => {
    const w = Math.min(176, V.W - 16), idag = dayNo(), ok = save.coins >= EXTRA_DRAG_MYNT, bw = w - 24;
    const forst = !save.gratisForst && S.n >= 3 && S.n <= 7, dagens = !forst && save.gratisDag !== idag;
    const visKop = !forst && canBuy() && save.sessions >= 2 && S.n >= 8 && erbjud('raddning', D.t0), raddaForst = visKop && !ok;
    const tips = forst ? t('Den här gången bjuder dammvaktaren på 5 drag.') : t('Tips: skjut mot kanten så studsar bubblan bakom de andra.'), tipsH = paraH(tips, w - 16);
    const gratis = (n) => () => { save.gratisDag = idag; if (n === 5) save.gratisForst = 1; persist(); sfx('stjarna', 1); G.st8('gratis_drag', { plats: n === 5 ? 'forsta' : 'dag' }); close(() => S.more(n)); };
    // utan mynt: butiken, och sedan tillbaka till «Slut på drag!» (p1: förut stod banan still med 0 drag efter köpet)
    const mynt = () => { if (!ok) { G.st8('pengar_racker_inte', { plats: 'extra_drag' }); close(() => { G.dlg.show('shop', 'mynt'); G.dlg.queue.push(['lose', S]); }); return; } save.coins -= EXTRA_DRAG_MYNT; persist(); sfx('mynt'); close(() => S.more(5)); G.st8('extra_drag_mynt'); };
    const radda = async () => { const r = await buy('raddning', 'slut_pa_drag'); if (r === 'ok') close(() => S.more(5)); };
    const pr = visKop ? priceText('raddning') : '';
    const K2 = [];   // [höjd, rita(by)]
    if (forst) K2.push([30, (by) => button(ctx, x + 12, by, bw, 30, t('+5 drag · gratis'), gratis(5), { stil: 'gron', pulse: true })]);
    else {
      if (dagens) K2.push([30, (by) => button(ctx, x + 12, by, bw, 30, t('+3 drag · gratis'), gratis(3), { stil: 'gron', sub: t('en gång per dag') })]);
      const myntKnapp = (by, liten) => button(ctx, x + 12, by, bw, 30, t('+5 drag · {0}', EXTRA_DRAG_MYNT), mynt, { stil: liten ? 'papper' : 'gul', ikon: 'coin', sub: ok ? pengar(EXTRA_DRAG_MYNT) : `${save.coins}/${EXTRA_DRAG_MYNT}  ${pengar(EXTRA_DRAG_MYNT)}`.trim() });
      const raddaKnapp = (by, stor) => button(ctx, x + 12, by, bw, stor ? 30 : 24, prisText(t('Rädda banan · {0}', pr || '…'), pr || '…', bw - 20), radda, { stil: stor ? 'gul' : 'bla', ikon: 'regn', disabled: !pr, sub: stor ? fit(t('+5 drag och en regnbåge'), bw - 6) : null });
      if (raddaForst) { K2.push([30, (by) => raddaKnapp(by, true)]); K2.push([30, (by) => myntKnapp(by, true)]); }
      else { K2.push([30, (by) => myntKnapp(by, false)]); if (visKop) K2.push([24, (by) => raddaKnapp(by, false)]); }
    }
    K2.push([22, (by) => button(ctx, x + 12, by, bw, 22, t('Ge upp (−1 hjärta)'), () => close(() => { G.st8('gav_upp', { plats: 'bana' + S.n }); const fore = hearts(); G.loseHeart(); G.dlg.show('lost', { n: S.n, fore }); }), { stil: 'tra' })]);
    const h = 53 + tipsH + K2.reduce((s, [kh]) => s + kh + 6, 0) + 4, x = (V.W - w) / 2, y = Math.max(V.safeT + 30, (V.H - h) / 2);
    const p = panel(ctx, x, y, w, h, t('Slut på drag!'));
    // s9: banans mål (ankor, fjäderbubblor eller taket) ur play.js
    const mr = S.malRad?.() || { bild: bubble('duck'), text: tn(S.total - S.freed, '{0} ankunge kvar', '{0} ankungar kvar') };
    ctx.drawImage(mr.bild, x + w / 2 - 8, p.y);
    text(ctx, fit(mr.text, p.w, { bold: true }), x + w / 2, p.y + 20, { align: 'center', bold: true, color: K.ink });
    para(ctx, tips, p.x, p.y + 34, p.w, { align: 'center', color: forst ? K.gron2 : K.brun2 });
    let by = p.y + 38 + tipsH;
    for (const [kh, rita] of K2) { rita(by); by += kh + 6; }
    if (visKop && !D.arg.visad) { D.arg.visad = 1; G.st8('erbjudande_visat', { plats: raddaForst ? 'radda_banan_forst' : 'radda_banan' }); }
  };
  // Hjärtverkstaden visas när förlusten känns: högst ett hjärta kvar, minst 3 förluster och inte köpt (p7).
  // Efter köpet kommer tackrutan och sedan «Banan förlorad» igen, så banan aldrig står still utan ruta.
  R.lost = (ctx, a) => {
    const n = a.n, hn = hearts(), visKop = canBuy() && !owns('hjartverk') && save.losses >= 3 && hn <= 1 && erbjud('hjartverk', D.t0);
    const w = Math.min(176, V.W - 16), h = 146 + (visKop ? VERK_H - 18 : 0), x = (V.W - w) / 2, y = Math.max(V.safeT + 22, (V.H - h) / 2);
    const p = panel(ctx, x, y, w, h, t('Banan förlorad'));
    // hjärtat brister (a14): hjärtana som en räknare; det förlorade lyfter ur raden till mitten, skakar, spricker i
    // två halvor som faller och tonas bort, och först då räknas talet ner. Spelas en gång per förlust (a.klar).
    const mx = maxHearts(), fore = a.fore ?? hn, spela = fore > hn && !a.klar, T0 = 0.25, T1 = 0.55, T2 = 0.8, tt = D.t;
    const visat = spela && tt < T2 ? fore : hn, rx = Math.round(x + w / 2 - mx * 7), ry = p.y + 8, img = icon('heart');
    for (let i = 0; i < mx; i++) { ctx.globalAlpha = i < visat && !(spela && i === hn && tt >= T0) ? 1 : 0.3; ctx.drawImage(img, rx + i * 14, ry); }
    ctx.globalAlpha = 1;
    if (spela && tt >= T0) {
      const sx = rx + hn * 14, sy = ry, mxp = Math.round(x + w / 2 - 6), myp = p.y - 3;
      if (tt < T2) {
        const k = ease(Math.min(1, (tt - T0) / (T1 - T0))), skak = tt > T1 ? Math.round(Math.sin(tt * 70)) : 0;
        const hx = Math.round(sx + (mxp - sx) * k) + skak, hy = Math.round(sy + (myp - sy) * k);
        ctx.drawImage(img, hx, hy);
        if (tt > T2 - 0.1) { ctx.fillStyle = K.ink; for (const [cx, cy] of [[6, 2], [5, 3], [6, 4], [5, 5], [6, 6], [5, 7], [6, 8]]) ctx.fillRect(hx + cx, hy + cy, 1, 1); }
      } else {
        if (!a.brast) { a.brast = 1; sfx('pop', 0); fx.burst(mxp + 6, myp + 6, PAL.rod[1], 7, 45); }
        const s = tt - T2, fall = Math.round(8 * s + 140 * s * s), ut = Math.round(4 + 22 * s);
        ctx.globalAlpha = Math.max(0, 1 - s / 0.7);
        ctx.drawImage(img, 0, 0, 6, 12, mxp - ut + 2, myp + fall, 6, 12);
        ctx.drawImage(img, 6, 0, 6, 12, mxp + 6 + ut - 2, myp + fall, 6, 12);
        ctx.globalAlpha = 1;
        if (s > 0.7) a.klar = 1;
      }
    }
    text(ctx, t('Hjärtan: {0}/{1}', visat, mx), x + w / 2, p.y + 24, { align: 'center', ...(spela && tt >= T2 && tt < T2 + 0.5 ? { bold: true, color: K.rod2 } : { color: K.ink }) });
    if (hn < mx) text(ctx, t('Nästa hjärta om {0}', fmtTid(nextHeartIn())), x + w / 2, p.y + 36, { align: 'center', color: K.brun2 });
    if (visKop) {
      verk(ctx, p.x, y + h - 62 - VERK_H, p.w, 'forlorad', () => { D.bought('hjartverk'); D.queue.push(['lost', a]); });
      if (!a.visad) { a.visad = 1; G.st8('erbjudande_visat', { plats: 'forlorad_hjartverk' }); }
    }
    button(ctx, x + 12, y + h - 58, w - 24, 26, t('Försök igen'), () => close(() => G.play(n)), { stil: 'gron' });
    button(ctx, x + 12, y + h - 28, w - 24, 20, t('Till dammen'), () => close(() => G.goto('home')), { stil: 'tra' });
  };
  // ---------- Hjärtverkstaden som en egen rad (p5, p7): namnet, vad den ger och en prisknapp som bara är så bred som priset ----------
  const VERK_H = 40;
  function verk(ctx, x, y, w, plats, efter) {
    ctx.fillStyle = 'rgba(246,208,80,0.35)'; ctx.fillRect(x, y, w, VERK_H - 2);
    ctx.drawImage(icon('heart'), x + 3, y + 2);
    text(ctx, fit(t(PRODUCTS.hjartverk.namn), w - 22, { bold: true }), x + 17, y + 5, { bold: true, color: K.ink });
    const pr = priceText('hjartverk'), bw = Math.max(54, Math.min(76, tw(pr || '…', { bold: true }) + 10)), room = w - bw - 9;
    wrap(t('8 hjärtan, dubbelt så snabbt'), room).slice(0, 2).forEach((r, j, a) => text(ctx, a.length > 1 && j === 1 ? fit(r, room) : r, x + 3, y + 17 + j * 10, { color: K.brun2 }));
    button(ctx, x + w - bw - 2, y + 13, bw, 23, pr || '…', async () => { if ((await buy('hjartverk', plats)) === 'ok') close(efter); }, { stil: 'gul', disabled: !pr });
  }
  // ---------- hjärtan ----------
  R.hearts = (ctx) => {
    // utan hjärtan (m2): rubriken säger det, tiden tills alla är fulla och vägen via dagens gåva när den väntar
    const hn = hearts(), mx = maxHearts(), tom = hn <= 0, gava = tom && giftReady();
    const w = Math.min(176, V.W - 16), visKop = canBuy() && !owns('hjartverk') && save.losses >= 3 && erbjud('hjartverk', D.t0), x = (V.W - w) / 2;
    const info = t('Du förlorar ett hjärta när en bana går förlorad. Ett nytt kommer var {0}:e minut.', owns('hjartverk') ? 10 : 20), infoH = paraH(info, w - 16), iy = tom ? 46 : 34;
    const h = 15 + iy + infoH + 6 + (gava ? 30 : 0) + 36 + (visKop ? VERK_H + 2 : 0) + 20 + 8, y = Math.max(V.safeT + 22, (V.H - h) / 2);
    if (visKop && D.hvRuta !== D.t0) { D.hvRuta = D.t0; G.st8('erbjudande_visat', { plats: 'hjartan_hjartverk' }); }   // p3
    const p = panel(ctx, x, y, w, h, tom ? t('Inga hjärtan kvar') : t('Hjärtan'), () => close());
    for (let i = 0; i < mx; i++) { ctx.globalAlpha = i < hn ? 1 : 0.3; ctx.drawImage(icon('heart'), Math.round(x + w / 2 - mx * 7 + i * 14), p.y + 2); }
    ctx.globalAlpha = 1;
    text(ctx, hn >= mx ? t('Alla hjärtan är fulla!') : t('Nästa hjärta om {0}', fmtTid(nextHeartIn())), x + w / 2, p.y + 20, { align: 'center', color: K.ink });
    if (tom) text(ctx, t('Alla fulla om {0}', fmtTid(Math.max(0, fullHeartsAt() - Date.now()))), x + w / 2, p.y + 32, { align: 'center', bold: true, color: K.ink });
    para(ctx, info, p.x, p.y + iy, p.w, { align: 'center', color: K.brun2 });
    let by = p.y + iy + 6 + infoH;
    if (gava) { button(ctx, x + 12, by, w - 24, 24, t('Hämta dagens gåva'), () => close(() => G.dlg.show('gift')), { stil: 'gron', ikon: 'gift', pulse: true }); by += 30; }
    const ok = save.coins >= HJARTAN_MYNT;
    button(ctx, x + 12, by, w - 24, 30, t('Fyll på · {0}', HJARTAN_MYNT), () => { if (hn >= mx) return; if (!ok) { G.st8('pengar_racker_inte', { plats: 'hjartan' }); close(() => G.dlg.show('shop', 'mynt')); return; } save.coins -= HJARTAN_MYNT; G.st8('mynt_hjartan'); refillHearts(); sfx('stjarna', 2); close(); }, { stil: 'gul', ikon: 'coin', disabled: hn >= mx, sub: pengar(HJARTAN_MYNT) });
    by += 36;
    if (visKop) { verk(ctx, p.x, by, p.w, 'hjartan', () => D.bought('hjartverk')); by += VERK_H + 2; }
    button(ctx, x + 12, by, w - 24, 20, t('Vänta'), () => close(), { stil: 'tra' });
  };
  // ---------- hjälpmedlen när de är slut (K22) ----------
  const BOOSTNAMN = { bomb: 'Bomb', regn: 'Regnbåge', sikte: 'Sikte' };
  const BOOSTTEXT = { bomb: 'Spränger alla bubblor runt där den landar.', regn: 'Blir samma färg som bubblorna den träffar.', sikte: 'Visar hela banan och var bubblan fastnar, i fem skott.' };
  R.boost = (ctx, a) => {
    const w = Math.min(176, V.W - 16), h = 168, x = (V.W - w) / 2, y = (V.H - h) / 2, k = a.k;
    const p = panel(ctx, x, y, w, h, t(BOOSTNAMN[k]), () => close());
    ctx.drawImage(icon(k === 'sikte' ? 'aim' : k), x + w / 2 - 6, p.y);
    para(ctx, t(BOOSTTEXT[k]), p.x, p.y + 16, p.w, { align: 'center', color: K.ink });
    para(ctx, t('Gratis: i dagens gåva vid dammen.'), p.x, p.y + 18 + paraH(t(BOOSTTEXT[k]), p.w), p.w, { align: 'center', color: K.brun2 });
    const pris = BOOST_MYNT[k], ok = save.coins >= pris;
    button(ctx, x + 12, y + h - 66, w - 24, 30, t('Köp 1 · {0}', pris), () => { if (!ok) { G.st8('pengar_racker_inte', { plats: 'hjalpmedel' }); close(() => G.dlg.show('shop', 'mynt')); return; } save.coins -= pris; G.st8('mynt_hjalpmedel', { plats: k }); save.boost[k] = (save.boost[k] || 0) + 1; persist(); sfx('mynt'); close(); }, { stil: 'gul', ikon: 'coin', sub: ok ? pengar(pris) : `${t('Köp mynt')}  ${pengar(pris)}`.trim() });
    button(ctx, x + 12, y + h - 30, w - 24, 20, t('Stäng'), () => close(), { stil: 'tra' });
  };
  // ---------- butiken (K24): erbjudandet, det bästa köpet, paketen, mynten; allt syns utan rullning ----------
  // innehållet i ett köp som ikoner med antal (u5): hjärtan, mynt, hjälpmedlen (samma antal delar ×N) och gyllene ankungen.
  // kort = utan ordet «hjärtan» när raden inte räcker
  const innehall = (P, kort) => {
    const g = [];
    if (P.drag) return [{ ik: ['regn'], s: t('+5 drag och en regnbåge') }];
    if (P.hjartan) g.push({ ik: ['heart'], s: kort ? String(P.hjartan) : P === PRODUCTS.hjartverk ? t('8 hjärtan, dubbelt så snabbt') : tn(P.hjartan, '{0} hjärta', '{0} hjärtan') });
    if (P.coins) g.push({ ik: ['coin'], s: t('{0}', P.coins) });
    const bo = ['bomb', 'regn', 'sikte'].filter((b) => P[b]);
    for (const n of [...new Set(bo.map((b) => P[b]))]) g.push({ ik: bo.filter((b) => P[b] === n).map((b) => (b === 'sikte' ? 'aim' : b)), s: '×' + n });
    if (P.ras) g.push({ ik: ['guld'], s: '' });
    return g;
  };
  const innehallW = (g) => g.reduce((s, x) => s + x.ik.length * 12 + (x.s ? tw(x.s) + 1 : 0) + 5, -5);
  function ritaInnehall(ctx, g, x, y, maxW) {
    for (const x0 of g) {
      for (const ik of x0.ik) { if (ik === 'guld') ctx.drawImage(duckling(0, 0, 'guld'), x, y); else ctx.drawImage(icon(ik), x, y); x += ik === 'guld' ? 13 : 12; }
      if (x0.s) x += 1 + text(ctx, fit(x0.s, maxW), x, y + 3, { color: K.brun2 });
      x += 5;
    }
  }
  R.shop = (ctx) => {
    // kommer spelaren hit från «Slut på drag» finns Rädda banan överst, även när erbjudandet redan har visats i passet
    const lose = D.queue.find((q) => q[0] === 'lose'), radd = lose && save.sessions >= 2 && lose[1].n >= 8;
    const off = offerLeft(), rows = (radd ? ['raddning'] : []).concat(off ? ['ankpaket'] : []).concat(ORDER.filter((k) => !(PRODUCTS[k].once && owns(k))));
    // 42 px per rad: namn och pris, etiketten, innehållet. Räcker inte skärmen (iPhone SE) blir raderna 30 px och
    // etiketten och innehållet delar rad två. Allt syns utan rullning (K24).
    const fri = V.H - V.safeT - V.safeB - 24, hel = 74 + rows.length * 42 <= fri, rh = hel ? 42 : 30;
    const w = Math.min(196, V.W - 8), h = 74 + rows.length * rh, x = (V.W - w) / 2, y = Math.max(V.safeT + 22, (V.H - h) / 2);
    const p = panel(ctx, x, y, w, h, t('Butik'), () => close());
    ctx.drawImage(icon('coin'), p.x, p.y); text(ctx, String(save.coins), p.x + 14, p.y + 3, { bold: true, color: K.ink });
    if (!canBuy()) text(ctx, t('Köp finns i appen'), x + w - 10, p.y + 3, { align: 'right', color: K.brun2 });
    rows.forEach((k, i) => {
      const P = PRODUCTS[k], ry = p.y + 16 + i * rh;
      ctx.fillStyle = k === 'ankpaket' ? 'rgba(246,208,80,0.35)' : i % 2 ? 'rgba(200,164,104,0.18)' : 'rgba(0,0,0,0)'; ctx.fillRect(p.x - 3, ry - 2, p.w + 6, rh - 2);
      const pr = priceText(k), lab = pr || (canBuy() ? '…' : P.usd), bw = Math.max(54, Math.min(76, tw(lab, { bold: true }) + 10)), room = p.w - bw - 4;
      text(ctx, fit(t(P.namn), room, { bold: true }), p.x, ry + 2, { bold: true, color: K.ink });
      // rad två: etiketten (Bäst värde / tid kvar)
      let lx = p.x;
      const tag = k === 'ankpaket' ? t('{0} h kvar', Math.ceil(off / 3600e3)) : P.tag ? t(P.tag) : '';
      if (tag) { const tw0 = Math.min(room, tw(tag) + 6); ctx.fillStyle = K.rod2; ctx.fillRect(lx, ry + 12, tw0, 11); text(ctx, fit(tag, tw0 - 4), lx + tw0 / 2, ry + 14, { align: 'center', color: K.cream }); lx += tw0 + 4; }
      // innehållet: under etiketten (hela bredden), eller på rad två när det inte finns någon etikett och det ryms bredvid priset
      let g = innehall(P), gw = innehallW(g);
      if (hel) {
        if (!tag && gw <= room) ritaInnehall(ctx, g, p.x, ry + 12, room);
        else if (!tag && g.length === 1 && g[0].ik.length === 1 && wrap(g[0].s, room - 14).length === 2) {
          ctx.drawImage(icon(g[0].ik[0]), p.x, ry + 12);
          wrap(g[0].s, room - 14).forEach((r, j) => text(ctx, r, p.x + 13, ry + 15 + j * 11, { color: K.brun2 }));
        } else { if (gw > p.w) { g = innehall(P, true); gw = innehallW(g); } ritaInnehall(ctx, g, p.x, ry + 26, p.w - 4); }
      } else {
        const rest = room - (lx - p.x);
        if (gw > rest) { g = innehall(P, true); gw = innehallW(g); }
        if (gw <= rest) ritaInnehall(ctx, g, lx, ry + 12, rest); else if (rest > 24) text(ctx, fit(t(P.text), rest), lx, ry + 14, { color: K.brun2 });
      }
      button(ctx, p.x + p.w - bw, ry + (hel ? 3 : 0), bw, 24, lab, async () => { const r = await buy(k, D.arg || 'butik'); if (r === 'ok' && k === 'raddning') { D.queue.splice(D.queue.indexOf(lose), 1); close(() => lose[1].more(5)); } else if (r === 'ok') close(() => D.bought(k)); else if (r === 'web') G.flash = { s: t('Köp finns i appen'), life: 2 }; }, { stil: 'gul', disabled: canBuy() && !pr });
    });
    button(ctx, x + 12, y + h - 30, w - 24, 20, t('Återställ köp'), async () => { const n = await restore(); G.flash = { s: typeof n === 'number' ? t('Köpen är återställda') : t('Köp finns i appen'), life: 2 }; }, { stil: 'tra' });
  };
  // startpaketet (K23): en gång efter första riktiga vinsten, från pass 3, gäller i 72 h
  R.offer = (ctx) => {
    // tiden på en egen rad under texten, hur många rader texten än blir på språket (u9, p5)
    const w = Math.min(176, V.W - 16), txt = t('och en gyllene ankunge till dammen. Bara nu, för nya dammvaktare.'), th = paraH(txt, w - 16);
    const h = 142 + th, x = (V.W - w) / 2, y = (V.H - h) / 2, P = PRODUCTS.ankpaket;
    const p = panel(ctx, x, y, w, h, t(P.namn), () => close());
    ctx.drawImage(duckling(Math.floor(V.t * 6) % 2, 0, 'guld'), x + w / 2 - 6, p.y);
    const items = [['regn', '×3'], ['bomb', '×3'], ['coin', t('{0}', 1000)]];
    items.forEach(([ik, s], i) => { const ix = x + 26 + i * 44; ctx.drawImage(icon(ik), ix, p.y + 20); text(ctx, s, ix + 6, p.y + 34, { align: 'center', bold: true, color: K.ink }); });
    para(ctx, txt, p.x, p.y + 50, p.w, { align: 'center', color: K.brun2 });
    text(ctx, t('{0} h kvar', Math.ceil(offerLeft() / 3600e3)), x + w / 2, p.y + 52 + th, { align: 'center', bold: true, color: K.rod2 });
    const pr = priceText('ankpaket');
    button(ctx, x + 12, y + h - 58, w - 24, 26, pr ? t('Köp · {0}', pr) : t('Köp'), async () => { const r = await buy('ankpaket', 'startpaket'); if (r === 'ok') close(() => D.bought('ankpaket')); else if (r === 'web') G.flash = { s: t('Köp finns i appen'), life: 2 }; }, { stil: 'gul', disabled: canBuy() && !pr });
    button(ctx, x + 12, y + h - 28, w - 24, 20, t('Inte nu'), () => close(), { stil: 'tra' });
  };
  // tack efter ett köp, med en knapp som använder det nya (K12)
  R.reward = (ctx, a) => {
    const w = Math.min(170, V.W - 16), h = 130, x = (V.W - w) / 2, y = (V.H - h) / 2;
    const p = panel(ctx, x, y, w, h, a.title);
    ctx.drawImage(icon(a.ikon || 'star'), x + w / 2 - 6, p.y);
    para(ctx, a.text, p.x, p.y + 16, p.w, { align: 'center', color: K.ink });
    button(ctx, x + 12, y + h - 32, w - 24, 24, a.knapp || t('Toppen!'), () => close(a.go), { stil: 'gron' });
    if (!a.fl) { a.fl = 1; fx.confetti(V.W, V.H * 0.6); sfx('vinst'); }
  };
  // ---------- dagens gåva ----------
  R.gift = (ctx) => {
    const w = Math.min(190, V.W - 8), h = 160, x = (V.W - w) / 2, y = (V.H - h) / 2;
    const p = panel(ctx, x, y, w, h, t('Dagens gåva'), () => close());
    const ready = giftReady(), n = ready ? streakNext() : save.streak, idx = (n - 1) % 7;
    text(ctx, tn(n, '{0} dag i rad', '{0} dagar i rad'), x + w / 2, p.y, { align: 'center', bold: true, color: K.ink });
    const cw = Math.floor((p.w + 2) / 7);
    GAVOR.forEach((g, i) => {
      const cx0 = p.x + i * cw, cy0 = p.y + 14, cur = i === idx, done = i < idx || (!ready && i === idx);
      ctx.fillStyle = cur ? K.gul : done ? 'rgba(134,192,74,0.5)' : 'rgba(200,164,104,0.35)'; ctx.fillRect(cx0, cy0, cw - 2, 40);
      text(ctx, String(i + 1), cx0 + (cw - 2) / 2, cy0 + 2, { align: 'center', color: K.brun2 });
      const ik = g.bomb ? 'bomb' : g.regn ? 'regn' : 'coin', shake = cur && ready ? Math.round(Math.sin(V.t * 18) * (Math.sin(V.t * 2) > 0.6 ? 1 : 0)) : 0;
      ctx.drawImage(icon(done && !cur ? 'check' : ik), Math.round(cx0 + (cw - 14) / 2) + shake, cy0 + 13);
      text(ctx, g.coins ? String(g.coins) : '×1', cx0 + (cw - 2) / 2, cy0 + 28, { align: 'center', color: K.ink });
    });
    para(ctx, t('Kom tillbaka i morgon – gåvan växer för varje dag i rad.'), p.x, p.y + 60, p.w, { align: 'center', color: K.brun2 });
    // s2: samma löfte som notisen – dagens bana ger dubbla fjädrar
    const dag = dagensOppen(); if (dag) para(ctx, t('Dagens bana {0} ger dubbla fjädrar.', dag.n), p.x, p.y + 84, p.w, { align: 'center', color: K.gron2 });
    if (ready) button(ctx, x + 12, y + h - 32, w - 24, 26, t('Hämta'), () => {
      const r = claimGift(); if (!r) return;
      const from = [p.x + idx * cw + cw / 2, p.y + 34];
      fx.glitter(from[0], from[1], 6);
      if (r.g.coins) for (let i = 0; i < 5; i++) fx.fly({ ikon: 'coin', from, to: [V.W - 50, V.safeT + 12], dur: 0.7, delay: 0.1 + i * 0.06, onArrive: () => sfx('mynt') });
      for (const b of ['bomb', 'regn', 'sikte']) if (r.g[b]) fx.fly({ ikon: b === 'sikte' ? 'aim' : b, from, to: [V.W / 2, V.H - 40], dur: 0.8, onArrive: () => sfx('stjarna', 1) });
      G.st8('gava_hamtad'); G.guide.event('gava');
      close();
    }, { stil: 'gron', pulse: true });
    else button(ctx, x + 12, y + h - 30, w - 24, 22, t('Stäng'), () => close(), { stil: 'tra' });
    G.targets.hamta = [x + 12, y + h - 32, w - 24, 26];
  };
  // ---------- dammen: alla tolv byggen ----------
  R.dammen = (ctx) => {
    // tre kolumner × fyra rader: bilden, namnet under och priset (eller bocken) under namnet
    const nx = nextItem(), w = Math.min(204, V.W - 6), x = (V.W - w) / 2;
    // räcker fjädrarna står det att nästa sak kan byggas (förut stod det «Saknas 0 fjädrar till …»)
    const foot = !nx ? t('Hela dammen är byggd!') : save.feathers >= stegKost(nx) ? `${t(nx.namn)}: ${t('Redo att bygga!')}` : t('Saknas {0} fjädrar till nästa steg: {1}.', stegKost(nx) - save.feathers, t(nx.namn));
    // långa namn på två rader (u9) när skärmen räcker till; på låga skärmar (iPhone SE) tas namnen bort och bara bild + pris visas
    const cw = Math.floor((w - 16) / 3), rader = strandItems().map((it) => tvaRader(t(it.namn), cw - 2)), tva = rader.some((r) => r.length > 1);
    const footH = paraH(foot, w - 16), rum = V.H - V.safeT - V.safeB - 50 - footH, compact = rum < 4 * 66, hog = tva && rum >= 4 * 75;
    const ch = compact ? 57 : hog ? 75 : 66, h = 40 + 4 * ch + footH, y = Math.max(V.safeT + 12, Math.min(Math.max(V.safeT + 22, (V.H - h) / 2), V.H - V.safeB - h - 2));
    const p = panel(ctx, x, y, w, h, t(dammTitel()), () => close());
    ctx.drawImage(icon('feather'), p.x, p.y - 1); text(ctx, String(save.feathers), p.x + 14, p.y + 2, { bold: true, color: K.ink });
    strandItems().forEach((it, i) => {
      const cx0 = p.x + (i % 3) * cw, cy0 = p.y + 14 + Math.floor(i / 3) * ch, mx = cx0 + cw / 2;
      const built = save.built.includes(it.id), cur = it === nx;
      if (cur) { ctx.fillStyle = 'rgba(246,208,80,0.35)'; ctx.fillRect(cx0, cy0, cw - 2, ch - 2); }
      ctx.globalAlpha = built || cur ? 1 : 0.5;
      ctx.drawImage(itemIcon(it.id), Math.round(mx - 28), cy0);
      ctx.globalAlpha = 1;
      const r = rader[i];
      if (hog) r.forEach((s, j) => text(ctx, s, mx, cy0 + (r.length > 1 ? 43 + j * 10 : 48), { align: 'center', color: K.ink }));
      else if (!compact) text(ctx, fit(t(it.namn), cw - 2), mx, cy0 + 44, { align: 'center', color: K.ink });
      const ky = cy0 + (compact ? 43 : hog ? 62 : 52);
      if (built) ctx.drawImage(icon('check'), Math.round(mx - 6), ky);
      else { const s = betalt(it) ? `${betalt(it)}/${it.kost}` : String(it.kost), ww = 14 + tw(s); ctx.drawImage(icon('feather'), Math.round(mx - ww / 2), ky); text(ctx, s, Math.round(mx - ww / 2) + 14, ky + 3, { color: cur ? K.ink : K.gra }); }
    });
    para(ctx, foot, p.x, p.y + 16 + 4 * ch, p.w, { color: K.brun2 });
  };
  // ---------- vinterdammen (s8): tio vinterbanor och snögubben, ritas i vinter.js ----------
  R.vinter = (ctx) => vinterRuta(ctx, G, close);
  // ---------- banorna (kartan): vikarna som flikar, 40 banor per vik ----------
  // sex banor per rad (26 px = 52 pt), flikarna med vikarnas namn och stjärnor som går att se (u8)
  R.banor = (ctx) => {
    // s10: sex vikar ger två rader flikar när de ryms; låga skärmar får en rad och 2 px tätare rader
    const COLS = 6, rader = Math.ceil(PER_VIK / COLS), rum = V.H - V.safeT - V.safeB - 14;
    const TR = VIKAR > 5 && 73 + 22 + rader * 30 <= rum ? 2 : 1, EX = (TR - 1) * 22;
    const RP = 73 + EX + rader * 32 <= rum ? 32 : 30;
    const w = Math.min(196, V.W - 8), h = 73 + EX + rader * RP, x = (V.W - w) / 2, y = Math.max(V.safeT + 12, Math.min(Math.max(V.safeT + 22, (V.H - h) / 2), V.H - V.safeB - h - 2));
    const p = panel(ctx, x, y, w, h, t('Banor'), () => close());
    D.vik ??= Math.min(VIKAR - 1, Math.floor((save.lvl - 1) / PER_VIK));
    text(ctx, `${t('Stjärnor')}: ${totStars()}`, p.x, p.y, { color: K.ink });
    // s1: Stjärnkistan till höger på samma rad (ikonen, stapeln och 12/20); trycket öppnar kistan
    if (NYTT) { const s = `${kistaVisat()}/${KISTA_MAL}`, sw = tw(s), kx = p.x + p.w - sw - 52;
      ctx.drawImage(kistaIkon(), kx, p.y - 3); bar(ctx, kx + 14, p.y, 34, kistaVisat() / KISTA_MAL, 6, K.gul); text(ctx, s, p.x + p.w, p.y, { align: 'right', color: K.ink });
      if (kistaFull()) reddot(ctx, kx + 9, p.y - 5);
      hits.add(kx - 2, p.y - 9, p.x + p.w - kx + 4, 20, () => G.dlg.swap('kista', {})); }
    const per = Math.ceil(VIKAR / TR), tabW = Math.floor(p.w / per), kort = vikKort();
    for (let v = 0; v < VIKAR; v++) {
      const open = save.lvl > v * PER_VIK, tx = p.x + (v % per) * tabW, ty = p.y + 12 + Math.floor(v / per) * 22, stil = D.vik === v ? 'gul' : open ? 'papper' : 'gra';
      button(ctx, tx, ty, tabW - 2, 20, '', () => { if (open) D.vik = v; }, { stil, disabled: !open, onDisabled: () => { G.flash = { s: t('Klara bana {0} först', v * PER_VIK), life: 2 }; } });
      // namnet i vanlig stil (fet tar för mycket plats), och följer knappen ner när den trycks
      const d = hits.isHeld(tx, ty - 1, tabW - 2, 22) ? 2 : 0;
      text(ctx, fit(kort[v], tabW - 6), tx + (tabW - 2) / 2, ty + 6 + d, { align: 'center', color: stil === 'gra' ? '#f0e4cc' : K.ink });
    }
    text(ctx, t(VIK[D.vik].namn), x + w / 2, p.y + 36 + EX, { align: 'center', bold: true, color: K.ink });
    const cw = Math.floor(p.w / COLS);
    for (let i = 0; i < PER_VIK; i++) {
      const n = D.vik * PER_VIK + i + 1, cx0 = p.x + (i % COLS) * cw, cy0 = p.y + 50 + EX + Math.floor(i / COLS) * RP, open = n <= save.lvl;
      const st = save.stars[n] || 0;
      // s2: dagens bana är gul med en fjäder (dubbla fjädrar), om fjädern och numret ryms
      const dg = open && dagensOppen()?.n === n, fj = dg && tw(String(n), { bold: true }) + 15 <= cw - 4;
      button(ctx, cx0, cy0, cw - 2, 22, open ? String(n) : '', () => close(() => G.play(n)), { stil: dg ? 'gul' : n === save.lvl ? 'gron' : open ? 'papper' : 'gra', ikon: fj ? 'feather' : undefined, disabled: !open, sound: 'klick', onDisabled: () => { G.flash = { s: t('Klara bana {0} först', save.lvl), life: 1.6 }; } });
      if (!open) ctx.drawImage(icon('lock'), cx0 + (cw - 14) / 2, cy0 + 4);
      for (let s = 0; s < 3; s++) ctx.drawImage(miniStjarna(s < st), Math.round(cx0 + (cw - 2) / 2 - 11 + s * 7), cy0 + 23);
    }
  };
  // ---------- paus (K8) och meny ----------
  const toggle = (lab, on, f) => [lab + ': ' + (on ? t('På') : t('Av')), f];
  // «Börja om (−1 hjärta)» när banan är påbörjad (m3): ett tryck i stället för Lämna → dammen → Spela.
  // Tar det sista hjärtat startar banan inte; spelaren hamnar vid dammen med rutan Hjärtan (m2).
  R.pause = (ctx, S) => {
    const igang = !!(S && S.shots && !S.over);
    const rows = [[t('Fortsätt'), () => close(), 'gron']];
    if (igang) rows.push([t('Börja om (−1 hjärta)'), () => close(() => { G.loseHeart(); G.st8('borja_om', { plats: 'bana' + S.n }); if (hearts() > 0) G.play(S.n); else { G.goto('home'); G.play(S.n); } })]);
    rows.push(toggle(t('Ljud'), LJUD.ljud, () => setLjud('ljud', !LJUD.ljud)), toggle(t('Musik'), LJUD.musik, () => setLjud('musik', !LJUD.musik)),
      [t('Guide'), () => close(() => G.guide.replay())], [t('Språk'), () => G.dlg.swap('lang')], [S && S.shots ? t('Lämna banan (−1 hjärta)') : t('Startmenyn'), () => close(() => { if (S && S.shots && !S.over) G.loseHeart(); G.goto('home'); }), 'rod']);
    list(ctx, t('Paus'), rows);
  };
  R.meny = (ctx) => {
    const rows = [toggle(t('Ljud'), LJUD.ljud, () => setLjud('ljud', !LJUD.ljud)), toggle(t('Musik'), LJUD.musik, () => setLjud('musik', !LJUD.musik))];
    if (G.notes.available()) rows.push(toggle(t('Påminnelser'), G.notes.on(), () => G.notes.set(!G.notes.on())));
    if (NYTT && save.lvl >= 6) rows.push(toggle(fit(t('Välj hjälpmedel'), Math.min(170, V.W - 16) - 22 - tw(': ' + t(save.foreAv ? 'Av' : 'På'), { bold: true }), { bold: true }), !save.foreAv, () => { save.foreAv = !save.foreAv; persist(); }));   // s7
    rows.push([t('Språk'), () => G.dlg.swap('lang')], [t('Guide'), () => close(() => G.guide.replay())], [t('Fler spel från 8bitcat'), () => G.dlg.swap('more')]);
    if (APP_STORE_ID) rows.push([t('Betygsätt spelet'), () => { S8('betyg', 'knapp'); window.open(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`, '_blank'); }]);
    rows.push([t('Integritet'), () => window.open(WEB + 'privacy.html', '_blank')]);
    list(ctx, t('Meny'), rows, `v${VERSION}`);
  };
  function list(ctx, title, rows, foot) {
    // raderna krymper till 24 när de inte får plats (iPhone SE med många rader)
    const rh = Math.max(24, Math.min(26, Math.floor((V.H - V.safeT - V.safeB - 52 - (foot ? 10 : 0)) / rows.length))), w = Math.min(170, V.W - 16), h = 26 + rows.length * rh + (foot ? 10 : 0), x = (V.W - w) / 2, y = Math.max(V.safeT + 22, (V.H - h) / 2);
    const p = panel(ctx, x, y, w, h, title, () => close());
    rows.forEach(([lab, f, stil], i) => { button(ctx, p.x, p.y + 2 + i * rh, p.w, 22, lab, f, { stil: stil || 'papper' }); G.targets['rad' + i] = [p.x, p.y + 2 + i * rh, p.w, 22]; });
    if (foot) text(ctx, foot, x + w / 2, y + h - 12, { align: 'center', color: K.papper4 });
  }
  R.lang = (ctx) => {
    const rh = 23, w = Math.min(190, V.W - 8), rowsN = Math.ceil(LANGS.length / 2), h = 30 + rowsN * rh, x = (V.W - w) / 2, y = Math.max(V.safeT + 22, (V.H - h) / 2);
    const p = panel(ctx, x, y, w, h, t('Språk'), () => close());
    // ett udda sista språk får hela raden (Bahasa Indonesia)
    LANGS.forEach(([id, namn], i) => button(ctx, p.x + (i % 2) * (p.w / 2 + 1), p.y + Math.floor(i / 2) * rh, i === LANGS.length - 1 && i % 2 === 0 ? p.w : p.w / 2 - 1, 21, namn, () => { setLang(id); persist(); close(); }, { stil: id === LANG ? 'gul' : 'papper' }));
  };
  // ---------- notisfrågan (K26): egen ruta med ett konkret löfte ----------
  R.notis = (ctx) => {
    const w = Math.min(170, V.W - 16), h = 140, x = (V.W - w) / 2, y = (V.H - h) / 2;
    const p = panel(ctx, x, y, w, h, t('Påminnelser'));
    ctx.drawImage(icon('heart'), x + w / 2 - 6, p.y);
    para(ctx, t('Ska jag säga till när hjärtana är fulla och dagens gåva väntar?'), p.x, p.y + 16, p.w, { align: 'center', color: K.ink });
    button(ctx, x + 12, y + h - 58, w - 24, 26, t('Ja, gärna'), () => close(() => G.notes.yes()), { stil: 'gron' });
    button(ctx, x + 12, y + h - 28, w - 24, 20, t('Inte nu'), () => close(() => G.notes.no()), { stil: 'tra' });
  };
  // ---------- Fler spel från 8bitcat ----------
  R.more = (ctx) => {
    if (!moreList) { moreList = MORE_RESERV.slice(); window.flerspel8?.hamta({ app: 'bubbleducks', bundle: BUNDLE, reserv: MORE_RESERV }).then((l) => { if (l?.length) moreList = l; }).catch(() => {}); }
    const rh = 22, w = Math.min(190, V.W - 8), h = Math.min(V.H - V.safeT - V.safeB - 40, 30 + Math.min(10, moreList.length) * rh), x = (V.W - w) / 2, y = Math.max(V.safeT + 22, (V.H - h) / 2);
    const p = panel(ctx, x, y, w, h, t('Fler spel'), () => close());
    const n = Math.floor((p.h + 4) / rh);
    moreList.slice(0, n).forEach((m, i) => {
      const ry = p.y + i * rh;
      if (m.ikon && !moreImgs[m.id]) { const im = new Image(); im.onload = () => { moreImgs[m.id] = im; }; im.src = m.ikon; moreImgs[m.id] = 0; }
      if (moreImgs[m.id]) ctx.drawImage(moreImgs[m.id], p.x, ry, 18, 18); else { ctx.fillStyle = K.papper3; ctx.fillRect(p.x, ry, 18, 18); }
      text(ctx, m.namn.length > 26 ? m.namn.slice(0, 25) + '…' : m.namn, p.x + 22, ry + 5, { color: K.ink });
      hits.add(p.x - 2, ry - 2, p.w + 4, rh, () => { S8('flerSpel', String(m.id)); window.open(m.url || `https://apps.apple.com/app/id${m.id}?pt=129555837&ct=bubbleducks-flerspel&mt=8`, '_blank'); });
    });
  };
  // ---------- tips (K14): en rad om vad det nya är ----------
  R.tip = (ctx, a) => {
    const w = Math.min(176, V.W - 16), th = paraH(a.text, w - 16), h = 70 + th, x = (V.W - w) / 2, y = (V.H - h) / 2;
    const p = panel(ctx, x, y, w, h, a.title);
    if (a.bild) ctx.drawImage(a.bild, x + w / 2 - 8, p.y);
    else if (a.bubbla) ctx.drawImage(bubble(a.bubbla, 1, a.is ? 1 : 0), x + w / 2 - 8, p.y);
    para(ctx, a.text, p.x, p.y + 20, p.w, { align: 'center', color: K.ink });
    button(ctx, x + 12, y + h - 30, w - 24, 22, t('Okej'), () => close(), { stil: 'gron' });
  };

  metaRutor(G, D, R, close);

  // ---------- kön ----------
  Object.assign(D, {
    show(name, arg) { if (D.open === name && name !== 'tip') return; if (name === 'lose' && (G.sceneName !== 'play' || G.scene?.S !== arg || !arg.over)) return; if (D.open) { if (!D.queue.some((q) => q[0] === name)) D.queue.push([name, arg]); return; } D.open = name; D.arg = arg; D.t = 0; D.t0 = (D.t0 || 0) + 1; D.closing = 0; if (name === 'shop') S8('butik', arg || 'start'); },
    swap(name, arg) { D.open = name; D.arg = arg; D.t = 0; },
    back: () => close(),
    autoOpen() { if (giftReady() && save.guide.klar && save.wins > 0) D.show('gift'); },   // högst en ruta av sig själv per start (K9)
    bought(k) {
      const P = PRODUCTS[k];
      const a = k === 'ankpaket' ? { title: t('Tack!'), text: t('Regnbågar, bomber och mynt är dina, och en gyllene ankunge simmar i dammen.'), ikon: 'duck', knapp: t('Till dammen'), go: () => G.goto('home') }
        : k === 'hjartverk' ? { title: t(P.namn), text: t('Nu har du 8 hjärtan och de fylls på dubbelt så fort.'), ikon: 'heart' }
          : k === 'dammkung' ? { title: t(P.namn), text: t('Allt är ditt: hjärtverkstaden, mynten, hjälpmedlen och guldbåthuset i dammen.'), ikon: 'star' }
            : k === 'raddning' ? null : k === 'ankbank' ? { title: t(P.namn), text: t('{0} mynt har lagts till.', save.bankSist), ikon: 'coin' } : { title: t('Tack!'), text: t('{0} mynt har lagts till.', P.coins), ikon: 'coin' };
      if (a) D.show('reward', a);
    },
    // Nedtoningen har en egen styrka (D.dimA): den ligger kvar medan en ruta tonas ut och tonas ut först när ingen ny
    // ruta öppnades (från kön eller i after-callbacken). Bytet ritas i samma bildruta, så banan blinkar aldrig fram
    // i full färg mellan två rutor (a4).
    dimA: 0,
    draw(ctx, dt) {
      if (!D.open) {
        if (D.dimA > 0) { D.dimA = Math.max(0, D.dimA - dt / 0.15); ctx.globalAlpha = D.dimA; dim(ctx, 0.55); ctx.globalAlpha = 1; }
        return;
      }
      D.t += dt;
      let a = Math.min(1, D.t / 0.2);
      if (D.closing) { D.closing -= dt; a = Math.max(0, D.closing / 0.15); if (D.closing <= 0) { if (D.open === 'win') vinstGe(D.arg); const f = D.after; D.open = null; D.after = null; D.closing = 0; f?.(); if (!D.open && D.queue.length) { const [n, ar] = D.queue.shift(); D.show(n, ar); } D.draw(ctx, 0); return; } }
      D.dimA = Math.max(D.dimA, Math.min(1, D.t / 0.2));
      ctx.globalAlpha = D.dimA; dim(ctx, 0.55); hits.block(); ctx.globalAlpha = a;
      ctx.save(); ctx.translate(0, Math.round((1 - ease(Math.min(1, D.t / 0.2))) * 16) * (D.closing ? 0 : 1));
      const was = D.open;
      if (D.closing) { const ga = ctx.globalAlpha; R[was]?.(ctx, D.arg); ctx.globalAlpha = ga; hits.begin(); hits.block(); } else R[was]?.(ctx, D.arg);
      ctx.restore(); ctx.globalAlpha = 1;
    },
  });
  void resetSave; void ANTAL;
  return D;
}
