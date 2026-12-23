// Skärmbilder och snabbprov i iPhone-storlek: node tools/shot.mjs [mapp] [--w 390 --h 844] [--lang sv] [--scen start|spel|vinst|…]
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
import { startServer } from './serve.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const UT = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'shots';
const W = +arg('w', 390), H = +arg('h', 844), lang = arg('lang', 'sv'), port = +arg('port', 9311 + Math.floor(Math.random() * 50));
fs.mkdirSync(UT, { recursive: true });
const srv = await startServer(port);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2, hasTouch: false });
const fel = []; page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fel.push(m.text()); }); page.on('pageerror', (e) => fel.push('PAGEERROR ' + e.message));
export async function open(q = '', save = null) {
  // sparfilen sätts på en sida utan spelet, annars skriver spelet över den när sidan lämnas
  await page.goto(`http://127.0.0.1:${port}/audio/lista.json`);
  await page.evaluate((s) => { localStorage.clear(); if (s) localStorage.setItem('ankor.save', JSON.stringify(s)); }, save);
  await page.goto(`http://127.0.0.1:${port}/?safe&lang=${lang}&testkop&testnotis${q}&nytt=${process.env.NYTT || "1"}`);
  await page.waitForFunction(() => window.__dk?.ready, null, { timeout: 15000 });
  await page.waitForTimeout(400);
}
const snap = async (n) => { await page.screenshot({ path: path.join(UT, n + '.png') }); console.log('📷', n); };
const S = (v) => page.evaluate(v);
const scen = arg('scen', 'alla');
// px i spelets bildpunkter → css-pixlar
const toCss = async (x, y) => page.evaluate(([x, y]) => { const V = window.__dk.V, c = document.getElementById('game'); const dpr = window.devicePixelRatio; const OX = Math.floor((c.width - V.W * V.S) / 2); return [(x * V.S + OX) / dpr, (y * V.S) / dpr]; }, [x, y]);
const tap = async (x, y) => { const [a, b] = await toCss(x, y); await page.mouse.click(a + 1, b + 1); await page.waitForTimeout(120); };
const tapT = async (name) => { const r = await S(`window.__dk.G.targets[${JSON.stringify(name)}]`); if (!r) { console.log('saknar mål', name); return; } await tap(r[0] + r[2] / 2, r[1] + r[3] / 2); };
async function drag(x0, y0, x1, y1) { const [a, b] = await toCss(x0, y0), [c, d] = await toCss(x1, y1); await page.mouse.move(a, b); await page.mouse.down(); for (let i = 1; i <= 6; i++) { await page.mouse.move(a + (c - a) * i / 6, b + (d - b) * i / 6); await page.waitForTimeout(30); } await page.mouse.up(); }
if (scen === 'alla' || scen === 'start') {
  await open();
  await snap('01-guide-sikta');
  const sh = await S('window.__dk.G.scene.info().shooter');
  // sikta (dra) – guiden går vidare
  const [a, b] = await toCss(sh[0], sh[1] - 40); await page.mouse.move(a, b); await page.mouse.down(); const [c, d] = await toCss(sh[0] + 1, sh[1] - 120); await page.mouse.move(c, d, { steps: 5 });
  await page.waitForTimeout(200); await snap('02-guide-skjut');
  await page.mouse.up(); await page.waitForTimeout(500); await snap('03-skott');
  await page.waitForTimeout(2600); await snap('04-vinst');
  await page.waitForTimeout(1500); await snap('05-vinst-belöning');
  await tapT('dammen'); await page.waitForTimeout(1200); await snap('06-dammen-guide-bygg');
  await tapT('bygg'); await page.waitForTimeout(1600); await snap('07-byggd');
  await page.waitForTimeout(800); await snap('08-guide-spela');
  await tapT('spela'); await page.waitForTimeout(800); await snap('09-bana2');
}
if (scen === 'alla' || scen === 'rutor') {
  await open('', { v: 1, lvl: 12, stars: { 1: 3, 2: 2 }, feathers: 44, coins: 1250, built: ['brygga', 'nackros', 'vass'], ducks: 9, raser: { gul: 9 }, guide: { steg: 5, klar: true }, sessions: 4, wins: 11, giftDay: -1, foreAv: true, bank: 1350, kista: 12 });
  await snap('10-start');
  for (const r of ['gift', 'shop', 'banor', 'dammen', 'meny', 'hearts', 'lang', 'more', 'kista', 'ankbok', 'jakt', 'bank']) { await S(`window.__dk.G.dlg.show('${r}')`); await page.waitForTimeout(400); await snap('11-' + r); await S('window.__dk.G.dlg.open=null'); }
  await S("window.__dk.G.dlg.show('fore', { n: 12, gratis: ['bomb'] })"); await page.waitForTimeout(400); await snap('11-fore'); await S('window.__dk.G.dlg.open=null');   // s7: rutan före banan (foreAv i sparfilen hoppar över den nedan)
  await S('window.__dk.G.play(41)'); await page.waitForTimeout(700); await snap('12-bana41-tips');
  await S('window.__dk.G.dlg.open=null; window.__dk.G.play(150)'); await page.waitForTimeout(700); await S('window.__dk.G.dlg.open=null'); await page.waitForTimeout(200); await snap('13-bana150');
  await S('window.__dk.G.play(12)'); await page.waitForTimeout(1500); await S('window.__dk.G.scene.S.left=0; window.__dk.G.scene.S.over=true; window.__dk.G.lose(window.__dk.G.scene.S)'); await page.waitForTimeout(500); await snap('14-slut-pa-drag');
  await S('window.__dk.G.dlg.open=null; window.__dk.G.dlg.show("pause", window.__dk.G.scene.S)'); await page.waitForTimeout(400); await snap('15-paus');
}
console.log(fel.length ? 'FEL:\n' + [...new Set(fel)].join('\n') : '✓ inga fel i konsolen');
await browser.close(); srv.close();
