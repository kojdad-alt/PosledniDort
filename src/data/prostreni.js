// Prostření: jak která mapa vypadá. Všechno je to jen popis, kreslí ho src/kresleni/stul.js, ubrusy.js a prostredi/.
// ubrus = vzor z ubrusy.js a jeho barvy, stul = [deska, spodní hrana] (null = bez stolu, ubrus leží na zemi), okoli = barva pozadí za vším
export const PROSTRENI = {
  snidane: {
    ubrus: { vzor: 'kostka', a: '#f7f9fc', b: '#8fb7e8', c: '#4c86cf' }, lem: 0x2f6fc0, stul: [0xc58a52, 0x9c6334],
    cesta: { barva: 0xf2cf8d, okraj: 0xd09a4c, drobky: [0xdba85c] }, vchod: 'dira', okoli: 0x7a4e2d, prostredi: 'kuchyn',
    svetlo: { barva: 0xfff1d6, sila: 3, odkud: [-16, 30, 12], nebe: 0xdcecff, zem: 0xb98a5a, rozptyl: 1.25 },
  },
};
export const prostreniMapy = (def) => PROSTRENI[def.prostreno ?? def.id] ?? PROSTRENI.snidane;
