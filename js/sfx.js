// Ljudet: små syntljud i Web Audio (pop, plask, kvack, studs …) tills den lokala AI:ns ljud och musik finns i audio/.
// Finns audio/<namn>.m4a spelas den filen i stället (självuppdatering räcker för att byta ljud).
// Inställningarna (ljud / musik) sparas i ankor.ljud.
const KEY = 'ankor.ljud';
export const LJUD = (() => { try { return { ljud: true, musik: true, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ljud: true, musik: true }; } })();
export function setLjud(k, v) { LJUD[k] = !!v; try { localStorage.setItem(KEY, JSON.stringify(LJUD)); } catch { /* ok */ } if (k === 'musik') musik(v); }
let ac = null, master = null;
export function unlockAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination); } catch { ac = null; }
  loadFiles(); if (LJUD.musik) musik(true);
}
const filer = {};
function loadFiles() {
  fetch('audio/lista.json').then((r) => (r.ok || r.status === 0 ? r.json() : [])).catch(() => []).then((lista) => { for (const n of lista || []) {
    fetch(`audio/${n}.m4a`).then((r) => (r.ok || r.status === 0 ? r.arrayBuffer() : null)).then((b) => b && b.byteLength > 100 && ac.decodeAudioData(b, (buf) => { filer[n] = buf; if (n === 'musik' && LJUD.musik) musik(true); }, () => {})).catch(() => {});
  } });
}
function ton(f0, f1, dur, typ = 'sine', vol = 0.3, delay = 0) {
  if (!ac) return; const t = ac.currentTime + delay;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = typ; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function brus(dur, vol = 0.2, f = 1200, delay = 0) {
  if (!ac) return; const t = ac.currentTime + delay, n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
  fl.type = 'bandpass'; fl.frequency.value = f; g.gain.value = vol; s.buffer = b; s.connect(fl); fl.connect(g); g.connect(master); s.start(t);
}
function fil(n, rate = 1, vol = 1) { if (!filer[n]) return false; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = filer[n]; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); g.connect(master); s.start(); return true; }
let popN = 0;
export function sfx(n, i = 0) {
  if (!ac || !LJUD.ljud) return;
  switch (n) {
    case 'pop': { const p = 1 + Math.min(i, 12) * 0.06; if (!fil('pop', p, 0.8)) { ton(600 * p, 1400 * p, 0.06, 'sine', 0.25); brus(0.04, 0.12, 3000); } popN++; break; }
    case 'skott': ton(300, 700, 0.09, 'triangle', 0.18); break;
    case 'fast': ton(220, 160, 0.06, 'triangle', 0.2); break;
    case 'studs': ton(500, 380, 0.04, 'square', 0.06); break;
    case 'plask': if (!fil('plask')) { brus(0.25, 0.25, 700); ton(400, 120, 0.2, 'sine', 0.12); } break;
    case 'kvack': if (!fil('kvack', 0.95 + Math.random() * 0.15)) { ton(520, 380, 0.09, 'sawtooth', 0.12); ton(500, 360, 0.08, 'sawtooth', 0.1, 0.11); } break;
    case 'flax': brus(0.08, 0.1, 900); brus(0.08, 0.1, 900, 0.1); break;
    case 'klick': ton(900, 700, 0.04, 'triangle', 0.15); break;
    case 'stang': ton(700, 400, 0.06, 'triangle', 0.13); break;
    case 'fel': ton(180, 140, 0.14, 'square', 0.08); break;
    case 'stjarna': ton(660 + i * 220, 990 + i * 220, 0.18, 'triangle', 0.2); break;
    case 'mynt': ton(1200, 1600, 0.06, 'square', 0.07); ton(1600, 2000, 0.08, 'square', 0.06, 0.06); break;
    case 'fjader': ton(900, 1300, 0.1, 'sine', 0.12); break;
    case 'vinst': [523, 659, 784, 1046].forEach((f, k) => ton(f, f, 0.2, 'triangle', 0.18, k * 0.11)); break;
    case 'forlust': [392, 330, 262].forEach((f, k) => ton(f, f * 0.98, 0.25, 'triangle', 0.15, k * 0.16)); break;
    case 'bygg': brus(0.12, 0.2, 400); ton(200, 160, 0.1, 'square', 0.1, 0.05); ton(240, 200, 0.1, 'square', 0.1, 0.2); break;
    case 'bomb': brus(0.5, 0.4, 200); ton(120, 40, 0.4, 'sine', 0.3); break;
    case 'aska': brus(0.4, 0.3, 300); ton(80, 40, 0.5, 'sawtooth', 0.15); break;
    case 'is': ton(2400, 1800, 0.08, 'square', 0.05); brus(0.06, 0.1, 5000); break;
    default: break;
  }
}
// musiken: en enkel lugn slinga (ukulele-känsla) tills AI-musiken ligger i audio/musik.m4a
let musikNod = null, slinga = null;
function musik(on) {
  if (!ac) return;
  if (musikNod) { try { musikNod.stop(); } catch { /* ok */ } musikNod = null; }
  clearInterval(slinga); slinga = null;
  if (!on) return;
  if (filer.musik) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = filer.musik; s.loop = true; g.gain.value = 0.35; s.connect(g); g.connect(master); s.start(); musikNod = s; return; }
  const noter = [392, 494, 587, 494, 440, 523, 659, 523, 392, 494, 587, 784, 659, 587, 523, 494];
  let i = 0;
  slinga = setInterval(() => { if (!LJUD.musik || document.hidden) return; const f = noter[i++ % noter.length]; ton(f, f * 0.995, 0.35, 'triangle', 0.045); if (i % 4 === 1) ton(f / 2, f / 2, 0.5, 'sine', 0.04); }, 330);
}
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend?.().catch(() => {}); else ac.resume?.().catch(() => {}); });
