import test from 'node:test';
import assert from 'node:assert/strict';
import { vytvorHromadky } from '../src/ui/cisla.js';

const nova = () => vytvorHromadky((x, y, z) => (Math.abs(x) > 100 ? null : [x * 10, z * 10]));

test('blízké odměny se sečtou do jednoho čísla, vzdálené ne', () => {
  const h = nova(); h.pridej('+4', 0, 0, 0); h.krok(0.1); h.pridej('+7', 2, 0, 1); assert.equal(h.zive.length, 1); assert.equal(h.zive[0].text, '+11');
  h.pridej('+5', 40, 0, 0); assert.deepEqual(h.zive.map((c) => c.text), ['+11', '+5']);
});
test('zisk se neplete se ztrátou a stejné texty se počítají', () => {
  const h = nova(); h.pridej('+4', 0, 0, 0); h.pridej('−1', 0, 0, 0); h.pridej('−2', 0, 0, 0); h.pridej('Drobek zpátky!', 0, 0, 0); h.pridej('Drobek zpátky!', 1, 0, 0);
  assert.deepEqual(h.zive.map((c) => c.text), ['+4', '−3', 'Drobek zpátky! 2×']);
});
test('různá čísla na jednom místě se nepřekrývají', () => {
  const h = nova(); ['#a', '#b', '#c', '#d'].forEach((b) => h.pridej('+4', 0, 0, 0, b));
  const y = h.zive.map((c) => c.py).sort((a, b) => a - b); for (let i = 1; i < y.length; i++) assert.ok(y[i] - y[i - 1] >= 20, y.join());
});
test('čísla zmizí, i když pořád něco přibývá', () => {
  const h = nova(); h.pridej('+1', 0, 0, 0); const prvni = h.zive[0]; for (let i = 0; i < 200; i++) { h.krok(1 / 60); if (i % 6 === 0) h.pridej('+1', 0, 0, 0); }
  assert.ok(!h.zive.includes(prvni)); assert.ok(h.zive.length <= 2); for (let i = 0; i < 80; i++) h.krok(1 / 60); assert.equal(h.zive.length, 0);
});
test('mimo obraz se nic neukáže a zásoba nepřeteče', () => {
  const h = nova(); assert.equal(h.pridej('+4', 500, 0, 0), null); for (let i = 0; i < 80; i++) h.pridej('+1', (i % 9) * 11, 0, ((i / 9) | 0) * 11); assert.ok(h.zive.length <= 24);
});
