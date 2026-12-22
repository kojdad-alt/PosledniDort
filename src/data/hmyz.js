// Hmyz. Schopnosti navíc (hryze, koule, pavucina, svetlo) obsluhuje jadro/schopnosti.js,
// šéfy (schopnost s nápřahem, faze od podílu zdraví `pod`, druhyZivot) jadro/sefove.js.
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
  srsen: { hp: 420, rychlost: 2.2, odmena: 90, brneni: 2, bere: 3, vel: 1.6, let: true, sef: true, schopnost: { typ: 'nalet', prvni: 3, kazdych: 5, priprava: 1.1, prerus: 0.07, cas: 1.5, nasobek: 3 }, faze: [{ pod: 0.5, tempo: 1.15, druh: 'moucha', kolik: 2 }] },
  rohac: { hp: 860, rychlost: 1.45, odmena: 120, brneni: 8, bere: 5, vel: 2.1, sef: true, schopnost: { typ: 'dupnuti', prvni: 4, kazdych: 7, priprava: 1.6, prerus: 0.06, dosah: 5.5, cas: 3 }, faze: [{ pod: 0.5, tempo: 1.3, kazdych: 5.5, cas: 3.5 }] },
  kralovna: { hp: 620, rychlost: 1.2, odmena: 170, brneni: 4, bere: 4, vel: 2, sef: true, schopnost: { typ: 'snuska', prvni: 2.5, kazdych: 6.5, priprava: 1.4, prerus: 0.06, druh: 'mravenec', kolik: 4 }, faze: [{ pod: 0.66, kolik: 6 }, { pod: 0.33, tempo: 1.25, druh: 'blecha', kolik: 7 }] },
  general: { hp: 900, rychlost: 1.4, odmena: 300, brneni: 10, bere: 6, vel: 2.25, sef: true, schopnost: { typ: 'rozkaz', prvni: 3, kazdych: 6, priprava: 1.3, prerus: 0.05, dosah: 9, cas: 3, nasobek: 1.7 }, faze: [{ pod: 0.5, kazdych: 4.5 }], druhyZivot: { hp: 0.4, lezi: 2.6, tempo: 1.8, brneni: 0, vzhled: 'general2' } },
};
