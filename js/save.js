// Sparningen (localStorage 'ankor.save'): banor och stjärnor, fjädrar, mynt, hjärtan, hjälpmedel, dammens byggen,
// räddade ankungar, guiden, dagbelöningen och serien, och metaspelet (se meta.js). Köpen sparas för sig (store.js), så «Börja om» aldrig tar dem.
const KEY = 'ankor.save';
const ny = () => ({
  v: 1, lvl: 1, stars: {}, feathers: 0, coins: 150, hearts: 5, heartT: 0,
  boost: { bomb: 1, regn: 1, sikte: 1 }, built: [], ducks: 0, raser: { gul: 0 },
  guide: { steg: 0, klar: false }, tips: {}, days: [], streak: 0, giftDay: -1, sessions: 0, wins: 0, losses: 0,
  bonusDay: -1, offers: {}, sent: {}, lang: '', firstWinAt: 0,
  // «Slut på drag»: första räddningen bjuder dammvaktaren på (p6), sedan +3 drag gratis en gång per dag (u7)
  gratisForst: 0, gratisDag: -1,
  // metaspelet (meta.js): Stjärnkistan (s1), Dagens bana (s2), Vinstserien (s3), Ankboken (s4), Veckans ankjakt (s6),
  // rutan före banan (s7) och Ankbanken (p9)
  kista: 0, kistor: 0, dag: null, serie: 0, bok: {}, bokSett: {}, jakt: null, foreAv: false, bank: 0, bankSist: 0, jaktSett: 0, strand: 0, strandSett: 0,
  // byggena i steg (pond.js): betalda fjädrar per påbörjat bygge, och hur många stränder som har kvar priserna från 1.1.0
  bygg: {}, prisFast: 0,
});
function read() { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && s.v === 1 ? { ...ny(), prisFast: s.wins > 0 ? Math.min(5, Math.floor(((s.lvl || 1) - 1) / 40) + 1) : 0, ...s, boost: { ...ny().boost, ...(s.boost || {}) } } : ny(); } catch { return ny(); } }
export const save = read();
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* full */ } }
export function resetSave() { const keep = { sent: save.sent, offers: save.offers, sessions: save.sessions, lang: save.lang }; for (const k of Object.keys(save)) delete save[k]; Object.assign(save, ny(), keep); persist(); }

// ---------- dagar ----------
export const dayNo = (ms = Date.now()) => { const d = new Date(ms); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };

// ---------- hjärtan: 5 (8 med Hjärtverkstaden), ett nytt var 20:e minut (10 med verkstaden) ----------
import { owns } from './kop.js';
export const maxHearts = () => (owns('hjartverk') || owns('dammkung') ? 8 : 5);
export const heartMs = () => (owns('hjartverk') || owns('dammkung') ? 10 : 20) * 60000;
export function hearts(now = Date.now()) {
  const max = maxHearts();
  if (save.hearts >= max) { save.heartT = 0; return save.hearts; }
  if (!save.heartT) save.heartT = now + heartMs();
  while (save.hearts < max && save.heartT && now >= save.heartT) { save.hearts++; save.heartT = save.hearts < max ? save.heartT + heartMs() : 0; }
  return save.hearts;
}
export function useHeart() { hearts(); if (save.hearts <= 0) return false; save.hearts--; if (!save.heartT) save.heartT = Date.now() + heartMs(); persist(); return true; }
export function refillHearts() { save.hearts = maxHearts(); save.heartT = 0; persist(); }
export const nextHeartIn = (now = Date.now()) => (save.heartT ? Math.max(0, save.heartT - now) : 0);
export const fullHeartsAt = () => (save.hearts >= maxHearts() ? Date.now() : save.heartT + (maxHearts() - save.hearts - 1) * heartMs());
export const totStars = () => Object.values(save.stars).reduce((a, b) => a + b, 0);
