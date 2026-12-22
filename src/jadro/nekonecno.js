// Žebříček nekonečných her na tomhle zařízení. Zapisuje se po každé vlně, takže se neztratí ani hra, kterou hráč opustí.
export const MIST = 10;
const poradi = (a, b) => b.vlna - a.vlna || b.zabito - a.zabito || a.kdy - b.kdy;
/** Zapíše nebo posune hru v žebříčku. Vrátí její místo (1 = nejlepší), nebo 0, když se nevešla. */
export function zapisNekonecno(p, h, kdy) {
  const vlna = h.stav === 'stavba' ? h.vlna : h.vlna - 1; if (h.vyzva || vlna <= h.cilVln) return 0;
  const zapis = { beh: h.beh, vlna, zabito: h.stat.zabito, mapa: h.mapa.id, obtiznost: h.obtiznost, kdy };
  p.nekonecno = [...p.nekonecno.filter((x) => x.beh !== h.beh), zapis].sort(poradi).slice(0, MIST);
  return p.nekonecno.indexOf(zapis) + 1;
}
export function opravNekonecno(pole) {
  const cislo = (x) => Number.isFinite(x) && x > 0;
  return (Array.isArray(pole) ? pole : []).filter((x) => x && [x.beh, x.vlna, x.kdy].every(cislo) && typeof x.mapa === 'string' && typeof x.obtiznost === 'string').map((x) => ({ beh: x.beh, vlna: x.vlna, zabito: cislo(x.zabito) ? x.zabito : 0, mapa: x.mapa, obtiznost: x.obtiznost, kdy: x.kdy })).sort(poradi).slice(0, MIST);
}
