import test from 'node:test';
import assert from 'node:assert/strict';
import { VZORKY, SR } from '../src/zvuk/vzorky.js';
import { VEZE } from '../src/data/veze.js';

/** Hrubý otisk zvuku: délka, těžiště spektra a jak rychle dozní. */
function otisk(d) {
  const N = 1024, E = []; let sf = 0, s = 0;
  for (let k = 1; k < 60; k++) { const f = 60 * 1.085 ** k; let a = 0, b = 0; for (let i = 0; i < Math.min(d.length, N * 6); i++) { const w = (Math.PI * 2 * f * i) / SR; a += d[i] * Math.cos(w); b += d[i] * Math.sin(w); } const p = a * a + b * b; sf += Math.log2(f) * p; s += p; E.push(p); }
  let c = 0, t = 0; for (let i = 0; i < d.length; i++) { c += d[i] * d[i]; t += d[i] * d[i] * i; }
  return [sf / s, Math.log2(t / c / SR)];
}
test('zvuky nepřebuzují, nejsou tiché a nelupnou na začátku ani na konci', () => {
  for (const [k, v] of Object.entries(VZORKY)) {
    const d = v(7); let max = 0; for (const x of d) { assert.ok(Number.isFinite(x), k); max = Math.max(max, Math.abs(x)); }
    assert.ok(max <= 0.93 && max > 0.5, `${k} ${max}`);
    if (k === 'mixer' || k === 'horak') assert.ok(Math.abs(d[0] - d.at(-1)) < 0.35, `${k}: smyčka nenavazuje ${d[0]} ${d.at(-1)}`); else assert.ok(Math.abs(d[0]) < 0.05 && Math.abs(d.at(-1)) < 0.05, k);
  }
});
test('každá věž i specialita, která střílí, má vlastní zvuk a zní jinak než ostatní', () => {
  const jm = Object.entries(VEZE).flatMap(([k, V]) => ({ kolem: [k], plamen: [k], past: ['lep', 'vcely'], podpora: [] })[V.druh] ?? [k, ...V.volby.map((x) => x.id)]);
  const o = jm.map((k) => { assert.ok(VZORKY[k], `chybí zvuk ${k}`); return [k, otisk(VZORKY[k](7))]; });
  for (let i = 0; i < o.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(o[i][1][0] - o[j][1][0], o[i][1][1] - o[j][1][1]) > 0.2, `${o[i][0]} a ${o[j][0]} znějí stejně`);
});
test('zvuky jsou měkké: nad 2 kHz skoro nic', async () => {
  const { filtr } = await import('../src/zvuk/vzorky.js');
  for (const [k, v] of Object.entries(VZORKY)) { const d = v(7), f = filtr(); let vys = 0, vse = 0; for (const x of d) { vys += f(x, 2000, 0.7).v ** 2; vse += x * x; } assert.ok(vys / vse < 0.06, `${k}: ${(vys / vse * 100).toFixed(1)} % nad 2 kHz`); }
});
test('na každý zvuk, který hra volá, je v přehrávači metoda a na metodu vzorek', async () => {
  const fs = await import('node:fs'), cti = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? cti(d + '/' + f.name) : f.name.endsWith('.js') ? [fs.readFileSync(d + '/' + f.name, 'utf8')] : []));
  const koren = new URL('../src', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'), zdroj = cti(decodeURIComponent(koren)).join('\n');
  globalThis.localStorage ??= { getItem: () => null, setItem() {} }; const { vytvorZvuk } = await import('../src/zvuk.js'), z = vytvorZvuk();
  for (const [, m] of zdroj.matchAll(/\bzvuk\.([a-zA-Z]+)\(/g)) assert.equal(typeof z[m], 'function', m);
  const { TRIKY } = await import('../src/data/triky.js'); for (const id of Object.keys(TRIKY)) assert.equal(typeof z[id], 'function', id);
  for (const [, k] of fs.readFileSync(new URL('../src/zvuk.js', import.meta.url), 'utf8').matchAll(/(?:hraj|zeStolu)\('(\w+)'/g)) assert.ok(VZORKY[k], k);
});
