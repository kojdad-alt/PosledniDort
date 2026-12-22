// Sklenice medu: louže na cestě. Kdo do ní šlápne, přilepí se a ubere porci; bez porcí už med jen zpomaluje.
import { DT } from './hra.js';

export function krokPasti(h, t, { zran, najdiCil }) {
  const v = t.v; t.zasoba = Math.min(v.zasoba, t.zasoba + v.dopln * DT); t.cil = 0;
  const tik = t.nabito >= 1; if (tik) t.nabito -= 1;
  for (const e of [...h.hmyz]) {
    if (!e.zije || e.T.let || Math.hypot(e.x - t.x, e.z - t.z) > v.dosah) continue;
    t.cil = e.id; e.medCas = 1.5; if (v.mekky) e.mekky = v.mekky;
    const klic = t.id * 2 + (e.zpet ? 1 : 0), porce = e.T.sef ? 3 : 1; // jednou na cestě tam, jednou zpátky
    if (e.lepil !== klic && t.zasoba >= porce) { e.lepil = klic; t.zasoba -= porce; e.lep = v.lep * (e.T.sef ? 0.35 : 1); t.vystrel = 0; h.udalosti.push({ typ: 'lep', x: e.x, z: e.z }); }
    if (tik) zran(h, e, v.dmg, t, v);
  }
  if (v.vcely) vcely(h, t, najdiCil);
}
/** Úl: včely vyletí i na to, co lítá. */
function vcely(h, t, najdiCil) {
  const V = { ...t.v.vcely, na: 'vse' }; t.vceli = Math.min(1, t.vceli + DT * V.rychlost);
  if (t.vceli < 1) return;
  const c = najdiCil(h, t, V); if (!c) return;
  t.vceli -= 1; h.udalosti.push({ typ: 'vystrel', vez: t });
  h.strely.push({ id: h.dalsiId++, vez: t, v: V, druh: 'kulka', x: t.x, z: t.z, x0: t.x, z0: t.z, t: 0, cil: c, cx: c.x, cz: c.z, zije: true, naVzduch: !!c.T.let });
}
