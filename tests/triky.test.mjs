// Triky hráče: nabíjení, váleček, mléko a vařečka.
import test from 'node:test';
import assert from 'node:assert/strict';
import { vytvorMapu } from '../src/jadro/mapa.js';
import { novaHra, pustVlnu, krok, vypust } from '../src/jadro/hra.js';
import { pouzijTrik, muzuTrik, kamTrik } from '../src/jadro/triky.js';
import { TRIKY } from '../src/data/triky.js';
import { MAPY } from '../src/data/mapy.js';

const mapa = vytvorMapu(MAPY[0]);
const hra = (vlna = 0, sek = 6) => { const h = novaHra(mapa); h.vlna = vlna; pustVlnu(h); return dal(h, sek); };
const dal = (h, sek) => { for (let i = 0; i < sek * 60; i++) krok(h); return h; };

test('trik jde použít jen za vlny a pak se nabíjí', () => {
  const h = novaHra(mapa); assert.equal(pouzijTrik(h, 'mleko', 0, 0), false, 'bez hmyzu');
  pustVlnu(h); assert.ok(pouzijTrik(h, 'mleko', 0, 0)); assert.equal(pouzijTrik(h, 'mleko', 0, 0), false);
  dal(h, TRIKY.mleko.nabiti - 1); assert.equal(h.triky.ceka.mleko > 0, true); dal(h, 1.1); assert.equal(h.triky.ceka.mleko, 0); assert.equal(h.triky.bezi.length, 0);
});

test('váleček jede po cestě ke vchodu a každého přejede jednou', () => {
  const h = hra(0, 8), pred = h.hmyz.length, c = mapa.naCestu(...Object.values(mapa.stred(6, 6)));
  assert.ok(pred >= 5); assert.ok(pouzijTrik(h, 'valecek', c.x + 1, c.z)); const b = h.triky.bezi[0], od = b.d; let drc = 0;
  for (let i = 0; i < 60 * 4; i++) { krok(h); drc += h.udalosti.filter((u) => u.typ === 'drc').length; h.udalosti.length = 0; }
  assert.ok(b.d < od && od - b.d <= TRIKY.valecek.delka + 0.3); assert.equal(drc, b.uz.size); assert.ok(h.stat.zabito >= 3, `přejel ${h.stat.zabito}`);
});

test('váleček mimo cestu nejde, vedle cesty se přichytí', () => {
  const h = hra(); assert.equal(kamTrik(h, 'valecek', 19, 11), null); const p = mapa.stred(3, 4), k = kamTrik(h, 'valecek', p.x, p.z); assert.ok(k); assert.ok(Math.abs(k.z - mapa.stred(3, 3).z) < 0.1); assert.ok(muzuTrik(h, 'valecek'));
});

test('mléko zpomalí jen to, co leze', () => {
  const h = hra(4, 5); for (const e of h.hmyz) { h.triky.ceka.mleko = 0; pouzijTrik(h, 'mleko', e.x, e.z); } krok(h);
  assert.ok(h.hmyz.some((e) => e.T.let) && h.hmyz.some((e) => !e.T.let)); for (const e of h.hmyz) assert.equal(e.zpomal > 0, !e.T.let, e.druh);
});

test('vařečka zasáhne až po nápřahu, i ve vzduchu, a omráčí', () => {
  const h = hra(4, 5), m = h.hmyz.find((e) => e.T.let), hp = m.hp; assert.ok(pouzijTrik(h, 'varecka', m.x, m.z)); krok(h); assert.equal(m.hp, hp);
  dal(h, 0.4); assert.ok(m.hp < hp);
});

test('trik pomůže přerušit nápřah šéfa, ale na místě ho nezmrazí ani neodhodí', () => {
  const h = novaHra(mapa); h.vlna = 20; h.stav = 'vlna'; const e = vypust(h, 'kralovna', 0, 20, 20); for (let i = 0; i < 60 * 15 && !(e.napriah > 0); i++) krok(h); const d = e.d; h.udalosti.length = 0;
  assert.ok(e.napriah > 0 && pouzijTrik(h, 'valecek', e.x, e.z)); dal(h, 1); assert.equal(h.udalosti.filter((u) => u.typ === 'preruseno').length, 1); assert.equal(e.d, d, 'váleček šéfa neodhodí');
});
