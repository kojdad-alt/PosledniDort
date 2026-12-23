import cs from './texty/cs.js'; import en from './texty/en.js';
const J = { cs, en }, chci = new URLSearchParams(location.search).get('jazyk') ?? localStorage.getItem('dort.jazyk') ?? navigator.language.slice(0, 2);
export const jazyk = J[chci] ? chci : chci === 'sk' ? 'cs' : 'en';
export const t = (k) => J[jazyk][k] ?? cs[k] ?? k;
/** Číslo s mezerami po tisících, jak se v daném jazyce píše. */
export const cisla = (n) => Math.round(n).toLocaleString(jazyk);
