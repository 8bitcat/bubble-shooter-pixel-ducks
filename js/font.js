// Dammskrift: spelets eget pixeltypsnitt, ritat i samma bildpunkter som allt annat (ingen bildfil).
// Versaler 7 rader höga, gemener 5 (+2 under linjen). Accenter byggs av grundbokstaven och ett tecken ovanför eller
// under (NFD), så att alla 15 språken får sina bokstäver. Tecken som saknas ritas med systemets typsnitt (t.ex. ¥ i ett pris).
// Rader: '0' = tom rad. Gemener börjar med två tomma rader (rad 0–1 är versalernas topp).
const G = {
  A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110',
  C: '01110 10001 10000 10000 10000 10001 01110', D: '11110 10001 10001 10001 10001 10001 11110',
  E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000',
  G: '01110 10001 10000 10111 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001',
  I: '111 010 010 010 010 010 111', J: '00111 00010 00010 00010 00010 10010 01100',
  K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111',
  M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 11001 10101 10011 10001 10001 10001',
  O: '01110 10001 10001 10001 10001 10001 01110', P: '11110 10001 10001 11110 10000 10000 10000',
  Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10100 10010 10001',
  S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100',
  U: '10001 10001 10001 10001 10001 10001 01110', V: '10001 10001 10001 10001 10001 01010 00100',
  W: '10001 10001 10001 10101 10101 10101 01010', X: '10001 10001 01010 00100 01010 10001 10001',
  Y: '10001 10001 01010 00100 00100 00100 00100', Z: '11111 00001 00010 00100 01000 10000 11111',
  'Æ': '01111 10100 10100 11111 10100 10100 10111', 'Ø': '01111 10011 10101 10101 10101 11001 11110',
  'Ł': '01000 01000 01100 11000 01000 01000 01111', 'Œ': '01111 10100 10100 10111 10100 10100 01111',
  a: '0 0 01110 00001 01111 10001 01111', b: '10000 10000 11110 10001 10001 10001 11110',
  c: '0 0 01110 10000 10000 10000 01110', d: '00001 00001 01111 10001 10001 10001 01111',
  e: '0 0 01110 10001 11111 10000 01110', f: '0011 0100 1110 0100 0100 0100 0100',
  g: '0 0 01111 10001 10001 10001 01111 00001 01110', h: '10000 10000 11110 10001 10001 10001 10001',
  i: '1 0 1 1 1 1 1', j: '001 000 001 001 001 001 001 101 010', k: '1000 1000 1001 1010 1100 1010 1001',
  l: '10 10 10 10 10 10 01', m: '0 0 11010 10101 10101 10101 10101', n: '0 0 11110 10001 10001 10001 10001',
  o: '0 0 01110 10001 10001 10001 01110', p: '0 0 11110 10001 10001 10001 11110 10000 10000',
  q: '0 0 01111 10001 10001 10001 01111 00001 00001', r: '0 0 1011 1100 1000 1000 1000',
  s: '0 0 01111 10000 01110 00001 11110', t: '0100 0100 1110 0100 0100 0100 0011',
  u: '0 0 10001 10001 10001 10001 01111', v: '0 0 10001 10001 10001 01010 00100',
  w: '0 0 10001 10001 10101 10101 01010', x: '0 0 10001 01010 00100 01010 10001',
  y: '0 0 10001 10001 10001 10001 01111 00001 01110', z: '0 0 11111 00010 00100 01000 11111',
  'ı': '0 0 1 1 1 1 1', 'ȷ': '0 0 001 001 001 001 001 101 010', 'ß': '01100 10010 10010 10110 10001 10001 10110',
  'æ': '0 0 11110 00101 11111 10100 11111', 'ø': '0 0 01111 10011 10101 11001 11110',
  'ł': '110 010 011 110 010 010 111', 'œ': '0 0 11110 10101 10111 10100 11111',
  0: '01110 10011 10101 10101 11001 10001 01110', 1: '010 110 010 010 010 010 111',
  2: '01110 10001 00001 00110 01000 10000 11111', 3: '11110 00001 00001 01110 00001 00001 11110',
  4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110',
  6: '00110 01000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000',
  8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00010 01100',
  '.': '0 0 0 0 0 0 1', ',': '00 00 00 00 00 00 01 01 10', ':': '0 0 1 0 0 0 1', ';': '00 00 01 00 00 00 01 01 10',
  '!': '1 1 1 1 1 0 1', '?': '01110 10001 00001 00110 00100 00000 00100', '¡': '1 0 1 1 1 1 1',
  '¿': '00100 00000 00100 01100 10000 10001 01110', "'": '1 1', '’': '01 10', '‘': '01 10', '"': '101 101', '“': '101 101', '”': '101 101', '„': '000 000 000 000 000 000 101 101',
  '-': '000 000 000 111', '‐': '000 000 000 111', '–': '0000 0000 0000 1111', '—': '00000 00000 00000 11111', '−': '0000 0000 0000 1111', '+': '000 000 010 111 010',
  '=': '000 000 111 000 111', '/': '00001 00001 00010 00100 01000 10000 10000', '(': '01 10 10 10 10 10 01', ')': '10 01 01 01 01 01 10',
  '%': '11001 11001 00010 00100 01000 10011 10011', '&': '01100 10010 10100 01000 10101 10010 01101', '*': '000 101 010 101',
  '<': '000 001 010 100 010 001', '>': '000 100 010 001 010 100', '«': '00000 00000 01001 10010 01001', '»': '00000 00000 10010 01001 10010',
  '…': '0000000 0000000 0000000 0000000 0000000 0000000 1001001', '#': '01010 11111 01010 01010 11111 01010', '·': '0 0 0 1', '×': '000 000 101 010 101',
  '≈': '00000 00000 01001 10110 00000 01001 10110',
  '°': '010 101 010', '$': '00100 01111 10100 01110 00101 11110 00100', '€': '00111 01000 11110 01000 11110 01000 00111',
  '£': '00110 01001 01000 11110 01000 01000 11111', '₺': '01000 01100 11000 01100 11001 01010 01100', '[': '11 10 10 10 10 10 11', ']': '11 01 01 01 01 01 11',
};
// Fetstil görs genom att varje punkt blir en punkt bredare. I m, M, w och W är luckorna en punkt, så de fylls igen
// («Da■■kungen»). De fyra har därför egna feta tecken, 8 punkter breda med en punkts luft, som ritas utan breddning.
const GB = {
  M: '11000011 11100111 11011011 11011011 11000011 11000011 11000011',
  W: '11000011 11000011 11000011 11011011 11011011 11011011 01100110',
  m: '0 0 11110110 11011011 11011011 11011011 11011011',
  w: '0 0 11000011 11000011 11011011 11011011 01100110',
};
const glyf = (src) => {
  const out = {};
  for (const [ch, s] of Object.entries(src)) {
    const rows = s.split(' ').map((r) => (r === '0' ? '' : r));
    out[ch] = { rows, w: Math.max(1, ...rows.map((r) => r.length)) };
  }
  return out;
};
const GLYF = glyf(G), GLYFB = glyf(GB);
// accenter (kombinerande tecken): punkter relativt grundbokstavens mitt (cx) och topp (top) eller baslinje (bas)
const OVER = {
  '\u0301': [[1, -2], [0, -1]], '\u0300': [[-1, -2], [0, -1]], '\u0302': [[-1, -1], [0, -2], [1, -1]],
  '\u0308': [[-1, -1], [1, -1]], '\u030A': [[0, -3], [-1, -2], [1, -2], [0, -1]], '\u030C': [[-1, -2], [0, -1], [1, -2]],
  '\u0303': [[-1, -1], [0, -2], [1, -1], [2, -2]], '\u0306': [[-2, -2], [2, -2], [-1, -1], [0, -1], [1, -1]], '\u0307': [[0, -1]],
  '\u030B': [[0, -2], [-1, -1], [2, -2], [1, -1]], '\u0304': [[-1, -1], [0, -1], [1, -1]],
};
const UNDER = { '\u0327': [[0, 1], [-1, 2]], '\u0328': [[1, 1], [2, 2]] };
const SPACE = 3, LH = 12;
export const lineH = LH;
const kluster = (s) => {   // tecknen i strängen som [grund, [accenter]]
  const out = [];
  for (const ch of String(s).normalize('NFD')) {
    if (/[\u0300-\u036f]/.test(ch) && out.length) out[out.length - 1][1].push(ch);
    else out.push([ch, []]);
  }
  return out;
};
const sysFont = 'bold 9px -apple-system, "Segoe UI", sans-serif';
let mctx = null;
function sysW(ch) { try { mctx ||= document.createElement('canvas').getContext('2d'); mctx.font = sysFont; return Math.ceil(mctx.measureText(ch).width); } catch { return 6; } }
const base = (ch, marks) => (marks.length && ch === 'i' ? 'ı' : marks.length && ch === 'j' ? 'ȷ' : ch);
function adv(ch, marks, bold) {
  if (ch === ' ' || ch === '\u00a0') return SPACE;
  const gb = bold && GLYFB[base(ch, marks)];
  if (gb) return gb.w + 1;
  const g = GLYF[base(ch, marks)];
  return (g ? g.w : sysW(ch)) + 1 + (bold ? 1 : 0);
}
export function tw(s, o = {}) {
  let w = 0; for (const [ch, m] of kluster(s)) w += adv(ch, m, o.bold);
  return Math.max(0, w - 1);
}

// varje sträng ritas en gång per färg och stil till en egen bild (sparas, högst 500)
const CACHE = new Map();
function render(s, color, o) {
  const key = s + '\u0001' + color + '\u0001' + (o.bold ? 1 : 0) + (o.outline || '') + (o.shadow || '');
  let c = CACHE.get(key);
  if (c) { CACHE.delete(key); CACHE.set(key, c); return c; }
  const pad = o.outline ? 1 : 0, w = tw(s, o) + 2 * pad + 2, h = 3 + 9 + 2 * pad + 2;
  c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = h;
  const g = c.getContext('2d');
  const stamp = (col, ox, oy) => {
    g.fillStyle = col;
    let pen = pad + ox;
    for (const [ch, marks] of kluster(s)) {
      if (ch === ' ' || ch === '\u00a0') { pen += SPACE; continue; }
      const b = base(ch, marks), egen = o.bold && GLYFB[b], gl = egen || GLYF[b], bred = o.bold && !egen ? 1 : 0;
      if (!gl) { g.font = sysFont; g.textBaseline = 'alphabetic'; g.fillText(ch, pen, pad + oy + 3 + 7); pen += sysW(ch) + 1 + (o.bold ? 1 : 0); continue; }
      let top = 9;
      gl.rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '1') { top = Math.min(top, y); g.fillRect(pen + x, pad + oy + 3 + y, 1 + bred, 1); } });
      const cx = (gl.w - 1) >> 1;
      // fet: accenten följer den breddade bokstaven (punkterna isär, mitten 2 bred) och lyfts en rad över gemenerna,
      // annars smälter prickarna ihop med bokstavens topp («Hamta», «ZurOck»)
      const lyft = bred && top >= 2 ? 1 : 0;
      for (const m of marks) {
        for (const [dx, dy] of OVER[m] || []) g.fillRect(pen + cx + dx + (bred && dx > 0 ? 1 : 0), pad + oy + 3 + top + dy - lyft, bred && !dx ? 2 : 1, 1);
        for (const [dx, dy] of UNDER[m] || []) g.fillRect(pen + cx + dx, pad + oy + 3 + 6 + dy, 1, 1);
      }
      pen += gl.w + 1 + bred;
    }
  };
  if (o.outline) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) stamp(o.outline, dx, dy);
  if (o.shadow) stamp(o.shadow, 0, 1);
  stamp(color, 0, 0);
  CACHE.set(key, c);
  if (CACHE.size > 500) CACHE.delete(CACHE.keys().next().value);
  return c;
}
// text(ctx, s, x, y, { color, align, bold, outline, shadow }) – y = versalernas överkant. Ger bredden.
export function text(ctx, s, x, y, o = {}) {
  s = String(s); if (!s) return 0;
  const c = render(s, o.color || '#2a1c1e', o), pad = o.outline ? 1 : 0, w = tw(s, o);
  const left = Math.round(o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x);
  ctx.drawImage(c, left - pad, Math.round(y) - 3 - pad);
  return w;
}
// ordbrytning (och \n); tal som «5 000» hålls ihop (hårt mellanslag)
export function wrap(s, maxW, o = {}) {
  const rows = [];
  for (const st of String(s).split('\n')) {
    const words = st.replace(/(\d) (\d{3})/g, '$1\u00a0$2').split(/ +/);
    let row = '';
    for (const word of words) {
      const t = row ? row + ' ' + word : word;
      if (!row || tw(t, o) <= maxW) row = t; else { rows.push(row); row = word; }
    }
    rows.push(row);
  }
  return rows.map((r) => r.replace(/\u00a0/g, ' '));
}
export function para(ctx, s, x, y, maxW, o = {}) {
  const rows = wrap(s, maxW, o), lh = o.lh || LH;
  rows.forEach((r, i) => text(ctx, r, o.align === 'center' ? x + maxW / 2 : o.align === 'right' ? x + maxW : x, y + i * lh, o));
  return rows.length * lh;
}
export const paraH = (s, maxW, o = {}) => wrap(s, maxW, o).length * (o.lh || LH);
export const hasGlyph = (ch) => ch === ' ' || kluster(ch).every(([b, m]) => !!GLYF[base(b, m)] && m.every((x) => OVER[x] || UNDER[x]));
