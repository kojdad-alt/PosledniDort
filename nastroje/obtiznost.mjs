// Jak daleko se dostane robot různé šikovnosti: node nastroje/obtiznost.mjs [mapa]
import { vytvorMapu } from '../src/jadro/mapa.js'; import { novaHra, hvezdy } from '../src/jadro/hra.js'; import { odehraj } from '../src/jadro/robot.js'; import { MAPY } from '../src/data/mapy.js';
for (const def of MAPY.filter((m) => !process.argv[2] || m.id === process.argv[2])) {
  const mapa = vytvorMapu(def); console.log(`${def.id}: cesta ${mapa.cesty.map((c) => c.delka.toFixed(0)).join('+')}, volných políček ${Array.from({ length: mapa.W * mapa.H }, (_, i) => mapa.volne(i % mapa.W, (i / mapa.W) | 0)).filter(Boolean).length}`);
  for (const o of ['lehka', 'stredni', 'tezka']) for (const um of [0.3, 0.6, 0.95]) {
    const v = [1, 2, 3].map((s) => { const h = odehraj(novaHra(mapa, { obtiznost: o, seminko: s }), um, 25, s); return `${h.stav === 'konec' ? 'prohra ve vlně ' + h.vlna : 'výhra ' + '★'.repeat(hvezdy(h))} (ztráta ${h.ztraceno}, věží ${h.veze.length}, zbylo ${h.cukr})`; });
    console.log(`  ${o.padEnd(8)} um ${um}: ${v.join(' | ')}`);
  }
}
