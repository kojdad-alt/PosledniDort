// Počítadla napříč hrami a úspěchy z nich. Živí se událostmi z pravidel (h.udalosti), do hry samotné nezasahuje.
import { USPECHY } from '../data/uspechy.js';

export const MALO_VEZI = 5; // „Málo nádobí“: 10. vlna s nejvýš tolika věžemi

/** Započítá jednu událost do počítadel hráče. */
export function zapocti(p, h, u) {
  const c = p.pocty, plus = (k, n = 1) => { c[k] = (c[k] ?? 0) + n; }, nejvic = (k, n) => { if (n > (c[k] ?? 0)) c[k] = n; };
  switch (u.typ) {
    case 'smrt': plus('zabito'); plus('hmyz.' + u.druh); if (u.vez) plus('zabil.' + u.vez); nejvic('maxCukr', h.cukr); break;
    case 'vraceno': plus('vraceno', u.kolik); break;
    case 'postaveno': nejvic('maxVezi', h.veze.length); break;
    case 'vylepseno': if (u.vez.volba) plus('spec.' + u.vez.volba); break;
    case 'trik': plus('triky'); break;
    case 'lep': plus('lep'); break;
    case 'souhra': plus('souhra.' + u.id); break;
    case 'vlna': if (u.brzy) plus('brzy'); break;
    case 'vlnaHotova': nejvic('maxVlna', u.cislo); nejvic('maxCukr', h.cukr); if (u.cislo === 10 && h.veze.length <= MALO_VEZI && !h.stat.prodane) plus('malo'); break;
    case 'vyhra': plus('her'); if (h.vyzva) { if (!p.vyzvy[h.vyzva]?.hvezdy) plus('vyzev'); break; } plus('vyhra.' + h.obtiznost); plus('mapa.' + h.mapa.id); if (!h.ztraceno) plus('cista'); break;
    case 'prohra': if (!h.vyhrano) plus('her'); break;
  }
}
export const pokrok = (p, u) => (p.uspechy[u.id] ? u.cil : Math.min(u.cil, u.kolik(p.pocty, p)));
export const splnenych = (p) => USPECHY.filter((u) => p.uspechy[u.id]).length;
/** Najde právě splněné úspěchy, zapíše je a za každý přidá hvězdu do kuchařky. */
export function noveUspechy(p, kdy = 1) {
  const nove = USPECHY.filter((u) => !p.uspechy[u.id] && u.kolik(p.pocty, p) >= u.cil);
  for (const u of nove) { p.uspechy[u.id] = kdy; p.hvezdy++; }
  return nove;
}
