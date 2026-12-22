// Přehrává zvuky z zvuk/vzorky.js. Mají být měkké a tiché, boj trvá dlouho (měří nastroje/zvuky.mjs). Každý druh má brzdu, aby se sto zásahů najednou neslilo v rachot.
import { VZORKY, SR } from './zvuk/vzorky.js';
import { HMYZ } from './data/hmyz.js';
import { omez } from './jadro/matika.js';

// hlasitost a nejkratší rozestup v ms
const HRA = { peprenka: [0.1, 130], gatling: [0.075, 130], chilli: [0.17, 110], zmrzlina: [0.065, 110], mrazak: [0.05, 130], poleva: [0.09, 110], toustovac: [0.11, 110], dvojity: [0.09, 130], spaleny: [0.15, 110], placacka: [0.09, 110], elektro: [0.1, 130], obri: [0.15, 130], popkorn: [0.05, 240], kino: [0.05, 240], slany: [0.055, 240], vcely: [0.03, 260], lep: [0.09, 160], hryzani: [0.045, 190], vyrazeno: [0.15, 240], pavucina: [0.07, 200], dopad: [0.22, 90], zasah: [0.04, 140], smrt: [0.07, 90], kradez: [0.2, 200], bouchacka: [0.16, 120] };
const SMYCKY = { mixer: 0.025, horak: 0.028 }, VARIANT = 3;

export function vytvorZvuk() {
  let ctx = null, hlavni, efekty, hudba, ticho = localStorage.getItem('dort.ticho') === '1', tise = false; const naposled = {}, hotove = {}, bezi = {}, hlas = { efekty: 0.8, hudba: 0.5 };
  const vzorek = (k, i = 0) => ((hotove[k] ??= [])[i] ??= (() => { const d = VZORKY[k](i * 101 + 7), b = ctx.createBuffer(1, d.length, SR); b.copyToChannel(d, 0); return b; })());
  function start() {
    if (ctx) { if (ctx.state !== 'running') ctx.resume(); return; }
    const A = window.AudioContext ?? window.webkitAudioContext; if (!A) return; ctx = new A();
    hlavni = ctx.createGain(); efekty = ctx.createGain(); hudba = ctx.createGain(); const lis = ctx.createDynamicsCompressor(); Object.entries({ threshold: -9, knee: 8, ratio: 10, attack: 0.003, release: 0.16 }).forEach(([k, v]) => { lis[k].value = v; });
    // pojistka: zvuky nesmí syčet ani řezat do uší
    const mekky = ctx.createBiquadFilter(); mekky.type = 'lowpass'; mekky.frequency.value = 2200; mekky.Q.value = 0.3; efekty.connect(mekky).connect(hlavni); hudba.connect(hlavni);
    // úplně na konci měkký strop: ani sto zásahů s hudbou dohromady nezačne chrčet
    const strop = ctx.createWaveShaper(), pred = ctx.createGain(); pred.gain.value = 1 / 1.5; strop.curve = Float32Array.from({ length: 1025 }, (_, i) => { const x = (i / 512 - 1) * 1.5, a = Math.abs(x); return Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.28 * Math.tanh((a - 0.7) / 0.28)); });
    hlavni.connect(lis).connect(pred).connect(strop).connect(ctx.destination); nastav(); document.addEventListener('visibilitychange', () => (document.hidden ? ctx.suspend() : ctx.resume()));
    // zbytek vzorků se dopočítá po kouskách, ať první výstřel neškubne
    const fronta = Object.keys(VZORKY).flatMap((k) => (HRA[k] ? [0, 1, 2] : [0]).map((i) => [k, i])), dal = () => { const p = fronta.shift(); if (!p) return; vzorek(...p); setTimeout(dal, 12); }; dal();
  }
  function nastav() { if (!ctx) return; const t = ctx.currentTime; hlavni.gain.setTargetAtTime(ticho ? 0 : 0.8, t, 0.02); efekty.gain.setTargetAtTime(hlas.efekty ** 1.6, t, 0.02); hudba.gain.setTargetAtTime(hlas.hudba ** 1.6, t, 0.05); }
  function hraj(k, { h = 0.3, x = 0, rych = 1 } = {}) {
    if (!ctx) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = vzorek(k, HRA[k] ? (Math.random() * VARIANT) | 0 : 0); s.playbackRate.value = rych; g.gain.value = h;
    s.connect(g); if (Number.isFinite(x) && x && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = omez(x / 30, -0.65, 0.65); g.connect(p).connect(efekty); } else g.connect(efekty); s.start();
  }
  /** Zvuk ze stolu: má brzdu, lehce se liší a je slyšet z té strany, kde se děje. */
  function zeStolu(k, x, rych = 1) { const [h, ms] = HRA[k] ?? [0.3, 60], n = performance.now(); if (!ctx || tise || n - (naposled[k] ?? 0) < ms) return; naposled[k] = n; hraj(k, { h, x, rych: rych * (0.95 + Math.random() * 0.1) }); }

  /** Melodie ťukaná na hrnky: [[kdy, kmitočet], …]. */
  function cinkej(noty, h = 0.2) { if (!ctx) return; const t = ctx.currentTime + 0.01; for (const [z, f] of noty) { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = vzorek('hrnek'); s.playbackRate.value = f / 523.25; g.gain.value = h; s.connect(g).connect(efekty); s.start(t + z); } }

  return {
    start, get ctx() { return ctx; }, get vystupHudby() { return hudba; }, get ticho() { return ticho; }, prepni() { ticho = !ticho; localStorage.setItem('dort.ticho', ticho ? '1' : '0'); nastav(); },
    hlasitost(co) { Object.assign(hlas, co); nastav(); }, set tise(a) { tise = a; },
    /** Motor mixéru a hukot hořáku znějí, dokud někdo pracuje: smycky({ mixer: 2, horak: 0 }). */
    smycky(kolik) {
      if (!ctx) return;
      for (const [k, zaklad] of Object.entries(SMYCKY)) {
        const n = tise ? 0 : kolik[k] ?? 0; let s = bezi[k]; if (!s && !n) continue;
        if (!s) { s = bezi[k] = { n: 0, zdroj: ctx.createBufferSource(), g: ctx.createGain() }; s.zdroj.buffer = vzorek(k); s.zdroj.loop = true; s.g.gain.value = 0; s.zdroj.connect(s.g).connect(efekty); s.zdroj.start(); }
        if (s.n === n) continue; s.n = n; s.g.gain.setTargetAtTime(n ? zaklad * (1 + Math.log2(n) * 0.35) : 0, ctx.currentTime, n ? 0.05 : 0.14); s.zdroj.playbackRate.setTargetAtTime(n ? 1 + (n - 1) * 0.02 : 0.7, ctx.currentTime, 0.12);
      }
    },
    vystrel: (typ, volba, x) => { const k = volba && VZORKY[volba] ? volba : typ; if (VZORKY[k] && !SMYCKY[k]) zeStolu(k, x); },
    dopad: (x) => zeStolu('dopad', x), zasah: (x) => zeStolu('zasah', x), smrt: (druh, x) => zeStolu('smrt', x, omez(1.1 / (HMYZ[druh]?.vel ?? 1), 0.6, 1.5)), sef: () => hraj('sef', { h: 0.5 }),
    lep: (x) => zeStolu('lep', x), hryzani: (x) => zeStolu('hryzani', x), vyrazeno: (x) => zeStolu('vyrazeno', x), pavucina: (x) => zeStolu('pavucina', x), ocisteno: (x) => hraj('ocisteno', { h: 0.14, x }),
    lednice: (x) => hraj('lednice', { h: 0.11, x }), valecek: () => hraj('valecek', { h: 0.2 }), mleko: (x) => hraj('mleko', { h: 0.16, x }), varecka: (x) => hraj('varecka', { h: 0.12, x }), plac: (x) => hraj('plac', { h: 0.3, x }),
    sefPrichod: () => hraj('sefPrichod', { h: 0.3 }), napriah: (x) => hraj('napriah', { h: 0.16, x }), zurivost: (x) => hraj('zurivost', { h: 0.24, x }), dupnuti: (x) => hraj('dupnuti', { h: 0.4, x }), nalet: (x) => hraj('nalet', { h: 0.14, x }),
    rozkaz: () => cinkej([[0, 294], [0.1, 294], [0.2, 392]], 0.14), snuska: () => cinkej([[0, 392], [0.07, 349], [0.14, 440], [0.21, 370]], 0.1), preruseno: () => cinkej([[0, 440], [0.07, 587], [0.14, 698]], 0.13),
    souhra: () => { const n = performance.now(); if (tise || n - (naposled.souhra ?? 0) < 900) return; naposled.souhra = n; cinkej([[0, 392], [0.06, 587]], 0.08); }, objev: () => cinkej([[0, 392], [0.11, 494], [0.22, 587], [0.33, 784]], 0.14), vyhraMala: () => cinkej([[0, 587], [0.1, 784], [0.2, 988]], 0.12),
    kradez: (x) => zeStolu('kradez', x), bouchacka: (x) => zeStolu('bouchacka', x), utek: () => hraj('utek', { h: 0.18 }), vraceno: () => cinkej([[0, 440], [0.07, 587]], 0.14), naDort: () => hraj('naDort', { h: 0.18 }),
    stavba: (x) => hraj('stavba', { h: 0.3, x, rych: 0.94 + Math.random() * 0.12 }), vylepseni: () => cinkej([[0, 392], [0.08, 523], [0.16, 659]], 0.15), prodej: () => cinkej([[0, 659], [0.07, 440]], 0.13), nejde: () => hraj('nejde', { h: 0.14 }), klik: () => hraj('klik', { h: 0.1 }),
    vlna: () => cinkej([[0, 294], [0.12, 392]], 0.17), hotovo: () => cinkej([[0, 392], [0.1, 494], [0.2, 587]], 0.16),
    vyhra: () => cinkej([[0, 523], [0.16, 659], [0.32, 784], [0.48, 659], [0.64, 784], [0.64, 523]], 0.2), prohra: () => cinkej([[0, 392], [0.24, 370], [0.48, 349], [0.8, 262]], 0.22),
  };
}
