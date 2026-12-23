// Pravidla hry: stavba, vlny, střelba, krádeže drobků. Pevný krok 1/60 s, žádné DOM, stejný průběh při stejných tazích.
import { nahoda } from './matika.js';
import { HMYZ } from '../data/hmyz.js';
import { VEZE, vlastnosti, cenaVylepseni } from '../data/veze.js';
import { slozVlnu, sila, odmena, VLNY } from './vlny.js';
import { prepoctiPosily, pripisPomoc } from './posily.js';
import { krokPasti } from './past.js';
import { noveTriky, krokTriku } from './triky.js';
import { stavSouhry, priZasahu, horeniSouhra, retezSouhra } from './souhry.js';
import { pocatek, krokSchopnosti, krokVeze, mimoProvoz, kryt, zasahKoule } from './schopnosti.js';
import { pocatekSefa, krokSefa, ozivni } from './sefove.js';
export { mimoProvoz, ocisti } from './schopnosti.js';
export { napor, schopnostSefa } from './sefove.js';
import { slozUpravy, krat, navic } from './upravy.js';
import { RECEPTY } from '../data/kucharka.js';

export const DT = 1 / 60;
export const MIRENI = ['prvni', 'posledni', 'silny', 'blizky'];
export const OBTIZNOST = { lehka: { hp: 0.78, cukr: 1.15 }, stredni: { hp: 1, cukr: 1 }, tezka: { hp: 1.28, cukr: 0.92 } };

export function novaHra(mapa, { obtiznost = 'stredni', seminko = 1, cilVln = VLNY.length, vyzva = null, beh = 1, recepty = [], upravy = slozUpravy(recepty.map((id) => RECEPTY[id]?.upravy)) } = {}) {
  const O = OBTIZNOST[obtiznost], drobku = mapa.def.drobku + (upravy.drobku ?? 0);
  return {
    mapa, obtiznost, O, recepty, upravy, r: nahoda(seminko), cas: 0, cukr: Math.round(mapa.def.cukr * O.cukr * (upravy.zacatek ?? 1)) + (upravy.cukr ?? 0), vlna: 0, cilVln, vyzva, beh, stav: 'stavba',
    dort: drobku, drobku, ztraceno: 0, vyhrano: 0, vyplaceno: 0, veze: [], hmyz: [], strely: [], fronta: [], doVlny: 0, dalsiId: 1, udalosti: [], triky: noveTriky(), souhry: {}, stat: { zabito: 0, vydelano: 0, vraceno: 0, med: 0 },
  };
}

// ---------- stavění ----------
export const cenaVeze = (h, typ) => Math.round(VEZE[typ].urovne[0].cena * krat(h, 'cena', typ));
export const cenaDalsi = (h, v, volba) => Math.round(cenaVylepseni(v.typ, v.uroven, volba) * krat(h, 'cena', v.typ) * krat(h, 'vylepseni'));
/** Vlastnosti věže i s tím, co na nich mění kuchařka nebo výzva. */
export function vlastnostiVeze(h, typ, uroven, volba) {
  const v = vlastnosti(typ, uroven, volba), d = krat(h, 'dmg', typ);
  v.dmg *= d; v.dosah *= krat(h, 'dosah', typ); v.rychlost *= krat(h, 'tempo', typ);
  if (v.vcely && d !== 1) v.vcely = { ...v.vcely, dmg: v.vcely.dmg * d };
  if (v.horeni && d !== 1) v.horeni = { ...v.horeni, dps: v.horeni.dps * d };
  if (v.zpomal && h.upravy.zpomalCas) v.zpomal = { ...v.zpomal, cas: v.zpomal.cas * h.upravy.zpomalCas };
  return v;
}
export const povolena = (h, typ) => !h.upravy.veze || h.upravy.veze.includes(typ);
/** Věže patří na volná políčka, pasti na cestu. */
export const mistoPro = (h, typ, s, r) => povolena(h, typ) && (VEZE[typ].cesta ? h.mapa.naCeste(s, r) : h.mapa.volne(s, r));
export const kamStoji = (h, typ, s, r) => { const p = h.mapa.stred(s, r); return VEZE[typ].cesta ? h.mapa.naCestu(p.x, p.z) : { ...p, smer: Math.PI }; };
export const muzuStavet = (h, typ, s, r) => mistoPro(h, typ, s, r) && h.cukr >= cenaVeze(h, typ) && !h.veze.some((v) => v.s === s && v.r === r);
export function postav(h, typ, s, r) {
  if (h.stav === 'konec' || !muzuStavet(h, typ, s, r)) return null;
  const cena = cenaVeze(h, typ), p = kamStoji(h, typ, s, r);
  const v = { id: h.dalsiId++, typ, s, r, x: p.x, z: p.z, uroven: 0, volba: null, v: vlastnostiVeze(h, typ, 0), nabito: 0, smer: p.smer, cil: 0, mireni: 'prvni', stalo: cena, dmg: 0, zabito: 0, vystrel: 9, posila: null, pomoc: 0, zasoba: VEZE[typ].urovne[0].zasoba ?? 0, vceli: 0, mimo: 0, mimoKym: '', sit: 0 };
  h.cukr -= cena; h.veze.push(v); prepoctiPosily(h); h.udalosti.push({ typ: 'postaveno', vez: v });
  return v;
}
export function vylepsi(h, v, volba = null) {
  const cena = cenaDalsi(h, v, volba);
  if (h.stav === 'konec' || h.cukr < cena) return false;
  h.cukr -= cena; v.stalo += cena; v.uroven++; v.volba = v.uroven === 3 ? volba : null; prepoctiPosily(h);
  h.udalosti.push({ typ: 'vylepseno', vez: v });
  return true;
}
export const vykup = (h, v) => Math.floor(v.stalo * (0.7 + navic(h, 'vykup')) + 1e-6);
export function prodej(h, v) {
  const i = h.veze.indexOf(v); if (i < 0) return 0;
  h.veze.splice(i, 1); prepoctiPosily(h); const c = vykup(h, v), p = (h.stat.prodane ??= {})[v.typ] ??= { dmg: 0, zabito: 0, kusu: 0 }; p.dmg += v.dmg + v.pomoc; p.zabito += v.zabito; p.kusu++; h.cukr += c; h.udalosti.push({ typ: 'prodano', vez: v, cena: c }); return c;
}

// ---------- vlny ----------
/** Co přileze v téhle hře ve vlně `cislo`: [druh, počet, rozestup, zpoždění]. */
export function slozeni(h, cislo) {
  const { pocet = 1, poradi } = h.upravy, v = slozVlnu(poradi?.[cislo - 1] ?? cislo, h.mapa.def.vlny);
  return pocet === 1 ? v : v.map(([druh, n, roz, zp]) => (HMYZ[druh].sef ? [druh, n, roz, zp] : [druh, Math.max(1, Math.round(n * pocet)), roz / pocet, zp]));
}
/** Spustí další vlnu. Kdo ji pustí dřív, než dolezla předchozí, dostane cukr navíc. */
export function pustVlnu(h) {
  if (h.stav === 'konec' || h.fronta.length) return false;
  const brzy = h.hmyz.length > 0 ? Math.round(Math.min(60, 10 + h.vlna * 2) * krat(h, 'brzy')) : 0;
  if (brzy) { h.cukr += brzy; }
  h.vlna++; h.stav = 'vlna';
  const n = h.mapa.cesty.length;
  slozeni(h, h.vlna).forEach(([druh, pocet, rozestup, zpozdeni], g) => { for (let i = 0; i < pocet; i++) h.fronta.push({ cas: h.cas + zpozdeni + i * rozestup, druh, cesta: (g + i) % n, vlna: h.vlna }); });
  h.fronta.sort((a, b) => a.cas - b.cas);
  h.udalosti.push({ typ: 'vlna', cislo: h.vlna, brzy });
  return true;
}
/** Pustí na stůl jeden kus hmyzu, d = kolik už má z cesty za sebou. */
export function vypust(h, druh, cesta, vlna, d = 0) {
  const T = HMYZ[druh], m = sila(vlna) * h.O.hp * (h.mapa.def.odolnost ?? 1) * krat(h, 'hp') * (T.sef ? krat(h, 'hpSef') : 1), hp = T.hp * m;
  const e = { id: h.dalsiId++, druh, T, cesta, vlna, d, x: 0, z: 0, smer: 0, hp, max: hp, stit: (T.stit ?? 0) * m, stitMax: (T.stit ?? 0) * m, zpomal: 0, zpomalCas: 0, zmraz: 0, hori: 0, horiCas: 0, horiOd: 0, zran: 1, zranCas: 0, lep: 0, lepil: 0, medCas: 0, mekky: 0, mokry: 0, ...stavSouhry(), nese: 0, zpet: false, faze: h.r() * 6.28, bok: (h.r() - 0.5) * 1.1, zasah: 9, bezStitu: 0, spech: krat(h, 'rychlost'), sDrobkem: 0.85 * krat(h, 'zlodej'), zije: true, ...pocatek(T, m), ...pocatekSefa(T) };
  misto(h, e); h.hmyz.push(e); if (T.sef) h.udalosti.push({ typ: 'sef', sef: e }); return e;
}
function misto(h, e) {
  h.mapa.kde(e.cesta, e.d, e.T.let, e);
  const nx = Math.cos(e.smer), nz = -Math.sin(e.smer); e.x += nx * e.bok + e.ox; e.z += nz * e.bok + e.oz;
  if (e.zpet) e.smer += Math.PI;
  if (e.laka) e.smer = e.smerL ?? e.smer;
}

// ---------- zásahy ----------
function zran(h, e, dmg, vez, v = {}) {
  if (!e.zije || e.nezran > 0) return;
  if (vez) { dmg *= priZasahu(h, e, vez, v, dmg, zran); if (!e.zije) return; }
  let x = dmg * e.zran;
  if (!v.prubojnost && e.mekky <= 0) x = Math.max(x * 0.25, x - e.brneni * (1 + (e.vlna - 1) * 0.05));
  e.zasah = 0; e.bezStitu = 0;
  const pred = e.hp + e.stit;
  if (e.stit > 0) { const s = Math.min(e.stit, x); e.stit -= s; x -= s; if (e.stit <= 0) h.udalosti.push({ typ: 'stit', x: e.x, z: e.z }); }
  e.hp -= x;
  if (vez) { const dano = pred - Math.max(0, e.hp) - e.stit; vez.dmg += dano; pripisPomoc(vez, dano); }
  if (e.hp <= 0) return zabij(h, e, vez);
  if (v.zpomal && v.zpomal.sila >= e.zpomal) { const k = e.T.sef ? 0.5 : 1; e.zpomal = v.zpomal.sila * k; e.zpomalCas = v.zpomal.cas; }
  if (v.zmraz && !e.T.sef && h.r() < v.zmraz.sance) e.zmraz = v.zmraz.cas;
  if (v.horeni) { const H = horeniSouhra(h, e, v.horeni); if (H.dps >= e.hori) { e.hori = H.dps; e.horiCas = H.cas; e.horiOd = vez; } }
  if (v.zranitelnost) { e.zran = v.zranitelnost.nasobek; e.zranCas = v.zranitelnost.cas; }
  if (v.odhod && !e.T.let && !e.T.sef) e.d = Math.max(0, e.d + (e.zpet ? 1 : -1) * v.odhod * 0.25);
}
function zabij(h, e, vez) {
  if (ozivni(h, e)) return;
  e.zije = false; h.stat.zabito++; if (vez) vez.zabito++;
  let o = Math.max(1, Math.round(e.T.odmena * odmena(e.vlna) * h.O.cukr * krat(h, 'odmena')));
  if (h.upravy.med) { h.stat.med += o * h.upravy.med; const cely = Math.floor(h.stat.med); h.stat.med -= cely; o += cely; } // pár procent z drobných by se zaokrouhlením ztratilo, proto se střádá
  h.cukr += o; h.stat.vydelano += o;
  h.udalosti.push({ typ: 'smrt', druh: e.druh, vez: vez ? vez.typ : null, x: e.x, z: e.z, let: !!e.T.let, odmena: o, sef: !!e.T.sef });
  if (e.nese) { h.dort += e.nese; h.stat.vraceno += e.nese; h.udalosti.push({ typ: 'vraceno', x: e.x, z: e.z, kolik: e.nese }); }
  if (e.T.rozpad) { const [druh, n] = e.T.rozpad; for (let i = 0; i < n; i++) { const c = vypust(h, druh, e.cesta, e.vlna, Math.max(0, e.d + (i - 1) * 0.6)); c.zpet = false; } }
}
const plati = (v, e) => e.zije && (v.na === 'vse' || (v.na === 'vzduch') === !!e.T.let);
function plocha(h, x, z, r, dmg, vez, v, let_) {
  for (const e of h.hmyz) if (plati(v, e) && (let_ === undefined || !!e.T.let === let_)) { const d = Math.hypot(e.x - x, e.z - z) - e.T.vel * 0.4; if (d < r) zran(h, e, dmg * (1 - 0.45 * Math.max(0, d / r)), vez, v); }
}

function najdiCil(h, t, v = t.v) {
  let nej = null, nejS = -Infinity;
  for (const e of h.hmyz) {
    if (!plati(v, e)) continue;
    const d = Math.hypot(e.x - t.x, e.z - t.z); if (d > v.dosah + e.T.vel * 0.4 || d < (v.min ?? 0)) continue;
    const L = h.mapa.delka(e.cesta, e.T.let), postup = e.zpet ? 2 - e.d / L : e.d / L; // zloději s drobkem mají přednost
    const s = t.mireni === 'prvni' ? postup : t.mireni === 'posledni' ? -postup : t.mireni === 'silny' ? e.hp + e.stit : -d;
    if (s > nejS) { nejS = s; nej = e; }
  }
  return nej;
}

function strilej(h, t) {
  const v = t.v; krokVeze(t);
  const mimo = mimoProvoz(t); if (v.druh === 'podpora' && mimo !== !!t.vypnuta) { t.vypnuta = mimo; prepoctiPosily(h); } // vyřazená lednička nechladí
  if (mimo) { t.cil = 0; t.vystrel += DT; return; }
  if (v.druh === 'podpora') { t.cil = h.stav === 'vlna' ? 1 : 0; return; }
  t.nabito += DT * v.rychlost; t.vystrel += DT;
  if (v.druh === 'past') return krokPasti(h, t, { zran, najdiCil });
  if (v.druh === 'kolem') {
    const nekdo = h.hmyz.some((e) => plati(v, e) && Math.hypot(e.x - t.x, e.z - t.z) < v.dosah + e.T.vel * 0.4);
    t.cil = nekdo ? 1 : 0; if (!nekdo) { t.nabito = Math.min(1, t.nabito); return; }
    while (t.nabito >= 1) { t.nabito -= 1; t.vystrel = 0; for (const e of [...h.hmyz]) if (plati(v, e) && Math.hypot(e.x - t.x, e.z - t.z) < v.dosah + e.T.vel * 0.4) zran(h, e, v.dmg, t, v); }
    return;
  }
  const prvni = najdiCil(h, t); t.cil = prvni ? prvni.id : 0;
  if (!prvni) { t.nabito = Math.min(1, t.nabito); return; }
  t.smer = Math.atan2(prvni.x - t.x, prvni.z - t.z);
  while (t.nabito >= 1) {
    t.nabito -= 1; t.vystrel = 0;
    if (v.druh === 'plamen') {
      for (const e of [...h.hmyz]) { if (!plati(v, e)) continue; const dx = e.x - t.x, dz = e.z - t.z, d = Math.hypot(dx, dz); if (d < v.dosah + e.T.vel * 0.4 && (d < 1.2 || Math.abs(Math.atan2(Math.sin(Math.atan2(dx, dz) - t.smer), Math.cos(Math.atan2(dx, dz) - t.smer))) < v.sirka / 2)) zran(h, e, v.dmg, t, v); }
      continue;
    }
    h.udalosti.push({ typ: 'vystrel', vez: t });
    const cile = v.naJednoho ? rozdel(h, t, prvni) : null;
    for (let k = 0; k < (cile?.length ?? v.salva ?? 1); k++) {
      const c = cile ? cile[k] : prvni, s = { id: h.dalsiId++, vez: t, v, druh: v.druh, x: t.x, z: t.z, x0: t.x, z0: t.z, t: -k * (cile ? 0.04 : 0.16), cil: c, cx: c.x, cz: c.z, zije: true, naVzduch: !!c.T.let };
      if (v.druh === 'oblouk') { // předpověď, kde hmyz bude při dopadu
        const p = { x: 0, z: 0, smer: 0 }, rych = rychlostHmyzu(c) * (v.let + k * 0.16) * (c.zpet ? -1 : 1); h.mapa.kde(c.cesta, c.d + rych, c.T.let, p); s.cx = p.x + (k ? (h.r() - 0.5) * 1.6 : 0); s.cz = p.z + (k ? (h.r() - 0.5) * 1.6 : 0);
      }
      h.strely.push(s);
    }
  }
}
/** Popkorn: salva se rozdělí mezi všechny v dosahu, na jednoho nejvýš v.naJednoho kousků. */
function rozdel(h, t, prvni) {
  const v = t.v, dalsi = h.hmyz.filter((e) => e !== prvni && plati(v, e) && Math.hypot(e.x - t.x, e.z - t.z) <= v.dosah + e.T.vel * 0.4), kam = [prvni, ...dalsi].slice(0, v.salva), o = [];
  for (let k = 0; k < v.naJednoho; k++) for (const e of kam) if (o.length < v.salva) o.push(e);
  return o;
}
export const rychlostHmyzu = (e) => (e.zmraz > 0 || e.lep > 0 || e.stoji > 0 ? 0 : Math.min(e.strop, e.T.rychlost * e.tempo * (e.hbity > 0 ? e.hbitost : 1) * (1 - e.zpomal) * e.spech * (e.nese ? e.sDrobkem : 1)));

function letStrely(h, s) {
  s.t += DT; if (s.t < 0) return;
  if (s.druh === 'oblouk') { if (s.t >= s.v.let) { s.zije = false; plocha(h, s.cx, s.cz, s.v.plocha, s.v.dmg, s.vez, s.v); h.udalosti.push({ typ: 'dopad', x: s.cx, z: s.cz, vez: s.vez.typ, r: s.v.plocha }); } return; }
  if (s.cil.zije) { s.cx = s.cil.x; s.cz = s.cil.z; }
  const dx = s.cx - s.x, dz = s.cz - s.z, d = Math.hypot(dx, dz), k = s.v.strela * DT;
  if (d > k) { s.x += (dx / d) * k; s.z += (dz / d) * k; return; }
  s.zije = false; s.x = s.cx; s.z = s.cz;
  const b = !s.v.prubojnost && !s.naVzduch && s.cil.zije ? kryt(h, s.cil) : null; if (b) return zasahKoule(h, b, s.v.dmg);
  h.udalosti.push({ typ: 'zasah', x: s.cx, z: s.cz, vez: s.vez.typ, let: s.naVzduch });
  if (s.v.plocha) { plocha(h, s.cx, s.cz, s.v.plocha, s.v.dmg, s.vez, s.v, s.naVzduch); return; }
  if (s.cil.zije) zran(h, s.cil, s.v.dmg, s.vez, s.v);
}
function retez(h, t, od, n, dmg) { // elektrická plácačka: výboj přeskakuje na nejbližší další mouchy
  const uz = new Set([od.id]); let a = od, slabne; [n, slabne] = retezSouhra(h, od, n, 0.75);
  for (let i = 0; i < n; i++) { let nej = null, nejD = 5; for (const e of h.hmyz) if (plati(t.v, e) && !uz.has(e.id)) { const d = Math.hypot(e.x - a.x, e.z - a.z); if (d < nejD) { nejD = d; nej = e; } } if (!nej) return; uz.add(nej.id); h.udalosti.push({ typ: 'blesk', x: a.x, z: a.z, x2: nej.x, z2: nej.z }); dmg *= slabne; zran(h, nej, dmg, t, {}); a = nej; }
}

// ---------- krok ----------
export function krok(h) {
  if (h.stav === 'konec') return h;
  h.cas += DT;
  while (h.fronta.length && h.fronta[0].cas <= h.cas) { const f = h.fronta.shift(); vypust(h, f.druh, f.cesta, f.vlna); }
  for (const e of h.hmyz) {
    if (!e.zije) continue;
    if (e.horiCas > 0) { e.horiCas -= DT; const x = e.hori * DT * e.zran; if (e.horiOd) e.horiOd.dmg += Math.min(e.hp, x); e.hp -= x; if (e.horiCas <= 0) e.hori = 0; if (e.hp <= 0) { zabij(h, e, e.horiOd); continue; } }
    e.zpomalCas -= DT; if (e.zpomalCas <= 0) e.zpomal = 0; e.zmraz -= DT; e.lep -= DT; e.medCas -= DT; e.mekky -= DT; e.mokry -= DT; e.pepr -= DT; e.kychl -= DT; e.koktejl -= DT; e.zranCas -= DT; if (e.zranCas <= 0) e.zran = 1; e.zasah += DT; e.bezStitu += DT;
    if (e.stitMax && e.bezStitu > 3 && e.stit < e.stitMax) e.stit = Math.min(e.stitMax, e.stit + e.stitMax * 0.4 * DT);
    krokSchopnosti(h, e); krokSefa(h, e, vypust); const k = rychlostHmyzu(e) * DT;
    e.d += e.zpet ? -k : k; e.faze += k * 5;
    if (!e.zpet && e.d >= h.mapa.delka(e.cesta, e.T.let)) {
      e.zpet = true;
      if (h.upravy.poklop && h.poklop !== h.vlna) { h.poklop = h.vlna; h.udalosti.push({ typ: 'poklop', x: e.x, z: e.z }); }
      else { e.nese = Math.min(e.T.bere, h.dort); h.dort -= e.nese; h.udalosti.push({ typ: 'kradez', x: e.x, z: e.z, kolik: e.nese }); }
    } else if (e.zpet && e.d <= 0) { e.zije = false; h.ztraceno += e.nese; h.udalosti.push({ typ: 'utek', x: e.x, z: e.z, kolik: e.nese }); continue; }
    misto(h, e);
  }
  krokTriku(h, { zran, plocha });
  for (const t of h.veze) strilej(h, t);
  for (const s of h.strely) { const byl = s.cil.zije; letStrely(h, s); if (!s.zije && s.v.retez && byl) retez(h, s.vez, s.cil, s.v.retez, s.v.dmg); }
  if (h.strely.length) h.strely = h.strely.filter((s) => s.zije);
  if (h.hmyz.length) h.hmyz = h.hmyz.filter((e) => e.zije);
  if (h.ztraceno >= h.drobku) { h.stav = 'konec'; h.udalosti.push({ typ: 'prohra' }); return h; }
  if (h.stav === 'vlna' && !h.fronta.length && !h.hmyz.length) {
    h.stav = 'stavba';
    const bonus = Math.round((20 + h.vlna * 5) * h.O.cukr * krat(h, 'bonusVlny')); h.cukr += bonus;
    if (h.upravy.dopecene && h.vlna % h.upravy.dopecene === 0 && h.ztraceno > 0) { h.ztraceno--; h.dort++; h.udalosti.push({ typ: 'dopeceno' }); }
    h.udalosti.push({ typ: 'vlnaHotova', cislo: h.vlna, bonus });
    if (h.vlna === h.cilVln) { h.vyhrano = hvezdy(h); h.udalosti.push({ typ: 'vyhra', hvezdy: h.vyhrano }); }
  }
  return h;
}
export const hvezdy = (h) => (h.ztraceno === 0 ? 3 : h.ztraceno <= h.drobku * 0.35 ? 2 : 1);
