// Granskningsbilden för köpen: butiken på engelska, 1242×2208 JPEG → app/store/iap/granskning.jpg
import { chromium } from 'playwright'; import path from 'path';
import { startServer } from './serve.mjs';
const ROT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const port = 9490 + Math.floor(Math.random() * 9), srv = await startServer(port);
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 414, height: 736 }, deviceScaleFactor: 3 });
await p.goto(`http://127.0.0.1:${port}/audio/lista.json`);
await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ankor.save', JSON.stringify({ v: 1, lvl: 9, guide: { steg: 5, klar: true }, tips: { byt: 1, studs: 1, hjalp: 1 }, sessions: 4, wins: 8, coins: 640 })); });
await p.goto(`http://127.0.0.1:${port}/?lang=en&testkop`);
await p.waitForFunction(() => window.__dk?.ready); await p.waitForTimeout(500);
await p.evaluate(() => { const G = window.__dk.G; G.dlg.open = null; G.dlg.queue.length = 0; G.dlg.show('shop'); });
await p.waitForTimeout(700);
await p.screenshot({ path: path.join(ROT, 'app', 'store', 'iap', 'granskning.jpg'), type: 'jpeg', quality: 92 });
await b.close(); srv.close(); console.log('✓ app/store/iap/granskning.jpg');
