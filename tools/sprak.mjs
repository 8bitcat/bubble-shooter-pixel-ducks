// Språkverktyget. Nycklarna är de svenska texterna i koden.
//   node tools/sprak.mjs            → skriver tools/sprak-nycklar.json (alla nycklar, pluralformer märkta)
//   node tools/sprak.mjs --koll     → visar vad som saknas eller är över i varje js/lang/<id>.js, och {0}-fel
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const ROT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const JS = path.join(ROT, 'js');
const filer = fs.readdirSync(JS).filter((f) => f.endsWith('.js'));
const nycklar = new Map();   // nyckel → { plural: [one, other] | null, fil }
const add = (k, fil, plural = null) => { if (!k || /^\s*$/.test(k) || /^\{\d\}$/.test(k)) return; if (!nycklar.has(k) || plural) nycklar.set(k, { plural, fil }); };
const str = `'((?:[^'\\\\]|\\\\.)*)'`;
for (const f of filer) {
  const src = fs.readFileSync(path.join(JS, f), 'utf8');
  if (f === 'i18n.js' || f === 'stats8.js' || f === 'flerspel8.js') continue;
  for (const m of src.matchAll(new RegExp(`\\bt\\(\\s*${str}`, 'g'))) add(m[1].replace(/\\'/g, "'"), f);
  for (const m of src.matchAll(new RegExp(`\\btn\\([^'\`]*?,\\s*${str}\\s*,\\s*${str}`, 'g'))) add(m[2].replace(/\\'/g, "'"), f, [m[1].replace(/\\'/g, "'"), m[2].replace(/\\'/g, "'")]);
  // texter i tabeller som översätts med t(variabel)
  if (['kop.js', 'pond.js', 'levels.js', 'guide.js'].includes(f)) for (const m of src.matchAll(new RegExp(`\\b(?:namn|text|tag):\\s*${str}`, 'g'))) add(m[1], f);
  if (f === 'guide.js') for (const m of src.matchAll(new RegExp(`\\[${str},\\s*${str},\\s*'\\w+'\\]`, 'g'))) { add(m[1], f); add(m[2], f); }
  if (f === 'dialogs.js') for (const n of ['BOOSTNAMN', 'BOOSTTEXT']) { const b = src.match(new RegExp(`${n} = \\{([^}]*)\\}`)); if (b) for (const m of b[1].matchAll(new RegExp(`\\w+:\\s*${str}`, 'g'))) add(m[1], f); }
}
const lista = [...nycklar].map(([k, v]) => (v.plural ? { k, one: v.plural[0], other: v.plural[1] } : { k })).sort((a, b) => a.k.localeCompare(b.k, 'sv'));
if (!process.argv.includes('--koll')) {
  fs.writeFileSync(path.join(ROT, 'tools', 'sprak-nycklar.json'), JSON.stringify(lista, null, 1) + '\n');
  console.log(`${lista.length} nycklar (${lista.filter((x) => x.one).length} med pluralform) → tools/sprak-nycklar.json`);
} else {
  const ph = (s) => [...String(s).matchAll(/\{\d\}/g)].map((m) => m[0]).sort().join('');
  let fel = 0;
  for (const id of ['en', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'cs', 'tr', 'id']) {
    const d = (await import(pathToFileURL(path.join(JS, 'lang', id + '.js')).href)).default;
    const saknas = lista.filter((x) => d[x.k] == null).map((x) => x.k), over = Object.keys(d).filter((k) => !nycklar.has(k));
    const fp = [];
    for (const x of lista) {
      const v = d[x.k]; if (v == null) continue;
      const vals = typeof v === 'object' ? Object.values(v) : [v];
      if (typeof v === 'object' && !x.one) fp.push(`objekt för icke-plural: ${x.k}`);
      if (x.one && typeof v !== 'object') fp.push(`plural saknas (sträng): ${x.k}`);
      for (const s of vals) if (ph(s) !== ph(x.k) && !(x.one && ph(s) === '' && ph(x.k) === '{0}')) fp.push(`{n} skiljer: ${x.k} → ${s}`);
    }
    fel += saknas.length + fp.length;
    console.log(`${id}: ${Object.keys(d).length} st, saknas ${saknas.length}, över ${over.length}${fp.length ? ', fel ' + fp.length : ''}`);
    for (const s of saknas.slice(0, 8)) console.log('   saknas:', s);
    for (const s of over.slice(0, 5)) console.log('   över:', s);
    for (const s of fp.slice(0, 8)) console.log('   ', s);
  }
  console.log(fel ? `✗ ${fel} fel` : '✓ alla språk kompletta');
  process.exitCode = fel ? 1 : 0;
}
