// Vlny. Prvních 25 je sestavených ručně, dál pokračuje nekonečná řada z rozpočtu. Zápis: [druh, počet, rozestup s, zpoždění s]
import { nahoda } from './matika.js';
import { HMYZ } from '../data/hmyz.js';

export const VLNY = [
  // 1–5: rozkoukání, každou chvíli jeden nový druh, na konci první zkouška
  [['mravenec', 6, 1.5, 0]],
  [['mravenec', 11, 1, 0]],
  [['blecha', 6, 1, 0], ['mravenec', 7, 1, 5]],
  [['snek', 3, 3, 0], ['mravenec', 8, 0.9, 3]],
  [['mravenec', 14, 0.6, 0], ['blecha', 8, 0.6, 5], ['snek', 2, 3, 8]],
  // 6–10: vzduch a rozpadání, pak král
  [['moucha', 6, 1.3, 0], ['mravenec', 6, 1, 4]],
  [['housenka', 5, 2, 0], ['mravenec', 10, 0.7, 4]],
  [['moucha', 9, 0.9, 0], ['snek', 5, 2, 2], ['blecha', 10, 0.5, 8]],
  [['beruska', 6, 1.6, 0], ['mravenec', 12, 0.6, 4]],
  [['rohac', 1, 1, 0], ['mravenec', 12, 0.8, 5]],
  // 11–15: hmyz, který sahá na věže, a koule, za kterou se schovává
  [['termit', 4, 2.4, 0], ['mravenec', 12, 0.7, 3]],
  [['housenka', 8, 1.4, 0], ['termit', 5, 1.8, 3], ['moucha', 8, 0.9, 8]],
  [['hovnival', 3, 4.5, 0], ['mravenec', 20, 0.6, 1]],
  [['moucha', 14, 0.6, 0], ['beruska', 10, 1.1, 3], ['blecha', 14, 0.5, 9]],
  [['srsen', 1, 1, 0], ['moucha', 10, 0.8, 5], ['blecha', 14, 0.5, 9]],
  // 16–20: pavučiny a světlo, pak královna
  [['pavouk', 4, 2.6, 0], ['mravenec', 20, 0.5, 3]],
  [['hovnival', 3, 4.5, 0], ['snek', 8, 1.7, 1], ['termit', 6, 1.6, 8]],
  [['mura', 9, 1.1, 0], ['housenka', 10, 1.1, 4]],
  [['beruska', 15, 0.9, 0], ['pavouk', 5, 2, 4], ['mravenec', 26, 0.35, 8]],
  [['kralovna', 1, 1, 0], ['termit', 8, 1.5, 5], ['moucha', 14, 0.7, 10]],
  // 21–25: lehký nadechovák, všechno dohromady a generál
  [['mravenec', 50, 0.24, 0]],
  [['mura', 12, 0.9, 0], ['hovnival', 5, 3, 2], ['housenka', 12, 1, 4]],
  [['snek', 16, 1, 0], ['pavouk', 6, 1.8, 3], ['blecha', 36, 0.25, 8]],
  [['beruska', 18, 0.8, 0], ['termit', 10, 1.2, 4], ['mura', 10, 0.9, 8], ['hovnival', 4, 3, 10]],
  [['general', 1, 1, 4], ['mravenec', 40, 0.3, 0], ['pavouk', 5, 2, 8], ['beruska', 14, 0.9, 12]],
];

/** Kolikrát je hmyz v dané vlně (od 1) odolnější a kolik za něj je. */
export const sila = (vlna) => (1 + 0.095 * (vlna - 1) + 0.053 * (vlna - 1) ** 2) * (vlna > 25 ? 1.09 ** (vlna - 25) : 1);
export const odmena = (vlna) => Math.max(0.45, 1 - 0.022 * (vlna - 1));

/** zvlast = vlny, které má mapa jinak: { číslo: vlna } (viz `vlny` v data/mapy.js) */
export function slozVlnu(cislo, zvlast = null) {
  if (zvlast?.[cislo]) return zvlast[cislo];
  if (cislo <= VLNY.length) return VLNY[cislo - 1];
  const r = nahoda(cislo * 7919), druhy = ['mravenec', 'blecha', 'snek', 'moucha', 'housenka', 'beruska', 'termit', 'hovnival', 'pavouk', 'mura'], out = [];
  let rozpocet = 1500 + (cislo - 25) * 130, zp = 0;
  if (cislo % 5 === 0) { out.push([['rohac', 'srsen', 'kralovna', 'general'][(cislo / 5) % 4 | 0], 1 + ((cislo - 25) / 10 | 0), 6, 0]); rozpocet *= 0.6; }
  for (let k = 0; k < 3; k++) { const d = druhy[(r() * druhy.length) | 0], n = Math.min(60, Math.max(6, Math.round((rozpocet / 3) / (HMYZ[d].hp + (HMYZ[d].stit ?? 0))))); out.push([d, n, Math.max(0.18, 14 / n), zp]); zp += 4; }
  return out;
}
