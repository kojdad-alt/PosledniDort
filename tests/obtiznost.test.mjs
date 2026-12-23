// Vyvážení: každou mapu musí jít dohrát a obtížnosti se musí poznat. Přesná čísla měří nastroje/obtiznost.mjs.
import test from 'node:test'; import assert from 'node:assert/strict';
import { vytvorMapu } from '../src/jadro/mapa.js'; import { novaHra } from '../src/jadro/hra.js'; import { odehraj } from '../src/jadro/robot.js'; import { MAPY } from '../src/data/mapy.js';

const hraj = (def, obtiznost, um, seminko = 1) => odehraj(novaHra(vytvorMapu(def), { obtiznost, seminko }), um, 25, seminko);

for (const def of MAPY) test(`mapu ${def.id} vyhraje na lehkou i průměrný robot a na těžkou neprojde bez ztráty`, () => {
  const l = hraj(def, 'lehka', 0.6), t = hraj(def, 'tezka', 0.95);
  assert.notEqual(l.stav, 'konec', `na lehkou prohrál ve vlně ${l.vlna}`);
  assert.ok(t.vlna >= 12, `těžká končí moc brzy, už ve vlně ${t.vlna}`); assert.ok(t.ztraceno >= 10, `těžká je moc snadná, ztratilo se jen ${t.ztraceno}`);
});
