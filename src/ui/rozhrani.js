// Celé rozhraní nad plátnem: stav, lišta věží, panel věže, tlačítko vlny, menu, pauza a konec.
import { t } from '../texty.js';
import { VEZE } from '../data/veze.js';
import { nahledVlny } from './nahled.js';
import { MIRENI, vykup, hvezdy, cenaVeze, cenaDalsi, vlastnostiVeze, povolena, slozeni } from '../jadro/hra.js';
import { vyberMapy, hvezdicky } from './mapy.js';
import { sPosilou } from '../jadro/posily.js';
import { radky, zive, posileno } from './hodnoty.js';
import { vytvorTlacitkaTriku } from './triky.js';
import { radaSouher, popisSouhry, vytvorCedulku } from './souhry.js';
import { souhrnHtml } from './souhrn.js';

export const CUKR = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m10 1 8 4v10l-8 4-8-4V5z" fill="#fff" stroke="#8ea6c8" stroke-width="1.6" stroke-linejoin="round"/><path d="m2 5 8 4 8-4M10 9v10" fill="none" stroke="#8ea6c8" stroke-width="1.6"/></svg>';
export const DORT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12 21 7v12H2z" fill="#f0c27a"/><path d="M2 15h19v2H2z" fill="#d9486e"/><path d="M2 12C5 5 14 3 21 7v3L2 14z" fill="#fff"/><path d="M2 12C5 5 14 3 21 7v12H2z" fill="none" stroke="#1f4e8c" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="5" r="2.6" fill="#e02440" stroke="#1f4e8c" stroke-width="1.2"/></svg>';
const el = (h) => { const d = document.createElement('template'); d.innerHTML = h.trim(); return d.content.firstElementChild; };
const txt = (e, v) => { v = String(v); if (e.textContent !== v) { e.textContent = v; return true; } return false; };
export const TYPY = Object.keys(VEZE);

export function vytvorRozhrani(koren, akce, ikony, zvuk, foto) {
  const h = el(`<div hidden>
    <div class="stav smalt"><span class="d" title="${t('drobky')}">${DORT}<b></b></span><span class="c" title="${t('cukr')}">${CUKR}<b></b></span></div>
    <div class="vpravo"><div class="cisloVlny smalt"></div><button class="kulate smalt" data-a="rychlost" title="${t('rychlost')} (F)">1×</button><button class="kulate smalt" data-a="pauza" aria-label="${t('pauza')}">❚❚</button></div>
    <div class="hlaska" role="status"></div><div class="popis smalt" hidden></div>
    <div class="lista smalt">${TYPY.map((k, i) => `<button class="vez" data-vez="${k}" aria-pressed="false" aria-label="${t('v_' + k)}"><kbd>${i + 1}</kbd><img src="${ikony[k]}" alt=""><b>${CUKR}<span>${VEZE[k].urovne[0].cena}</span></b></button>`).join('')}</div>
    <div class="panel smalt" hidden></div><button class="vlnaBtn smalt" data-a="vlna"><span></span><small></small></button></div>`);
  koren.append(h);
  const q = (s) => h.querySelector(s), D = q('.d b'), C = q('.c b'), V = q('.cisloVlny'), R = q('[data-a=rychlost]'), W = q('.vlnaBtn'), WT = q('.vlnaBtn span'), WS = q('.vlnaBtn small'), P = q('.panel'), O = q('.popis'), H = q('.hlaska'), vezB = [...h.querySelectorAll('.vez')], cenyB = vezB.map((b) => b.querySelector('b span'));
  let obr = null, panelKlic = '', vlnaKlic = '', dortByl = -1;
  h.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; zvuk.start(); if (b.dataset.souhra) { popisS(b); zvuk.klik(); } else if (b.dataset.vez) akce.vyber(b.dataset.vez); else if (b.dataset.a) akce[b.dataset.a]?.(b.dataset.h); b.blur(); });
  const popis = (k) => { O.hidden = !k; if (k) O.innerHTML = VEZE[k] ? `<strong>${t('v_' + k)}</strong> · ${t('p_' + k)}` : `<strong>${t('s_' + k)}</strong> · ${t('ps_' + k)}`; }, T = vytvorTlacitkaTriku(h, akce, ikony, zvuk, popis), cedulka = vytvorCedulku(h, ikony), zna = new Set(akce.objevene());
  const popisS = (b) => { O.hidden = false; O.innerHTML = popisSouhry(b.dataset.souhra, b.dataset.typ, zna); };
  P.addEventListener('pointerover', (e) => { const b = e.target.closest('[data-souhra]'); if (e.pointerType === 'mouse') b ? popisS(b) : popis(akce.vybrana() ?? akce.miri()); }); P.addEventListener('pointerleave', () => popis(akce.vybrana() ?? akce.miri()));
  for (const b of vezB) { b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') popis(b.dataset.vez); }); b.addEventListener('pointerleave', () => popis(akce.vybrana())); }
  const anim = (e, tr) => { e.parentElement.classList.remove(tr); void e.offsetWidth; e.parentElement.classList.add(tr); };

  function panel(g, v) {
    if (!v) { if (!P.hidden) { P.hidden = true; panelKlic = ''; } return; }
    const u = v.uroven, spec = u === 2, cena = u < 2 ? cenaDalsi(g, v) : 0, volby = spec ? VEZE[v.typ].volby.map((x) => ({ ...x, cena: cenaDalsi(g, v, x.id) })) : [], klic = [v.id, u, v.volba, v.mireni, posileno(v), zna.size, spec ? volby.map((x) => g.cukr >= x.cena) : g.cukr >= cena].join();
    if (klic !== panelKlic) {
      panelKlic = klic; const a = v.v, b = u < 2 ? sPosilou(vlastnostiVeze(g, v.typ, u + 1), v.posila) : a, p = posileno(v), rad = ([n, x, y, m, j]) => `<span>${n}</span><i style="--v:${Math.min(1, x / m)};--n:${Math.min(1, y / m)}"></i><em>${+x.toFixed(1)}${y > x + 0.01 ? ` <b>→ ${+y.toFixed(1)}</b>` : ''}${j}</em>`;
      P.innerHTML = `<h3>${v.volba ? t(v.volba) : t('v_' + v.typ)}<button data-a="zrus" aria-label="✕">✕</button></h3>
        <div class="hodn">${radky(a, b).map(rad).join('')}${zive(g, v).map(([n]) => `<span>${n}</span><span></span><em class="zive"></em>`).join('')}</div>${p ? `<small class="odLedu">❄ ${t('posileno')}: ${p}</small>` : ''}${radaSouher(v.typ, zna, ikony)}
        ${u < 2 ? `<button class="btn plny" data-a="vylepsi" ${g.cukr < cena ? 'disabled' : ''}><span>${t('vylepsit')}</span><span>${CUKR} ${cena}</span></button>` : spec ? `<small>${t('vyber')}</small>` + volby.map((x) => `<button class="btn plny" data-a="vylepsi" data-h="${x.id}" ${g.cukr < x.cena ? 'disabled' : ''}><div>${t(x.id)}<small>${t('p_' + x.id)}</small></div><span>${CUKR} ${x.cena}</span></button>`).join('') : `<small>${t('p_' + v.volba)}</small>`}
        <div class="dvojice">${['kolem', 'past', 'podpora'].includes(a.druh) ? '<span></span>' : `<button class="btn" data-a="mireni"><div><small>${t('mireni')}</small>${t(v.mireni)}</div></button>`}<button class="btn" data-a="prodej"><div><small>${t('prodat')}</small>+${vykup(g, v)}</div></button></div>`;
    }
    const Z = zive(g, v); P.querySelectorAll('.zive').forEach((e, i) => txt(e, Z[i][1]));
    P.hidden = false;
  }

  const zavriObr = () => { obr?.remove(); obr = null; };
  function obrazovka(html, trida = '') {
    zavriObr(); obr = el(`<section class="obrazovka ${trida}"><div class="karta smalt">${html}</div></section>`); koren.append(obr);
    obr.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b) return; zvuk.start(); zvuk.klik(); akce[b.dataset.a]?.(b.dataset.h, b); });
    obr.querySelector('.start')?.focus({ preventScroll: true }); return obr;
  }
  const start = (a, x) => `<button class="btn start" data-a="${a}">${x}</button>`, druhe = (...d) => `<div class="dvojice">${d.map(([a, x]) => `<button class="btn" data-a="${a}">${x}</button>`).join('')}</div>`;

  const atlasBtn = () => `<button class="btn" data-a="atlas"><span>${t('atlas')}</span><span>${akce.vAtlasu()}</span></button>`;

  return {
    ukaz(a) { h.hidden = !a; dortByl = -1; vlnaKlic = ''; panel(null, null); }, popis, zavriObr, obrazovka, zahod() { zavriObr(); h.remove(); }, get otevrena() { return !!obr; }, potvrd: () => obr?.querySelector('.start')?.click(),
    hlaska(x) { H.textContent = x; H.classList.remove('ukaz'); void H.offsetWidth; H.classList.add('ukaz'); }, nejde() { anim(C, 'zle'); }, nejdeTrik: T.nejde, objev(id) { zna.add(id); cedulka.ukaz(id); }, schovejObjev: cedulka.schovej,
    krok(g, vyb, v, rych, miri, odpocet = 0) {
      W.classList.toggle('sama', odpocet > 0); if (odpocet > 0) W.style.setProperty('--zbyva', odpocet.toFixed(3));
      T.krok(g, miri);
      if (txt(D, `${g.dort}/${g.drobku}`) && dortByl >= 0) anim(D, g.dort < dortByl ? 'zle' : 'bum'); dortByl = g.dort; if (g.ztraceno) D.parentElement.title = t('drobky');
      txt(C, g.cukr); txt(V, `${t('vlna')} ${g.vlna}${g.vlna <= g.cilVln ? '/' + g.cilVln : ''}`); txt(R, rych + '×');
      vezB.forEach((b, i) => { const cena = cenaVeze(g, b.dataset.vez); b.setAttribute('aria-pressed', String(b.dataset.vez === vyb)); b.classList.toggle('draha', g.cukr < cena); b.hidden = !povolena(g, b.dataset.vez); txt(cenyB[i], cena); });
      const k = [g.vlna, g.stav, !!g.fronta.length].join(); if (k !== vlnaKlic) { vlnaKlic = k; const ceka = g.stav === 'stavba'; W.disabled = !!g.fronta.length; W.classList.toggle('ceka', ceka); txt(WT, ceka || g.fronta.length ? `${t('pustit')} ${g.vlna + 1}` : t('brzy')); const n = nahledVlny(slozeni(g, g.vlna + 1), foto); WS.innerHTML = n.html; W.title = n.text; W.setAttribute('aria-label', `${WT.textContent}: ${n.text}`); }
      panel(g, v);
    },
    menu(n, kampan, rozehrana) { const ok = kampan.odemcena(n.mapa); obrazovka(`<h1>${t('jmeno') === 'jmeno' ? 'Poslední dort' : t('jmeno')}</h1><p class="podtitul">${t('podtitul')}</p>${vyberMapy(n, kampan)}<div class="trojice obtiznosti">${['lehka', 'stredni', 'tezka'].map((o) => `<button class="btn" data-a="obtiznost" data-h="${o}" aria-pressed="${o === n.obtiznost}">${t(o)}${hvezdicky(kampan.rekord(n.mapa, o)?.hvezdy)}</button>`).join('')}</div>${rozehrana ? `<div class="dvojice navazat"><button class="btn start" data-a="pokracuj"><div>${t('pokracovat')}<small>${t(rozehrana.vyzva ? 'vyzva' : 'mapa_' + rozehrana.mapa)}, ${t('vlna').toLowerCase()} ${rozehrana.vlna}${rozehrana.vyzva ? '' : ' · ' + t(rozehrana.obtiznost)}</small></div></button><button class="btn" data-a="hrat"${ok ? '' : ' disabled'}>${ok ? t('novaHra') : t('zamcena')}</button></div>` : ok ? start('hrat', t('hrat')) : `<button class="btn start" disabled>${t('zamcena')}</button>`}<p class="male">${t('tip1')}</p><p class="male">${t('napoveda')}</p>`, 'menu'); obr.querySelector('.mapa[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); },
    pauza(navic = '') { obrazovka(`<h2>${t('pauza')}</h2>${navic}${start('pauza', t('pokracovat'))}${druhe(['znovu', t('znovu')], ['menu', t('menu')])}<div class="dvojice"><button class="btn" data-a="nastaveni">${t('nastaveni')}</button><button class="btn" data-a="zvuk"><span>${t('zvuk')}</span><span>${zvuk.ticho ? '✕' : '✓'}</span></button></div>${atlasBtn()}<p class="male">${t('uklada')}</p><p class="male">${t('napoveda')}</p>`); },
    /** dalsi = id další odemčené mapy, nova = id mapy odemčené právě teď */
    konec(g, vyhra, { dalsi = null, nova = null, zisk = '' } = {}) {
      const mapa = dalsi ? `${t('dalsiMapa')}: ${t('mapa_' + dalsi)}` : '', odemklo = nova ? `<p class="nova">${t('novaMapa')}: <b>${t('mapa_' + nova)}</b></p>` : '', s = souhrnHtml(g, ikony);
      obrazovka(`<div class="zaver">${vyhra ? `<h2>${t('vyhra')}</h2><div class="hvezdy">${'★'.repeat(hvezdy(g))}<i>${'★'.repeat(3 - hvezdy(g))}</i></div><p>${t('vyhraP').replace('{n}', g.cilVln)} <b>${g.drobku - g.ztraceno}/${g.drobku}</b></p>${odemklo}${zisk}${g.vyzva ? start('sdilej', t('sdilet')) : dalsi ? start('dalsiMapa', mapa) + `<button class="btn stred" data-a="dal">${t('dalsiHra')}</button>` : start('dal', t('dalsiHra'))}${druhe(['znovu', t('znovu')], ['menu', t('menu')])}` : `<h2>${t('prohra')}</h2><p>${t('prohraP')} <b>${g.vlna}</b>.</p>${odemklo}${zisk}${start('znovu', t('znovu'))}${dalsi ? druhe(['dalsiMapa', mapa], ['menu', t('menu')]) : druhe(...(g.vyzva ? [['sdilej', t('sdilet')]] : []), ['menu', t('menu')])}`}</div>${s}`, s ? 'siroka' : '');
    },
    MIRENI,
  };
}
