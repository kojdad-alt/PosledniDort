// Hra bez internetu a bezpečné aktualizace.
// Verze = úplná sada souborů stažená najednou. Seznam se nikde nepíše: vyčte se z index.html a z importů.
// Hráč dostane vždycky jen jednu celou verzi, nikdy půlku staré a půlku nové. Nová se použije při dalším načtení stránky.
const KOREN = new URL('./', self.location).href, VERZE = 'dort-verze-', STAV = 'dort-stav';

/** Na co soubor odkazuje: skripty a styly ze stránky, importy z modulů, ikony z manifestu. */
function odkazy(url, text) {
  const cesta = new URL(url).pathname, v = [], najdi = (re) => { for (const m of text.matchAll(re)) v.push(m[1]); };
  if (/(\/|\.html)$/.test(cesta)) najdi(/\b(?:src|href)="([^"#]+)"/g);
  else if (/\.js$/.test(cesta) && !cesta.includes('/vendor/')) { najdi(/\b(?:import|export)\b[^;'"`]*?\bfrom\s*['"](\.[^'"]+)['"]/g); najdi(/\bimport\s*\(?\s*['"](\.[^'"]+)['"]/g); }
  else if (/\.css$/.test(cesta)) najdi(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g);
  else if (/\.webmanifest$/.test(cesta)) v.push(...(JSON.parse(text).icons ?? []).map((i) => i.src));
  return [...new Set(v.map((x) => new URL(x, url).href))].filter((x) => x.startsWith(KOREN));
}
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');

/** Stáhne celou hru. Když chybí jediný soubor, vyhodí chybu a nic se nezmění. */
async function stahniVse() {
  const mam = new Map(), vidano = new Set([KOREN]); let vrstva = [KOREN];
  while (vrstva.length) {
    const dalsi = await Promise.all(vrstva.map(async (url) => {
      const o = await fetch(url, { cache: 'no-cache' }); if (!o.ok) throw new Error(`${o.status} ${url}`);
      const telo = await o.arrayBuffer(); mam.set(url, { telo, typ: o.headers.get('content-type') ?? 'application/octet-stream', otisk: hex(await crypto.subtle.digest('SHA-256', telo)) });
      return /(\/|\.(html|js|css|webmanifest))$/.test(new URL(url).pathname) ? odkazy(url, new TextDecoder().decode(telo)) : [];
    }));
    vrstva = [...new Set(dalsi.flat())].filter((u) => !vidano.has(u)); vrstva.forEach((u) => vidano.add(u));
  }
  const popis = [...mam].map(([u, s]) => u + s.otisk).sort().join('\n'); return { mam, otisk: hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(popis))).slice(0, 16) };
}
const klic = (k) => new URL('__stav/' + k, KOREN).href;
const cti = async (k) => (await (await caches.open(STAV)).match(klic(k)))?.text(), zapis = async (k, v) => (await caches.open(STAV)).put(klic(k), new Response(v));

let hleda = null;
/** Podívá se po nové verzi. Vymění ji, až když ji uvidí dvakrát stejnou: uprostřed nahrávání na server by se smíchala se starou. */
function zkontroluj() {
  return (hleda ??= (async () => {
    const { mam, otisk } = await stahniVse(), ted = await cti('aktivni'); if (otisk === ted) return;
    if (ted && (await cti('kandidat')) !== otisk) { await zapis('kandidat', otisk); return; }
    const c = await caches.open(VERZE + otisk); await Promise.all([...mam].map(([u, s]) => c.put(u, new Response(s.telo, { headers: { 'content-type': s.typ } }))));
    await zapis('aktivni', otisk); for (const k of await caches.keys()) if (k.startsWith(VERZE) && ![otisk, ted].includes(k.slice(VERZE.length))) await caches.delete(k);
    if (ted) for (const k of await self.clients.matchAll({ includeUncontrolled: true })) k.postMessage('nova-verze');
  })().finally(() => { hleda = null; }));
}

const klienti = new Map(); let naposled = 0;
async function odpovez(e) {
  const stranka = e.request.mode === 'navigate', u = new URL(e.request.url), verze = (!stranka && klienti.get(e.clientId)) || (await cti('aktivni')), cil = /\/(index\.html)?$/.test(u.pathname) ? KOREN : u.origin + u.pathname;
  if (stranka && verze) { klienti.set(e.resultingClientId, verze); if (klienti.size > 30) klienti.delete(klienti.keys().next().value); }
  const o = verze && (await (await caches.open(VERZE + verze)).match(cil)); return o || fetch(e.request);
}
self.addEventListener('install', (e) => { e.waitUntil(zkontroluj().then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener('message', (e) => { if (e.data === 'zkontroluj') e.waitUntil(zkontroluj().catch(() => {})); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(KOREN)) return; e.respondWith(odpovez(e));
  // kontrola běží i odsud, aby se opravená verze dostala i k tomu, komu by se rozbitá stránka vůbec nespustila
  if (e.request.mode === 'navigate' && Date.now() - naposled > 60000) { naposled = Date.now(); e.waitUntil(zkontroluj().catch(() => {})); }
});
