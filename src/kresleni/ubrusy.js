// Ubrusy malované na 2D plátno. Jedna malba slouží stolu i náhledu mapy v menu, proto tu není three.js.
// x = kontext, P = popis ubrusu z data/prostreni.js, W × H políček, k = pixelů na políčko
const VZORY = {
  kostka(x, P, W, H, k) {
    x.fillStyle = P.a; x.fillRect(0, 0, W * k, H * k);
    for (let s = 0; s < W; s++) for (let r = 0; r < H; r++) { const u = s % 2, v = r % 2; if (u || v) { x.fillStyle = u && v ? P.c : P.b; x.globalAlpha = u && v ? 0.55 : 0.42; x.fillRect(s * k, r * k, k, k); } }
    x.globalAlpha = 1;
  },
  // papírový ubrus na oslavu: pravidelné bílé puntíky po políčkách a mezi nimi barevné konfety
  puntiky(x, P, W, H, k) {
    x.fillStyle = P.a; x.fillRect(0, 0, W * k, H * k); const kolo = (s, r, q, b, a) => { x.globalAlpha = a; x.fillStyle = b; x.beginPath(); x.arc(s * k, r * k, q * k, 0, 7); x.fill(); };
    for (let s = 0; s < W; s++) for (let r = 0; r < H; r++) { kolo(s + 0.5, r + 0.5, 0.23, P.b, 0.5); const n = (s * 7 + r * 13) % 11; if (n < 5) kolo(s + 1, r + 1, 0.13, P.barvy[(s * 3 + r) % P.barvy.length], 0.8); }
    x.globalAlpha = 1;
  },
  // vánoční ubrus: vločky na každém druhém políčku, mezi nimi zlaté hvězdičky a jemné káro
  vlocky(x, P, W, H, k) {
    x.fillStyle = P.a; x.fillRect(0, 0, W * k, H * k); x.fillStyle = P.d; x.globalAlpha = 0.5;
    for (let s = 0; s < W; s++) for (let r = 0; r < H; r++) if ((s + r) % 2) x.fillRect(s * k, r * k, k, k);
    x.lineCap = 'round';
    for (let s = 0; s < W; s++) for (let r = 0; r < H; r++) {
      const q = [(s + 0.5) * k, (r + 0.5) * k];
      if ((s + r) % 2 === 0 && (s + r * 3) % 4 === 0) { x.globalAlpha = 0.5; x.strokeStyle = P.b; x.lineWidth = k * 0.055; x.beginPath(); for (let i = 0; i < 6; i++) { const a = i * 1.0472, c = Math.cos(a), n = Math.sin(a); x.moveTo(...q); x.lineTo(q[0] + c * k * 0.36, q[1] + n * k * 0.36); for (const u of [-0.5, 0.5]) { x.moveTo(q[0] + c * k * 0.2, q[1] + n * k * 0.2); x.lineTo(q[0] + Math.cos(a + u) * k * 0.32, q[1] + Math.sin(a + u) * k * 0.32); } } x.stroke(); }
      else if ((s + r) % 2 === 0) { x.globalAlpha = 0.75; x.fillStyle = P.c; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * 0.6283 - 1.571, d = k * (i % 2 ? 0.055 : 0.14); x.lineTo(q[0] + Math.cos(a) * d, q[1] + Math.sin(a) * d); } x.fill(); }
    }
    x.globalAlpha = 1;
  },
  // mramorová linka: velké dlaždice 1 políčko = 1 dlaždice, spáry a sem tam žilka
  linka(x, P, W, H, k) {
    x.fillStyle = P.c; x.fillRect(0, 0, W * k, H * k); const m = Math.max(1, k * 0.035);
    for (let s = 0; s < W; s++) for (let r = 0; r < H; r++) {
      const n = (s * 5 + r * 11 + s * r) % 7; x.globalAlpha = 1; x.fillStyle = n % 3 ? P.a : P.b; x.fillRect(s * k + m, r * k + m, k - 2 * m, k - 2 * m);
      if (n < 3) { x.globalAlpha = 0.4; x.strokeStyle = n ? '#ffffff' : P.c; x.lineWidth = k * 0.03; x.beginPath(); x.moveTo(s * k + m, (r + 0.2 + n * 0.25) * k); x.quadraticCurveTo((s + 0.5) * k, (r + 0.1 + n * 0.3) * k, (s + 1) * k - m, (r + 0.75 - n * 0.2) * k); x.stroke(); }
    }
    x.globalAlpha = 1;
  },
  // vlněná deka: široké světlé pruhy křížem, tenké tmavé a žluté nitě
  deka(x, P, W, H, k) {
    x.fillStyle = P.a; x.fillRect(0, 0, W * k, H * k);
    const pruh = (i, sirka, posun, barva, a) => { x.globalAlpha = a; x.fillStyle = barva; x.fillRect((i + posun) * k, 0, sirka * k, H * k); x.fillRect(0, (i + posun) * k, W * k, sirka * k); };
    for (let i = -1; i < W; i += 4) { pruh(i, 1.6, 0.2, P.b, 0.34); pruh(i, 0.16, 2.92, P.c, 0.6); pruh(i, 0.09, 0.96, P.d, 0.75); }
    x.globalAlpha = 1;
  },
};
/** Jemná osnova látky, na malém náhledu by jen šuměla. */
function osnova(x, w, h) {
  x.globalAlpha = 0.07; x.strokeStyle = '#0b2850'; x.lineWidth = 1; x.beginPath();
  for (let i = 0; i < w; i += 4) { x.moveTo(i, 0); x.lineTo(i, h); }
  for (let i = 0; i < h; i += 4) { x.moveTo(0, i); x.lineTo(w, i); }
  x.stroke(); x.globalAlpha = 1;
}
export function malujUbrus(x, P, W, H, k) { VZORY[P.vzor](x, P, W, H, k); if (k > 20 && !P.hladky) osnova(x, W * k, H * k); }
