// Hmyz: každý druh má slité tělo, dvě skupiny nohou (střídavě kráčejí) a případně křídla. Kreslí se hromadně (InstancedMesh).
import * as T from '../../vendor/three.min.js';
import { slij, lakBarvy, kou, kv, val, kuz, soustruh } from './tvary.js';

const CERNA = 0x23262f, BILA = 0xffffff;
const oci = (y, z, r = 0.11, roz = 0.15) => [-1, 1].flatMap((s) => [[kou(r, 1), BILA, s * roz, y, z], [kou(r * 0.55, 1), 0x101216, s * roz, y + 0.01, z + r * 0.62]]);
const tykadla = (y, z, b = CERNA) => [-1, 1].flatMap((s) => [[val(0.022, 0.022, 0.38, 5), b, s * 0.13, y + 0.16, z + 0.08, 0.5, 0, -s * 0.45], [kou(0.05, 0), b, s * 0.21, y + 0.33, z + 0.17]]);
/** Nohy: páry podél těla; sudé a liché jdou proti sobě. */
const nohy = (n, dal, sir, barva, lich) => { const d = []; for (let i = 0; i < n; i++) for (const s of [-1, 1]) if ((i + (s > 0 ? 1 : 0)) % 2 === lich) { const z = (i - (n - 1) / 2) * dal; d.push([val(0.035, 0.03, 0.42, 5), barva, s * (sir + 0.12), 0.26, z, 0, 0, s * 0.95], [val(0.03, 0.02, 0.3, 5), barva, s * (sir + 0.32), 0.12, z, 0, 0, s * -0.25]); } return d; };

/** Osm pavoučích nohou: od těla nahoru ke kolenu a dolů na stůl. */
const nohyPavouka = (lich) => { const d = []; for (let i = 0; i < 4; i++) for (const s of [-1, 1]) if ((i + (s > 0 ? 1 : 0)) % 2 === lich) { const u = (i - 1.5) * -0.46, f = s > 0 ? -u : Math.PI + u, C = Math.cos(f), S = -Math.sin(f); d.push([val(0.04, 0.045, 0.56, 5), 0x2b2540, C * 0.36, 0.56, S * 0.36, 0, f, -0.87], [kou(0.055, 0), 0x8f7bd6, C * 0.57, 0.74, S * 0.57], [val(0.035, 0.018, 0.84, 5), 0x2b2540, C * 0.77, 0.37, S * 0.77, 0, f, 0.52]); } return d; };
const kridloMury = (s) => [[new T.CircleGeometry(1, 12), 0xe6cfa0, s * 0.5, 0, 0.16, -Math.PI / 2, 0, s * -0.35, 0.56, 0.38, 1], [new T.CircleGeometry(1, 12), 0xd0ae74, s * 0.38, -0.02, -0.36, -Math.PI / 2, 0, s * 0.5, 0.42, 0.34, 1], [new T.CircleGeometry(1, 10), 0x7a4a26, s * 0.62, 0.012, 0.18, -Math.PI / 2, 0, 0, 0.17, 0.17, 1], [new T.CircleGeometry(1, 8), 0xffe9a8, s * 0.62, 0.02, 0.18, -Math.PI / 2, 0, 0, 0.08, 0.08, 1], [new T.CircleGeometry(1, 8), 0x7a4a26, s * 0.42, 0, -0.4, -Math.PI / 2, 0, 0, 0.1, 0.1, 1]];

const DRUHY = {
  mravenec: { telo: [[kou(0.3, 1), 0x7a2e1d, 0, 0.36, -0.42, 0, 0, 0, 1, 0.9, 1.25], [kou(0.17, 1), 0x8f3a25, 0, 0.32, 0], [kou(0.23, 1), 0x9c4029, 0, 0.38, 0.36], ...oci(0.45, 0.52), ...tykadla(0.5, 0.42, 0x5a2014)], nohy: [3, 0.2, 0.1, 0x5a2014] },
  blecha: { telo: [[kou(0.34, 1), 0x6d4c8f, 0, 0.42, -0.08, 0.3, 0, 0, 0.75, 1.1, 1], [kou(0.19, 1), 0x8661ad, 0, 0.42, 0.3], ...oci(0.5, 0.42, 0.1, 0.11)], nohy: [3, 0.22, 0.1, 0x46305e] },
  snek: { telo: [[soustruh([[0, 0], [0.2, 0.02], [0.24, 0.12], [0.1, 0.24], [0, 0.26]], 10), 0xe9c58f, 0, 0.02, 0.1, 0, 0, 0, 1.1, 0.9, 3.4], [new T.TorusGeometry(0.34, 0.19, 7, 14), 0xc26a3d, 0, 0.6, -0.12, 0, Math.PI / 2, 0], [new T.TorusGeometry(0.17, 0.15, 7, 12), 0xe08a4f, 0, 0.6, -0.12, 0, Math.PI / 2, 0, 1, 1, 1.6], [kou(0.14, 1), 0xf2b880, 0, 0.6, -0.12, 0, 0, 0, 2, 1, 1], ...[-1, 1].flatMap((s) => [[val(0.03, 0.035, 0.36, 5), 0xe9c58f, s * 0.11, 0.42, 0.62, 0.25], [kou(0.09, 1), BILA, s * 0.11, 0.62, 0.67], [kou(0.05, 1), 0x101216, s * 0.11, 0.63, 0.74]])], nohy: null },
  moucha: { telo: [[kou(0.32, 1), 0x3d4a5c, 0, 0.3, -0.22, 0, 0, 0, 0.9, 0.85, 1.25], [kou(0.24, 1), 0x55657c, 0, 0.34, 0.2], [kou(0.17, 1), 0xd13b3b, -0.16, 0.42, 0.36], [kou(0.17, 1), 0xd13b3b, 0.16, 0.42, 0.36], [kou(0.05, 0), 0xffb3b3, -0.19, 0.5, 0.46], [kou(0.05, 0), 0xffb3b3, 0.13, 0.5, 0.46]], nohy: [2, 0.2, 0.05, 0x2a3442], kridla: { b: 0xdff1ff, d: 0.75, s: 0.36, y: 0.5, z: -0.12 } },
  housenka: { telo: [...[0, 1, 2, 3].map((i) => [kou(0.3 - Math.abs(i - 1) * 0.02, 1), i % 2 ? 0x8fd14f : 0x6bb33a, 0, 0.34 + (i === 1 ? 0.08 : 0), -0.62 + i * 0.36]), [kou(0.3, 1), 0xffd23d, 0, 0.44, 0.76], ...oci(0.54, 0.98, 0.1, 0.13), ...tykadla(0.6, 0.76, 0x8a5a12)], nohy: [4, 0.34, 0.12, 0xe07b1a] },
  clanek: { telo: [[kou(0.28, 1), 0x8fd14f, 0, 0.32, 0], ...oci(0.4, 0.22, 0.09, 0.11)], nohy: [2, 0.2, 0.1, 0xe07b1a] },
  beruska: { telo: [[new T.SphereGeometry(0.46, 14, 7, 0, 6.29, 0, Math.PI / 2), 0xe2312f, 0, 0.2, -0.08, 0, 0, 0, 1, 1.05, 1.12], [kv(0.03, 0.02, 1), CERNA, 0, 0.685, -0.1, 0, 0, 0], ...[[-0.22, 0.56, 0.12], [0.22, 0.56, 0.12], [-0.27, 0.5, -0.26], [0.27, 0.5, -0.26], [-0.1, 0.62, -0.32], [0.1, 0.62, -0.32]].map(([x, y, z]) => [kou(0.085, 1), CERNA, x, y, z]), [kou(0.24, 1), CERNA, 0, 0.32, 0.42], ...oci(0.4, 0.56, 0.09, 0.12), ...tykadla(0.42, 0.44)], nohy: [3, 0.28, 0.26, CERNA] },
  termit: { telo: [...[0, 1, 2].map((i) => [kou(0.31 - Math.abs(i - 1) * 0.03, 1), i % 2 ? 0xf6e3b8 : 0xe2c48a, 0, 0.36, -0.72 + i * 0.24, 0, 0, 0, 1, 0.88, 0.8]), [kou(0.2, 1), 0xd99c55, 0, 0.36, 0.06], [kou(0.29, 1), 0xb9551c, 0, 0.42, 0.42, 0, 0, 0, 1, 0.9, 1.1], ...[-1, 1].flatMap((s) => [[val(0.045, 0.075, 0.3, 6), 0x3a1a0c, s * 0.17, 0.34, 0.78, Math.PI / 2 - 0.1, 0, s * 0.35], [kuz(0.06, 0.26, 6), 0x3a1a0c, s * 0.12, 0.33, 0.98, Math.PI / 2, 0, s * -0.75]]), ...oci(0.54, 0.6, 0.095, 0.15), ...tykadla(0.58, 0.44, 0x7a3a14)], nohy: [3, 0.2, 0.1, 0x9a5a24] },
  hovnival: { telo: [[new T.SphereGeometry(0.46, 12, 7, 0, 6.29, 0, Math.PI / 2), 0x1f6f78, 0, 0.18, -0.16, 0, 0, 0, 1, 1, 1.15], [kv(0.03, 0.02, 0.96), 0x0d3a42, 0, 0.635, -0.18], ...[-0.24, 0.24].map((x) => [kv(0.025, 0.02, 0.7), 0x2f97a0, x, 0.575, -0.18, 0, 0, x > 0 ? -0.5 : 0.5]), [kou(0.27, 1), 0x155058, 0, 0.34, 0.36, 0, 0, 0, 1.25, 0.85, 0.75], [kou(0.17, 1), 0x0d3a42, 0, 0.3, 0.58, 0, 0, 0, 1.35, 0.6, 0.8], ...oci(0.46, 0.6, 0.085, 0.13), ...[-1, 1].map((s) => [val(0.05, 0.04, 0.42, 5), 0x0d3a42, s * 0.28, 0.5, 0.62, 0.95, 0, s * -0.2])], nohy: [3, 0.3, 0.28, 0x0d3a42] },
  pavouk: { telo: [[kou(0.42, 2), 0x6a55b0, 0, 0.56, -0.4, -0.25, 0, 0, 1, 0.92, 1.1], [kou(0.27, 1), 0x3b3358, 0, 0.46, 0.16], ...[[0, 0.93, -0.32, 0.1, 0.24], [0, 0.93, -0.32, 0.26, 0.09]].map(([x, y, z, a, b]) => [kv(a, 0.04, b), BILA, x, y, z, -0.18]), ...[[-0.24, 0.84, -0.62], [0.24, 0.84, -0.62]].map(([x, y, z]) => [kou(0.06, 1), 0xb9a8f2, x, y, z]), ...oci(0.56, 0.34, 0.1, 0.11), ...[-1, 1].flatMap((s) => [[kou(0.055, 1), BILA, s * 0.22, 0.6, 0.27], [kuz(0.035, 0.12, 5), BILA, s * 0.07, 0.31, 0.38, Math.PI]])], nohyDily: nohyPavouka },
  mura: { telo: [[kou(0.24, 1), 0xb98d5a, 0, 0.36, -0.26, 0, 0, 0, 0.85, 0.85, 1.5], [kou(0.25, 1), 0xf2e2c2, 0, 0.42, 0.12, 0, 0, 0, 1.05, 0.95, 0.95], [kou(0.17, 1), 0xd9b782, 0, 0.44, 0.38], ...oci(0.48, 0.46, 0.09, 0.11), ...[-1, 1].flatMap((s) => [0, 1, 2, 3].map((i) => [kv(0.16 - i * 0.03, 0.018, 0.03), 0x7a4a26, s * (0.12 + i * 0.075), 0.58 + i * 0.07, 0.46 + i * 0.05, 0, s * 0.5, 0]))], nohy: [2, 0.2, 0.05, 0x7a4a26], kridla: { dily: kridloMury, y: 0.5, z: 0.02, rychlost: 13, rozmach: 0.75 } },
  srsen: { telo: [...[0, 1, 2, 3].map((i) => [kou(0.3 - i * 0.045, 1), i % 2 ? CERNA : 0xffc21f, 0, 0.4 - i * 0.03, -0.18 - i * 0.24]), [kuz(0.07, 0.3, 6), CERNA, 0, 0.29, -1.18, -Math.PI / 2], [kou(0.26, 1), 0x5a3a12, 0, 0.44, 0.16], [kou(0.24, 1), 0xffc21f, 0, 0.44, 0.48], [kv(0.2, 0.05, 0.05), CERNA, -0.13, 0.6, 0.62, 0, 0, -0.45], [kv(0.2, 0.05, 0.05), CERNA, 0.13, 0.6, 0.62, 0, 0, 0.45], ...oci(0.5, 0.63, 0.1, 0.13), ...tykadla(0.56, 0.5)], nohy: [3, 0.18, 0.08, CERNA], kridla: { b: 0xfff0c2, d: 0.95, s: 0.3, y: 0.62, z: 0.02 } },
  rohac: { telo: [[new T.SphereGeometry(0.5, 12, 7, 0, 6.29, 0, Math.PI / 2), 0x5b2a86, 0, 0.18, -0.2, 0, 0, 0, 0.95, 0.95, 1.3], [kv(0.035, 0.03, 1.15), 0x2c1145, 0, 0.64, -0.24], [kou(0.33, 1), 0x43206a, 0, 0.36, 0.42, 0, 0, 0, 1.25, 0.9, 0.7], [kou(0.22, 1), 0x2c1145, 0, 0.36, 0.68], ...[-1, 1].flatMap((s) => [[val(0.05, 0.07, 0.5, 6), 0x2c1145, s * 0.24, 0.42, 0.98, 1.35, 0, s * -0.5], [val(0.03, 0.05, 0.36, 6), 0x2c1145, s * 0.26, 0.46, 1.28, 1.4, 0, s * 0.65], [kuz(0.05, 0.16, 5), 0x2c1145, s * 0.2, 0.44, 1.05, 0, 0, s * 1.4]]), ...oci(0.48, 0.84, 0.085, 0.13), [kuz(0.16, 0.2, 5), 0xffc53d, 0, 0.72, 0.42], [kuz(0.08, 0.2, 4), 0xffc53d, -0.14, 0.72, 0.42], [kuz(0.08, 0.2, 4), 0xffc53d, 0.14, 0.72, 0.42]], nohy: [3, 0.34, 0.3, 0x2c1145] },
};
const MAX = 160;

/** Díly křídla: buď průsvitný ovál, nebo vlastní malované. */
const dilyKridla = (K, s) => K.dily ? K.dily(s) : [[new T.CircleGeometry(1, 10), K.b, s * K.d * 0.5, 0, 0, -Math.PI / 2, 0, 0, K.d * 0.52, K.s, 1]];
const dilyNohou = (D, l) => D.nohyDily ? D.nohyDily(l) : nohy(...D.nohy, l);
/** Koule, kterou tlačí hovnivál: uválená ze všeho, co na stole našel. */
const dilyKoule = () => [[kou(0.6, 2), 0xc98f4a], ...Array.from({ length: 22 }, (_, i) => { const y = 1 - (i + 0.5) / 11, r = Math.sqrt(1 - y * y), u = i * 2.4; return [kou(0.13 + (i % 3) * 0.03, 0), [0xf0c27a, 0xb5713c, 0xfff6ea, 0xe0a95a, 0xd9486e, 0xf0c27a][i % 6], Math.cos(u) * r * 0.55, y * 0.55, Math.sin(u) * r * 0.55]; })];

export function vytvorHmyz(scena, kamera) {
  const o = new T.Object3D(), c = new T.Color(), d = {}, lak = lakBarvy({ roughness: 0.5 }), kridloM = new T.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.6, side: T.DoubleSide, roughness: 0.2, depthWrite: false }), malovaneM = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.8 });
  const inst = (g, m, stin = true) => { const i = new T.InstancedMesh(g, m, MAX); i.frustumCulled = false; i.castShadow = stin; i.count = 0; i.instanceMatrix.setUsage(T.DynamicDrawUsage); scena.add(i); return i; };
  for (const [k, D] of Object.entries(DRUHY)) {
    d[k] = { telo: inst(slij(D.telo), lak), nohy: D.nohy || D.nohyDily ? [0, 1].map((l) => inst(slij(dilyNohou(D, l)), lak, false)) : null, kridla: null, z: D.kridla?.z ?? 0, y: D.kridla?.y ?? 0, mav: D.kridla?.rychlost ?? 75, rozmach: D.kridla?.rozmach ?? 0.7 };
    if (D.kridla) d[k].kridla = [-1, 1].map((s) => inst(slij(dilyKridla(D.kridla, s)), D.kridla.dily ? malovaneM : kridloM, false));
    c.set(0xffffff); for (const i of [d[k].telo, ...(d[k].nohy ?? [])]) for (let n = 0; n < MAX; n++) i.setColorAt(n, c);
  }
  const drobek = inst(slij([[kv(0.5, 0.26, 0.4), 0xf7dfae], [kv(0.52, 0.09, 0.42), 0xd9486e, 0, 0.02, 0], [kv(0.52, 0.1, 0.42), 0xfff4e6, 0, 0.17, 0], [kou(0.1, 1), 0xe5484d, 0, 0.28, 0]]), lak);
  const koule = inst(slij(dilyKoule()), lak);
  const stit = inst(new T.IcosahedronGeometry(0.72, 1), new T.MeshBasicMaterial({ color: 0x7fd4ff, transparent: true, opacity: 0.2, depthWrite: false }), false), kostka = inst(new T.BoxGeometry(1.25, 1.05, 1.35), new T.MeshStandardMaterial({ color: 0xbfeaff, transparent: true, opacity: 0.5, roughness: 0.05 }), false);
  const lista = (b, r) => { const m = inst(new T.PlaneGeometry(1, 1).translate(0.5, 0, 0), new T.MeshBasicMaterial({ color: b, depthTest: false, transparent: true, toneMapped: false }), false); m.renderOrder = r; for (let n = 0; n < MAX; n++) m.setColorAt(n, c.set(0xffffff)); return m; }, pod = lista(0x14213a, 20), nad = lista(0xffffff, 21);
  const vpravo = new T.Vector3();

  return {
    krok(h, cas, vyska) {
      const n = {}; let nd = 0, ns = 0, nk = 0, nl = 0, no = 0;
      kamera.updateMatrixWorld(); vpravo.setFromMatrixColumn(kamera.matrixWorld, 0);
      const M = (m, i) => { o.updateMatrix(); m.setMatrixAt(i, o.matrix); };
      for (const e of h.hmyz) {
        const D = d[e.druh], i = n[e.druh] ?? 0; if (i >= MAX) continue; n[e.druh] = i + 1;
        const v = e.T.vel * 1.38, let_ = e.T.let, sk = e.T.skace && e.zmraz <= 0 ? Math.abs(Math.sin(e.faze * 0.55)) * 0.9 : 0, y = (let_ ? vyska + Math.sin(cas * 3 + e.id) * 0.16 : 0.06) + sk, krok = e.zmraz > 0 ? 0 : Math.sin(e.faze * 2.2), hou = e.zasah < 0.1 ? 1.12 : 1;
        o.rotation.set(sk ? Math.cos(e.faze * 0.55) * -0.35 : let_ ? 0.12 : 0, e.smer + (let_ ? 0 : krok * 0.05), let_ ? Math.sin(cas * 5 + e.id) * 0.08 : krok * 0.045, 'YXZ'); o.position.set(e.x, y + (let_ ? 0 : Math.abs(krok) * 0.04 * v), e.z); o.scale.set(v * hou, v * (2 - hou) * (e.druh === 'housenka' ? 1 + krok * 0.09 : 1), v * hou * (e.druh === 'snek' ? 1 + krok * 0.07 : 1)); M(D.telo, i);
        c.set(e.zmraz > 0 ? 0x9fdcff : e.zasah < 0.07 ? 0xffb0a0 : e.hori > 0 ? 0xff9a5a : e.zpomal > 0 ? 0xb5dcff : 0xffffff); if (e.zasah < 0.07) c.multiplyScalar(1.9); D.telo.setColorAt(i, c);
        const ry = o.rotation.y;
        if (D.nohy) for (const l of [0, 1]) { o.rotation.y = ry + (let_ ? 0 : (l ? 1 : -1) * krok * 0.24); o.position.y = y; M(D.nohy[l], i); }
        if (D.kridla) for (const l of [0, 1]) { o.rotation.set(0, e.smer, (l ? 1 : -1) * (0.2 + Math.sin(cas * D.mav + e.id) * D.rozmach), 'YXZ'); o.scale.setScalar(v); o.position.set(e.x + Math.sin(e.smer) * D.z * v, y + D.y * v, e.z + Math.cos(e.smer) * D.z * v); M(D.kridla[l], i); }
        if (e.nese && nd < MAX) { o.rotation.set(0, e.smer, krok * 0.1); o.scale.setScalar(0.9 + e.nese * 0.14); o.position.set(e.x, y + (let_ ? -0.22 : 0.62 * v + 0.22), e.z); M(drobek, nd++); }
        if (e.koule > 0 && no < MAX) { const k = v * (0.68 + 0.32 * e.koule / e.kouleMax); o.rotation.set(e.faze * 0.42, e.smer, 0, 'YXZ'); o.scale.setScalar(k * (e.zasah < 0.08 ? 1.08 : 1)); o.position.set(e.x + Math.sin(e.smer) * (0.62 * v + 0.55 * k), 0.06 + 0.62 * k, e.z + Math.cos(e.smer) * (0.62 * v + 0.55 * k)); M(koule, no++); }
        if (e.stit > 0 && ns < MAX) { o.rotation.set(0, cas, 0); o.scale.setScalar(v * (0.9 + 0.25 * (e.stit / e.stitMax))); o.position.set(e.x, y + 0.35 * v, e.z); M(stit, ns++); }
        if (e.zmraz > 0 && nk < MAX) { o.rotation.set(0, e.smer, 0); o.scale.setScalar(v); o.position.set(e.x, y + 0.42 * v, e.z); M(kostka, nk++); }
        if ((e.hp < e.max || e.T.sef) && nl < MAX) {
          const s = e.T.sef ? 2.2 : 0.95, t = Math.max(0, e.hp / e.max), yy = y + 1.05 * v + (e.nese ? 0.45 : 0.1); o.quaternion.copy(kamera.quaternion);
          o.position.set(e.x - vpravo.x * (s / 2 + 0.05), yy, e.z - vpravo.z * (s / 2 + 0.05)); o.scale.set(s + 0.1, 0.24, 1); M(pod, nl); o.position.set(e.x - vpravo.x * s / 2, yy, e.z - vpravo.z * s / 2); o.scale.set(Math.max(0.001, s * t), 0.14, 1); M(nad, nl); nad.setColorAt(nl, c.setHSL(0.02 + t * 0.32, 0.85, 0.52)); nl++;
        }
      }
      for (const [k, D] of Object.entries(d)) for (const m of [D.telo, ...(D.nohy ?? []), ...(D.kridla ?? [])]) { m.count = n[k] ?? 0; m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
      for (const [m, p] of [[drobek, nd], [koule, no], [stit, ns], [kostka, nk], [pod, nl], [nad, nl]]) { m.count = p; m.visible = p > 0; m.instanceMatrix.needsUpdate = true; } nad.instanceColor.needsUpdate = true;
    },
    /** Statický model jednoho druhu (encyklopedie, ohlášení vlny). */
    model(druh) { const D = DRUHY[druh], g = new T.Group(), m = new T.Mesh(slij([...D.telo, ...(D.nohy || D.nohyDily ? [...dilyNohou(D, 0), ...dilyNohou(D, 1)] : [])]), lak); g.add(m); if (druh === 'hovnival') { const k = new T.Mesh(slij(dilyKoule()), lak); k.position.set(0, 0.62, 1.14); g.add(k); } if (D.kridla) for (const s of [-1, 1]) { const k = new T.Mesh(slij(dilyKridla(D.kridla, s)), D.kridla.dily ? malovaneM : kridloM); k.position.set(0, D.kridla.y, D.kridla.z); k.rotation.z = s * 0.35; g.add(k); } return g; },
  };
}
