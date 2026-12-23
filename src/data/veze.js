// Věže. Každá úroveň je úplný popis (co není uvedené, dědí se z předchozí). Čtvrtá úroveň je volba ze dvou.
// dosah v jednotkách světa (políčko = 2), rychlost = výstřelů za sekundu, na: 'zem' | 'vzduch' | 'vse'
// druh 'past' se staví na cestu (cesta: true), 'podpora' nestřílí a posiluje věže v dosahu (viz jadro/posily.js)
export const VEZE = {
  peprenka: {
    druh: 'kulka', na: 'vse', strela: 36, barva: 0xd9a066,
    urovne: [
      { cena: 60, dosah: 7, dmg: 10, rychlost: 2.1 },
      { cena: 55, dosah: 7.6, dmg: 16, rychlost: 2.4 },
      { cena: 110, dosah: 8.2, dmg: 25, rychlost: 2.8 },
    ],
    volby: [
      { id: 'gatling', cena: 260, dmg: 23, rychlost: 7 },
      { id: 'chilli', cena: 240, dmg: 62, rychlost: 1.6, dosah: 11.5, prubojnost: 1, horeni: { dps: 14, cas: 3 } },
    ],
  },
  zmrzlina: {
    druh: 'kulka', na: 'vse', strela: 22, barva: 0xffb3d1,
    urovne: [
      { cena: 100, dosah: 5.4, dmg: 5, rychlost: 1, plocha: 1.3, zpomal: { sila: 0.2, cas: 1.1 } },
      { cena: 80, dosah: 6.2, dmg: 9, rychlost: 1.25, plocha: 1.7, zpomal: { sila: 0.34, cas: 1.5 } },
      { cena: 130, dosah: 6.8, dmg: 15, rychlost: 1.4, plocha: 2, zpomal: { sila: 0.5, cas: 2 } },
    ],
    volby: [
      { id: 'mrazak', cena: 280, dmg: 24, plocha: 2.5, zmraz: { sance: 0.22, cas: 1.3 }, zpomal: { sila: 0.6, cas: 2.4 } },
      { id: 'poleva', cena: 230, zpomal: { sila: 0.5, cas: 2.8 }, zranitelnost: { nasobek: 1.35, cas: 3 } },
    ],
  },
  toustovac: {
    druh: 'oblouk', na: 'zem', let: 0.85, barva: 0xc0c8d4,
    urovne: [
      { cena: 120, dosah: 9, min: 2.2, dmg: 26, rychlost: 0.62, plocha: 2.3 },
      { cena: 110, dosah: 9.8, dmg: 44, rychlost: 0.68, plocha: 2.5 },
      { cena: 190, dosah: 10.6, dmg: 74, rychlost: 0.76, plocha: 2.8 },
    ],
    volby: [
      { id: 'dvojity', cena: 380, dmg: 82, rychlost: 0.8, salva: 2 },
      { id: 'spaleny', cena: 340, dmg: 105, horeni: { dps: 26, cas: 4 } },
    ],
  },
  mixer: {
    druh: 'kolem', na: 'zem', barva: 0x7bd88f,
    urovne: [
      { cena: 130, dosah: 3.3, dmg: 8, rychlost: 3.2 },
      { cena: 120, dosah: 3.5, dmg: 13.5, rychlost: 3.6 },
      { cena: 200, dosah: 3.8, dmg: 23, rychlost: 4 },
    ],
    volby: [
      { id: 'tornado', cena: 390, dosah: 4.8, dmg: 30, odhod: 0.8 },
      { id: 'cepele', cena: 370, dmg: 48, rychlost: 5, prubojnost: 1 },
    ],
  },
  horak: {
    druh: 'plamen', na: 'zem', sirka: 0.62, barva: 0xff8a3d,
    urovne: [
      { cena: 150, dosah: 5, dmg: 6, rychlost: 6, horeni: { dps: 8, cas: 2 } },
      { cena: 140, dosah: 5.5, dmg: 10, rychlost: 6, horeni: { dps: 14, cas: 2.4 } },
      { cena: 230, dosah: 6, dmg: 16.5, rychlost: 6, horeni: { dps: 23, cas: 3 } },
    ],
    volby: [
      { id: 'modry', cena: 420, dmg: 35, prubojnost: 1, dosah: 6.6 },
      { id: 'karamel', cena: 360, dmg: 18, sirka: 0.95, zpomal: { sila: 0.35, cas: 1.2 }, horeni: { dps: 36, cas: 4 } },
    ],
  },
  placacka: {
    druh: 'kulka', na: 'vzduch', strela: 48, barva: 0xe5484d,
    urovne: [
      { cena: 90, dosah: 9.5, dmg: 28, rychlost: 1.6, plocha: 1.4 },
      { cena: 80, dosah: 10.5, dmg: 48, rychlost: 1.8, plocha: 1.6 },
      { cena: 140, dosah: 11.5, dmg: 79, rychlost: 2.1, plocha: 1.9 },
    ],
    volby: [
      { id: 'elektro', cena: 300, dmg: 90, retez: 4 },
      { id: 'obri', cena: 320, dmg: 216, rychlost: 1.4, plocha: 3.2 },
    ],
  },
  // salva se rozdělí mezi hmyz v dosahu, na jednoho letí nejvýš naJednoho kousků: na hejna výborné, na šéfa slabé
  popkorn: {
    druh: 'kulka', na: 'vse', strela: 15, hop: 1.7, naJednoho: 3, barva: 0xfff3c4,
    urovne: [
      { cena: 140, dosah: 7.4, dmg: 9.5, rychlost: 0.9, salva: 5 },
      { cena: 130, dosah: 7.9, dmg: 15, rychlost: 0.95, salva: 6 },
      { cena: 210, dosah: 8.4, dmg: 23, rychlost: 1, salva: 8 },
    ],
    volby: [
      { id: 'kino', cena: 400, dmg: 26, rychlost: 1.15, salva: 15, naJednoho: 4 },
      { id: 'slany', cena: 380, dmg: 46, prubojnost: 1, naJednoho: 4 },
    ],
  },
  // kdo do medu šlápne, na chvíli se přilepí a ubere porci; porce se samy doplňují
  med: {
    druh: 'past', na: 'zem', cesta: true, barva: 0xffb627,
    urovne: [
      { cena: 100, dosah: 1.5, dmg: 4, rychlost: 2, zpomal: { sila: 0.45, cas: 0.9 }, lep: 0.9, zasoba: 6, dopln: 0.7 },
      { cena: 90, dosah: 1.7, dmg: 8, rychlost: 2, zpomal: { sila: 0.52, cas: 1.1 }, lep: 1.1, zasoba: 9, dopln: 1 },
      { cena: 150, dosah: 1.9, dmg: 14, rychlost: 2, zpomal: { sila: 0.58, cas: 1.3 }, lep: 1.3, zasoba: 13, dopln: 1.4 },
    ],
    volby: [
      { id: 'vcely', cena: 340, vcely: { dosah: 6.5, dmg: 38, rychlost: 3, strela: 9 } },
      { id: 'vosk', cena: 300, dmg: 18, lep: 1.8, zasoba: 20, dopln: 2.2, mekky: 4 },
    ],
  },
  // posila = o kolik víc; dvě ledničky se nesčítají, platí ta lepší
  lednice: {
    druh: 'podpora', na: 'vse', barva: 0x9fd8e8,
    urovne: [
      { cena: 140, dosah: 3.4, posila: { rychlost: 0.2 } },
      { cena: 130, dosah: 3.4, posila: { rychlost: 0.24, dmg: 0.1 } },
      { cena: 210, dosah: 3.6, posila: { rychlost: 0.28, dmg: 0.18 } },
    ],
    volby: [
      { id: 'vetrak', cena: 320, dosah: 5.5, posila: { rychlost: 0.38, dmg: 0.2, dosah: 0.15 } },
      { id: 'bufet', cena: 360, posila: { rychlost: 0.3, dmg: 0.45 } },
    ],
  },
};

/** Úplné vlastnosti věže na dané úrovni (0–2) nebo s volbou (úroveň 3). */
export function vlastnosti(typ, uroven, volba = null) {
  const V = VEZE[typ], { urovne, volby, ...zaklad } = V;
  const o = { ...zaklad };
  for (let i = 0; i <= Math.min(uroven, 2); i++) Object.assign(o, urovne[i]);
  if (uroven >= 3 && volba) Object.assign(o, volby.find((v) => v.id === volba));
  return o;
}
export const cenaVylepseni = (typ, uroven, volba) => (uroven < 2 ? VEZE[typ].urovne[uroven + 1].cena : uroven === 2 ? VEZE[typ].volby.find((v) => v.id === volba)?.cena ?? Infinity : Infinity);
