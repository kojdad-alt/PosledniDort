// Stůl: cesta hmyzu, políčka pro stavbu a rychlé dotazy „kde je hmyz, který ušel d“.
import { michej, omez } from './matika.js';

export const POLE = 2;
const KROK = 0.25;

/** Lomená čára se zaoblenými rohy, navzorkovaná po KROK jednotkách. */
function zaobli(body, r = 1.5) {
  const v = [];
  for (let i = 0; i < body.length; i++) {
    const b = body[i], a = body[i - 1], c = body[i + 1];
    if (!a || !c) { v.push(b); continue; }
    const la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), ra = Math.min(r, la / 2), rc = Math.min(r, lc / 2);
    const p = [b[0] + ((a[0] - b[0]) / la) * ra, b[1] + ((a[1] - b[1]) / la) * ra], q = [b[0] + ((c[0] - b[0]) / lc) * rc, b[1] + ((c[1] - b[1]) / lc) * rc];
    for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; v.push([u * u * p[0] + 2 * u * t * b[0] + t * t * q[0], u * u * p[1] + 2 * u * t * b[1] + t * t * q[1]]); }
  }
  const s = [0]; for (let i = 1; i < v.length; i++) s.push(s[i - 1] + Math.hypot(v[i][0] - v[i - 1][0], v[i][1] - v[i - 1][1]));
  const delka = s.at(-1), n = Math.round(delka / KROK), body2 = [];
  for (let i = 0, j = 0; i <= n; i++) { const d = (i / n) * delka; while (j < v.length - 2 && s[j + 1] < d) j++; const t = (d - s[j]) / (s[j + 1] - s[j] || 1); body2.push([michej(v[j][0], v[j + 1][0], t), michej(v[j][1], v[j + 1][1], t)]); }
  return { body: body2, delka, krok: delka / n };
}

export function vytvorMapu(def) {
  const W = def.sloupcu, H = def.radku;
  const stred = (sl, ra) => ({ x: (sl - (W - 1) / 2) * POLE, z: (ra - (H - 1) / 2) * POLE });
  const cesty = def.cesty.map((c) => zaobli(c.map(([s, r]) => { const p = stred(s, r); return [p.x, p.z]; })));
  // létající hmyz letí ze vchodu k dortu přímo
  const vzdusne = cesty.map((c) => { const a = c.body[0], b = c.body.at(-1); return zaobli([a, [(a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.12, (a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.12], b], 8); });
  const volne = new Uint8Array(W * H);
  for (let r = 0; r < H; r++) for (let s = 0; s < W; s++) {
    const p = stred(s, r); let ok = 1;
    for (const c of cesty) for (const b of c.body) if (Math.hypot(b[0] - p.x, b[1] - p.z) < POLE * 0.86) { ok = 0; break; }
    for (const [ps, pr, polomer] of def.prekazky ?? []) { const q = stred(ps, pr); if (Math.hypot(q.x - p.x, q.z - p.z) < polomer * POLE * 0.5 + 0.9) ok = 0; }
    const d = cesty[0].body.at(-1); if (Math.hypot(d[0] - p.x, d[1] - p.z) < 3.4) ok = 0;
    volne[r * W + s] = ok;
  }
  // políčka, kudy cesta vede: sem patří pasti. Kousek od vchodu a u dortu ne.
  const naCeste = new Uint8Array(W * H);
  for (let r = 0; r < H; r++) for (let s = 0; s < W; s++) { const p = stred(s, r); naCeste[r * W + s] = cesty.some((c) => c.body.some((b, i) => i * c.krok > 3 && c.delka - i * c.krok > 3.2 && Math.hypot(b[0] - p.x, b[1] - p.z) < 0.7)) ? 1 : 0; }
  /** Nejbližší bod cesty (střed pruhu a směr), aby past ležela přesně na ní. */
  function naCestu(x, z) {
    let nej = Infinity, o = { x, z, smer: 0, cesta: 0, d: 0 };
    cesty.forEach((c, cesta) => { for (let i = 1; i < c.body.length; i++) { const [a, b] = c.body[i], d = Math.hypot(a - x, b - z); if (d < nej) { nej = d; o = { x: a, z: b, smer: Math.atan2(a - c.body[i - 1][0], b - c.body[i - 1][1]), cesta, d: i * c.krok }; } } });
    return o;
  }
  /** Poloha po d jednotkách cesty; vyplní cil {x, z, smer}, ať se nic nealokuje. */
  function kde(cesta, d, let_, cil) {
    const c = (let_ ? vzdusne : cesty)[cesta], p = omez(d / c.krok, 0, c.body.length - 1), i = Math.min(c.body.length - 2, p | 0), t = p - i, a = c.body[i], b = c.body[i + 1];
    cil.x = michej(a[0], b[0], t); cil.z = michej(a[1], b[1], t); cil.smer = Math.atan2(b[0] - a[0], b[1] - a[1]);
    return cil;
  }
  return {
    id: def.id, def, W, H, cesty, vzdusne, stred, kde, delka: (cesta, let_) => (let_ ? vzdusne : cesty)[cesta].delka,
    volne: (s, r) => s >= 0 && r >= 0 && s < W && r < H && volne[r * W + s] === 1,
    naCestu, naCeste: (s, r) => s >= 0 && r >= 0 && s < W && r < H && naCeste[r * W + s] === 1,
    pole: (x, z) => [Math.round(x / POLE + (W - 1) / 2), Math.round(z / POLE + (H - 1) / 2)],
    dort: { x: cesty[0].body.at(-1)[0], z: cesty[0].body.at(-1)[1] },
  };
}
