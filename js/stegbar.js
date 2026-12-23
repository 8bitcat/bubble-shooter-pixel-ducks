// Byggets mätare: en ruta per steg. Lagda steg är gröna, nästa steg fylls med gult av fjädrarna spelaren har.
import { K, bar } from './ui.js';
import { stegAntal, stegKlara, stegKost } from './pond.js';
export function stegBar(ctx, x, y, w, it, fj, h = 8) {
  const n = stegAntal(it), k = stegKlara(it), sw = (w + 1) / n;
  for (let i = 0; i < n; i++) { const a = Math.round(i * sw), b = Math.round((i + 1) * sw); bar(ctx, x + a, y, b - a - 1, i < k ? 1 : i === k ? fj / stegKost(it) : 0, h, i < k ? K.gron : K.gul); }
}
