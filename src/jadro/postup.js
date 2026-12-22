// Trvalý postup hráče mezi hrami: hvězdy a kuchařka. Jen data a pravidla, ukládání a kreslení je jinde.
import { RECEPTY } from '../data/kucharka.js';
import { hvezdy } from './hra.js';

const VERZE = 1, cele = (x) => (Number.isFinite(x) && x > 0 ? Math.floor(x) : 0);

/** Jen klíče s kladným číslem, zbytek je smetí. */
const jenCisla = (o) => Object.fromEntries(Object.entries(o && typeof o === 'object' && !Array.isArray(o) ? o : {}).filter(([, x]) => Number.isFinite(x) && x > 0));

/** Z čehokoli, co leželo v úložišti, udělá použitelný postup. Neznámé recepty zmizí a jejich hvězdy se tím uvolní. */
export function opravPostup(d) {
  const z = d && typeof d === 'object' && !Array.isArray(d) ? d : {}, p = { ...z, v: VERZE, hvezdy: cele(z.hvezdy), recepty: [], pocty: jenCisla(z.pocty), uspechy: jenCisla(z.uspechy) };
  const chce = Array.isArray(z.recepty) ? z.recepty : [];
  for (let zmena = true; zmena;) { zmena = false; for (const id of chce) if (naucSe(p, id)) zmena = true; }
  return p;
}

// ---------- hvězdy ----------
const ZA_OBTIZNOST = { lehka: 0, stredni: 1, tezka: 2 };
/** Kolik hvězd si hra zatím celkem zasloužila: výhra podle hvězd a obtížnosti, nekonečno za každých pět vln, prohra aspoň za snahu. */
export function hvezdyZaHru(h) {
  if (h.vyhrano) return h.vyhrano + (ZA_OBTIZNOST[h.obtiznost] ?? 0) + Math.max(0, Math.floor((h.vlna - (h.stav === 'konec' ? 1 : 0) - h.cilVln) / 5));
  return h.stav !== 'konec' ? 0 : h.vlna > 20 ? 2 : h.vlna > 10 ? 1 : 0;
}
/** Připíše, co za tuhle hru ještě nebylo vyplaceno, a vrátí kolik. Dá se volat opakovaně. */
export function vyplat(p, h) {
  const n = Math.max(0, hvezdyZaHru(h) - (h.vyplaceno ?? 0)); h.vyplaceno = (h.vyplaceno ?? 0) + n; p.hvezdy += n; return n;
}

// ---------- kuchařka ----------
export const utraceno = (p) => p.recepty.reduce((a, id) => a + RECEPTY[id].cena, 0);
export const volneHvezdy = (p) => p.hvezdy - utraceno(p);
export const umi = (p, id) => p.recepty.includes(id);
export const odemceno = (p, id) => { const r = RECEPTY[id]; return r.rada === 0 || p.recepty.some((x) => RECEPTY[x].kapitola === r.kapitola && RECEPTY[x].rada === r.rada - 1); };
export const jdeNaucit = (p, id) => Object.hasOwn(RECEPTY, id) && !umi(p, id) && odemceno(p, id) && volneHvezdy(p) >= RECEPTY[id].cena;
export function naucSe(p, id) { if (!jdeNaucit(p, id)) return false; p.recepty.push(id); return true; }
/** Zapomenout jde zadarmo, jen ne recept, na kterém stojí poslední cesta k pokročilejšímu. */
export function jdeZapomenout(p, id) {
  if (!umi(p, id)) return false; const r = RECEPTY[id], zbyde = p.recepty.filter((x) => x !== id).map((x) => RECEPTY[x]).filter((x) => x.kapitola === r.kapitola);
  return !zbyde.some((x) => x.rada === r.rada + 1) || zbyde.some((x) => x.rada === r.rada);
}
export function zapomen(p, id) { if (!jdeZapomenout(p, id)) return false; p.recepty = p.recepty.filter((x) => x !== id); return true; }
export function zapomenVse(p) { p.recepty = []; }
