import test from 'node:test';
import assert from 'node:assert/strict';
import { vytvorMapu, POLE } from '../src/jadro/mapa.js';
import { novaHra, postav, muzuStavet, pustVlnu, krok, slozeni } from '../src/jadro/hra.js';
import { odehraj } from '../src/jadro/robot.js';
import { vyzvaDne, zapisVyzvu, serie, denZ, jeDen, VLN } from '../src/jadro/vyzva.js';
import { opravPostup, vyplat } from '../src/jadro/postup.js';
import { zabal, rozbal, nahled } from '../src/jadro/ulozena.js';
import { OKOLNOSTI } from '../src/data/okolnosti.js';
import { HMYZ } from '../src/data/hmyz.js';
import { VEZE } from '../src/data/veze.js';
import { PROSTRENI } from '../src/data/prostreni.js';
import { MAPY } from '../src/data/mapy.js';
import cs from '../src/texty/cs.js'; import en from '../src/texty/en.js';

const dny = (n) => Array.from({ length: n }, (_, i) => denZ(new Date(2026, 11, 22 + i, 12)));

test('rok výzev: stůl je hratelný, nádobí stačí na zem i vzduch a okolnosti se neperou', () => {
  const podle = new Set(), vzhledy = new Set(), nabizene = new Set();
  for (const den of dny(366)) {
    const v = vyzvaDne(den), m = vytvorMapu(v.mapa), c = m.cesty[0], ok = OKOLNOSTI.filter((o) => v.okolnosti.includes(o.id)); podle.add(JSON.stringify(v.mapa.cesty));
    assert.ok(jeDen(den)); assert.ok(c.delka > 55 && c.delka < 110, `${den}: cesta ${c.delka}`);
    let n = 0; for (let r = 0; r < m.H; r++) for (let s = 0; s < m.W; s++) n += m.volne(s, r); assert.ok(n > 110, `${den}: volných ${n}`);
    for (const b of c.body.slice(12)) assert.ok(Math.abs(b[0]) < (m.W * POLE) / 2 && Math.abs(b[1]) < (m.H * POLE) / 2 - 1.5, `${den}: cesta vede mimo stůl`);
    for (const [s, r, vel] of v.mapa.prekazky) { const p = m.stred(s, r); for (const b of c.body) assert.ok(Math.hypot(b[0] - p.x, b[1] - p.z) > vel * 0.6 + 0.9, `${den}: nádobí na cestě`); }
    assert.equal(v.veze.length, 4); assert.ok(v.veze.some((k) => ['peprenka', 'placacka', 'popkorn'].includes(k))); assert.ok(v.veze.some((k) => ['toustovac', 'mixer', 'horak'].includes(k)));
    assert.ok(PROSTRENI[v.mapa.prostreno], den); vzhledy.add(v.mapa.prostreno); for (const k of v.veze) nabizene.add(k); assert.ok(v.veze.filter((k) => ['past', 'podpora'].includes(VEZE[k].druh)).length < 2, `${den}: samí pomocníci`);
    assert.equal(ok.length, 2); assert.ok(!ok[0].ne.includes(ok[1].id) && !ok[1].ne.includes(ok[0].id), v.okolnosti.join());
    const { poradi } = v.hra.upravy; assert.equal(new Set(poradi).size, VLN); assert.equal(poradi.length, VLN); assert.equal(poradi[9], 10); assert.equal(poradi[14], 15);
  }
  assert.ok(podle.size > 340, 'stoly se skoro neopakují'); assert.equal(vzhledy.size, Object.keys(PROSTRENI).length); assert.equal(nabizene.size, Object.keys(VEZE).length, 'každé nádobí se někdy nabídne');
  for (const o of OKOLNOSTI) for (const T of [cs, en]) assert.ok(T['o_' + o.id] && T['op_' + o.id], o.id);
});

test('stejný den je pro všechny stejný a dá se vyhrát', () => {
  const [den, dalsi] = dny(2), v = vyzvaDne(den), hra = () => odehraj(novaHra(vytvorMapu(v.mapa), v.hra), 0.9, VLN), a = hra(), b = hra();
  assert.deepEqual([a.cukr, a.ztraceno, a.stat], [b.cukr, b.ztraceno, b.stat]); assert.ok(a.vyhrano > 0); assert.notDeepEqual(vyzvaDne(dalsi).mapa.cesty, v.mapa.cesty);
  assert.ok(a.veze.every((x) => v.veze.includes(x.typ)));
});

test('nepovolená věž nejde postavit a okolnosti mění hmyz', () => {
  const v = vyzvaDne(dny(1)[0]), m = vytvorMapu(v.mapa), h = novaHra(m, v.hra); h.cukr = 9999; let misto; for (let r = 0; r < m.H && !misto; r++) for (let s = 0; s < m.W; s++) if (m.volne(s, r)) { misto = [s, r]; break; }
  for (const typ of Object.keys(VEZE).filter((k) => VEZE[k].druh !== 'past')) assert.equal(muzuStavet(h, typ, ...misto), v.veze.includes(typ), typ);
  assert.equal(postav(h, 'nesmysl', ...misto), null);
  const roj = novaHra(m, { upravy: { pocet: 1.5, hp: 0.5, rychlost: 2 } }); assert.deepEqual(slozeni(roj, 1)[0].slice(0, 2), ['mravenec', 9]); assert.equal(slozeni(roj, 10)[0][1], 1, 'šéf zůstává jeden');
  pustVlnu(roj); krok(roj); krok(roj); assert.equal(roj.hmyz[0].max, HMYZ.mravenec.hp / 2); assert.equal(roj.hmyz[0].spech, 2);
});

test('výsledek dne drží nejlepší pokus, hvězdy vyplatí jednou a řada dní se počítá', () => {
  const p = opravPostup(null), [den] = dny(1), v = vyzvaDne(den), m = vytvorMapu(v.mapa), konec = (vlna, ztraceno, vyhrano) => ({ ...novaHra(m, v.hra), vlna, ztraceno, vyhrano, stav: vyhrano ? 'stavba' : 'konec' });
  let h = konec(12, 20, 0); zapisVyzvu(p, h); assert.equal(vyplat(p, h), 1); assert.equal(p.vyzvy[den].vlna, 11);
  h = konec(15, h.drobku === 10 ? 2 : 4, 2); zapisVyzvu(p, h); assert.equal(vyplat(p, h), 2); assert.equal(p.vyzvy[den].kolikaty, 2);
  h = konec(9, 20, 0); zapisVyzvu(p, h); assert.equal(vyplat(p, h), 0); assert.deepEqual([p.vyzvy[den].hvezdy, p.vyzvy[den].pokusu, p.vyzvy[den].kolikaty], [2, 3, 2]); assert.equal(p.hvezdy, 3);
  assert.deepEqual(opravPostup(JSON.parse(JSON.stringify(p))).vyzvy, p.vyzvy); assert.deepEqual(opravPostup({ vyzvy: { neco: {}, '2026-12-22': null } }).vyzvy, {});
  const s = opravPostup(null); for (const d of ['2026-12-30', '2026-12-31', '2027-01-01']) s.vyzvy[d] = { hvezdy: 1 };
  assert.equal(serie(s, '2027-01-01'), 3); assert.equal(serie(s, '2027-01-02'), 3, 'dnešek ještě jde stihnout'); assert.equal(serie(s, '2027-01-03'), 0);
});

test('rozehraná výzva jde uložit a otevřít', () => {
  const [den] = dny(1), v = vyzvaDne(den), m = vytvorMapu(v.mapa), h = odehraj(novaHra(m, v.hra), 0.9, 5), d = JSON.parse(JSON.stringify(zabal(h)));
  assert.equal(nahled(d, MAPY).vyzva, den); assert.equal(nahled({ ...d, vyzva: 'zítra' }, MAPY), null);
  const n = rozbal(novaHra(m, v.hra), d); assert.equal(n.vyzva, den); assert.equal(n.veze.length, h.veze.length); assert.equal(n.cukr, h.cukr); odehraj(n, 0.9, 7); assert.equal(n.cilVln, VLN);
});
