// Deska denní výzvy: náhled stolu, okolnosti, nabídka nádobí, dnešní výsledek a text ke sdílení.
import { t, cisla, jazyk } from '../texty.js';
import { OKOLNOSTI } from '../data/okolnosti.js';
import { VLN, serie } from '../jadro/vyzva.js';
import { IKONY } from './ikony.js';
import { nahled } from './mapy.js';

const OK = Object.fromEntries(OKOLNOSTI.map((o) => [o.id, o]));
export const datum = (den) => { const [r, m, d] = den.split('-').map(Number); return new Date(r, m - 1, d, 12).toLocaleDateString(jazyk, { day: 'numeric', month: 'long' }); };
const vRade = (n) => `${n} ${t(n === 1 ? 'vRade1' : n < 5 ? 'vRade2' : 'vRade5')}`;
export const hvezdyDne = (n) => `<span class="hvezdicky" role="img" aria-label="${n}/3">${[0, 1, 2].map((i) => `<span class="hvz ${i < n ? '' : 'neni'}">${IKONY.hvezda}</span>`).join('')}</span>`;

export const okolnostiHtml = (v) => `<ul class="okolnosti">${v.okolnosti.map((id) => `<li><span class="ik">${IKONY[OK[id].ikona]}</span><div><b>${t('o_' + id)}</b><small>${t('op_' + id)}</small></div></li>`).join('')}</ul>`;

export function vyzvaHtml(p, v, ikony) {
  const d = p.vyzvy[v.den], n = serie(p, v.den);
  return `<div class="vyzva"><div><img class="nakres" src="${nahled(v.mapa)}" alt="${t('stul')}"><div class="nabidka"><small>${t('nabidka')}</small>${v.veze.map((k) => `<img src="${ikony[k]}" alt="${t('v_' + k)}" title="${t('v_' + k)}">`).join('')}</div></div>
    <div class="vpravoV">${okolnostiHtml(v)}<p class="male">${t('vyzvaP').replace('{n}', VLN)}</p>
    ${d ? `<div class="dnes">${hvezdyDne(d.hvezdy)}<div><b>${t('dnesNej')}</b><small>${t('vlna').toLowerCase()} ${d.vlna}/${VLN} · ${d.zbylo}/${d.drobku} ${t('drobku')}</small></div>${n > 1 ? `<em>${vRade(n)}</em>` : ''}</div>` : n ? `<div class="dnes"><div><b>${vRade(n)}</b><small>${t('nepretrhni')}</small></div></div>` : ''}
    <div class="dvojice ${d ? '' : 'jedna'}"><button class="btn start" data-klic="hrat" data-delej="hrat">${t(d ? 'zkusitLip' : 'hratVyzvu')}</button>${d ? `<button class="btn" data-klic="sdilej" data-delej="sdilej">${t('sdilet')}</button>` : ''}</div></div></div>`;
}

/** Text k poslání kamarádům: nic než písmena a čtverečky, ať projde všude. */
export function textVyzvy(p, v, adresa) {
  const d = p.vyzvy[v.den]; if (!d) return '';
  const [r, m, den] = v.den.split('-').map(Number), plne = Math.round((d.zbylo / d.drobku) * 10);
  return [`${t('jmenoHry')} · ${t('vyzva').toLowerCase()} ${den}. ${m}. ${r}`, v.okolnosti.map((id) => t('o_' + id)).join(' + '), `${'★'.repeat(d.hvezdy)}${'☆'.repeat(3 - d.hvezdy)} ${t('vlna').toLowerCase()} ${d.vlna}/${VLN}, ${t('pokus')} ${cisla(d.kolikaty)}`, `${'▰'.repeat(plne)}${'▱'.repeat(10 - plne)} ${d.zbylo}/${d.drobku} ${t('drobku')}`, adresa].join('\n');
}
/** Na mobilu otevře sdílení, jinde zkopíruje. Vrátí klíč textu, který se má ukázat na tlačítku. */
export async function sdilej(text) {
  if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text }); return 'sdileno'; } catch (e) { if (e.name === 'AbortError') return null; } }
  try { await navigator.clipboard.writeText(text); return 'zkopirovano'; } catch { /* starší prohlížeč nebo zákaz schránky */ }
  const a = document.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok ? 'zkopirovano' : 'nejdeKopirovat';
}
