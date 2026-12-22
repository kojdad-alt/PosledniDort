// Robot, který hru hraje sám. Slouží k ladění obtížnosti a testům, hráče nahrazovat nemá. um 0..1 = jak dobře volí.
import { VEZE, cenaVylepseni } from '../data/veze.js';
import { postav, vylepsi, pustVlnu, krok, muzuStavet } from './hra.js';
import { slozVlnu } from './vlny.js';
import { HMYZ } from '../data/hmyz.js';
import { nahoda } from './matika.js';

/** Kolik metrů cesty věž z políčka pokryje. */
function pokryti(mapa, x, z, dosah, vzduch) {
  let n = 0; for (const c of vzduch ? mapa.vzdusne : mapa.cesty) for (let i = 0; i < c.body.length; i += 2) if (Math.hypot(c.body[i][0] - x, c.body[i][1] - z) < dosah) n++;
  return n;
}
export function novyRobot(um = 0.8, seminko = 1) { return { um, r: nahoda(seminko * 31 + 7), plan: 0 }; }

export function tahRobota(b, h) {
  for (let pokusu = 0; pokusu < 12; pokusu++) {
    const pristi = slozVlnu(h.vlna + 1, h.mapa.def.vlny), dalsi = slozVlnu(h.vlna + 2, h.mapa.def.vlny), vzduchu = [...pristi, ...dalsi].some(([d]) => HMYZ[d].let), proti = h.veze.filter((v) => v.typ === 'placacka').length, zem = h.veze.filter((v) => v.typ !== 'placacka');
    let typ;
    if (vzduchu && proti < 1 + h.vlna / 7 && h.vlna > 2) typ = 'placacka';
    else { const poradi = ['peprenka', 'peprenka', 'zmrzlina', 'toustovac', 'mixer', 'peprenka', 'horak', 'toustovac', 'zmrzlina', 'mixer', 'horak', 'peprenka']; typ = b.r() < b.um ? poradi[zem.length % poradi.length] : Object.keys(VEZE)[(b.r() * 6) | 0]; }
    // dobrý hráč víc vylepšuje, než staví
    const kandidati = h.veze.filter((v) => v.uroven < 3).sort((a, c) => a.uroven - c.uroven || c.dmg - a.dmg);
    if (zem.length >= 4 + h.vlna * 0.45 && kandidati.length) {
      const v = kandidati[0], volba = v.uroven === 2 ? VEZE[v.typ].volby[(b.r() * 2) | 0].id : null;
      if (h.cukr >= cenaVylepseni(v.typ, v.uroven, volba)) { vylepsi(h, v, volba); continue; }
      return;
    }
    if (h.cukr < VEZE[typ].urovne[0].cena) return;
    let nej = null, nejS = -1; const V = VEZE[typ], dosah = V.urovne[0].dosah;
    for (let r = 0; r < h.mapa.H; r++) for (let s = 0; s < h.mapa.W; s++) { if (!muzuStavet(h, typ, s, r)) continue; const p = h.mapa.stred(s, r), sk = pokryti(h.mapa, p.x, p.z, dosah, typ === 'placacka') * (1 - (1 - b.um) * b.r()); if (sk > nejS) { nejS = sk; nej = [s, r]; } }
    if (!nej || !postav(h, typ, ...nej)) return;
  }
}
/** Odehraje hru do vlny `konec` nebo do prohry. */
export function odehraj(h, um = 0.8, konec = h.cilVln, seminko = 1) {
  const b = novyRobot(um, seminko); let k = 0;
  while (h.stav !== 'konec' && h.vlna < konec) { tahRobota(b, h); pustVlnu(h); while (h.stav === 'vlna' && k < 60 * 60 * 60) { krok(h); k++; if (k % 240 === 0) tahRobota(b, h); h.udalosti.length = 0; } if (k >= 60 * 60 * 60) break; }
  return h;
}
