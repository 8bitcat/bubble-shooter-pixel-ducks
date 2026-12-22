// Dammens skärm (s5): pilarna mellan stränderna och skylten med strandens namn. Ritas av home.js ovanpå dammen
// (dammVal(ctx, G, L) med lay() från home.js). Syns först när mer än en strand är öppen (från bana 41).
// Under vintern (s8) ritas också snöflingan till vinterbanorna (vinter.js).
// Pilarna sitter mitt på dammens sidor (där inga byggen står), skylten nertill i mitten; ett tryck på skylten öppnar
// rutan Dammen med strandens byggen. En röd prick på pilen när en ny strand har öppnats som spelaren inte har sett.
import { V, K, hits, button, text, tw, plank } from './ui.js';
import { PH, oppnaStrander, vy, setVy, nyStrand, strandNamn } from './pond.js';
import { t } from './i18n.js';
import { vinterKnapp } from './vinter.js';

export function dammVal(ctx, G, L) {
  vinterKnapp(ctx, G, L);   // s8: snöflingan till vinterbanorna under säsongen
  const open = oppnaStrander();
  if (open.length < 2) return;
  const i = Math.max(0, open.indexOf(vy())), byt = (d) => { setVy(open[(i + d + open.length) % open.length]); G.st8?.('strand_bytt', { plats: 'strand' + vy() }); };
  // pilarna: 22×26 bildpunkter (44×52 pt)
  const ay = L.py + 72, ny = nyStrand();
  button(ctx, 2, ay, 22, 26, '', () => byt(-1), { stil: 'tra', ikon: 'vanster' });
  button(ctx, V.W - 24, ay, 22, 26, '', () => byt(1), { stil: 'tra', ikon: 'hoger', dot: ny });
  G.targets.strandV = [2, ay, 22, 26]; G.targets.strandH = [V.W - 24, ay, 22, 26];
  // skylten: namnet och prickar för var i raden stranden är
  const namn = t(strandNamn()), w = Math.max(56, tw(namn, { bold: true }) + 18), h = 20;
  const x = Math.round((V.W - w) / 2), y = Math.round(Math.min(L.py + PH - h - 2, L.cardY - h - 2));
  const d = hits.isHeld(x, y, w, h) ? 1 : 0;
  plank(ctx, x, y + d, w, h);
  text(ctx, namn, V.W / 2, y + 4 + d, { align: 'center', bold: true, color: K.cream, shadow: K.ink });
  const px0 = Math.round(V.W / 2 - (open.length * 5 - 2) / 2);
  open.forEach((s, k) => { ctx.fillStyle = s === vy() ? K.cream : K.brun; ctx.fillRect(px0 + k * 5, y + 14 + d, 3, 2); });
  hits.add(x, y - 2, w, h + 4, () => G.dlg.show('dammen'));
  G.targets.strandNamn = [x, y, w, h];
}
