// Högst ett erbjudande som visar sig självt per spelpass, räknat över alla sorter: Rädda banan (slut på drag),
// Hjärtverkstaden (förlorad bana, inga hjärtan) och Ankpaketet. Butiken och Ankbanken öppnar spelaren själv och räknas inte.
// Ett pass börjar när appen startas och när spelaren kommer tillbaka efter minst 30 minuter.
const PAUS = 30 * 60000;
let visat = null, borta = 0;
export const nyttPass = () => { visat = null; };
// ruta = det som gör rutan unik (banan, rutans argument …): samma ruta får ritas om hur många gånger som helst
export function erbjud(sort, ruta = sort) {
  if (visat && (visat.sort !== sort || visat.ruta !== ruta)) return false;
  visat = { sort, ruta }; return true;
}
document.addEventListener('visibilitychange', () => { if (document.hidden) borta = Date.now(); else if (borta && Date.now() - borta >= PAUS) nyttPass(); });
