// Stůl: ubrus, cesta, dort, nádobí jako překážky, vchod. Vše z kódu.
import * as T from '../../vendor/three.min.js';
import { sit, kv, val, kou, kuz, soustruh } from './tvary.js';
import { POLE } from '../jadro/mapa.js';

const PROSTRENO = { snidane: { a: '#f7f9fc', b: '#8fb7e8', c: '#4c86cf', lem: 0x2f6fc0, drevo: 0xc58a52, okoli: 0x7a4e2d, cesta: 0xf2cf8d, okraj: 0xd09a4c } };

function ubrus(P, W, H) {
  const c = document.createElement('canvas'), k = 32; c.width = W * k; c.height = H * k; const x = c.getContext('2d'); x.fillStyle = P.a; x.fillRect(0, 0, c.width, c.height);
  for (let s = 0; s < W; s++) for (let r = 0; r < H; r++) { const u = s % 2, v = r % 2; if (u || v) { x.fillStyle = u && v ? P.c : P.b; x.globalAlpha = u && v ? 0.55 : 0.42; x.fillRect(s * k, r * k, k, k); } }
  x.globalAlpha = 0.07; x.strokeStyle = '#0b2850'; for (let i = 0; i < c.width; i += 4) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, c.height); x.stroke(); } for (let i = 0; i < c.height; i += 4) { x.beginPath(); x.moveTo(0, i); x.lineTo(c.width, i); x.stroke(); }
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
const BILA = 0xfdfcf6, MODRA = 0x1f4e8c;
const NADOBI = {
  talir: (r) => sit([[soustruh([[0, 0.02], [r * 0.6, 0.02], [r * 0.95, 0.2], [r, 0.24], [r * 0.93, 0.26], [r * 0.6, 0.1], [0, 0.1]], 28), BILA], [new T.TorusGeometry(r * 0.96, 0.05, 6, 32), MODRA, 0, 0.25, 0, Math.PI / 2], [kou(0.42, 1), 0xffd23d, r * 0.1, 0.24, 0, 0, 0, 0, 1, 0.55, 1], [val(0.95, 1, 0.09, 12), 0xffffff, r * 0.1, 0.14, 0, 0, 0, 0, 1.1, 1, 0.9], [kv(1.5, 0.13, 0.32), 0xc2452d, -r * 0.2, 0.17, r * 0.52, 0, 0.35, 0], [kv(1.5, 0.05, 0.1), 0xf4b8a0, -r * 0.2, 0.25, r * 0.52, 0, 0.35, 0]]),
  hrnek: (r) => sit([[soustruh([[0, 0], [r * 0.62, 0], [r * 0.72, 0.15], [r * 0.72, 1.6], [r * 0.64, 1.6], [r * 0.64, 1.35], [0, 1.35]], 20), 0xe5484d], [val(r * 0.64, r * 0.64, 0.04, 20), 0x5b3417, 0, 1.36, 0], [new T.TorusGeometry(0.42, 0.11, 7, 14), 0xe5484d, r * 0.72 + 0.12, 0.85, 0], ...[0, 1, 2, 3, 4].map((i) => [kou(0.13, 1), BILA, Math.sin(i * 1.25 + 0.5) * r * 0.72, 0.5 + (i % 2) * 0.55, Math.cos(i * 1.25 + 0.5) * r * 0.72])]),
  slanka: () => sit([[soustruh([[0, 0], [0.42, 0], [0.5, 0.2], [0.34, 1.1], [0, 1.1]], 10), 0xe8f4fb], [soustruh([[0, 0], [0.36, 0], [0.34, 0.2], [0.2, 0.36], [0, 0.4]], 10), 0xaeb9c7, 0, 1.1, 0]]),
  jablko: () => sit([[soustruh([[0, 0.1], [0.3, 0], [0.72, 0.35], [0.8, 0.8], [0.6, 1.2], [0.25, 1.28], [0, 1.1]], 14), 0xd7263d], [val(0.04, 0.06, 0.4, 5), 0x5b3417, 0.04, 1.35, 0, 0, 0, -0.2], [kou(0.24, 0), 0x4caf50, 0.26, 1.46, 0, 0, 0, 0.4, 1, 0.25, 0.55]]),
  cukrenka: () => sit([[soustruh([[0, 0], [0.5, 0], [0.8, 0.35], [0.78, 0.8], [0.6, 0.95], [0, 0.95]], 16), BILA], [new T.TorusGeometry(0.72, 0.06, 6, 20), MODRA, 0, 0.88, 0, Math.PI / 2], [soustruh([[0, 0], [0.62, 0], [0.4, 0.26], [0, 0.32]], 16), BILA, 0, 0.96, 0], [kou(0.13, 1), MODRA, 0, 1.36, 0], ...[[1.1, 0.3], [1.35, -0.25], [0.95, -0.75]].map(([x, z]) => [kv(0.32, 0.32, 0.32), 0xffffff, x, 0.17, z, 0, x * 3, 0])]),
};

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
  let videt = N;
  return { koren: g, nastav(d) { const n = Math.ceil((d / drobku) * N - 1e-6); if (n === videt) return; videt = n; dily.forEach((m, i) => { m.visible = i < n; }); }, krok(cas) { g.children[0].rotation.y = 0; g.scale.y = 1 + Math.sin(cas * 2) * 0.004; } };
}

export function postavStul(scena, mapa) {
  const P = PROSTRENO[mapa.def.prostreno ?? mapa.id] ?? PROSTRENO.snidane, k = new T.Group(), sir = mapa.W * POLE, hl = mapa.H * POLE;
  const u = new T.Mesh(new T.PlaneGeometry(sir, hl).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: ubrus(P, mapa.W, mapa.H), roughness: 0.95 })); u.receiveShadow = true;
  const deska = sit([[kv(sir + 5, 0.8, hl + 5), P.drevo, 0, -0.45, 0], [kv(sir + 5.4, 0.35, hl + 5.4), 0x9c6334, 0, -0.95, 0]]), lem = sit([[kv(sir + 0.7, 0.05, hl + 0.7), P.lem, 0, -0.035, 0]]);
  const zem = new T.Mesh(new T.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: P.okoli, roughness: 1 })); zem.position.y = -14; zem.receiveShadow = true;
  k.add(u, deska, lem, zem);
  for (const c of mapa.cesty) {
    k.add(pas(c.body, 1.02, 0.02, P.okraj), pas(c.body, 0.86, 0.035, P.cesta));
    const dr = new T.InstancedMesh(new T.DodecahedronGeometry(0.09, 0), new T.MeshStandardMaterial({ color: 0xdba85c, flatShading: true, roughness: 1 }), 150), o = new T.Object3D(); let r = 7;
    const ra = () => ((r = (r * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 150; i++) { const b = c.body[(ra() * c.body.length) | 0]; o.position.set(b[0] + (ra() - 0.5) * 1.9, 0.07, b[1] + (ra() - 0.5) * 1.9); o.rotation.set(ra() * 3, ra() * 3, 0); o.scale.setScalar(0.5 + ra()); o.updateMatrix(); dr.setMatrixAt(i, o.matrix); } dr.receiveShadow = true; k.add(dr);
    // vchod: díra v desce, odkud hmyz leze
    const a = c.body[0], b = c.body[4], v = sit([[val(1.15, 1.15, 0.05, 18), 0x2b1a10], [new T.TorusGeometry(1.15, 0.16, 7, 22), 0x9c6334, 0, 0.05, 0, Math.PI / 2]]); v.position.set(a[0] - (b[0] - a[0]) * 0.6, 0.01, a[1] - (b[1] - a[1]) * 0.6); k.add(v);
  }
  for (const [s, r, vel, druh] of mapa.def.prekazky ?? []) { const p = mapa.stred(s, r), m = NADOBI[druh](vel); m.position.set(p.x, 0, p.z); k.add(m); }
  const d = dort(mapa.def.drobku); d.koren.position.set(mapa.dort.x, 0, mapa.dort.z); k.add(d.koren);
  const slunce = new T.DirectionalLight(0xfff1d6, 3); slunce.position.set(-16, 30, 12); slunce.castShadow = true; slunce.shadow.mapSize.set(2048, 2048); const w = sir / 2 + 5; Object.assign(slunce.shadow.camera, { left: -w, right: w, top: hl / 2 + 10, bottom: -hl / 2 - 8, near: 5, far: 80 }); slunce.shadow.bias = -0.0005; slunce.shadow.normalBias = 0.03;
  k.add(slunce, new T.HemisphereLight(0xdcecff, 0xb98a5a, 1.25)); scena.background = new T.Color(P.okoli); scena.add(k);
  return { koren: k, dort: d, zahod() { scena.remove(k); k.traverse((o) => { o.geometry?.dispose?.(); o.material?.map?.dispose?.(); o.material?.dispose?.(); }); } };
}
