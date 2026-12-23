// Dammen: Vassviken med tolv saker att bygga för fjädrarna, och (s5) en egen strand per vik efter den, med tolv byggen
// var som öppnas när viken öppnas (strand.js). Spelaren byter strand på dammens skärm (dammval.js); save.strand är den
// som visas. Ankungarna som har flyttat in simmar omkring på alla stränder.
// Själva dammen ritas en gång per uppsättning byggen (bild) och ankungarna och glittret ovanpå varje bildruta.
// Vintern (s8, sasong.js): snö på marken, is i strandkanten och snö på byggena.
import { NYTT } from './conf.js';
import { PAL, Pix, bild, hash, mix, css } from './px.js';
import { duckling, RASER } from './gfx.js';
import { save, persist } from './save.js';
import { owns } from './kop.js';
import { PER_VIK, VIK } from './levels.js';
import { PW, PH, STRANDER_NYA, SNOGUBBE, VASS } from './strand.js';
import { damm, bakgrund } from './rita.js';
import { vinterNu } from './sasong.js';

export { PW, PH };
export const ITEMS = [
  { id: 'brygga', namn: 'Bryggan', kost: 30, x: 126, y: 112 },
  { id: 'nackros', namn: 'Näckrosorna', kost: 40, x: 48, y: 92 },
  { id: 'vass', namn: 'Vassen', kost: 55, x: 24, y: 62 },
  { id: 'ankhus', namn: 'Ankhuset', kost: 70, x: 82, y: 70 },
  { id: 'blommor', namn: 'Blomrabatten', kost: 85, x: 30, y: 152 },
  { id: 'bank', namn: 'Bänken', kost: 100, x: 40, y: 22 },
  { id: 'lykta', namn: 'Lyktan', kost: 120, x: 146, y: 132 },
  { id: 'stenar', namn: 'Kliv-stenarna', kost: 140, x: 62, y: 52 },
  { id: 'bat', namn: 'Roddbåten', kost: 160, x: 108, y: 118 },
  { id: 'bro', namn: 'Bron', kost: 190, x: 158, y: 24 },
  { id: 'batus', namn: 'Båthuset', kost: 230, x: 158, y: 56 },
  { id: 'fagel', namn: 'Fågeltornet', kost: 270, x: 180, y: 146 },
];
const SKUGGA = { brygga: 0, nackros: 0, vass: 0, ankhus: 0, blommor: [0, 7, 19, 2], bank: [0, 7, 14, 2], lykta: [0, 5, 6, 2], stenar: 0, bat: 0, bro: 0, batus: [0, 8, 20, 3], fagel: [0, 7, 10, 2] };
// Bryggan, roddbåten, ankhuset, lyktan och vassen står i eller vid vattnet: en ankunge som simmar bakom dem (högre upp i
// bilden än sakens fot) ritas före saken, som sedan läggs ovanpå, så att den simmar under bryggan och bakom båten (a13).
const I_VATTNET = ['brygga', 'bat', 'ankhus', 'lykta', 'vass'];
for (const it of ITEMS) Object.assign(it, { rita: VASS[it.id], skugga: SKUGGA[it.id], vatten: I_VATTNET.includes(it.id) });

// ---------- stränderna (s5) ----------
// Vassviken är strand 0; de andra följer vikarna.
export const STRANDER = [{ vik: 0, typ: 'gras', mark: (P) => damm(P, 'gras'), items: ITEMS }, ...STRANDER_NYA];
// Varje strands priser går jämnt från det första till det sista talet, så att fjädrarna från vikens banor räcker precis:
// då finns det alltid något kvar att bygga, och Åskvikens strand (den sista) blir klar kring bana 230.
const PRISER = [null, [30, 60], [55, 85], [70, 105], [120, 200]];
STRANDER.forEach((st, s) => { if (s) st.items.forEach((it, k) => { const [a, b] = PRISER[s]; it.kost = Math.round((a + (b - a) * k / 11) / 5) * 5; }); });
// Den som redan har öppnat en strand behåller priserna som gällde då (save.prisFast = antal stränder med de gamla priserna)
STRANDER_NYA.flatMap((s) => s.items).forEach((it, k) => { const ny = it.kost, gammal = Math.min(ny, Math.round((28 + k * 1.3) / 5) * 5); Object.defineProperty(it, 'kost', { get: () => (it.s < (save.prisFast | 0) ? gammal : ny) }); });
STRANDER.forEach((st, s) => st.items.forEach((it) => { it.s = s; it.vatten ??= false; }));
SNOGUBBE.s = 0; SNOGUBBE.extra = true;
export const SNOGUBBE_ID = SNOGUBBE.id;
const ALLA = new Map([...STRANDER.flatMap((st) => st.items), SNOGUBBE].map((it) => [it.id, it]));
export const itemById = (id) => ALLA.get(id) || null;
// en strand öppnas när dess vik öppnas (första banan i viken går att spela)
export const strandOppen = (s) => s === 0 || (NYTT && s > 0 && s < STRANDER.length && save.lvl > STRANDER[s].vik * PER_VIK);
export const oppnaStrander = () => STRANDER.map((_, i) => i).filter(strandOppen);
// stranden som visas (save.strand, standard 0 = Vassviken)
export function vy() { const s = save.strand | 0; return strandOppen(s) ? s : 0; }
export function setVy(s) { if (!strandOppen(s)) return; save.strand = s; if ((save.strandSett | 0) < s) save.strandSett = s; persist(); }
// en öppen strand som spelaren inte har tittat på än (pricken på pilen)
export const nyStrand = () => oppnaStrander().some((s) => s > (save.strandSett | 0));
export const strandNamn = (s = vy()) => VIK[STRANDER[s].vik].namn;
export const strandItems = (s = vy()) => STRANDER[s].items;
export const strandNext = (s = vy()) => STRANDER[s].items.find((i) => !save.built.includes(i.id)) || null;
// nästa sak att bygga: på stranden som visas, annars på den första öppna stranden som har något kvar
export function nextItem() {
  const v = strandNext(vy()); if (v) return v;
  for (const s of oppnaStrander()) { const n = strandNext(s); if (n) return n; }
  return null;
}
export const builtAll = () => !nextItem();
// hela skärmen runt dammen (w×h, dammen i ox, oy): samma mark, skogsbryn överst och en häck nertill
export const dammBakgrund = (w, h, ox, oy, s = vy()) => bakgrund(STRANDER[s].typ, vinterNu(), w, h, ox, oy);
// rubriken på rutan Dammen: strandens namn när flera stränder är öppna
export const dammTitel = () => (oppnaStrander().length > 1 ? strandNamn() : 'Dammen');
// banan där nästa strand öppnas (0 = alla är öppna)
export function nastaStrandBana() { if (!NYTT) return 0; for (let s = 1; s < STRANDER.length; s++) if (!strandOppen(s)) return STRANDER[s].vik * PER_VIK + 1; return 0; }
// ---------- byggena läggs i steg ----------
// Priset betalas i lika stora steg om ungefär 25 fjädrar (en vinst), så att varje vinst räcker till något. save.bygg
// {id: betalda fjädrar} minns det påbörjade. Bryggan (guiden) byggs i ett enda steg.
export const STEG_FJADRAR = 25, STEG_MAX = 8;
export const stegAntal = (it) => (it.id === 'brygga' ? 1 : Math.max(2, Math.min(STEG_MAX, Math.round(it.kost / STEG_FJADRAR))));
export const betalt = (it) => Math.min(it.kost, save.bygg?.[it.id] || 0);
export const byggKvar = (it) => it.kost - betalt(it);
// hur många steg som är lagda, och vad nästa steg kostar (det sista tar resten)
export const stegKlara = (it) => Math.min(stegAntal(it) - 1, Math.floor(betalt(it) / Math.ceil(it.kost / stegAntal(it)) + 1e-6));
export const stegKost = (it) => Math.min(byggKvar(it), Math.ceil(it.kost / stegAntal(it)));
// lägger ett steg → 'steg', 'klar' (bygget står färdigt) eller false. Bygget byter till sin strand, så att animationen syns där
export function build(id) {
  const it = ALLA.get(id); if (!it || it.extra || !strandOppen(it.s) || save.built.includes(id)) return false;
  const k = stegKost(it); if (save.feathers < k) return false;
  save.feathers -= k; const klar = byggKvar(it) <= k;
  if (klar) { save.built.push(id); if (save.bygg) delete save.bygg[id]; } else save.bygg = { ...save.bygg, [id]: betalt(it) + k };
  if (it.s !== vy()) setVy(it.s); persist(); return klar ? 'klar' : 'steg';
}

// ---------- vintern (s8) ----------
const W = PAL.vitt;
// snö ovanpå allt som står upp (översta bildpunkten i varje kolumn av saken)
function snotak(L) {
  const src = L.d.slice();
  for (let y = 1; y < PH; y++) for (let x = 0; x < PW; x++) { const i = y * PW + x; if (src[i] >= 0 && src[i - PW] < 0 && hash(x, y, 65) < 0.85) { L.d[i] = W[0]; if (y + 1 < PH && src[i + PW] >= 0 && hash(x, y, 66) < 0.4) L.d[i + PW] = W[1]; } }
}
function ritaSak(L, it, vinter) { it.rita(L, it.x, it.y); if (vinter) snotak(L); }

export function pondImage(built = save.built, guldbat = owns('guldbat'), s = vy()) {
  const st = STRANDER[s], vinter = vinterNu(), saker = st.items.filter((it) => built.includes(it.id));
  if (s === 0 && built.includes('snogubbe')) saker.push(SNOGUBBE);
  return bild(`damm:${s}:${vinter ? 'v' : ''}:` + saker.map((it) => it.id).join(',') + (guldbat ? ':g' : ''), PW, PH, (P) => {
    if (vinter) damm(P, 'is'); else st.mark(P);
    for (const it of saker) {
      const L = Pix(PW, PH);
      const sk = it.skugga; if (sk) P.skugga(it.x + sk[0], it.y + sk[1], sk[2], sk[3]);
      ritaSak(L, it, vinter);
      if (it.id === 'batus' && guldbat) { L.rect(it.x - 6, it.y + 2, 12, 4, PAL.gul[1]); L.rect(it.x - 6, it.y + 2, 12, 1, PAL.gul[0]); }
      L.kontur();
      for (let i = 0; i < PW * PH; i++) if (L.d[i] >= 0) P.d[i] = L.d[i];
    }
  });
}
// en enda sak på sin plats i dammen (PW×PH, genomskinlig runt) och dess ram – för byggets animation (a6)
const LAGER = new Map();
export function itemLayer(id) {
  const vinter = vinterNu(), nyckel = id + (vinter ? ':v' : '');
  if (LAGER.has(nyckel)) return LAGER.get(nyckel);
  const it = ALLA.get(id); let r = { x0: PW, y0: PH, x1: 0, y1: 0 };
  const img = bild('lager:' + nyckel, PW, PH, (P) => {
    ritaSak(P, it, vinter); P.kontur();
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) if (P.d[y * PW + x] >= 0) r = { x0: Math.min(r.x0, x), y0: Math.min(r.y0, y), x1: Math.max(r.x1, x), y1: Math.max(r.y1, y) };
  });
  const out = { img, ...r }; LAGER.set(nyckel, out); return out;
}
// bilden av en enda sak (byggrutan): 48×40 med saken i mitten
export const itemIcon = (id) => bild('sak:' + id, 56, 44, (P) => {
  const it = ALLA.get(id); const L = Pix(PW, PH);
  it.rita(L, it.x, it.y); L.kontur();
  let x0 = PW, y0 = PH, x1 = 0, y1 = 0; for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) if (L.d[y * PW + x] >= 0) x0 = Math.min(x0, x);
  // saker i flera delar långt isär (vassen har en tuva på andra sidan dammen): bara delen till vänster, annars hamnade
  // allt utanför bilden och byggkortet visade ingen bild
  for (let y = 0; y < PH; y++) for (let x = x0; x < Math.min(PW, x0 + 50); x++) if (L.d[y * PW + x] >= 0) { x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  for (let y = 0; y < PH; y++) for (let x = x0 + 50; x < PW; x++) L.d[y * PW + x] = -1;
  const ox = Math.round(28 - (x0 + x1) / 2), oy = Math.round(22 - (y0 + y1) / 2);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const v = L.d[y * PW + x]; if (v >= 0) P.px(x + ox, y + oy, v); }
});
// ankungarna i dammen: en per räddad (högst 14 syns), simmar i lugna banor.
// guldungen får en egen bana till vänster om bryggan, så att den aldrig göms under den (p4)
export function duckPos(i, t, ras) {
  const sp = 0.12 + (i % 4) * 0.03, a = t * sp * (i & 1 ? 1 : -1) + i * 1.7, rx = 22 + (i * 13) % 40, ry = 10 + (i * 7) % 22;
  return { x: (ras === 'guld' ? 78 : 100) + Math.cos(a) * rx, y: 96 + Math.sin(a) * ry * 0.9, dir: (i & 1 ? 1 : -1) * -Math.sin(a) > 0, bob: Math.floor(t * 2 + i) % 2 };
}
function ritaAnka(ctx, ox, oy, p, ras, t = 0, i = 0) {
  const im = duckling(0, 1, ras);
  ctx.fillStyle = css(PAL.vatten[1]); ctx.fillRect(Math.round(ox + p.x - 6), Math.round(oy + p.y + 7), 12, 1);
  if (p.dir) ctx.drawImage(im, Math.round(ox + p.x - 6), Math.round(oy + p.y - 1 + p.bob));
  else { ctx.save(); ctx.translate(Math.round(ox + p.x + 7), Math.round(oy + p.y - 1 + p.bob)); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0); ctx.restore(); }
  // glitter (p4): guldungen blinkar ofta med ett litet kors, de sällsynta raserna ibland med en punkt
  const guld = ras === 'guld', ph = (t * (guld ? 1.6 : 0.5) + i * 0.37) % 1;
  if (ras !== 'gul' && ph < (guld ? 0.3 : 0.1)) {
    const k = Math.floor(t * (guld ? 1.6 : 0.5) + i * 0.37), PL = [[-6, -3], [6, -2], [-3, -5], [4, 4], [0, -6]][(k + i) % 5];
    const x = Math.round(ox + p.x + PL[0]), y = Math.round(oy + p.y + PL[1] + p.bob);
    ctx.fillStyle = '#fff8ec'; ctx.fillRect(x, y, 1, 1);
    if (guld && ph < 0.18) { ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); ctx.fillStyle = css(PAL.gul[0]); ctx.fillRect(x, y, 1, 1); }
  }
}
// ankungarna som syns (högst 14), i ordning, en per plats. nya = { ras: antal } markerar de första av varje ras som nya
// (alla av samma ras ser likadana ut, så de nya får platser som syns och står kvar där när de har landat – a10).
// Guldungen från Ankpaketet räknas inte i save.ducks, bara i save.raser.
// p4: köpta och sällsynta först (guldungen från Ankpaketet, sedan raserna från de senare vikarna), de gula sist –
// förut kom de gula först och guldungen syntes aldrig efter ungefär bana 7 (högst 14 ritas)
const ORDNING = ['guld', 'ejder', 'mandarin', 'grasand', 'gul', ...RASER.filter((r) => !['guld', 'ejder', 'mandarin', 'grasand', 'gul'].includes(r))];
export function duckList(nya = {}) {
  const sum = Object.values(save.raser).reduce((a, b) => a + (b || 0), 0);
  const n = Math.min(14, Math.max(sum, save.ducks + (save.raser.guld || 0))), kvar = { ...nya }, out = [];
  for (const r of ORDNING) for (let i = 0; i < (save.raser[r] || 0) && out.length < n; i++) { const ny = kvar[r] > 0; if (ny) kvar[r]--; out.push({ ras: r, ny }); }
  while (out.length < n) out.push({ ras: 'gul', ny: false });
  return out;
}
// o.dolj = bygget som växer fram (ritas inte ovanpå), o.nya = som i duckList, o.hoppa = platser som inte ritas (de flyger in)
export function drawDucks(ctx, ox, oy, t, o = {}) {
  const lista = duckList(o.nya), n = lista.length;
  const fasta = strandItems().filter((it) => it.vatten && save.built.includes(it.id) && it.id !== o.dolj).map((it) => itemLayer(it.id));
  const bakom = (p) => fasta.filter((lg) => p.x + 6 >= lg.x0 && p.x - 6 <= lg.x1 && p.y + 8 >= lg.y0 && p.y - 1 <= lg.y1 && p.y + 7 < lg.y1);
  const ankor = []; for (let i = 0; i < n; i++) { if (o.hoppa?.has(i)) continue; const p = duckPos(i, t, lista[i].ras); ankor.push({ p, i, ras: lista[i].ras, bak: bakom(p) }); }
  const over = new Set();
  for (const a of ankor) if (a.bak.length) { ritaAnka(ctx, ox, oy, a.p, a.ras, t, a.i); a.bak.forEach((lg) => over.add(lg)); }
  for (const lg of over) ctx.drawImage(lg.img, ox, oy);
  for (const a of ankor) if (!a.bak.length) ritaAnka(ctx, ox, oy, a.p, a.ras, t, a.i);
  // glitter på vattnet
  for (let i = 0; i < 4; i++) { const ph = (t * 0.7 + i * 0.25) % 1; if (ph > 0.3) continue; const x = 50 + Math.floor(hash(i, Math.floor(t * 0.7 + i * 0.25), 2) * 100), y = 70 + Math.floor(hash(i, Math.floor(t * 0.7), 4) * 45); ctx.fillStyle = '#fff8ec'; ctx.fillRect(ox + x, oy + y, 1, 1); ctx.fillRect(ox + x - 1, oy + y, 3, ph < 0.15 ? 1 : 0); }
}
void mix;
