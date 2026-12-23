// Metaspelet runt banorna (rapportvalet 22 dec): Stjärnkistan (s1). Logiken och bilderna här, rutorna i metarutor.js,
// platserna på dammen i home.js och anropen från spelet i app.js.
import { NYTT } from './conf.js';
import { save, persist, dayNo } from './save.js';
import { PAL, bild, hash, css } from './px.js';
import { boll } from './rita.js';
import { icon } from './gfx.js';
import { text, tw } from './font.js';
import { hits, V } from './ui.js';
import { each, get, cx, cy, BW } from './grid.js';
import { duckling, bubble } from './gfx.js';
import { fx } from './fx.js';
import { t } from './i18n.js';
import { ANTAL } from './levels.js';

// ---------- s1 Stjärnkistan: varje ny stjärna läggs i kistan, vid 20 öppnas den (ca var 8:e bana) ----------
// Bara nya stjärnor räknas (en bana som spelas om för tre stjärnor ger skillnaden). Det som blir över går till nästa kista.
export const KISTA_MAL = 20;
const KISTA_GAVOR = [{ coins: 250 }, { bomb: 1 }, { regn: 1 }];
export const kistaGava = () => KISTA_GAVOR[(save.kistor || 0) % KISTA_GAVOR.length];
export const kistaFull = () => NYTT && (save.kista || 0) >= KISTA_MAL;
export const kistaVisat = () => Math.min(KISTA_MAL, save.kista || 0);
export function kistaStjarnor(n) { if (NYTT && n > 0) save.kista = (save.kista || 0) + n; }
export function oppnaKista() {
  if (!kistaFull()) return null;
  const g = kistaGava();
  save.kista -= KISTA_MAL; save.kistor = (save.kistor || 0) + 1;
  ge(g); persist();
  return g;
}
// ---------- s2 Dagens bana: en bana om dagen med dubbla fjädrar, samma för alla (fröet är datumet) ----------
// Väljs bland de senaste 15 banorna spelaren har klarat och nästa bana (aldrig bana 1), och står fast hela dagen.
// Ersätter den gamla regeln «dagens första vinst dubblas» (save.bonusDay). Notisen «Dagens bana ger dubbla fjädrar
// i dag» (notes.js) och dagens gåva säger samma sak.
export function dagens() {
  if (!NYTT || !save.guide.klar || save.lvl < 3) return null;
  const d = dayNo();
  if (!save.dag || save.dag.d !== d) {
    const top = Math.min(save.lvl, ANTAL), lo = Math.max(2, top - 14);
    save.dag = { d, n: lo + Math.floor(hash(d, 7, 31) * (top - lo + 1) * 0.9999), klar: false }; persist();
  }
  return save.dag;
}
export const dagensOppen = () => { const d = dagens(); return d && !d.klar ? d : null; };
// vinst på bana n → true om det var dagens bana (första gången i dag): fjädrarna dubblas
export function dagensVinst(n) {
  if (!NYTT) { const idag = dayNo(); if (save.bonusDay === idag) return false; save.bonusDay = idag; return true; }   // 1.0: dagens första vinst dubblas
  const d = dagensOppen(); if (!d || d.n !== n) return false; d.klar = true; return true; }

// ---------- s3 Vinstserien: 3 vinster i rad → nästa bana börjar med en gratis bomb i slungan, 5 i rad → även en regnbåge ----------
// Serien (save.serie) räknas upp i G.win och nollas i G.loseHeart (förlorad, lämnad eller omstartad bana).
export const serieGava = () => (!NYTT ? [] : (save.serie || 0) >= 5 ? ['bomb', 'regn'] : (save.serie || 0) >= 3 ? ['bomb'] : []);

// ---------- hjälpmedel som läggs i slungan när banan börjar (s3 gratisbomben, s7 rutan före banan) ----------
// G.arm = ['bomb', 'regn', 'sikte'] (de finns redan i save.boost). play.js har inget anrop för det, så de läggs i genom
// samma tryckyta som knapparna nertill (G.targets.boost_<k>) när banans början är klar och slungan är ledig. Bomb och
// regnbåge en i taget (play.js byter annars bort den första utan att ge tillbaka den), sikte direkt.
// Bättre i play.js: ett anrop S.arm(k) som gör samma sak som boost(k) utan endIntro() – se slutrapporten.
// s7: priset för ett hjälpmedel i mynt (rutan Köp 1 i spelet och rutan före banan)
export const BOOST_MYNT = { bomb: 300, regn: 400, sikte: 200 };
export function armera(G) {
  if (G.sceneName !== 'play' || !G.arm?.length || G.dlg.open) return;
  const sc = G.scene, inf = sc?.info?.(); if (!inf || inf.intro || inf.ball || sc.S.over) return;
  const i = G.arm.findIndex((k) => (k === 'sikte' ? !inf.sikte : !inf.special)); if (i < 0) return;
  const k = G.arm[i];
  if ((save.boost[k] || 0) <= 0) { G.arm.splice(i, 1); return; }
  if (sc.S.arm) { if (!sc.S.arm(k)) return; G.arm.splice(i, 1); }   // play.js lägger det i slungan (banor-agenten)
  else {   // reserv: samma tryckyta som knappen
    const r = G.targets['boost_' + k]; if (!r) return;
    const a = hits.list().find((h) => h.f && Math.abs(h.x - r[0]) <= 1 && Math.abs(h.y - r[1]) <= 1 && h.w === r[2] && h.h === r[3]); if (!a) return;
    G.arm.splice(i, 1); a.f();
  }
  if (G.armGratis?.includes(k)) { G.armGratis.splice(G.armGratis.indexOf(k), 1); const [x, y] = inf.shooter; fx.rise(t('Gratis från vinstserien!'), x, y - 34, '#f6d050', 1.6); fx.glitter(x, y - 4, 6); }
}
// serien som små ankor (8×7) på Spela-knappen: gula för varje vinst i rad (högst 5), mörka för resten
export const pipBild = (on) => bild('pip:' + on, 8, 7, (P) => {
  const c = on ? [GU[0], GU[1], GU[2]] : [PAL.gras[3], PAL.gras[3], PAL.gras[4]];
  P.rect(4, 1, 2, 1, c[0]); P.rect(4, 2, 2, 1, c[1]); P.px(6, 2, on ? 0xf08a28 : PAL.gras[4]);
  P.rect(1, 3, 5, 1, c[1]); P.px(1, 3, c[0]); P.rect(2, 4, 4, 1, c[2]);
  P.kontur();
});

// ---------- s4 Ankboken: en sida per ras (räknas ur save.raser, som G.win fyller per vik) och guldungen ----------
// En full sida ger en belöning en gång (save.bok[ras] = 1). En ny ras visas i en egen ruta första gången (save.bokSett).
export const SIDOR = [
  { ras: 'gul', mal: 30, vikar: [0, 4], gava: { coins: 300, bomb: 1 } },
  { ras: 'grasand', mal: 30, vikar: [1], gava: { coins: 400, regn: 1 } },
  { ras: 'mandarin', mal: 30, vikar: [2], gava: { coins: 500, bomb: 1, regn: 1 } },
  { ras: 'ejder', mal: 30, vikar: [3], gava: { coins: 600, bomb: 1, regn: 1, sikte: 1 } },
  { ras: 'guld', mal: 4, vikar: [], gava: { coins: 1500, bomb: 2, regn: 2, sikte: 2 } },
];
export const bokAntal = (s) => Math.min(s.mal, save.raser[s.ras] || 0);
export const bokRedo = (s) => bokAntal(s) >= s.mal && !save.bok?.[s.ras];
export const bokNagonRedo = () => SIDOR.some(bokRedo);
export function bokHamta(s) { if (!bokRedo(s)) return null; save.bok = { ...save.bok, [s.ras]: 1 }; ge(s.gava); persist(); return s.gava; }
// en ras som räddats men inte visats än (efter guiden, från bana 4, så att den inte stör de första banorna)
export const nyRas = () => (NYTT && save.guide.klar && save.lvl >= 4 ? SIDOR.find((s) => (save.raser[s.ras] || 0) > 0 && !save.bokSett?.[s.ras]) || null : null);
export function bokSett(ras) { save.bokSett = { ...save.bokSett, [ras]: 1 }; persist(); }
// en tom plats i boken: ankungens form i pergamentets mörka ton
const SKUGGA = new Map();
export function ankSkugga(im) {
  if (SKUGGA.has(im)) return SKUGGA.get(im);
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = css(PAL.papper[2]); g.fillRect(0, 0, c.width, c.height);
  SKUGGA.set(im, c); return c;
}

// ---------- s6 Veckans ankjakt: en extra bana i veckan med en guldunge i taket ----------
// Samma för alla: fröet är veckonumret (ISO), och det väljer en av de sex senaste banorna spelaren har klarat
// (svårigheten följer spelaren, och banan krockar aldrig med nästa bana på kartan). Banan byggs av bangeneratorn i levels.js som vanligt (ingen ändring där); guldungen är den ankunge
// som sitter högst upp. Banan står fast hela veckan (save.jakt = {v, n, klar}). En vinst ger guldungen (save.raser.guld,
// syns i dammen och i Ankbokens guldsida) men räknas inte som banans stjärnor eller som framsteg på kartan.
export function veckaNr(ms = Date.now()) {
  const d = new Date(ms), t0 = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()), wd = (new Date(t0).getUTCDay() + 6) % 7;
  const tors = new Date(t0 + (3 - wd) * 864e5), y = tors.getUTCFullYear();
  return y * 100 + 1 + Math.floor((tors - Date.UTC(y, 0, 1)) / 864e5 / 7);
}
export function jakten() {
  if (!NYTT || !save.guide.klar || save.lvl < 6) return null;
  const v = veckaNr();
  if (!save.jakt || save.jakt.v !== v) {
    const off = 1 + Math.floor(hash(v, 3, 17) * 6 * 0.9999);
    save.jakt = { v, n: Math.max(4, Math.min(ANTAL, save.lvl - off)), klar: false }; persist();
  }
  return save.jakt;
}
export const jaktOppen = () => { const j = jakten(); return j && !j.klar ? j : null; };
export const jaktDagar = () => 7 - (new Date().getDay() + 6) % 7;   // dagar kvar till måndag (1–7)
// guldungen i taket: ritas ovanpå play.js ankunge i glaset (samma läge som play.js lay(): slungan i mitten, taket
// V.safeT + 40). play.js behöver inte ändras; flyttar banor-agenten taket måste top här följa med.
export function ritaJakt(ctx, G) {
  if (G.sceneName !== 'play' || !G.jaktAktiv) return;
  const sc = G.scene, g = sc?.grid; if (!g) return;
  if (!sc.guld) {
    let b = null; each(g, (v, r, c) => { if (v.k === 'duck' && (!b || r < b[0] || (r === b[0] && hash(r, c, 5) < hash(b[0], b[1], 5)))) b = [r, c]; });
    sc.guld = b ? { r: b[0], c: b[1], cell: get(g, b[0], b[1]), fri: false, sagt: false } : { cell: null };
  }
  const q = sc.guld; if (!q.cell) return;
  const inf = sc.info(), [sx, sy] = inf.shooter, bx = sx - BW / 2, top = sc.S.taketY ?? inf.top ?? V.safeT + 40;   // taket från play.js
  const x = Math.round(bx + cx(q.r, q.c)), y = Math.round(top + cy(q.r) - sc.S.scroll);
  if (!inf.intro && !q.sagt) { q.sagt = true; fx.rise(t('Rädda guldungen!'), V.W / 2, top + 50, css(GU[1]), 1.8); }
  if (get(g, q.r, q.c) !== q.cell) { if (!q.fri) { q.fri = true; fx.glitter(x, y, 10); } return; }
  ctx.save(); ctx.beginPath(); ctx.rect(bx, top - 6, BW, sy - top); ctx.clip();
  ctx.drawImage(duckling(0, 0, 'guld'), x - 6, y - 5);
  // en gul ring runt bubblan som blinkar, så att guldungen syns bland de vanliga
  const on = Math.floor(V.t * 4) % 2; ctx.fillStyle = css(on ? GU[0] : GU[2]);
  for (let a = 0; a < 48; a++) { const v = (a / 48) * Math.PI * 2; ctx.fillRect(Math.round(x - 0.5 + Math.cos(v) * 8.5), Math.round(y - 0.5 + Math.sin(v) * 8.5), 1, 1); }
  if (Math.floor(V.t * 3) % 4 === 0) { ctx.fillStyle = '#fff8ec'; ctx.fillRect(x + 5, y - 6, 1, 1); ctx.fillRect(x + 4, y - 5, 3, 1); ctx.fillRect(x + 5, y - 4, 1, 1); }
  ctx.restore();
}
// guldungen i sin bubbla (jaktens ruta och knapp)
export function ritaGuldbubbla(ctx, x, y) { ctx.drawImage(bubble('duck'), x, y); ctx.drawImage(duckling(0, 0, 'guld'), x + 2, y + 3); }

// en belöning { coins, bomb, regn, sikte } läggs till
export function ge(g) {
  if (g.coins) save.coins += g.coins;
  for (const b of ['bomb', 'regn', 'sikte']) if (g[b]) save.boost[b] = (save.boost[b] || 0) + g[b];
}

// ---------- bilderna (Drömgården-stilen: ljus uppifrån vänster, sel-out-kontur, markskugga) ----------
const T = PAL.tra, GU = PAL.gul;
// kistan på dammens strand, 18×16; oppen = locket uppfällt och guldet syns
export const kistaBild = (oppen = 0) => bild('kista:' + oppen, 18, 16, (P) => {
  P.skugga(9, 14, 8, 1, 0.3);
  P.rect(2, 7, 14, 7, T[1]); P.rect(2, 7, 1, 7, T[0]); P.rect(15, 7, 1, 7, T[3]); P.rect(2, 10, 14, 1, T[2]); P.rect(2, 13, 14, 1, T[3]); P.rect(3, 11, 11, 1, T[0]);
  for (const x of [3, 13]) { P.rect(x, 7, 2, 7, GU[2]); P.rect(x, 7, 1, 7, GU[1]); P.px(x, 9, GU[0]); P.px(x + 1, 12, GU[3]); }
  if (!oppen) {
    P.rect(2, 3, 14, 4, T[1]); P.rect(3, 1, 12, 2, T[0]); P.rect(2, 3, 13, 1, T[0]); P.rect(2, 5, 14, 1, T[2]); P.rect(2, 6, 14, 1, T[3]);
    for (const x of [3, 13]) { P.rect(x, 1, 2, 6, GU[2]); P.rect(x, 1, 1, 6, GU[1]); P.px(x, 2, GU[0]); }
    P.rect(7, 5, 4, 5, GU[1]); P.rect(7, 5, 2, 1, GU[0]); P.rect(10, 6, 1, 4, GU[2]); P.rect(8, 7, 2, 2, T[4]);   // låset med stjärnans hål
  } else {
    P.rect(3, 6, 12, 1, T[4]); for (const [x, y] of [[4, 5], [7, 4], [10, 5], [12, 4], [6, 6], [9, 6], [12, 6]]) { P.rect(x, y, 3, 2, GU[1]); P.px(x, y, GU[0]); P.px(x + 2, y + 1, GU[2]); } P.px(8, 3, 0xfff8ec);
    P.rect(2, 0, 14, 3, T[2]); P.rect(3, 0, 12, 1, T[1]); P.rect(2, 3, 14, 1, T[4]); for (const x of [3, 13]) P.rect(x, 0, 2, 3, GU[2]);
  }
  P.kontur();
});
// «×2»-skylten (dubbla fjädrar): fjädern och ×2 på en gul platta → bredden
export function x2(ctx, x, y) {
  x = Math.round(x); y = Math.round(y);
  const w = 17 + tw('×2', { bold: true }) + 3;
  ctx.fillStyle = css(PAL.kontur); ctx.fillRect(x + 1, y, w - 2, 14); ctx.fillRect(x, y + 1, w, 12);
  ctx.fillStyle = css(GU[1]); ctx.fillRect(x + 1, y + 1, w - 2, 12);
  ctx.fillStyle = css(GU[0]); ctx.fillRect(x + 2, y + 1, w - 4, 1);
  ctx.fillStyle = css(GU[2]); ctx.fillRect(x + 1, y + 11, w - 2, 2);
  ctx.drawImage(icon('feather'), x + 2, y + 1);
  text(ctx, '×2', x + 16, y + 3, { bold: true, color: css(PAL.kontur) });
  return w;
}
// kistan som liten ikon (kartans rad), 12×12
export const kistaIkon = () => bild('kista:ikon', 12, 12, (P) => {
  P.rect(1, 5, 10, 5, T[1]); P.rect(1, 5, 1, 5, T[0]); P.rect(10, 5, 1, 5, T[3]); P.rect(1, 9, 10, 1, T[3]); P.rect(1, 2, 10, 3, T[1]); P.rect(2, 1, 8, 1, T[0]); P.rect(1, 2, 9, 1, T[0]); P.rect(1, 4, 10, 1, T[3]);
  for (const x of [2, 9]) { P.rect(x, 1, 1, 9, GU[1]); P.px(x, 8, GU[2]); } P.rect(5, 4, 2, 3, GU[1]); P.px(5, 4, GU[0]); P.px(6, 6, GU[3]);
  P.kontur();
});

// ---------- p9 Ankbanken: varje vinst lägger 30 mynt i en sparbössa vid dammen (högst 3 000) ----------
// Bössan öppnas med ett köp (kop.js 'ankbank', $2.99) som ger alla mynten i den och tömmer den. Den går att öppna
// från 1 200 mynt, så att köpet alltid ger minst lika mycket som Myntpungen till samma pris.
export const BANK_VINST = 30, BANK_MAX = 3000, BANK_MIN = 1200;
export function bankVinst() {
  if (!NYTT) return 0;
  const fore = save.bank || 0; save.bank = Math.min(BANK_MAX, fore + BANK_VINST);
  return save.bank - fore;
}
export const bankSyns = () => NYTT && save.guide.klar && (save.bank > 0 || save.bankSist > 0);
// bössan: en rosa ankformad sparbössa i lergods med myntspringa på ryggen; ett mynt i springan när den kan öppnas
const RO = PAL.rosa;
export const bankBild = (redo = 0) => bild('bank:' + redo, 18, 16, (P) => {
  P.skugga(9, 14, 8, 1, 0.3); boll(P, 7, 10, 6, 4, RO); boll(P, 12, 5, 3, 3, RO); P.rect(9, 7, 4, 2, RO[1]);
  P.rect(1, 6, 2, 3, RO[1]); P.px(1, 5, RO[0]); P.px(0, 5, RO[0]); P.rect(15, 5, 2, 1, 0xffa040); P.rect(15, 6, 2, 1, 0xd86820);   // stjärten och näbben
  P.rect(13, 4, 1, 2, PAL.kontur); P.px(11, 3, 0xfff8ec); P.px(12, 7, RO[2]); P.rect(3, 8, 3, 1, 0xfff0f0);
  P.rect(4, 10, 5, 1, RO[2]); P.rect(5, 11, 4, 1, RO[3]); P.px(3, 9, RO[2]); P.rect(5, 6, 5, 1, RO[3]);   // vingen och springan
  if (redo) { P.rect(6, 2, 3, 4, GU[1]); P.rect(6, 2, 1, 3, GU[0]); P.px(8, 5, GU[2]); P.px(7, 3, GU[2]); }
  P.rect(4, 14, 3, 1, 0xf08a28); P.rect(9, 14, 3, 1, 0xf08a28);
  P.kontur();
});
