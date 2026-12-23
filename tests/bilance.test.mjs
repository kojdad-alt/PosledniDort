import test from 'node:test';
import assert from 'node:assert/strict';
import { zapamatuj, rozdil } from '../src/jadro/bilance.js';

test('souhrn vlny počítá jen to, co se stalo v téhle vlně', () => {
  const h = { stat: { zabito: 10, vraceno: 1, vydelano: 50 }, ztraceno: 2, veze: [{ id: 1, typ: 'peprenka', volba: null, zabito: 9 }, { id: 2, typ: 'mixer', volba: null, zabito: 1 }] }, p = zapamatuj(h);
  h.stat = { zabito: 17, vraceno: 1, vydelano: 80 }; h.ztraceno = 3; h.veze[0].zabito = 11; h.veze[1].zabito = 4; h.veze.push({ id: 3, typ: 'horak', volba: 'modry', zabito: 2 });
  assert.deepEqual(rozdil(p, h), { zabito: 7, vraceno: 0, ztraceno: 1, cukr: 30, nej: { typ: 'mixer', volba: null, n: 3 } });
});
