// Souhrn dohrané hry: kolik které nádobí nadělalo škody, která věž byla nejlepší a jak dopadly drobky.
// Lednička sama nestřílí, počítá se jí škoda, kterou díky ní nadělali sousedé.
const skoda = (v) => v.dmg + (v.pomoc ?? 0);
/** Věže seřazené podle škody (i ty prodané), `podil` je vůči nejsilnějšímu druhu. */
export function souhrn(h) {
  const druhy = new Map(), pridej = (typ, dmg, zabito, kusu) => { const d = druhy.get(typ) ?? { typ, dmg: 0, zabito: 0, kusu: 0 }; d.dmg += dmg; d.zabito += zabito; d.kusu += kusu; druhy.set(typ, d); };
  for (const v of h.veze) pridej(v.typ, skoda(v), v.zabito, 1);
  for (const [typ, p] of Object.entries(h.stat.prodane ?? {})) pridej(typ, p.dmg, p.zabito, p.kusu);
  const veze = [...druhy.values()].filter((d) => d.dmg > 0).sort((a, b) => b.dmg - a.dmg), nej = Math.max(1, ...veze.map((d) => d.dmg));
  const nejlepsi = h.veze.reduce((a, v) => (v.dmg > (a?.dmg ?? 0) ? v : a), null);
  return { veze: veze.map((d) => ({ ...d, podil: d.dmg / nej })), nejlepsi: nejlepsi && { typ: nejlepsi.typ, volba: nejlepsi.volba, uroven: nejlepsi.uroven, dmg: nejlepsi.dmg, zabito: nejlepsi.zabito }, zabito: h.stat.zabito, vraceno: h.stat.vraceno, zbylo: h.drobku - h.ztraceno, drobku: h.drobku };
}
