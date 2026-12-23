// Výběr mapy v menu: náhled shora namalovaný ze stejných dat jako stůl, hvězdy a zámek.
import { t } from '../texty.js';
import { MAPY } from '../data/mapy.js';
import { prostreniMapy } from '../data/prostreni.js';
import { vytvorMapu, POLE } from '../jadro/mapa.js';
import { predchozi, VLN_K_ODEMCENI } from '../jadro/kampan.js';
import { malujUbrus } from '../kresleni/ubrusy.js';

const K = 14, nahledy = {}, css = (n) => '#' + n.toString(16).padStart(6, '0');
const ZAMEK = '<svg class="zamek" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#fdfcf6" stroke-width="3"/><rect x="4" y="10" width="16" height="11" rx="3" fill="#ffc53d" stroke="#fdfcf6" stroke-width="1.6"/><circle cx="12" cy="15.5" r="1.9" fill="#8a5a12"/></svg>';

export function nahled(def) {
  if (nahledy[def.id]) return nahledy[def.id];
  const P = prostreniMapy(def), m = vytvorMapu(def), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = m.W * K; c.height = m.H * K;
  const sx = (v) => (v / POLE + m.W / 2) * K, sz = (v) => (v / POLE + m.H / 2) * K, kolo = (px, pz, r, b) => { x.fillStyle = b; x.beginPath(); x.arc(px, pz, r, 0, 7); x.fill(); };
  malujUbrus(x, P.ubrus, m.W, m.H, K); x.lineJoin = x.lineCap = 'round';
  for (const [sirka, barva] of [[1.25, P.cesta.okraj], [0.9, P.cesta.barva]]) for (const { body } of m.cesty) { x.strokeStyle = css(barva); x.lineWidth = sirka * K; x.beginPath(); body.forEach((b, i) => { if (i % 3 === 0 || i === body.length - 1) x.lineTo(sx(b[0]), sz(b[1])); }); x.stroke(); }
  for (const [s, r, vel] of def.prekazky ?? []) { const px = (s + 0.5) * K, pz = (r + 0.5) * K, q = (0.35 + vel * 0.35) * K; kolo(px + 2, pz + 2, q, 'rgba(20,39,74,.3)'); kolo(px, pz, q, '#fdfcf6'); kolo(px, pz, q * 0.6, 'rgba(31,78,140,.35)'); }
  const d = [sx(m.dort.x), sz(m.dort.z)]; kolo(...d, K * 1.45, css(0x1f4e8c)); kolo(...d, K * 1.28, '#ffffff'); kolo(...d, K, '#f6cf8e'); kolo(...d, K * 0.86, '#fff6ea'); for (let i = 0; i < 6; i++) kolo(d[0] + Math.sin(i * 1.047) * K * 0.58, d[1] + Math.cos(i * 1.047) * K * 0.58, K * 0.17, '#e02440');
  if (P.sero) { x.fillStyle = P.sero; x.fillRect(0, 0, c.width, c.height); }
  return nahledy[def.id] = c.toDataURL();
}
export const hvezdicky = (n = 0) => `<span class="hv" aria-label="${n}/3 ★">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>`;

/** n = { mapa, obtiznost }, kampan = { rekord(mapa, obtiznost), odemcena(id) } */
export function vyberMapy(n, kampan) {
  const r = kampan.rekord(n.mapa, n.obtiznost), ok = kampan.odemcena(n.mapa), p = predchozi(n.mapa);
  return `<div class="mapy" role="group" aria-label="${t('mapa')}">${MAPY.map((m) => { const o = kampan.odemcena(m.id); return `<button class="mapa${o ? '' : ' zamcena'}" data-a="mapa" data-h="${m.id}" aria-pressed="${m.id === n.mapa}"><span class="nahled"><img src="${nahled(m)}" alt="">${o ? '' : ZAMEK}</span><b>${t('mapa_' + m.id)}</b>${hvezdicky(kampan.rekord(m.id, n.obtiznost)?.hvezdy)}</button>`; }).join('')}</div>
    <p class="oMape">${ok ? `${t('pm_' + n.mapa)}${r?.vlna ? ` <span>${t('rekord')}: ${t('vlna').toLowerCase()} ${r.vlna}</span>` : ''}` : t('zamceno').replace('{n}', VLN_K_ODEMCENI).replace('{mapa}', t('mapa_' + p))}</p>`;
}
