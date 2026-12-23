// Bilance vlny: rozdíl mezi stavem hry na jejím začátku a na konci. Dřív puštěné vlny se počítají dohromady.
export const zapamatuj = (h) => ({ zabito: h.stat.zabito, vraceno: h.stat.vraceno, ztraceno: h.ztraceno, vydelano: h.stat.vydelano, veze: new Map(h.veze.map((v) => [v.id, v.zabito])) });
export function rozdil(pred, h) {
  let nej = null; for (const v of h.veze) { const n = v.zabito - (pred.veze.get(v.id) ?? 0); if (n > (nej?.n ?? 0)) nej = { typ: v.typ, volba: v.volba, n }; }
  return { zabito: h.stat.zabito - pred.zabito, vraceno: h.stat.vraceno - pred.vraceno, ztraceno: h.ztraceno - pred.ztraceno, cukr: h.stat.vydelano - pred.vydelano, nej };
}
