// Oslava: parkety, praporky, balónky, hromada dárků, padající konfety a plyšák, který přišel na dort první.
import * as T from '../../../vendor/three.min.js';
import { sit, kv, val, kou, kuz, slij } from '../tvary.js';
import { nahoda } from '../../jadro/matika.js';
import { PODLAHA, presun, dekorace, podlaha, zidle } from './spolecne.js';

const BARVY = [0xff5f8f, 0xffc53d, 0x6f8dff, 0x4fc46a, 0xb17cff, 0xff8f4a];
function parkety(x, n) {
  const r = nahoda(9), s = n / 4; for (let i = 0; i < 4; i++) for (let j = -1; j < 2; j++) { x.fillStyle = ['#c99b69', '#d4a876', '#c29160', '#cfa170'][(i * 3 + j + 4 + ((r() * 2) | 0)) % 4]; x.fillRect(i * s, j * n / 1 + (i % 2) * n / 2, s, n); x.fillStyle = 'rgba(90,50,20,.4)'; x.fillRect(i * s, j * n + (i % 2) * n / 2, s, 3); }
  x.fillStyle = 'rgba(90,50,20,.32)'; for (let i = 0; i < 4; i++) x.fillRect(i * s, 0, 2.5, n);
}
const darek = (a, b, s, v, h) => [[kv(s, v, h), a, 0, v / 2, 0], [kv(s + 0.3, v * 0.2, h + 0.3), a, 0, v, 0], [kv(s * 0.16, v * 1.13, h + 0.34), b, 0, v * 0.555, 0], [kv(s + 0.34, v * 1.13, h * 0.16), b, 0, v * 0.555, 0], ...[-1, 1].map((q) => [new T.TorusGeometry(s * 0.17, s * 0.05, 6, 12), b, q * s * 0.17, v * 1.1 + s * 0.17, 0, 0.4, 0, q * 0.5])];

/** Plyšový medvěd s čepičkou, sedí u stolu jako první host. */
function medved() {
  const g = new T.Group(), hl = new T.Group(), B = 0xb98352, S = 0xf0d2a4;
  g.add(dekorace([[kou(2.1, 1), B, 0, -1.9, -1.4, 0, 0, 0, 1, 1.15, 0.9], [kou(1.4, 1), S, 0, -1.5, -0.4], ...[-1, 1].flatMap((s) => [[kou(0.72, 1), B, s * 1.75, 0.15, -0.1, 0, 0, 0, 0.9, 0.85, 1.5], [kou(0.45, 1), S, s * 1.75, 0.3, 0.75, 0, 0, 0, 1, 1, 0.5]])]));
  hl.add(dekorace([[kou(1.55, 1), B, 0, 0, 0, 0, 0, 0, 1.08, 0.95, 0.95], [kou(0.78, 1), S, 0, -0.35, 1.12, 0, 0, 0, 1.1, 0.85, 0.8], [kou(0.24, 1), 0x3a2417, 0, -0.08, 1.72, 0, 0, 0, 1.2, 0.8, 0.8], ...[-1, 1].flatMap((s) => [[kou(0.58, 1), B, s * 1.22, 1.02, -0.1, 0, 0, 0, 1, 1, 0.6], [kou(0.36, 1), S, s * 1.22, 1.02, 0.14, 0, 0, 0, 1, 1, 0.6], [kou(0.19, 1), 0x1a1310, s * 0.55, 0.26, 1.28], [kou(0.07, 0), 0xffffff, s * 0.5, 0.36, 1.44]]),
    ...presun([[kuz(0.62, 1.5, 14), 0xf0569a, 0, 0.75, 0], [val(0.4, 0.5, 0.18, 14), 0xffd23d, 0, 0.42, 0], [val(0.2, 0.29, 0.16, 14), 0xffd23d, 0, 0.9, 0], [kou(0.2, 1), 0xffffff, 0, 1.55, 0]], 0.1, 1.15, 0.1)]));
  hl.position.set(0, 1.25, -0.3); g.add(hl); return { koren: g, krok(cas) { hl.rotation.z = Math.sin(cas * 1.6) * 0.09; hl.rotation.y = Math.sin(cas * 0.45) * 0.4; hl.rotation.x = -0.32; } };
}

export function oslava(k, { sir, hl }) {
  podlaha(k, parkety, 20); const X = sir / 2 + 2.5, Z = hl / 2 + 2.5, Zi = (p) => zidle(0xf3ebdf, 0xd8c8b2, p);
  k.add(dekorace([
    [val(X + 9, X + 9, 0.3, 40), 0xf6a5c4, 0, PODLAHA + 0.15, 0, 0, 0, 0, 1, 1, 0.74], [val(X + 7.4, X + 7.4, 0.34, 40), 0xfff3e2, 0, PODLAHA + 0.17, 0, 0, 0, 0, 1, 1, 0.72],
    ...presun(Zi(BARVY[2]), -X - 0.8, PODLAHA, 4.5, Math.PI / 2), ...presun(Zi(BARVY[1]), X + 0.8, PODLAHA, 3, -Math.PI / 2), ...presun(Zi(BARVY[3]), -14, PODLAHA, -Z + 0.9), ...presun(Zi(BARVY[0]), 13.5, PODLAHA, -Z + 0.9),
    // dárky na podlaze
    ...presun(darek(BARVY[2], 0xffffff, 6, 4.6, 5), X + 9, PODLAHA, -7, 0.4), ...presun(darek(BARVY[1], BARVY[0], 4.4, 3.4, 4), X + 9.4, PODLAHA + 5.2, -7, 0.9), ...presun(darek(BARVY[3], BARVY[1], 4.6, 3.8, 4.6), X + 13.5, PODLAHA, -1.5, -0.2), ...presun(darek(BARVY[4], 0xffffff, 5, 3.6, 4.4), -X - 10, PODLAHA, -4, 0.3),
  ]));
  // na desce: čepičky, frkačky a stočené serpentýny
  const serp = (b, n = 26) => Array.from({ length: n }, (_, i) => [kv(0.3, 0.045, 0.36), b, i * 0.2, 0.16 + Math.sin(i * 0.95) * 0.13, Math.cos(i * 0.95) * 0.2, 0, 0, Math.cos(i * 0.95) * 0.6]);
  const frkacka = (a, b) => [[kuz(0.42, 1.7, 12), a, 0, 0.42, 0, 0, 0, Math.PI / 2], [val(0.44, 0.44, 0.1, 12), b, 0.85, 0.42, 0, 0, 0, Math.PI / 2], [val(0.1, 0.1, 0.5, 8), 0xffffff, -1, 0.42, 0, 0, 0, Math.PI / 2]], cep = (a, b) => [[kuz(0.8, 1.9, 14), a, 0, 0.95, 0], [val(0.5, 0.62, 0.22, 14), b, 0, 0.55, 0], [kou(0.24, 1), 0xffffff, 0, 1.95, 0]];
  k.add(sit([...presun(serp(BARVY[0]), -18, 0, Z - 1.3, 0.1), ...presun(serp(BARVY[2], 20), 12, 0, Z - 1.1, -0.08), ...presun(serp(BARVY[3], 20), 5.5, 0, -Z + 1.2, 0.06), ...presun(frkacka(BARVY[4], BARVY[1]), X - 1.2, 0, 8, 1.2), ...presun(frkacka(BARVY[5], BARVY[2]), -X + 1.3, 0, -1, -0.9), ...presun(cep(BARVY[2], BARVY[1]), X - 1.25, 0, -8.5), ...presun(cep(BARVY[0], 0xffffff), -X + 1.3, 0, 10.4)]));
  // praporky podél zadní hrany
  const pr = []; for (let i = 0; i < 25; i++) { const x = (i - 12) * 1.95, y = 2.1 - Math.cos((((i - 12) / 6) % 1) * 6.28) * 0.35; pr.push([new T.CylinderGeometry(0.85, 0.85, 0.05, 3), BARVY[i % 6], x, y - 0.3, -Z - 0.7, Math.PI / 2, 0, 0, 0.9, 1, 1.15], [kv(2, 0.07, 0.07), 0xffffff, x + 0.9, y + 0.35, -Z - 0.75]); }
  k.add(dekorace(pr));
  const m = medved(); m.koren.position.set(-2, -0.05, -Z + 0.45); k.add(m.koren);
  // balónky: jedna geometrie, dvě hromadné sítě
  const kde = [[-X - 2.6, 3.6, -10.5], [-X - 4.8, 1.8, -8.6], [-X - 1.9, 1.2, -13.6], [X + 2.8, 3.4, -11.5], [X + 4.9, 1.6, -9.4], [X + 2.2, 0.9, -14.3], [-X - 4.4, 1.4, 9.5], [-X - 6.6, 3, 7.2], [X + 4.4, 2.2, 8.6], [X + 6.8, 0.6, 10.4]], lak = new T.MeshStandardMaterial({ roughness: 0.22 }), bal = new T.InstancedMesh(new T.SphereGeometry(1.75, 18, 12).scale(1, 1.18, 1), lak, kde.length), nit = new T.InstancedMesh(slij([[val(0.035, 0.035, 9, 4), 0xffffff, 0, -6.6, 0], [kuz(0.26, 0.36, 7), 0xffffff, 0, -2.15, 0]]), new T.MeshBasicMaterial({ color: 0xffffff }), kde.length), o = new T.Object3D(), c = new T.Color();
  kde.forEach((_, i) => bal.setColorAt(i, c.set(BARVY[i % 6]))); bal.frustumCulled = nit.frustumCulled = false; k.add(bal, nit);
  // konfety padají jen kolem stolu, na ubruse by pletly oči
  const N = 90, r = nahoda(17), kf = new T.InstancedMesh(new T.PlaneGeometry(0.34, 0.22), new T.MeshBasicMaterial({ side: T.DoubleSide }), N), P = Array.from({ length: N }, () => { const bok = r() < 0.62; return { x: bok ? (r() < 0.5 ? -1 : 1) * (X - 1.5 + r() * 9) : (r() - 0.5) * 2 * X, z: bok ? (r() - 0.5) * 2 * Z : -Z + 1.6 - r() * 5, f: r() * 30, v: 1.5 + r() * 1.4 }; });
  P.forEach((_, i) => kf.setColorAt(i, c.set(BARVY[i % 6]))); kf.frustumCulled = false; k.add(kf);
  return {
    krok(cas) {
      m.krok(cas);
      kde.forEach(([x, y, z], i) => { o.position.set(x + Math.sin(cas * 0.6 + i * 1.7) * 0.45, y + Math.sin(cas * 0.9 + i) * 0.35, z + Math.cos(cas * 0.5 + i) * 0.3); o.rotation.set(Math.cos(cas * 0.5 + i) * 0.06, 0, Math.sin(cas * 0.6 + i * 1.7) * -0.1); o.scale.setScalar(i % 3 === 1 ? 0.88 : 1); o.updateMatrix(); bal.setMatrixAt(i, o.matrix); nit.setMatrixAt(i, o.matrix); });
      o.scale.setScalar(1); P.forEach((p, i) => { const t = (cas * p.v + p.f) % 24; o.position.set(p.x + Math.sin(cas * 1.3 + i) * 0.7, 12 - t, p.z + Math.cos(cas + i * 2) * 0.5); o.rotation.set(cas * 2.2 + i, cas * 1.7 + i * 3, i); o.updateMatrix(); kf.setMatrixAt(i, o.matrix); });
      bal.instanceMatrix.needsUpdate = nit.instanceMatrix.needsUpdate = kf.instanceMatrix.needsUpdate = true;
    },
  };
}
