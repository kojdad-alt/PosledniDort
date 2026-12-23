// Souboje s šéfy. Každý má fáze podle zbývajícího zdraví a jednu schopnost s nápřahem: kdo mu do konce nápřahu
// ubere dost zdraví (`prerus` = podíl z plného), schopnost zkazí a šéfa omráčí. Čísla jsou v data/hmyz.js.
import { vyrad } from './schopnosti.js';
const DT = 1 / 60;

export const pocatekSefa = (T) => ({ stupen: 0, napriah: 0, naporOd: 0, klidS: T.schopnost ? T.schopnost.prvni ?? T.schopnost.kazdych : 0, hbity: 0, hbitost: 1, nezran: 0, druhy: false, vzhled: null, brneni: T.brneni });
/** Schopnost tak, jak platí v téhle fázi. */
export const schopnostSefa = (e) => ({ ...e.T.schopnost, ...(e.T.faze?.[e.stupen - 1] ?? {}) });
/** Kolik z potřebné rány do přerušení už padlo (0–1). */
export const napor = (e) => (e.napriah > 0 ? Math.max(0, e.naporOd - e.hp - e.stit) / (e.max * e.T.schopnost.prerus) : 0);

const UMI = {
  /** Roháč dupne: věže v okruhu na chvíli ztichnou. */
  dupnuti(h, e, S) { for (const v of h.veze) if (Math.hypot(v.x - e.x, v.z - e.z) < S.dosah) vyrad(h, v, S.cas, 'dupnuti'); },
  /** Sršeň vyrazí vpřed. Zpomalený se pořádně nerozletí. */
  nalet(h, e, S, vypust) { e.hbity = S.cas; e.hbitost = e.zpomal > 0 ? 1.4 : S.nasobek; for (let i = 0; i < (S.kolik ?? 0); i++) vypust(h, S.druh, e.cesta, e.vlna, Math.max(0, e.d - 1 - i * 0.9)); },
  /** Královna naklade vajíčka a z nich se hned líhnou mravenci. */
  snuska(h, e, S, vypust) { for (let i = 0; i < S.kolik; i++) vypust(h, S.druh, e.cesta, e.vlna, Math.max(0, e.d - 1.2 - i * 0.7)); },
  /** Generál zavelí: hmyz kolem setřese zpomalení a rozběhne se. */
  rozkaz(h, e, S) { for (const x of h.hmyz) if (x !== e && !x.T.sef && Math.hypot(x.x - e.x, x.z - e.z) < S.dosah) { x.zpomal = 0; x.zpomalCas = 0; x.hbity = S.cas; x.hbitost = S.nasobek; } },
};
/** Má teď schopnost smysl? Dupat do prázdna nebo velet nikomu nebude. */
const maKoho = (h, e, S) => S.typ === 'dupnuti' ? h.veze.some((v) => Math.hypot(v.x - e.x, v.z - e.z) < S.dosah * 0.8) : S.typ === 'rozkaz' ? h.hmyz.some((x) => x !== e && !x.T.sef && Math.hypot(x.x - e.x, x.z - e.z) < S.dosah) : S.typ === 'nalet' ? !e.nese : true;

export function krokSefa(h, e, vypust) {
  if (e.hbity > 0) e.hbity -= DT;
  if (!e.T.schopnost) return;
  if (e.nezran > 0) { e.stoji = 0.05; if ((e.nezran -= DT) <= 0) h.udalosti.push({ typ: 'ozil', sef: e, x: e.x, z: e.z }); return; }
  const F = e.T.faze ?? [], n = F.filter((f) => e.hp <= e.max * f.pod).length;
  if (n > e.stupen) { while (e.stupen < n) e.tempo *= F[e.stupen++].tempo ?? 1; h.udalosti.push({ typ: 'fazeSefa', sef: e, x: e.x, z: e.z, stupen: n }); }
  const S = schopnostSefa(e);
  if (e.napriah > 0) {
    e.stoji = 0.05;
    if (napor(e) >= 1) { e.napriah = 0; e.stoji = 2; e.klidS = S.kazdych; h.udalosti.push({ typ: 'preruseno', sef: e, x: e.x, z: e.z }); }
    else if ((e.napriah -= DT) <= 0) { e.klidS = S.kazdych; e.stoji = 0; UMI[S.typ](h, e, S, vypust); h.udalosti.push({ typ: 'schopnost', co: S.typ, sef: e, x: e.x, z: e.z, r: S.dosah ?? 3 }); }
  } else if ((e.klidS -= DT) <= 0) {
    if (e.zmraz > 0 || !maKoho(h, e, S)) { e.klidS = 0.4; return; }
    e.napriah = S.priprava; e.naporOd = e.hp + e.stit; h.udalosti.push({ typ: 'napriah', co: S.typ, sef: e, x: e.x, z: e.z });
  }
}
/** Generál má dva životy: napoprvé se jen převalí na záda, odhodí krunýř a rozběhne se. */
export function ozivni(h, e) {
  const Z = e.T.druhyZivot; if (!Z || e.druhy) return false;
  Object.assign(e, { druhy: true, max: e.max * Z.hp, hp: e.max * Z.hp, brneni: Z.brneni, tempo: Z.tempo, vzhled: Z.vzhled, nezran: Z.lezi, stupen: 0, napriah: 0, hori: 0, horiCas: 0, zpomal: 0, zpomalCas: 0 });
  h.udalosti.push({ typ: 'padl', sef: e, x: e.x, z: e.z }); return true;
}
