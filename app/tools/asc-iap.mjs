// Bubble Shooter Pixel: Ducks köp i App Store Connect via App Store Connect API (nyckeln "Codemagic", App Manager) – kopierad från
// santa-surfer/app/tools/asc-iap.mjs. Priser i USD med USA som basland (Apple räknar om övriga länder), priserna
// ur betalplanen i KONCEPT.md. Alla länder utom Kina. Spelets sida: js/kop.js (PRODUCTS) + js/store.js.
// Nyckelfilen läses bara här för att signera anropen – den skrivs aldrig ut. Verktyget skickar aldrig in något
// (köpen följer med 1.0 i samma reviewSubmission: node app/tools/asc-app.mjs skicka).
//   node app/tools/asc-iap.mjs lista            vad som finns: produkter, språk, pris, länder, bild
//   node app/tools/asc-iap.mjs allt             skapa det som saknas: produkter, språk, pris, länder, bild, Review Notes
//   node app/tools/asc-iap.mjs bild <fil> [del av produkt-id]   byt/lägg granskningsbild (JPEG 1242×2208)
//   node app/tools/asc-iap.mjs not "<text>"     Review Notes på alla köp (ersätter)
//   node app/tools/asc-iap.mjs versioner        köpens versioner och läge
import fs from 'fs';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HAR = path.dirname(fileURLToPath(import.meta.url)), STORE = path.join(HAR, '..', 'store');
const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = '6850623860';   // Bubble Shooter Pixel: Ducks
const KEYFILE = 'C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8';
const BILD = path.join(STORE, 'iap', 'granskning.jpg');   // butiken i spelet, 1242×2208 (node tools/shot.mjs --en --size iap --only butik)
const REVIEW = "Open the Shop with the Shop button at the bottom of the pond (home) screen, or tap the coin counter. Save the Level (consumable) gives +5 moves and a rainbow bubble; it is offered when the moves run out from level 8. Duck Pack (consumable) gives 3 rainbow bubbles, 3 bombs, 1,000 coins and a golden duckling that swims in the pond; it is offered once after a 3-star win and then shown in the shop for 72 hours. Heart Workshop (non-consumable) raises the hearts to 8 and halves the refill time. Coin Pouch, Coin Chest and Coin Treasure (consumable) give coins (and boosters). Pond King (non-consumable) gives Heart Workshop, 10,000 coins, 10 of every booster and a golden boathouse in the pond. Coins buy +5 moves, boosters and a heart refill. Restore purchases is at the bottom of the shop. All 200 levels and the whole pond can be finished without buying anything. No account needed.";
const key = fs.readFileSync(KEYFILE, 'utf8');
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
function jwt() {
  const now = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: now - 60, exp: now + 1140, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
// 429 (för många anrop): vänta och försök igen
async function call(method, p, body) {
  for (let n = 0; ; n++) {
    const r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const txt = await r.text();
    if (r.status === 429 && n < 8) { const w = 60 + 30 * n; console.log(`(429, väntar ${w} s)`); await new Promise((res) => setTimeout(res, w * 1000)); continue; }
    let j = null; try { j = JSON.parse(txt); } catch { /* tomt svar */ }
    if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 700)}`); e.status = r.status; throw e; }
    return j;
  }
}
async function alla(p) { const out = []; let next = p; while (next) { const j = await call('GET', next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const tyst404 = (pr) => pr.catch((e) => { if (e.status === 404) return null; throw e; });

// ---------- köpen (1.0, betalplanen i KONCEPT.md; innehållet som i js/kop.js PRODUCTS). Namn ≤ 30, beskrivning ≤ 45 tecken. ----------
const PFX = 'io.eightbitcat.bubbleducks.';
const PRODUKTER = [
  { sku: PFX + 'raddning', typ: 'CONSUMABLE', usd: 0.99, loc: { 'en-US': ['Save the Level', '+5 moves and a rainbow bubble'], sv: ['Rädda banan', '+5 drag och en regnbågsbubbla'] } },
  { sku: PFX + 'ankpaket', typ: 'CONSUMABLE', usd: 1.99, loc: { 'en-US': ['Duck Pack', 'Boosters, 1,000 coins and a golden duckling'], sv: ['Ankpaketet', 'Hjälpmedel, 1 000 mynt och en guldankunge'] } },
  { sku: PFX + 'hjartverk', typ: 'NON_CONSUMABLE', usd: 4.99, loc: { 'en-US': ['Heart Workshop', 'Max 8 hearts and twice as fast refill'], sv: ['Hjärtverkstaden', 'Max 8 hjärtan och dubbelt så snabb påfyllning'] } },
  { sku: PFX + 'mynt1', typ: 'CONSUMABLE', usd: 2.99, loc: { 'en-US': ['Coin Pouch', '1,200 coins'], sv: ['Myntpung', '1 200 mynt'] } },
  { sku: PFX + 'mynt2', typ: 'CONSUMABLE', usd: 5.99, loc: { 'en-US': ['Coin Chest', '3,000 coins and 2 bombs'], sv: ['Myntkista', '3 000 mynt och 2 bomber'] } },
  { sku: PFX + 'mynt3', typ: 'CONSUMABLE', usd: 11.99, loc: { 'en-US': ['Coin Treasure', '7,000 coins and 5 of every booster'], sv: ['Myntskatt', '7 000 mynt och 5 av varje hjälpmedel'] } },
  { sku: PFX + 'dammkung', typ: 'NON_CONSUMABLE', usd: 24.99, loc: { 'en-US': ['Pond King', 'Hearts, coins, boosters, golden boathouse'], sv: ['Dammkungen', 'Hjärtverkstaden, mynt, hjälpmedel, guldbåthus'] } },
  // p9 (rapportvalet 22 dec): sparbössan, varje vunnen bana lägger 30 mynt i den (högst 3 000), köpet ger mynten
  { sku: PFX + 'ankbank', typ: 'CONSUMABLE', usd: 2.99, loc: { 'en-US': ['Duck Bank', 'All the coins saved in the Duck Bank'], sv: ['Ankbanken', 'Alla mynt som sparats i Ankbanken'] } },
];
// övriga 13 språk: namnet är spelets egen text ur js/lang/<id>.js (samma som i butiken), beskrivningen här
const LOC13 = { de: 'de-DE', fr: 'fr-FR', es: 'es-ES', it: 'it', pt: 'pt-BR', nl: 'nl-NL', nb: 'no', da: 'da', fi: 'fi', pl: 'pl', tr: 'tr', id: 'id', cs: 'cs' };
const BESK = {
  ankbank: { de: 'Alle Münzen aus der Entenbank', fr: 'Toutes les pièces de la tirelire', es: 'Todas las monedas de la hucha', it: 'Tutte le monete del salvadanaio', pt: 'Todas as moedas do cofrinho', nl: 'Alle munten uit de eendenbank', nb: 'Alle myntene i andebanken', da: 'Alle mønterne i andebanken', fi: 'Kaikki ankkapankin kolikot', pl: 'Wszystkie monety ze skarbonki', tr: 'Ördek kumbarasındaki tüm altınlar', id: 'Semua koin di celengan bebek', cs: 'Všechny mince z kachní pokladničky' },
  raddning: { de: '+5 Züge und eine Regenbogenblase', fr: '+5 coups et une bulle arc-en-ciel', es: '+5 movimientos y una burbuja arcoíris', it: '+5 mosse e una bolla arcobaleno', pt: '+5 jogadas e uma bolha arco-íris', nl: '+5 zetten en een regenboogbel', nb: '+5 trekk og en regnbueboble', da: '+5 træk og en regnbueboble', fi: '+5 siirtoa ja sateenkaarikupla', pl: '+5 ruchów i tęczowa bańka', tr: '+5 hamle ve bir gökkuşağı balonu', id: '+5 langkah dan satu gelembung pelangi', cs: '+5 tahů a duhová bublina' },
  ankpaket: { de: 'Hilfen, 1.000 Münzen und ein goldenes Entlein', fr: 'Bonus, 1 000 pièces et un caneton doré', es: 'Ayudas, 1.000 monedas y un patito dorado', it: 'Aiuti, 1.000 monete e un anatroccolo d’oro', pt: 'Ajudas, 1.000 moedas e um patinho dourado', nl: 'Hulpjes, 1.000 munten en een gouden eendje', nb: 'Hjelpemidler, 1 000 mynter og en gullandunge', da: 'Hjælpemidler, 1.000 mønter og en guldælling', fi: 'Apuja, 1 000 kolikkoa ja kultainen poikanen', pl: 'Pomoce, 1000 monet i złote kaczątko', tr: 'Yardımlar, 1.000 altın ve altın ördek yavrusu', id: 'Bantuan, 1.000 koin dan anak bebek emas', cs: 'Pomůcky, 1 000 mincí a zlaté kachňátko' },
  hjartverk: { de: 'Max. 8 Herzen und doppelt so schnell voll', fr: '8 cœurs max et recharge deux fois plus rapide', es: '8 corazones y recarga el doble de rápida', it: '8 cuori e ricarica due volte più veloce', pt: '8 corações e recarga duas vezes mais rápida', nl: 'Max 8 harten en twee keer zo snel bijvullen', nb: 'Maks 8 hjerter og dobbelt så rask påfylling', da: '8 hjerter og dobbelt så hurtig påfyldning', fi: 'Enintään 8 sydäntä ja tuplanopea täyttö', pl: 'Do 8 serc i dwa razy szybsze odnawianie', tr: 'En fazla 8 kalp ve iki kat hızlı dolum', id: '8 hati dan isi ulang dua kali lebih cepat', cs: 'Až 8 srdcí a dvakrát rychlejší doplňování' },
  mynt1: { de: '1.200 Münzen', fr: '1 200 pièces', es: '1.200 monedas', it: '1.200 monete', pt: '1.200 moedas', nl: '1.200 munten', nb: '1 200 mynter', da: '1.200 mønter', fi: '1 200 kolikkoa', pl: '1200 monet', tr: '1.200 altın', id: '1.200 koin', cs: '1 200 mincí' },
  mynt2: { de: '3.000 Münzen und 2 Bomben', fr: '3 000 pièces et 2 bombes', es: '3.000 monedas y 2 bombas', it: '3.000 monete e 2 bombe', pt: '3.000 moedas e 2 bombas', nl: '3.000 munten en 2 bommen', nb: '3 000 mynter og 2 bomber', da: '3.000 mønter og 2 bomber', fi: '3 000 kolikkoa ja 2 pommia', pl: '3000 monet i 2 bomby', tr: '3.000 altın ve 2 bomba', id: '3.000 koin dan 2 bom', cs: '3 000 mincí a 2 bomby' },
  mynt3: { de: '7.000 Münzen und je 5 von jeder Hilfe', fr: '7 000 pièces et 5 de chaque bonus', es: '7.000 monedas y 5 de cada ayuda', it: '7.000 monete e 5 di ogni aiuto', pt: '7.000 moedas e 5 de cada ajuda', nl: '7.000 munten en 5 van elk hulpje', nb: '7 000 mynter og 5 av hvert hjelpemiddel', da: '7.000 mønter og 5 af hvert hjælpemiddel', fi: '7 000 kolikkoa ja 5 jokaista apua', pl: '7000 monet i po 5 każdej pomocy', tr: '7.000 altın ve her yardımdan 5 tane', id: '7.000 koin dan 5 dari setiap bantuan', cs: '7 000 mincí a 5 od každé pomůcky' },
  dammkung: { de: 'Herzwerkstatt, Münzen, Hilfen, Gold-Bootshaus', fr: 'Atelier, pièces, bonus et hangar doré', es: 'Taller, monedas, ayudas y cobertizo dorado', it: 'Officina, monete, aiuti e rimessa d’oro', pt: 'Oficina, moedas, ajudas e barracão dourado', nl: 'Hartenatelier, munten, hulpjes, gouden schuur', nb: 'Hjerteverksted, mynter, hjelp og gullbåthus', da: 'Hjerteværksted, mønter, hjælp og guldbådehus', fi: 'Sydänpaja, kolikot, avut ja kultavenevaja', pl: 'Warsztat serc, monety, pomoce, złota przystań', tr: 'Kalp atölyesi, altın, yardım, altın kayıkhane', id: 'Bengkel hati, koin, bantuan, rumah perahu', cs: 'Dílna srdcí, mince, pomůcky a zlatá loděnice' },
};
{
  const rot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
  for (const [id, loc] of Object.entries(LOC13)) {
    const T = (await import(pathToFileURL(path.join(rot, 'js', 'lang', id + '.js')).href)).default;
    for (const P of PRODUKTER) { const k = P.sku.slice(PFX.length); const n = T[P.loc.sv[0]]; P.loc[loc] = [typeof n === 'string' ? n : P.loc['en-US'][0], BESK[k][id]]; }
  }
}
for (const P of PRODUKTER) {
  P.namn = P.loc['en-US'][0];   // referensnamnet i App Store Connect
  for (const [l, [n, d]] of Object.entries(P.loc)) if (!n || !d || n.length > 30 || d.length > 45) throw new Error(`fel längd (${P.sku} ${l}): "${n}" ${n?.length}/30, "${d}" ${d?.length}/45`);
}

const befintliga = () => alla(`/v1/apps/${APP}/inAppPurchasesV2?limit=200`);
async function status(iap) {
  const id = iap.id;
  const loc = await alla(`/v2/inAppPurchases/${id}/inAppPurchaseLocalizations?limit=50`);
  const sched = await tyst404(call('GET', `/v2/inAppPurchases/${id}/iapPriceSchedule`));
  const avail = await tyst404(call('GET', `/v2/inAppPurchases/${id}/inAppPurchaseAvailability`));
  const bild = await tyst404(call('GET', `/v2/inAppPurchases/${id}/appStoreReviewScreenshot`));
  let pris = '–', lander = '–';
  if (sched?.data) {
    const mp = await call('GET', `/v1/inAppPurchasePriceSchedules/${sched.data.id}/manualPrices?include=inAppPurchasePricePoint,territory&limit=5`);
    const bas = await tyst404(call('GET', `/v1/inAppPurchasePriceSchedules/${sched.data.id}/baseTerritory`));
    const pp = (mp.included || []).find((x) => x.type === 'inAppPurchasePricePoints');
    pris = `${pp?.attributes?.customerPrice ?? 'satt'} (${bas?.data?.id || '?'})`;
  }
  if (avail?.data) {
    const t = await alla(`/v1/inAppPurchaseAvailabilities/${avail.data.id}/availableTerritories?limit=200`);
    lander = t.length + (avail.data.attributes.availableInNewTerritories ? '+nya' : '') + (t.some((x) => x.id === 'CHN') ? ' MED KINA' : ' utan Kina');
  }
  return { sku: iap.attributes.productId, typ: iap.attributes.inAppPurchaseType, state: iap.attributes.state, sprak: loc.map((l) => l.attributes.locale).sort().join(' ') || '–', pris, lander, bild: bild?.data ? (bild.data.attributes.assetDeliveryState?.state || 'finns') : '–', note: iap.attributes.reviewNote ? 'ja' : '–', id };
}

// Laddar upp en granskningsbild (jpg/png) till ett köp och väntar på Apples besked (COMPLETE eller FAILED + fel).
async function laddaUppBild(id, fil) {
  const buf = fs.readFileSync(fil), fileName = path.basename(fil);
  const r = await call('POST', '/v1/inAppPurchaseAppStoreReviewScreenshots', { data: { type: 'inAppPurchaseAppStoreReviewScreenshots', attributes: { fileName, fileSize: buf.length }, relationships: { inAppPurchaseV2: { data: { type: 'inAppPurchases', id } } } } });
  for (const op of r.data.attributes.uploadOperations) {
    const h = {}; for (const x of op.requestHeaders) h[x.name] = x.value;
    const u = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
    if (!u.ok) throw new Error(`uppladdningen: ${u.status} ${await u.text()}`);
  }
  await call('PATCH', `/v1/inAppPurchaseAppStoreReviewScreenshots/${r.data.id}`, { data: { type: 'inAppPurchaseAppStoreReviewScreenshots', id: r.data.id, attributes: { uploaded: true, sourceFileChecksum: crypto.createHash('md5').update(buf).digest('hex') } } });
  for (let i = 0; i < 20; i++) {
    await new Promise((res) => setTimeout(res, 3000));
    const st = (await call('GET', `/v1/inAppPurchaseAppStoreReviewScreenshots/${r.data.id}`)).data.attributes.assetDeliveryState;
    if (st?.state === 'COMPLETE') return `COMPLETE (${fileName})`;
    if (st?.state === 'FAILED') return `FAILED ${JSON.stringify(st.errors)} (${fileName})`;
  }
  return 'väntar fortfarande';
}

const cmd = process.argv[2] || 'lista';
if (cmd === 'lista') {
  const list = await befintliga();
  for (const iap of list) console.log(await status(iap));
  if (!list.length) console.log('(inga köp än)');
}
if (cmd === 'versioner') {
  for (const iap of await befintliga()) {
    const v = await alla(`/v2/inAppPurchases/${iap.id}/versions?limit=20`).catch((e) => [{ attributes: { state: 'FEL ' + e.status } }]);
    console.log(iap.attributes.productId, iap.attributes.state, v.map((x) => x.attributes.state).join(' | '));
  }
}
if (cmd === 'bild') {
  const fil = process.argv[3], filt = process.argv[4] || '';
  if (!fil || !fs.existsSync(fil)) throw new Error('ange bilden: node app/tools/asc-iap.mjs bild <fil.jpg> [del av produkt-id]');
  for (const iap of (await befintliga()).filter((x) => x.attributes.productId.includes(filt))) {
    const bild = await tyst404(call('GET', `/v2/inAppPurchases/${iap.id}/appStoreReviewScreenshot`));
    if (bild?.data) { await call('DELETE', `/v1/inAppPurchaseAppStoreReviewScreenshots/${bild.data.id}`); console.log(`- gammal bild borttagen (${bild.data.attributes.assetDeliveryState?.state})`); }
    console.log(iap.attributes.productId, await laddaUppBild(iap.id, fil));
  }
}
if (cmd === 'not') {
  const text = process.argv[3];
  if (!text) throw new Error('ange texten: node app/tools/asc-iap.mjs not "…"');
  for (const iap of await befintliga()) {
    await call('PATCH', `/v2/inAppPurchases/${iap.id}`, { data: { type: 'inAppPurchases', id: iap.id, attributes: { reviewNote: text } } });
    console.log(`✓ Review Notes: ${iap.attributes.productId}`);
  }
}
if (cmd === 'allt') {
  const list = await befintliga();
  const terr = (await alla('/v1/territories?limit=200')).filter((t) => t.id !== 'CHN');   // utom Kina (se APPSTORE-AUTOMATION.md)
  for (const P of PRODUKTER) {
    let iap = list.find((x) => x.attributes.productId === P.sku);
    if (!iap) {
      const attributes = { name: P.namn, productId: P.sku, inAppPurchaseType: P.typ, ...(REVIEW ? { reviewNote: REVIEW } : {}) };
      iap = (await call('POST', '/v2/inAppPurchases', { data: { type: 'inAppPurchases', attributes, relationships: { app: { data: { type: 'apps', id: APP } } } } })).data;
      console.log(`+ skapad: ${P.sku} (${iap.id}, ${P.typ})`);
    } else console.log(`✓ finns: ${P.sku} (${iap.id})`);
    const id = iap.id;
    // språken
    const har = await alla(`/v2/inAppPurchases/${id}/inAppPurchaseLocalizations?limit=50`);
    for (const [locale, [name, description]] of Object.entries(P.loc)) {
      const fin = har.find((x) => x.attributes.locale === locale);
      if (!fin) { await call('POST', '/v1/inAppPurchaseLocalizations', { data: { type: 'inAppPurchaseLocalizations', attributes: { locale, name, description }, relationships: { inAppPurchaseV2: { data: { type: 'inAppPurchases', id } } } } }); console.log(`  + ${locale}: ${name} – ${description}`); }
      else if (fin.attributes.name !== name || fin.attributes.description !== description) console.log(`  (${locale} finns redan: "${fin.attributes.name}" / "${fin.attributes.description}" – lämnas)`);
    }
    // priset: USA som basland, exakt Apple-prispunkt i USD
    const sched = await tyst404(call('GET', `/v2/inAppPurchases/${id}/iapPriceSchedule`));
    if (!sched?.data) {
      const pts = await alla(`/v2/inAppPurchases/${id}/pricePoints?filter[territory]=USA&limit=200`);
      const pt = pts.find((p) => Math.abs(+p.attributes.customerPrice - P.usd) < 0.001);
      if (!pt) throw new Error(`ingen prispunkt $${P.usd} för ${P.sku}`);
      await call('POST', '/v1/inAppPurchasePriceSchedules', { data: { type: 'inAppPurchasePriceSchedules', relationships: { inAppPurchase: { data: { type: 'inAppPurchases', id } }, baseTerritory: { data: { type: 'territories', id: 'USA' } }, manualPrices: { data: [{ type: 'inAppPurchasePrices', id: '${p0}' }] } } }, included: [{ type: 'inAppPurchasePrices', id: '${p0}', attributes: { startDate: null }, relationships: { inAppPurchasePricePoint: { data: { type: 'inAppPurchasePricePoints', id: pt.id } } } }] });
      console.log(`  + pris $${P.usd} (basland USA)`);
    }
    // alla länder utom Kina, även nya
    const avail = await tyst404(call('GET', `/v2/inAppPurchases/${id}/inAppPurchaseAvailability`));
    if (!avail?.data) { await call('POST', '/v1/inAppPurchaseAvailabilities', { data: { type: 'inAppPurchaseAvailabilities', attributes: { availableInNewTerritories: true }, relationships: { inAppPurchase: { data: { type: 'inAppPurchases', id } }, availableTerritories: { data: terr.map((t) => ({ type: 'territories', id: t.id })) } } } }); console.log(`  + ${terr.length} länder (inte Kina)`); }
    // granskningsbilden, när den finns
    if (fs.existsSync(BILD)) {
      const bild = await tyst404(call('GET', `/v2/inAppPurchases/${id}/appStoreReviewScreenshot`));
      if (!bild?.data) console.log('  + granskningsbild:', await laddaUppBild(id, BILD));
    }
  }
  console.log('--- läget nu:');
  for (const iap of await befintliga()) console.log(await status(iap));
  if (!fs.existsSync(BILD)) console.log(`(ingen granskningsbild än: lägg ${path.relative(process.cwd(), BILD)} och kör allt igen, eller bild <fil>)`);
}
