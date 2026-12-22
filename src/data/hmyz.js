// Hmyz. hp a odměna jsou pro 1. vlnu, dál rostou (viz vlny.js). rychlost v jednotkách za sekundu, bere = kolik drobků unese.
export const HMYZ = {
  mravenec: { hp: 26, rychlost: 3.1, odmena: 4, brneni: 0, bere: 1, vel: 0.8 },
  blecha: { hp: 17, rychlost: 5.6, odmena: 4, brneni: 0, bere: 1, vel: 0.6, skace: true },
  snek: { hp: 105, rychlost: 1.65, odmena: 10, brneni: 5, bere: 1, vel: 1.15 },
  moucha: { hp: 34, rychlost: 3.7, odmena: 6, brneni: 0, bere: 1, vel: 0.85, let: true },
  housenka: { hp: 88, rychlost: 2.3, odmena: 6, brneni: 0, bere: 1, vel: 1.1, rozpad: ['clanek', 3] },
  clanek: { hp: 18, rychlost: 3.7, odmena: 2, brneni: 0, bere: 1, vel: 0.6 },
  beruska: { hp: 58, stit: 46, rychlost: 2.8, odmena: 9, brneni: 1, bere: 1, vel: 0.95 },
  srsen: { hp: 420, rychlost: 2.7, odmena: 60, brneni: 2, bere: 3, vel: 1.6, let: true, sef: true },
  rohac: { hp: 860, rychlost: 1.45, odmena: 120, brneni: 8, bere: 5, vel: 2.1, sef: true },
};
