import test from 'node:test';
import assert from 'node:assert/strict';
import { takt, misto, akordTony, DILY, NALADY } from '../src/hudba/noty.js';
import { NASTROJE, hz } from '../src/hudba/nastroje.js';
import { SR } from '../src/zvuk/vzorky.js';

test('každý takt melodie má čtyři doby a na těžkou dobu zní tón z akordu', () => {
  for (const [k, D] of Object.entries(DILY)) {
    assert.equal(D.akordy.length, 8, k); assert.equal(D.melodie.length, 8, k);
    D.melodie.forEach((m, i) => { const konec = m.at(-1)[0] + m.at(-1)[2]; assert.ok(konec === 4 || konec === 3, `${k}${i + 1}: ${konec}`); for (const [t, v] of m) if (t === 0 || t === 2) { const ak = D.akordy[i], a = akordTony(ak.length > 1 && t === 2 ? ak[1] : ak[0]); assert.ok(a.includes(v % 12), `${k} takt ${i + 1} doba ${t}: ${v % 12} není v ${ak}`); } });
  }
});
test('noty zůstávají v taktu, v rozsahu a hudba se opakuje stejně', () => {
  for (const nalada of Object.keys(NALADY)) for (let n = 0; n < 200; n++) {
    const o = takt(n, nalada, (n % 11) / 10, 3); assert.ok(o.length > 4 && o.length < 90, `${nalada} ${n}: ${o.length}`); assert.deepEqual(o, takt(n, nalada, (n % 11) / 10, 3));
    for (const u of o) { assert.ok(NASTROJE[u.n], u.n); assert.ok(u.t >= 0 && u.t < 4 && u.h > 0 && u.h < 0.8); if (NASTROJE[u.n].vzorky) assert.ok(u.v >= 24 && u.v <= 83, `${u.n} ${u.v}: tóny mají být pod 1 kHz`); }
  }
});
test('ve vlně je hudba hustší než v klidu, energie přidává a šéf hraje mollově', () => {
  const pocet = (nalada, e) => { let s = 0; for (let n = 0; n < 48; n++) s += takt(n, nalada, e, 1).length; return s / 48; };
  assert.ok(pocet('vlna', 0.2) > pocet('klid', 0.2) * 1.4); assert.ok(pocet('vlna', 1) > pocet('vlna', 0.2) + 5); assert.equal(misto(3, 'sef').dil, 'S'); assert.deepEqual(DILY.S.akordy[0], ['Am']);
});
test('struny ladí: skutečná výška sedí na pár centů', () => {
  for (const v of [41, 53, 65, 77]) {
    const { d, zaklad } = NASTROJE.struna.vyrob(v), f0 = hz(v); let nej = 0, nejF = 0; const har = Math.max(1, Math.round(700 / f0)); // měří se na vyšší harmonické, ta je přesnější
    for (let c = -60; c <= 60; c += 2) { const f = zaklad * 2 ** (c / 1200); let a = 0, b = 0; for (let i = 0; i < SR * 0.3; i++) { const w = 2 * Math.PI * f * har * i / SR; a += d[i] * Math.cos(w); b += d[i] * Math.sin(w); } if (a * a + b * b > nej) { nej = a * a + b * b; nejF = f; } }
    assert.ok(Math.abs(1200 * Math.log2(nejF / zaklad)) < 10, `${v}: ${1200 * Math.log2(nejF / zaklad)} centů`); assert.ok(Math.abs(1200 * Math.log2(zaklad / f0)) < 60);
  }
});
