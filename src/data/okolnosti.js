// Zvláštní okolnosti denní výzvy: dvě za den. `upravy` viz src/jadro/upravy.js, `ne` = s čím se nesnese. Texty: o_<id>, op_<id>.
export const OKOLNOSTI = [
  { id: 'rojeni', ikona: 'srsen', ne: ['prerostli'], upravy: { pocet: 1.5, hp: 0.68, odmena: 0.7 } },
  { id: 'prerostli', ikona: 'lupa', ne: ['rojeni'], upravy: { pocet: 0.6, hp: 1.6, odmena: 1.6 } },
  { id: 'kava', ikona: 'hrnek', ne: ['medove', 'pulka'], upravy: { rychlost: 1.2, hp: 0.92 } },
  { id: 'pulka', ikona: 'kousek', ne: ['kava', 'drahota'], upravy: { drobku: -10 } },
  { id: 'drahota', ikona: 'letak', ne: ['bazar', 'vyplata', 'pulka'], upravy: { cena: 1.25, odmena: 1.12 } },
  { id: 'vyplata', ikona: 'cukrenka', ne: ['drahota'], upravy: { zacatek: 3, odmena: 0.65 } },
  { id: 'kratke', ikona: 'stolicka', ne: [], upravy: { dosah: 0.82, dmg: 1.25 } },
  { id: 'medove', ikona: 'med', ne: ['kava'], upravy: { zlodej: 0.55, hp: 1.12 } },
  { id: 'bazar', ikona: 'kybl', ne: ['drahota'], upravy: { cena: 0.7, vylepseni: 1.75 } },
];
