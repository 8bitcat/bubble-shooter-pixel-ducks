// Säsongerna (s8): vinterdammen gäller 20 december–15 januari. ?vinter=1 tvingar fram den (prov), ?vinter=0 stänger av.
// Bara conf.js importeras, så att gfx.js och pond.js kan fråga utan att moduler laddar varandra i ring.
import { NYTT } from './conf.js';
const Q = (() => { try { return new URLSearchParams(location.search).get('vinter'); } catch { return null; } })();
export function vinterNu(d = new Date()) {
  if (Q === '1') return true;
  if (Q === '0' || !NYTT) return false;
  const m = d.getMonth() + 1, dag = d.getDate();
  return (m === 12 && dag >= 20) || (m === 1 && dag <= 15);
}
