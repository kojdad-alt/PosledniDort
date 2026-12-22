import test from 'node:test';
import assert from 'node:assert/strict';
import { zlepsi, odemcena, nasledujici, predchozi, VLN_K_ODEMCENI } from '../src/jadro/kampan.js';
import { MAPY } from '../src/data/mapy.js';
import { PROSTRENI, prostreniMapy } from '../src/data/prostreni.js';
import cs from '../src/texty/cs.js'; import en from '../src/texty/en.js';

const z = (zaznamy) => (m, o) => zaznamy[m + '.' + o] ?? null, [prvni, druha] = MAPY.map((m) => m.id);

test('první mapa je otevřená, další až po výhře nebo 15 přežitých vlnách na jakékoli obtížnosti', () => {
  assert.ok(odemcena(prvni, z({}))); assert.equal(odemcena(druha, z({})), false); assert.equal(odemcena('neznama', z({})), false);
  assert.equal(odemcena(druha, z({ [prvni + '.tezka']: { vlna: 15, prezito: VLN_K_ODEMCENI - 1, hvezdy: 0 } })), false);
  assert.ok(odemcena(druha, z({ [prvni + '.lehka']: { vlna: 15, prezito: VLN_K_ODEMCENI, hvezdy: 0 } })));
  assert.ok(odemcena(druha, z({ [prvni + '.stredni']: { vlna: 25, prezito: 25, hvezdy: 1 } })));
});
test('rekordy z první verze platí dál', () => {
  assert.ok(odemcena(druha, z({ [prvni + '.stredni']: { vlna: 25, hvezdy: 2 } })));
  assert.ok(odemcena(druha, z({ [prvni + '.stredni']: { vlna: 16, hvezdy: 0 } })));
  assert.equal(odemcena(druha, z({ [prvni + '.stredni']: { vlna: 15, hvezdy: 0 } })), false, 'v 15. vlně prohrál, přežil 14');
});
test('rekord se jen zlepšuje', () => {
  const a = zlepsi(null, { vlna: 7, prezito: 6 }); assert.deepEqual(a, { vlna: 7, prezito: 6, hvezdy: 0 });
  assert.equal(zlepsi(a, { vlna: 5, prezito: 5 }), null);
  assert.deepEqual(zlepsi(a, { vlna: 7, prezito: 7 }), { vlna: 7, prezito: 7, hvezdy: 0 });
  assert.deepEqual(zlepsi({ vlna: 30, prezito: 29, hvezdy: 1 }, { vlna: 25, prezito: 25, hvezdy: 3 }), { vlna: 30, prezito: 29, hvezdy: 3 });
});
test('pořadí map na sebe navazuje a každá má prostření i texty', () => {
  assert.equal(predchozi(prvni), null); assert.equal(nasledujici(MAPY.at(-1).id), null);
  MAPY.forEach((m, i) => {
    assert.equal(nasledujici(m.id), MAPY[i + 1]?.id ?? null);
    assert.equal(prostreniMapy(m), PROSTRENI[m.prostreno ?? m.id], m.id);
    for (const T of [cs, en]) for (const k of ['mapa_', 'pm_']) assert.ok(T[k + m.id], k + m.id);
  });
});
