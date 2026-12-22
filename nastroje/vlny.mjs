// Kde vlny bolí: node nastroje/vlny.mjs [obtížnost]. U každé vlny výdrž hmyzu, délka a kolik drobků v ní robot ztratí (průměr z 9 her).
import { vytvorMapu } from '../src/jadro/mapa.js'; import { novaHra, krok, pustVlnu } from '../src/jadro/hra.js'; import { novyRobot, tahRobota } from '../src/jadro/robot.js'; import { MAPY } from '../src/data/mapy.js'; import { VLNY, sila } from '../src/jadro/vlny.js'; import { HMYZ } from '../src/data/hmyz.js';
const mapa = vytvorMapu(MAPY[0]), o = process.argv[2] ?? 'stredni', ztrata = Array(26).fill(0), cas = Array(26).fill(0), her = Array(26).fill(0);
for (const um of [0.3, 0.6, 0.95]) for (const s of [1, 2, 3]) {
  const h = novaHra(mapa, { obtiznost: o, seminko: s }), b = novyRobot(um, s);
  while (h.stav !== 'konec' && h.vlna < 25) { tahRobota(b, h); pustVlnu(h); const z = h.ztraceno, t = h.cas; for (let k = 1; h.stav === 'vlna' && k < 36000; k++) { krok(h); if (k % 240 === 0) tahRobota(b, h); h.udalosti.length = 0; } ztrata[h.vlna] += h.ztraceno - z; cas[h.vlna] += h.cas - t; her[h.vlna]++; }
}
const vydrz = (v) => VLNY[v - 1].reduce((a, [d, n]) => a + n * ((HMYZ[d].hp + (HMYZ[d].stit ?? 0) + (HMYZ[d].koule?.hp ?? 0)) * (1 + (HMYZ[d].druhyZivot?.hp ?? 0)) + (HMYZ[d].rozpad ? HMYZ[HMYZ[d].rozpad[0]].hp * HMYZ[d].rozpad[1] : 0)), 0) * sila(v);
for (let v = 1; v <= 25; v++) console.log(String(v).padStart(2), String(Math.round(vydrz(v))).padStart(6), (cas[v] / her[v]).toFixed(0).padStart(4) + ' s', ('−' + (ztrata[v] / her[v]).toFixed(1)).padStart(6), `${her[v]} her `, VLNY[v - 1].map(([d, n]) => `${n}× ${d}`).join(', '));
