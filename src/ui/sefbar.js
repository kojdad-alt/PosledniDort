// Souboj s šéfem v rozhraní: lišta zdraví nahoře, ohlášení příchodu a výzva přerušit nápřah.
import { t } from '../texty.js';
import { napor, schopnostSefa } from '../jadro/sefove.js';

export function vytvorSefbar(koren, portrety, hlaska) {
  const el = document.createElement('div'); el.className = 'sefbar smalt'; el.hidden = true;
  el.innerHTML = '<img alt=""><div><b></b><div class="zdravi" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i class="stin"></i><i class="hp"></i><span></span></div><div class="napriah"><em></em><u><i></i></u></div></div>'; koren.append(el);
  const q = (s) => el.querySelector(s), obr = q('img'), jmeno = q('b'), Z = q('.zdravi'), stin = q('.stin'), hp = q('.hp'), rysky = q('.zdravi span'), N = q('.napriah'), Nt = q('em'), Nu = q('u'), Ni = q('u i');
  let kdo = null, stinV = 1, pas = null;
  const nastav = (e, v, h) => { if (e.style[v] !== h) e.style[v] = h; };
  return {
    krok(h, videt, dt) {
      const vsichni = videt ? h.hmyz.filter((e) => e.T.sef) : [], e = vsichni.includes(kdo) ? kdo : vsichni[0]; el.hidden = !e; koren.classList.toggle('maSefa', !!e); if (!e) { kdo = null; return; }
      if (e !== kdo) { kdo = e; stinV = 1; obr.src = portrety.foto(e.druh); rysky.innerHTML = (e.T.faze ?? []).map((f) => `<s style="left:${f.pod * 100}%"></s>`).join(''); }
      const stejnych = vsichni.filter((x) => x.druh === e.druh).length, j = t('h_' + e.druh) + (stejnych > 1 ? ` ×${stejnych}` : '') + (vsichni.length > stejnych ? ` +${vsichni.length - stejnych}` : ''); if (jmeno.textContent !== j) jmeno.textContent = j;
      const u = Math.max(0, e.hp / e.max); stinV = u > stinV ? u : stinV + (u - stinV) * Math.min(1, dt * 2.2); nastav(hp, 'width', (u * 100).toFixed(1) + '%'); nastav(stin, 'width', (stinV * 100).toFixed(1) + '%'); Z.setAttribute('aria-valuenow', Math.round(u * 100));
      el.classList.toggle('zuri', e.stupen > 0 || e.druhy); el.classList.toggle('lezi', e.nezran > 0);
      const N1 = e.napriah > 0; N.hidden = !N1; el.classList.toggle('hrozi', N1); if (N1) { const x = t('s_' + schopnostSefa(e).typ); if (Nt.textContent !== x) Nt.textContent = x; nastav(Ni, 'width', Math.min(100, napor(e) * 100).toFixed(0) + '%'); nastav(Nu, 'opacity', '1'); }
    },
    udalost(u) {
      if (u.typ === 'sef') { pas?.remove(); pas = document.createElement('div'); pas.className = 'uvitani'; pas.innerHTML = `<div><img src="${portrety.foto(u.sef.druh, 320)}" alt=""><p><small>${t('sef')}</small><strong>${t('h_' + u.sef.druh)}</strong><span>${t('u_' + u.sef.druh)}</span></p></div>`; pas.addEventListener('animationend', (x) => { if (x.target === pas) { pas?.remove(); pas = null; } }); koren.append(pas); }
      else if (u.typ === 'fazeSefa' && !u.sef.druhy) hlaska(t('zuri')); else if (u.typ === 'preruseno') hlaska(t('preruseno')); else if (u.typ === 'padl') hlaska(t('padl')); else if (u.typ === 'ozil') hlaska(t('ozil'));
    },
    schovej() { el.hidden = true; koren.classList.remove('maSefa'); pas?.remove(); pas = null; kdo = null; },
  };
}
