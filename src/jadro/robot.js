// Robot, který hru hraje sám. Slouží k ladění obtížnosti a testům, hráče nahrazovat nemá. um 0..1 = jak dobře volí.
import { VEZE } from '../data/veze.js';
import { postav, vylepsi, pustVlnu, krok, muzuStavet, cenaVeze, cenaDalsi, kamStoji, ocisti, povolena, slozeni } from './hra.js';
import { HMYZ } from '../data/hmyz.js';
import { nahoda } from './matika.js';
import { TRIKY } from '../data/triky.js';
import { muzuTrik, pouzijTrik } from './triky.js';

const TYPY = Object.keys(VEZE);
/** Kolik metrů cesty věž z políčka pokryje. */
function pokryti(mapa, x, z, dosah, vzduch) {
  let n = 0; for (const c of vzduch ? mapa.vzdusne : mapa.cesty) for (let i = 0; i < c.body.length; i += 2) if (Math.hypot(c.body[i][0] - x, c.body[i][1] - z) < dosah) n++;
  return n;
}
/** Jak dobré je políčko: střelci chtějí vidět kus cesty, lednička sousedy, med místo, na které míří co nejvíc věží. */
export function hodnotaMista(h, typ, p, dosah) {
  const V = VEZE[typ], deli = (v) => Math.hypot(v.x - p.x, v.z - p.z);
  if (V.druh === 'podpora') return h.veze.reduce((a, v) => a + (v.v.druh !== 'podpora' && v.v.druh !== 'past' && deli(v) <= dosah && !v.posila ? v.stalo : 0), 0);
  if (V.druh === 'past') return h.veze.reduce((a, v) => a + (v.typ === 'med' ? (deli(v) < 4 ? -500 : 0) : v.v.na !== 'vzduch' && deli(v) <= v.v.dosah ? v.stalo : 0), 0);
  return pokryti(h.mapa, p.x, p.z, dosah, typ === 'placacka');
}
export function novyRobot(um = 0.8, seminko = 1) { return { um, r: nahoda(seminko * 31 + 7), plan: 0 }; }

/** Triky: najde místo, kde je hmyzu nejvíc, a když se to vyplatí, použije je. Horší hráč na ně občas zapomene. */
function trikyRobota(b, h) {
  for (const [id, T] of Object.entries(TRIKY)) {
    if (!muzuTrik(h, id) || !h.hmyz.length || b.r() > b.um) continue;
    const zem = T.kam === 'cesta' || id === 'mleko', r = T.polomer ?? 4; let nej = null, nejS = 0;
    for (const e of h.hmyz) { if (zem && e.T.let) continue; let s = 0; for (const f of h.hmyz) if (!(zem && f.T.let) && Math.hypot(e.x - f.x, e.z - f.z) < r) s += (f.nese ? 2.5 : 1) * (f.T.sef ? 4 : 1); if (s > nejS) { nejS = s; nej = e; } }
    if (nej && nejS >= (id === 'varecka' ? 2.5 : 5)) pouzijTrik(h, id, nej.x, nej.z);
  }
}
export function tahRobota(b, h) {
  trikyRobota(b, h);
  for (const v of h.veze) if (v.sit > 0 && b.r() < 0.4 + b.um * 0.6) ocisti(h, v);
  const smi = TYPY.filter((k) => povolena(h, k));
  for (let pokusu = 0; pokusu < 12; pokusu++) {
    const pristi = slozeni(h, h.vlna + 1), dalsi = slozeni(h, h.vlna + 2), vzduchu = [...pristi, ...dalsi].some(([d]) => HMYZ[d].let), proti = h.veze.filter((v) => v.typ === 'placacka').length, zem = h.veze.filter((v) => v.typ !== 'placacka');
    let typ;
    if (vzduchu && smi.includes('placacka') && proti < 1 + h.vlna / 7 && h.vlna > 2) typ = 'placacka';
    else { const poradi = ['peprenka', 'peprenka', 'zmrzlina', 'toustovac', 'mixer', 'peprenka', 'med', 'popkorn', 'lednice', 'horak', 'toustovac', 'zmrzlina', 'mixer', 'popkorn', 'med', 'horak', 'peprenka'].filter((k) => smi.includes(k)); typ = poradi.length && b.r() < b.um ? poradi[zem.length % poradi.length] : smi[(b.r() * smi.length) | 0]; }
    // dobrý hráč víc vylepšuje, než staví
    const kandidati = h.veze.filter((v) => v.uroven < 3).sort((a, c) => a.uroven - c.uroven || c.dmg - a.dmg);
    if (zem.length >= 4 + h.vlna * 0.45 && kandidati.length) {
      const v = kandidati[0], volba = v.uroven === 2 ? VEZE[v.typ].volby[(b.r() * 2) | 0].id : null;
      if (h.cukr >= cenaDalsi(h, v, volba)) { vylepsi(h, v, volba); continue; }
      return;
    }
    if (h.cukr < cenaVeze(h, typ)) return;
    let nej = null, nejS = -1; const V = VEZE[typ], dosah = V.urovne[0].dosah;
    for (let r = 0; r < h.mapa.H; r++) for (let s = 0; s < h.mapa.W; s++) { if (!muzuStavet(h, typ, s, r)) continue; const p = kamStoji(h, typ, s, r), sk = hodnotaMista(h, typ, p, dosah) * (1 - (1 - b.um) * b.r()); if (sk > nejS) { nejS = sk; nej = [s, r]; } }
    if (!nej || !postav(h, typ, ...nej)) return;
  }
}
/** Odehraje hru do vlny `konec` nebo do prohry. */
export function odehraj(h, um = 0.8, konec = h.cilVln, seminko = 1) {
  const b = novyRobot(um, seminko); let k = 0;
  while (h.stav !== 'konec' && h.vlna < konec) { tahRobota(b, h); pustVlnu(h); while (h.stav === 'vlna' && k < 60 * 60 * 60) { krok(h); k++; if (k % 240 === 0) tahRobota(b, h); h.udalosti.length = 0; } if (k >= 60 * 60 * 60) break; }
  return h;
}
