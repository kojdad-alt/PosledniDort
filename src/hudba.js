// Přehrává kuchyňskou písničku z hudba/noty.js. Plánuje celé takty dopředu, nálada se mění na začátku taktu.
import { takt, NALADY } from './hudba/noty.js';
import { NASTROJE, hz } from './hudba/nastroje.js';
import { SR } from './zvuk/vzorky.js';

const STRANA = { struna: -0.12, sklo: 0.28, konvice: -0.3, fagot: 0.1, hrnec: 0, lzicka: 0.4, slanka: -0.42, cink: 0.55 }, SILA = { struna: 0.82, sklo: 0.62, konvice: 0.6, fagot: 0.4, hrnec: 0.62, lzicka: 0.42, slanka: 0.42, cink: 0.4 }, NAPRED = 0.4, JASNE = 1250; // hudba je zastřená schválně, hraje v pozadí

export function vytvorHudbu(ctx, vystup, seminko = (Math.random() * 1e5) | 0) {
  const pamet = {}, vstup = ctx.createGain(), poslat = ctx.createGain(), dusno = ctx.createBiquadFilter(), hlasitost = ctx.createGain(), strany = {};
  dusno.type = 'lowpass'; dusno.frequency.value = JASNE; dusno.Q.value = 0.4; hlasitost.gain.value = 0; vstup.gain.value = poslat.gain.value = 0.32; vstup.connect(dusno).connect(hlasitost).connect(vystup);
  // malá kuchyň s kachličkami: krátký dozvuk
  const dozvuk = ctx.createConvolver(), ir = ctx.createBuffer(2, ctx.sampleRate * 0.7, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let p = 0; for (let i = 0; i < d.length; i++) { p += ((Math.random() * 2 - 1) - p) * 0.5; d[i] = p * Math.exp((-i / ctx.sampleRate) * 9); } }
  dozvuk.buffer = ir; poslat.gain.value *= 0.22; poslat.connect(dozvuk).connect(dusno);
  for (const [k, x] of Object.entries(STRANA)) { const g = ctx.createGain(); g.gain.value = SILA[k]; if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = x; g.connect(p); p.connect(vstup); p.connect(poslat); } else { g.connect(vstup); g.connect(poslat); } strany[k] = g; }
  const vzorek = (k, v) => ((pamet[k] ??= {})[v] ??= (() => { const { d, zaklad } = NASTROJE[k].vyrob(v), b = ctx.createBuffer(1, d.length, SR); b.copyToChannel(d, 0); return { b, zaklad }; })());
  let nalada = 'klid', chci = 'klid', energie = 0, n = 0, dalsi = 0, hraje = false, tlumeno = false, pripraveno = false;
  // nástroje se dopočítají po kouskách, hudba nastoupí, až jsou hotové, a hra se přitom nezasekne
  const fronta = Object.entries(NASTROJE).flatMap(([k, N]) => (N.vzorky ?? [0]).map((v) => [k, v])); (function dal() { const p = fronta.shift(); if (!p) { pripraveno = true; return; } vzorek(...p); setTimeout(dal, 8); })();

  function nota(u, t0, doba) {
    const N = NASTROJE[u.n], blizky = N.vzorky ? N.vzorky.reduce((a, b) => (Math.abs(b - u.v) < Math.abs(a - u.v) ? b : a)) : 0, { b, zaklad } = vzorek(u.n, blizky);
    const s = ctx.createBufferSource(), g = ctx.createGain(), t = t0 + u.t * doba; s.buffer = b; s.playbackRate.value = N.vzorky ? hz(u.v) / zaklad : 1; g.gain.value = u.h; s.connect(g).connect(strany[u.n]); s.start(t);
    if (u.n === 'konvice') { const k = t + u.d * doba * 0.94; g.gain.setValueAtTime(u.h, k); g.gain.linearRampToValueAtTime(0, k + 0.09); s.stop(k + 0.1); }
  }
  /** Naplánuje takty, které začínají před časem `dokdy`. */
  function planuj(dokdy) {
    while (dalsi < dokdy) {
      if (chci !== nalada) { if (chci === 'sef' || nalada === 'sef') n = 0; nalada = chci; }
      const doba = 60 / NALADY[nalada].tempo; for (const u of takt(n, nalada, energie, seminko)) nota(u, dalsi, doba); dalsi += 4 * doba; n++;
    }
  }
  const hlas = (kam, za) => { hlasitost.gain.cancelScheduledValues(ctx.currentTime); hlasitost.gain.setTargetAtTime(kam, ctx.currentTime, za); };
  return {
    planuj,
    /** Volá se každý snímek. nalada: 'klid' | 'vlna' | 'sef' | null (ticho), energie 0–1. */
    krok(co, e = 0.5, pauza = false) {
      if (!pripraveno) return;
      if (!co) { if (hraje) { hraje = false; hlas(0, 0.25); } return; }
      if (!hraje) { hraje = true; hlas(1, 0.35); n = 0; nalada = co; dalsi = ctx.currentTime + 0.12; }
      chci = co; energie = e; if (pauza !== tlumeno) { tlumeno = pauza; dusno.frequency.setTargetAtTime(pauza ? 320 : JASNE, ctx.currentTime, 0.12); }
      if (dalsi < ctx.currentTime) dalsi = ctx.currentTime + 0.05; planuj(ctx.currentTime + NAPRED);
    },
    get nalada() { return nalada; }, get pripraveno() { return pripraveno; }, naplno() { hlasitost.gain.value = 1; },
  };
}
/** Co má teď hrát: podle stavu hry, jestli je na stole šéf a jak je na něm plno. */
export function naladaHry(h, stav) {
  if (stav === 'konec') return [null, 0]; if (stav === 'menu' || h.stav !== 'vlna') return ['klid', 0.2];
  if (h.hmyz.some((e) => e.T.sef)) return ['sef', 1];
  return ['vlna', Math.min(1, 0.15 + h.vlna * 0.025 + h.hmyz.length / 45 + (h.hmyz.some((e) => e.nese) ? 0.2 : 0))];
}
