// Louka: deka leží v trávě pod stromem. Tráva, kvítí, odložené věci výletníků, motýli a stín větví, který se hýbe.
import * as T from '../../../vendor/three.min.js';
import { sit, kv, val, kou, kuz, slij } from '../tvary.js';
import { nahoda } from '../../jadro/matika.js';
import { presun, dekorace, podlaha } from './spolecne.js';

function travnik(x, n) {
  x.fillStyle = '#6aa83f'; x.fillRect(0, 0, n, n); const r = nahoda(3);
  for (let i = 0; i < 26; i++) { x.fillStyle = r() < 0.5 ? 'rgba(124,190,72,.28)' : 'rgba(66,122,40,.24)'; x.beginPath(); x.ellipse(24 + r() * (n - 48), 24 + r() * (n - 48), 10 + r() * 14, 8 + r() * 10, r() * 3, 0, 7); x.fill(); }
  for (let i = 0; i < 900; i++) { const s = r() * n, y = r() * n; x.strokeStyle = ['#7dc04a', '#578f33', '#8fcf58', '#4b8030'][i % 4]; x.globalAlpha = 0.6; x.lineWidth = 1.6; x.beginPath(); x.moveTo(s, y); x.lineTo(s + (r() - 0.5) * 6, y - 5 - r() * 7); x.stroke(); } x.globalAlpha = 1;
}
/** Rozseje věci v pásu kolem deky, dál od ní řidčeji. */
function rozsej(k, geo, mat, n, sir, hl, seminko, vel) {
  const m = new T.InstancedMesh(geo, mat, n), o = new T.Object3D(), r = nahoda(seminko);
  for (let i = 0; i < n; i++) {
    let x, z; do { x = (r() - 0.5) * (sir + 44); z = (r() - 0.5) * (hl + 34); } while (Math.abs(x) < sir / 2 + 0.9 && Math.abs(z) < hl / 2 + 0.9);
    o.position.set(x, -0.08, z); o.rotation.set(0, r() * 6.28, 0); o.scale.setScalar(vel * (0.7 + r() * 0.7)); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
  }
  m.receiveShadow = true; k.add(m); return m;
}
const TRS = [-0.5, -0.18, 0.16, 0.46].map((s, i) => [kuz(0.09, 0.9 + (i % 2) * 0.35, 3), i % 2 ? 0x86c94f : 0x6bb03c, s * 0.5, 0.42, (i % 2 - 0.5) * 0.3, 0, 0, -s * 0.7]);
const KVET = (platek, stred) => [[val(0.03, 0.03, 0.5, 4), 0x4b8030, 0, 0.25, 0], ...[0, 1, 2, 3, 4].map((i) => [kv(0.2, 0.06, 0.3), platek, Math.sin(i * 1.257) * 0.23, 0.52, Math.cos(i * 1.257) * 0.23, -0.2, i * 1.257, 0]), [kou(0.13, 0), stred, 0, 0.56, 0]];
const teniska = (b) => [[kv(1.75, 0.35, 4.6), 0xfdfcf6, 0, 0.18, 0], [kv(1.6, 0.8, 2.3), b, 0, 0.75, -1.05], [kv(1.6, 0.6, 2), b, 0, 0.6, 0.9, 0.22], [kou(0.82, 1), 0xfdfcf6, 0, 0.5, 1.9, 0, 0, 0, 0.98, 0.62, 0.7], [kv(1.1, 0.1, 1.7), 0x2a2f3a, 0, 1.13, -1.15], ...[0, 1, 2].map((i) => [kv(1, 0.08, 0.14), 0xfdfcf6, 0, 1.0 - i * 0.13, 0.25 + i * 0.4])];

export function louka(k, { sir, hl }) {
  podlaha(k, travnik, 13, -0.09); const X = sir / 2, Z = hl / 2;
  const trava = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9 });
  rozsej(k, slij(TRS), trava, 420, sir, hl, 5, 1); rozsej(k, slij(KVET(0xffffff, 0xffc53d)), trava, 60, sir, hl, 11, 1); rozsej(k, slij(KVET(0xc79bf2, 0xfff27a)), trava, 34, sir, hl, 23, 0.9);
  // třásně deky a věci odložené v trávě
  const tr = []; for (let i = 0; i < 30; i++) for (const s of [-1, 1]) tr.push([kv(0.75, 0.04, 0.24), i % 3 ? 0xf8ead2 : 0xcf4b40, s * (X + 0.62), 0, (i / 29 - 0.5) * (hl - 0.4), 0, Math.sin(i * 7 + s) * 0.18, 0]);
  k.add(sit([...tr,
    ...presun(teniska(0x3d78b0), -X - 3.4, 0, 6.4, 0.5), ...presun(teniska(0x3d78b0), -X - 5.6, 0, 4.2, 0.95),
    // slamák
    [val(3.3, 3.4, 0.16, 20), 0xe9c877, X + 4.6, 0.3, -5.4, 0.05, 0, 0.03], [val(1.5, 1.8, 1.4, 16), 0xf0d48c, X + 4.6, 1, -5.4], [val(1.82, 1.86, 0.4, 16), 0xd9483f, X + 4.6, 0.6, -5.4],
    // míč
    [kou(1.6, 2), 0xfdfcf6, X + 3.6, 1.5, 7.8], ...[[0, 1.5, 0.4], [1.2, 0.8, 0.6], [-1.1, 0.7, 0.8], [0.2, 0.2, 1.52], [0.9, 0.9, -0.9]].map(([a, b, c]) => [kou(0.52, 1), 0xd9483f, X + 3.6 + a * 0.93, 1.5 + b * 0.93, 7.8 + c * 0.93]),
    // houby pod stromem a klacek
    ...[[-9, 0], [-7.8, 0.7], [-10, 0.9]].flatMap(([x, z], i) => [[val(0.24, 0.3, 0.8, 8), 0xf4ead8, x, 0.35, -Z - 1.9 - z], [kou(0.62 - i * 0.08, 1), 0xb5532f, x, 0.8, -Z - 1.9 - z, 0, 0, 0, 1, 0.62, 1]]),
    [val(0.16, 0.24, 6, 6), 0x7a5230, 7.5, 0.1, -Z - 2.3, 0, 0.12, Math.PI / 2], [val(0.08, 0.12, 1.8, 5), 0x7a5230, 8.6, 0.2, -Z - 2.9, 0.9, 0, 0.8]]));
  // koruna stromu není vidět, jen její stín
  const r = nahoda(41), listi = new T.InstancedMesh(new T.CircleGeometry(0.62, 6), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide }), 150), o = new T.Object3D(), strom = new T.Group();
  // větve jdou z rohu šikmo do deky, ke konci řídnou
  for (let i = 0; i < 150; i++) { const v = i % 4, u = Math.sqrt(r()), a = 0.35 + v * 0.42, d = 1 + u * 15, s = (r() - 0.5) * (4.4 - u * 1.5); o.position.set(7 - Math.cos(a) * d + Math.sin(a) * s, r() * 2, -4 + Math.sin(a) * d + Math.cos(a) * s); o.rotation.set(r() * 1.4 - 0.7 + Math.PI / 2, r() * 1.2 - 0.6, r() * 3); o.scale.setScalar(0.6 + r() * 0.8); o.updateMatrix(); listi.setMatrixAt(i, o.matrix); }
  listi.castShadow = true; strom.add(listi); strom.position.set(X - 13.5, 16, -Z - 1.2 + 5); k.add(strom);
  // motýli
  const kridlo = [[new T.CircleGeometry(0.5, 7), 0xffffff, 0.42, 0, 0.16, -Math.PI / 2], [new T.CircleGeometry(0.34, 7), 0xffffff, 0.34, 0, -0.38, -Math.PI / 2]], motyli = [[0xffc53d, 0], [0x7fb8ff, 2.4], [0xff8fb8, 4.4]].map(([b, f]) => {
    const g = new T.Group(), mat = new T.MeshStandardMaterial({ color: b, side: T.DoubleSide, roughness: 0.7 }), geo = slij(kridlo), kr = [1, -1].map((s) => { const m = new T.Mesh(geo, mat); m.scale.x = s; g.add(m); return m; });
    g.add(new T.Mesh(slij([[val(0.06, 0.04, 0.9, 5), 0x2a2f3a, 0, 0, 0, Math.PI / 2]]), trava)); g.scale.setScalar(0.95); k.add(g); return { g, kr, f };
  });
  return {
    krok(cas) {
      strom.position.x = X - 13.5 + Math.sin(cas * 0.7) * 0.35; strom.rotation.z = Math.sin(cas * 0.9) * 0.02; strom.rotation.y = Math.sin(cas * 0.5) * 0.03;
      for (const { g, kr, f } of motyli) {
        const u = cas * 0.22 + f, x = Math.sin(u) * (X + 3.2), z = Math.cos(u * 1.31 + f) * (Z + 1.4); g.rotation.y = Math.atan2(x - g.position.x, z - g.position.z); g.position.set(x, 3.4 + Math.sin(cas * 2.3 + f) * 0.8, z);
        const m = Math.sin(cas * 13 + f) * 0.95; kr[0].rotation.z = m; kr[1].rotation.z = -m;
      }
    },
  };
}
