// Spelversionen (webben och självuppdateringen läser den). Släpp: node tools/slapp.mjs X.Y.Z "…"
export const VERSION = '1.0.1';
export const WEB = 'https://8bitcat.github.io/bubble-shooter-pixel-ducks/';
export const APP_STORE_ID = '6850623860';   // sätts när appen finns i App Store Connect
export const BUNDLE = 'io.eightbitcat.bubbleducks';
export const STATS_APP = 'bubbleducks';
export const NAMN = 'Bubble Shooter Pixel: Ducks';
// Innehållet som kom efter 1.0 (stränderna, Vinterdammen, Virvelviken, nya banmål, Ankboken, kistan, serien, ankjakten,
// dagens bana, rutan före banan och Ankbanken med sitt köp) går via App Review. false = självuppdatering till 1.0-appen
// medan 1.1 inte är godkänd; true = appen 1.1 och allt därefter. ?nytt=1|0 för prov.
const QN = (() => { try { return new URLSearchParams(location.search).get('nytt'); } catch { return null; } })();
export const NYTT = QN === '1' ? true : QN === '0' ? false : false;
