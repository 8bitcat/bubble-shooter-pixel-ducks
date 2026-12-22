// Betygsfrågan (Apples egen ruta via @capacitor-community/in-app-review): bara i ett glatt ögonblick, aldrig för en ny
// spelare (minst 3 speldagar), högst var 120:e dag och aldrig ovanpå en annan ruta. På webben händer ingenting.
const KEY = 'ankor.betyg';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
const write = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* ok */ } };
const plug = () => { try { const C = window.Capacitor; return C?.isNativePlatform?.() ? C.Plugins?.InAppReview || null : null; } catch { return null; } };
export function happyMoment(why, days = 0) {
  const s = read(); s.happy = (s.happy | 0) + 1; write(s);
  const P = plug() || window.__rateTest; if (!P?.requestReview) return false;
  if (days < 3 || s.happy < 3) return false;
  if (s.last && Date.now() - s.last < 120 * 864e5) return false;
  s.last = Date.now(); s.why = String(why).slice(0, 12); write(s);
  try { window.stats8?.betyg?.('visad'); window.stats8?.h('betyg_fragad'); } catch { /* ok */ }
  setTimeout(() => { try { P.requestReview()?.catch?.(() => {}); } catch { /* ok */ } }, 1200);
  return true;
}
