// Prostření: jak která mapa vypadá. Všechno je to jen popis, kreslí ho src/kresleni/stul.js, ubrusy.js a prostredi/.
// ubrus = vzor z ubrusy.js a jeho barvy, stul = [deska, spodní hrana] (null = bez stolu, ubrus leží na zemi), okoli = barva pozadí za vším,
// mrizka = barva volných políček při stavění (jinak zelená)
export const PROSTRENI = {
  snidane: {
    ubrus: { vzor: 'kostka', a: '#f7f9fc', b: '#8fb7e8', c: '#4c86cf' }, lem: 0x2f6fc0, stul: [0xc58a52, 0x9c6334],
    cesta: { barva: 0xf2cf8d, okraj: 0xd09a4c, drobky: [0xdba85c] }, vchod: 'dira', okoli: 0x7a4e2d, prostredi: 'kuchyn',
    svetlo: { barva: 0xfff1d6, sila: 3, odkud: [-16, 30, 12], nebe: 0xdcecff, zem: 0xb98a5a, rozptyl: 1.25 },
  },
  piknik: {
    ubrus: { vzor: 'deka', a: '#cf4b40', b: '#f8ead2', c: '#7d1f28', d: '#f2c14e' }, lem: 0x8e2430, stul: null,
    cesta: { barva: 0xe9c98d, okraj: 0x8a5a2b, drobky: [0xb98544, 0xf7dfae] }, vchod: 'mraveniste', okoli: 0x5d9a3a, mrizka: 0xf4ffd0, prostredi: 'louka',
    svetlo: { barva: 0xfff4d2, sila: 3.2, odkud: [-14, 32, 9], nebe: 0xd6efff, zem: 0x7fa04a, rozptyl: 1.3 },
  },
};
export const prostreniMapy = (def) => PROSTRENI[def.prostreno ?? def.id] ?? PROSTRENI.snidane;
