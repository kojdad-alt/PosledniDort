// Souhry: dvojice, které spolu dělají víc, než by dělaly zvlášť. Hráč je objevuje sám, v panelu věže vidí jen siluetu parťáka.
// kdo = věže nebo triky, po kterých se souhra ukáže v panelu; pravidla jsou v jadro/souhry.js
export const SOUHRY = {
  rozbiti: { kdo: ['zmrzlina', 'toustovac'], krat: 2.2, strepy: 0.5, polomer: 2.2 },
  karamelizace: { kdo: ['med', 'horak'], dps: 1.4, cas: 2 },
  praskani: { kdo: ['popkorn', 'horak'], podil: 0.7, polomer: 1.5 },
  kychnuti: { kdo: ['peprenka', 'mixer'], stoji: 0.55, znovu: 3 },
  jiskry: { kdo: ['placacka', 'zmrzlina'], navic: 3, slabne: 0.95 },
  vychlazena: { kdo: ['zmrzlina', 'lednice'], cas: 1.5, plocha: 1.2 },
  koktejl: { kdo: ['zmrzlina', 'mleko'], stoji: 1, znovu: 2.5 },
};
export const souhryVeze = (typ) => Object.keys(SOUHRY).filter((k) => SOUHRY[k].kdo.includes(typ));
export const partak = (id, typ) => SOUHRY[id].kdo.find((k) => k !== typ);
