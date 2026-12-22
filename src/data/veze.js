// Věže. Každá úroveň je úplný popis (co není uvedené, dědí se z předchozí). Čtvrtá úroveň je volba ze dvou.
// dosah v jednotkách světa (políčko = 2), rychlost = výstřelů za sekundu, na: 'zem' | 'vzduch' | 'vse'
// druh 'past' se staví na cestu (cesta: true), 'podpora' nestřílí a posiluje věže v dosahu (viz jadro/posily.js)
export const VEZE = {
  peprenka: {
    druh: 'kulka', na: 'vse', strela: 36, barva: 0xd9a066,
    urovne: [
      { cena: 60, dosah: 7, dmg: 8, rychlost: 2.1 },
      { cena: 55, dosah: 7.6, dmg: 13, rychlost: 2.4 },
      { cena: 110, dosah: 8.2, dmg: 21, rychlost: 2.8 },
    ],
    volby: [
      { id: 'gatling', cena: 260, dmg: 19, rychlost: 7 },
      { id: 'chilli', cena: 240, dmg: 62, rychlost: 1.6, dosah: 11.5, prubojnost: 1, horeni: { dps: 14, cas: 3 } },
    ],
  },
  zmrzlina: {
    druh: 'kulka', na: 'vse', strela: 22, barva: 0xffb3d1,
    urovne: [
      { cena: 80, dosah: 5.8, dmg: 5, rychlost: 1.2, plocha: 1.5, zpomal: { sila: 0.4, cas: 1.6 } },
      { cena: 70, dosah: 6.4, dmg: 9, rychlost: 1.35, plocha: 1.8, zpomal: { sila: 0.5, cas: 1.9 } },
      { cena: 120, dosah: 7, dmg: 15, rychlost: 1.5, plocha: 2.1, zpomal: { sila: 0.58, cas: 2.3 } },
    ],
    volby: [
      { id: 'mrazak', cena: 280, dmg: 24, plocha: 2.6, zmraz: { sance: 0.22, cas: 1.3 }, zpomal: { sila: 0.68, cas: 2.6 } },
      { id: 'poleva', cena: 230, zpomal: { sila: 0.55, cas: 3 }, zranitelnost: { nasobek: 1.35, cas: 3 } },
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
      { cena: 130, dosah: 3.3, dmg: 9, rychlost: 3.2 },
      { cena: 120, dosah: 3.5, dmg: 15, rychlost: 3.6 },
      { cena: 200, dosah: 3.8, dmg: 25, rychlost: 4 },
    ],
    volby: [
      { id: 'tornado', cena: 390, dosah: 4.8, dmg: 32, odhod: 1.1 },
      { id: 'cepele', cena: 370, dmg: 48, rychlost: 5, prubojnost: 1 },
    ],
  },
  horak: {
    druh: 'plamen', na: 'zem', sirka: 0.62, barva: 0xff8a3d,
    urovne: [
      { cena: 150, dosah: 5, dmg: 4.2, rychlost: 6, horeni: { dps: 6, cas: 2 } },
      { cena: 140, dosah: 5.5, dmg: 7, rychlost: 6, horeni: { dps: 11, cas: 2.4 } },
      { cena: 230, dosah: 6, dmg: 11.5, rychlost: 6, horeni: { dps: 18, cas: 3 } },
    ],
    volby: [
      { id: 'modry', cena: 420, dmg: 24, prubojnost: 1, dosah: 6.6 },
      { id: 'karamel', cena: 360, dmg: 13, sirka: 0.95, zpomal: { sila: 0.35, cas: 1.2 }, horeni: { dps: 30, cas: 4 } },
    ],
  },
  placacka: {
    druh: 'kulka', na: 'vzduch', strela: 48, barva: 0xe5484d,
    urovne: [
      { cena: 90, dosah: 9.5, dmg: 22, rychlost: 1.6, plocha: 1.4 },
      { cena: 80, dosah: 10.5, dmg: 38, rychlost: 1.8, plocha: 1.6 },
      { cena: 140, dosah: 11.5, dmg: 62, rychlost: 2.1, plocha: 1.9 },
    ],
    volby: [
      { id: 'elektro', cena: 300, dmg: 70, retez: 4 },
      { id: 'obri', cena: 320, dmg: 170, rychlost: 1.4, plocha: 3.2 },
    ],
  },
  // salva se rozdělí mezi hmyz v dosahu, na jednoho letí nejvýš naJednoho kousků: na hejna výborné, na šéfa slabé
  popkorn: {
    druh: 'kulka', na: 'vse', strela: 15, hop: 1.7, naJednoho: 3, barva: 0xfff3c4,
    urovne: [
      { cena: 140, dosah: 7.4, dmg: 7, rychlost: 0.9, salva: 5 },
      { cena: 130, dosah: 7.9, dmg: 11, rychlost: 0.95, salva: 6 },
      { cena: 210, dosah: 8.4, dmg: 17, rychlost: 1, salva: 8 },
    ],
    volby: [
      { id: 'kino', cena: 400, dmg: 19, rychlost: 1.15, salva: 15, naJednoho: 4 },
      { id: 'slany', cena: 380, dmg: 36, prubojnost: 1, naJednoho: 4 },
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
      { id: 'vcely', cena: 340, vcely: { dosah: 6.5, dmg: 26, rychlost: 3, strela: 9 } },
      { id: 'vosk', cena: 300, dmg: 18, lep: 1.8, zasoba: 20, dopln: 2.2, mekky: 4 },
    ],
  },
  // posila = o kolik víc; dvě ledničky se nesčítají, platí ta lepší
  lednice: {
    druh: 'podpora', na: 'vse', barva: 0x9fd8e8,
    urovne: [
      { cena: 150, dosah: 3.4, posila: { rychlost: 0.16 } },
      { cena: 130, dosah: 3.4, posila: { rychlost: 0.2, dmg: 0.08 } },
      { cena: 210, dosah: 3.6, posila: { rychlost: 0.25, dmg: 0.15 } },
    ],
    volby: [
      { id: 'vetrak', cena: 340, dosah: 5.4, posila: { rychlost: 0.32, dmg: 0.15, dosah: 0.15 } },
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
