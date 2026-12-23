// Obrazovky trvalého postupu: cedulky v menu a kuchařka. Všechno je nad hrou ve vlastních vrstvách, do karet z rozhrani.js nesahá.
import { t, cisla } from '../texty.js';
import { KUCHARKA, RECEPTY } from '../data/kucharka.js';
import { volneHvezdy, umi, odemceno, jdeNaucit, jdeZapomenout, naucSe, zapomen, zapomenVse } from '../jadro/postup.js';
import { IKONY } from './ikony.js';

const el = (h) => { const d = document.createElement('template'); d.innerHTML = h.trim(); return d.content.firstElementChild; };
export const HVEZDA = `<span class="hvz">${IKONY.hvezda}</span>`;

export function vytvorPostup(koren, { postup: p, uloz, ikony, zvuk, atlas, vAtlasu }) {
  let okno = null, vybrany = null, odkud = null;
  const OBRAZKY = { mlynek: 'peprenka', tristka: 'zmrzlina' }, ikona = (id) => (OBRAZKY[id] ? `<img src="${ikony[OBRAZKY[id]]}" alt="">` : IKONY[id]);

  function zavri() { if (!okno) return; okno.remove(); okno = null; cedulky(); odkud?.isConnected && odkud.focus({ preventScroll: true }); }
  /** Velká karta přes menu. `kresli` vrací vnitřek, volá se znovu po každé změně. */
  function otevri(trida, kresli, klik) {
    okno?.remove(); odkud = document.activeElement; okno = el(`<section class="obrazovka deska ${trida}"><div class="karta smalt"></div></section>`); const karta = okno.firstElementChild;
    const prekresli = () => { const kde = document.activeElement?.dataset?.klic; karta.innerHTML = kresli(); if (kde) karta.querySelector(`[data-klic="${kde}"]`)?.focus({ preventScroll: true }); };
    okno.addEventListener('click', (e) => { if (e.target === okno) return zavri(); const b = e.target.closest('button'); if (!b) return; zvuk.start(); if (b.dataset.klic === 'zavri') { zvuk.klik(); return zavri(); } klik(b.dataset); prekresli(); });
    prekresli(); koren.append(okno); karta.querySelector('button:not([data-klic=zavri])')?.focus({ preventScroll: true });
  }
  addEventListener('keydown', (e) => { if (okno && e.key === 'Escape') { e.stopImmediatePropagation(); zavri(); } }, true);
  const hlava = (nazev, vpravo = '') => `<header><h2>${nazev}</h2>${vpravo}<button class="btn krizek" data-klic="zavri" aria-label="${t('zavrit')}">✕</button></header>`;

  // ---------- kuchařka ----------
  function kucharka() {
    vybrany ??= KUCHARKA[0].recepty[0].id;
    otevri('kucharka', () => {
      const r = RECEPTY[vybrany], mam = umi(p, vybrany), otevreno = odemceno(p, vybrany);
      const recept = (x) => `<button class="recept ${umi(p, x.id) ? 'umim' : odemceno(p, x.id) ? '' : 'zamcen'}" data-klic="r-${x.id}" data-recept="${x.id}" aria-pressed="${x.id === vybrany}"><span class="ik">${ikona(x.id)}</span><b>${t('k_' + x.id)}</b><small>${umi(p, x.id) ? '✓' : `${RECEPTY[x.id].cena} ${HVEZDA}`}</small></button>`;
      return `${hlava(t('kucharka'), `<span class="stavHv">${HVEZDA}<b>${volneHvezdy(p)}</b><small>${t('volnych')}</small></span>`)}
        <div class="kapitoly">${KUCHARKA.map((k) => `<div class="kapitola"><h3>${t('kap_' + k.id)}</h3>${[0, 1, 2].map((rada) => `<div class="patro">${k.recepty.filter((x) => x.rada === rada).map(recept).join('')}</div>`).join('')}</div>`).join('')}</div>
        <footer><div class="co"><strong>${t('k_' + r.id)}</strong><span>${t('kp_' + r.id)}</span></div>
        ${mam ? `<button class="btn" data-klic="akce" data-delej="zapomen" ${jdeZapomenout(p, r.id) ? '' : 'disabled'}>${t('zapomenout')}</button>` : `<button class="btn plny" data-klic="akce" data-delej="nauc" ${jdeNaucit(p, r.id) ? '' : 'disabled'}><span>${otevreno ? t('naucit') : t('nejdriv')}</span>${otevreno ? `<span>${r.cena} ${HVEZDA}</span>` : ''}</button>`}
        <button class="btn" data-klic="vse" data-delej="vse" ${p.recepty.length ? '' : 'disabled'}>${t('zapomenVse')}</button></footer>`;
    }, (d) => {
      if (d.recept) { vybrany = d.recept; zvuk.klik(); }
      else if (d.delej === 'nauc' && naucSe(p, vybrany)) { zvuk.vylepseni(); uloz(); } else if (d.delej === 'zapomen' && zapomen(p, vybrany)) { zvuk.prodej(); uloz(); } else if (d.delej === 'vse') { zapomenVse(p); zvuk.prodej(); uloz(); }
    });
  }

  // ---------- cedulky v menu ----------
  const CEDULKY = [['kniha', 'kucharka', kucharka, () => (Object.keys(RECEPTY).some((id) => jdeNaucit(p, id)) ? `${volneHvezdy(p)} ${HVEZDA}` : '')], ['brouk', 'atlas', atlas, vAtlasu]];
  function cedulky() {
    const menu = koren.querySelector('.obrazovka.menu'); if (!menu) return; menu.querySelector('.cedulky')?.remove();
    const nav = el(`<nav class="cedulky">${CEDULKY.map(([ik, k, , odznak], i) => `<button class="smalt" data-i="${i}">${IKONY[ik]}<b>${t(k)}</b>${odznak() ? `<em>${odznak()}</em>` : ''}</button>`).join('')}</nav>`);
    nav.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); zvuk.start(); zvuk.klik(); CEDULKY[b.dataset.i][2](); }); menu.append(nav);
  }
  return { cedulky, kucharka, zavri, /** Řádek „+3 hvězdy do kuchařky“ na závěrečnou kartu. */ zisk: (n) => (n ? `<p class="zisk">+${cisla(n)} ${HVEZDA} ${t('doKucharky')}</p>` : '') };
}
