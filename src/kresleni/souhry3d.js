// Jak souhra vypadá na stole. Každá má svou barvu, ať ji hráč pozná i ve shluku.
const VZHLED = {
  rozbiti: (f, u, y) => { f.kusy(u.x, y, u.z, [0xbfeaff, 0xffffff, 0x7fd4ff], 18, 11); f.kruh(u.x, u.z, 2.2, 0x9fe4ff); },
  karamelizace: (f, u, y) => { f.jiskry(u.x, y, u.z, 0xffa51f, 9, 5); f.kusy(u.x, y, u.z, [0xd97e08, 0xffc04a], 5, 4); f.kruh(u.x, u.z, 1.1, 0xff8a1f); },
  praskani: (f, u, y) => { f.kusy(u.x, y, u.z, [0xfffbef, 0xfff0c2, 0xffc53d], 10, 8); f.kruh(u.x, u.z, 1.5, 0xfff0c2); },
  kychnuti: (f, u, y) => { f.dym(u.x, y, u.z, 0xb9c98a, 5, 5); f.kusy(u.x, y, u.z, [0x2b2320, 0x5a4a3a], 5, 6); },
  jiskry: (f, u, y) => f.jiskry(u.x, y + 0.4, u.z, 0x8fe9ff, 16, 9),
  vychlazena: (f, u, y) => f.jiskry(u.x, y, u.z, 0xcdf3ff, 5, 4),
  koktejl: (f, u, y) => { f.kusy(u.x, y, u.z, [0xffb3d1, 0xffffff], 12, 7); f.kruh(u.x, u.z, 1.6, 0xffd6e6); },
};
export const kresliSouhru = (efekty, u, y) => VZHLED[u.id]?.(efekty, u, y);
