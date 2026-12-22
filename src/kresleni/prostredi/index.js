// Okolí stolu podle `prostredi` v data/prostreni.js. Funkce dostane skupinu a { sir, hl, P, mapa }, může vrátit { krok(cas, h) } pro animaci.
import { kuchyn } from './kuchyn.js';
import { louka } from './louka.js';
import { oslava } from './oslava.js';
import { vanoce } from './vanoce.js';
import { noc } from './noc.js';

export const PROSTREDI = { kuchyn, louka, oslava, vanoce, noc };
