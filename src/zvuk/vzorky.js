// Zvuky kuchyně spočítané do paměti: žádné nahrávky, jen sinusovky, šum a filtry. Bez WebAudio, běží i v Node (testy).
// Mají být měkké: tóny pod 1 kHz, šum jen zastřený (hloubkový filtr), žádné ostré vlny. Měří se přes nastroje/zvuky.mjs.
import { nahoda } from '../jadro/matika.js';

export const SR = 32000;
const TAU = Math.PI * 2, e = Math.exp, sin = Math.sin;

/** Stavová propust: f(x, kmitočet, q) vrací { d: hloubky, p: pásmo, v: výšky }. */
export function filtr() { let a = 0, b = 0; const o = { d: 0, p: 0, v: 0 }; return (x, f, q = 1) => { const g = Math.min(1.2, 2 * sin(Math.PI * Math.min(f, SR * 0.16) / SR)); for (let i = 0; i < 2; i++) { a += g * 0.5 * b; const h = x - a - b / q; b += g * 0.5 * h; o.v = h; } o.d = a; o.p = b; return o; }; }
/** Oscilátor s proměnlivým kmitočtem (fáze se sčítá, takže nelupe). */
export const kmit = () => { let f = 0; return (hz) => sin((f += (hz / SR) * TAU)); };
/** Měkké ťuknutí do hrnku: základní tón a pár slabých vyšších, které doznívají dřív. */
export const cinknuti = (t, f, k = 9, d = [1, 2]) => (t < 0 || t * k > 7 ? 0 : d.reduce((s, m, i) => s + sin(TAU * f * m * t) * e(-t * k * (1 + i * 1.3)) / (1 + i * 3), 0));

/** Zrnka kukuřice: každé puknutí má vlastní výšku. */
const pukani = (kdy, r, sum, hz, dozniva) => { const zrna = kdy.map((z) => [z, hz * (0.8 + r() * 0.45), kmit()]), f = filtr(); return (t) => { let a = 0, posl = 0; for (const [z, h, k] of zrna) { const c = t - z; if (c < 0) continue; posl = c; a += k(h * (0.7 + 0.8 * e(-c * 70))) * e(-c * dozniva) * Math.min(1, c * 400); } return a + f(sum(), 640, 0.8).d * e(-posl * 95) * 0.5; }; };

const srovnej = (o) => { let max = 1e-6; for (const x of o) max = Math.max(max, Math.abs(x)); for (let i = 0; i < o.length; i++) o[i] *= 0.92 / max; return o; };
export function vyrob(delka, seminko, hra) {
  const n = Math.round(delka * SR), o = new Float32Array(n), r = nahoda(seminko), krok = hra(r, () => r() * 2 - 1);
  for (let i = 0; i < n; i++) o[i] = krok(i / SR) * Math.min(1, i / 48, (n - 1 - i) / 320);
  return srovnej(o);
}
/** Smyčka bez lupnutí: konec se prolne se začátkem. */
function smycka(delka, seminko, hra) {
  const p = 0.12, d = vyrob(delka + p, seminko, hra), n = Math.round(delka * SR), m = Math.round(p * SR), o = d.slice(0, n);
  for (let i = 0; i < m; i++) { const k = i / m; o[i] = d[i] * Math.sqrt(k) + d[n + i] * Math.sqrt(1 - k); }
  return srovnej(o);
}

export const VZORKY = {
  // ---------- věže ----------
  peprenka: (s) => vyrob(0.12, s, (r, sum) => { const f = filtr(), k = kmit(); return (t) => k(210 + 150 * e(-t * 60)) * e(-t * 48) + f(sum(), 620, 0.8).d * e(-t * 75) * 0.7; }),
  gatling: (s) => vyrob(0.08, s, (r, sum) => { const f = filtr(), k = kmit(); return (t) => k(300 + 190 * e(-t * 80)) * e(-t * 75) + f(sum(), 760, 0.8).d * e(-t * 110) * 0.5; }),
  chilli: (s) => vyrob(0.4, s, (r, sum) => { const f = filtr(), g = filtr(), k = kmit(); return (t) => k(130 * e(-t * 9) + 52) * e(-t * 13) + f(sum(), 700, 0.8).d * e(-t * 45) * 0.5 + g(sum(), 480, 0.8).d * e(-t * 9) * 0.22; }),
  zmrzlina: (s) => vyrob(0.22, s, (r, sum) => { const f = filtr(), k = kmit(); return (t) => k(190 + 330 * (1 - e(-t * 22))) * e(-t * 18) * Math.min(1, t * 70) + f(sum(), 420, 1).d * e(-t * 45) * 0.5; }),
  mrazak: (s) => vyrob(0.55, s, (r, sum) => { const f = filtr(), k = kmit(), led = [0.03, 0.09, 0.16, 0.24].map((z) => [z, 620 + r() * 330]); return (t) => k(180 + 300 * (1 - e(-t * 22))) * e(-t * 18) * 0.7 * Math.min(1, t * 70) + f(sum(), 380, 1).d * e(-t * 40) * 0.4 + led.reduce((a, [z, hz]) => a + cinknuti(t - z, hz, 14, [1]) * Math.min(1, Math.max(0, t - z) * 200) * 0.32, 0); }),
  poleva: (s) => vyrob(0.36, s, (r, sum) => { const f = filtr(), k = kmit(), l = kmit(); return (t) => k(105 + 190 * (1 - e(-t * 12)) + 18 * l(15)) * e(-t * 10) * Math.min(1, t * 50) + f(sum(), 330, 1.2).d * e(-t * 15) * 0.5; }),
  toustovac: (s) => vyrob(0.36, s, (r, sum) => { const f = filtr(), a = kmit(), b = kmit(), l = kmit(); return (t) => { const v = 1 + 0.22 * l(24) * e(-t * 8); return a(175 * v) * e(-t * 11) * Math.min(1, t * 160) + b(350 * v) * e(-t * 16) * 0.25 + f(sum(), 560, 0.9).d * e(-t * 70) * 0.6; }; }),
  dvojity: (s) => vyrob(0.42, s, (r, sum) => { const f = filtr(), a = kmit(), b = kmit(), l = kmit(); return (t) => { const t2 = t > 0.11 ? t - 0.11 : t, v = (t > 0.11 ? 1.3 : 1) * (1 + 0.2 * l(27) * e(-t2 * 8)); return a(205 * v) * e(-t2 * 13) * Math.min(1, t2 * 160) + b(410 * v) * e(-t2 * 18) * 0.25 + f(sum(), 560, 0.9).d * e(-t2 * 70) * 0.6; }; }),
  spaleny: (s) => vyrob(0.46, s, (r, sum) => { const f = filtr(), g = filtr(), a = kmit(), l = kmit(); return (t) => a(112 * (1 + 0.24 * l(18) * e(-t * 7))) * e(-t * 8) * Math.min(1, t * 120) + f(sum(), 420, 0.8).d * e(-t * 60) * 0.7 + g(sum(), 520, 0.7).d * e(-t * 7) * 0.22; }),
  placacka: (s) => vyrob(0.24, s, (r, sum) => { const f = filtr(), g = filtr(), k = kmit(); return (t) => { const t2 = t - 0.07; return f(sum(), 280 + t * 5200, 1.2).p * (t2 < 0 ? (t / 0.07) ** 2 * 0.35 : 0) + (t2 > 0 ? g(sum(), 640, 0.8).d * e(-t2 * 50) + k(150 + 110 * e(-t2 * 40)) * e(-t2 * 34) * 0.9 : 0); }; }),
  elektro: (s) => vyrob(0.34, s, (r, sum) => { const f = filtr(), a = kmit(), b = kmit(), l = kmit(); let zap = 0; return (t) => { if (r() < 0.004) zap = 1; zap *= 0.99; return (a(98) + 0.5 * b(294)) * (0.55 + 0.45 * l(31)) * e(-t * 9) * Math.min(1, t * 80) + f(sum() * zap, 800, 0.9).d * e(-t * 7) * 1.2; }; }),
  obri: (s) => vyrob(0.48, s, (r, sum) => { const f = filtr(), g = filtr(), k = kmit(); return (t) => { const t2 = t - 0.13; return f(sum(), 200 + t * 2200, 1.1).p * (t2 < 0 ? (t / 0.13) ** 2 * 0.35 : 0) + (t2 > 0 ? g(sum(), 420, 0.8).d * e(-t2 * 26) + k(58 + 90 * e(-t2 * 16)) * e(-t2 * 13) : 0); }; }),
  dopad: (s) => vyrob(0.3, s, (r, sum) => { const f = filtr(), k = kmit(); let zrno = 0; return (t) => { if (r() < 0.007) zrno = 0.5 + r(); zrno *= 0.982; return k(88 + 80 * e(-t * 30)) * e(-t * 19) + f(sum() * zrno, 620, 0.8).d * e(-t * 12) * 0.9; }; }),
  popkorn: (s) => vyrob(0.3, s, (r, sum) => pukani([0, 0.055, 0.125], r, sum, 330, 62)),
  kino: (s) => vyrob(0.46, s, (r, sum) => pukani([0, 0.035, 0.08, 0.13, 0.2, 0.28], r, sum, 270, 52)),
  slany: (s) => vyrob(0.44, s, (r, sum) => { const p = pukani([0, 0.07], r, sum, 390, 60), f = filtr(); let zrno = 0; return (t) => { if (r() < 0.03) zrno = 1; zrno *= 0.95; return p(t) + f(sum() * zrno, 900, 0.8).d * e(-t * 8) * Math.min(1, t * 40) * 0.8; }; }),
  vcely: (s) => vyrob(0.5, s, (r) => { const a = kmit(), b = kmit(), l = kmit(), z = 0.95 + r() * 0.1; return (t) => { const hz = (190 + 46 * sin(t * 6.2)) * z; return (a(hz) + 0.45 * b(hz * 2)) * (0.6 + 0.4 * l(23)) * Math.min(1, t * 22, (0.5 - t) * 7); }; }),
  lep: (s) => vyrob(0.42, s, (r, sum) => { const f = filtr(), k = kmit(), l = kmit(); return (t) => { const c = t < 0.16 ? t : t - 0.16; return k((t < 0.16 ? 190 - t * 620 : 120 + 260 * c) + 9 * l(17)) * e(-c * 9) * Math.min(1, c * 60) * (t < 0.16 ? 1 : 0.7) + f(sum(), 300, 1.1).d * e(-c * 20) * 0.35; }; }),
  // ---------- triky a lednice ----------
  lednice: (s) => vyrob(0.5, s, (r, sum) => { const f = filtr(), k = kmit(); return (t) => k(70 + 60 * e(-t * 30)) * e(-t * 16) + f(sum(), 300, 0.8).d * e(-t * 22) * 0.7 + [[0.1, 587], [0.18, 784]].reduce((a, [z, hz]) => a + cinknuti(t - z, hz, 9, [1]) * Math.min(1, Math.max(0, t - z) * 200) * 0.62, 0) * Math.min(1, (0.5 - t) * 12); }),
  valecek: (s) => vyrob(2, s, (r, sum) => { const f = filtr(), k = kmit(), l = kmit(); return (t) => { const c = (t * 6.2) % 1, jede = Math.min(1, t * 6, (2 - t) * 2.2); return (f(sum(), 210, 0.9).d * (0.75 + 0.25 * l(6.2)) + k(82 + 46 * e(-c * 9)) * e(-c * 7) * 0.55) * jede; }; }),
  mleko: (s) => vyrob(0.7, s, (r, sum) => { const f = filtr(), k = kmit(), l = kmit(); return (t) => { const c = (t * 9) % 1; return f(sum(), 520 - t * 260, 0.9).d * e(-t * 4) * Math.min(1, t * 25) + k(240 + t * 180 + 150 * c + 12 * l(7)) * e(-c * 4) * e(-t * 3.4) * Math.min(1, t * 30, c * 12) * 0.5; }; }),
  varecka: (s) => vyrob(0.3, s, (r, sum) => { const f = filtr(), k = kmit(); return (t) => f(sum(), 260 + t * 900, 1).p * sin(Math.min(1, t / 0.3) * Math.PI) ** 1.5 + k(150 + t * 420) * sin(Math.min(1, t / 0.3) * Math.PI) * 0.18; }),
  plac: (s) => vyrob(0.42, s, (r, sum) => { const f = filtr(), k = kmit(); return (t) => f(sum(), 520, 0.8).d * e(-t * 32) + k(56 + 120 * e(-t * 22)) * e(-t * 13); }),
  // ---------- smyčky ----------
  mixer: (s) => smycka(1, s, (r, sum) => { const f = filtr(), a = kmit(), b = kmit(); return (t) => (a(105) + 0.35 * b(210)) * (0.75 + 0.25 * sin(TAU * 13 * t)) + f(sum(), 380, 0.8).d * 0.5; }),
  horak: (s) => smycka(1.4, s, (r, sum) => { const f = filtr(); let v = 0.7; return () => { v += (0.55 + r() * 0.6 - v) * 0.004; return f(sum(), 400, 0.8).d * v; }; }),
  // ---------- hmyz a dort ----------
  zasah: (s) => vyrob(0.05, s, (r, sum) => { const f = filtr(); return (t) => f(sum(), 420, 0.8).d * e(-t * 95); }),
  smrt: (s) => vyrob(0.15, s, (r, sum) => { const f = filtr(), k = kmit(); return (t) => k(140 + 190 * e(-t * 28)) * e(-t * 24) * Math.min(1, t * 250) + f(sum(), 480, 0.8).d * e(-t * 50) * 0.4; }),
  hryzani: (s) => vyrob(0.1, s, (r, sum) => { const f = filtr(); let zrno = 1; return (t) => { if (r() < 0.012) zrno = 0.6 + r() * 0.4; zrno *= 0.985; return f(sum() * zrno, 540, 0.9).d * e(-t * 26); }; }),
  vyrazeno: (s) => vyrob(0.5, s, (r, sum) => { const f = filtr(), k = kmit(), l = kmit(); return (t) => k(64 + 150 * e(-t * 7) + 10 * l(13)) * e(-t * 9) * Math.min(1, t * 120) + f(sum(), 360, 0.8).d * e(-t * 16) * 0.8; }),
  pavucina: (s) => vyrob(0.4, s, (r, sum) => { const f = filtr(), k = kmit(), l = kmit(); return (t) => k((470 - t * 620) * (1 + 0.03 * l(17))) * e(-t * 9) * Math.min(1, t * 60) + f(sum(), 600, 1).d * e(-t * 14) * 0.35; }),
  ocisteno: (s) => vyrob(0.36, s, (r, sum) => { const f = filtr(), k = kmit(); return (t) => f(sum(), 340 + t * 1500, 1).p * e(-t * 9) * Math.min(1, t * 40) * 0.8 + k(330 + 330 * (1 - e(-t * 14))) * e(-t * 13) * Math.min(1, t * 60) * 0.7; }),
  // ---------- šéfové ----------
  sefPrichod: (s) => vyrob(1.6, s, (r, sum) => { const f = filtr(), buben = [[0, 98], [0.19, 98], [0.38, 131], [0.57, 98], [0.78, 147]].map(([z, hz]) => [z, hz, kmit()]); return (t) => buben.reduce((a, [z, hz, k]) => { const c = t - z; return c < 0 ? a : a + k(hz * (0.92 + 0.5 * e(-c * 32))) * e(-c * 6.5) * Math.min(1, c * 200); }, 0) + f(sum(), 170, 0.8).d * e(-t * 2.6) * 0.5; }),
  napriah: (s) => vyrob(1.1, s, (r, sum) => { const f = filtr(), k = kmit(), l = kmit(); return (t) => (k(96 + 120 * t * t) * (0.7 + 0.3 * l(7 + t * 9)) + f(sum(), 220 + t * 260, 0.9).d * 0.45) * Math.min(1, t * 2.2, (1.1 - t) * 9); }),
  zurivost: (s) => vyrob(0.8, s, (r, sum) => { const f = filtr(), k = kmit(), l = kmit(); return (t) => k((82 + 78 * Math.min(1, t * 3)) * (1 + 0.05 * l(21))) * e(-t * 4) * Math.min(1, t * 40) + f(sum(), 330, 0.9).d * (0.6 + 0.4 * l(21)) * e(-t * 5) * 0.8; }),
  dupnuti: (s) => vyrob(0.7, s, (r, sum) => { const f = filtr(), k = kmit(); return (t) => k(38 + 52 * e(-t * 14)) * e(-t * 7) + f(sum(), 180, 0.8).d * e(-t * 9) * 0.6; }),
  nalet: (s) => vyrob(0.7, s, () => { const a = kmit(), b = kmit(), l = kmit(); return (t) => { const hz = 150 + 260 * (t / 0.7) ** 1.6; return (a(hz) + 0.4 * b(hz * 1.5)) * (0.65 + 0.35 * l(27)) * Math.min(1, t * 8, (0.7 - t) * 10); }; }),
  sef: (s) => vyrob(1.3, s, (r, sum) => { const f = filtr(), k = kmit(), hrnce = [[0.02, 262], [0.12, 330], [0.24, 220], [0.4, 392]]; return (t) => k(44 + 90 * e(-t * 7)) * e(-t * 4.5) * 1.2 + f(sum(), 420 - t * 200, 0.8).d * e(-t * 7) * 0.7 + hrnce.reduce((a, [z, hz]) => a + cinknuti(t - z, hz, 6, [1, 1.83]) * 0.24, 0); }),
  kradez: (s) => vyrob(0.42, s, (r, sum) => { const f = filtr(), k = kmit(); let zrno = 0; return (t) => { const c = t < 0.13 ? t : t - 0.13; if (r() < 0.014 && t < 0.24) zrno = 1; zrno *= 0.976; return f(sum() * zrno, 720, 0.8).d * e(-c * 14) * 1.2 + (t > 0.2 ? k(400 - (t - 0.2) * 520 + 12 * sin(TAU * 11 * t)) * e(-(t - 0.2) * 9) * Math.min(1, (t - 0.2) * 90) * 0.6 : 0); }; }),
  utek: (s) => vyrob(0.8, s, () => { const k = kmit(), b = kmit(); return (t) => { const c = t < 0.24 ? t : t < 0.48 ? t - 0.24 : t - 0.48, hz = (t < 0.24 ? 233 : t < 0.48 ? 208 : 185 - c * 70) * (1 + 0.01 * sin(TAU * 5.5 * t)); return (k(hz) + 0.18 * b(hz * 2)) * e(-c * 5) * Math.min(1, c * 70); }; }),
  naDort: (s) => vyrob(0.3, s, (r, sum) => { const f = filtr(), k = kmit(); return (t) => k(190 + 260 * (1 - e(-t * 28))) * e(-t * 19) * Math.min(1, t * 80) + cinknuti(t - 0.03, 587, 13, [1]) * Math.min(1, Math.max(0, t - 0.03) * 200) * 0.4 + f(sum(), 420, 0.8).d * e(-t * 60) * 0.3; }),
  bouchacka: (s) => vyrob(0.45, s, (r, sum) => { const f = filtr(), k = kmit(); return (t) => k(70 + 130 * e(-t * 32)) * e(-t * 15) * Math.min(1, t * 200) + f(sum(), 460, 0.8).d * e(-t * 13) * 0.5; }), // tlumené bouchnutí konfet
  // ---------- stavění a rozhraní ----------
  stavba: (s) => vyrob(0.4, s, (r, sum) => { const f = filtr(), k = kmit(); return (t) => k(88 + 95 * e(-t * 38)) * e(-t * 23) + f(sum(), 560, 0.8).d * e(-t * 60) * 0.6 + cinknuti(t - 0.012, 494, 13, [1, 1.47]) * Math.min(1, Math.max(0, t - 0.012) * 250) * 0.3; }),
  nejde: (s) => vyrob(0.26, s, () => { const k = kmit(); return (t) => { const c = t < 0.12 ? t : t - 0.12; return k(t < 0.12 ? 165 : 139) * e(-c * 20) * Math.min(1, c * 120); }; }),
  klik: (s) => vyrob(0.08, s, () => (t) => cinknuti(t, 520, 55, [1]) * Math.min(1, t * 300)),
  hrnek: (s) => vyrob(0.9, s, () => (t) => cinknuti(t, 523.25, 6.5) * Math.min(1, t * 160)), // C5, melodie se skládají v zvuk.js
};
