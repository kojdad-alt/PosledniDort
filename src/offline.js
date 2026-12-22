// Zapne service worker (sw.js): hra jde pustit bez internetu a nainstalovat. Na místním serveru se nezapíná, ať vývoj nebrzdí mezipaměť (zkusit jde s ?sw).
import { t } from './texty.js';

export function zapniOffline(koren) {
  const S = navigator.serviceWorker; if (!S || (location.protocol !== 'https:' && !new URLSearchParams(location.search).has('sw'))) return;
  S.addEventListener('message', (e) => {
    if (e.data !== 'nova-verze' || koren.querySelector('.novinka')) return;
    const b = document.createElement('button'); b.className = 'novinka smalt'; b.textContent = t('novaVerze'); b.addEventListener('click', () => location.reload()); koren.append(b); // vidět je jen v menu, rozehranou hru neruší
  });
  S.register('sw.js').catch(() => { /* bez něj hra jede dál, jen ne offline */ });
  const zkontroluj = () => { if (!document.hidden) S.controller?.postMessage('zkontroluj'); }; setTimeout(zkontroluj, 30000); setInterval(zkontroluj, 20 * 60000);
}
