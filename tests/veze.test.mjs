// Pravidla věží, které hrají jinak než prosté střílení: popkorn, med na cestě a lednička.
import test from 'node:test';
import assert from 'node:assert/strict';
import { vytvorMapu } from '../src/jadro/mapa.js';
import { novaHra, postav, vylepsi, prodej, pustVlnu, krok, muzuStavet, rychlostHmyzu, ocisti } from '../src/jadro/hra.js';
import { MAPY } from '../src/data/mapy.js';
import { vlastnosti } from '../src/data/veze.js';

const mapa = vytvorMapu(MAPY[0]);
const bohata = (o) => Object.assign(novaHra(mapa, o), { cukr: 1e5 });
const pole = (co) => { const o = []; for (let r = 0; r < mapa.H; r++) for (let s = 0; s < mapa.W; s++) if (mapa[co](s, r)) o.push([s, r]); return o; };
const doVylepseni = (h, v, volba) => { vylepsi(h, v); vylepsi(h, v); if (volba) assert.ok(vylepsi(h, v, volba)); return v; };

for (const def of MAPY) test(`mapa ${def.id}: pasti mají na cestě dost místa a nekryjí se s volnými políčky`, () => {
  const m = vytvorMapu(def); let n = 0;
  for (let r = 0; r < m.H; r++) for (let s = 0; s < m.W; s++) if (m.naCeste(s, r)) { n++; assert.ok(!m.volne(s, r)); const p = m.stred(s, r), q = m.naCestu(p.x, p.z); assert.ok(Math.hypot(p.x - q.x, p.z - q.z) < 0.7); }
  assert.ok(n > 15, `políček na cestě ${n}`);
});

test('med patří na cestu, ostatní věže vedle ní', () => {
  const h = bohata(), [cs, cr] = pole('naCeste')[4], [vs, vr] = pole('volne')[4];
  assert.ok(muzuStavet(h, 'med', cs, cr)); assert.equal(muzuStavet(h, 'med', vs, vr), false); assert.equal(muzuStavet(h, 'peprenka', cs, cr), false);
  assert.ok(postav(h, 'med', cs, cr)); assert.equal(postav(h, 'med', cs, cr), null, 'dvě sklenice na jednom místě');
});

test('med hmyz přilepí jen jednou za cestu a ubere mu to porci', () => {
  const h = bohata(), v = postav(h, 'med', 3, 3); pustVlnu(h);
  let lepeni = 0, stal = 0; const plna = v.zasoba;
  for (let i = 0; i < 60 * 60 && !lepeni; i++) { krok(h); lepeni += h.udalosti.filter((u) => u.typ === 'lep').length; h.udalosti.length = 0; }
  const e = h.hmyz.find((x) => x.lep > 0); assert.ok(e); assert.equal(rychlostHmyzu(e), 0); assert.ok(v.zasoba <= plna - 1 + 0.02);
  for (let i = 0; i < 60 * 4; i++) { const d = e.d; krok(h); if (e.zije && e.d === d) stal++; }
  assert.ok(stal > 20 && stal < 60 * 1.2, `stál ${stal} kroků`);
});

test('bez porcí med jen zpomaluje a v klidu se doplní', () => {
  const h = bohata(), v = postav(h, 'med', 3, 3); pustVlnu(h); v.zasoba = 0; v.v = { ...v.v, dopln: 0 };
  let lepeni = 0, pomalu = false; for (let i = 0; i < 60 * 15; i++) { krok(h); lepeni += h.udalosti.filter((u) => u.typ === 'lep').length; h.udalosti.length = 0; pomalu ||= h.hmyz.some((e) => e.zpomal > 0); }
  assert.equal(lepeni, 0); assert.ok(pomalu);
  v.v = vlastnosti('med', 0); for (let i = 0; i < 60 * 30; i++) krok(h); assert.ok(v.zasoba > 0);
});

test('včely z úlu bodají i mouchy, vosk rozpustí krunýř', () => {
  const h = bohata(); h.vlna = 4; const v = doVylepseni(h, postav(h, 'med', 11, 5), 'vcely'); pustVlnu(h); // 5. vlna: mouchy
  for (let i = 0; i < 60 * 40; i++) krok(h); assert.ok(v.zabito > 0, 'včely nic nesundaly');
  const g = bohata(); g.vlna = 3; doVylepseni(g, postav(g, 'med', 3, 3), 'vosk'); pustVlnu(g);
  let mekky = false; for (let i = 0; i < 60 * 15; i++) { krok(g); mekky ||= g.hmyz.some((e) => e.druh === 'snek' && e.mekky > 0); } assert.ok(mekky);
});

test('popkorn rozdělí salvu mezi víc hmyzu a na jednoho nepošle všechno', () => {
  const h = bohata(), v = postav(h, 'popkorn', 8, 6); h.vlna = 4; pustVlnu(h); let nej = 0, sam = Infinity;
  for (let i = 0; i < 60 * 20; i++) { const pred = h.strely.length; krok(h); const nove = h.strely.slice(pred).filter((s) => s.t < 0.02); if (nove.length > 1) { const c = new Set(nove.map((s) => s.cil.id)); nej = Math.max(nej, c.size); if (c.size === 1) sam = nove.length; } }
  assert.ok(nej >= 3, `nejvíc cílů najednou ${nej}`); assert.ok(sam <= v.v.naJednoho + 1, `na jednoho ${sam}`); assert.ok(v.zabito > 0);
});

test('lednička posílí sousedy, dvě se nesčítají a prodej posilu zruší', () => {
  const h = bohata(), v = postav(h, 'peprenka', 8, 6), zaklad = v.v.rychlost, l = postav(h, 'lednice', 9, 6);
  assert.ok(Math.abs(v.v.rychlost - zaklad * 1.2) < 1e-9); const jedna = v.v.rychlost;
  const l2 = postav(h, 'lednice', 7, 6); assert.equal(v.v.rychlost, jedna); assert.equal(l2.posila, null, 'lednička neposiluje ledničku');
  doVylepseni(h, l, 'bufet'); assert.ok(v.v.dmg > vlastnosti('peprenka', 0).dmg * 1.4);
  vylepsi(h, v); assert.ok(v.v.dmg > vlastnosti('peprenka', 1).dmg * 1.4, 'posila přežije vylepšení');
  prodej(h, l); prodej(h, l2); assert.deepEqual(v.v, vlastnosti('peprenka', 1));
});

test('lednička si počítá, kolik síly přidala', () => {
  const h = bohata(); postav(h, 'peprenka', 8, 6); const l = postav(h, 'lednice', 9, 6), daleko = postav(h, 'lednice', 20, 11); pustVlnu(h);
  for (let i = 0; i < 60 * 20; i++) krok(h); assert.ok(l.pomoc > 0); assert.equal(daleko.pomoc, 0);
});
test('zamotaná lednička nechladí, po osvobození zase ano', () => {
  const h = bohata(), v = postav(h, 'peprenka', 8, 6), zaklad = v.v.rychlost, l = postav(h, 'lednice', 9, 6), s = v.v.rychlost; assert.ok(s > zaklad);
  l.sit = 25; krok(h); assert.equal(v.v.rychlost, zaklad); ocisti(h, l); krok(h); assert.equal(v.v.rychlost, s);
});
