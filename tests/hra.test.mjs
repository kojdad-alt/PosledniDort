import test from 'node:test';
import assert from 'node:assert/strict';
import { vytvorMapu, POLE } from '../src/jadro/mapa.js';
import { novaHra, postav, vylepsi, prodej, pustVlnu, krok, muzuStavet, hvezdy } from '../src/jadro/hra.js';
import { odehraj } from '../src/jadro/robot.js';
import { MAPY } from '../src/data/mapy.js';
import { VEZE, vlastnosti } from '../src/data/veze.js';
import { VLNY, slozVlnu } from '../src/jadro/vlny.js';
import { HMYZ } from '../src/data/hmyz.js';

const mapa = vytvorMapu(MAPY[0]);
const kroky = (h, s) => { for (let i = 0; i < s * 60; i++) krok(h); return h; };
const volne = (n) => { const o = []; for (let r = 0; r < mapa.H; r++) for (let s = 0; s < mapa.W; s++) if (mapa.volne(s, r)) o.push([s, r]); return o.slice(0, n); };

for (const def of MAPY) test(`mapa ${def.id}: cesta je plynulá, vede po stole a zbývá místo na stavbu`, () => {
  const m = vytvorMapu(def);
  for (const c of m.cesty) {
    assert.ok(c.delka > 45, `cesta je krátká: ${c.delka}`);
    for (let i = 1; i < c.body.length; i++) assert.ok(Math.hypot(c.body[i][0] - c.body[i - 1][0], c.body[i][1] - c.body[i - 1][1]) < 0.4);
  }
  let n = 0; for (let r = 0; r < m.H; r++) for (let s = 0; s < m.W; s++) if (m.volne(s, r)) { n++; const p = m.stred(s, r); for (const c of m.cesty) for (const b of c.body) assert.ok(Math.hypot(b[0] - p.x, b[1] - p.z) > POLE * 0.8); }
  assert.ok(n > 80, `volných políček ${n}`);
});

test('data věží a hmyzu dávají smysl', () => {
  for (const [id, V] of Object.entries(VEZE)) {
    assert.equal(V.urovne.length, 3, id); assert.equal(V.volby.length, 2, id);
    const sila = (i, w = vlastnosti(id, i)) => (w.druh === 'podpora' ? 1 + (w.posila.rychlost ?? 0) + (w.posila.dmg ?? 0) : w.dmg * w.rychlost * (w.salva ?? 1));
    for (let i = 1; i < 3; i++) assert.ok(sila(i) > sila(i - 1), `${id} úroveň ${i} není silnější`);
  }
  for (let v = 1; v <= 60; v++) for (const [d, n, roz] of slozVlnu(v)) { assert.ok(HMYZ[d], d); assert.ok(n > 0 && roz > 0); }
});

test('stavět jde jen na volné políčko a za cukr', () => {
  const h = novaHra(mapa), [[s, r]] = volne(1);
  assert.ok(postav(h, 'peprenka', s, r)); assert.equal(h.cukr, 200);
  assert.equal(postav(h, 'peprenka', s, r), null, 'dvě věže na jednom místě');
  assert.equal(muzuStavet(h, 'peprenka', 3, 3), false, 'na cestě');
  h.cukr = 10; assert.equal(muzuStavet(h, 'peprenka', ...volne(5)[4]), false);
});

test('vylepšení, volba a prodej', () => {
  const h = novaHra(mapa); h.cukr = 5000; const v = postav(h, 'peprenka', ...volne(1)[0]);
  assert.ok(vylepsi(h, v)); assert.ok(vylepsi(h, v)); assert.equal(vylepsi(h, v), false, 'bez volby to nejde');
  assert.ok(vylepsi(h, v, 'gatling')); assert.equal(v.v.rychlost, 7); assert.equal(vylepsi(h, v, 'chilli'), false);
  const pred = h.cukr, zpet = prodej(h, v); assert.equal(h.cukr, pred + zpet); assert.ok(zpet < v.stalo && zpet > v.stalo * 0.6); assert.equal(h.veze.length, 0);
});

test('zloděj odnese drobek, a když cestou padne, drobek se vrátí', () => {
  const h = novaHra(mapa); pustVlnu(h);
  while (!h.hmyz.some((e) => e.nese)) krok(h);
  const z = h.hmyz.find((e) => e.nese); assert.equal(h.dort, h.drobku - 1); assert.equal(h.ztraceno, 0);
  z.hp = 0.001; z.horiCas = 1; z.hori = 5; krok(h);
  assert.equal(h.dort + h.hmyz.reduce((a, e) => a + e.nese, 0), h.drobku); assert.equal(h.stat.vraceno, 1);
});

test('bez obrany hra skončí prohrou, drobky se neztrácejí ani nemnoží', () => {
  const h = novaHra(mapa);
  for (let i = 0; i < 60 * 600 && h.stav !== 'konec'; i++) { if (h.stav === 'stavba') pustVlnu(h); krok(h); assert.equal(h.dort + h.ztraceno + h.hmyz.reduce((a, e) => a + e.nese, 0), h.drobku); }
  assert.equal(h.stav, 'konec');
});

test('plácačka nevidí mravence a toustovač mouchy', () => {
  const h = novaHra(mapa); h.cukr = 9999; for (const p of volne(200).filter((_, i) => i % 9 === 0)) postav(h, 'placacka', ...p);
  pustVlnu(h); kroky(h, 12); assert.equal(h.stat.zabito, 0);
});

test('stejné semínko a tahy = stejný průběh', () => {
  const b = () => { const h = odehraj(novaHra(mapa, { seminko: 5 }), 0.8, 6, 5); return [h.cukr, h.dort, h.stat.zabito, h.veze.length]; };
  assert.deepEqual(b(), b());
});

test('robot přežije na lehkou prvních 12 vln s aspoň dvěma hvězdami', () => {
  const h = odehraj(novaHra(mapa, { obtiznost: 'lehka' }), 0.8, 12); assert.notEqual(h.stav, 'konec'); assert.ok(hvezdy(h) >= 2, `ztráta ${h.ztraceno}`);
});
test('ručně psaných vln je 25', () => assert.equal(VLNY.length, 25));
