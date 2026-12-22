// Vyplatí se každá věž? Přidá ji k malé stálé obraně, pustí typické vlny s odolnějším hmyzem (ať nic nespadne hned)
// a spočítá, kolik ran obrana dá navíc na 100 cukru. Počítá se tím i zpomalení, med a lednička.  node nastroje/hodnota.mjs [věž]
import { vytvorMapu } from '../src/jadro/mapa.js'; import { novaHra, postav, vylepsi, pustVlnu, krok, mistoPro, kamStoji } from '../src/jadro/hra.js'; import { hodnotaMista } from '../src/jadro/robot.js';
import { sila } from '../src/jadro/vlny.js'; import { MAPY } from '../src/data/mapy.js'; import { VEZE } from '../src/data/veze.js';
// zkušební vlny jsou pevné, ať jdou čísla porovnat, i když se vlny ve hře změní
const VLNY = { zem: [9, 14, 16, 21], vzduch: [11, 18, 23], sef: [10] }, ZKUSEBNI = {
  9: [['beruska', 6, 1.6, 0], ['mravenec', 14, 0.5, 4]], 14: [['mravenec', 40, 0.28, 0]], 16: [['snek', 14, 1.3, 0], ['beruska', 8, 1.2, 6]], 21: [['housenka', 20, 0.8, 0], ['snek', 12, 1.2, 6]],
  11: [['moucha', 14, 0.7, 0], ['blecha', 12, 0.5, 5]], 18: [['mura', 10, 1, 0], ['moucha', 14, 0.6, 3], ['snek', 8, 1.6, 4]], 23: [['srsen', 2, 5, 0], ['moucha', 24, 0.5, 4]], 10: [['rohac', 1, 1, 0], ['mravenec', 12, 0.8, 4]],
};
const mapa = vytvorMapu({ ...MAPY[0], odolnost: 1, vlny: ZKUSEBNI }), TUHOST = 3;
const OBRANA = [['peprenka', 8, 6, 2], ['toustovac', 8, 5, 1], ['zmrzlina', 5, 6, 0], ['peprenka', 14, 4, 2], ['horak', 10, 7, 0]];
function zaklad() { const h = novaHra(mapa); h.cukr = 1e7; for (const [t, s, r, u] of OBRANA) { const v = postav(h, t, s, r); for (let i = 0; i < u; i++) vylepsi(h, v); } return h; }
/** Kolik životů (v násobcích 1. vlny) obrana ve vlně ubere. */
function zmer(vlna, pridej) {
  const h = zaklad(), v = pridej?.(h); h.O = { hp: TUHOST, cukr: 1 }; h.vlna = vlna - 1; h.drobku = h.dort = 1e6; pustVlnu(h); if (pridej && !v) return 0;
  for (let i = 0; i < 60 * 110 && h.stav === 'vlna'; i++) { krok(h); h.udalosti.length = 0; } return h.veze.reduce((a, x) => a + x.dmg, 0) / sila(vlna);
}
const bez = Object.fromEntries(Object.values(VLNY).flat().map((v) => [v, zmer(v)]));
function mista(typ) { const h = zaklad(), o = []; for (let r = 0; r < mapa.H; r++) for (let s = 0; s < mapa.W; s++) if (mistoPro(h, typ, s, r) && !h.veze.some((v) => v.s === s && v.r === r)) o.push([s, r, hodnotaMista(h, typ, kamStoji(h, typ, s, r), VEZE[typ].urovne[0].dosah)]); return o.sort((a, b) => b[2] - a[2]).filter((_, i) => i < 9 && i % 3 === 0); }
console.log('rány navíc na 100 cukru'.padEnd(26) + 'cena   zem  vzduch  šéf    celkem');
const vse = [];
for (const [typ, V] of Object.entries(VEZE)) {
  if (process.argv[2] && typ !== process.argv[2]) continue; const M = mista(typ);
  for (const [u, volba] of [[0], [1], [2], ...V.volby.map((x) => [3, x.id])]) {
    let nej = null;
    for (const [s, r] of M) {
      let cena = 0; const p = (h) => { const v = postav(h, typ, s, r); for (let i = 0; v && i < u; i++) vylepsi(h, v, i === 2 ? volba : null); cena = v?.stalo; return v; };
      const d = Object.fromEntries(Object.entries(VLNY).map(([k, vl]) => [k, vl.reduce((a, x) => a + zmer(x, p) - bez[x], 0) / vl.length])), c = (d.zem * 0.6 + d.vzduch * 0.3 + d.sef * 0.1) / cena * 100; if (!nej || c > nej.c) nej = { ...d, c, cena };
    }
    vse.push(nej.c); const n = (x) => (x / nej.cena * 100).toFixed(0).padStart(6); console.log(`${typ} ${volba ?? u + 1}`.padEnd(26) + String(nej.cena).padStart(4) + n(nej.zem) + n(nej.vzduch) + n(nej.sef) + nej.c.toFixed(0).padStart(9) + '  ' + '#'.repeat(Math.round(nej.c / 6)));
  }
}
vse.sort((a, b) => a - b); console.log(`medián ${vse[vse.length >> 1].toFixed(0)}, nejslabší ${vse[0].toFixed(0)}, nejsilnější ${vse.at(-1).toFixed(0)}`);
