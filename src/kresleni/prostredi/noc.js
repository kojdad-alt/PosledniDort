// Půlnoc: jediné světlo jde z pootevřené lednice a z okna. Ve tmě mrkají oči a kocour, který taky nemůže spát.
import * as T from '../../../vendor/three.min.js';
import { sit, slij, kv, val, kou, soustruh } from '../tvary.js';
import { nahoda } from '../../jadro/matika.js';
import { PODLAHA, presun, dekorace, podlaha, zidle } from './spolecne.js';
import { kocka } from './kocka.js';

function dlazdice(x, n) {
  const p = n / 2; x.fillStyle = '#141c33'; x.fillRect(0, 0, n, n);
  for (const [s, r] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { x.fillStyle = (s + r) % 2 ? '#2a375c' : '#5a6b94'; x.fillRect(s * p + 2, r * p + 2, p - 4, p - 4); }
}
/** Měkký průsvitný tvar: světlo na zemi nebo na stole. body = mnohoúhelník v x, z; alfa = krytí v každém rohu */
function skvrna(body, alfa, barva, y) {
  const g = new T.BufferGeometry(), p = [], c = [], b = new T.Color(barva); for (let i = 1; i < body.length - 1; i++) for (const j of [0, i, i + 1]) { p.push(body[j][0], y, body[j][1]); c.push(b.r, b.g, b.b, alfa[j]); }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 4));
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, toneMapped: false })); m.renderOrder = 1; return m;
}
/** Lednice čelem k +x, počátek na podlaze uprostřed zad. Vrací pevné díly a zvlášť svítící vnitřek. */
function lednice() {
  const B = 0xdfe9f5, telo = [[kv(0.7, 25, 11), B, 0.35, 12.5, 0], ...[-5.2, 5.2].map((z) => [kv(8.4, 25, 0.7), B, 4.2, 12.5, z]), [kv(8.4, 0.8, 11), B, 4.2, 24.6, 0], [kv(8.4, 1.6, 11), B, 4.2, 0.8, 0], [kv(8.2, 0.7, 10.2), B, 4.1, 17.2, 0],
    // otevřené dveře s přihrádkami
    ...presun([[kv(0.8, 15.6, 10.6), B, 0, 9.2, 5.3], [kv(0.5, 5, 0.5), 0x8e9aab, -0.7, 11, 9.4], ...[4, 8.5, 13].flatMap((y) => [[kv(1.5, 0.3, 8.6), 0xb9cce2, 1, y, 5.3], [kv(0.2, 1.3, 8.6), 0xb9cce2, 1.7, y + 0.6, 5.3]]), [val(0.6, 0.6, 3, 10), 0x4caf50, 1, 14.4, 3.4], [val(0.6, 0.6, 2.6, 10), 0xe5484d, 1, 14.3, 5], [val(0.55, 0.6, 3.2, 10), 0xf7fbff, 1, 14.6, 7.6], [val(0.6, 0.6, 2.4, 10), 0xffc53d, 1, 9.8, 2.6]], 8.5, 0, 5.3, 0.12)];
  const uvnitr = [[kv(0.2, 14.6, 9.8), 0xf3fbff, 0.8, 9.2, 0], ...[5.4, 9.4, 13.2].map((y) => [kv(6.8, 0.25, 9.8), 0xc4e2f7, 4.2, y, 0]), [soustruh([[0, 0], [1.5, 0], [1.9, 1.3], [0, 1.3]], 14), 0xf0b429, 4.6, 9.5, -2.4], [kou(1, 1), 0xd7263d, 4.8, 6.4, 2.6], [kou(1, 1), 0x7bc043, 4.6, 6.4, 0.4], [kv(2.6, 2.4, 1.6), 0xf7fbff, 4.4, 14.6, 2.6], [kv(3, 1.2, 2.8), 0xffd23d, 4.4, 10.2, 2], [val(0.8, 0.8, 2.2, 10), 0xc21f3a, 4.6, 14.4, -2.5], [kv(6.4, 2.4, 9.4), 0xa8d3ee, 4.2, 3, 0]];
  return { telo, uvnitr };
}
export function noc(k, { sir, hl }) {
  podlaha(k, dlazdice, 15); const X = sir / 2 + 2.5, Z = hl / 2 + 2.5, Zi = () => zidle(0x46557c, 0x323f62, 0x6c5a9c), L = lednice(), lx = -X - 12, lz = -7;
  k.add(dekorace([...presun(Zi(), X + 0.8, PODLAHA, 2, -Math.PI / 2), ...presun(Zi(), -9, PODLAHA, -Z + 0.9, 0.05), ...presun(Zi(), 13, PODLAHA, -Z + 0.9, -0.04), ...presun(L.telo, lx, PODLAHA, lz),
    // mísa na granule a odkopnuté pantofle
    [soustruh([[0, 0], [2, 0], [2.4, 1], [2, 1], [1.7, 0.4], [0, 0.4]], 16), 0x8d7bd0, X + 9, PODLAHA, -8], ...[[0, 0, 0.3], [2.6, 1.2, 0.7]].flatMap(([a, b, r]) => presun([[kv(1.9, 0.4, 4.6), 0xb06a8a, 0, 0.2, 0], [val(1, 1.05, 2, 10), 0xe59ab8, 0, 0.75, 1, Math.PI / 2, 0, 0, 1, 1, 0.75]], X + 7.5 + a, PODLAHA, 7 + b, r))]));
  const vn = new T.Mesh(dekorace(presun(L.uvnitr, lx, PODLAHA, lz)).geometry, new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })); k.add(vn);
  const zare = new T.PointLight(0xd6efff, 330, 46, 1.55); zare.position.set(-X - 1.5, 5.5, lz + 1); k.add(zare);
  // kužel z lednice na podlaze a na lince, okno s příčkami jako měsíční flek
  k.add(skvrna([[lx + 8, lz - 5], [lx + 40, lz - 17], [lx + 46, lz + 8], [lx + 32, lz + 30], [lx + 8, lz + 5]], [0.55, 0, 0, 0, 0.55], 0xbfe4ff, PODLAHA + 0.1), skvrna([[-sir / 2, -8.5], [sir / 2 - 8, -hl / 2], [sir / 2 - 3, 3], [-sir / 2, 1]], [0.2, 0, 0, 0.2], 0xbfe4ff, 0.012));
  for (const i of [0, 1]) for (const j of [0, 1]) { const x = 4.5 + i * 5.6 + j * -1.5, z = 3.2 + j * 4.4; k.add(skvrna([[x, z], [x + 5, z], [x + 3.7, z + 3.8], [x - 1.3, z + 3.8]], [0.17, 0.17, 0.12, 0.12], 0x9fb8ff, 0.014)); }
  k.add(sit([
    // utěrka, klíče a zapomenutá lžíce s medem
    ...presun([[kv(3.6, 0.08, 2), 0xf4f0e4, 0, 0.05, 0], ...[-1, 0, 1].map((i) => [kv(0.22, 0.085, 2.01), 0x3d78b0, i * 1.1, 0.055, 0])], -16, 0, Z - 1.3, 0.08), ...presun([[new T.TorusGeometry(0.42, 0.06, 5, 14), 0xc9d2dd, 0, 0.1, 0, Math.PI / 2], ...[0.3, 1, 1.7].flatMap((a) => presun([[kv(1.1, 0.08, 0.17), 0xe3b34c, 1, 0.12, 0], [val(0.28, 0.28, 0.08, 10), 0xe3b34c, 0.5, 0.12, 0], [kv(0.12, 0.08, 0.2), 0xe3b34c, 1.4, 0.12, 0.13]], 0, 0, 0, -a))], X - 1.6, 0, 6.5, 0), ...presun([[val(0.8, 0.86, 1.4, 14), 0xe8a21c, 0, 0.7, 0], [val(0.7, 0.8, 0.2, 14), 0xf6cf63, 0, 1.45, 0], [val(0.06, 0.06, 2.4, 6), 0xc58a52, 0.35, 1.9, 0, 0, 0, -0.5]], -X + 1.35, 0, 8.6)]));
  const mour = kocka({ srst: 0x3a4266, pruh: 0x262d49, brich: 0xaab4d4, oci: 0xd8ff5a, svitiOci: true }); mour.koren.position.set(3, -0.05, -Z + 0.5); k.add(mour.koren);
  // oči ve tmě pod stolem a kolem, každý pár mrká jindy
  const kde = [[X + 5.5, PODLAHA + 2, -12.5], [X + 11, PODLAHA + 1.4, 1.5], [-X - 7, PODLAHA + 1.5, 9], [-X - 3.6, PODLAHA + 1.2, 12.5], [X + 5, PODLAHA + 1.6, 12], [-19, -8, -Z - 7]], oci = new T.InstancedMesh(slij([[kou(0.4, 1), 0xffe96b], [kou(0.24, 1), 0x0a0d18, 0, 0.22, 0.2, -0.6, 0, 0, 0.5, 1.15, 0.6]]), new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), kde.length * 2), o = new T.Object3D(); oci.frustumCulled = false; k.add(oci);
  // prach ve světle z lednice
  const N = 46, r = nahoda(12), prach = new T.InstancedMesh(new T.IcosahedronGeometry(0.07, 0), new T.MeshBasicMaterial({ color: 0xd9f0ff, transparent: true, opacity: 0.55, depthWrite: false }), N), P = Array.from({ length: N }, () => [-X - 4 + r() * 20, 1 + r() * 6, -11 + r() * 14, r() * 6.28]); prach.frustumCulled = false; k.add(prach);
  return {
    krok(cas, h) {
      mour.krok(cas, h.hmyz[0]); zare.intensity = 330 * (1 + (Math.sin(cas * 0.9) > 0.985 ? Math.sin(cas * 60) * 0.25 : 0)); // žárovka v lednici občas blikne
      kde.forEach(([x, y, z], i) => { const t = (cas + i * 1.9) % (4.2 + i * 0.7), m = t < 0.16 || (cas * 0.13 + i * 0.37) % 1 > 0.8 ? 0.02 : 1; for (const s of [0, 1]) { o.position.set(x + (s - 0.5) * 1.15 + Math.sin(cas * 0.3 + i) * 0.4, y, z); o.rotation.set(0, 0, 0); o.scale.set(1, m, 1); o.updateMatrix(); oci.setMatrixAt(i * 2 + s, o.matrix); } }); oci.instanceMatrix.needsUpdate = true;
      o.scale.setScalar(1); P.forEach(([x, y, z, f], i) => { o.position.set(x + Math.sin(cas * 0.21 + f) * 1.6, y + Math.sin(cas * 0.33 + f * 2) * 0.9, z + Math.cos(cas * 0.17 + f) * 1.6); o.updateMatrix(); prach.setMatrixAt(i, o.matrix); }); prach.instanceMatrix.needsUpdate = true;
    },
  };
}
