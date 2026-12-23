// Guiden (grundregel 1c, K14, K15): spelaren gör för att komma framåt. Fem steg från första skottet till nästa bana:
//   1 sikta (dra med fingret) · 2 släpp och skjut · 3 Till dammen · 4 Bygg bryggan · 5 Spela nästa bana
// Steg som pekar på en knapp tonar ner resten av skärmen, låter knappen lysa och har en hand; ett fel tryck skakar
// och blinkar målet, handen stöter mot det och texten blinkar. Handen sitter under målet och «Hoppa över» under
// bubblan, långt från målet. Guiden går att spela om från Meny/Paus.
// Efter guiden: engångstips första gången något nytt dyker upp (Byt, studs, hjälpmedlen, hindren, fallande bubblor).
import { V, K, hits, button, para, paraH, text, tw } from './ui.js';
import { hand } from './gfx.js';
import { save, persist } from './save.js';
import { t } from './i18n.js';
import { level } from './levels.js';
import { ITEMS } from './pond.js';

const STEG = [
  { id: 'sikta', text: 'Dra med fingret uppåt för att sikta på de röda bubblorna.' },
  { id: 'skjut', text: 'Släpp för att skjuta. Tre i samma färg spricker – och ankungen blir fri!' },
  { id: 'dammen', text: 'Ankungen är räddad! Tryck på Till dammen.', mal: 'dammen' },
  { id: 'bygg', text: 'Fjädrarna bygger dammen. Tryck på Bygg för att lägga ut bryggan.', mal: 'bygg' },
  { id: 'spela', text: 'Fler ankungar sitter fast. Tryck på Spela!', mal: 'spela' },
];
export function makeGuide(G) {
  // wait: sekunder kvar innan steget visas (a2); vantat: spelaren tryckte under väntan, visa steget direkt
  let shakeT = 0, missT = 0, tip = null, wait = 0, vantat = false, lay = null;
  // m4: ett fel tryck syns – målet skakar och blinkar, handen stöter två gånger mot målet och bubblans text blinkar en gång
  const FEL = 0.6;
  const fel = () => { shakeT = 0.35; missT = FEL; G.st8?.('guide_fel_tryck'); };
  // vinstrutan: fjädrarna landar 1,4 + 0,35 + 0,6 s och sista myntet 2,5 s efter att rutan öppnats (R.win)
  const VINST_KLAR = 2.5, BYGGE_KLART = 1.4;
  const bubbla = (ctx, x, y, w, h) => {
    ctx.fillStyle = K.ink; ctx.fillRect(x + 1, y, w - 2, h); ctx.fillRect(x, y + 1, w, h - 2);
    ctx.fillStyle = K.cream; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
    ctx.fillStyle = K.papper2; ctx.fillRect(x + 1, y + h - 3, w - 2, 2);
  };
  const steg = () => (save.guide.klar ? null : STEG[save.guide.steg] || null);
  const st8 = (i) => G.st8Once?.('guide_steg_' + (i + 1));
  function next() {
    st8(save.guide.steg);
    save.guide.steg++; vantat = false;
    if (save.guide.steg >= STEG.length) { save.guide.klar = true; G.st8Once('intro_klar'); }
    persist();
  }
  function skip() { save.guide.klar = true; save.guide.steg = STEG.length; persist(); G.st8Once('guide_hoppad'); tip = null; }
  const tipOnce = (id, o) => { if (save.tips[id] || tip) return false; tip = { id, ...o, t: 0 }; return true; };
  const obstacleTip = (n) => {
    const L = G.scene?.S?.L || level(n); const has = (k) => { let f = false; for (const row of L.grid.rows) for (const v of row) if (v && (v.k === k || (k === 'is' && v.is))) f = true; return f; };
    const TIPS = { is: ['Is', 'Frusna bubblor tinar första gången de spricker. Spräck dem en gång till!', 'b'], sten: ['Stenar', 'Stenar spricker inte, men faller när det de hänger i försvinner.', 'sten'], mask: ['Maskrosor', 'När bubblor spricker bredvid en maskros blåser den bort allt runt omkring.', 'mask'], aska: ['Åska', 'Spräck bubblor bredvid åskbubblan så tar blixten hela raden.', 'aska'] };
    for (const k of ['is', 'sten', 'mask', 'aska']) if (has(k) && !save.tips['hinder_' + k]) { save.tips['hinder_' + k] = 1; persist(); const [ti, tx, b] = TIPS[k]; G.dlg.show('tip', { title: t(ti), text: t(tx), bubbla: b, is: k === 'is' }); return; }
  };
  return {
    blocks: () => false,
    scene(name, n) {
      const s = steg();
      if (s?.id === 'dammen' && name === 'home') { next(); wait = 0.6; }
      else if (s?.id === 'spela' && name === 'play') next();
      else if (s && (s.id === 'sikta' || s.id === 'skjut') && name === 'play' && n !== 1) skip();
      tip = null;
      if (name === 'play' && save.guide.klar) {
        if (n === 2) tipOnce('byt', { text: t('Tryck på Byt för att byta bubbla.'), mal: 'byt', autoSkott: 2 });
        else if (n === 3) tipOnce('studs', { text: t('Skjut mot kanten – bubblan studsar och når bakom de andra.'), autoSkott: 1 });
        else if (n === 4) tipOnce('hjalp', { text: t('Hjälpmedel: tryck på Bomb innan du skjuter.'), mal: 'boost_bomb', autoSkott: 1 });
        obstacleTip(n);
      }
    },
    event(e) {
      const s = steg();
      if (s?.id === 'sikta' && e === 'sikta') next();
      else if (s?.id === 'skjut' && e === 'skott') next();
      else if (s?.id === 'bygg' && e === 'bygg') { next(); wait = BYGGE_KLART; }
      if (tip) { if (tip.id === 'byt' && e === 'byt') tip = null; else if (tip.id === 'hjalp' && e === 'skott') tip = null; else if (e === 'skott' && tip.autoSkott && --tip.autoSkott <= 0) tip = null; }
      // m1: första gången något faller (play.js säger till). Står ett annat tips kvar väntar det till nästa gång.
      if (e === 'fall' && !s && G.sceneName === 'play') tipOnce('fall', { text: t('Allt som inte hänger i taket faller – ankungar också!'), autoSkott: 2 });
    },
    miss() { if (steg()?.mal) fel(); },
    replay() { save.guide = { steg: 0, klar: false }; persist(); G.goto('play', 1); },
    draw(ctx, dt) {
      lay = null;
      const s = steg();
      if (!s) wait = 0;
      if (s && s.id === 'bygg') { const it = ITEMS[0]; if (!save.built.includes(it.id) && save.feathers < it.kost) { save.feathers = it.kost; persist(); } }   // guiden bjuder på det som behövs
      if (s && s.id === 'dammen' && G.dlg.open !== 'win') return;
      if (s && (s.id === 'sikta' || s.id === 'skjut') && G.sceneName !== 'play') return;
      if (s && s.id !== 'dammen' && G.dlg.open) return;
      // a2: steget väntar tills belöningen har landat (vinsten) eller bygget är klart, så att det syns i full färg.
      // Under tiden går inga tryck fram till knapparna; ett tryck visar steget direkt.
      if (s && (wait > 0 || (s.id === 'dammen' && G.dlg.t < VINST_KLAR)) && !vantat) {
        if (wait > 0) wait -= dt;
        hits.add(0, -50, V.W, V.H + 100, () => { vantat = true; wait = 0; }, { sound: false });
        return;
      }
      // ett tips väntar tills ingen ruta är öppen eller står i kön (u2)
      if (!s && (G.dlg.open || G.dlg.queue.length)) return;
      const cur = s ? { text: t(s.text), mal: s.mal, i: save.guide.steg } : tip;
      if (!cur) return;
      if (tip) tip.t += dt;
      const m = cur.mal && G.targets[cur.mal];
      const sx = shakeT > 0 ? Math.round(Math.sin(V.t * 60) * 2) : 0; if (shakeT > 0) shakeT -= dt;
      if (missT > 0) missT = Math.max(0, missT - dt);
      const bob = Math.round(Math.abs(Math.sin(V.t * 5)) * 4);
      const w = Math.min(176, V.W - 12), x = Math.round((V.W - w) / 2), bottom = V.H - V.safeB - 2;
      if (s) {
        // guidens steg: handen under målet och pekar uppåt, bubblan under handen och «Hoppa över» (med 3/5) under
        // bubblan, långt från målet (u1). Ryms det inte nertill hamnar raden i bubblans nedre kant, och på mycket
        // låga skärmar ligger bubblan ovanför målet med raden överst.
        const th = paraH(cur.text, w - 16), skW = Math.max(68, tw(t('Hoppa över'), { bold: true }) + 12), skX = x + w - skW - 4;
        let bubY, h0 = th + 14, skY, textY = 8, rad = 'under';
        if (m) {
          const [mx, my, mw, mh] = m;
          // tona ner allt utom målet, och spärra tryck utanför (ett fel tryck syns, m4)
          ctx.fillStyle = 'rgba(42,28,30,0.55)';
          ctx.fillRect(-V.M, -50, V.W + 2 * V.M, my + 50); ctx.fillRect(-V.M, my + mh, V.W + 2 * V.M, V.H - my - mh + 60); ctx.fillRect(-V.M, my, mx + V.M, mh); ctx.fillRect(mx + mw, my, V.W + V.M - mx - mw, mh);
          hits.add(0, -50, V.W, my + 50, fel, { sound: 'fel' }); hits.add(0, my + mh, V.W, 2000, fel, { sound: 'fel' }); hits.add(0, my, mx, mh, fel, { sound: 'fel' }); hits.add(mx + mw, my, 999, mh, fel, { sound: 'fel' });
          const blink = missT > 0 && Math.floor((FEL - missT) * 10) % 2 === 0, a = blink ? 1 : 0.5 + 0.5 * Math.sin(V.t * 7);
          if (blink) { ctx.fillStyle = 'rgba(255,240,160,0.5)'; ctx.fillRect(mx + sx, my, mw, mh); ctx.fillStyle = K.gul; ctx.fillRect(mx - 4 + sx, my - 4, mw + 8, 2); ctx.fillRect(mx - 4 + sx, my + mh + 2, mw + 8, 2); ctx.fillRect(mx - 4 + sx, my - 2, 2, mh + 4); ctx.fillRect(mx + mw + 2 + sx, my - 2, 2, mh + 4); }
          ctx.fillStyle = `rgba(255,240,160,${a})`; ctx.fillRect(mx - 2 + sx, my - 2, mw + 4, 2); ctx.fillRect(mx - 2 + sx, my + mh, mw + 4, 2); ctx.fillRect(mx - 2 + sx, my, 2, mh); ctx.fillRect(mx + mw + sx, my, 2, mh);
          const stot = missT > 0 ? Math.round(Math.abs(Math.sin((1 - missT / FEL) * Math.PI * 2)) * 8) : 0;
          const hx = Math.round(mx + mw / 2 - 7 + sx), hy = my + mh + 2 + (stot ? -stot + 2 : bob);
          ctx.drawImage(hand(), hx, hy);
          lay = { mal: [mx, my, mw, mh], hand: [hx, hy, 14, 17], fel: missT };
          bubY = my + mh + 24; skY = bubY + h0 + 4;
          if (skY + 22 > bottom) { h0 = th + 38; skY = bubY + h0 - 28; rad = 'inne'; }
          if (bubY + h0 > bottom) { h0 = th + 40; bubY = Math.max(V.safeT + 4, my - 8 - h0); skY = bubY + 6; textY = 32; rad = 'inne'; }
        } else {
          if (s.id === 'sikta' || s.id === 'skjut') {
            // handen visar draget från slungan uppåt mot målet
            const sh = G.scene?.info?.().shooter || [V.W / 2, V.H - 100];
            const k = (V.t % 1.6) / 1.6, hx = sh[0], hy = sh[1] - 20 - Math.round(k * 70);
            ctx.globalAlpha = k < 0.85 ? 1 : (1 - k) / 0.15; ctx.drawImage(hand(), Math.round(hx - 7), hy); ctx.globalAlpha = 1;
            for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(255,248,236,0.7)'; ctx.fillRect(Math.round(hx) - 1, hy + 18 + i * 6, 2, 2); }
          }
          bubY = Math.round(V.H * 0.34); skY = bubY + h0 + 6; lay = {};
        }
        bubbla(ctx, x, bubY, w, h0);
        const textFel = missT > FEL - 0.32 && missT < FEL - 0.08;
        para(ctx, cur.text, x + 8, bubY + textY, w - 16, { color: textFel ? K.rod2 : K.ink, align: 'center' });
        const nr = `${(cur.i || 0) + 1}/${STEG.length}`;
        if (rad === 'under') { ctx.fillStyle = K.ink; ctx.fillRect(x + 2, skY + 5, tw(nr) + 8, 13); text(ctx, nr, x + 6, skY + 8, { color: K.cream }); }
        else text(ctx, nr, x + 8, skY + 8, { color: K.papper4 });
        button(ctx, skX, skY, skW, 22, t('Hoppa över'), skip, { stil: 'papper', sound: 'stang' });
        lay.bub = [x, bubY, w, h0]; lay.knapp = [skX, skY, skW, 22];
        return;
      }
      // engångstipsen (u2): bubblan ovanför slangbellan med Okej inne i bubblan, så att Byt, hjälpmedlen och
      // slangbellan går att trycka på. Tipset räknas som sett först när det har visats.
      if (!tip.sett) { tip.sett = 1; save.tips[tip.id] = 1; persist(); }
      const okW = Math.max(40, tw(t('Okej'), { bold: true }) + 12), txW = w - 20 - okW, th = paraH(cur.text, txW), h0 = Math.max(32, th + 14);
      const sh = G.sceneName === 'play' && G.scene?.info?.().shooter;
      let under = sh ? sh[1] - 26 : Math.round(V.H * 0.34) + h0;
      if (m) {
        const [mx, my, mw, mh] = m;
        const a = 0.5 + 0.5 * Math.sin(V.t * 7);
        ctx.fillStyle = `rgba(255,240,160,${a})`; ctx.fillRect(mx - 2, my - 2, mw + 4, 2); ctx.fillRect(mx - 2, my + mh, mw + 4, 2); ctx.fillRect(mx - 2, my, 2, mh); ctx.fillRect(mx + mw, my, 2, mh);
        const above = my > V.H * 0.5, hy = above ? my - 18 - bob : my + mh + 2 + bob;
        const h = hand();
        if (above) { ctx.save(); ctx.translate(mx + mw / 2 - 7, hy + 17); ctx.scale(1, -1); ctx.drawImage(h, 0, 0); ctx.restore(); } else ctx.drawImage(h, mx + mw / 2 - 7, hy);
        under = above ? Math.min(under, my - 24) : my + mh + 24 + h0;
      }
      const bubY = Math.max(V.safeT + 30, under - h0), okX = x + w - okW - 5, okY = bubY + Math.round((h0 - 22) / 2) - 1;
      bubbla(ctx, x, bubY, w, h0);
      para(ctx, cur.text, x + 7, bubY + Math.round((h0 - 2 - th) / 2), txW, { color: K.ink, align: 'center' });
      button(ctx, okX, okY, okW, 22, t('Okej'), () => { tip = null; }, { stil: 'gron', sound: 'stang' });
      lay = { bub: [x, bubY, w, h0], knapp: [okX, okY, okW, 22] };
    },
    get lay() { return lay; },
  };
}
