// Denní výzva: z data vyjde vždycky stejný stůl, prostření, nabídka nádobí, okolnosti i pořadí vln. Kuchařka v ní neplatí, ať mají všichni stejně.
import { nahoda } from './matika.js';
import { slozUpravy } from './upravy.js';
import { OKOLNOSTI } from '../data/okolnosti.js';
import { VEZE } from '../data/veze.js';
import { MAPY } from '../data/mapy.js';

export const VLN = 15;
const W = 22, H = 13;

/** Den hráče jako „2026-12-22“ (podle jeho hodin, ne podle Greenwiche). */
export const denZ = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const jeDen = (x) => typeof x === 'string' && /^20\d\d-[01]\d-[0-3]\d$/.test(x);
const POMOCNICI = Object.keys(VEZE).filter((k) => ['past', 'podpora'].includes(VEZE[k].druh));
const seminkoDne = (den) => { let a = 2166136261; for (const z of 'dort' + den) a = Math.imul(a ^ z.charCodeAt(0), 16777619); return a >>> 0; };
const cele = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const zamichej = (r, pole) => { const o = [...pole]; for (let i = o.length - 1; i > 0; i--) { const j = cele(r, 0, i); [o[i], o[j]] = [o[j], o[i]]; } return o; };

/** Vlnitá cesta přes stůl: tři nebo čtyři zatáčky nahoru a dolů, občas zrcadlově. Prostřeno je jako na některé mapě kampaně a kolem cesty stojí její věci. */
export function nahodnyStul(r, id) {
  const vzor = MAPY[cele(r, 0, MAPY.length - 1)], veci = [...new Map(vzor.prekazky.map(([, , vel, druh]) => [druh, vel]))];
  const n = r() < 0.55 ? 3 : 4, mezera = n === 3 ? [5, 6] : [4, 4], sl = []; let c = cele(r, 3, n === 3 ? 6 : 4);
  for (let i = 0; i < n; i++) { sl.push(Math.min(c, 17)); c += cele(r, ...mezera); }
  let hore = r() < 0.5; const radek = () => { hore = !hore; return hore ? cele(r, 2, 4) : cele(r, 8, 10); };
  let y = radek(); const body = [[-1, y]]; for (const s of sl) { body.push([s, y]); y = radek(); body.push([s, y]); } body.push([19, y]);
  const zrcadlo = r() < 0.5, cesta = zrcadlo ? body.map(([s, q]) => [W - 1 - s, q]) : body, konec = cesta.at(-1);
  const kCeste = (s, q) => { let d = Infinity; for (let i = 1; i < cesta.length; i++) { const [a, b] = [cesta[i - 1], cesta[i]], x = Math.min(Math.max(s, Math.min(a[0], b[0])), Math.max(a[0], b[0])), z = Math.min(Math.max(q, Math.min(a[1], b[1])), Math.max(a[1], b[1])); d = Math.min(d, Math.hypot(s - x, q - z)); } return d; };
  const prekazky = [];
  for (const [druh, vel] of zamichej(r, veci).slice(0, 5)) for (let pokus = 0; pokus < 30; pokus++) {
    const s = cele(r, 0, W - 1), q = cele(r, 0, H - 1);
    if (kCeste(s, q) < vel / 2 + 1.35 || Math.hypot(s - konec[0], q - konec[1]) < 3.2 || prekazky.some((p) => Math.hypot(p[0] - s, p[1] - q) < 3)) continue;
    prekazky.push([s, q, vel, druh]); break;
  }
  return { id, prostreno: vzor.id, sloupcu: W, radku: H, cukr: 260, drobku: 20, cesty: [cesta], prekazky };
}

const hotove = new Map();
export function vyzvaDne(den) {
  if (hotove.has(den)) return hotove.get(den);
  const r = nahoda(seminkoDne(den)), mapa = nahodnyStul(r, 'vyzva-' + den);
  // čtyři druhy nádobí: aspoň jedno na létající, jedno silné na zem a nejvýš jeden pomocník, který sám nestřílí
  const naVzduch = zamichej(r, ['peprenka', 'placacka'])[0], naZem = zamichej(r, ['toustovac', 'mixer', 'horak'])[0], zbytek = zamichej(r, Object.keys(VEZE).filter((k) => k !== naVzduch && k !== naZem)), treti = zbytek[0], ctvrty = zbytek.slice(1).find((k) => !(POMOCNICI.includes(treti) && POMOCNICI.includes(k))), vyber = [naVzduch, naZem, treti, ctvrty];
  const [a, ...dalsi] = zamichej(r, OKOLNOSTI), b = dalsi.find((o) => !a.ne.includes(o.id)), okolnosti = [a, b];
  // vlny jsou ty známé, jen přeházené v podobně těžkých skupinách; šéfové zůstávají na 10. a 15. místě
  const poradi = [1, ...zamichej(r, [2, 3, 4, 5]), ...zamichej(r, [6, 7, 8, 9]), 10, ...zamichej(r, [11, 12, 13, 14, 16]).slice(0, 4), 15];
  const v = { den, mapa, veze: Object.keys(VEZE).filter((k) => vyber.includes(k)), okolnosti: okolnosti.map((o) => o.id), seminko: cele(r, 1, 1e6) };
  v.hra = { obtiznost: 'stredni', seminko: v.seminko, cilVln: VLN, vyzva: den, upravy: { ...slozUpravy(okolnosti.map((o) => o.upravy)), veze: v.veze, poradi } };
  hotove.set(den, v); return v;
}

// ---------- výsledky ----------
const lepsi = (a, b) => (a.hvezdy !== b.hvezdy ? a.hvezdy > b.hvezdy : a.vlna !== b.vlna ? a.vlna > b.vlna : a.zbylo > b.zbylo);
/** Zapíše dohraný pokus. V tabulce zůstává nejlepší výsledek dne a kolikátý pokus to byl. */
export function zapisVyzvu(p, h) {
  const d = p.vyzvy[h.vyzva] ?? { pokusu: 0, vyplaceno: 0, hvezdy: 0, vlna: 0, zbylo: 0, drobku: h.drobku }, ted = { hvezdy: h.vyhrano, vlna: h.vyhrano ? h.cilVln : h.vlna - 1, zbylo: h.drobku - h.ztraceno };
  d.pokusu++; if (d.pokusu === 1 || lepsi(ted, d)) Object.assign(d, ted, { drobku: h.drobku, kolikaty: d.pokusu });
  p.vyzvy[h.vyzva] = d; for (const k of Object.keys(p.vyzvy).sort().slice(0, -60)) delete p.vyzvy[k];
  return d;
}
/** Kolik dní po sobě (končí dneškem nebo včerejškem) má hráč výzvu vyhranou. */
export function serie(p, dnes) {
  const [r, m, d] = dnes.split('-').map(Number); let n = 0;
  for (let i = 0; i < 60; i++) { if (p.vyzvy[denZ(new Date(r, m - 1, d - i, 12))]?.hvezdy) n++; else if (i > 0) break; }
  return n;
}
