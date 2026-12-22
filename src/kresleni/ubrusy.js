// Ubrusy malované na 2D plátno. Jedna malba slouží stolu i náhledu mapy v menu, proto tu není three.js.
// x = kontext, P = popis ubrusu z data/prostreni.js, W × H políček, k = pixelů na políčko
const VZORY = {
  kostka(x, P, W, H, k) {
    x.fillStyle = P.a; x.fillRect(0, 0, W * k, H * k);
    for (let s = 0; s < W; s++) for (let r = 0; r < H; r++) { const u = s % 2, v = r % 2; if (u || v) { x.fillStyle = u && v ? P.c : P.b; x.globalAlpha = u && v ? 0.55 : 0.42; x.fillRect(s * k, r * k, k, k); } }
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
