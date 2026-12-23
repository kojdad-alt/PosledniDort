// Stůl: ubrus, cesta, vchod, dort a světlo. Jak má vypadat, říká prostření mapy (data/prostreni.js).
import * as T from '../../vendor/three.min.js';
import { sit, kv, val, kou, soustruh } from './tvary.js';
import { POLE } from '../jadro/mapa.js';
import { nahoda } from '../jadro/matika.js';
import { prostreniMapy } from '../data/prostreni.js';
import { malujUbrus } from './ubrusy.js';
import { PREKAZKY } from './prekazky.js';
import { PROSTREDI } from './prostredi/index.js';

/** Látka i deska jsou textura namalovaná v ubrusy.js. */
function ubrus(P, W, H) {
  const c = document.createElement('canvas'), k = 32; c.width = W * k; c.height = H * k; malujUbrus(c.getContext('2d'), P, W, H, k);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** Pruh podél cesty: sypané drobky na ubrouskové dráze. */
function pas(body, sirka, y, barva) {
  const p = [], n = body.length;
  for (let i = 0; i < n; i++) { const a = body[Math.max(0, i - 1)], b = body[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], d = Math.hypot(dx, dz) || 1, nx = dz / d, nz = -dx / d; p.push([body[i][0] + nx * sirka, body[i][1] + nz * sirka, body[i][0] - nx * sirka, body[i][1] - nz * sirka]); }
  const v = []; for (let i = 0; i < n - 1; i++) { const [a, b, c, d] = p[i], [e, f, g, h] = p[i + 1]; v.push(c, y, d, e, y, f, a, y, b, c, y, d, g, y, h, e, y, f); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: barva, roughness: 0.95, side: T.DoubleSide })); m.receiveShadow = true; return m;
}
const MODRA = 0x1f4e8c;

/** Kudy hmyz přilézá. Druh vybírá `vchod` v prostření. */
const VCHODY = {
  mraveniste: () => sit([[soustruh([[0, 0.75], [0.5, 0.95], [0.75, 0.9], [1.25, 0.45], [2, 0], [0, 0]], 12), 0x8a5a34], [val(0.55, 0.5, 0.1, 12), 0x24150c, 0, 0.93, 0], ...[0, 1, 2, 3, 4, 5, 6].map((i) => [kou(0.2 + (i % 3) * 0.06, 0), i % 2 ? 0xa06f44 : 0x6f4526, Math.sin(i * 0.9 + 0.4) * 1.75, 0.16, Math.cos(i * 0.9 + 0.4) * 1.75])]),
  dira: (P) => sit([[val(1.15, 1.15, 0.05, 18), 0x2b1a10], [new T.TorusGeometry(1.15, 0.16, 7, 22), P.stul?.[1] ?? 0x9c6334, 0, 0.05, 0, Math.PI / 2]]),
};
/** Drobky rozsypané po cestě. */
function drobky(c, barvy) {
  const N = 150, dr = new T.InstancedMesh(new T.DodecahedronGeometry(0.09, 0), new T.MeshStandardMaterial({ flatShading: true, roughness: 1 }), N), o = new T.Object3D(), b3 = new T.Color(), ra = nahoda(7);
  for (let i = 0; i < N; i++) { const b = c.body[(ra() * c.body.length) | 0]; o.position.set(b[0] + (ra() - 0.5) * 1.9, 0.07, b[1] + (ra() - 0.5) * 1.9); o.rotation.set(ra() * 3, ra() * 3, 0); o.scale.setScalar(0.5 + ra()); o.updateMatrix(); dr.setMatrixAt(i, o.matrix); dr.setColorAt(i, b3.set(barvy[i % barvy.length])); }
  dr.receiveShadow = true; return dr;
}

/** Dort na podnose. Dílky mizí podle toho, kolik drobků zbývá. */
function dort(drobku) {
  const g = new T.Group(), N = 10, dily = [];
  g.add(sit([[soustruh([[0, 0], [1.5, 0], [0.7, 0.22], [0.42, 0.55], [2.35, 0.62], [2.45, 0.72], [2.3, 0.74], [0, 0.72]], 30), 0xf4f7fb], [new T.TorusGeometry(2.42, 0.05, 6, 36), MODRA, 0, 0.72, 0, Math.PI / 2]]));
  for (let i = 0; i < N; i++) {
    const a = (i / N) * 6.2832, s = 6.2832 / N, w = (r, h, y, b) => [new T.CylinderGeometry(r, r, h, 5, 1, false, a, s * 0.985), b, 0, y, 0], u = a + s / 2;
    const klin = (r, h, y, b) => { const t = [w(r, h, y, b)]; for (const q of [a, a + s * 0.985]) t.push([new T.PlaneGeometry(r, h), b, Math.sin(q) * r / 2, y, Math.cos(q) * r / 2, 0, q - Math.PI / 2, 0]); return t; };
    const m = sit([...klin(1.85, 0.5, 1, 0xf0c27a), ...klin(1.86, 0.12, 1.31, 0xd9486e), ...klin(1.85, 0.42, 1.58, 0xf0c27a), ...klin(1.93, 0.24, 1.9, 0xfff6ea), [kou(0.2, 1), 0xfff6ea, Math.sin(u) * 1.5, 2.08, Math.cos(u) * 1.5], [kou(0.15, 1), 0xe02440, Math.sin(u) * 1.5, 2.26, Math.cos(u) * 1.5]], { side: T.DoubleSide });
    dily.push(m); g.add(m);
  }
  let videt = N, skok = 1;
  return { koren: g, nastav(d) { const n = Math.ceil((d / drobku) * N - 1e-6); if (n === videt) return; videt = n; dily.forEach((m, i) => { m.visible = i < n; }); }, skoc() { skok = 0; }, krok(cas, dt = 0) { skok = Math.min(1, skok + dt * 2.4); const p = skok < 1 ? Math.sin(skok * 11) * 0.13 * (1 - skok) : 0; g.scale.set(1 - p * 0.5, 1 + Math.sin(cas * 2) * 0.004 + p, 1 - p * 0.5); } };
}

/** Postaví stůl podle prostření mapy i s okolím a světlem. */
export function postavStul(scena, mapa) {
  const P = prostreniMapy(mapa.def), k = new T.Group(), sir = mapa.W * POLE, hl = mapa.H * POLE, S = P.svetlo;
  const u = new T.Mesh(new T.PlaneGeometry(sir, hl).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: ubrus(P.ubrus, mapa.W, mapa.H), roughness: 0.95 })); u.receiveShadow = true;
  k.add(u, sit([[kv(sir + 0.7, 0.05, hl + 0.7), P.lem, 0, -0.035, 0]]));
  if (P.stul) k.add(sit([[kv(sir + 5, 0.8, hl + 5), P.stul[0], 0, -0.45, 0], [kv(sir + 5.4, 0.35, hl + 5.4), P.stul[1], 0, -0.95, 0]]));
  for (const c of mapa.cesty) {
    k.add(pas(c.body, 1.02, 0.02, P.cesta.okraj), pas(c.body, 0.86, 0.035, P.cesta.barva), drobky(c, P.cesta.drobky));
    const a = c.body[0], b = c.body[4], v = VCHODY[P.vchod](P); v.position.set(a[0] - (b[0] - a[0]) * 0.6, 0.01, a[1] - (b[1] - a[1]) * 0.6); k.add(v);
  }
  for (const [s, r, vel, druh] of mapa.def.prekazky ?? []) { const p = mapa.stred(s, r), m = PREKAZKY[druh](vel); m.position.set(p.x, 0, p.z); k.add(m); }
  const d = dort(mapa.def.drobku); d.koren.position.set(mapa.dort.x, 0, mapa.dort.z); k.add(d.koren);
  const slunce = new T.DirectionalLight(S.barva, S.sila); slunce.position.set(...S.odkud); slunce.castShadow = true; slunce.shadow.mapSize.set(2048, 2048); const w = sir / 2 + 5; Object.assign(slunce.shadow.camera, { left: -w, right: w, top: hl / 2 + 10, bottom: -hl / 2 - 8, near: 5, far: 80 }); slunce.shadow.bias = -0.0005; slunce.shadow.normalBias = 0.03;
  k.add(slunce, new T.HemisphereLight(S.nebe, S.zem, S.rozptyl)); scena.background = new T.Color(P.okoli); scena.add(k);
  // okolí stolu je samostatný modul, vrací případnou animaci
  const okoli = PROSTREDI[P.prostredi]?.(k, { sir, hl, P, mapa });
  return { koren: k, dort: d, mrizka: P.mrizka ?? 0x3fb56b, krok(cas, h) { okoli?.krok?.(cas, h); }, zahod() { scena.remove(k); k.traverse((o) => { o.geometry?.dispose?.(); o.material?.map?.dispose?.(); o.material?.dispose?.(); }); slunce.dispose(); } };
}
