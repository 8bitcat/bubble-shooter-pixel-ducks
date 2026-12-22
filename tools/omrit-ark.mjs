// Alla små bilder i sex gångers förstoring: node tools/omrit-ark.mjs → tools/out/ark.png
import { chromium } from 'playwright'; import { startServer } from './serve.mjs';
const port = 9510 + Math.floor(Math.random() * 40), srv = await startServer(port), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 900 } });
p.on('pageerror', (e) => console.log('FEL', e.message)); p.on('console', (m) => m.type() === 'error' && console.log(m.text()));
await p.goto(`http://127.0.0.1:${port}/tools/omrit-ark.html?vinter=0`); await p.waitForFunction(() => window.klar, null, { timeout: 8000 }).catch(() => console.log('inte klar')); await p.screenshot({ path: 'tools/out/ark.png' }); await b.close(); srv.close();
