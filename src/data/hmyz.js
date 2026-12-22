// Hmyz. Schopnosti navíc (hryze, koule, pavucina, svetlo) obsluhuje jadro/schopnosti.js.
// hp a odměna jsou pro 1. vlnu, dál rostou (viz vlny.js). rychlost v jednotkách za sekundu, bere = kolik drobků unese.
export const HMYZ = {
  mravenec: { hp: 26, rychlost: 3.1, odmena: 4, brneni: 0, bere: 1, vel: 0.8 },
  blecha: { hp: 17, rychlost: 5.6, odmena: 4, brneni: 0, bere: 1, vel: 0.6, skace: true },
  snek: { hp: 105, rychlost: 1.65, odmena: 10, brneni: 5, bere: 1, vel: 1.15 },
  moucha: { hp: 34, rychlost: 3.7, odmena: 6, brneni: 0, bere: 1, vel: 0.85, let: true },
  housenka: { hp: 88, rychlost: 2.3, odmena: 6, brneni: 0, bere: 1, vel: 1.1, rozpad: ['clanek', 3] },
  clanek: { hp: 18, rychlost: 3.7, odmena: 2, brneni: 0, bere: 1, vel: 0.6 },
  beruska: { hp: 58, stit: 46, rychlost: 2.8, odmena: 9, brneni: 1, bere: 1, vel: 0.95 },
  // termit: zastaví se u věže do `dosah`, `priprava` s hlodá a vyřadí ji na `cas` s
  termit: { hp: 62, rychlost: 2.6, odmena: 9, brneni: 2, bere: 1, vel: 1, hryze: { dosah: 3.1, priprava: 1.5, cas: 6, prestavka: 4 } },
  // hovnivál: koule zastaví rovné střely na všechny do `kryje` jednotek za ní; bez ní zrychlí `bez`krát
  hovnival: { hp: 80, rychlost: 1.9, odmena: 14, brneni: 2, bere: 1, vel: 1.15, koule: { hp: 130, kryje: 5, bez: 1.7 } },
  // pavouk: zamotá věž do `dosah`, dokud hráč neklepne (nebo `drzi` s)
  pavouk: { hp: 74, rychlost: 2.5, odmena: 12, brneni: 0, bere: 1, vel: 1.1, pavucina: { dosah: 6.5, prvni: 3, kazdych: 5.5, kolik: 3, drzi: 25 } },
  // můra: odletí k hořáku do `dosah`, `cas` s kolem něj krouží a zhasíná ho
  mura: { hp: 64, rychlost: 3, odmena: 9, brneni: 0, bere: 1, vel: 1.05, let: true, svetlo: { vez: 'horak', dosah: 9, cas: 6, krat: 1 } },
  srsen: { hp: 420, rychlost: 2.7, odmena: 60, brneni: 2, bere: 3, vel: 1.6, let: true, sef: true },
  rohac: { hp: 860, rychlost: 1.45, odmena: 120, brneni: 8, bere: 5, vel: 2.1, sef: true },
};
