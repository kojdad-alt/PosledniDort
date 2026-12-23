// Nástroje kuchyňské kapely spočítané do paměti: drnkací struny, konvice, fagot z plechovky a bicí z příborníku.
import { SR, filtr, kmit, cinknuti, vyrob } from '../zvuk/vzorky.js';
const e = Math.exp, sin = Math.sin, TAU = Math.PI * 2;
export const hz = (v) => 440 * 2 ** ((v - 69) / 12);

/** Drnknutí (Karplus–Strong): šum běhá ve smyčce dlouhé jednu vlnu a otupuje se. */
function struna(v) {
  const f = hz(v), n = Math.round(SR / f + 0.5), delka = v < 55 ? 0.85 : v < 70 ? 0.6 : 0.42, ztrata = 10 ** (-3 / (delka * f)); let y = 0, i = 0, p = 0, c = 0;
  const d = vyrob(delka, v * 13 + 1, (r, sum) => {
    const s = new Float32Array(n); for (let k = 0; k < n; k++) { p += (sum() - p) * 0.24; s[k] = p; } let st = 0; for (const x of s) st += x / n; for (let k = 0; k < n; k++) s[k] -= st;
    return () => { const x = s[i], z = s[(i + 1) % n]; y = (x + z) * 0.5 * ztrata; s[i] = y; i = (i + 1) % n; c += (x - c) * 0.28; return c; };
  });
  return { d, zaklad: SR / (n - 0.5) }; // opravdový kmitočet, dolaďuje se rychlostí přehrávání
}
const jen = (d, zaklad) => ({ d, zaklad });
export const NASTROJE = {
  struna: { vzorky: Array.from({ length: 17 }, (_, i) => 29 + i * 3), vyrob: struna },
  sklo: { vzorky: [57, 69, 81], vyrob: (v) => jen(vyrob(1.1, 3, () => (t) => cinknuti(t, hz(v), 5 + (v - 57) * 0.06) * Math.min(1, t * 140)), hz(v)) },
  konvice: { vzorky: [50, 57, 64, 72], vyrob: (v) => jen(vyrob(1.9, 9, () => { const a = kmit(), b = kmit(); return (t) => { const h = hz(v) * (1 + 0.004 * sin(TAU * 5 * t) * Math.min(1, t * 3)); return (a(h) + 0.12 * b(h * 2)) * Math.min(1, t * 12) * e(-t * 0.7); }; }), hz(v)) },
  fagot: { vzorky: [43, 50, 57, 64], vyrob: (v) => jen(vyrob(0.55, 5, () => { const k = [1, 2, 3, 4].map(() => kmit()); return (t) => k.reduce((s, o, i) => s + o(hz(v) * (i + 1)) * [1, 0.55, 0.32, 0.12][i] * e(-t * i * 3), 0) * Math.min(1, t * 70) * e(-t * 5); }), hz(v)) },
  hrnec: { vyrob: () => jen(vyrob(0.4, 2, (r, sum) => { const k = kmit(), f = filtr(); return (t) => k(58 + 80 * e(-t * 34)) * e(-t * 13) + cinknuti(t, 294, 17, [1, 1.72]) * 0.12 + f(sum(), 420, 0.8).d * e(-t * 80) * 0.25; }), 1) },
  lzicka: { vyrob: () => jen(vyrob(0.12, 4, () => (t) => cinknuti(t, 560, 42, [1, 1.51]) * Math.min(1, t * 300)), 1) },
  slanka: { vyrob: () => jen(vyrob(0.1, 6, (r, sum) => { const f = filtr(); return (t) => f(sum(), 900, 0.8).d * Math.min(1, t * 70) * e(-t * 42); }), 1) },
  cink: { vyrob: () => jen(vyrob(0.7, 8, () => (t) => cinknuti(t, 784, 9, [1, 1.48]) * Math.min(1, t * 200)), 1) },
};
