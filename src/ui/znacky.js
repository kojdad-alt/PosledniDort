// Značky nad věžemi, se kterými má hráč něco udělat: ruka nad pavučinou. Klepnutí jimi projde na plátno.
const RUKA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21c-2-2-4-5-5-7-.6-1.2 1-2.2 2-1.2L8 15V4.5a1.5 1.5 0 0 1 3 0V11l6 1.2c1.6.3 2.5 1.5 2.2 3L18.5 21z" fill="#fff" stroke="#1f4e8c" stroke-width="2" stroke-linejoin="round"/></svg>';

export function vytvorZnacky(koren, naObrazovku) {
  const box = document.createElement('div'); box.className = 'znacky'; box.setAttribute('aria-hidden', 'true'); koren.append(box);
  const z = Array.from({ length: 8 }, () => { const e = document.createElement('i'); e.innerHTML = RUKA; e.hidden = true; box.append(e); return e; });
  return {
    krok(h, videt) {
      let n = 0; if (videt) for (const v of h.veze) if (v.sit > 0 && n < z.length) { const p = naObrazovku(v.x, 2.2, v.z), e = z[n++]; e.hidden = false; e.style.transform = `translate(${p[0].toFixed(0)}px, ${p[1].toFixed(0)}px)`; }
      for (; n < z.length; n++) z[n].hidden = true;
    },
  };
}
