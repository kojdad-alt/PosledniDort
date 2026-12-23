// Čísla vyskakující nad stolem: cukr, ztráty, poškození. Blízká stejného druhu se sčítají do jednoho, aby se nevršila na sebe.
const SPOJ_X = 70, SPOJ_Y = 46, SPOJ_CAS = 0.6, NEJDELE = 2, ZIVOT = 0.95, RADEK = 21;

/** Samotné počítání bez DOM (testuje se v Node). promitni(x, y, z) vrací [px, py] nebo null mimo obraz. */
export function vytvorHromadky(promitni, nejvic = 24) {
  const zive = [];
  const sirka = (c) => c.text.length * 10 + 10;
  const kryje = (a, b) => Math.abs(a.px - b.px) < (sirka(a) + sirka(b)) / 2 && Math.abs(a.py - b.py) < RADEK;
  /** „+4“ a „+7“ dá „+11“, dvakrát stejný text dá „text 2×“. */
  function pridej(text, x, y, z, barva = '#fff', trida = '') {
    const p = promitni(x, y, z); if (!p) return null;
    const m = /^([+−]?)(\d+)$/.exec(text), znak = m ? m[1] : text, n = m ? +m[2] : 1, klic = znak + barva + trida;
    const stare = zive.find((c) => c.klic === klic && c.odZmeny < SPOJ_CAS && c.vek < NEJDELE && Math.abs(c.px - p[0]) < SPOJ_X && Math.abs(c.py - p[1]) < SPOJ_Y);
    if (stare) { stare.n += n; stare.text = m ? znak + stare.n : `${znak} ${stare.n}×`; stare.odZmeny = 0; stare.skok = 1; return stare; }
    const c = { klic, text: m ? znak + n : text, n, x, y, z, barva, trida, px: p[0], py: p[1], zdvih: 0, vek: 0, odZmeny: 0, skok: 1 };
    // co se nesčítá, to si najde volný řádek nad tím, co už tam je
    for (let i = 0; i < 6 && zive.some((d) => kryje(c, d)); i++) { c.py -= RADEK; c.zdvih += RADEK; }
    if (zive.length >= nejvic) { if (trida) return null; zive.shift(); } // poškození nesmí vytlačit cukr a drobky
    zive.push(c); return c;
  }
  function krok(dt) {
    for (let i = zive.length - 1; i >= 0; i--) {
      const c = zive[i]; c.vek += dt; c.odZmeny += dt; c.skok = Math.max(0, c.skok - dt * 6);
      const p = c.odZmeny < ZIVOT && promitni(c.x, c.y, c.z); if (!p) { zive.splice(i, 1); continue; }
      c.px = p[0]; c.py = p[1] - c.zdvih;
    }
    return zive;
  }
  return { zive, pridej, krok, smaz() { zive.length = 0; } };
}

/** Totéž nakreslené do stránky. Prvky se opakují, za hry se žádné nevyrábějí. */
export function vytvorCisla(kam, promitni, nejvic = 24) {
  const h = vytvorHromadky(promitni, nejvic), prvky = Array.from({ length: nejvic }, () => { const e = kam.appendChild(document.createElement('b')); e.hidden = true; return e; });
  return {
    pridej: h.pridej,
    krok(dt) {
      const z = h.krok(dt);
      prvky.forEach((e, i) => {
        const c = z[i]; e.hidden = !c; if (!c) return;
        const u = Math.max(0, (c.odZmeny / ZIVOT - 0.55) / 0.45), v = 1 + c.skok * 0.3 + Math.min(0.35, Math.log2(1 + c.n / 40) * 0.12);
        if (e.textContent !== c.text) e.textContent = c.text; if (e.className !== c.trida) e.className = c.trida;
        e.style.color = c.barva; e.style.opacity = 1 - u; e.style.transform = `translate(${c.px.toFixed(1)}px,${(c.py - 8 - u * 26).toFixed(1)}px) translate(-50%,-50%) scale(${v.toFixed(3)})`;
      });
    },
    smaz() { h.smaz(); for (const e of prvky) e.hidden = true; },
  };
}
