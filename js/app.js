// Bubble Shooter Pixel: Ducks – start. En canvas i enhetens pixlar; allt ritas i bildpunkter med heltalsskala, så att
// varje bildpunkt blir lika stor överallt (ca 2×2 punkter på en iPhone). Stående: ca 180–220 bildpunkter brett.
// Scenerna: dammen (start) och banan. Ovanpå: rutorna (dialogs.js), guiden (guide.js) och effekterna (fx.js).
import { V, K, hits, text, tw } from './ui.js';
import { unlockAudio, sfx } from './sfx.js';
import { save, persist, hearts, useHeart } from './save.js';
import { makePlay } from './play.js';
import { makeHome, homeBusy } from './home.js';
import { makeDialogs } from './dialogs.js';
import { makeGuide } from './guide.js';
import { fx } from './fx.js';
import { starsFor, VIK, ANTAL, PER_VIK } from './levels.js';
import { t } from './i18n.js';
import { STATS_APP, VERSION, NYTT } from './conf.js';
import { startShop } from './store.js';
import { startNotes } from './notes.js';
import { startUpdate } from './update.js';
import { happyMoment } from './rate.js';
import { duckling } from './gfx.js';
import { nextItem } from './pond.js';
import { kistaStjarnor, kistaFull, dagensVinst, dagensOppen, serieGava, armera, nyRas, ritaJakt, bankVinst } from './meta.js';
import { arVinter } from './vinter.js';
import { erbjud } from './erbjud.js';

startUpdate();   // tidigt: självuppdateringen vill ha notifyAppReady inom 15 s
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d', { alpha: false });
let dpr = 1, OX = 0;
const probe = document.createElement('div');
probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
document.body.appendChild(probe);
const Q = (() => { try { return new URLSearchParams(location.search); } catch { return new URLSearchParams(); } })();
function safe() {
  const cs = getComputedStyle(probe); let top = parseFloat(cs.paddingTop) || 0, bot = parseFloat(cs.paddingBottom) || 0;
  const native = !!window.Capacitor?.isNativePlatform?.();
  if (native && !top && window.innerHeight / window.innerWidth > 1.9) { top = 50; bot = 30; }
  if (Q.has('safe')) { top = 59; bot = 34; }
  return [top, bot];
}
let lastSafe = '';
function resize() {
  dpr = window.devicePixelRatio || 1;
  const cw = Math.round(window.innerWidth * dpr), ch = Math.round(window.innerHeight * dpr);
  canvas.width = cw; canvas.height = ch; canvas.style.width = window.innerWidth + 'px'; canvas.style.height = window.innerHeight + 'px';
  // telefoner: 1 bildpunkt = 2 pt på alla (375–440 pt ger 187–220 bildpunkter i bredd). Förut gav 430 och 440 pt skala 7
  // och bara 184–188 bildpunkter, så dammen (200) klipptes. Annars (iPad, dator, liggande): största skalan som ger
  // minst 195 i bredd och 390 i höjd (344 på iPad 13 lade bänken och bron bakom räknarna).
  const p2 = Math.max(1, Math.round(2 * dpr));
  if (window.innerWidth <= 440 && cw / p2 >= 180 && ch / p2 >= 330) V.S = p2;
  else V.S = Math.max(1, Math.floor(Math.min(cw / 195, ch / 390)));
  V.W = Math.min(Math.floor(cw / V.S), 220); V.H = Math.ceil(ch / V.S);
  OX = Math.floor((cw - V.W * V.S) / 2);
  // iPad och dator: V.M bildpunkter på var sida om spelytan. Bakgrunden, nedtoningen och himlen ritas även där.
  V.M = OX > 0 ? Math.ceil((cw - V.W * V.S - OX) / V.S) : 0;
  const [a, b] = safe(); lastSafe = a + '/' + b;
  V.safeT = Math.ceil(a * dpr / V.S); V.safeB = Math.ceil(b * dpr / V.S);
}
setInterval(() => { const [a, b] = safe(); if (a + '/' + b !== lastSafe) resize(); }, 500);

const st8 = (h, f) => { try { window.stats8?.h(h, f); } catch { /* ingen statistik */ } };
const RAS = ['gul', 'grasand', 'mandarin', 'ejder', 'gul', 'gul'];   // en per vik (vik 6: gul, s10)
const G = {
  scene: null, sceneName: '', fade: 0, targets: {}, st8,
  st8Once(h) { if (save.sent[h]) return; save.sent[h] = 1; persist(); st8(h); },
  goto(name, arg) {
    G.fade = 0.22; G.targets = {}; fx.clear();
    G.sceneName = name;
    if (name !== 'play') { G.arm = []; G.jaktAktiv = false; }
    G.scene = name === 'play' ? makePlay(G, arg) : makeHome(G);
    window.__dk.scene = name;
    G.guide.scene(name, arg);
  },
  // starta en bana: kräver ett hjärta (hjärtat dras först om banan förloras)
  play(n = save.lvl, o = {}) {
    n = arVinter(n) ? n : Math.min(n, ANTAL);   // s8: vinterbanorna 1001–1010
    if (hearts() <= 0) { G.dlg.show('hearts'); st8('pengar_racker_inte', { plats: 'hjartan' }); return; }
    // s6: veckans ankjakt (o.jakt); «Försök igen» på samma bana behåller jakten
    // s7: rutan före banan (från bana 6, efter guiden); den startar sedan banan med o.direkt och spelarens val
    if (NYTT && !o.direkt && n >= 6 && save.guide.klar && !save.foreAv) {
      G.dlg.show('fore', { n, jakt: !!(o.jakt || (G.jaktAktiv && save.jakt?.n === n)), gratis: serieGava() });
      return;
    }
    if (o.jakt) G.jaktAktiv = true; else if (!(G.jaktAktiv && save.jakt?.n === n)) G.jaktAktiv = false;
    if (G.jaktAktiv) st8('ankjakt_start', { plats: 'v' + save.jakt.v });
    st8('bana_start', { plats: 'bana' + n });
    if (dagensOppen()?.n === n) st8('dagens_bana_start', { plats: 'bana' + n });
    // s3: vinstserien ger gratis hjälpmedel i slungan (läggs i save.boost och sedan i slungan av armera() i meta.js)
    const gratis = o.direkt ? (o.gratis || []) : serieGava();
    for (const k of gratis) save.boost[k] = (save.boost[k] || 0) + 1;
    if (gratis.length) { persist(); st8('vinstserie_gava', { plats: 'serie' + save.serie }); }
    G.arm = [...gratis, ...(o.arm || [])]; G.armGratis = gratis.slice();
    G.goto('play', n);
  },
  win(S) {
    const n = S.n, stars = starsFor(S.left, S.L.drag);
    // s6: veckans ankjakt ger guldungen men räknas inte som banans stjärnor eller framsteg på kartan
    const jakt = !!(G.jaktAktiv && save.jakt && !save.jakt.klar && save.jakt.n === n); G.jaktAktiv = false;
    const forst = jakt || !save.stars[n];
    let fj = forst ? 6 + stars * 4 + Math.min(10, S.left) : 2 + stars;
    const bonus = !jakt && dagensVinst(n); if (bonus) fj *= 2;   // s2: dagens bana ger dubbla fjädrar (ersätter «dagens första vinst»)
    const mynt = 10 + stars * 5 + (jakt ? 50 : 0);
    if (jakt) { save.jakt.klar = true; save.raser.guld = (save.raser.guld || 0) + 1; G.st8('ankjakt_klar', { plats: 'v' + save.jakt.v }); }
    else {
      kistaStjarnor(stars - (save.stars[n] || 0));   // s1: bara nya stjärnor fyller kistan
      save.stars[n] = Math.max(save.stars[n] || 0, stars);
      if (n >= save.lvl && n <= ANTAL) save.lvl = Math.min(ANTAL, n + 1);
    }
    save.serie = (save.serie || 0) + 1;   // s3
    bankVinst();   // p9: 30 mynt i Ankbanken per vinst (högst 3 000)
    save.wins++; save.ducks += S.freed; const ras = RAS[S.L.vik]; save.raser[ras] = (save.raser[ras] || 0) + S.freed - (jakt ? 1 : 0);
    if (!save.firstWinAt) save.firstWinAt = Date.now();
    persist();
    sfx('vinst'); fx.confetti(V.W, V.H);
    if (n === 1) G.st8Once('forsta_vinst');
    // p3: stjärnorna och dragen kvar följer med, och första gången en ny vik nås
    st8('bana_klar', { plats: 'bana' + n, stjarnor: stars, kvar: S.left });
    if (n % PER_VIK === 0 && n < ANTAL) G.st8Once('vik_' + (n / PER_VIK + 1));
    if (n % 20 === 0 && n <= ANTAL) window.balans8?.niva(n);
    if (n <= 10) G.st8Once('bana_' + n + '_klar');
    G.dlg.show('win', { n, stars, fj, mynt, bonus, forst, left: S.left, jakt });
    G.afterWin = { n, stars };
  },
  lose(S) { st8('bana_forlust', { plats: 'bana' + S.n }); G.dlg.show('lose', S); },
  // banan förlorad (eller lämnad): ett hjärta dras
  loseHeart() { useHeart(); save.losses++; save.serie = 0; persist(); },   // s3: en förlust bryter vinstserien
  // efter resultatrutan: en sak i taget – notisfrågan, startpaketet eller betygsfrågan (K9, K23, K26)
  afterRound() {
    // nya ankor flaxar in i dammen först (a10), sedan kommer rutorna
    if (G.afterWin && homeBusy()) { setTimeout(() => G.afterRound(), 250); return; }
    const w = G.afterWin; G.afterWin = null; if (!w) return;
    const o = save.offers;
    if (kistaFull() && save.guide.klar) { G.dlg.show('kista', {}); return; }   // s1: kistan öppnas när den är full
    { const r = nyRas(); if (r) { G.dlg.show('nyras', { ras: r.ras }); return; } }   // s4: en ny ras visas första gången
    if (w.n >= 2 && G.notes.canAsk()) { G.dlg.show('notis'); return; }
    if (w.stars === 3 && save.sessions >= 3 && !o.ankpaket && save.lvl >= 6 && erbjud('ankpaket')) { o.ankpaket = Date.now(); persist(); G.dlg.show('offer'); st8('erbjudande_visat', { plats: 'ankpaket' }); return; }
    if (w.stars === 3 && w.n >= 5) happyMoment('tre_stjarnor', save.days.length);
  },
  flash: null,
};
window.__dk = { G, save, V, scene: '' };
G.dlg = makeDialogs(G);
G.guide = makeGuide(G);
resize();
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 200));

// ---------- rita ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now; V.t += dt; if (!document.hidden) window.balans8?.tick(dt);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#2a1c1e'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(V.S, 0, 0, V.S, OX, 0); ctx.imageSmoothingEnabled = false;
  ctx.save(); ctx.beginPath(); ctx.rect(-V.M, 0, V.W + 2 * V.M, V.H); ctx.clip();
  hits.begin();
  G.scene?.draw(ctx, dt);
  armera(G);   // s3/s7: hjälpmedel som ska ligga i slungan när banan börjar
  ritaJakt(ctx, G);   // s6: guldungen i taket på veckans ankjakt
  G.dlg.draw(ctx, dt);
  G.guide.draw(ctx, dt);
  fx.draw(ctx, dt);
  if (G.flash) { G.flash.life -= dt; if (G.flash.life <= 0) G.flash = null; else { const w0 = tw(G.flash.s) + 14; ctx.fillStyle = K.ink; ctx.fillRect((V.W - w0) >> 1, V.H - V.safeB - 60, w0, 16); text(ctx, G.flash.s, V.W >> 1, V.H - V.safeB - 55, { align: 'center', color: K.cream }); } }
  if (G.fade > 0) { G.fade -= dt; ctx.fillStyle = `rgba(42,28,30,${Math.max(0, G.fade / 0.22)})`; ctx.fillRect(-V.M, 0, V.W + 2 * V.M, V.H); }
  ctx.restore();
  requestAnimationFrame(frame);
}
// ---------- inmatning ----------
let ptr = null;
const toV = (e) => [Math.floor((e.clientX * dpr - OX) / V.S), Math.floor(e.clientY * dpr / V.S)];
canvas.addEventListener('pointerdown', (e) => {
  unlockAudio();
  if (ptr) return;
  canvas.setPointerCapture?.(e.pointerId);
  const [x, y] = toV(e);
  const a = hits.down(x, y);
  ptr = { id: e.pointerId, x, y, sx: x, sy: y, ui: !!a };
  if (!a && !G.dlg.open && !G.guide.blocks()) G.scene?.down?.(x, y);
});
canvas.addEventListener('pointermove', (e) => { if (!ptr || ptr.id !== e.pointerId) return; const [x, y] = toV(e); ptr.x = x; ptr.y = y; if (!ptr.ui) G.scene?.move?.(x, y); else G.dlg.drag?.(x, y, ptr); });
function up(e) {
  if (!ptr || ptr.id !== e.pointerId) return;
  const [x, y] = toV(e), p = ptr; ptr = null;
  if (p.ui) { if (!p.dragged) { const ok = hits.up(p.sx, p.sy); if (!ok) G.guide.miss(p.sx, p.sy); } else hits.cancel(); G.dlg.dragEnd?.(); return; }
  hits.cancel();
  if (!G.dlg.open) G.scene?.up?.(x, y); else G.guide.miss(x, y);
}
canvas.addEventListener('pointerup', up);
canvas.addEventListener('pointercancel', (e) => { if (ptr?.id === e.pointerId) { ptr = null; hits.cancel(); G.scene?.cancel?.(); } });
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (G.dlg.open) G.dlg.back(); else if (G.sceneName === 'play') G.dlg.show('pause', G.scene.S); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });
window.addEventListener('pagehide', () => persist());

// ---------- start ----------
{ const d = new Date(), k = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; if (!save.days.includes(k)) { save.days.push(k); if (save.days.length > 120) save.days.shift(); } }
save.sessions++; persist();
try { window.stats8?.start(STATS_APP, { version: VERSION, befintlig: false }); } catch { /* ingen statistik */ }
G.notes = startNotes(G);
startShop((k) => { if (k) G.dlg.bought(k); });
hearts();
// s10: den som redan klarat bana 200 (förut sista banan, lvl stannade på 200) får vik 6 öppen
if (save.lvl < ANTAL && save.stars[save.lvl]) { save.lvl++; persist(); }
duckling(0); void VIK; void nextItem;
// första starten går rakt in i bana 1 med guiden (ingen meny, ingen fråga)
if (!save.guide.klar && !save.stars[1]) G.goto('play', 1); else { G.goto('home'); G.dlg.autoOpen(); }
requestAnimationFrame((n) => { last = n; frame(n); });
window.__dk.ready = true;
