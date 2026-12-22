// Lägger in agenternas nya texter (tools/rapportval/strangar-*.json) i js/lang/<id>.js och tar bort nycklar som inte används.
//   node tools/rapportval/las-in.mjs
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const ROT = path.resolve(import.meta.dirname, '../..');
const BORT = ['{0} är byggd!', 'Hjärtverkstaden · {0}', 'Ge upp', 'Dammen är klar! Fler saker kommer snart.', 'Vinterbana {0}'];
const nya = {};
for (const f of fs.readdirSync(path.join(ROT, 'tools/rapportval')).filter((f) => /^strangar-.*\.json$/.test(f)))
  for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(path.join(ROT, 'tools/rapportval', f), 'utf8')))) nya[k] = v;
const q = (s) => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
const val = (v) => typeof v === 'string' ? q(v) : '{ ' + Object.entries(v).map(([a, b]) => `${a}: ${q(b)}`).join(', ') + ' }';
for (const f of fs.readdirSync(path.join(ROT, 'js/lang')).filter((f) => f.endsWith('.js'))) {
  const id = f.replace('.js', ''), fil = path.join(ROT, 'js/lang', f);
  const text = fs.readFileSync(fil, 'utf8'), huvud = text.split('\n')[0];
  const d = { ...(await import(pathToFileURL(fil).href + '?' + Date.now())).default };
  let n = 0;
  for (const [k, per] of Object.entries(nya)) { if (per[id] === undefined) { console.log(`✗ ${id} saknar «${k}»`); continue; } d[k] = per[id]; n++; }
  for (const k of BORT) delete d[k];
  const ut = `${huvud}\nexport default {\n${Object.keys(d).sort().map((k) => `  ${q(k)}: ${val(d[k])},`).join('\n')}\n};\n`;
  fs.writeFileSync(fil, ut);
  console.log(`${id}: ${n} nya, ${Object.keys(d).length} totalt`);
}
