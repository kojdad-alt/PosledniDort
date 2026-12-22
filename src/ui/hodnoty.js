// Řádky v panelu věže podle toho, co věž dělá. Každý řádek: [popis, teď, po vylepšení, plný proužek, jednotka].
import { t } from '../texty.js';

const sila = (v) => v.dmg * v.rychlost * (v.salva ?? 1) + (v.vcely ? v.vcely.dmg * v.vcely.rychlost : 0), pct = (x) => Math.round((x ?? 0) * 100);
export function radky(a, b) {
  if (a.druh === 'podpora') return [[t('posilaR'), pct(a.posila.rychlost), pct(b.posila.rychlost), 50, ' %'], ...(b.posila.dmg ? [[t('posilaD'), pct(a.posila.dmg), pct(b.posila.dmg), 50, ' %']] : []), ...(b.posila.dosah ? [[t('posilaZ'), pct(a.posila.dosah), pct(b.posila.dosah), 50, ' %']] : [])];
  if (a.druh === 'past') return [[t('dmg') + ' ' + t('zaSek'), sila(a), sila(b), 60, ''], [t('lepi'), a.lep, b.lep, 2.5, ' s']];
  return [[t('dmg') + ' ' + t('zaSek'), sila(a), sila(b), 180, ''], [t('dosah'), a.dosah, b.dosah, 12, '']];
}
/** Co se mění za hry: [popis, hodnota]. */
export function zive(h, v) {
  if (v.v.druh === 'podpora') return [[t('posiluje'), h.veze.filter((x) => x.posila && Object.values(x.posila.od).includes(v)).length], [t('pomoc'), Math.round(v.pomoc)]];
  if (v.v.druh === 'past') return [[t('porce'), `${Math.floor(v.zasoba)}/${v.v.zasoba}`], [t('zabito'), v.zabito]];
  return [[t('zabito'), v.zabito]];
}
export const posileno = (v) => (v.posila ? ['rychlost', 'dmg', 'dosah'].filter((k) => v.posila[k]).map((k) => `+${pct(v.posila[k])} % ${t(k).toLowerCase()}`).join(', ') : '');
