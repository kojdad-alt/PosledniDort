// Souhry: každá se má dít jen s oběma polovinami a opravdu něco přidat.
import test from 'node:test';
import assert from 'node:assert/strict';
import { vytvorMapu } from '../src/jadro/mapa.js';
import { novaHra, postav, vylepsi, pustVlnu, krok } from '../src/jadro/hra.js';
import { pouzijTrik } from '../src/jadro/triky.js';
import { SOUHRY, souhryVeze, partak } from '../src/data/souhry.js';
import { VEZE } from '../src/data/veze.js';
import { TRIKY } from '../src/data/triky.js';
import { MAPY } from '../src/data/mapy.js';
import cs from '../src/texty/cs.js'; import en from '../src/texty/en.js';

const mapa = vytvorMapu(MAPY[0]);
/** Odehraje vlnu s danými věžemi [typ, sloupec, řádek, volba] a vrátí hru. */
function odehraj(veze, vlna = 3, sek = 25, kazdy = () => {}) {
  const h = novaHra(mapa); h.cukr = 1e6; h.vlna = vlna;
  for (const [typ, s, r, volba] of veze) { const v = postav(h, typ, s, r); assert.ok(v, `${typ} na ${s},${r}`); if (volba) { vylepsi(h, v); vylepsi(h, v); assert.ok(vylepsi(h, v, volba)); } }
  pustVlnu(h); for (let i = 0; i < sek * 60; i++) { kazdy(h, i); krok(h); h.udalosti = h.udalosti.filter((u) => u.typ === 'souhra'); }
  return h;
}

test('každá souhra má dvě poloviny, texty a věž umí ukázat parťáka', () => {
  for (const [id, S] of Object.entries(SOUHRY)) {
    assert.equal(S.kdo.length, 2, id); for (const k of S.kdo) { assert.ok(VEZE[k] || TRIKY[k], k); if (VEZE[k]) { assert.ok(souhryVeze(k).includes(id)); assert.notEqual(partak(id, k), k); } }
    for (const T of [cs, en]) assert.ok(T['z_' + id] && T['pz_' + id], id);
  }
  for (const typ of Object.keys(VEZE)) assert.ok(souhryVeze(typ).length, `${typ} nemá s kým hrát`);
});

const DVOJICE = {
  rozbiti: [[['zmrzlina', 5, 5, 'mrazak'], ['toustovac', 8, 5]], 15, 40],
  karamelizace: [[['med', 6, 5], ['horak', 5, 6]], 3, 30],
  praskani: [[['popkorn', 8, 6], ['horak', 5, 5]], 3, 40],
  kychnuti: [[['peprenka', 5, 5], ['mixer', 7, 5]], 3, 40],
  jiskry: [[['placacka', 8, 5, 'elektro'], ['zmrzlina', 4, 5]], 17, 30],
  vychlazena: [[['zmrzlina', 5, 5], ['lednice', 5, 6]], 3, 30],
};
for (const [id, [veze, vlna, sek]] of Object.entries(DVOJICE)) test(`souhra ${id} nastane jen s oběma věžemi`, () => {
  assert.ok(odehraj(veze, vlna, sek).souhry[id]?.kolik > 0, 'spolu'); for (const v of veze) assert.equal(odehraj([v], vlna, sek).souhry[id], undefined, `samotná ${v[0]}`);
});

test('mléko a zmrzlina na chvíli zmrazí', () => {
  let zmrzly = 0; const h = odehraj([['zmrzlina', 5, 5]], 2, 25, (h) => { const e = h.hmyz.find((x) => !x.T.let && x.d > 8); if (e && h.triky.ceka.mleko <= 0) pouzijTrik(h, 'mleko', e.x, e.z); zmrzly += h.hmyz.filter((x) => x.zmraz > 0).length; });
  assert.ok(h.souhry.koktejl.kolik > 0); assert.ok(zmrzly > 0); assert.equal(odehraj([['zmrzlina', 5, 5]], 2, 25).souhry.koktejl, undefined);
});

test('karamelizace opravdu přidá sílu', () => {
  const zvlast = odehraj([['med', 2, 3], ['horak', 5, 6]], 3, 35), spolu = odehraj([['med', 6, 5], ['horak', 5, 6]], 3, 35), H = (h) => h.veze[1].dmg;
  assert.ok(H(spolu) > H(zvlast) * 1.15, `${H(spolu)} proti ${H(zvlast)}`);
});
