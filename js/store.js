// Köpen i App Store (StoreKit 2 via @capgo/native-purchases). Produkterna heter io.eightbitcat.bubbleducks.<nyckel>
// och skapas med app/tools/asc-iap.mjs. Engångsköpen går att återställa; förbrukningsköpen bokförs per transaktions-id
// så att samma köp aldrig ges två gånger. Webben har inga köp. ?testkop=1 låtsas köpa (proven).
import { kop, persistKop, grantProduct, PRODUCTS } from './kop.js';
import { save } from './save.js';
import { LANG } from './i18n.js';
import { hasGlyph } from './font.js';

const PFX = 'io.eightbitcat.bubbleducks.';
const TEST = (() => { try { return new URLSearchParams(location.search).has('testkop'); } catch { return false; } })();
const NP = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.NativePurchases || null : null; } catch { return null; } };
const S8 = (fn, ...a) => { try { window.stats8?.[fn]?.(...a); } catch { /* ingen statistik */ } };
const pris = {}, belopp = {}, valuta = {};
export const canBuy = () => !!NP() || TEST;
export const priceText = (k) => pris[k] || (TEST ? PRODUCTS[k]?.usd : '') || '';
// vad n mynt är värda i riktiga pengar («≈ $2.24»), räknat på Myntpungen i spelarens egen valuta. '' på webben eller innan
// priset har kommit från App Store
export function pengar(n) {
  const v = belopp.mynt1 ?? (TEST ? usd('mynt1') : null), cur = valuta.mynt1 || (TEST ? 'USD' : null); if (!v || !cur) return '';
  const x = v * n / PRODUCTS.mynt1.coins;
  try { const s = new Intl.NumberFormat(LANG, { style: 'currency', currency: cur, currencyDisplay: 'narrowSymbol', maximumFractionDigits: x < 10 ? 2 : 0, minimumFractionDigits: x < 10 ? 2 : 0 }).format(x).replace(/[\u00a0\u202f\u2009]/g, ' '); if ([...s].every(hasGlyph)) return '≈ ' + s; } catch { /* okänd valuta */ }
  return `≈ ${x < 10 ? x.toFixed(2) : Math.round(x)} ${cur}`;
}
const usd = (k) => Number(String(PRODUCTS[k]?.usd || '').replace(/[^0-9.]/g, '')) || undefined;
let pagar = false;
// startpaketet (Ankpaketet) gäller i 72 timmar från att det visades → ms kvar, 0 = inte aktivt
export const offerLeft = (now = Date.now()) => { const t0 = save.offers?.ankpaket; if (!t0 || save.offers.ankpaketKopt) return 0; return Math.max(0, t0 + 72 * 3600e3 - now); };

function boka(tx) {
  const id = String(tx?.productIdentifier || ''); if (!id.startsWith(PFX)) return null;
  const k = id.slice(PFX.length); if (!PRODUCTS[k] || tx.revocationDate) return null;
  const tid = String(tx.transactionId || tx.id || '');
  if (tid && kop.tx.includes(tid)) return null;
  const ok = grantProduct(k);
  if (tid) { kop.tx.push(tid); if (kop.tx.length > 400) kop.tx.splice(0, kop.tx.length - 400); }
  persistKop();
  return ok ? k : null;
}
// → 'ok' | 'cancel' | 'pending' | 'error' | 'web' | 'owned'
export async function buy(k, plats) {
  const p = PRODUCTS[k]; if (!p) return 'error';
  if (p.once && kop.own[k]) return 'owned';
  const np = NP();
  S8('kopStart', PFX + k, plats);
  const klar = () => { if (k === 'ankpaket') save.offers.ankpaketKopt = Date.now(); S8('kop', PFX + k, belopp[k] ?? usd(k), valuta[k] || (belopp[k] == null ? 'USD' : undefined), plats); };
  if (!np) { if (TEST) { grantProduct(k); klar(); return 'ok'; } return 'web'; }
  pagar = true;
  try {
    const tx = await np.purchaseProduct({ productIdentifier: PFX + k, productType: 'inapp', quantity: 1, isConsumable: !p.once });
    if (!boka(tx) && !tx?.transactionId) grantProduct(k);
    klar(); return 'ok';
  } catch (e) {
    const m = String(e?.message || e || ''), r = /pending|deferred/i.test(m) ? 'pending' : /cancel/i.test(m) ? 'cancel' : 'error';
    if (r === 'cancel') S8('kopAvbrutet', PFX + k, plats, 'avbrutet'); else if (r === 'pending') S8('kopVantar', PFX + k, plats); else S8('kopFel', PFX + k, plats, m.slice(0, 80));
    return r;
  } finally { pagar = false; }
}
export async function restore(quiet = false) {
  const np = NP(); if (!quiet) S8('aterstall');
  if (!np) return TEST ? 0 : 'web';
  try {
    if (!quiet) await np.restorePurchases();
    const r = await np.getPurchases({ productType: 'inapp', onlyCurrentEntitlements: true });
    let n = 0;
    for (const tx of r?.purchases || []) { const k = String(tx.productIdentifier || '').slice(PFX.length); if (!PRODUCTS[k]?.once) continue; if (boka(tx)) n++; }
    return n;
  } catch { return 'error'; }
}
export function startShop(onBought) {
  const np = NP(); if (!np) return;
  try { np.addListener?.('transactionUpdated', (tx) => { const k = boka(tx); if (k && !pagar) onBought?.(k); }); } catch { /* ok */ }
  np.getProducts({ productIdentifiers: Object.keys(PRODUCTS).map((k) => PFX + k), productType: 'inapp', vantaTills: true }).then((r) => {
    for (const pr of r?.products || []) {
      const k = String(pr.identifier || pr.productIdentifier || '').slice(PFX.length); if (!PRODUCTS[k]) continue;
      if (pr.priceString) pris[k] = pr.priceString; const n = Number(pr.price); if (Number.isFinite(n) && n > 0) belopp[k] = n; if (pr.currencyCode) valuta[k] = String(pr.currencyCode);
    }
  }).catch(() => {});
  setTimeout(() => restore(true).catch(() => {}), 3000);
}
