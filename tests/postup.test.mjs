import test from 'node:test';
import assert from 'node:assert/strict';
import { vytvorMapu } from '../src/jadro/mapa.js';
import { novaHra, postav, prodej, vykup, cenaVeze, pustVlnu, krok, vlastnostiVeze } from '../src/jadro/hra.js';
import { odehraj } from '../src/jadro/robot.js';
import { opravPostup, naucSe, zapomen, zapomenVse, volneHvezdy, jdeNaucit, jdeZapomenout, vyplat, hvezdyZaHru } from '../src/jadro/postup.js';
import { zabal, rozbal } from '../src/jadro/ulozena.js';
import { slozUpravy } from '../src/jadro/upravy.js';
import { zapisNekonecno, MIST } from '../src/jadro/nekonecno.js';
import { KUCHARKA, RECEPTY } from '../src/data/kucharka.js';
import { VEZE } from '../src/data/veze.js';
import { MAPY } from '../src/data/mapy.js';
import cs from '../src/texty/cs.js'; import en from '../src/texty/en.js';

const mapa = vytvorMapu(MAPY[0]), VSE = Object.keys(RECEPTY), volne = () => { for (let r = 0; r < mapa.H; r++) for (let s = 0; s < mapa.W; s++) if (mapa.volne(s, r)) return [s, r]; };

test('kuchařka má 18 receptů s texty a jde celá naučit', () => {
  assert.equal(VSE.length, 18); for (const k of KUCHARKA) for (const rada of [0, 1, 2]) assert.equal(k.recepty.filter((r) => r.rada === rada).length, 2);
  for (const T of [cs, en]) for (const id of VSE) assert.ok(T['k_' + id] && T['kp_' + id], id);
  const p = opravPostup({ hvezdy: VSE.reduce((a, id) => a + RECEPTY[id].cena, 0) });
  for (const id of VSE) assert.ok(naucSe(p, id), id); assert.equal(volneHvezdy(p), 0);
  zapomenVse(p); assert.equal(volneHvezdy(p), p.hvezdy, 'zapomenout je zadarmo');
});

test('recept jde naučit až po předchozí řadě a zapomenout, jen když na něm nic nestojí', () => {
  const p = opravPostup({ hvezdy: 30 });
  assert.equal(jdeNaucit(p, 'sirup'), false); assert.ok(naucSe(p, 'cukrenka')); assert.ok(naucSe(p, 'sirup')); assert.equal(naucSe(p, 'sirup'), false); assert.equal(jdeNaucit(p, 'brousek'), false, 'jiná kapitola');
  assert.equal(jdeZapomenout(p, 'cukrenka'), false); assert.ok(naucSe(p, 'lahve')); assert.ok(zapomen(p, 'cukrenka')); assert.equal(zapomen(p, 'lahve'), false); assert.ok(zapomen(p, 'sirup'));
  const chudak = opravPostup({ hvezdy: 0 }); assert.equal(naucSe(chudak, 'mlynek'), false);
});

test('rozbitý nebo starý postup se opraví a neznámé recepty vrátí hvězdy', () => {
  for (const zle of [null, 5, 'x', [], { hvezdy: 'moc', recepty: 3 }, { hvezdy: -4, recepty: [null, {}, 'toString'] }]) { const p = opravPostup(zle); assert.equal(p.hvezdy, 0); assert.deepEqual(p.recepty, []); }
  const p = opravPostup({ hvezdy: 5, recepty: ['sirup', 'zruseny', 'cukrenka', 'cukrenka', 'med'], budoucnost: { a: 1 } });
  assert.deepEqual([...p.recepty].sort(), ['cukrenka', 'sirup']); assert.equal(volneHvezdy(p), 1); assert.deepEqual(p.budoucnost, { a: 1 }, 'data z novější verze nezahodí');
});

test('hvězdy za hru se vyplatí jen jednou, i přes uložení', () => {
  const p = opravPostup(null), h = novaHra(mapa, { obtiznost: 'tezka' }); assert.equal(vyplat(p, h), 0);
  h.vlna = 25; h.vyhrano = 2; assert.equal(vyplat(p, h), 4); assert.equal(vyplat(p, h), 0);
  const n = rozbal(novaHra(mapa, { obtiznost: 'tezka' }), JSON.parse(JSON.stringify(zabal(h)))); assert.equal(vyplat(p, n), 0);
  n.vlna = 30; assert.equal(vyplat(p, n), 1); n.vlna = 35; n.stav = 'konec'; assert.equal(hvezdyZaHru(n), 5, 'prohraná 35. vlna se nepočítá'); assert.equal(p.hvezdy, 5);
  const q = (vlna) => hvezdyZaHru({ ...novaHra(mapa), vlna, stav: 'konec' }); assert.deepEqual([5, 10, 11, 21, 25].map(q), [0, 0, 1, 2, 2]);
});

test('žebříček nekonečna drží deset nejlepších a jednu hru jen jednou', () => {
  const p = opravPostup(null), hra = (beh, vlna, stav = 'stavba', zabito = 0) => { const h = novaHra(mapa, { beh }); Object.assign(h, { vlna, stav }); h.stat.zabito = zabito; return h; };
  assert.equal(zapisNekonecno(p, hra(1, 25), 1), 0, 'ještě ne nekonečno'); assert.equal(zapisNekonecno(p, hra(1, 26, 'konec'), 1), 0, 'prohraná vlna se nepočítá');
  assert.equal(zapisNekonecno(p, hra(1, 26), 1), 1); assert.equal(zapisNekonecno(p, hra(1, 30), 2), 1); assert.equal(p.nekonecno.length, 1);
  assert.equal(zapisNekonecno(p, hra(2, 30, 'stavba', 50), 3), 1, 'při shodě rozhodne víc zneškodněných'); assert.equal(zapisNekonecno(p, hra(1, 34, 'konec'), 4), 1);
  for (let i = 3; i < 20; i++) zapisNekonecno(p, hra(i, 25 + i), i); assert.equal(p.nekonecno.length, MIST); assert.equal(p.nekonecno[0].vlna, 44); assert.equal(zapisNekonecno(p, hra(99, 26), 99), 0);
  assert.deepEqual(opravPostup(JSON.parse(JSON.stringify({ ...p, nekonecno: [...p.nekonecno, null, 'x', { vlna: 'moc' }] }))).nekonecno, p.nekonecno);
  const d = JSON.parse(JSON.stringify(zabal(hra(77, 28)))); assert.equal(rozbal(novaHra(mapa), d).beh, 77);
});

test('recepty opravdu mění pravidla a bez nich je všechno při starém', () => {
  const predtim = structuredClone(VEZE), a = novaHra(mapa), b = novaHra(mapa, { recepty: VSE });
  assert.deepEqual(slozUpravy([]), {}); assert.equal(cenaVeze(a, 'peprenka'), VEZE.peprenka.urovne[0].cena); assert.equal(cenaVeze(b, 'peprenka'), 51);
  assert.equal(b.cukr, a.cukr + 30); assert.equal(b.drobku, 22);
  assert.ok(vlastnostiVeze(b, 'mixer', 0).dmg > vlastnostiVeze(a, 'mixer', 0).dmg * 1.13); assert.deepEqual(VEZE, predtim, 'data věží zůstanou netknutá');
  const v = postav(b, 'zmrzlina', ...volne()), c = v.stalo; assert.equal(vykup(b, v), Math.floor(c * 0.8 + 1e-6)); prodej(b, v);
});

test('recepty platí i pro novější věže a sčítají se s ledničkou', () => {
  const [a, b] = [[], VSE].map((recepty) => { const h = novaHra(mapa, { recepty }); h.cukr = 1e5; const p = postav(h, 'peprenka', 8, 6); postav(h, 'lednice', 9, 6); postav(h, 'popkorn', 8, 5); return { h, p }; });
  assert.ok(a.p.posila && b.p.posila); assert.ok(Math.abs(b.p.v.dmg / a.p.v.dmg - 1.05) < 1e-9); assert.ok(Math.abs(b.p.v.dosah / a.p.v.dosah - 1.04) < 1e-9); assert.equal(b.p.v.rychlost, a.p.v.rychlost);
  assert.ok(b.h.veze[2].v.dmg > a.h.veze[2].v.dmg); assert.ok(vlastnostiVeze(b.h, 'med', 3, 'vcely').vcely.dmg > vlastnostiVeze(a.h, 'med', 3, 'vcely').vcely.dmg);
});

test('poklop zastaví prvního zloděje každé vlny a dopečený korpus vrátí drobek', () => {
  const h = novaHra(mapa, { recepty: ['poklop', 'korpus'] }); pustVlnu(h); for (let i = 0; i < 60 * 90 && h.stav === 'vlna'; i++) krok(h);
  assert.equal(h.ztraceno, 5, 'ze šesti mravenců jeden odešel s prázdnou'); h.vlna = 4; h.stav = 'stavba'; pustVlnu(h); h.fronta.length = 0; krok(h);
  assert.equal(h.ztraceno, 4); assert.equal(h.dort + h.ztraceno, h.drobku);
});

test('celá kuchařka pomůže, ale těžkou obtížnost nerozbije', () => {
  const bez = odehraj(novaHra(mapa, { obtiznost: 'tezka' }), 0.95, 25), s = odehraj(novaHra(mapa, { obtiznost: 'tezka', recepty: VSE }), 0.95, 25);
  assert.ok(s.ztraceno < bez.ztraceno); assert.ok(s.ztraceno > 0, 'i s celou kuchařkou se na těžkou něco ztratí');
});
