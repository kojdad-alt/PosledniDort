// Částice v pevných zásobnících: jiskry, drobky, kouř, kruhy dopadů. Za hry se nic nealokuje.
import * as T from '../../vendor/three.min.js';

export class Castice {
  constructor(scena, n, geo, mat) {
    this.n = n; this.i = 0; this.o = new T.Object3D(); this.c = new T.Color();
    this.p = Array.from({ length: n }, () => ({ zije: 0, plno: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, v0: 1, v1: 0, g: 0, r: 0, ploche: false }));
    this.m = new T.InstancedMesh(geo, mat, n); this.m.frustumCulled = false; this.o.scale.setScalar(0); this.o.updateMatrix();
    for (let i = 0; i < n; i++) { this.m.setMatrixAt(i, this.o.matrix); this.m.setColorAt(i, this.c.set(0xffffff)); }
    scena.add(this.m);
  }
  pust(o) { const p = this.p[this.i]; Object.assign(p, { vx: 0, vy: 0, vz: 0, v0: 1, v1: 0, g: 0, ploche: false, r: Math.random() * 6 }, o); p.plno = p.zije; this.m.setColorAt(this.i, this.c.set(o.barva ?? 0xffffff)); this.m.instanceColor.needsUpdate = true; this.i = (this.i + 1) % this.n; }
  smaz() { for (const p of this.p) p.zije = Math.min(p.zije, 0.001); }
  krok(dt) {
    for (let i = 0; i < this.n; i++) {
      const p = this.p[i]; if (p.zije <= 0) continue;
      p.zije -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.g && p.y < 0.06) { p.y = 0.06; p.vy *= -0.3; p.vx *= 0.5; p.vz *= 0.5; }
      const t = Math.max(0, p.zije / p.plno), v = p.zije <= 0 ? 0 : p.v1 + (p.v0 - p.v1) * t;
      this.o.position.set(p.x, p.y, p.z); if (p.ploche) this.o.rotation.set(-Math.PI / 2, 0, 0); else this.o.rotation.set(p.r + p.zije * 5, p.r, p.zije * 3); this.o.scale.setScalar(v); this.o.updateMatrix(); this.m.setMatrixAt(i, this.o.matrix);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}
const R = () => Math.random() - 0.5;
export function vytvorEfekty(scena) {
  const kus = new Castice(scena, 340, new T.BoxGeometry(0.2, 0.2, 0.2), new T.MeshStandardMaterial({ flatShading: true, roughness: 0.8 }));
  const svit = new Castice(scena, 260, new T.IcosahedronGeometry(0.16, 1), new T.MeshBasicMaterial({ transparent: true, opacity: 0.86, depthWrite: false, toneMapped: false }));
  const dym = new Castice(scena, 120, new T.IcosahedronGeometry(0.5, 1), new T.MeshBasicMaterial({ transparent: true, opacity: 0.32, depthWrite: false }));
  const kruh = new Castice(scena, 40, new T.RingGeometry(0.82, 1, 40), new T.MeshBasicMaterial({ transparent: true, opacity: 0.75, depthWrite: false, side: T.DoubleSide }));
  return {
    kusy(x, y, z, barvy, n = 8, s = 5) { for (let i = 0; i < n; i++) kus.pust({ x, y, z, vx: R() * s, vy: 2 + Math.random() * s * 0.8, vz: R() * s, zije: 0.45 + Math.random() * 0.35, v0: 0.6 + Math.random() * 0.9, g: 16, barva: barvy[(Math.random() * barvy.length) | 0] }); },
    jiskry(x, y, z, barva, n = 6, s = 5) { for (let i = 0; i < n; i++) svit.pust({ x, y, z, vx: R() * s, vy: Math.random() * s * 0.7, vz: R() * s, zije: 0.2 + Math.random() * 0.22, v0: 1.1, barva }); },
    plamen(x, y, z, smer, dosah, sirka, modry) { for (let i = 0; i < 3; i++) { const u = smer + R() * sirka, v = dosah * (2.6 + Math.random() * 0.8); svit.pust({ x: x + Math.sin(smer) * 0.8, y, z: z + Math.cos(smer) * 0.8, vx: Math.sin(u) * v, vy: 0.4 + R(), vz: Math.cos(u) * v, zije: 0.27, v0: 0.9, v1: 3.1, barva: modry ? [0x1f5cff, 0x4aa8ff, 0xc8f0ff][i] : [0xff4a12, 0xff8a1f, 0xffd84a][i] }); } },
    dym(x, y, z, barva, n = 5, s = 2) { for (let i = 0; i < n; i++) dym.pust({ x: x + R() * 0.5, y, z: z + R() * 0.5, vx: R() * s, vy: 0.8 + Math.random(), vz: R() * s, zije: 0.5 + Math.random() * 0.3, v0: 0.5, v1: 1.9, barva }); },
    kruh(x, z, r, barva) { kruh.pust({ x, y: 0.12, z, zije: 0.32, v0: r * 0.25, v1: r, ploche: true, barva }); },
    ohnostroj(x, y, z, barva, n = 34, v = 8) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, c = Math.random() * 2 - 1, s = Math.sqrt(1 - c * c), k = v * (0.75 + Math.random() * 0.35); svit.pust({ x, y, z, vx: Math.cos(a) * s * k, vy: c * k + 1.5, vz: Math.sin(a) * s * k, zije: 0.65 + Math.random() * 0.4, v0: 1.9, g: 5, barva: i % 5 ? barva : 0xffffff }); } },
    /** Obláčky rozběhlé do kruhu, jako když něco dosedne na ubrus. */
    prstenec(x, z, barva, n = 10, s = 4) { for (let i = 0; i < n; i++) { const u = (i / n) * 6.283 + Math.random() * 0.4; dym.pust({ x: x + Math.sin(u) * 0.7, y: 0.18, z: z + Math.cos(u) * 0.7, vx: Math.sin(u) * s, vy: 0.5, vz: Math.cos(u) * s, zije: 0.38 + Math.random() * 0.16, v0: 0.45, v1: 1.15, barva }); } },
    krok(dt) { for (const c of [kus, svit, dym, kruh]) c.krok(dt); },
  };
}
