// Köpen i appen (betalplanen i KONCEPT.md). Inga köp låser banor: alla stjärnor och ankor går att nå gratis.
// Det köpta sparas för sig (ankor.kop), så att «Börja om» aldrig tar bort ett köp.
import { save, persist } from './save.js';
export const KOP_KEY = 'ankor.kop';
// usd = reservpriset (StoreKit visar spelarens egen valuta). hjartan = max antal hjärtan (bara för butikens ikoner;
// grantProduct ger hjärtana via k === 'hjartverk' | 'dammkung')
export const PRODUCTS = {
  raddning: { usd: '$0.99', drag: 5, regn: 1, namn: 'Rädda banan', text: '+5 drag och en regnbågsbubbla' },
  ankpaket: { usd: '$1.99', regn: 3, bomb: 3, coins: 1000, ras: 'guld', namn: 'Ankpaketet', text: '3 regnbågsbubblor, 3 bomber, 1 000 mynt och en gyllene ankunge' },
  hjartverk: { once: true, usd: '$4.99', hjartan: 8, namn: 'Hjärtverkstaden', text: 'Max 8 hjärtan och dubbelt så snabb påfyllning, för alltid' },
  mynt1: { usd: '$2.99', coins: 1200, namn: 'Myntpung', text: '1 200 mynt' },
  mynt2: { usd: '$5.99', coins: 3000, bomb: 2, namn: 'Myntkista', text: '3 000 mynt och 2 bomber', tag: 'Populärast' },
  mynt3: { usd: '$11.99', coins: 7000, bomb: 5, regn: 5, sikte: 5, namn: 'Myntskatt', text: '7 000 mynt och 5 av varje hjälpmedel', tag: 'Bäst värde' },
  // p9 Ankbanken: ger alla mynt som vinsterna lagt i bössan vid dammen (save.bank) och tömmer den. Står inte i butiken
  // (ORDER) utan säljs från bössan. Produkten måste skapas i App Store Connect (io.eightbitcat.bubbleducks.ankbank).
  ankbank: { usd: '$2.99', namn: 'Ankbanken', text: 'Alla mynt i Ankbanken', get coins() { return save.bank || 0; } },
  dammkung: { once: true, usd: '$24.99', hjartan: 8, coins: 10000, bomb: 10, regn: 10, sikte: 10, namn: 'Dammkungen', tag: 'Allt i ett', text: 'Hjärtverkstaden, 10 000 mynt, 10 av varje hjälpmedel och ett guldbåthus i dammen' },
};
// butikens ordning: erbjudandet överst, sedan det bästa köpet, sedan paketen och mynten sist (K24)
export const ORDER = ['dammkung', 'hjartverk', 'mynt3', 'mynt2', 'mynt1'];
function read() { try { const k = JSON.parse(localStorage.getItem(KOP_KEY) || '{}'); return { own: k.own || {}, tx: k.tx || [] }; } catch { return { own: {}, tx: [] }; } }
export const kop = read();
export function persistKop() { try { localStorage.setItem(KOP_KEY, JSON.stringify(kop)); } catch { /* ok */ } }
export const owns = (k) => !!kop.own[k] || (k === 'hjartverk' && !!kop.own.dammkung);
// ger köpet → true om något gavs. «Rädda banan» ger sina drag i spelet (play.js), här bara regnbågen.
export function grantProduct(k) {
  const p = PRODUCTS[k]; if (!p) return false;
  if (p.once && kop.own[k]) return false;
  if (p.once) kop.own[k] = true;
  if (p.coins) save.coins += p.coins;
  if (k === 'ankbank') { save.bankSist = p.coins; save.bank = 0; }   // p9: bössan töms (p.coins läser save.bank)
  for (const b of ['bomb', 'regn', 'sikte']) if (p[b]) save.boost[b] = (save.boost[b] || 0) + p[b];
  if (p.ras) save.raser[p.ras] = (save.raser[p.ras] || 0) + 1;
  if (k === 'hjartverk' || k === 'dammkung') save.hearts = Math.max(save.hearts, 8);
  if (k === 'dammkung') kop.own.guldbat = true;
  persist(); persistKop();
  return true;
}
