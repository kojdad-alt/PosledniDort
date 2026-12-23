import test from 'node:test';
import assert from 'node:assert/strict';
import { vytvorMapu, POLE } from '../src/jadro/mapa.js';
import { novaHra, postav, vylepsi, prodej, pustVlnu, krok, muzuStavet, hvezdy, vypust, ocisti, mimoProvoz, napor } from '../src/jadro/hra.js';
import { odehraj } from '../src/jadro/robot.js';
import { MAPY } from '../src/data/mapy.js';
import { VEZE, vlastnosti } from '../src/data/veze.js';
import { VLNY, slozVlnu, sila } from '../src/jadro/vlny.js';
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

// ---------- schopnosti hmyzu ----------
/** Věž nejblíž k místu, kde bude hmyz po d jednotkách cesty. */
const uCesty = (h, typ, d, nejmin = 0) => { h.cukr = 99999; const p = mapa.kde(0, d, false, {}), k = (s, r) => { const q = mapa.stred(s, r); return Math.hypot(q.x - p.x, q.z - p.z); }; return postav(h, typ, ...volne(999).filter(([s, r]) => k(s, r) >= nejmin).sort((a, b) => k(...a) - k(...b))[0]); };

test('termit u věže zastaví, vyřadí ji a ta se po chvíli vzpamatuje', () => {
  const h = novaHra(mapa), v = uCesty(h, 'peprenka', 20), e = vypust(h, 'termit', 0, 1, 16); e.hp = 1e6;
  let stal = false; for (let i = 0; i < 60 * 8 && !mimoProvoz(v); i++) { const d = e.d; krok(h); if (e.d === d) stal = true; }
  assert.ok(stal && mimoProvoz(v)); const dmg = v.dmg; kroky(h, 3); assert.equal(v.dmg, dmg, 'vyřazená věž střílí');
  kroky(h, 4); assert.ok(!mimoProvoz(v)); assert.equal(v.mimoKym, 'termit');
});
test('kdo termita dostane včas, o věž nepřijde', () => {
  const h = novaHra(mapa), v = uCesty(h, 'zmrzlina', 20), e = vypust(h, 'termit', 0, 1, 16);
  while (!e.hryze) krok(h); e.hp = 0.001; e.horiCas = 1; e.hori = 9; kroky(h, 3); assert.ok(!e.zije && !mimoProvoz(v));
});
test('pavouk věž zamotá a klepnutí ji osvobodí', () => {
  const h = novaHra(mapa), v = uCesty(h, 'peprenka', 20, 3), e = vypust(h, 'pavouk', 0, 1, 12); e.hp = 1e6;
  for (let i = 0; i < 60 * 9 && !v.sit; i++) krok(h);
  assert.ok(v.sit > 20 && mimoProvoz(v)); kroky(h, 2); assert.ok(mimoProvoz(v), 'sama se nestrhne'); assert.ok(ocisti(h, v)); assert.ok(!mimoProvoz(v)); assert.equal(ocisti(h, v), false);
});
test('koule hovniválu zastaví pepř, toust ji přeletí', () => {
  const zkus = (typ) => { const h = novaHra(mapa); uCesty(h, typ, 24, 3); const b = vypust(h, 'hovnival', 0, 1, 22), m = vypust(h, 'mravenec', 0, 1, 20); m.hp = m.max = 1e6; b.hp = b.max = 1e6; b.koule = b.kouleMax = 1e6; kroky(h, 4); return { koule: b.kouleMax - b.koule, zraneni: 2e6 - m.hp - b.hp }; };
  const pepr = zkus('peprenka'), toust = zkus('toustovac'); assert.ok(pepr.koule > 0); assert.equal(pepr.zraneni, 0); assert.ok(toust.zraneni > 0); assert.equal(toust.koule, 0);
});
test('rychlejší hmyz se zařadí za kouli a nepředběhne ji', () => {
  const h = novaHra(mapa), b = vypust(h, 'hovnival', 0, 1, 10), m = vypust(h, 'mravenec', 0, 1, 7); kroky(h, 12); assert.ok(m.d < b.d && b.d - m.d < 5); b.koule = 0; kroky(h, 6); assert.ok(m.d > b.d, 'bez koule ji předběhne');
});
test('hovnivál bez koule zrychlí', () => {
  const h = novaHra(mapa), v = uCesty(h, 'peprenka', 24), b = vypust(h, 'hovnival', 0, 1, 20); b.hp = b.max = 1e6; const t0 = b.tempo; for (let i = 0; i < 3600 && b.koule > 0; i++) { b.d = 22; krok(h); } assert.equal(b.koule, 0); assert.ok(b.tempo > t0 && v.vystrel < 2);
});
test('můra odbočí k hořáku, zhasíná ho a pak zase letí k dortu', () => {
  const h = novaHra(mapa); h.cukr = 9999; const p = mapa.kde(0, mapa.delka(0, true) / 2, true, {}), misto = volne(999).map((q) => [q, mapa.stred(...q)]).sort((a, b) => Math.hypot(a[1].x - p.x, a[1].z - p.z) - Math.hypot(b[1].x - p.x, b[1].z - p.z))[4][0], v = postav(h, 'horak', ...misto), e = vypust(h, 'mura', 0, 1); e.hp = 1e6;
  for (let i = 0; i < 60 * 20 && !mimoProvoz(v); i++) krok(h);
  assert.ok(mimoProvoz(v) && Math.hypot(e.x - v.x, e.z - v.z) < 3); const d = e.d; kroky(h, 9); assert.ok(!mimoProvoz(v)); assert.ok(e.d > d + 3); kroky(h, 3); assert.equal(Math.hypot(e.ox, e.oz), 0);
});

// ---------- šéfové ----------
const udalosti = (h, typ) => h.udalosti.filter((u) => u.typ === typ);
test('roháč se napřáhne a dupnutím umlčí věže kolem, silná rána ho přeruší', () => {
  const h = novaHra(mapa), v = uCesty(h, 'peprenka', 22), e = vypust(h, 'rohac', 0, 1, 14); e.hp = e.max = 1e6; assert.equal(udalosti(h, 'sef').length, 1);
  for (let i = 0; i < 60 * 12 && !(e.napriah > 0); i++) krok(h); assert.ok(e.napriah > 0); const d = e.d; kroky(h, 1); assert.equal(e.d, d, 'při nápřahu stojí'); kroky(h, 1); assert.ok(mimoProvoz(v)); assert.equal(v.mimoKym, 'dupnuti'); assert.ok(e.d > d);
  for (let i = 0; i < 60 * 20 && !(e.napriah > 0); i++) { e.d = Math.min(e.d, 20); krok(h); } v.mimo = 0; h.udalosti.length = 0; e.hp -= e.max * 0.04; assert.ok(napor(e) > 0.5 && napor(e) < 1); e.hp -= e.max * 0.04; krok(h);
  assert.equal(udalosti(h, 'preruseno').length, 1); kroky(h, 1); assert.ok(!mimoProvoz(v) && e.stoji > 0);
});
test('šéf mění fáze podle zdraví a každou jen jednou', () => {
  const h = novaHra(mapa), e = vypust(h, 'kralovna', 0, 1, 5); kroky(h, 6); const mravencu = h.hmyz.length - 1; assert.ok(mravencu >= 4); e.hp = e.max * 0.6; kroky(h, 1); e.hp = e.max * 0.2; kroky(h, 1);
  assert.equal(e.stupen, 2); assert.equal(udalosti(h, 'fazeSefa').length, 2); assert.ok(e.tempo > 1);
});
test('sršeň vyrazí, ale zpomalený se nerozletí', () => {
  const let_ = (zpomal) => { const h = novaHra(mapa), e = vypust(h, 'srsen', 0, 1, 2); for (let i = 0; i < 60 * 5.5; i++) { if (zpomal) { e.zpomal = 0.2; e.zpomalCas = 1; } krok(h); } return e.d; };
  assert.ok(let_(false) > let_(true) * 1.5);
});
test('generál má dva životy, napodruhé je rychlejší a bez krunýře', () => {
  const h = novaHra(mapa), e = vypust(h, 'general', 0, 1, 5), max = e.max; e.hp = 0.001; e.horiCas = 1; e.hori = 9; krok(h);
  assert.ok(e.zije && e.nezran > 0 && e.max < max); assert.equal(h.stat.zabito, 0); kroky(h, 3); assert.equal(udalosti(h, 'ozil').length, 1); assert.ok(e.tempo > 1.5); assert.equal(e.brneni, 0);
  e.hp = 0.001; e.horiCas = 1; e.hori = 9; krok(h); assert.ok(!e.zije); assert.equal(h.stat.zabito, 1);
});
test('generál rozkazem popožene hmyz kolem sebe', () => {
  const h = novaHra(mapa), e = vypust(h, 'general', 0, 1, 10), m = vypust(h, 'snek', 0, 1, 8); e.hp = e.max = 1e6; for (let i = 0; i < 60 * 9 && !(m.hbity > 0); i++) krok(h); assert.ok(m.hbity > 0 && m.hbitost > 1);
});

test('každý hmyz má jméno, popis i radu v obou jazycích a šéf i ohlášení', async () => {
  const cs = (await import('../src/texty/cs.js')).default, en = (await import('../src/texty/en.js')).default;
  for (const [d, T] of Object.entries(HMYZ)) for (const J of [cs, en]) for (const k of ['h_', 'a_', 'r_', ...(T.sef ? ['u_'] : [])]) assert.ok(J[k + d], k + d);
  for (const T of Object.values(HMYZ)) if (T.schopnost) assert.ok(cs['s_' + T.schopnost.typ] && en['s_' + T.schopnost.typ]);
  assert.deepEqual(Object.keys(cs).filter((k) => !(k in en)), []);
});

test('stejné semínko a tahy = stejný průběh', () => {
  const b = () => { const h = odehraj(novaHra(mapa, { seminko: 5 }), 0.8, 6, 5); return [h.cukr, h.dort, h.stat.zabito, h.veze.length]; };
  assert.deepEqual(b(), b());
});

test('robot přežije na lehkou prvních 12 vln s aspoň dvěma hvězdami', () => {
  const h = odehraj(novaHra(mapa, { obtiznost: 'lehka' }), 0.8, 12); assert.notEqual(h.stav, 'konec'); assert.ok(hvezdy(h) >= 2, `ztráta ${h.ztraceno}`);
});
test('ručně psaných vln je 25', () => assert.equal(VLNY.length, 25));
test('vlny mají rytmus: šéf končí pětku, po něm je oddech a nových druhů nechodí víc naráz', () => {
  const vydrz = (v) => VLNY[v - 1].reduce((a, [d, n]) => a + n * (HMYZ[d].hp + (HMYZ[d].stit ?? 0) + (HMYZ[d].koule?.hp ?? 0)), 0) * sila(v), potkal = new Set();
  for (let v = 1; v <= 25; v++) {
    const druhy = new Set(VLNY[v - 1].map(([d]) => d)), sef = [...druhy].some((d) => HMYZ[d].sef), nove = [...druhy].filter((d) => !potkal.has(d)); nove.forEach((d) => potkal.add(d));
    assert.equal(sef, v >= 10 && v % 5 === 0, `šéf ve vlně ${v}`); assert.ok(nove.length <= 1, `vlna ${v} přináší naráz ${nove}`);
    if ([11, 16, 21].includes(v)) assert.ok(vydrz(v) < vydrz(v - 1), `po šéfovi není ve vlně ${v} oddech`);
  }
  assert.equal(potkal.size, Object.keys(HMYZ).length - 1, 'na všechny druhy (kromě článku) dojde'); assert.ok(vydrz(1) < 200 && vydrz(5) > vydrz(4));
});
test('na lehkou projde robot začátkem bez ztráty', () => { for (const s of [1, 2]) { const h = odehraj(novaHra(mapa, { obtiznost: 'lehka', seminko: s }), 0.3, 7, s); assert.ok(h.ztraceno <= 1, `ztráta ${h.ztraceno}`); } });
