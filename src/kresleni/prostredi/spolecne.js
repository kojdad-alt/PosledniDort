// Společné díly okolí stolu: podlaha, židle, drobnosti na kraj desky. Podlaha je 14 jednotek pod stolem.
import * as T from '../../../vendor/three.min.js';
import { slij, sit, kv, val, kou, soustruh } from '../tvary.js';

export const PODLAHA = -14;
/** Posune celý seznam dílů naráz, ať jde víc věcí slít do jedné sítě. */
export function presun(dily, x, y, z, ry = 0, m = 1) {
  const o = new T.Object3D(); o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(m); o.updateMatrix();
  return dily.map((d) => { const g = slij([d]); g.applyMatrix4(o.matrix); return [g, d[1]]; });
}
/** Síť, která nevrhá stín: věci na podlaze a na židlích stojí mimo dosah stínové mapy. */
export const dekorace = (dily, o) => { const m = sit(dily, o); m.castShadow = false; return m; };
/** Podlaha s opakovanou malbou. maluj(x, n) kreslí dlaždici n × n pixelů, dil = kolik jednotek zabere. */
export function podlaha(k, maluj, dil = 16, y = PODLAHA) {
  const c = document.createElement('canvas'); c.width = c.height = 256; maluj(c.getContext('2d'), 256);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(240 / dil, 240 / dil);
  const m = new T.Mesh(new T.PlaneGeometry(240, 240).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: t, roughness: 0.9 })); m.position.y = y; m.receiveShadow = true; k.add(m); return m;
}
/** Kuchyňská židle čelem k +z (opěradlo vzadu), počátek na podlaze pod sedákem. */
export function zidle(drevo, tmave, polstar) {
  const d = [[kv(8.2, 0.7, 7.6), drevo, 0, 8.2, 0], [kv(7.2, 0.6, 6.6), polstar, 0, 8.75, 0]];
  for (const s of [-1, 1]) d.push([kv(0.8, 8, 0.8), tmave, s * 3.5, 4, 3.2], [kv(0.9, 17.4, 0.9), tmave, s * 3.6, 8.7, -3.6], [kou(0.62, 1), drevo, s * 3.6, 17.6, -3.6]);
  for (const y of [11.4, 13.8, 16.2]) d.push([kv(6.6, 1.3, 0.5), drevo, 0, y, -3.6]);
  return d;
}
/** Příbor na ubrousku. */
export const pribor = (ubrousek, pruh) => [[kv(3.4, 0.05, 1.9), ubrousek, 0, 0.03, 0], [kv(3.4, 0.052, 0.16), pruh, 0, 0.035, 0.7],
  [kv(1.6, 0.09, 0.14), 0xc9d2dd, 0.6, 0.12, -0.35], [kv(0.7, 0.09, 0.42), 0xc9d2dd, -0.5, 0.12, -0.35], ...[-1, 0, 1].map((i) => [kv(0.55, 0.09, 0.08), 0xc9d2dd, -1.05, 0.12, -0.35 + i * 0.16]),
  [kv(1.3, 0.1, 0.18), 0x8e9aab, 0.75, 0.12, 0.25], [kv(1.4, 0.08, 0.32), 0xdde4ec, -0.55, 0.12, 0.25]];
export const sklenice = (napln, vicko, stitek) => [[soustruh([[0, 0], [0.8, 0], [0.88, 0.15], [0.88, 1.3], [0.7, 1.5], [0, 1.5]], 14), napln], [val(0.76, 0.76, 0.32, 14), vicko, 0, 1.66, 0], [val(0.9, 0.9, 0.6, 14), stitek, 0, 0.72, 0]];
export const varecka = (b) => [[val(0.11, 0.14, 4.2, 6), b, 0, 0.16, 0, 0, 0, Math.PI / 2], [kou(0.55, 1), b, -2.4, 0.16, 0, 0, 0, 0, 1.25, 0.32, 0.8]];
