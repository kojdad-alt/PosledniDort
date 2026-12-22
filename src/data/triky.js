// Kuchyňské triky: hráč je použije sám, pak se nabíjejí. dmg platí pro 1. vlnu a roste stejně jako výdrž hmyzu.
// kam: 'cesta' = přichytí se k cestě a jede po ní ke vchodu, 'stul' = kamkoli na stůl
export const TRIKY = {
  valecek: { klavesa: 'Q', nabiti: 55, kam: 'cesta', dmg: 58, sirka: 1.15, delka: 24, rychlost: 11, odhod: 1.4, omraci: 0.6 },
  mleko: { klavesa: 'W', nabiti: 34, kam: 'stul', polomer: 3.2, cas: 7, zpomal: { sila: 0.55, cas: 0.35 } },
  varecka: { klavesa: 'E', nabiti: 15, kam: 'stul', dmg: 40, polomer: 2, omraci: 0.8, prodleva: 0.26 },
};
