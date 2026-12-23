// Pravá půlka závěrečné karty: sloupečky škody podle nádobí, nejlepší věž a drobky.
import { t, cisla } from '../texty.js';
import { souhrn } from '../jadro/souhrn.js';
import { VEZE } from '../data/veze.js';

export function souhrnHtml(h, ikony) {
  const s = souhrn(h), n = s.nejlepsi; if (!s.veze.length || !n) return '';
  const pomocnik = (typ) => VEZE[typ].druh === 'podpora', dodatek = (d) => pomocnik(d.typ) ? t('diky') : `${t('zabito').toLowerCase()} ${cisla(d.zabito)}`;
  const radek = (d) => `<li${pomocnik(d.typ) ? ' class="pomocnik"' : ''} title="${t('v_' + d.typ)}: ${d.kusu}×, ${dodatek(d)}"><img src="${ikony[d.typ]}" alt="${t('v_' + d.typ)}"><i><b style="width:${Math.max(1.5, d.podil * 100).toFixed(1)}%"></b></i><span>${cisla(d.dmg)}</span></li>`;
  return `<div class="souhrn"><h3>${t('kdoBranil')}<small>${t('skoda')}</small></h3><ul class="skody">${s.veze.map(radek).join('')}</ul>
    <div class="nejVez"><img src="${ikony[n.typ]}" alt=""><div><small>${t('nejVez')}</small><strong>${n.volba ? t(n.volba) : t('v_' + n.typ)}</strong><small>${t('zabito').toLowerCase()} ${cisla(n.zabito)}</small></div></div>
    <dl><div><dt>${t('zabito')}</dt><dd>${cisla(s.zabito)}</dd></div><div><dt>${t('vracenych')}</dt><dd>${cisla(s.vraceno)}</dd></div></dl></div>`;
}
