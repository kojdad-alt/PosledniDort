// Kuchyně za světla: dlaždice, koberec, přisunuté židle, snídaňové drobnosti na kraji desky a zvědavý kocour.
import { sit, kv, val, kou, soustruh } from '../tvary.js';
import { PODLAHA, presun, dekorace, podlaha, zidle, pribor, sklenice, varecka } from './spolecne.js';
import { kocka } from './kocka.js';

function dlazdice(x, n) {
  const p = n / 2; x.fillStyle = '#b9a58c'; x.fillRect(0, 0, n, n);
  for (const [s, r] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { x.fillStyle = (s + r) % 2 ? '#c4946d' : '#e6d5b8'; x.beginPath(); x.roundRect(s * p + 3, r * p + 3, p - 6, p - 6, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.14)'; x.fillRect(s * p + 9, r * p + 9, p - 40, 9); }
}
export function kuchyn(k, { sir, hl }) {
  podlaha(k, dlazdice, 15);
  const X = sir / 2 + 2.5, Z = hl / 2 + 2.5, Zi = () => zidle(0xb06a3b, 0x8a4d28, 0xd9483f);
  k.add(dekorace([
    [kv(sir + 26, 0.3, hl + 20), 0x2f5f8f, 0, PODLAHA + 0.15, 0], [kv(sir + 23, 0.34, hl + 17), 0xf3ead6, 0, PODLAHA + 0.16, 0], [kv(sir + 21.6, 0.38, hl + 15.6), 0x3d78b0, 0, PODLAHA + 0.17, 0],
    ...presun(Zi(), -X - 0.8, PODLAHA, 5.5, Math.PI / 2 + 0.06), ...presun(Zi(), X + 0.8, PODLAHA, -5, -Math.PI / 2 - 0.05), ...presun(Zi(), -13, PODLAHA, -Z + 0.9, 0.04), ...presun(Zi(), 14, PODLAHA, -Z + 0.9, -0.06),
    // miska pro kocoura
    [soustruh([[0, 0], [2, 0], [2.4, 1], [2, 1], [1.7, 0.4], [0, 0.4]], 16), 0x3d9ad1, X + 10, PODLAHA + 0.3, 9], [kou(1.4, 1), 0x8a5229, X + 10, PODLAHA + 0.9, 9, 0, 0, 0, 1, 0.3, 1],
  ]));
  const kraj = -0.05, zeb = Z - 1.2;
  k.add(sit([
    ...presun(pribor(0xf4f0e4, 0xd9483f), -15, kraj, zeb, 0.05), ...presun(varecka(0xe3b77a), 16.5, kraj, -zeb, 0.12), ...presun(sklenice(0xc21f3a, 0xf4ead8, 0xfffaf0), X - 1.25, kraj, -7.4), ...presun(sklenice(0xf0a01e, 0x2f9e44, 0xfffaf0), X - 1.35, kraj, -5.1, 0, 0.86),
    // noviny a lžička
    ...presun([[kv(2.1, 0.1, 3), 0xe9e6dc, 0, 0.06, 0], [kv(1.7, 0.02, 0.34), 0x3a3f4a, 0, 0.12, -1.1], ...[0, 1, 2, 3, 4].map((i) => [kv(0.75, 0.02, 0.09), 0x8d919b, -0.45, 0.12, -0.6 + i * 0.3]), [kv(0.75, 0.02, 1.1), 0x9fb3c8, 0.45, 0.12, 0]], -X + 1.25, kraj, 6.6, 0.08),
    [val(0.07, 0.07, 1.6, 5), 0xc9d2dd, X - 1.2, 0.05, 9.5, Math.PI / 2, 0, 0.3], [kou(0.3, 1), 0xc9d2dd, X - 1.45, 0.07, 8.6, 0, 0.3, 0, 0.8, 0.3, 1.3],
  ]));
  const mour = kocka(); mour.koren.position.set(1.5, -0.05, -Z + 0.5); k.add(mour.koren);
  return { krok(cas, h) { mour.krok(cas, h.hmyz[0]); } };
}
