// Före- och efter-bilder till omritningen: node tools/omrit.mjs fore|efter [filter] [--w 390 --h 844]
// Låst klocka och slump (samma läge i båda), och scenerna delas på sex sidor som körs samtidigt.
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
import { startServer } from './serve.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const FAS = process.argv[2] || 'efter', FILTER = process.argv[3] && !process.argv[3].startsWith('--') ? new RegExp(process.argv[3]) : /./;
const W = +arg('w', 390), H = +arg('h', 844), UT = arg('ut', 'tools/out/omritning'), port = 9400 + Math.floor(Math.random() * 90);
fs.mkdirSync(UT, { recursive: true });
const ids = (re) => [...fs.readFileSync(re[0], 'utf8').matchAll(re[1])].map((m) => m[1]);
const V0 = ids(['js/pond.js', /\{ id: '(\w+)', namn/g]), NY = ids(['js/strand.js', /\{ id: '([ismta]_\w+)', namn/g]);
const BAS = { v: 1, lvl: 170, stars: Object.fromEntries(Array.from({ length: 169 }, (_, i) => [i + 1, 1 + (i % 3)])), feathers: 44, coins: 1250, built: [], ducks: 40, raser: { gul: 5, grasand: 4, mandarin: 3, ejder: 2, guld: 1 }, dammSett: { gul: 5, grasand: 4, mandarin: 3, ejder: 2, guld: 1 }, guide: { steg: 5, klar: true }, sessions: 4, wins: 11, giftDay: -1, foreAv: true, bank: 1350, kista: 12, strandSett: 4, tips: { mal_tak: 1, mal_fjader: 1, hinder_virvel: 1, hinder_is: 1, hinder_sten: 1, hinder_mask: 1, hinder_aska: 1, byt: 1, studs: 1, hjalp: 1 }, sent: {} };
const alla = [...V0, ...NY];
const S = [];
S.push(['guide-bana1', { save: null, vinter: 0 }]);
for (let s = 0; s < 5; s++) S.push([`damm-${s}-full`, { save: { ...BAS, built: alla, strand: s }, vinter: 0 }]);
S.push(['damm-0-tom', { save: { ...BAS, lvl: 12, built: [], strand: 0 }, vinter: 0 }], ['damm-0-halv', { save: { ...BAS, lvl: 12, built: V0.slice(0, 5) }, vinter: 0 }]);
for (const s of [0, 2, 4]) S.push([`vinter-${s}`, { save: { ...BAS, built: [...alla, 'snogubbe'], strand: s }, vinter: 1 }]);
for (const n of [12, 41, 60, 95, 130, 170, 205]) S.push([`bana-${n}`, { save: { ...BAS, lvl: Math.max(170, n) }, vinter: 0, js: `G.play(${n},{direkt:1})`, vanta: 2600 }]);
S.push(['bana-sikte', { save: { ...BAS, boost: { bomb: 2, regn: 1, sikte: 1 } }, vinter: 0, js: 'G.play(60,{direkt:1})', vanta: 2600, js2: "G.scene.S.arm('sikte');G.scene.S.arm('bomb');G.scene.down(60,200)" }]);
S.push(['bana-vinter', { save: BAS, vinter: 1, js: 'G.play(1003,{direkt:1})', vanta: 2600 }]);
for (const r of ['gift', 'shop', 'banor', 'dammen', 'meny', 'hearts', 'lang', 'more', 'kista', 'ankbok', 'jakt', 'bank', 'vinter', 'offer']) S.push(['ruta-' + r, { save: { ...BAS, built: V0.slice(0, 5) }, vinter: r === 'vinter' ? 1 : 0, js: `G.dlg.show('${r}',{})` }]);
S.push(['ruta-fore', { save: BAS, vinter: 0, js: "G.dlg.show('fore',{n:12,gratis:['bomb']})" }]);
for (const [r, a] of [['pause', 'G.dlg.show("pause",G.scene.S)'], ['lose', 'G.scene.S.left=0;G.scene.S.over=true;G.lose(G.scene.S)'], ['win', 'G.scene.S.freed=3;G.win(G.scene.S)']]) S.push(['ruta-' + r, { save: BAS, vinter: 0, js: 'G.play(12,{direkt:1})', vanta: 2600, js2: a, vanta2: 2500 }]);
const srv = await startServer(port), browser = await chromium.launch(), ko = S.filter(([n]) => FILTER.test(n)), fel = new Set();
async function sida() {
  const cx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  for (let j; (j = ko.shift());) {
    const [namn, o] = j, page = await cx.newPage();
    page.on('pageerror', (e) => fel.add(`${namn}: ${e.message}`)); page.on('console', (m) => { if (m.type() === 'error') fel.add(`${namn}: ${m.text()}`); });
    try {
      await page.clock.install({ time: new Date('2026-11-18T12:00:00') });
      await page.addInitScript((s) => { let a = 7; Math.random = () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; if (!sessionStorage.x) { sessionStorage.x = 1; localStorage.clear(); if (s) localStorage.setItem('ankor.save', JSON.stringify(s)); } }, o.save);
      await page.goto(`http://127.0.0.1:${port}/?safe&lang=${arg('lang', 'sv')}&testkop&testnotis&vinter=${o.vinter}&nytt=${arg("nytt", "1")}`);
      await page.waitForFunction(() => window.__dk?.ready, null, { timeout: 15000, polling: 50 }).catch(() => {});
      await page.clock.runFor(600);
      const kor = (js) => page.evaluate((c) => { const { G } = window.__dk; G.dlg.open = null; if (G.dlg.queue) G.dlg.queue.length = 0; new Function('G', c)(G); }, js);
      if (o.save && !o.js) { await kor('G.dlg.queue.length=0'); await page.clock.runFor(700); await kor('G.dlg.queue.length=0'); await page.clock.runFor(60); }
      if (o.js) { await kor(o.js); await page.clock.runFor(o.vanta || 700); }
      if (o.js2) { await kor(o.js2); await page.clock.runFor(o.vanta2 || 400); }
      await page.screenshot({ path: path.join(UT, `${namn}-${FAS}.png`) });
    } catch (e) { fel.add(`${namn}: ${e.message.split('\n')[0]}`); }
    await page.close();
  }
}
const t0 = Date.now(), antal = ko.length; await Promise.all(Array.from({ length: 6 }, sida));
console.log(`${antal} bilder på ${((Date.now() - t0) / 1000).toFixed(0)} s`); console.log(fel.size ? 'FEL:\n' + [...fel].join('\n') : '✓ inga fel');
await browser.close(); srv.close();
