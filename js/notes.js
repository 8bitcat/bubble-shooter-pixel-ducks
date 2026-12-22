// Lokala notiser som får spelaren att komma tillbaka (grundregel 4): hjärtana fulla, dagens dubbla fjädrar, serien
// som håller på att gå ut och en gåva efter 3 och 7 dagar. Högst 2 per dag, inga mellan 21 och 08, inget efter 14 dagar.
// Lov frågas med spelets egen ruta efter första vinsten (K26), iPhones ruta först efter ett ja. Läget i ankor.notis.
import { t } from './i18n.js';
import { save, maxHearts, fullHeartsAt, dayNo } from './save.js';
import { giftReady } from './gift.js';
import { VIK, vikOf } from './levels.js';
import { NAMN } from './conf.js';

const KEY = 'ankor.notis', H = 3600e3, DAY = 24 * H, IDS = { hjartan: 601, bonus: 602, serie: 603, d3: 604, d7: 605 };
const N = (() => { try { return { asked: false, on: true, hours: [], ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { asked: false, on: true, hours: [] }; } })();
const spara = () => { try { localStorage.setItem(KEY, JSON.stringify(N)); } catch { /* ok */ } };
const TESTN = (() => { try { return new URLSearchParams(location.search).has('testnotis'); } catch { return false; } })();
const LN = () => { try { if (window.Capacitor?.isNativePlatform?.()) return window.Capacitor.Plugins?.LocalNotifications || null; } catch { /* ok */ } return TESTN ? { checkPermissions: async () => ({ display: 'prompt' }), requestPermissions: async () => ({ display: 'granted' }), schedule: async () => {}, cancel: async () => {}, addListener() {} } : null; };
const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ok */ } };
const tillat = (ms) => { const d = new Date(ms); if (d.getHours() >= 21) { d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); } else if (d.getHours() < 8) d.setHours(9, 0, 0, 0); return d.getTime(); };
const at = (dagar, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + dagar); d.setHours(h, m, 0, 0); return d.getTime(); };
const vanlig = () => { const hs = N.hours.slice().sort((a, b) => a - b); return Math.min(20, Math.max(9, hs.length ? hs[hs.length >> 1] : 18)); };

export function plan(now = Date.now()) {
  const out = [], vik = t(VIK[vikOf(save.lvl)].namn);
  if (save.hearts < maxHearts()) out.push({ id: IDS.hjartan, prio: 0, t: fullHeartsAt(), body: t('Hjärtana är fulla – ankungarna väntar i {0}', vik) });
  // dagens bana (meta.js, s2) finns när guiden är klar och spelaren nått bana 3
  if (save.guide.klar && save.lvl >= 3) out.push({ id: IDS.bonus, prio: 1, t: at(1, vanlig()), body: t('Dagens bana ger dubbla fjädrar i dag') });
  if (save.streak >= 2 && !giftReady() && new Date(now).getHours() < 19) out.push({ id: IDS.serie, prio: 0, t: at(1, 19, 30), body: t('Din serie på {0} dagar går ut i kväll. Hämta dagens gåva vid dammen!', save.streak + 1) });
  out.push({ id: IDS.d3, prio: 2, t: at(3, 17), body: t('Ankungarna saknar dig. En gåva väntar vid dammen.') });
  out.push({ id: IDS.d7, prio: 3, t: at(7, 17, 30), body: t('Nya ankungar sitter fast i bubblorna. Kan du rädda dem?') });
  const perDag = new Map(), keep = [];
  for (const x of out.sort((a, b) => a.prio - b.prio)) { x.t = tillat(x.t); x.title = NAMN; const d = new Date(x.t).toDateString(), c = perDag.get(d) || 0; if (c < 2 && x.t > now + 60e3 && x.t < now + 14 * DAY) { perDag.set(d, c + 1); keep.push(x); } }
  return keep.sort((a, b) => a.t - b.t);
}
async function schemalagg() {
  const ln = LN(); if (!ln || !N.on || !N.asked) return;
  try {
    if ((await ln.checkPermissions())?.display !== 'granted') return;
    await ln.cancel({ notifications: Object.values(IDS).map((id) => ({ id })) }).catch(() => {});
    const list = plan(); if (list.length) await ln.schedule({ notifications: list.map((x) => ({ id: x.id, title: x.title, body: x.body, extra: { open: x.id === IDS.serie || x.id === IDS.d3 ? 'gava' : 'spela' }, schedule: { at: new Date(x.t), allowWhileIdle: true } })) });
  } catch (e) { console.warn('notiser:', e?.message || e); }
}
export function startNotes(G) {
  N.hours.push(new Date().getHours()); if (N.hours.length > 14) N.hours.shift(); spara();
  const ln = LN();
  if (ln) ln.addListener?.('localNotificationActionPerformed', (e) => { st8('notis_oppnad'); const o = e?.notification?.extra?.open; G.goto('home'); if (o === 'gava') G.dlg.show('gift'); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) schemalagg(); else ln?.cancel?.({ notifications: Object.values(IDS).map((id) => ({ id })) }).catch?.(() => {}); });
  return {
    canAsk: () => !!LN() && !N.asked,
    async yes() { N.asked = true; N.on = true; spara(); const l = LN(); if (!l) return; try { if ((await l.checkPermissions())?.display === 'prompt') { const r = await l.requestPermissions(); st8(r?.display === 'granted' ? 'notis_ja' : 'notis_nej'); } } catch { /* ok */ } },
    no() { N.asked = true; spara(); st8('notis_nej'); },
    on: () => N.asked && N.on,
    available: () => !!LN(),
    set(v) { N.on = !!v; spara(); if (v && !N.asked) this.yes(); },
    _plan: plan, _N: N, dayNo,
  };
}
