// Butiksbilderna till App Store: fem bilder per språk i de tre storlekarna som asc-app.mjs laddar upp.
//   node tools/storebilder.mjs [--sprak en,sv,de] [--set iphone69,iphone65,ipad]
// → app/store/skarmbilder/<spelspråk>/<prefix><n>.png  (svenskan i sv/, asc-app.mjs läser per spelspråk)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
import { startServer } from './serve.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const ROT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const SPRAK = arg('sprak', 'en,sv,de,fr,es,it,pt,nl,da,nb,fi,pl,cs,tr,id').split(',');
const SET = {
  iphone69: { w: 440, h: 956, dpr: 3 },    // 1320×2868
  iphone65: { w: 414, h: 896, dpr: 3 },    // 1242×2688
  ipad: { w: 1032, h: 1376, dpr: 2 },      // 2064×2752
};
const SETS = arg('set', 'iphone69,iphone65,ipad').split(',');
const port = 9400 + Math.floor(Math.random() * 50), srv = await startServer(port);
const browser = await chromium.launch();
const TIPS = { byt: 1, studs: 1, hjalp: 1, hinder_is: 1, hinder_sten: 1, hinder_mask: 1, hinder_aska: 1 };
const ids = (f, re) => [...fs.readFileSync(path.join(ROT, f), 'utf8').matchAll(re)].map((m) => m[1]);
const ALLA = [...ids('js/pond.js', /\{ id: '(\w+)', namn/g), ...ids('js/strand.js', /\{ id: '([ismta]_\w+)', namn/g)];
const SPAR = new Set([ids('js/pond.js', /\{ id: '(\w+)', namn/g).at(-1), ids('js/strand.js', /\{ id: '(i_\w+)', namn/g).at(-1)]);   // ett bygge kvar per strand, så att nästa mål syns
const SAVE = { v: 1, lvl: 164, stars: Object.fromEntries(Array.from({ length: 163 }, (_, i) => [i + 1, i % 5 === 3 ? 2 : 3])), feathers: 96, coins: 2350, foreAv: true, serie: 0,
  built: ALLA.filter((id) => !SPAR.has(id)), ducks: 64, raser: { gul: 52, grasand: 7, mandarin: 4, ejder: 1 }, dammSett: { gul: 52, grasand: 7, mandarin: 4, ejder: 1 }, strand: 0, strandSett: 4, kista: 12, bokSett: { gul: 1, grasand: 1, mandarin: 1, ejder: 1, guld: 1 },
  guide: { steg: 5, klar: true }, tips: TIPS, sessions: 9, wins: 45, losses: 4, offers: { ankpaket: 1 } };
let fel = [];
const ko = SETS.flatMap((set) => SPRAK.map((lang) => [set, lang]));
await Promise.all(Array.from({ length: +arg('par', 5) }, async () => {
  for (let j; (j = ko.shift());) {
    const [set, lang] = j, S = SET[set], cx = await browser.newContext({ viewport: { width: S.w, height: S.h }, deviceScaleFactor: S.dpr }), page = await cx.newPage();
    page.on('pageerror', (e) => fel.push(`${set} ${lang}: ${e.message}`));
    const ut = path.join(ROT, 'app', 'store', 'skarmbilder', lang); fs.mkdirSync(ut, { recursive: true });
    await page.goto(`http://127.0.0.1:${port}/audio/lista.json`);
    await page.evaluate((s) => { localStorage.clear(); localStorage.setItem('ankor.save', JSON.stringify(s)); localStorage.setItem('ankor.ljud', JSON.stringify({ ljud: false, musik: false })); }, SAVE);
    await page.goto(`http://127.0.0.1:${port}/?lang=${lang}&vinter=0&nytt=1`);
    await page.waitForFunction(() => window.__dk?.ready, null, { timeout: 15000 });
    await page.waitForTimeout(500);
    const ev = (f, a) => page.evaluate(f, a);
    const nolla = () => ev(() => { const G = window.__dk.G; G.dlg.open = null; G.dlg.queue.length = 0; G.flash = null; });
    const toCss = (x, y) => ev(([x, y]) => { const V = window.__dk.V, c = document.getElementById('game'); const OX = Math.floor((c.width - V.W * V.S) / 2); return [(x * V.S + OX) / devicePixelRatio, (y * V.S) / devicePixelRatio]; }, [x, y]);
    const snap = (n) => page.screenshot({ path: path.join(ut, `${set}-${n}.png`) });
    // 1. sikta: banan med ankungarna och den prickade linjen som studsar
    const sikta = async (n, dx) => {
      await ev((n) => window.__dk.G.play(n, { direkt: 1 }), n); await page.waitForTimeout(900); await nolla(); await page.waitForFunction(() => !window.__dk.G.scene.info().intro, null, { timeout: 20000 }); await page.waitForTimeout(200);
      const sh = await ev(() => window.__dk.G.scene.info().shooter);
      const [a, b] = await toCss(sh[0], sh[1] - 30), [c, d] = await toCss(sh[0] + dx, sh[1] - 110);
      await page.mouse.move(a, b); await page.mouse.down(); await page.mouse.move(c, d, { steps: 6 }); await page.waitForTimeout(250);
    };
    await sikta(12, -46); await snap(1); await page.mouse.move(1, 1); await ev(() => window.__dk.G.scene.cancelAim?.()); await page.mouse.up();
    // 2. vinsten: tre stjärnor, fjädrar och mynt
    await ev(() => { const G = window.__dk.G; G.goto('play', 12); }); await page.waitForTimeout(600); await nolla();
    await ev(() => window.__dk.G.dlg.show('win', { n: 12, stars: 3, fj: 18, mynt: 25 })); await page.waitForTimeout(2600); await snap(2);
    // 3. dammen med det byggda och ankungarna som simmar
    await nolla(); await ev(() => window.__dk.G.goto('home')); await page.waitForTimeout(1200); await nolla(); await page.waitForTimeout(300); await snap(3);
    // 4. en djupare bana med hinder (Maskrosviken)
    await sikta(133, 38); await snap(4); await page.mouse.up();
    // 5. en annan strand (Isviken) med alla byggen
    await nolla(); await ev(() => { window.__dk.G.goto('home'); }); await page.waitForTimeout(300); await nolla();
    await ev(async () => { const P = await import(new URL('js/pond.js', location.href).href); P.setVy(1); }); await page.waitForTimeout(900); await nolla(); await page.waitForTimeout(200); await snap(5);
    console.log(`📷 ${set} ${lang}`); await cx.close();
  }
}));
await browser.close(); srv.close();
console.log(fel.length ? 'FEL:\n' + [...new Set(fel)].join('\n') : '✓ inga fel');
