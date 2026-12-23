import test from 'node:test';
import assert from 'node:assert/strict';
import { vytvorMapu } from '../src/jadro/mapa.js';
import { novaHra, postav, vylepsi } from '../src/jadro/hra.js';
import { odehraj } from '../src/jadro/robot.js';
import { zabal, rozbal, nahled, VERZE } from '../src/jadro/ulozena.js';
import { MAPY } from '../src/data/mapy.js';

const mapa = vytvorMapu(MAPY[0]);
const pres = (h) => JSON.parse(JSON.stringify(zabal(h))); // tak, jak to projde úložištěm
const volne = () => { for (let r = 0; r < mapa.H; r++) for (let s = 0; s < mapa.W; s++) if (mapa.volne(s, r)) return [s, r]; };
const otisk = (h) => [h.stav, h.vlna, h.cukr, h.dort, h.ztraceno, h.stat, h.veze.map((v) => [v.typ, v.s, v.r, v.uroven, v.volba, v.zabito])];

test('načtená hra pokračuje přesně stejně jako ta, která se nepřerušila', () => {
  const a = odehraj(novaHra(mapa, { seminko: 4, obtiznost: 'lehka' }), 0.8, 12, 4); a.udalosti.length = 0; a.triky.bezi.length = 0;
  const b = rozbal(novaHra(mapa, { seminko: 99, obtiznost: 'lehka' }), pres(a));
  assert.deepEqual(otisk(b), otisk(a)); assert.deepEqual(b.triky.ceka, a.triky.ceka); assert.deepEqual(b.veze.map((v) => [v.v, v.pomoc]), a.veze.map((v) => [v.v, v.pomoc]));
  odehraj(a, 0.8, 19, 7); odehraj(b, 0.8, 19, 7);
  assert.deepEqual(otisk(b), otisk(a));
});

test('uloží se i nové věže: sklenice na cestě s dávkami, lednička s posilou, souhry a nabíjení triků', () => {
  const h = novaHra(mapa); h.cukr = 1e5; h.vlna = 3;
  const na = (typ) => { for (let r = 0; r < mapa.H; r++) for (let s = 0; s < mapa.W; s++) { const v = postav(h, typ, s, r); if (v) return v; } }; // první místo, kam to jde
  const med = na('med'), p = na('peprenka'), l = na('lednice'), k = na('popkorn'); med.zasoba = 1.5; vylepsi(h, k); h.triky.ceka.valecek = 20; h.souhry.praskani = { kolik: 4, kdy: 1 }; h.cukr = 10;
  const n = rozbal(novaHra(mapa), pres(h));
  assert.deepEqual(n.veze.map((v) => v.typ), [med, p, l, k].map((v) => v.typ)); assert.ok(mapa.naCeste(n.veze[0].s, n.veze[0].r)); assert.equal(n.veze[0].zasoba, 1.5);
  assert.ok(p.posila); assert.deepEqual(n.veze[1].v, p.v); assert.equal(n.triky.ceka.valecek, 20); assert.equal(n.souhry.praskani.kolik, 4); assert.equal(n.cukr, 10);
  const d = pres(h); delete d.triky; delete d.souhry; for (const v of d.veze) delete v.zasoba; assert.equal(rozbal(novaHra(mapa), d).veze[0].zasoba, med.v.zasoba, 'co chybí, je plné');
});

test('náhled pozná použitelnou uloženou hru a odmítne rozbitou', () => {
  const h = odehraj(novaHra(mapa), 0.8, 3), d = pres(h);
  assert.deepEqual(nahled(d, MAPY), { vyzva: null, mapa: mapa.id, obtiznost: 'stredni', vlna: 3, recepty: [] });
  for (const zle of [null, undefined, 5, 'x', [], {}, { ...d, v: VERZE + 1 }, { ...d, mapa: 'neni' }, { ...d, obtiznost: 'toString' }, { ...d, vlna: 0 }, { ...d, vlna: 'a' }, { ...d, veze: null }]) assert.equal(nahled(zle, MAPY), null);
});

test('věž, kterou dnešní verze nezná nebo se nevejde, se vrátí v cukru', () => {
  const h = novaHra(mapa); h.cukr = 5000; h.vlna = 2; const v = postav(h, 'peprenka', ...volne()); vylepsi(h, v); vylepsi(h, v); vylepsi(h, v, 'chilli');
  const d = pres(h); d.cukr = 100; d.veze.push({ typ: 'varna_deska', s: 0, r: 0, uroven: 1, stalo: 240 }, { ...d.veze[0], stalo: 60 }, null, { typ: 'constructor', stalo: 'x' });
  let n = rozbal(novaHra(mapa), d); assert.equal(n.veze.length, 1); assert.equal(n.cukr, 400); assert.equal(n.veze[0].volba, 'chilli'); assert.equal(n.veze[0].stalo, v.stalo);
  d.veze = [{ ...d.veze[0], volba: 'zrusena' }]; n = rozbal(novaHra(mapa), d); assert.equal(n.veze[0].uroven, 2); assert.equal(n.cukr, 100 + 240, 'neznámá specialita vrátí svou cenu');
});

test('poškozená čísla hru nerozbijí', () => {
  const d = pres(odehraj(novaHra(mapa), 0.8, 3));
  const h = rozbal(novaHra(mapa), { ...d, cukr: null, cas: 'x', stat: null, seminko: -1, ztraceno: 2 });
  assert.equal(h.cukr, 0); assert.equal(h.dort + h.ztraceno, h.drobku); assert.equal(h.stat.zabito, 0);
  odehraj(h, 0.8, 4); assert.ok(Number.isFinite(h.cukr));
  assert.equal(rozbal(novaHra(mapa), { ...d, ztraceno: 20 }), null, 'bez dortu není co hrát');
});
