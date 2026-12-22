// Kuchyňská písnička: akordy, melodie a doprovod takt po taktu. Čistá data bez zvuku, stejné semínko = stejná hudba (testuje se v Node).
// Hraje potichu v pozadí a hluboko: melodie jsou zapsané o oktávu výš, než znějí, všechno zůstává pod 1 kHz.
import { nahoda } from '../jadro/matika.js';

const AKORDY = { C: [0, 4, 7], Am: [9, 0, 4], F: [5, 9, 0], G7: [7, 11, 2, 5], Dm: [2, 5, 9], D7: [2, 6, 9, 0], Em: [4, 7, 11], E7: [4, 8, 11, 2] };
const JMENA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, H: 11 };
/** „E5:.5 G5:.5 -:1“ → [[začátek, výška, délka], …]. C4 = 60, # zvyšuje, - je pomlka. */
const noty = (s) => { let d = 0; return s.split(' ').flatMap((x) => { const [n, l] = x.split(':'), z = d; d += +l; return n === '-' ? [] : [[z, JMENA[n[0]] + (n[1] === '#' ? 1 : 0) + 12 * (+n.at(-1) + 1), +l]]; }); };
const dil = (akordy, melodie) => ({ akordy: akordy.split('|').map((x) => x.trim().split(' ')), melodie: melodie.split('|').map((x) => noty(x.trim())) });

export const DILY = {
  // hlavní popěvek
  A: dil('C | Am | F | G7 | C | Am | Dm G7 | C',
    'E5:.5 G5:.5 C6:1 G5:.5 A5:.5 G5:1 | E5:.5 A5:.5 C6:1 A5:.5 H5:.5 A5:1 | A5:.5 C6:.5 F5:1 A5:.5 G5:.5 F5:1 | G5:.5 H5:.5 D6:1 H5:.5 A5:.5 G5:1 | E5:.5 G5:.5 C6:1 G5:.5 A5:.5 G5:1 | E5:.5 A5:.5 E6:1 C6:.5 H5:.5 A5:1 | D6:.5 C6:.5 A5:1 H5:.5 G5:.5 F5:1 | E5:1 G5:.5 E5:.5 C5:2'),
  // houpavá odpověď
  B: dil('F | C | G7 | C | F | C | D7 | G7',
    'A5:1.5 C6:.5 A5:1 F5:1 | G5:1.5 C6:.5 G5:1 E5:1 | F5:.5 G5:.5 F5:.5 D5:.5 H4:1 D5:1 | E5:.5 F5:.5 G5:1 E5:2 | A5:1.5 C6:.5 C6:1 D6:1 | C6:.5 H5:.5 G5:1 E5:1 G5:1 | F#5:.5 A5:.5 C6:1 A5:1 F#5:1 | G5:1 H5:.5 D6:.5 G5:1 -:1'),
  // zasněná část, jako když se vaří čaj
  C: dil('Am | Em | F | C | Dm | Am | E7 | G7',
    'E5:1 A5:1 C6:1.5 H5:.5 | H5:1 G5:1 E5:2 | F5:1 A5:1 C6:1.5 A5:.5 | G5:2 E5:1 G5:1 | F5:.5 E5:.5 D5:1 A5:1.5 G5:.5 | E5:.5 D5:.5 C5:1 A5:2 | G#5:1 H5:1 E6:1 D6:1 | H5:1 D6:.5 H5:.5 G5:2'),
  // šéf leze na stůl
  S: dil('Am | Am | Dm | E7 | Am | F | Dm E7 | Am',
    'A4:.5 A4:.5 C5:.5 A4:.5 E5:1 D#5:.5 E5:.5 | C5:.5 H4:.5 A4:1 E4:.5 A4:.5 A4:1 | D5:.5 D5:.5 F5:.5 D5:.5 A5:1 G#5:.5 A5:.5 | G#5:.5 F5:.5 E5:1 D5:.5 H4:.5 G#4:1 | A4:.5 A4:.5 C5:.5 A4:.5 E5:1 D#5:.5 E5:.5 | C5:.5 F5:.5 A5:1 F5:.5 G5:.5 C5:1 | D5:.5 F5:.5 A5:1 G#5:.5 E5:.5 D5:1 | C5:.5 H4:.5 A4:1 E5:.5 E5:.5 A5:1'),
};
const FORMA = ['A', 'A', 'B', 'A', 'C', 'A'], POSUN = [0, 5, 0, -5];
export const NALADY = { klid: { tempo: 100, houpat: 0.09 }, vlna: { tempo: 116, houpat: 0.07 }, sef: { tempo: 138, houpat: 0 } };

export const akordTony = (jmeno) => AKORDY[jmeno];
/** Který díl, takt a tónina přijdou na řadu. */
export function misto(n, nalada) {
  if (nalada === 'sef') return { dil: 'S', takt: n % 8, posun: [0, -2][((n / 16) | 0) % 2], kolo: (n / 8) | 0, prvni: n % 8 === 0 };
  const celkem = FORMA.length * 8, k = (n / celkem) | 0, v = n % celkem; return { dil: FORMA[(v / 8) | 0], takt: v % 8, posun: POSUN[k % POSUN.length], kolo: k * FORMA.length + ((v / 8) | 0), prvni: v % 8 === 0 };
}
const doRozsahu = (pc, od) => od + ((((pc - od) % 12) + 12) % 12);

/**
 * Jeden takt: [{ t: doba 0–4, v: výška (MIDI) nebo 0 u bicích, d: délka v dobách, n: nástroj, h: síla 0–1 }].
 * energie 0–1 přidává hlasy: na začátku vlny hraje pár strun, uprostřed boje celá kuchyň.
 */
export function takt(n, nalada, energie = 0.5, seminko = 1) {
  const { dil: jm, takt: i, posun, kolo } = misto(n, nalada), D = DILY[jm], ak = D.akordy[i], r = nahoda(seminko * 7919 + n * 31 + 5), o = [], h0 = NALADY[nalada].houpat;
  const pridej = (t, v, d, nastroj, h) => o.push({ t: t + (Math.abs((t % 1) - 0.5) < 0.01 ? h0 : 0), v: v ? v + posun : 0, d, n: nastroj, h: h * (0.9 + r() * 0.2) });
  const akord = (t) => AKORDY[ak.length > 1 && t >= 2 ? ak[1] : ak[0]], bas = (t, k = 0) => { const a = akord(t); return doRozsahu(a[k % a.length], 41); };
  const dvojzvuk = (t) => { const a = akord(t); return [a[1], a[3] ?? a[2]].map((p) => doRozsahu(p, 53)); };
  const mel = D.melodie[i], ozdoba = kolo > 0;
  const zpivej = (nastroj, h, okt = -12) => {
    for (const [t, v, d] of mel) {
      // podruhé a potřetí si hráč trochu zdobí: rozdrobí delší tón nebo ho zopakuje o oktávu výš
      if (ozdoba && d === 1 && r() < 0.16) { pridej(t, v + okt, 0.5, nastroj, h); pridej(t + 0.5, v + okt, 0.5, nastroj, h * 0.7); } else pridej(t, v + okt, d, nastroj, h);
    }
  };

  if (nalada === 'klid') {
    pridej(0, bas(0), 1, 'struna', 0.5); pridej(2, bas(2, ak.length > 1 ? 0 : 2), 1, 'struna', 0.4);
    for (const t of [1, 3]) for (const v of dvojzvuk(t)) pridej(t, v, 0.5, 'struna', 0.2);
    const kdo = kolo % 6; if (jm === 'C') zpivej('konvice', 0.34); else if (kdo === 1) { if (i < 4 || i > 5) zpivej('struna', 0.5); } else if (kdo === 3) { zpivej('struna', 0.42); zpivej('sklo', 0.14); } else zpivej('sklo', 0.36);
    if (r() < 0.4) pridej(3.5, doRozsahu(akord(3)[(r() * 3) | 0], 64), 0.5, 'sklo', 0.12);
    if (i % 2) pridej(3, 0, 0.5, 'lzicka', 0.12);
  } else if (nalada === 'vlna') {
    [0, 1, 2, 3].forEach((t) => { if (t % 2 === 0 || energie > 0.3) pridej(t, bas(t, [0, 2, ak.length > 1 ? 0 : 1, 2][t]), 0.9, 'struna', t % 2 ? 0.42 : 0.6); });
    for (const t of [0.5, 1.5, 2.5, 3.5]) for (const v of dvojzvuk(t)) pridej(t, v, 0.4, 'struna', 0.24);
    zpivej('struna', 0.6); if (energie > 0.4 || jm === 'B') zpivej('sklo', 0.2);
    if (energie > 0.65 && jm !== 'A') pridej(0, doRozsahu(akord(0)[2], 57), 2, 'konvice', 0.16), pridej(2, doRozsahu(akord(2)[1], 57), 2, 'konvice', 0.16);
    pridej(0, 0, 1, 'hrnec', 0.42); if (energie > 0.3) pridej(2, 0, 1, 'hrnec', 0.36); if (energie > 0.8) pridej(2.5, 0, 1, 'hrnec', 0.24);
    for (let t = 0; t < 4; t += 0.5) if (energie > 0.2 || t % 1) pridej(t, 0, 0.2, 'slanka', t % 1 ? 0.26 : 0.14);
    for (const t of energie > 0.5 ? [1, 1.5, 3] : [1, 3]) pridej(t, 0, 0.2, 'lzicka', 0.3);
    if (r() < 0.3 + energie * 0.4) pridej(3.5, 0, 0.5, 'cink', 0.2);
    if (i === 7) for (const t of [2, 2.5, 3, 3.25, 3.5, 3.75]) pridej(t, 0, 0.2, 'lzicka', 0.2 + t * 0.05);
  } else {
    for (let t = 0; t < 4; t += 0.5) pridej(t, bas(t) - (t % 2 ? 0 : 12), 0.4, 'struna', t % 1 ? 0.3 : 0.44);
    for (const t of [0.5, 1.5, 2.5, 3.5]) for (const v of dvojzvuk(t)) pridej(t, v, 0.3, 'struna', 0.24);
    zpivej('fagot', 0.5); zpivej('struna', 0.46, 0); if (kolo % 2) zpivej('sklo', 0.13, 0);
    for (const t of [0, 1.5, 2, 3]) pridej(t, 0, 1, 'hrnec', t === 1.5 ? 0.34 : 0.55);
    for (let t = 0; t < 4; t += 0.5) pridej(t, 0, 0.2, 'slanka', t % 1 ? 0.24 : 0.12);
    for (const t of [1, 3]) pridej(t, 0, 0.3, 'lzicka', 0.4);
    if (i % 4 === 3) for (let t = 2; t < 4; t += 0.25) pridej(t, 0, 0.2, 'lzicka', 0.12 + (t - 2) * 0.14);
  }
  return o;
}
