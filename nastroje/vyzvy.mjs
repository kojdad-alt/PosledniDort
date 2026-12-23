// Jak těžké jsou denní výzvy: node nastroje/vyzvy.mjs [od 2026-12-22] [kolik dní]. Robot je odehraje a vypíše, co ztratil.
import { vytvorMapu } from '../src/jadro/mapa.js'; import { novaHra, hvezdy } from '../src/jadro/hra.js'; import { odehraj } from '../src/jadro/robot.js'; import { vyzvaDne, denZ } from '../src/jadro/vyzva.js';
const [od = '2026-12-22', kolik = 30] = process.argv.slice(2), [r, m, d] = od.split('-').map(Number), pocet = [0, 0, 0, 0], podle = {};
for (let i = 0; i < +kolik; i++) {
  const den = denZ(new Date(r, m - 1, d + i, 12)), v = vyzvaDne(den), mapa = vytvorMapu(v.mapa);
  const vys = [0.5, 0.95].map((um) => { const h = odehraj(novaHra(mapa, v.hra), um, v.hra.cilVln, 1), s = h.stav === 'konec' ? 0 : hvezdy(h); pocet[s]++; for (const o of v.okolnosti) (podle[o] ??= []).push(s); return `${s ? '★'.repeat(s).padEnd(3) : 'pád ' + h.vlna}(−${h.ztraceno})`; });
  console.log(den, `cesta ${mapa.cesty[0].delka.toFixed(0).padStart(3)}`, vys.join(' '), v.okolnosti.join('+').padEnd(20), v.veze.join(','));
}
console.log('prohry/★/★★/★★★:', pocet.join(' / '), '|', Object.entries(podle).map(([k, a]) => `${k} ${(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1)}`).join(', '));
