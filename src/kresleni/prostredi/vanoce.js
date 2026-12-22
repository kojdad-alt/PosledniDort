// Štědrý večer: potemnělý pokoj, svítící stromek s dárky, světýlka kolem ubrusu, svíčky na stole a kocour v čepici.
import * as T from '../../../vendor/three.min.js';
import { sit, kv, val, kou, kuz, soustruh } from '../tvary.js';
import { nahoda } from '../../jadro/matika.js';
import { PODLAHA, presun, dekorace, podlaha, zidle } from './spolecne.js';
import { plaminky, zarovicky } from './svetylka.js';
import { kocka } from './kocka.js';

const SVETLA = [0xff4a4a, 0xffd257, 0x4fd07a, 0x5aa8ff, 0xff7fd0];
function prkna(x, n) {
  const s = n / 5, r = nahoda(4); for (let i = 0; i < 5; i++) { x.fillStyle = ['#6b4029', '#744730', '#623a25', '#6f432c', '#5d3622'][i]; x.fillRect(0, i * s, n, s); x.strokeStyle = 'rgba(30,14,6,.35)'; x.lineWidth = 1.5; for (let j = 0; j < 4; j++) { const y = i * s + 6 + r() * (s - 12); x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(n * 0.3, y + 5, n * 0.6, y - 5, n, y); x.stroke(); } x.fillStyle = 'rgba(20,8,4,.6)'; x.fillRect(0, i * s, n, 2.5); x.fillRect(((i * 97) % n), i * s, 2.5, s); }
}
/** Smrček stojící na podlaze; vrací díly a místa pro žárovičky. */
function stromek(x, z) {
  const d = [[val(1, 1.2, 4, 8), 0x4a2c18, x, PODLAHA + 2, z], [soustruh([[0, 0], [2.4, 0], [2.8, 2.6], [0, 2.6]], 12), 0xb3262e, x, PODLAHA, z]], sv = [];
  for (let i = 0; i < 6; i++) { const r = 8.4 - i * 1.32, y = PODLAHA + 5.4 + i * 3.5; d.push([kuz(r, 5.6, 9), i % 2 ? 0x2a7a48 : 0x216a3d, x, y, z, 0, i * 0.5, 0], [kuz(r * 0.93, 1, 9), 0x174f2d, x, y - 2.6, z, Math.PI, i * 0.5, 0]); for (let j = 0; j < 9 - i; j++) { const a = (j / (9 - i)) * 6.283 + i * 0.7; sv.push([x + Math.sin(a) * r * 0.86, y - 1.9, z + Math.cos(a) * r * 0.86]); if (j % 2) d.push([kou(0.62, 1), [0xd7263d, 0xe3b34c, 0xeaf2ff][(i + j) % 3], x + Math.sin(a + 0.35) * r * 0.74, y - 1.5, z + Math.cos(a + 0.35) * r * 0.74]); } }
  d.push([kou(1.1, 0), 0xffd257, x, PODLAHA + 26.4, z]); return { d, sv };
}
const darek = (a, b, s, v, h) => [[kv(s, v, h), a, 0, v / 2, 0], [kv(s * 0.16, v + 0.1, h + 0.1), b, 0, v / 2, 0], [kv(s + 0.1, v + 0.1, h * 0.16), b, 0, v / 2, 0], ...[-1, 1].map((q) => [new T.TorusGeometry(s * 0.17, s * 0.05, 6, 12), b, q * s * 0.17, v + s * 0.15, 0, 0.4, 0, q * 0.5])];
const vetvicka = (n = 7) => [[val(0.06, 0.09, n * 0.42, 5), 0x5a3a20, 0, 0.14, 0, 0, 0, Math.PI / 2], ...Array.from({ length: n * 2 }, (_, i) => [kuz(0.17, 0.95, 4), i % 3 ? 0x2a7a48 : 0x3a9258, (i / (n * 2) - 0.5) * n * 0.42, 0.18, (i % 2 ? 1 : -1) * 0.36, (i % 2 ? 1 : -1) * 1.25, 0, 0.5]), [kou(0.36, 1), 0x7a4a28, n * 0.1, 0.34, 0.1, 0, 0, 0, 1.5, 1, 1], [kou(0.15, 1), 0xd7263d, -n * 0.08, 0.36, 0.05], [kou(0.15, 1), 0xd7263d, -n * 0.08 + 0.26, 0.34, -0.1]];
const lizatko = () => [...Array.from({ length: 7 }, (_, i) => [val(0.13, 0.13, 0.3, 7), i % 2 ? 0xffffff : 0xd7263d, i * 0.3, 0.14, 0, 0, 0, Math.PI / 2]), ...Array.from({ length: 6 }, (_, i) => [val(0.13, 0.13, 0.27, 7), i % 2 ? 0xd7263d : 0xffffff, 1.95 + Math.sin(i * 0.55) * 0.42, 0.14, -0.42 + Math.cos(i * 0.55) * 0.42, 0, i * 0.55, Math.PI / 2])];

export function vanoce(k, { sir, hl, mapa }) {
  podlaha(k, prkna, 18); const X = sir / 2 + 2.5, Z = hl / 2 + 2.5, Zi = () => zidle(0x7a4527, 0x5a3019, 0xb3262e), S = stromek(X + 9.5, -9.5);
  k.add(dekorace([
    [val(X + 9, X + 9, 0.3, 40), 0x7d1f27, 0, PODLAHA + 0.15, 0, 0, 0, 0, 1, 1, 0.74], [val(X + 7.6, X + 7.6, 0.34, 40), 0xc9a25a, 0, PODLAHA + 0.17, 0, 0, 0, 0, 1, 1, 0.72], [val(X + 7, X + 7, 0.38, 40), 0x8e2a30, 0, PODLAHA + 0.19, 0, 0, 0, 0, 1, 1, 0.715],
    ...presun(Zi(), -X - 0.8, PODLAHA, 4, Math.PI / 2), ...presun(Zi(), X + 0.8, PODLAHA, 7, -Math.PI / 2), ...presun(Zi(), -12, PODLAHA, -Z + 0.9), ...presun(Zi(), 10.5, PODLAHA, -Z + 0.9), ...S.d,
    ...presun(darek(0x2f7dc0, 0xffffff, 5, 3.6, 4.4), X + 9, PODLAHA, 0.5, 0.3), ...presun(darek(0xd7263d, 0xe3b34c, 4, 5, 4), X + 14, PODLAHA, 1.5, -0.3), ...presun(darek(0x3aa35c, 0xffffff, 5.4, 2.6, 4), X + 11, PODLAHA, 5.4, 0.8), ...presun(darek(0xe3b34c, 0xb3262e, 4.6, 3.4, 4.6), -X - 9.5, PODLAHA, -6, 0.5),
  ]));
  k.add(sit([...presun(vetvicka(9), -12, 0, Z - 1.3, 0.06), ...presun(vetvicka(8), 15.5, 0, Z - 1.2, 2.9), ...presun(vetvicka(8), -X + 1.3, 0, 7.5, 1.5), ...presun(vetvicka(9), 7.5, 0, -Z + 1.2, 0.05), ...presun(lizatko(), -19.5, 0, Z - 1.1, 0.12), ...presun(lizatko(), X - 1.2, 0, 4, 1.4),
    // svitky skořice a oříšky
    ...[0, 1, 2].map((i) => [val(0.17, 0.17, 2, 7), 0x8a4d28, -17.5, 0.16 + (i === 2 ? 0.26 : 0), -Z + 1 + (i - 0.5) * (i === 2 ? 0.05 : 0.36), 0, 0.12, Math.PI / 2]), ...[[0, 0], [0.7, 0.4], [-0.4, 0.75]].map(([a, b]) => [kou(0.36, 1), 0xb07a45, X - 1.3 + a * 0.5, 0.28, -3 + b, 0, a, 0, 1, 0.9, 0.85])]));
  // řetěz světýlek po okraji ubrusu
  const lem = [], a = sir / 2 + 0.55, b = hl / 2 + 0.55, vchod = mapa.cesty[0].body[0]; for (let i = -a; i <= a; i += 1.55) lem.push([i, 0.2, -b], [i, 0.2, b]); for (let i = -b + 1.5; i < b - 0.8; i += 1.55) for (const s of [-1, 1]) lem.push([s * a, 0.2, i]);
  const L = lem.filter(([x, , z]) => Math.hypot(x - vchod[0], z - vchod[1]) > 2.6).sort((p, q) => Math.atan2(p[2], p[0]) - Math.atan2(q[2], q[0]));
  const retez = zarovicky(k, L, SVETLA, 0.2), strom = zarovicky(k, S.sv, SVETLA, 0.42);
  // plamínky sedí na knotech svíček a věnce z definice mapy, první tři i opravdu svítí
  const kde = []; for (const [s, r, vel, druh] of mapa.def.prekazky) { const p = mapa.stred(s, r); if (druh === 'svicka') kde.unshift([p.x, 1.62, p.z, 1]); if (druh === 'venec') for (let i = 0; i < 4; i++) kde.push([p.x + Math.sin(i * 1.571 + 0.785) * vel * 0.8, vel * (0.3 + 0.95 - i * 0.14) + 0.05, p.z + Math.cos(i * 1.571 + 0.785) * vel * 0.8, 0.72]); }
  const ohne = plaminky(k, kde, { svetel: 3, sila: 27, dosah: 15 });
  const mour = kocka({ cepice: presun([[val(1.02, 1.08, 0.42, 12), 0xfdfcf6, 0, 0, 0], [kuz(0.95, 1.9, 12), 0xd7263d, 0.12, 0.95, 0, 0, 0, -0.16], [kou(0.32, 1), 0xfdfcf6, 0.34, 1.9, 0]], 0.1, 1.18, 0) }); mour.koren.position.set(-1.5, -0.05, -Z + 0.5); k.add(mour.koren);
  return { krok(cas, h) { mour.krok(cas, h.hmyz[0]); retez.krok(cas); strom.krok(cas * 0.7); ohne.krok(cas); } };
}
