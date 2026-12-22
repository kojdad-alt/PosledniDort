// Tři kulatá tlačítka s kuchyňskými triky a jejich nabíjení.
import { t } from '../texty.js';
import { TRIKY } from '../data/triky.js';

export function vytvorTlacitkaTriku(koren, akce, ikony, zvuk, popis) {
  const g = document.createElement('div'), naHodnotu = (e, v) => { if (e.textContent !== v) e.textContent = v; }; g.className = 'triky';
  g.innerHTML = Object.entries(TRIKY).map(([k, T]) => `<button class="trik smalt" data-trik="${k}" aria-pressed="false" aria-label="${t('s_' + k)}. ${t('ps_' + k)}"><img src="${ikony[k]}" alt=""><i></i><b></b><kbd>${T.klavesa}</kbd></button>`).join('');
  koren.append(g); const b = [...g.children].map((e) => ({ e, id: e.dataset.trik, cas: e.querySelector('b'), byl: 0 }));
  g.addEventListener('click', (x) => { const e = x.target.closest('button'); if (!e) return; x.stopPropagation(); zvuk.start(); akce.trik(e.dataset.trik); e.blur(); });
  for (const { e, id } of b) { e.addEventListener('pointerenter', (x) => { if (x.pointerType === 'mouse') popis(id); }); e.addEventListener('pointerleave', () => popis(akce.miri())); }
  return { nejde(id) { const e = b.find((x) => x.id === id).e; e.classList.remove('zle'); void e.offsetWidth; e.classList.add('zle'); },
    krok(h, miri) { for (const x of b) { const c = h.triky.ceka[x.id], n = c / TRIKY[x.id].nabiti; x.e.style.setProperty('--n', n.toFixed(3)); naHodnotu(x.cas, c > 0 ? String(Math.ceil(c)) : ''); x.e.setAttribute('aria-pressed', String(miri === x.id)); x.e.classList.toggle('spi', h.stav !== 'vlna' && c <= 0); if (x.byl > 0 && c <= 0) { x.e.classList.remove('hotov'); void x.e.offsetWidth; x.e.classList.add('hotov'); } x.byl = c; } } };
}
