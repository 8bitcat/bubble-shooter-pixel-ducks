import { chromium } from 'playwright'; import { startServer } from './serve.mjs';
const srv = await startServer(9377); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
p.on('pageerror', (e) => console.log('ERR', e.stack.split('\n').slice(0, 4).join(' | ')));
p.on('requestfailed', (r) => console.log('FAIL', r.url())); p.on('response', (r) => { if (r.status() >= 400) console.log(r.status(), r.url()); });
await p.goto('http://127.0.0.1:9377/?safe&lang=sv' + (process.argv[2] || '')); await p.waitForTimeout(1500); await b.close(); srv.close();
