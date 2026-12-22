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
  // vikens landskap i miniatyr: himmel i band, kullar, dammen med strandkant och vass
  f(0x86d0ea, 0, 0, N, N); f(0xa4e0f2, 0, 10, N, 22); f(0xc4ecf0, 0, 16, N, 16);
  for (let x = 0; x < N; x++) { const h = Math.round(19 + Math.sin(x / 5 + 1) * 1.6); f(0x8cc89c, x, h, 1, 9); f(PAL.gras[2], x, h + 3 + (x & 1), 1, 7); if (x % 3 === 0) f(PAL.gras[1], x, h + 4, 1, 2); }
  f(PAL.jord[2], 0, 25, N, 1); f(PAL.vatten[1], 0, 26, N, 1); f(PAL.vatten[2], 0, 27, N, 2); f(PAL.vatten[3], 0, 29, N, 3); f(PAL.vitt[0], 3, 28, 4, 1); f(PAL.vitt[0], 23, 29, 5, 1); f(PAL.vatten[1], 12, 30, 5, 1);
  // bubbeltaket: halva bubblor i överkanten
  g.drawImage(bubble('b', 0), -8, -9); g.drawImage(bubble('b', 1), 8, -9); g.drawImage(bubble('b', 3), 24, -9);
  // ankungen i bubblan, och två bubblor på väg
  g.drawImage(bubble('b', 2), -6, 13); g.drawImage(bubble('b', 4), 23, 11); g.drawImage(bubble('duck'), 8, 8);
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
