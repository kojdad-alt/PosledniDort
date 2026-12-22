import cs from './texty/cs.js'; import en from './texty/en.js';
const J = { cs, en }, chci = new URLSearchParams(location.search).get('jazyk') ?? localStorage.getItem('dort.jazyk') ?? navigator.language.slice(0, 2);
export let jazyk = J[chci] ? chci : chci === 'sk' ? 'cs' : 'en';
/** Přepne jazyk za běhu; kdo má texty na obrazovce, musí je překreslit. */
export function nastavJazyk(j) { jazyk = j; localStorage.setItem('dort.jazyk', j); document.documentElement.lang = j; const u = new URL(location.href); if (u.searchParams.has('jazyk')) { u.searchParams.delete('jazyk'); history.replaceState(null, '', u); } }
export const t = (k) => J[jazyk][k] ?? cs[k] ?? k;
/** Číslo s mezerami po tisících, jak se v daném jazyce píše. */
export const cisla = (n) => Math.round(n).toLocaleString(jazyk);
