// Atlas hmyzu: kdo všechno na stůl leze, co umí a jak na něj. Plní se sám, jak hráč hmyz potkává (uloženo v dort.atlas).
import { t } from '../texty.js';
import { HMYZ } from '../data/hmyz.js';
import { VLNY } from '../jadro/vlny.js';

export const DRUHY = Object.keys(HMYZ).sort((a, b) => !!HMYZ[a].sef - !!HMYZ[b].sef); // šéfové nakonec
/** Ve které vlně se druh objeví poprvé; článek leze z housenky. */
const prvniVlna = (d) => { const i = VLNY.findIndex((v) => v.some(([x]) => x === d || HMYZ[x].rozpad?.[0] === d)); return i < 0 ? 26 : i + 1; };

export function vytvorAtlas(koren, portrety, zvuk, { nacti, uloz, otevrit }) {
  const zna = nacti('atlas', {}); let el = null, vyb = DRUHY[0], zive = null, zmena = false, karta = null, casKarty = 0;
  const pryc = () => { karta?.remove(); karta = null; koren.classList.remove('maKartu'); }; // pod kartičkou se uhne cedulka s novou souhrou
  const potkal = (d) => { if (zna[d] === undefined) { zna[d] = 0; zmena = true; return true; } return false; };
  const zapis = () => { if (zmena) { uloz('atlas', zna); zmena = false; } };
  const pocet = () => DRUHY.filter((d) => zna[d] !== undefined).length;
  const vlastnost = (nazev, podil, cislo) => `<span>${nazev}</span><i style="--v:${Math.min(1, podil).toFixed(2)}"></i><em>${cislo}</em>`;

  function detail(d) {
    vyb = d; const zn = zna[d] !== undefined, T = HMYZ[d], D = el.querySelector('.detail');
    el.querySelectorAll('[data-druh]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.druh === d)));
    D.innerHTML = `<div class="vitrina${zn ? '' : ' stin'}"></div><div class="udaje"><h3>${zn ? t('h_' + d) : '???'}</h3>${zn ? `<p>${t('a_' + d)}</p>
      <div class="hodn">${vlastnost(t('vydrz'), Math.sqrt((T.hp + (T.stit ?? 0)) / 900), T.hp + (T.stit ? ` + ${T.stit}` : ''))}${vlastnost(t('rychlost'), T.rychlost / 5.6, String(T.rychlost).replace('.', t('carka')))}${vlastnost(t('krunyr'), T.brneni / 10, T.brneni)}${vlastnost(t('bere'), T.bere / 6, T.bere)}</div>
      <p class="rada"><b>${t('jakNaTo')}</b> ${t('r_' + d)}</p><p class="male">${t('zabito')}: <b>${zna[d]}</b></p>` : `<p>${t('neznamy')} <b>${prvniVlna(d)}</b>.</p>`}</div>`;
    zive?.zavri(); zive = portrety.zive(d); D.querySelector('.vitrina').append(zive.platno);
  }
  function klavesy(e) {
    if (!el) return; const i = DRUHY.indexOf(vyb), radek = getComputedStyle(el.querySelector('.mrizka')).gridTemplateColumns.split(' ').length, k = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: radek, ArrowUp: -radek }[e.key];
    if (k) { const n = (i + k + DRUHY.length) % DRUHY.length; detail(DRUHY[n]); el.querySelector(`[data-druh="${DRUHY[n]}"]`).focus(); zvuk.klik(); } else if (e.key === 'Escape') zavri(); else if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') { e.stopImmediatePropagation(); return; }
    e.preventDefault(); e.stopImmediatePropagation();
  }
  addEventListener('keydown', klavesy, true);
  function zavri() { zive?.zavri(); zive = null; el?.remove(); el = null; }

  return {
    pocet: () => `${pocet()}/${DRUHY.length}`, zapis, get otevreny() { return !!el; }, zavri,
    otevri(druh) {
      zavri(); pryc(); el = document.createElement('section'); el.className = 'obrazovka atlas'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', t('atlas'));
      el.innerHTML = `<div class="karta smalt"><header><h2>${t('atlas')}</h2><b>${pocet()}/${DRUHY.length}</b><button class="btn" data-zavri aria-label="${t('zavrit')}">✕</button></header><div class="mrizka">${DRUHY.map((d) => `<button data-druh="${d}" class="${HMYZ[d].sef ? 'sef' : ''}${zna[d] === undefined ? ' stin' : ''}" aria-label="${zna[d] === undefined ? '???' : t('h_' + d)}"><img src="${portrety.foto(d, 160)}" alt=""></button>`).join('')}</div><div class="detail"></div></div>`;
      el.addEventListener('click', (e) => { const b = e.target.closest('[data-druh]'); if (b) { zvuk.klik(); detail(b.dataset.druh); } else if (e.target === el || e.target.closest('[data-zavri]')) { zvuk.klik(); zavri(); } }); koren.append(el);
      detail(druh ?? DRUHY.find((d) => zna[d] !== undefined) ?? DRUHY[0]);
    },
    /** Začala vlna: nové druhy zapíše a prvního z nich krátce představí. */
    vlna(vlna) { const nove = [...new Set(vlna.map(([d]) => d))].filter(potkal), d = nove.find((x) => !HMYZ[x].sef); zapis(); if (!d || nove.some((x) => HMYZ[x].sef)) return;
      pryc(); koren.classList.add('maKartu'); karta = document.createElement('button'); karta.className = 'novy smalt'; karta.innerHTML = `<img src="${portrety.foto(d, 160)}" alt=""><span><small>${t('novyVAtlasu')}</small><b>${t('h_' + d)}</b>${t('r_' + d)}</span>`; karta.addEventListener('click', () => otevrit(d)); koren.append(karta); casKarty = 8; },
    zneskodnil(d) { potkal(d); zna[d]++; zmena = true; },
    schovejKartu: pryc,
    krok(dt, hraje) { zive?.krok(dt); if (karta) { karta.hidden = !hraje; if (hraje && (casKarty -= dt) <= 0) pryc(); } },
  };
}
