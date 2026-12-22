// Bublina návodu: ukáže prstem na tlačítko nebo na místo na stole. Co a kdy, rozhoduje jadro/navod.js.
import { t } from '../texty.js';
import { novyNavod, krokNavodu, nejlepsiMisto, DOSAH_PRVNI } from '../jadro/navod.js';
import { omez } from '../jadro/matika.js';
import { cenaVeze } from '../jadro/hra.js';

/** svet: { naObrazovku(x, z) → [px, py], klid() }, konec() se zavolá, když hráč dojde na konec nebo návod přeskočí. */
export function vytvorNavod(koren, svet, konec) {
  const b = document.createElement('div'); b.className = 'navod smalt'; b.hidden = true; b.innerHTML = '<p role="status"></p><button type="button"></button><i></i>';
  const k = document.createElement('div'); k.className = 'navodTerc'; k.hidden = true; koren.append(k, b);
  const p = b.querySelector('p'), x = b.querySelector('button'), sipka = b.querySelector('i'), dotyk = matchMedia('(pointer: coarse)').matches; let n = null, misto = null, bylo = '', id = null;
  const schovej = () => { b.hidden = k.hidden = true; bylo = ''; id = null; document.documentElement.classList.remove('navodStavi'); };
  const hotovo = () => { n = null; schovej(); konec(); };
  x.addEventListener('click', hotovo);

  /** Obdélník, na který se míří: tlačítko, nebo kroužek kolem místa na stole. */
  function terc(cil, h) {
    if (cil?.prvek) { const e = koren.querySelector(cil.prvek); if (!e || e.closest('[hidden]')) return null; const r = e.getBoundingClientRect(); return { x: r.left - 5, y: r.top - 5, w: r.width + 10, h: r.height + 10, r: 18 }; }
    const m = cil === 'dort' ? h.mapa.dort : cil === 'misto' ? misto : cil, v = cil === 'dort' ? 2.6 : 1.25, [px, py] = svet.naObrazovku(m.x, m.z), [px2] = svet.naObrazovku(m.x + v, m.z), a = Math.max(24, px2 - px); return { x: px - a, y: py - a, w: a * 2, h: a * 2, r: 999 };
  }
  function umisti(c) {
    const W = innerWidth, H = innerHeight, w = b.offsetWidth, v = b.offsetHeight, m = 16;
    if (!c) { k.hidden = sipka.hidden = true; Object.assign(b.style, { left: (W - w) / 2 + 'px', top: H * 0.2 + 'px' }); return; }
    const sx = c.x + c.w / 2, sy = c.y + c.h / 2, bx = omez(sx - w / 2, 10, W - w - 10), by = omez(sy - v / 2, 10, H - v - 10);
    const nad = ['nad', bx, c.y - v - m, c.y - v - m > 8], vlevo = ['vlevo', c.x - w - m, by, c.x - w - m > 8]; // u panelu vpravo se bublina drží vedle, ať ho nezakryje
    const kam = [...(c.x > W * 0.6 && c.y < H * 0.7 ? [vlevo, nad] : [nad, vlevo]), ['pod', bx, c.y + c.h + m, c.y + c.h + m + v < H - 8], ['vpravo', c.x + c.w + m, by, true]].find((o) => o[3]);
    k.hidden = sipka.hidden = false; Object.assign(k.style, { left: c.x.toFixed(1) + 'px', top: c.y.toFixed(1) + 'px', width: c.w + 'px', height: c.h + 'px', borderRadius: c.r + 'px' });
    b.dataset.kde = kam[0]; Object.assign(b.style, { left: kam[1].toFixed(1) + 'px', top: kam[2].toFixed(1) + 'px' }); b.style.setProperty('--sx', omez(sx - kam[1], 24, w - 24) + 'px'); b.style.setProperty('--sy', omez(sy - kam[2], 20, v - 20) + 'px');
  }
  return {
    get bezi() { return !!n; }, get id() { return id; },
    /** Při první krádeži se hra zpomalí, ať si hráč stihne přečíst, co se děje. */
    get tempo() { return id === 'kradez' && !svet.klid() ? 0.3 : 1; },
    zacni(h) { n = novyNavod(); misto = nejlepsiMisto(h.mapa, DOSAH_PRVNI, (mx, mz) => { const [px, py] = svet.naObrazovku(mx, mz); return px > innerWidth * 0.12 && px < innerWidth * 0.8 && py > innerHeight * 0.3 && py < innerHeight * 0.68; }) ?? nejlepsiMisto(h.mapa, DOSAH_PRVNI); },
    zrus() { n = null; schovej(); },
    /** viditelne = false: je otevřená pauza nebo karta, návod počká. */
    krok(dt, s, viditelne) {
      if (!n) return; if (!viditelne) { b.hidden = k.hidden = true; bylo = ''; return; } // po návratu z pauzy se text napíše znovu, mohl se změnit jazyk
      const co = krokNavodu(n, s, dt); if (n.konec) return hotovo(); if (!co) { schovej(); return; }
      const c = co.cil ? terc(co.cil, s.h) : null; if (co.cil && !c) { b.hidden = k.hidden = true; return; }
      if (co.id !== bylo) { bylo = id = co.id; p.textContent = t('nv_' + co.id + (dotyk && co.id === 'misto' ? 'Dotyk' : '')).replace('{cena}', cenaVeze(s.h, 'peprenka')); x.textContent = t(co.id.startsWith('konec') ? 'nv_jasne' : 'nv_preskocit'); document.documentElement.classList.toggle('navodStavi', ['vez', 'misto', 'trikKam'].includes(co.id)); b.classList.remove('ukaz'); b.hidden = false; void b.offsetWidth; b.classList.add('ukaz'); }
      b.hidden = false; umisti(c);
    },
  };
}
