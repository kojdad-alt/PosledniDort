// Lednička: sama nestřílí, ale věže v jejím dosahu jsou rychlejší a silnější. Stejné posily se nesčítají, platí ta nejlepší.
import { vlastnostiVeze } from './hra.js';
import { vychlazena } from './souhry.js';

const CO = ['rychlost', 'dmg', 'dosah'];

/** Vlastnosti věže i s posilou (panel tím počítá i příští úroveň). */
export function sPosilou(v, posila) {
  if (!posila) return v;
  const o = { ...v };
  for (const k of CO) if (posila[k] && o[k]) o[k] *= 1 + posila[k];
  if (o.vcely) o.vcely = sPosilou(o.vcely, posila);
  return o.zpomal && o.plocha ? vychlazena(o) : o;
}
export const dosahne = (l, v) => l !== v && v.v.druh !== 'podpora' && Math.hypot(l.x - v.x, l.z - v.z) <= l.v.dosah;

/** Zavolat po každé změně věží: stavba, vylepšení, prodej. */
export function prepoctiPosily(h) {
  for (const v of h.veze) { v.v = vlastnostiVeze(h, v.typ, v.uroven, v.volba); v.posila = null; }
  for (const l of h.veze) {
    if (l.v.druh !== 'podpora' || l.vypnuta) continue;
    for (const v of h.veze) {
      if (!dosahne(l, v)) continue;
      const p = (v.posila ??= { od: {} });
      for (const k of CO) if ((l.v.posila[k] ?? 0) > (p[k] ?? 0)) { p[k] = l.v.posila[k]; p.od[k] = l; }
    }
  }
  for (const v of h.veze) if (v.posila) v.v = sPosilou(v.v, v.posila);
}
/** Kolik z rány je zásluha ledničky, ať je v panelu vidět, že se vyplatila. */
export function pripisPomoc(v, dano) {
  const p = v.posila; if (!p) return;
  for (const k of ['rychlost', 'dmg']) if (p.od[k]) p.od[k].pomoc += dano * (p[k] / (1 + p[k])) * (k === 'dmg' ? 1 : 1 / (1 + (p.dmg ?? 0)));
}
