// Obrazovka nastavení. Sama nic nemění, jen hlásí: zmena(klíč, hodnota).
import { t, jazyk } from '../texty.js';

export const VYCHOZI = () => ({ hudba: 5, efekty: 8, kvalita: 'auto', klid: matchMedia('(prefers-reduced-motion: reduce)').matches, samy: false, poskozeni: false });
const posuvnik = (k, v) => `<label class="radek"><span>${t('n_' + k)}</span><input type="range" min="0" max="10" step="1" value="${v}" data-n="${k}" style="--v:${v * 10}%"></label>`;
const prepinac = (k, v) => `<button class="radek prepinac" role="switch" aria-checked="${!!v}" data-n="${k}"><span>${t('n_' + k)}<small>${t('n_' + k + 'P')}</small></span><i></i></button>`;
const vyber = (k, v, moznosti) => `<div class="radek"><span>${t('n_' + k)}</span><div class="skupina" role="group" aria-label="${t('n_' + k)}">${moznosti.map(([id, x]) => `<button data-n="${k}" data-v="${id}" aria-pressed="${id === v}">${x}</button>`).join('')}</div></div>`;

const navodRadek = (a) => `<div class="radek tlacitko"><span>${t('n_navod')}</span><button class="btn" data-n="navod" data-v="znovu" ${a ? 'disabled' : ''}>${t(a ? 'nv_priste' : 'nv_znovu')}</button></div>`;
export function otevriNastaveni(R, n, zmena, navodZnovu = false) {
  const o = R.obrazovka(`<h2>${t('nastaveni')}</h2><div class="volby"><div>${posuvnik('hudba', n.hudba)}${posuvnik('efekty', n.efekty)}${vyber('kvalita', n.kvalita, ['auto', 'nizka', 'stredni', 'vysoka'].map((k) => [k, t('k_' + k)]))}${vyber('jazyk', jazyk, [['cs', 'Čeština'], ['en', 'English']])}</div><div>${prepinac('samy', n.samy)}${prepinac('poskozeni', n.poskozeni)}${prepinac('klid', n.klid)}${navodRadek(navodZnovu)}</div></div><button class="btn start" data-a="zpet">${t('hotovo')}</button>`, 'nastaveni');
  o.addEventListener('input', (e) => { const i = e.target; if (i.type !== 'range') return; i.style.setProperty('--v', i.value * 10 + '%'); zmena(i.dataset.n, +i.value); });
  o.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-n]'); if (!b) return;
    if (b.role === 'switch' || b.getAttribute('role') === 'switch') { const a = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(a)); zmena(b.dataset.n, a); return; }
    if (b.dataset.n === 'navod') { b.disabled = true; b.textContent = t('nv_priste'); zmena('navod'); return; }
    for (const x of b.parentElement.children) x.setAttribute('aria-pressed', String(x === b)); zmena(b.dataset.n, b.dataset.v);
  });
}
