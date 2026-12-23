// Prov av en självuppdatering till 1.0-appen (NYTT=false): inget nytt innehåll får synas, och en riktig vinst ska fungera.
//   node tools/nyttprov.mjs [mapp med index.html, t.ex. app/www]
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
const ROT = path.resolve(process.argv[2] || 'app/www'), UT = 'tools/out/nyttprov'; fs.mkdirSync(UT, { recursive: true });
const T = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(ROT, q.url.split('?')[0].replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'text/plain' }); r.end(d); }); });
await new Promise((r) => srv.listen(0, r)); const B = `http://127.0.0.1:${srv.address().port}`;
const br = await chromium.launch({ args: ['--mute-audio'] }), fel = []; let n = 0;
const ok = (v, s) => { n++; if (!v) fel.push(s); console.log(v ? '  ok ' : '  FEL', s); };
const stj = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, 3]));
const BAS = { v: 1, feathers: 500, coins: 1250, ducks: 40, raser: { gul: 35, grasand: 4 }, guide: { steg: 5, klar: true }, sessions: 3, wins: 40, offers: { ankpaket: 1 }, tips: { byt: 1, studs: 1, hjalp: 1, hinder_is: 1, hinder_sten: 1, hinder_mask: 1, hinder_aska: 1 } };
await Promise.all([['ny', null], ['bana50', { ...BAS, lvl: 50, stars: stj(49), built: ['brygga', 'nackros'] }], ['bana200', { ...BAS, lvl: 200, stars: stj(200), built: ['brygga'] }]].map(async ([namn, S]) => {
  const p = await (await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })).newPage();
  p.on('pageerror', (e) => fel.push(`${namn}: ${e.message}`)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|audio device|Content Security/.test(m.text())) fel.push(`${namn}: ${m.text()}`); });
  await p.goto(B + '/audio/lista.json'); if (S) await p.evaluate((s) => localStorage.setItem('ankor.save', JSON.stringify(s)), S);
  await p.goto(B + '/?safe&lang=sv'); await p.waitForFunction(() => window.__dk?.ready); await p.waitForTimeout(700);
  const r = await p.evaluate(async () => {
    const imp = (f) => import(new URL('js/' + f + '.js', location.href).href), [c, L, M, s, po, v, sp] = await Promise.all(['conf', 'levels', 'meta', 'sasong', 'pond', 'vinter', 'save'].map(imp));
    return { V: c.VERSION, NYTT: c.NYTT, antal: L.ANTAL, mal: L.level(44).mal, vinter: s.vinterNu(), strander: po.oppnaStrander().length, dag: !!M.dagensOppen(), jakt: !!M.jaktOppen(), bank: M.bankSyns(), serie: M.serieGava().length, vo: v.vinterOppen(), lvl: sp.save.lvl, scen: window.__dk.scene };
  });
  console.log(namn, JSON.stringify(r));
  ok(!r.NYTT && r.antal === 200 && r.mal === 'ankor' && !r.vinter && r.strander === 1 && !r.dag && !r.jakt && !r.bank && !r.serie && !r.vo, `${namn}: inget nytt innehåll`);
  await p.screenshot({ path: `${UT}/${namn}-start.png` });
  if (S) {
    ok(r.lvl === S.lvl, `${namn}: banan ligger kvar (${r.lvl})`);
    await p.evaluate(() => { const G = __dk.G; G.dlg.open = null; G.dlg.queue.length = 0; G.goto('home'); }); await p.waitForTimeout(500); await p.screenshot({ path: `${UT}/${namn}-hem.png` });
    // ett riktigt, långt tryck på Spela (knappfelet i bygge 1) startar banan direkt
    const [x, y] = await p.evaluate(() => { const V = __dk.V, c = document.getElementById('game'), t = __dk.G.targets.spela, OX = Math.floor((c.width - V.W * V.S) / 2); return [((t[0] + t[2] / 2) * V.S + OX) / devicePixelRatio, ((t[1] + t[3] / 2) * V.S) / devicePixelRatio]; });
    await p.mouse.move(x, y); await p.mouse.down(); await p.waitForTimeout(180); await p.mouse.up(); await p.waitForTimeout(900);
    ok(await p.evaluate(() => __dk.scene === 'play' && !__dk.G.dlg.open), `${namn}: ett långt tryck på Spela startar banan utan extraruta`);
    await p.screenshot({ path: `${UT}/${namn}-bana.png` });
    const e = await p.evaluate(() => { const G = __dk.G; G.scene.S.freed = 2; G.win(G.scene.S); return JSON.parse(localStorage.getItem('ankor.save')); });
    ok(!e.bank && !e.kista && e.wins === 41, `${namn}: vinsten sparas, inget i bank eller kista`);
    await p.waitForTimeout(1500); await p.screenshot({ path: `${UT}/${namn}-vinst.png` });
    for (const d of ['banor', 'shop', 'meny', 'dammen']) { await p.evaluate((d) => { const G = __dk.G; G.dlg.open = null; G.dlg.queue.length = 0; G.goto('home'); G.dlg.show(d); }, d); await p.waitForTimeout(500); await p.screenshot({ path: `${UT}/${namn}-${d}.png` }); }
  } else ok(r.scen === 'play', 'ny: första starten går rakt in i bana 1');
}));
await br.close(); srv.close(); console.log(fel.length ? 'FEL:\n' + fel.join('\n') : `✓ ${n} kontroller klara, inga fel`); process.exit(fel.length ? 1 : 0);
