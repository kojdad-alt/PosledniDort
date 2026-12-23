// Rozehraná hra jako obyčejná data. Ukládá se jen mezi vlnami, takže stačí stůl, věže a počty, žádný hmyz ani střely.
// Věže se při načtení staví stejnými pravidly jako za hry. Co dnešní verze nezná, vrátí se v cukru.
import { VEZE } from '../data/veze.js';
import { SOUHRY } from '../data/souhry.js';
import { TRIKY } from '../data/triky.js';
import { RECEPTY } from '../data/kucharka.js';
import { MIRENI, OBTIZNOST, postav, vylepsi } from './hra.js';
import { nahoda } from './matika.js';
import { jeDen } from './vyzva.js';

export const VERZE = 1;
const cislo = (x, jinak = 0) => (Number.isFinite(x) && x >= 0 ? x : jinak);
const cele = (x, jinak = 0) => Math.floor(cislo(x, jinak));

export function zabal(h) {
  return {
    v: VERZE, mapa: h.mapa.id, vyzva: h.vyzva, beh: h.beh, obtiznost: h.obtiznost, vlna: h.vlna, cukr: h.cukr, ztraceno: h.ztraceno, cas: h.cas, seminko: h.r.stav(), dalsiId: h.dalsiId, stat: { ...h.stat }, recepty: [...h.recepty], vyhrano: h.vyhrano, vyplaceno: h.vyplaceno,
    triky: { ...h.triky.ceka }, souhry: Object.fromEntries(Object.entries(h.souhry).map(([id, s]) => [id, s.kolik])),
    veze: h.veze.map((v) => ({ typ: v.typ, s: v.s, r: v.r, uroven: v.uroven, volba: v.volba, mireni: v.mireni, stalo: v.stalo, dmg: Math.round(v.dmg), zabito: v.zabito, pomoc: v.pomoc, nabito: v.nabito, zasoba: v.zasoba, vceli: v.vceli, mimo: v.mimo, sit: v.sit })),
  };
}

/** Dá se tahle uložená hra otevřít? Vrátí, co ukázat v menu, nebo null. */
export function nahled(d, mapy) {
  if (!d || typeof d !== 'object' || d.v !== VERZE || !Array.isArray(d.veze)) return null;
  if (!(cele(d.vlna) >= 1) || !Object.hasOwn(OBTIZNOST, d.obtiznost) || !(d.vyzva ? jeDen(d.vyzva) : mapy.some((m) => m.id === d.mapa))) return null;
  return { vyzva: d.vyzva || null, mapa: d.mapa, obtiznost: d.obtiznost, vlna: cele(d.vlna), recepty: Array.isArray(d.recepty) ? d.recepty.filter((id) => Object.hasOwn(RECEPTY, id)) : [] };
}

/** Naplní čerstvou hru (stejná mapa, obtížnost i recepty) uloženými daty. Vrátí hru, nebo null, když už v ní nezbyl žádný dort. */
export function rozbal(h, d) {
  const ztraceno = cele(d?.ztraceno);
  if (d?.v !== VERZE || !Array.isArray(d.veze) || ztraceno >= h.drobku) return null;
  let zpatky = 0; h.udalosti.length = 0;
  for (const u of d.veze) {
    const stalo = cele(u?.stalo); h.cukr = Number.MAX_SAFE_INTEGER;
    const v = u && Object.hasOwn(VEZE, u.typ) ? postav(h, u.typ, u.s, u.r) : null;
    if (!v) { zpatky += stalo; continue; }
    for (let i = 0; i < Math.min(3, cele(u.uroven)); i++) if (!vylepsi(h, v, i === 2 ? u.volba : null)) break;
    if (stalo > v.stalo) zpatky += v.uroven < cele(u.uroven) ? stalo - v.stalo : 0;
    v.stalo = Math.min(stalo, v.stalo) || v.stalo;
    Object.assign(v, { mireni: MIRENI.includes(u.mireni) ? u.mireni : MIRENI[0], dmg: cislo(u.dmg), zabito: cele(u.zabito), pomoc: cislo(u.pomoc), nabito: Math.min(1, cislo(u.nabito)) });
    Object.assign(v, { zasoba: Math.min(v.v.zasoba ?? 0, cislo(u.zasoba, v.v.zasoba ?? 0)), vceli: Math.min(1, cislo(u.vceli)), mimo: Math.min(10, cislo(u.mimo)), sit: Math.min(30, cislo(u.sit)) });
  }
  h.udalosti = h.udalosti.filter((e) => e.typ === 'postaveno'); // vylepšení už jsou v nich, ať nehraje dvacet fanfár
  for (const k of Object.keys(h.stat)) if (typeof h.stat[k] === 'number') h.stat[k] = cislo(d.stat?.[k]);
  for (const k of Object.keys(h.triky.ceka)) h.triky.ceka[k] = Math.min(TRIKY[k].nabiti, cislo(d.triky?.[k]));
  for (const id of Object.keys(SOUHRY)) if (cele(d.souhry?.[id])) h.souhry[id] = { kolik: cele(d.souhry[id]), kdy: -9 };
  h.dalsiId = Math.max(h.dalsiId, cele(d.dalsiId));
  for (const [typ, p] of Object.entries(d.stat?.prodane ?? {})) if (Object.hasOwn(VEZE, typ)) (h.stat.prodane ??= {})[typ] = { dmg: cislo(p?.dmg), zabito: cele(p?.zabito), kusu: cele(p?.kusu) };
  Object.assign(h, { cukr: cele(d.cukr) + zpatky, vlna: cele(d.vlna), ztraceno, dort: h.drobku - ztraceno, vyhrano: Math.min(3, cele(d.vyhrano)), vyplaceno: cele(d.vyplaceno), beh: cele(d.beh, 1), cas: cislo(d.cas), r: nahoda(cele(d.seminko, 1)), stav: 'stavba' });
  return h;
}
