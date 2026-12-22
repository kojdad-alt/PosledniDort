// Prostření: jak která mapa vypadá. Všechno je to jen popis, kreslí ho src/kresleni/stul.js, ubrusy.js a prostredi/.
// ubrus = vzor z ubrusy.js a jeho barvy, stul = [deska, spodní hrana] (null = bez stolu, ubrus leží na zemi), okoli = barva pozadí za vším,
// sero = barva, která ztmaví náhled mapy v menu, mrizka = barva volných políček při stavění (jinak zelená)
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
  narozeniny: {
    ubrus: { vzor: 'puntiky', a: '#a9dfe4', b: '#ffffff', barvy: ['#ff7fae', '#ffd257', '#8f7bea', '#6fce86'] }, lem: 0xf0569a, stul: [0xf0e4d2, 0xcdb594],
    cesta: { barva: 0xfff1cf, okraj: 0xf0569a, drobky: [0xff5f8f, 0xffc53d, 0x6f8dff, 0x4fc46a, 0xb17cff] }, vchod: 'dira', okoli: 0xb98a5c, mrizka: 0x1f9e6a, prostredi: 'oslava',
    svetlo: { barva: 0xffeedd, sila: 2.9, odkud: [14, 31, 12], nebe: 0xffeaf4, zem: 0xc79a78, rozptyl: 1.35 },
  },
  vanoce: {
    ubrus: { vzor: 'vlocky', a: '#1d5f4a', b: '#eaf6f2', c: '#e3b34c', d: '#17493a' }, lem: 0xb3262e, stul: [0x7d4a2b, 0x56301a],
    cesta: { barva: 0xd79a5c, okraj: 0xfff8ec, drobky: [0xffffff, 0xd7263d, 0xffffff, 0x3aa35c] }, vchod: 'dira', okoli: 0x1c1210, mrizka: 0xbff5c8, sero: 'rgba(24,10,44,.22)', prostredi: 'vanoce',
    svetlo: { barva: 0xffcf96, sila: 2, odkud: [-13, 30, 10], nebe: 0xb4c2f0, zem: 0x9a5f3c, rozptyl: 1.25 },
  },
  pulnoc: {
    ubrus: { vzor: 'linka', a: '#8fa3c4', b: '#a9bbd6', c: '#5f7398', hladky: true }, lem: 0x31415f, stul: [0x2f3d5c, 0x1e2942],
    cesta: { barva: 0xf0d9a6, okraj: 0x7b6a70, drobky: [0xd9b070, 0xfff0c8] }, vchod: 'dira', okoli: 0x070b18, mrizka: 0x7dffb0, sero: 'rgba(8,14,52,.3)', prostredi: 'noc',
    svetlo: { barva: 0xd8ecff, sila: 1.7, odkud: [-27, 21, -7], nebe: 0x7f9bea, zem: 0x2c3a66, rozptyl: 1.35 },
  },
};
export const prostreniMapy = (def) => PROSTRENI[def.prostreno ?? def.id] ?? PROSTRENI.snidane;
