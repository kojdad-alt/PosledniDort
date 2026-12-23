// Kuchařka: tři kapitoly po šesti receptech. `rada` 0–2 je hloubka v kapitole, další řada se otevře, když umíš aspoň jeden recept z předchozí.
// `upravy` jsou drobné trvalé změny pravidel, co který klíč dělá je v src/jadro/upravy.js. Názvy a popisy: k_<id> a kp_<id> v textech.
export const CENA_RADY = [1, 3, 5];
export const KUCHARKA = [
  { id: 'nadobi', recepty: [
    { id: 'mlynek', rada: 0, upravy: { 'cena.peprenka': 0.85 } },
    { id: 'prodluzka', rada: 0, upravy: { 'cena.toustovac': 0.92, 'cena.mixer': 0.92 } },
    { id: 'brousek', rada: 1, upravy: { 'dmg.mixer': 1.08, 'dmg.placacka': 1.08 } },
    { id: 'tristka', rada: 1, upravy: { zpomalCas: 1.2 } },
    { id: 'lesk', rada: 2, upravy: { dmg: 1.05 } },
    { id: 'stolicka', rada: 2, upravy: { dosah: 1.04 } },
  ] },
  { id: 'spiz', recepty: [
    { id: 'cukrenka', rada: 0, upravy: { cukr: 30 } },
    { id: 'lahve', rada: 0, upravy: { vykup: 0.1 } },
    { id: 'sirup', rada: 1, upravy: { bonusVlny: 1.2 } },
    { id: 'budik', rada: 1, upravy: { brzy: 1.5 } },
    { id: 'med', rada: 2, upravy: { med: 0.05 } },
    { id: 'letak', rada: 2, upravy: { vylepseni: 0.95 } },
  ] },
  { id: 'dort', recepty: [
    { id: 'poleva_l', rada: 0, upravy: { zlodej: 0.92 } },
    { id: 'kousek', rada: 0, upravy: { drobku: 2 } },
    { id: 'ubrus', rada: 1, upravy: { rychlost: 0.97 } },
    { id: 'korpus', rada: 1, upravy: { dopecene: 5 } },
    { id: 'mandle', rada: 2, upravy: { hpSef: 0.92 } },
    { id: 'poklop', rada: 2, upravy: { poklop: 1 } },
  ] },
];
export const RECEPTY = Object.fromEntries(KUCHARKA.flatMap((k) => k.recepty.map((r) => [r.id, { ...r, kapitola: k.id, cena: CENA_RADY[r.rada] }])));
