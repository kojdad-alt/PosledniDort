// Úpravy pravidel pro jednu hru, z kuchařky nebo z denní výzvy. Plochá tabulka: většina klíčů jsou násobky, SOUCET se sčítá.
//   cena, dmg, dosah, tempo (i `cena.peprenka` jen pro jednu věž) · vylepseni · zpomalCas · odmena · bonusVlny · brzy · zacatek
//   hp, hpSef, rychlost, zlodej, pocet = hmyz · cukr, drobku, vykup, med = přídavky · dopecene = po kolika vlnách se vrátí drobek
//   poklop = první zloděj vlny odejde s prázdnou · veze = seznam povolených věží · poradi = přeházené pořadí vln
const SOUCET = new Set(['cukr', 'drobku', 'vykup', 'med', 'dopecene', 'poklop']);

export function slozUpravy(seznam) {
  const o = {};
  for (const u of seznam) for (const [k, x] of Object.entries(u ?? {})) o[k] = typeof x !== 'number' || !(k in o) ? x : SOUCET.has(k) ? o[k] + x : o[k] * x;
  return o;
}
/** Násobek pro hru, případně zpřesněný pro jednu věž. */
export const krat = (h, k, typ) => (h.upravy[k] ?? 1) * (typ ? h.upravy[k + '.' + typ] ?? 1 : 1);
export const navic = (h, k) => h.upravy[k] ?? 0;
