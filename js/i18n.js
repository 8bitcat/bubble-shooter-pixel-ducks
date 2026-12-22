// Språken: 15 st. Nycklarna är de svenska texterna; js/lang/<id>.js har översättningarna (tools/sprak.mjs).
// t('Bana {0}', 5) · tn(n, '{0} ankunge', '{0} ankungar') (pluralform per språk med Intl.PluralRules)
import { save } from './save.js';
import en from './lang/en.js'; import de from './lang/de.js'; import fr from './lang/fr.js'; import es from './lang/es.js';
import it from './lang/it.js'; import pt from './lang/pt.js'; import nl from './lang/nl.js'; import da from './lang/da.js';
import nb from './lang/nb.js'; import fi from './lang/fi.js'; import pl from './lang/pl.js'; import cs from './lang/cs.js';
import tr from './lang/tr.js'; import id from './lang/id.js';
const DICT = { en, de, fr, es, it, pt, nl, da, nb, fi, pl, cs, tr, id, sv: {} };
export const LANGS = [['en', 'English'], ['sv', 'Svenska'], ['de', 'Deutsch'], ['fr', 'Français'], ['es', 'Español'], ['it', 'Italiano'], ['pt', 'Português'], ['nl', 'Nederlands'], ['da', 'Dansk'], ['nb', 'Norsk'], ['fi', 'Suomi'], ['pl', 'Polski'], ['cs', 'Čeština'], ['tr', 'Türkçe'], ['id', 'Bahasa Indonesia']];
function detect() {
  try { const q = new URLSearchParams(location.search).get('lang'); if (q && DICT[q]) return q; } catch { /* ok */ }
  if (save.lang && DICT[save.lang]) return save.lang;
  for (const l of navigator.languages || [navigator.language || 'en']) { let k = String(l).slice(0, 2).toLowerCase(); if (k === 'no' || k === 'nn') k = 'nb'; if (DICT[k]) return k; }
  return 'en';
}
export let LANG = detect();
export function setLang(l) { if (DICT[l]) { LANG = l; save.lang = l; } }
const fill = (s, a) => String(s).replace(/\{(\d)\}/g, (_, i) => (a[i] ?? ''));
const num = (v) => (typeof v === 'number' && Math.abs(v) >= 1000 ? v.toLocaleString(LANG === 'en' ? 'en-US' : LANG).replace(/[\u202f\u00a0.,]/g, LANG === 'en' ? ',' : ' ') : v);
export function t(sv, ...a) {
  const d = DICT[LANG]; let s = d && d[sv] != null ? d[sv] : (LANG === 'sv' ? sv : (en[sv] ?? sv));
  if (typeof s === 'object') s = s.other || Object.values(s)[0];
  return fill(s, a.map(num));
}
const PR = {};
export function tn(n, one, other, ...a) {
  if (LANG === 'sv') return fill(n === 1 ? one : other, [num(n), ...a.map(num)]);
  const d = DICT[LANG] || {}; let s = d[other] ?? en[other] ?? other;
  if (typeof s === 'object') { PR[LANG] ||= new Intl.PluralRules(LANG === 'nb' ? 'nb' : LANG); s = s[PR[LANG].select(n)] ?? s.other; }
  return fill(s, [num(n), ...a.map(num)]);
}
