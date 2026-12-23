// Návod pro první hru: co má zrovna ukázat a kam má mířit. Jen čte stav hry, do pravidel nesahá (testuje se v Node).
import { VEZE } from '../data/veze.js';
import { cenaDalsi } from './hra.js';
import { muzuTrik } from './triky.js';

const TRIK = 'valecek', strili = (typ) => !['past', 'podpora'].includes(VEZE[typ].druh);
export const novyNavod = () => ({ krok: 'vez', videl: {}, tip: null, zlodej: null, cas: 0, konec: false });

/** Volné políčko, odkud věž dosáhne na nejvíc cesty. `vidim(x, z)` vyřadí místa schovaná pod ovládáním. */
export function nejlepsiMisto(mapa, dosah, vidim = () => true, obsazeno = () => false) {
  let nej = null, nejN = -1;
  for (let r = 0; r < mapa.H; r++) for (let s = 0; s < mapa.W; s++) {
    if (!mapa.volne(s, r) || obsazeno(s, r)) continue; const p = mapa.stred(s, r); if (!vidim(p.x, p.z)) continue;
    let n = 0; for (const c of mapa.cesty) for (const b of c.body) if (Math.hypot(b[0] - p.x, b[1] - p.z) < dosah) n++;
    if (n > nejN) { nejN = n; nej = { ...p, s, r }; }
  }
  return nej;
}

const naVylepseni = (h) => h.veze.find((v) => v.uroven === 0 && h.cukr >= cenaDalsi(h, v));
/**
 * Posune návod o dt a vrátí { id, cil } nebo null, když se nemá nic ukazovat.
 * s = { h, vyber, vez, miri }, cil: { prvek: selektor } | { x, z } na stole | 'dort' | 'misto' | null (doprostřed).
 */
export function krokNavodu(n, s, dt) {
  const { h } = s; if (n.konec) return null; n.cas += dt;
  const na = (krok) => { n.krok = krok; n.cas = 0; };
  // krádež a záchranu vysvětlí, až když se opravdu stanou; mají přednost před ostatním
  if (n.tip === 'kradez') { if (n.cas < 7 && h.hmyz.includes(n.zlodej)) return { id: 'kradez', cil: { x: n.zlodej.x, z: n.zlodej.z } }; n.tip = null; n.cas = 0; }
  if (n.tip === 'vraceno') { if (n.cas < 5) return { id: 'vraceno', cil: 'dort' }; n.tip = null; n.cas = 0; }
  const zlodej = !n.videl.kradez && h.hmyz.find((e) => e.nese > 0);
  if (zlodej) { n.videl.kradez = true; n.tip = 'kradez'; n.zlodej = zlodej; n.cas = 0; return { id: 'kradez', cil: { x: zlodej.x, z: zlodej.z } }; }
  if (h.stat.vraceno > 0 && !n.videl.vraceno) { n.videl.vraceno = true; n.tip = 'vraceno'; n.cas = 0; return { id: 'vraceno', cil: 'dort' }; }

  // trik ruky: ve druhé vlně a dál, až je na cestě na co mířit
  if (h.triky.pouzito) n.videl.trik = true;
  const vCele = h.hmyz.filter((e) => !e.T.let && !e.zpet && e.d > 8).sort((a, b) => b.d - a.d);
  if (n.tip === 'trik' && (n.videl.trik || !muzuTrik(h, TRIK) || !vCele.length || n.cas > 14)) { n.videl.trik = true; n.tip = null; n.cas = 0; }
  if (!n.tip && !n.videl.trik && h.vlna > 1 && vCele.length > 2 && muzuTrik(h, TRIK)) { n.tip = 'trik'; n.cas = 0; }
  if (n.tip === 'trik') return s.miri === TRIK ? { id: 'trikKam', cil: { x: vCele[0].x, z: vCele[0].z } } : { id: 'trik', cil: { prvek: `[data-trik=${TRIK}]` } };

  // první má být věž, která střílí; past ani lednička samy dort neubrání
  if (n.krok === 'vez' || n.krok === 'misto') { if (h.veze.some((v) => strili(v.typ))) na('vlna'); else if (h.vlna) na('cekej'); else n.krok = s.vyber && strili(s.vyber) ? 'misto' : 'vez'; }
  if (n.krok === 'vlna' && h.vlna) na('cekej');
  if (n.krok === 'cekej' || n.krok === 'vylepsi') {
    const vylepsena = h.veze.some((v) => v.uroven > 0);
    if ((vylepsena && n.videl.trik) || h.vlna >= 5) na('konec');
    else { const muze = !vylepsena && h.stav === 'stavba' && h.vlna > 0 && naVylepseni(h); if (!muze) na('cekej'); else if (n.krok === 'cekej' && n.cas > 2.4) na('vylepsi'); }
  }
  switch (n.krok) {
    case 'vez': return { id: 'vez', cil: { prvek: '[data-vez=peprenka]' } };
    case 'misto': return { id: 'misto', cil: 'misto' };
    case 'vlna': return { id: 'vlna', cil: { prvek: '.vlnaBtn' } };
    case 'vylepsi': { if (s.vez && s.vez.uroven === 0) return { id: 'vylepsi', cil: { prvek: '.panel [data-a=vylepsi]' } }; const v = naVylepseni(h); return { id: 'vezNaStole', cil: { x: v.x, z: v.z } }; }
    case 'konec': if (n.cas > (n.videl.kradez ? 4.5 : 9)) { n.konec = true; return null; } return { id: n.videl.kradez ? 'konec' : 'konecKradez', cil: null };
    default: return null;
  }
}
export const DOSAH_PRVNI = VEZE.peprenka.urovne[0].dosah;
