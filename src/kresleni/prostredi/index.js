// Okolí stolu podle `prostredi` v data/prostreni.js. Funkce dostane skupinu a { sir, hl, P, mapa }, může vrátit { krok(cas, h) } pro animaci.
import { kuchyn } from './kuchyn.js';
import { louka } from './louka.js';

export const PROSTREDI = { kuchyn, louka };
