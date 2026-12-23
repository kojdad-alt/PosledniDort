import test from 'node:test';
import assert from 'node:assert/strict';
import { vytvorMapu } from '../src/jadro/mapa.js';
import { novaHra, krok, pustVlnu, vylepsi } from '../src/jadro/hra.js';
import { novyRobot, tahRobota } from '../src/jadro/robot.js';
import { opravPostup } from '../src/jadro/postup.js';
import { zapocti, noveUspechy, pokrok, splnenych } from '../src/jadro/uspechy.js';
import { USPECHY } from '../src/data/uspechy.js';
import { VEZE } from '../src/data/veze.js';
import { MAPY } from '../src/data/mapy.js';
import cs from '../src/texty/cs.js'; import en from '../src/texty/en.js';

const mapa = vytvorMapu(MAPY[0]);
/** Robot odehraje hru a všechny události projdou počítadly jako ve skutečné hře. */
function hraj(p, h, konec) {
  const b = novyRobot(0.9, 2), ber = () => { for (const u of h.udalosti) zapocti(p, h, u); h.udalosti.length = 0; };
  while (h.stav !== 'konec' && h.vlna < konec) { tahRobota(b, h); pustVlnu(h); for (let k = 1; h.stav === 'vlna'; k++) { krok(h); if (k % 240 === 0) tahRobota(b, h); ber(); } }
  return h;
}

test('každý úspěch má texty v obou jazycích, vlastní název a rozumný cíl', () => {
  assert.equal(new Set(USPECHY.map((u) => u.id)).size, USPECHY.length); assert.ok(USPECHY.length >= 25);
  for (const u of USPECHY) { for (const T of [cs, en]) assert.ok(T['u_' + u.id] && T['up_' + u.id], u.id); assert.ok(u.cil >= 1); assert.equal(pokrok(opravPostup(null), u), 0, u.id); }
  assert.ok(Object.values(VEZE).flatMap((v) => v.volby).length >= USPECHY.find((u) => u.id === 'sefkuchar').cil);
});

test('počítadla sedí se statistikou hry a splněný úspěch dá právě jednu hvězdu', () => {
  const p = opravPostup(null), h = hraj(p, novaHra(mapa, { obtiznost: 'lehka' }), 25), c = p.pocty;
  assert.equal(c.zabito, h.stat.zabito); assert.equal(c.vraceno ?? 0, h.stat.vraceno); assert.equal(c['vyhra.lehka'], 1); assert.equal(c.her, 1); assert.equal(c.maxVlna, 25);
  const veze = Object.keys(c).filter((k) => k.startsWith('zabil.')).reduce((a, k) => a + c[k], 0); assert.ok(c.triky > 0 && veze <= c.zabito && veze > c.zabito * 0.5, 'zbytek zneškodnily triky');
  assert.equal(c['mapa.' + mapa.id], 1); assert.ok(c.lep > 0); assert.equal(Object.keys(c).filter((k) => k.startsWith('souhra.')).length, Object.keys(h.souhry).length);
  const nove = noveUspechy(p); assert.ok(nove.some((u) => u.id === 'svacinka') && nove.some((u) => u.id === 'uklid')); assert.equal(p.hvezdy, nove.length); assert.equal(splnenych(p), nove.length);
  assert.deepEqual(noveUspechy(p), []); assert.equal(p.hvezdy, nove.length);
  const q = opravPostup(JSON.parse(JSON.stringify(p))); assert.deepEqual(q.uspechy, p.uspechy); assert.deepEqual(noveUspechy(q), []);
});

test('splněný úspěch zůstane splněný, i když hráč recepty zase zapomene', () => {
  const p = opravPostup({ hvezdy: 40, recepty: ['mlynek', 'prodluzka', 'brousek', 'tristka', 'lesk', 'stolicka'] }), u = USPECHY.find((x) => x.id === 'ucen');
  noveUspechy(p); p.recepty = []; assert.equal(pokrok(p, u), u.cil);
});

test('„Málo nádobí“ jde splnit: pět věží udrží deset vln', () => {
  const p = opravPostup(null), h = novaHra(mapa, { obtiznost: 'lehka' }), b = novyRobot(0.95, 1);
  while (h.stav !== 'konec' && h.vlna < 10) { const dost = () => { for (const v of [...h.veze].sort((a, c) => a.uroven - c.uroven)) while (vylepsi(h, v, v.uroven === 2 ? VEZE[v.typ].volby[0].id : null)); }; if (h.veze.length < 5) { const c = h.cukr; if (h.veze.length < 3 || h.vlna > 3) tahRobota(b, h); assert.ok(h.cukr <= c); } while (h.veze.length > 5) h.veze.pop(); dost(); pustVlnu(h); while (h.stav === 'vlna') { krok(h); for (const u of h.udalosti) zapocti(p, h, u); h.udalosti.length = 0; } }
  assert.notEqual(h.stav, 'konec'); assert.equal(p.pocty.malo, 1);
});
