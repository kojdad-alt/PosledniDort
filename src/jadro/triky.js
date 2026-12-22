// Triky hráče: váleček po cestě, rozlité mléko a plácnutí vařečkou. Běžící triky jsou v h.triky.bezi, kreslení je jen čte.
import { TRIKY } from '../data/triky.js';
import { sila } from './vlny.js';
import { DT } from './hra.js';

export const noveTriky = () => ({ ceka: Object.fromEntries(Object.keys(TRIKY).map((k) => [k, 0])), bezi: [], pouzito: 0 });
export const muzuTrik = (h, id) => h.stav === 'vlna' && h.triky.ceka[id] <= 0;
/** Kam trik doopravdy dopadne: váleček se přichytí k nejbližšímu kousku cesty. null = sem nejde. */
export function kamTrik(h, id, x, z) {
  if (TRIKY[id].kam !== 'cesta') return Math.abs(x) <= h.mapa.W + 1 && Math.abs(z) <= h.mapa.H + 1 ? { x, z } : null;
  const c = h.mapa.naCestu(x, z); return Math.hypot(c.x - x, c.z - z) < 4.5 && c.d > 3 ? c : null;
}
export function pouzijTrik(h, id, x, z) {
  const T = TRIKY[id], kam = T && muzuTrik(h, id) ? kamTrik(h, id, x, z) : null; if (!kam) return false;
  h.triky.ceka[id] = T.nabiti; h.triky.pouzito++;
  const b = { id, T, x: kam.x, z: kam.z, cas: 0, dmg: (T.dmg ?? 0) * sila(Math.max(1, h.vlna)), hotovo: false };
  if (id === 'valecek') Object.assign(b, { cesta: kam.cesta, od: kam.d, d: kam.d, smer: kam.smer, uz: new Set() });
  h.triky.bezi.push(b); h.udalosti.push({ typ: 'trik', id, x: b.x, z: b.z });
  return true;
}

const omrac = (e, cas) => { e.lep = Math.max(e.lep, cas * (e.T.sef ? 0.3 : 1)); };
const KROKY = {
  valecek(h, b, { zran }) {
    const T = b.T; b.d -= T.rychlost * DT; h.mapa.kde(b.cesta, b.d, false, b);
    if (b.d <= 0.6 || b.od - b.d >= T.delka) b.hotovo = true;
    for (const e of [...h.hmyz]) {
      if (!e.zije || e.T.let || b.uz.has(e.id) || Math.hypot(e.x - b.x, e.z - b.z) > T.sirka + e.T.vel * 0.3) continue;
      b.uz.add(e.id); h.udalosti.push({ typ: 'drc', x: e.x, z: e.z }); omrac(e, T.omraci);
      if (!e.zpet && !e.T.sef) e.d = Math.max(0, e.d - T.odhod); // zloděje by odhoz ke vchodu jen potěšil
      zran(h, e, b.dmg, null, { prubojnost: 1 });
    }
  },
  mleko(h, b) {
    if (b.cas >= b.T.cas) b.hotovo = true;
    for (const e of h.hmyz) if (e.zije && !e.T.let && Math.hypot(e.x - b.x, e.z - b.z) < b.T.polomer) { e.mokry = 0.35; const s = b.T.zpomal.sila * (e.T.sef ? 0.5 : 1); if (s >= e.zpomal) { e.zpomal = s; e.zpomalCas = b.T.zpomal.cas; } }
  },
  varecka(h, b, { plocha }) {
    if (!b.dopadla && b.cas >= b.T.prodleva) {
      b.dopadla = true; h.udalosti.push({ typ: 'plac', x: b.x, z: b.z, r: b.T.polomer });
      for (const e of h.hmyz) if (e.zije && Math.hypot(e.x - b.x, e.z - b.z) < b.T.polomer + e.T.vel * 0.4) omrac(e, b.T.omraci);
      plocha(h, b.x, b.z, b.T.polomer, b.dmg, null, { na: 'vse', prubojnost: 1 });
    }
    if (b.cas > b.T.prodleva + 0.5) b.hotovo = true;
  },
};
export function krokTriku(h, N) {
  const t = h.triky; for (const k in t.ceka) if (t.ceka[k] > 0) t.ceka[k] = Math.max(0, t.ceka[k] - DT);
  for (const b of t.bezi) { b.cas += DT; KROKY[b.id](h, b, N); }
  if (t.bezi.some((b) => b.hotovo)) t.bezi = t.bezi.filter((b) => !b.hotovo);
}
