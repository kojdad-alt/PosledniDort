// Věže. Každá úroveň je úplný popis (co není uvedené, dědí se z předchozí). Čtvrtá úroveň je volba ze dvou.
// dosah v jednotkách světa (políčko = 2), rychlost = výstřelů za sekundu, na: 'zem' | 'vzduch' | 'vse'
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
