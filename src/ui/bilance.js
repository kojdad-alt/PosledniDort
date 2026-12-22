// Bilance po odražené vlně: kolik hmyzu padlo, co je s dortem, kolik je cukru a která věž se nejvíc činila.
// Závěrečná karta celé hry je v souhrn.js.
import { t } from '../texty.js';
import { CUKR, DORT } from './rozhrani.js';
import { zapamatuj, rozdil } from '../jadro/bilance.js';

const TRVA = 5.5;
export function vytvorBilanci(koren, ikony) {
  const e = document.createElement('div'); e.className = 'bilance smalt'; e.hidden = true; e.setAttribute('role', 'status'); koren.append(e); let pred = null, zbyva = 0;
  const ukaz = (ano) => { e.hidden = !ano; koren.classList.toggle('maBilanci', ano); };
  return {
    zacatek(h) { pred ??= zapamatuj(h); this.schovej(); },
    /** navic = řádek navrch, třeba právě odemčená mapa */
    konec(h, cislo, bonus, navic = '') {
      const r = rozdil(pred ?? zapamatuj(h), h); pred = null; zbyva = TRVA;
      const pole = (ikona, cislo, popis, trida = '') => `<span class="${trida}"><i>${ikona}<b>${cislo}</b></i><small>${popis}</small></span>`;
      const dort = r.ztraceno ? pole(DORT, '−' + r.ztraceno, t('b_ztraceno'), 'zle') : r.vraceno ? pole(DORT, '+' + r.vraceno, t('b_vraceno'), 'dobre') : pole(DORT, '✓', t('b_netknuty'), 'dobre');
      e.innerHTML = `<h3>${t('vlna')} ${cislo} ${t('b_odrazena')}</h3>${navic && `<p class="nova">${navic}</p>`}<div>${pole('', r.zabito + '×', t('b_zabito'))}${dort}${pole(CUKR, '+' + (r.cukr + bonus), t('cukr').toLowerCase())}${r.nej ? pole(`<img src="${ikony[r.nej.typ]}" alt="">`, r.nej.n + '×', t(r.nej.volba ?? 'v_' + r.nej.typ)) : ''}</div>`;
      ukaz(true); e.classList.remove('pryc', 'ukaz'); void e.offsetWidth; e.classList.add('ukaz');
    },
    krok(dt) { if (zbyva <= 0) return; zbyva -= dt; if (zbyva <= 0.25) e.classList.add('pryc'); if (zbyva <= 0) ukaz(false); },
    schovej() { zbyva = Math.min(zbyva, 0.25); },
    smaz() { pred = null; zbyva = 0; ukaz(false); },
  };
}
