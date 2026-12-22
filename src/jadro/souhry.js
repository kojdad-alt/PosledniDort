// Souhry dvou věží (nebo věže a triku). Volá se při zásahu, výsledek je jen násobek rány a změna stavu hmyzu.
import { SOUHRY as S } from '../data/souhry.js';

export const stavSouhry = () => ({ pepr: 0, kychl: 0, koktejl: 0 });
/** Dá vědět kreslení; stejnou souhru hlásí nejvýš dvakrát za vteřinu. */
function hlas(h, id, e) {
  h.souhry[id] ??= { kolik: 0, kdy: -9 }; const s = h.souhry[id]; s.kolik++;
  if (h.cas - s.kdy > 0.5) { s.kdy = h.cas; h.udalosti.push({ typ: 'souhra', id, x: e.x, z: e.z, let: !!e.T.let }); }
}
const okolo = (h, e, r) => h.hmyz.filter((o) => o !== e && o.zije && !!o.T.let === !!e.T.let && Math.hypot(o.x - e.x, o.z - e.z) < r);

/** Kolikrát silnější je rána díky souhře. */
export function priZasahu(h, e, vez, v, dmg, zran) {
  let k = 1;
  if (v.druh === 'oblouk' && e.zmraz > 0) { e.zmraz = 0; k = S.rozbiti.krat; hlas(h, 'rozbiti', e); for (const o of okolo(h, e, S.rozbiti.polomer)) zran(h, o, dmg * S.rozbiti.strepy, vez); }
  if (v.naJednoho && e.hori > 0) { hlas(h, 'praskani', e); for (const o of okolo(h, e, S.praskani.polomer)) zran(h, o, dmg * S.praskani.podil, vez); }
  if (vez.typ === 'peprenka') e.pepr = 2;
  if (v.druh === 'kolem' && e.pepr > 0 && e.kychl <= 0 && !e.T.sef) { e.kychl = S.kychnuti.znovu; e.lep = Math.max(e.lep, S.kychnuti.stoji); hlas(h, 'kychnuti', e); }
  if (vez.typ === 'zmrzlina') {
    if (vez.posila) hlas(h, 'vychlazena', e);
    if (e.mokry > 0 && e.koktejl <= 0 && !e.T.sef) { e.koktejl = S.koktejl.znovu; e.zmraz = Math.max(e.zmraz, S.koktejl.stoji); hlas(h, 'koktejl', e); }
  }
  return k;
}
/** Oheň na zamedovaném hmyzu: med zkaramelizuje, hoří víc a déle. */
export function horeniSouhra(h, e, horeni) {
  if (e.medCas <= 0) return horeni;
  hlas(h, 'karamelizace', e); return { dps: horeni.dps * S.karamelizace.dps, cas: horeni.cas * S.karamelizace.cas };
}
/** Výboj po studeném (a tedy mokrém) hmyzu přeskočí dál a skoro neslábne. */
export function retezSouhra(h, e, n, slabne) {
  if (e.zpomal <= 0) return [n, slabne];
  hlas(h, 'jiskry', e); return [n + S.jiskry.navic, S.jiskry.slabne];
}
/** Zmrzlinovač v dosahu ledničky má tužší zmrzlinu: chladí déle a na větším kusu stolu. */
export const vychlazena = (v) => ({ ...v, plocha: v.plocha * S.vychlazena.plocha, zpomal: { ...v.zpomal, cas: v.zpomal.cas * S.vychlazena.cas } });
