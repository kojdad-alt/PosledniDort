// Vlny. Prvních 25 je sestavených ručně, dál pokračuje nekonečná řada z rozpočtu. Zápis: [druh, počet, rozestup s, zpoždění s]
import { nahoda } from './matika.js';
import { HMYZ } from '../data/hmyz.js';

export const VLNY = [
  [['mravenec', 8, 1.1, 0]],
  [['mravenec', 12, 0.85, 0]],
  [['mravenec', 8, 0.9, 0], ['blecha', 6, 0.7, 6]],
  [['snek', 3, 3, 0], ['mravenec', 8, 0.8, 2]],
  [['moucha', 7, 1.1, 0], ['mravenec', 6, 1, 3]],
  [['blecha', 16, 0.45, 0]],
  [['housenka', 5, 2, 0], ['mravenec', 10, 0.7, 4]],
  [['snek', 6, 2, 0], ['moucha', 6, 1, 5]],
  [['beruska', 6, 1.6, 0], ['mravenec', 14, 0.5, 4]],
  [['rohac', 1, 1, 0], ['mravenec', 12, 0.8, 4]],
  [['moucha', 14, 0.7, 0], ['blecha', 12, 0.5, 5]],
  [['termit', 6, 1.8, 0], ['housenka', 7, 1.4, 5]],
  [['hovnival', 3, 4, 0], ['mravenec', 18, 0.6, 1], ['beruska', 6, 1.2, 8]],
  [['mravenec', 40, 0.28, 0]],
  [['srsen', 1, 1, 0], ['moucha', 14, 0.7, 3], ['blecha', 14, 0.5, 8]],
  [['snek', 14, 1.3, 0], ['beruska', 8, 1.2, 6]],
  [['pavouk', 4, 2.5, 0], ['housenka', 10, 1, 4], ['blecha', 16, 0.4, 8]],
  [['mura', 10, 1, 0], ['moucha', 14, 0.6, 3], ['snek', 8, 1.6, 4]],
  [['beruska', 20, 0.75, 0], ['mravenec', 30, 0.3, 6]],
  [['rohac', 2, 8, 0], ['beruska', 10, 1.2, 4], ['moucha', 14, 0.7, 10]],
  [['housenka', 20, 0.8, 0], ['snek', 12, 1.2, 6]],
  [['blecha', 50, 0.2, 0], ['beruska', 14, 0.8, 5]],
  [['srsen', 3, 5, 0], ['moucha', 24, 0.5, 4]],
  [['snek', 24, 0.8, 0], ['hovnival', 6, 2.5, 4], ['termit', 10, 1.2, 8], ['mura', 8, 1, 12]],
  [['rohac', 4, 6, 0], ['srsen', 2, 8, 8], ['mravenec', 50, 0.25, 6], ['beruska', 18, 0.8, 14]],
];

/** Kolikrát je hmyz v dané vlně (od 1) odolnější a kolik za něj je. */
export const sila = (vlna) => (1 + 0.095 * (vlna - 1) + 0.0125 * (vlna - 1) ** 2) * (vlna > 25 ? 1.09 ** (vlna - 25) : 1);
export const odmena = (vlna) => Math.max(0.45, 1 - 0.022 * (vlna - 1));

/** zvlast = vlny, které má mapa jinak: { číslo: vlna } (viz `vlny` v data/mapy.js) */
export function slozVlnu(cislo, zvlast = null) {
  if (zvlast?.[cislo]) return zvlast[cislo];
  if (cislo <= VLNY.length) return VLNY[cislo - 1];
  const r = nahoda(cislo * 7919), druhy = ['mravenec', 'blecha', 'snek', 'moucha', 'housenka', 'beruska', 'termit', 'hovnival', 'pavouk', 'mura'], out = [];
  let rozpocet = 1500 + (cislo - 25) * 130, zp = 0;
  if (cislo % 5 === 0) { out.push(['rohac', 2 + ((cislo - 25) / 5 | 0), 5, 0]); rozpocet *= 0.6; }
  if (cislo % 4 === 0) out.push(['srsen', 2 + ((cislo - 25) / 6 | 0), 4, 4]);
  for (let k = 0; k < 3; k++) { const d = druhy[(r() * druhy.length) | 0], n = Math.min(60, Math.max(6, Math.round((rozpocet / 3) / (HMYZ[d].hp + (HMYZ[d].stit ?? 0))))); out.push([d, n, Math.max(0.18, 14 / n), zp]); zp += 4; }
  return out;
}
