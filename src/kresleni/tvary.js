// Pomůcky na skládání modelů: díl = geometrie + barva, díly se slijí do jedné geometrie s barvou na vrcholech.
import * as T from '../../vendor/three.min.js';

export const lakBarvy = (o = {}) => new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.6, metalness: 0.02, ...o });
const c = new T.Color();
/** díly: [geometrie, barva, x, y, z, rx, ry, rz, sx, sy, sz] */
export function slij(dily) {
  const p = [], n = [], b = [], o = new T.Object3D();
  for (const [g0, barva, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx] of dily) {
    const g = (g0.index ? g0.toNonIndexed() : g0.clone()); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz); o.updateMatrix(); g.applyMatrix4(o.matrix);
    p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); c.set(barva); for (let i = 0; i < g.attributes.position.count; i++) b.push(c.r, c.g, c.b);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(b, 3)); g.computeVertexNormals();
  return g;
}
export const kv = (x, y, z) => new T.BoxGeometry(x, y, z);
export const val = (r1, r2, h, n = 14) => new T.CylinderGeometry(r1, r2, h, n);
export const kou = (r, d = 1) => new T.IcosahedronGeometry(r, d);
export const kuz = (r, h, n = 10) => new T.ConeGeometry(r, h, n);
export const soustruh = (body, n = 14) => new T.LatheGeometry(body.map(([x, y]) => new T.Vector2(x, y)), n);
export const sit = (dily, o) => { const m = new T.Mesh(slij(dily), lakBarvy(o)); m.castShadow = m.receiveShadow = true; return m; };
