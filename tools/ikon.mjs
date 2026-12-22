// Appikonen ritas i kod med spelets egna figurer: 32×32 bildpunkter förstorade ×32 till 1024×1024.
// En ankunge i sin bubbla mitt i bild, färgade bubblor i taket och dammen nertill. → app/appicon.png (RGB, ingen alfa)
//   node tools/ikon.mjs     (app/build.mjs kopierar sedan ikonen till AppIcon-512@2x.png)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
import { startServer } from './serve.mjs';
const ROT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const port = 9460 + Math.floor(Math.random() * 30), srv = await startServer(port);
const browser = await chromium.launch(); const page = await browser.newPage();
await page.goto(`http://127.0.0.1:${port}/audio/lista.json`);
const data = await page.evaluate(async () => {
  const { bubble } = await import('/js/gfx.js'); const { PAL, css } = await import('/js/px.js');
  const N = 32, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
  const f = (col, x, y, w, h) => { g.fillStyle = css(col); g.fillRect(x, y, w, h); };
  // himmel, dammen och vassen
  f(PAL.vatten[2], 0, 0, N, N);
  f(PAL.vatten[3], 0, 25, N, 7); f(PAL.vatten[1], 0, 25, N, 1); f(PAL.vatten[4], 0, 29, N, 3);
  f(PAL.vitt[0], 3, 27, 3, 1); f(PAL.vitt[0], 22, 28, 4, 1);
  // bubbeltaket: halva bubblor i överkanten
  g.drawImage(bubble('b', 0), -8, -9); g.drawImage(bubble('b', 1), 8, -9); g.drawImage(bubble('b', 3), 24, -9);
  // ankungen i bubblan, och en blå bubbla på väg
  g.drawImage(bubble('duck'), 8, 8);
  g.drawImage(bubble('b', 2), -5, 14);
  g.drawImage(bubble('b', 4), 23, 12);
  // glitter
  f(PAL.vitt[0], 27, 4 + 6, 1, 1); f(PAL.vitt[0], 5, 9, 1, 1);
  const s = document.createElement('canvas'); s.width = s.height = 1024; const sg = s.getContext('2d');
  sg.imageSmoothingEnabled = false; sg.fillStyle = '#000'; sg.fillRect(0, 0, 1024, 1024); sg.drawImage(c, 0, 0, 1024, 1024);
  return s.toDataURL('image/png');
});
await browser.close(); srv.close();
const tmp = path.join(ROT, 'shots', '_ikon-rgba.png'); fs.mkdirSync(path.dirname(tmp), { recursive: true });
fs.writeFileSync(tmp, Buffer.from(data.split(',')[1], 'base64'));
const ut = path.join(ROT, 'app', 'appicon.png');
execFileSync('python', ['-c', 'import sys; from PIL import Image; Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2])', tmp, ut]);
const b = fs.readFileSync(ut); console.log(`✓ app/appicon.png ${b.readUInt32BE(16)}×${b.readUInt32BE(20)} färgtyp ${b[25]} (2 = RGB)`);
