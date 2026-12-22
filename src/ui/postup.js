// Obrazovky trvalého postupu: cedulky v menu a kuchařka. Všechno je nad hrou ve vlastních vrstvách, do karet z rozhrani.js nesahá.
import { t, cisla, jazyk } from '../texty.js';
import { KUCHARKA, RECEPTY } from '../data/kucharka.js';
import { volneHvezdy, umi, odemceno, jdeNaucit, jdeZapomenout, naucSe, zapomen, zapomenVse } from '../jadro/postup.js';
import { USPECHY } from '../data/uspechy.js';
import { zapocti, pokrok, splnenych, noveUspechy } from '../jadro/uspechy.js';
import { vyzvaDne, denZ, zapisVyzvu } from '../jadro/vyzva.js';
import { zapisNekonecno } from '../jadro/nekonecno.js';
import { vyzvaHtml, okolnostiHtml, textVyzvy, sdilej, datum } from './vyzva.js';
import { IKONY } from './ikony.js';

const el = (h) => { const d = document.createElement('template'); d.innerHTML = h.trim(); return d.content.firstElementChild; };
export const HVEZDA = `<span class="hvz">${IKONY.hvezda}</span>`;

export function vytvorPostup(koren, { postup: p, uloz, ikony, zvuk, atlas, vAtlasu, hrajVyzvu, nastaveni }) {
  let okno = null, vybrany = null, odkud = null;
  const OBRAZKY = { mlynek: 'peprenka', tristka: 'zmrzlina' }, ikona = (id) => (OBRAZKY[id] ? `<img src="${ikony[OBRAZKY[id]]}" alt="">` : IKONY[id]);

  function zavri() { if (!okno) return; okno.remove(); okno = null; cedulky(); odkud?.isConnected && odkud.focus({ preventScroll: true }); }
  /** Velká karta přes menu. `kresli` vrací vnitřek, volá se znovu po každé změně. */
  function otevri(trida, kresli, klik) {
    okno?.remove(); odkud = document.activeElement; okno = el(`<section class="obrazovka deska ${trida}"><div class="karta smalt"></div></section>`); const karta = okno.firstElementChild;
    const prekresli = () => { const kde = document.activeElement?.dataset?.klic; karta.innerHTML = kresli(); if (kde) karta.querySelector(`[data-klic="${kde}"]`)?.focus({ preventScroll: true }); };
    okno.addEventListener('click', (e) => { if (e.target === okno) return zavri(); const b = e.target.closest('button'); if (!b) return; zvuk.start(); if (b.dataset.klic === 'zavri') { zvuk.klik(); return zavri(); } if (klik(b.dataset, b) !== false) prekresli(); });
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
      else if (d.delej === 'nauc' && naucSe(p, vybrany)) { zvuk.vylepseni(); uloz(); zkontroluj(); } else if (d.delej === 'zapomen' && zapomen(p, vybrany)) { zvuk.prodej(); uloz(); } else if (d.delej === 'vse') { zapomenVse(p); zvuk.prodej(); uloz(); }
    });
  }

  // ---------- úspěchy ----------
  const obrazek = (id) => (ikony[id] ? `<img src="${ikony[id]}" alt="">` : IKONY[id]);
  const uspechy = () => otevri('uspechy', () => `${hlava(t('uspechy'), `<span class="stavHv">${IKONY.medaile}<b>${splnenych(p)}</b><small>${t('z')} ${USPECHY.length}</small></span>`)}
    <ul class="seznam" tabindex="0">${USPECHY.map((u) => { const n = pokrok(p, u), ma = !!p.uspechy[u.id]; return `<li class="${ma ? 'mam' : ''}"><span class="ik">${obrazek(u.ikona)}</span><div><b>${t('u_' + u.id)}</b><small>${t('up_' + u.id)}</small>${ma || u.cil === 1 ? '' : `<i style="--v:${n / u.cil}"></i>`}</div><em>${ma ? '✓' : u.cil === 1 ? '' : `${cisla(n)}/${cisla(u.cil)}`}</em></li>`; }).join('')}</ul>`, () => {});

  // Oznámení se řadí do fronty, ať se tři najednou nepřekrývají. Ukáže se i nad závěrečnou kartou.
  const fronta = []; let bezi = false;
  function dalsiOznameni() {
    const u = fronta.shift(); bezi = !!u; if (!u) return;
    const e = el(`<div class="oznameni smalt" role="status"><span class="ik">${obrazek(u.ikona)}</span><div><small>${t('uspech')}</small><b>${t('u_' + u.id)}</b></div><em>+1 ${HVEZDA}</em></div>`); koren.append(e); zvuk.vyhraMala?.();
    setTimeout(() => { e.remove(); dalsiOznameni(); }, 3400);
  }
  function zkontroluj() { const nove = noveUspechy(p, Date.now()); if (!nove.length) return; uloz(); fronta.push(...nove); if (!bezi) dalsiOznameni(); }
  /** Projde události jednoho kroku hry a posune počítadla. Ukládá jen po vlně, ne po každém mravenci. */
  function udalosti(h) { let konecVlny = false; for (const u of h.udalosti) { zapocti(p, h, u); if (u.typ === 'vlnaHotova' || u.typ === 'prohra') konecVlny = true; } zkontroluj(); if (konecVlny) uloz(); }

  // ---------- denní výzva ----------
  const dnes = () => denZ(new Date());
  function vyzva() {
    const v = vyzvaDne(dnes());
    otevri('vyzvaDeska', () => `${hlava(t('vyzva'), `<span class="stavHv">${IKONY.kalendar}<b>${datum(v.den)}</b></span>`)}${vyzvaHtml(p, v, ikony)}`, (d, b) => { if (d.delej === 'hrat') { odkud = null; zavri(); hrajVyzvu(v.den); } else if (d.delej === 'sdilej') posli(v.den, b); return false; });
  }
  async function posli(den, tlacitko) {
    const co = await sdilej(textVyzvy(p, vyzvaDne(den), location.href.split(/[?#]/)[0])); if (!co || !tlacitko?.isConnected) return;
    const puvodni = tlacitko.dataset.text ??= tlacitko.textContent; tlacitko.textContent = t(co); zvuk.vraceno(); setTimeout(() => { tlacitko.textContent = puvodni; }, 1800);
  }

  // ---------- nekonečno ----------
  let posledniBeh = 0;
  const kdy = (x) => new Date(x).toLocaleDateString(jazyk, { day: 'numeric', month: 'numeric', year: 'numeric' });
  const nekonecno = () => otevri('nekonecno', () => `${hlava(t('nekonecno'), `<span class="stavHv">${IKONY.nekonecno}<small>${t('nekonecnoP')}</small></span>`)}
    ${p.nekonecno.length ? `<div class="tabulka" tabindex="0"><table><thead><tr><th></th><th>${t('vlna')}</th><th>${t('zabito')}</th><th>${t('naStole')}</th><th>${t('obtiznost')}</th><th>${t('kdy')}</th></tr></thead><tbody>${p.nekonecno.map((x, i) => `<tr class="${x.beh === posledniBeh ? 'ted' : ''}"><td><span class="misto m${i + 1}">${i + 1}</span></td><td><b>${cisla(x.vlna)}</b></td><td>${cisla(x.zabito)}</td><td>${t('mapa_' + x.mapa)}</td><td>${t(x.obtiznost)}</td><td>${kdy(x.kdy)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="prazdno">${IKONY.nekonecno}<p>${t('nekonecnoNic')}</p></div>`}`, () => {});
  /** Zapíše nekonečnou hru a po prohře vrátí řádek na závěrečnou kartu. */
  function zapisHru(h) { const misto = zapisNekonecno(p, h, Date.now()); if (!misto) return ''; posledniBeh = h.beh; uloz(); return `<p class="zisk nek">${IKONY.nekonecno} ${misto === 1 ? t('nejdelsi') : `${misto}. ${t('nejdelsiN')}`}</p>`; }

  // ---------- cedulky v menu ----------
  const CEDULKY = [['kalendar', 'vyzva', vyzva, () => (p.vyzvy[dnes()]?.hvezdy ? '✓' : t('dnesni'))],
    ['kniha', 'kucharka', kucharka, () => (Object.keys(RECEPTY).some((id) => jdeNaucit(p, id)) ? `${volneHvezdy(p)} ${HVEZDA}` : '')], ['medaile', 'uspechy', uspechy, () => (splnenych(p) ? `${splnenych(p)}/${USPECHY.length}` : '')], ['nekonecno', 'nekonecno', nekonecno, () => (p.nekonecno.length ? `${t('vlna').toLowerCase()} ${p.nekonecno[0].vlna}` : '')], ['brouk', 'atlas', atlas, vAtlasu], ['kolecka', 'nastaveni', nastaveni, () => '']];
  function cedulky() {
    const menu = koren.querySelector('.obrazovka.menu'); if (!menu) return; menu.querySelector('.cedulky')?.remove();
    const nav = el(`<nav class="cedulky">${CEDULKY.map(([ik, k, , odznak], i) => `<button class="smalt" data-i="${i}">${IKONY[ik]}<b>${t(k)}</b>${odznak() ? `<em>${odznak()}</em>` : ''}</button>`).join('')}</nav>`);
    nav.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); zvuk.start(); zvuk.klik(); CEDULKY[b.dataset.i][2](); }); menu.append(nav);
  }
  return { cedulky, kucharka, uspechy, vyzva, nekonecno, zapisHru, udalosti, zavri, sdilejVyzvu: posli, okolnosti: (den) => (den ? okolnostiHtml(vyzvaDne(den)) : ''), zapisVyzvu(h) { zapisVyzvu(p, h); uloz(); }, /** Řádek „+3 hvězdy do kuchařky“ na závěrečnou kartu. */ zisk: (n) => (n ? `<p class="zisk">+${cisla(n)} ${HVEZDA} ${t('doKucharky')}</p>` : '') };
}
