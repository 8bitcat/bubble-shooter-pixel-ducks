// Dagens gåva: växer med dagar i rad (7 steg, sedan börjar veckan om). Förlåtande serie: en missad dag bryter den inte.
import { save, persist, dayNo } from './save.js';
export const GAVOR = [{ coins: 50 }, { coins: 80 }, { bomb: 1 }, { coins: 120 }, { regn: 1 }, { coins: 200, sikte: 1 }, { coins: 300, bomb: 1, regn: 1 }];
export const giftReady = () => save.giftDay !== dayNo();
export function streakNext() { const d = dayNo(); return save.giftDay >= d - 2 && save.giftDay < d ? save.streak + 1 : save.giftDay === d ? save.streak : 1; }
export function claimGift() {
  if (!giftReady()) return null;
  const n = streakNext(), g = GAVOR[(n - 1) % 7];
  save.streak = n; save.giftDay = dayNo();
  if (g.coins) save.coins += g.coins;
  for (const b of ['bomb', 'regn', 'sikte']) if (g[b]) save.boost[b] = (save.boost[b] || 0) + g[b];
  persist();
  return { n, g };
}
