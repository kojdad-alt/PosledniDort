// Co umí hmyz navíc: kousat věže, zamotat je, schovat se za kouli, letět za světlem. Řídí se záznamy v data/hmyz.js.
// Vyřazená věž nestřílí: `mimo` = kolik sekund ještě, `sit` = zamotaná do pavučiny (strhne ji klepnutí).
const DT = 1 / 60;
const blizko = (h, e, dosah, jen = () => true) => { let nej = null, nejD = dosah; for (const v of h.veze) { const d = Math.hypot(v.x - e.x, v.z - e.z); if (d < nejD && jen(v)) { nejD = d; nej = v; } } return nej; };

// ---------- věže ----------
export const mimoProvoz = (v) => v.mimo > 0 || v.sit > 0;
export function vyrad(h, v, cas, kym) { if (v.mimo <= 0) h.udalosti.push({ typ: 'vyrazeno', vez: v, kym }); if (cas >= v.mimo) { v.mimo = cas; v.mimoKym = kym; } }
/** Hráč strhl pavučinu. */
export function ocisti(h, v) { if (!(v.sit > 0)) return false; v.sit = 0; h.udalosti.push({ typ: 'ocisteno', vez: v }); return true; }
export function krokVeze(v) { if (v.mimo > 0) v.mimo -= DT; if (v.sit > 0) v.sit -= DT; }

// ---------- hmyz ----------
/** Stav navíc pro nově vypuštěný hmyz, m = násobek výdrže podle vlny a obtížnosti. */
export function pocatek(T, m) {
  return { vek: 0, stoji: 0, tempo: 1, strop: Infinity, ox: 0, oz: 0, hryze: null, klid: T.hryze ? 0.6 : T.pavucina ? T.pavucina.prvni : 0, siti: 0, laka: null, svetel: 0, koule: T.koule ? T.koule.hp * m : 0, kouleMax: T.koule ? T.koule.hp * m : 0 };
}

/** Koule hovniválu: zastaví rovnou střelu na kohokoli, kdo leze těsně za ní. Shora (toust) ani zblízka nepomůže. */
export function kryt(h, e) {
  if (e.T.let || e.zpet || !h.valci) return null;
  for (const b of h.valci) if (b.koule > 0 && b.zije && !b.zpet && b.cesta === e.cesta && b.d >= e.d && b.d - e.d <= b.T.koule.kryje) return b;
  return null;
}
export function zasahKoule(h, b, dmg) {
  b.koule -= dmg; b.zasah = 0; h.udalosti.push({ typ: 'koule', x: b.x, z: b.z, smer: b.smer });
  if (b.koule <= 0) { b.koule = 0; b.tempo = b.T.koule.bez; h.udalosti.push({ typ: 'kouleRozbita', x: b.x, z: b.z, smer: b.smer }); }
}

/** Kdo dožene kouli, zařadí se za ni a drží krok. Zástup je dobrý cíl pro toustovač a mixér. */
function zastup(h, e) {
  e.strop = Infinity; if (!h.valci?.length || e.T.koule) return; const b = kryt(h, e);
  if (b && b.d - e.d < 1.3 + (e.id % 4) * 0.75) e.strop = b.zmraz > 0 || b.stoji > 0 ? 0 : b.T.rychlost * b.tempo * (1 - b.zpomal);
}
function hryzani(h, e, S) {
  if (e.hryze) {
    if (e.zpet || !h.veze.includes(e.hryze.vez)) { e.hryze = null; return; }
    e.stoji = 0.1; e.hryze.cas -= DT * (e.zmraz > 0 ? 0 : 1 - e.zpomal * 0.6);
    if (e.hryze.cas <= 0) { vyrad(h, e.hryze.vez, S.cas, 'termit'); e.hryze = null; e.klid = S.prestavka; }
  } else if (!e.zpet && (e.klid -= DT) <= 0) {
    const v = blizko(h, e, S.dosah, (v) => !mimoProvoz(v)); if (v) { e.hryze = { vez: v, cas: S.priprava }; h.udalosti.push({ typ: 'hryze', vez: v, x: e.x, z: e.z }); }
  }
}
function predeni(h, e, S) {
  if (e.zpet || e.siti >= S.kolik || e.zmraz > 0 || (e.klid -= DT) > 0) return;
  const v = blizko(h, e, S.dosah, (v) => !mimoProvoz(v)); if (!v) { e.klid = 0.5; return; }
  v.sit = S.drzi; e.siti++; e.klid = S.kazdych; e.stoji = 0.45; h.udalosti.push({ typ: 'pavucina', vez: v, x: e.x, z: e.z });
}
/** Můra zabloudí ke světlu, krouží kolem něj a zhasíná ho. ox/oz = odchylka od letové dráhy. */
function svetlo(h, e, S) {
  if (!e.laka && e.svetel < S.krat) { const v = blizko(h, e, S.dosah, (v) => v.typ === S.vez); if (v) { e.laka = { vez: v, cas: S.cas }; e.svetel++; h.udalosti.push({ typ: 'laka', vez: v, x: e.x, z: e.z }); } }
  if (e.laka && ((e.laka.cas -= DT) <= 0 || !h.veze.includes(e.laka.vez))) e.laka = null;
  if (!e.laka && !e.ox && !e.oz) return;
  const x0 = e.x - e.ox, z0 = e.z - e.oz; let cx = 0, cz = 0;
  if (e.laka) { const v = e.laka.vez, u = e.vek * 2.6 + e.id; e.stoji = 0.05; cx = v.x + Math.sin(u) * 1.5 - x0; cz = v.z + Math.cos(u) * 1.5 - z0; if (Math.hypot(e.x - v.x, e.z - v.z) < 2.4 && e.zmraz <= 0) vyrad(h, v, 0.3, 'mura'); }
  const dx = cx - e.ox, dz = cz - e.oz, d = Math.hypot(dx, dz), k = e.zmraz > 0 ? 0 : e.T.rychlost * 1.7 * (1 - e.zpomal) * DT;
  if (d <= k) { e.ox = cx; e.oz = cz; } else { e.ox += (dx / d) * k; e.oz += (dz / d) * k; }
  if (e.laka && d > 0.01) e.smerL = Math.atan2(dx, dz);
}

/** Jeden krok zvláštních schopností; volá se před posunem po cestě. */
export function krokSchopnosti(h, e) {
  const T = e.T; if (T.koule && !e.vek) h.valci = [...(h.valci ?? []).filter((b) => b.zije && b.koule > 0), e]; e.vek += DT; if (e.stoji > 0) e.stoji -= DT;
  if (T.hryze) hryzani(h, e, T.hryze);
  if (T.pavucina) predeni(h, e, T.pavucina);
  if (T.svetlo) svetlo(h, e, T.svetlo);
  zastup(h, e);
  if (e.koule > 0 && e.zpet) { e.koule = 0; h.udalosti.push({ typ: 'kouleRozbita', x: e.x, z: e.z, smer: e.smer }); }
}
