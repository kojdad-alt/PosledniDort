// Souhry v panelu věže (parťák jako obrázek, neobjevený jen jako silueta) a cedulka při prvním objevení.
import { t } from '../texty.js';
import { SOUHRY, souhryVeze, partak } from '../data/souhry.js';
import { VEZE } from '../data/veze.js';

const jmeno = (k) => t((VEZE[k] ? 'v_' : 's_') + k);
/** Která souhra se ukáže u které věže; zna = množina už objevených. */
export const radaSouher = (typ, zna, ikony) => `<div class="souhry"><small>${t('souhry')}</small>${souhryVeze(typ).map((id) => `<button data-souhra="${id}" data-typ="${typ}" class="${zna.has(id) ? 'zna' : ''}" aria-label="${zna.has(id) ? t('z_' + id) : t('tajna') + ' ' + jmeno(partak(id, typ))}"><img src="${ikony[partak(id, typ)]}" alt="">${zna.has(id) ? '' : '<b>?</b>'}</button>`).join('')}</div>`;
export const popisSouhry = (id, typ, zna) => (zna.has(id) ? `<strong>${t('z_' + id)}</strong> · ${t('pz_' + id)}` : `${t('tajna')}: <strong>${jmeno(typ)} + ${jmeno(partak(id, typ))}</strong>`);

export function vytvorCedulku(koren, ikony) {
  const e = document.createElement('div'); e.className = 'objev smalt'; e.setAttribute('role', 'status'); koren.append(e); const fronta = []; let bezi = 0;
  const dalsi = () => { const id = fronta.shift(); if (!id) { bezi = 0; e.classList.remove('ukaz'); return; } const [a, b] = SOUHRY[id].kdo; e.innerHTML = `<span><img src="${ikony[a]}" alt=""><b>+</b><img src="${ikony[b]}" alt=""></span><div><small>${t('objev')}</small><strong>${t('z_' + id)}</strong><p>${t('pz_' + id)}</p></div>`; e.classList.add('ukaz'); bezi = setTimeout(dalsi, 4600); };
  return { ukaz(id) { fronta.push(id); if (!bezi) dalsi(); }, schovej() { clearTimeout(bezi); fronta.length = 0; dalsi(); } };
}
