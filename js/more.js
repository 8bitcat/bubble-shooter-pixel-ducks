// «Fler spel från 8bitcat»: reservlistan när appar.8bitcat.io inte svarar (flerspel8.js hämtar den riktiga listan).
const L = (id, namn) => ({ id, namn, url: `https://apps.apple.com/app/id${id}?pt=129555837&ct=bubbleducks-flerspel&mt=8` });
export const MORE_RESERV = [
  L('6846871374', 'Stone Block Puzzle: 8x8 Grid'), L('6818844405', 'Pixelcity'), L('6839119728', 'Smartphone Empire'), L('6844266864', 'Add & Conquer'),
  L('6843474604', 'Moon Dust Inc'), L('6845551031', 'Survive the Sea'), L('6843512242', 'Last Fire: Survive the Night'), L('6840295031', 'Imperium: Laws & Nations'),
  L('6845627013', 'Kurvkungen'), L('6841989640', 'Momiji: Learn Japanese'),
];
