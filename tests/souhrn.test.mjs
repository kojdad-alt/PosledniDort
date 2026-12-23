import test from 'node:test';
import assert from 'node:assert/strict';
import { vytvorMapu } from '../src/jadro/mapa.js';
import { novaHra, prodej } from '../src/jadro/hra.js';
import { odehraj } from '../src/jadro/robot.js';
import { souhrn } from '../src/jadro/souhrn.js';
import { zabal, rozbal } from '../src/jadro/ulozena.js';
import { MAPY } from '../src/data/mapy.js';

const mapa = vytvorMapu(MAPY[0]);

test('souhrn sečte škodu podle druhu a prodaná věž z něj nezmizí', () => {
  const h = odehraj(novaHra(mapa, { seminko: 3 }), 0.9, 8, 3), a = souhrn(h), celkem = (s) => s.veze.reduce((n, d) => n + d.dmg, 0);
  assert.ok(a.veze.length >= 3); assert.equal(a.veze[0].podil, 1); for (let i = 1; i < a.veze.length; i++) assert.ok(a.veze[i].dmg <= a.veze[i - 1].dmg);
  assert.equal(a.nejlepsi.dmg, Math.max(...h.veze.map((v) => v.dmg)));
  const l = h.veze.find((v) => v.typ === 'lednice'); if (l) assert.ok(a.veze.find((d) => d.typ === 'lednice')?.dmg >= l.pomoc, 'lednička má v souhrnu svou pomoc');
  prodej(h, h.veze[0]); prodej(h, h.veze[0]); const b = souhrn(h);
  assert.ok(Math.abs(celkem(a) - celkem(b)) < 1e-6); assert.equal(b.veze.reduce((n, d) => n + d.kusu, 0), a.veze.reduce((n, d) => n + d.kusu, 0));
  const c = souhrn(rozbal(novaHra(mapa), JSON.parse(JSON.stringify(zabal(h))))); assert.ok(Math.abs(celkem(c) - celkem(b)) < 30, 'přežije i uložení');
});

test('souhrn hry bez věží je prázdný', () => { const s = souhrn(novaHra(mapa)); assert.deepEqual(s.veze, []); assert.equal(s.nejlepsi, null); });
