// Dammen: Vassviken med tolv saker att bygga för fjädrarna, och (s5) en egen strand per vik efter den, med tolv byggen
// var som öppnas när viken öppnas (strand.js). Spelaren byter strand på dammens skärm (dammval.js); save.strand är den
// som visas. Ankungarna som har flyttat in simmar omkring på alla stränder.
// Själva dammen ritas en gång per uppsättning byggen (bild) och ankungarna och glittret ovanpå varje bildruta.
// Vintern (s8, sasong.js): snö på marken, is i strandkanten och snö på byggena.
import { PAL, Pix, bild, hash, mix, css } from './px.js';
import { duckling, RASER } from './gfx.js';
import { save, persist } from './save.js';
import { owns } from './kop.js';
import { PER_VIK, VIK } from './levels.js';
import { PW, PH, inWater, djup, STRANDER_NYA, SNOGUBBE } from './strand.js';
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
  { id: 'bro', namn: 'Bron', kost: 190, x: 160, y: 28 },
  { id: 'batus', namn: 'Båthuset', kost: 230, x: 158, y: 56 },
  { id: 'fagel', namn: 'Fågeltornet', kost: 270, x: 180, y: 146 },
];
const G = PAL.gras, J = PAL.jord, T = PAL.tra, V = PAL.vatten, S = PAL.sten;

function mark(P) {
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    if (inWater(x, y)) {
      const dx = (x - 100) / 80, dy = (y - 92) / 50, d = Math.sqrt(dx * dx + dy * dy);
      P.px(x, y, d > 0.93 ? V[1] : d > 0.7 ? V[2] : V[3]);
    } else {
      const h = hash(x >> 1, y >> 1, 3);
      P.px(x, y, h < 0.06 ? G[0] : h > 0.95 ? G[2] : G[1]);
    }
  }
  // strandkanten: olivbrun ytterkant och varmvitt skum innanför
  for (let y = 1; y < PH - 1; y++) for (let x = 1; x < PW - 1; x++) {
    if (!inWater(x, y)) continue;
    const kant = !inWater(x - 1, y) || !inWater(x + 1, y) || !inWater(x, y - 1) || !inWater(x, y + 1);
    if (kant) P.px(x, y, 0x8a7a3e);
    else if (!inWater(x, y - 2) || !inWater(x - 2, y) || !inWater(x + 2, y)) P.px(x, y, hash(x, y, 5) < 0.5 ? 0xf0e4cc : V[1]);
  }
  // tuvor och blomprickar i gräset
  for (let i = 0; i < 90; i++) {
    const x = Math.floor(hash(i, 1, 7) * PW), y = Math.floor(hash(i, 2, 7) * PH); if (inWater(x, y) || inWater(x, y + 2)) continue;
    if (i % 5 === 0) { P.px(x, y, [0xfff8ec, PAL.gul[1], PAL.rosa[1]][i % 3]); continue; }
    P.px(x, y, G[3]); P.px(x + 1, y - 1, G[0]); P.px(x + 2, y, G[3]);
  }
  // vågstreck
  for (let i = 0; i < 26; i++) { const x = 40 + Math.floor(hash(i, 3, 8) * 120), y = 55 + Math.floor(hash(i, 4, 8) * 75); if (inWater(x - 3, y) && inWater(x + 4, y)) { P.px(x, y, V[1]); P.px(x + 1, y, V[1]); P.px(x + 2, y, V[0]); } }
}
// ---------- byggena (varje med kontur och markskugga) ----------
const RITA = {
  brygga(P, x, y) {
    for (let j = -30; j <= 16; j += 3) { P.rect(x - 6, y + j, 13, 2, T[1]); P.rect(x - 6, y + j, 13, 1, T[0]); P.px(x - 6 + (j & 3), y + j + 1, T[2]); }
    P.rect(x - 6, y - 30, 1, 48, T[2]); P.rect(x + 6, y - 30, 1, 48, T[3]);
    for (const [px, py] of [[-7, -30], [6, -30], [-7, -12], [6, -12]]) P.rect(x + px, y + py, 2, 5, T[3]);
  },
  nackros(P, x, y) {
    for (const [dx, dy, r] of [[0, 0, 6], [14, -14, 5], [-10, 10, 4], [20, 4, 4]]) {
      P.ellips(x + dx, y + dy, r, Math.max(2, r - 2), G[2]); P.ellips(x + dx - 1, y + dy - 1, r - 2, Math.max(1, r - 4), G[1]); P.px(x + dx + r - 1, y + dy, V[3]);
    }
    for (const [dx, dy] of [[0, -1], [14, -15]]) { P.rect(x + dx - 1, y + dy - 2, 3, 2, PAL.rosa[1]); P.px(x + dx, y + dy - 3, PAL.rosa[0]); P.px(x + dx, y + dy - 1, PAL.gul[1]); }
  },
  vass(P, x, y) {
    for (const [bx, by] of [[0, 0], [146, 50], [10, 14]]) for (let i = 0; i < 6; i++) {
      const sx = x + bx + i * 2 - 5, h = 10 + (i * 7) % 6, top = y + by - h;
      P.linje(sx, y + by, sx + (i & 1), top, G[i & 1 ? 2 : 3]);
      if (i % 2 === 0) { P.rect(sx, top - 4, 2, 4, J[3]); P.px(sx, top - 4, J[2]); }
    }
  },
  ankhus(P, x, y) {
    P.rect(x - 11, y + 7, 22, 3, T[2]); P.rect(x - 11, y + 7, 22, 1, T[1]);   // flotten
    P.rect(x - 8, y - 4, 16, 11, T[1]); P.rect(x - 8, y - 4, 2, 11, T[0]); P.rect(x + 6, y - 4, 2, 11, T[2]);
    for (let j = 0; j < 8; j++) { P.linje(x - 10 + j, y - 4 - j, x + 9 - j, y - 4 - j, PAL.tak[j < 2 ? 2 : j < 5 ? 1 : 0]); }
    P.rect(x - 2, y + 1, 5, 6, J[4]); P.ellips(x, y + 1, 2, 2, J[4]);
  },
  blommor(P, x, y) {
    P.rect(x - 16, y - 4, 32, 9, J[2]); P.rect(x - 16, y - 4, 32, 1, J[1]); P.rect(x - 16, y + 4, 32, 1, J[3]);
    for (let i = 0; i < 8; i++) { const fx = x - 14 + i * 4, fy = y - 6 - (i % 2) * 2, c = [PAL.rod, PAL.gul, PAL.lila, PAL.rosa][i % 4]; P.linje(fx, y - 3, fx, fy + 2, G[3]); P.rect(fx - 1, fy, 3, 3, c[1]); P.px(fx, fy + 1, PAL.gul[0]); P.px(fx - 1, fy, c[0]); }
  },
  bank(P, x, y) {
    P.rect(x - 10, y - 6, 20, 3, T[1]); P.rect(x - 10, y - 6, 20, 1, T[0]); P.rect(x - 10, y - 1, 20, 3, T[1]); P.rect(x - 10, y - 1, 20, 1, T[0]);
    P.rect(x - 9, y + 2, 2, 5, T[3]); P.rect(x + 7, y + 2, 2, 5, T[3]);
  },
  lykta(P, x, y) {
    P.rect(x - 1, y - 18, 2, 22, S[3]); P.rect(x - 1, y - 18, 1, 22, S[2]); P.rect(x - 3, y + 3, 6, 2, S[3]);
    P.rect(x - 3, y - 24, 6, 7, PAL.gul[1]); P.rect(x - 2, y - 23, 2, 2, PAL.gul[0]); P.rect(x - 4, y - 26, 8, 2, S[4]); P.px(x, y - 27, S[3]);
  },
  stenar(P, x, y) { for (const [dx, dy] of [[0, 0], [10, 4], [21, 2], [32, 6]]) { P.ellips(x + dx, y + dy, 4, 2, S[2]); P.ellips(x + dx - 1, y + dy - 1, 2, 1, S[1]); P.px(x + dx - 2, y + dy - 1, S[0]); } },
  bat(P, x, y) {
    for (let j = 0; j < 6; j++) P.rect(x - 7 + (j >> 1), y - 14 + j, 14 - (j >> 1) * 2, 1, j < 2 ? T[1] : T[2]);
    P.ellips(x, y - 4, 6, 11, T[2]); P.ellips(x, y - 4, 4, 9, T[3]); P.rect(x - 4, y - 6, 9, 2, T[1]);
    P.linje(x + 5, y - 13, x + 14, y - 22, T[3]);
  },
  bro(P, x, y) {
    for (let i = -14; i <= 14; i++) { const h = Math.round(Math.cos(i / 14 * 1.3) * 5); P.rect(x + i, y - h, 1, 5, (i & 3) ? T[1] : T[2]); P.px(x + i, y - h - 4, T[3]); }
    P.rect(x - 14, y - 9, 1, 9, T[3]); P.rect(x + 14, y - 9, 1, 9, T[3]); P.rect(x - 1, y - 13, 2, 5, T[3]);
  },
  batus(P, x, y) {
    P.rect(x - 16, y - 8, 32, 16, T[2]); for (let i = 0; i < 32; i += 4) P.rect(x - 16 + i, y - 8, 1, 16, T[3]); P.rect(x - 16, y - 8, 2, 16, T[1]);
    for (let j = 0; j < 12; j++) P.linje(x - 19 + j, y - 8 - j, x + 18 - j, y - 8 - j, PAL.skiffer[j < 3 ? 3 : j < 7 ? 2 : 1]);
    P.rect(x - 8, y - 2, 16, 10, V[4]); P.rect(x - 8, y - 2, 16, 1, T[4]); P.rect(x + 9, y - 6, 4, 3, PAL.gul[0]); P.rect(x + 10, y - 6, 1, 3, T[3]);
  },
  fagel(P, x, y) {
    P.linje(x - 7, y + 6, x - 3, y - 18, T[3]); P.linje(x + 7, y + 6, x + 3, y - 18, T[3]); P.linje(x - 5, y - 4, x + 5, y - 4, T[2]);
    P.rect(x - 7, y - 26, 14, 9, T[1]); P.rect(x - 7, y - 26, 14, 1, T[0]); P.rect(x - 4, y - 23, 8, 3, J[4]);
    for (let j = 0; j < 5; j++) P.linje(x - 9 + j, y - 27 - j, x + 8 - j, y - 27 - j, PAL.tak[j < 2 ? 2 : 1]);
  },
};
const SKUGGA = { brygga: 0, nackros: 0, vass: 0, ankhus: [0, 10, 12, 2], blommor: [0, 6, 18, 3], bank: [0, 7, 12, 2], lykta: [0, 5, 5, 2], stenar: 0, bat: 0, bro: 0, batus: [0, 9, 18, 3], fagel: [0, 7, 9, 2] };
// Bryggan, roddbåten, ankhuset, lyktan och vassen står i eller vid vattnet: en ankunge som simmar bakom dem (högre upp i
// bilden än sakens fot) ritas före saken, som sedan läggs ovanpå, så att den simmar under bryggan och bakom båten (a13).
const I_VATTNET = ['brygga', 'bat', 'ankhus', 'lykta', 'vass'];
for (const it of ITEMS) Object.assign(it, { rita: RITA[it.id], skugga: SKUGGA[it.id], vatten: I_VATTNET.includes(it.id) });

// ---------- stränderna (s5) ----------
// Vassviken är strand 0; de andra följer vikarna. Priserna stiger jämnt från 30 till ungefär 90 fjädrar i köpordning
// (Isviken först): med provspelarens drag ger en bana i snitt ~22 fjädrar (dagens bonus inräknad), så Vassviken är
// byggd vid ungefär bana 70 och de 48 nya byggena (~2 800 fjädrar) räcker till ungefär bana 200.
export const STRANDER = [{ vik: 0, mark, items: ITEMS }, ...STRANDER_NYA];
STRANDER_NYA.flatMap((s) => s.items).forEach((it, k) => { it.kost = Math.round((28 + k * 1.3) / 5) * 5; });
STRANDER.forEach((st, s) => st.items.forEach((it) => { it.s = s; it.vatten ??= false; }));
SNOGUBBE.s = 0; SNOGUBBE.extra = true;
export const SNOGUBBE_ID = SNOGUBBE.id;
const ALLA = new Map([...STRANDER.flatMap((st) => st.items), SNOGUBBE].map((it) => [it.id, it]));
export const itemById = (id) => ALLA.get(id) || null;
// en strand öppnas när dess vik öppnas (första banan i viken går att spela)
export const strandOppen = (s) => s === 0 || (s > 0 && s < STRANDER.length && save.lvl > STRANDER[s].vik * PER_VIK);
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
// skärmens färg runt dammen (marken på stranden som visas, snö på vintern)
const BAKGRUND = [PAL.gras[1], PAL.vitt[0], PAL.sand[1], PAL.gras[1], PAL.gras[3]];
export const dammFarg = (s = vy()) => (vinterNu() ? PAL.vitt[0] : BAKGRUND[s]);
// rubriken på rutan Dammen: strandens namn när flera stränder är öppna
export const dammTitel = () => (oppnaStrander().length > 1 ? strandNamn() : 'Dammen');
// banan där nästa strand öppnas (0 = alla är öppna)
export function nastaStrandBana() { for (let s = 1; s < STRANDER.length; s++) if (!strandOppen(s)) return STRANDER[s].vik * PER_VIK + 1; return 0; }
// bygget byter till sin strand, så att animationen syns där
export function build(id) {
  const it = ALLA.get(id); if (!it || it.extra || !strandOppen(it.s) || save.built.includes(id) || save.feathers < it.kost) return false;
  save.feathers -= it.kost; save.built.push(id); if (it.s !== vy()) setVy(it.s); persist(); return true;
}

// ---------- vintern (s8) ----------
const W = PAL.vitt;
// snö på marken (lite gräs och sten sticker upp) och is i strandkanten
function snoa(P) {
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    const i = y * PW + x;
    if (inWater(x, y)) { if (djup(x, y) > 0.86) P.d[i] = hash(x >> 1, y, 62) < 0.55 ? W[0] : V[0]; continue; }
    if (hash(x >> 1, y >> 1, 63) < 0.04) continue;
    const h = hash(x >> 2, y >> 2, 61); P.d[i] = h < 0.2 ? W[1] : hash(x, y, 64) < 0.03 ? W[2] : W[0];
  }
}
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
    st.mark(P); if (vinter && s !== 1) snoa(P);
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
