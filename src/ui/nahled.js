// Co přijde v příští vlně: ikonky hmyzu s počty (na tlačítko) a totéž slovy (pro čtečky a najetí myší).
import { t } from '../texty.js';
import { HMYZ } from '../data/hmyz.js';

export function nahledVlny(vlna, foto) {
  const s = {}; for (const [d, n] of vlna) s[d] = (s[d] ?? 0) + n;
  const druhy = Object.entries(s).sort((a, b) => !!HMYZ[b[0]].sef - !!HMYZ[a[0]].sef); // šéf vpředu
  return { html: druhy.map(([d, n]) => `<i${HMYZ[d].sef ? ' class="sef"' : ''}><img src="${foto(d, 112)}" alt="">${n}</i>`).join(''), text: druhy.map(([d, n]) => `${n}× ${t('h_' + d)}`).join(', ') };
}
