import test from 'node:test';
import assert from 'node:assert/strict';
import { vytvorMapu } from '../src/jadro/mapa.js';
import { novaHra, postav, vylepsi, pustVlnu, krok } from '../src/jadro/hra.js';
import { novyNavod, krokNavodu, nejlepsiMisto, DOSAH_PRVNI } from '../src/jadro/navod.js';
import { MAPY } from '../src/data/mapy.js';
import { pouzijTrik } from '../src/jadro/triky.js';

const zacatek = () => { const mapa = vytvorMapu(MAPY[0]), h = novaHra(mapa, { obtiznost: 'lehka' }); return { h, n: novyNavod(), s: { h, vyber: null, vez: null }, misto: nejlepsiMisto(mapa, DOSAH_PRVNI) }; };
const co = ({ n, s }, dt = 1 / 60) => krokNavodu(n, s, dt)?.id ?? null;

test('návod vede od výběru věže přes stavbu a vlnu k vylepšení a pak skončí', () => {
  const Z = zacatek(), { h, n, s, misto } = Z; assert.equal(co(Z), 'vez'); s.vyber = 'peprenka'; assert.equal(co(Z), 'misto'); s.vyber = null; assert.equal(co(Z), 'vez', 'zrušený výběr se vrátí o krok');
  assert.ok(postav(h, 'peprenka', misto.s, misto.r)); assert.equal(co(Z), 'vlna'); h.cukr = 5000; for (const [a, b] of [[8, 6], [8, 5], [7, 5], [9, 6]]) postav(h, 'peprenka', a, b);
  pustVlnu(h); const videl = new Set(); for (let i = 0; i < 60 * 200 && h.stav === 'vlna'; i++) { krok(h); videl.add(co(Z)); } assert.ok(!videl.has('vylepsi'));
  for (let i = 0; i < 60 * 14 && co(Z) !== 'vezNaStole'; i++); assert.equal(co(Z), 'vezNaStole'); s.vez = h.veze[0]; assert.equal(co(Z), 'vylepsi'); vylepsi(h, h.veze[0]); assert.equal(co(Z), null, 'na trik se čeká do další vlny');
  h.veze.length = 1; pustVlnu(h); let i = 0; while (co(Z) !== 'trik' && i++ < 60 * 40) krok(h); assert.equal(co(Z), 'trik'); s.miri = 'valecek'; const u = krokNavodu(n, s, 0); assert.equal(u.id, 'trikKam');
  assert.ok(pouzijTrik(h, 'valecek', u.cil.x, u.cil.z), 'kam návod ukazuje, tam trik jde'); s.miri = null; assert.match(co(Z), /^(konec|kradez)/);
  h.hmyz.length = 0; for (let i = 0; i < 60 * 20; i++) co(Z); assert.ok(n.konec); assert.equal(co(Z), null);
});
test('první krádež návod vysvětlí a míří na zloděje, dokud běží', () => {
  const Z = zacatek(), { h } = Z; pustVlnu(h); let i = 0; while (!h.hmyz.some((e) => e.nese) && i++ < 60 * 120) { krok(h); co(Z); }
  const u = krokNavodu(Z.n, Z.s, 0.1), z = Z.n.zlodej; assert.equal(u.id, 'kradez'); assert.deepEqual(u.cil, { x: z.x, z: z.z });
  h.hmyz = h.hmyz.filter((e) => e !== z); h.stat.vraceno = 1; assert.equal(co(Z), 'vraceno'); for (let k = 0; k < 400; k++) co(Z); assert.notEqual(co(Z), 'vraceno'); assert.notEqual(co(Z), 'kradez');
});
test('past ani lednička za první věž neplatí a trik se nenutí tomu, kdo ho už použil', () => {
  const Z = zacatek(), { h, s } = Z; s.vyber = 'med'; assert.equal(co(Z), 'vez'); s.vyber = 'lednice'; assert.equal(co(Z), 'vez'); s.vyber = null; h.cukr = 1000; assert.ok(postav(h, 'lednice', 5, 5)); assert.equal(co(Z), 'vez'); assert.ok(postav(h, 'zmrzlina', 5, 7)); assert.equal(co(Z), 'vlna');
  h.triky.pouzito = 1; h.vlna = 1; pustVlnu(h); for (let i = 0; i < 60 * 12; i++) { krok(h); assert.notEqual(co(Z), 'trik'); }
});
test('kdo návod nepotřebuje a hraje si po svém, toho návod nechá být', () => {
  const Z = zacatek(), { h } = Z; h.vlna = 5; h.stav = 'vlna'; assert.match(co(Z), /^konec/); for (let k = 0; k < 600; k++) co(Z); assert.ok(Z.n.konec);
});
test('na každé mapě se najde rozumné místo pro první věž', () => { for (const def of MAPY) { const m = vytvorMapu(def), p = nejlepsiMisto(m, DOSAH_PRVNI); assert.ok(p && m.volne(p.s, p.r), def.id); } });
