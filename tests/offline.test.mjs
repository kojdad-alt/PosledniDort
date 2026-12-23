import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { webcrypto } from 'node:crypto';

const koren = path.resolve(import.meta.dirname, '..'), ADRESA = 'https://hra.test/PosledniDort/';
/** Spustí sw.js proti souborům na disku; `chyby` simulují výpadek serveru, `uprav` jinou verzi souboru. */
function sw({ chyby = new Set(), uprav = {} } = {}) {
  const mista = new Map(), zpravy = [], posluchaci = {};
  const caches = { async open(n) { if (!mista.has(n)) mista.set(n, new Map()); const m = mista.get(n); return { async match(u) { return m.get(String(u))?.clone(); }, async put(u, o) { m.set(String(u), o); } }; }, async keys() { return [...mista.keys()]; }, async delete(n) { return mista.delete(n); } };
  const fetch = async (url) => { const p = decodeURIComponent(new URL(url).pathname.replace('/PosledniDort/', '')) || 'index.html', f = path.join(koren, p); if (chyby.has(p) || !fs.existsSync(f)) return new Response('', { status: 404 }); return new Response(uprav[p] ?? fs.readFileSync(f)); };
  const self = { location: ADRESA + 'sw.js', addEventListener: (k, f) => { posluchaci[k] = f; }, clients: { matchAll: async () => [{ postMessage: (z) => zpravy.push(z) }] } }, c = vm.createContext({ self, caches, fetch, URL, Response, TextDecoder, TextEncoder, Uint8Array, crypto: webcrypto, Date, console });
  vm.runInContext(fs.readFileSync(path.join(koren, 'sw.js'), 'utf8') + ';self.v = { zkontroluj, cti };', c); return { ...self.v, mista, zpravy, chyby, uprav };
}
test('service worker najde celou hru sám a žádný odkaz nevede do prázdna', async () => {
  const s = sw(); await s.zkontroluj(); const m = [...s.mista.get('dort-verze-' + (await s.cti('aktivni'))).keys()].map((u) => u.replace(ADRESA, ''));
  for (const p of ['', 'style.css', 'manifest.webmanifest', 'vendor/three.min.js', 'src/main.js', 'src/jadro/hra.js', 'src/texty/en.js', 'ikony/ikona.svg', 'ikony/ikona-512.png']) assert.ok(m.includes(p), `chybí ${p || 'index.html'}`);
  for (const p of m.filter((x) => /^src\/.*\.js$/.test(x))) for (const [, x] of fs.readFileSync(path.join(koren, p), 'utf8').matchAll(/from '(\.[^']+)'/g)) assert.ok(m.includes(path.posix.join(path.posix.dirname(p), x)), `${p} → ${x}`);
});
test('nová verze se vymění až napodruhé a celá, výpadek serveru nic nerozbije', async () => {
  const s = sw(); await s.zkontroluj(); const a = await s.cti('aktivni'); s.uprav['style.css'] = 'body{}'; s.chyby.add('src/zvuk.js');
  await assert.rejects(s.zkontroluj()); assert.equal(await s.cti('aktivni'), a); s.chyby.clear();
  await s.zkontroluj(); assert.equal(await s.cti('aktivni'), a, 'poprvé jen kandidát'); assert.equal(s.zpravy.length, 0);
  await s.zkontroluj(); const b = await s.cti('aktivni'); assert.notEqual(b, a); assert.deepEqual(s.zpravy, ['nova-verze']); assert.ok(s.mista.has('dort-verze-' + a), 'předchozí verze zůstává pro otevřené stránky');
  s.uprav['style.css'] = 'html{}'; await s.zkontroluj(); await s.zkontroluj(); assert.ok(!s.mista.has('dort-verze-' + a)); assert.equal([...s.mista.keys()].filter((k) => k.startsWith('dort-verze-')).length, 2);
});
