// Úspěchy: cíl a z čeho se počítá postup. `kolik` čte počítadla hráče (viz zapocti v src/jadro/uspechy.js). Názvy a popisy: u_<id> a up_<id> v textech.
// ikona = klíč z src/ui/ikony.js, nebo jméno věže (pak se použije její obrázek). Každý úspěch je za jednu hvězdu do kuchařky.
import { SOUHRY } from './souhry.js';
import { MAPY } from './mapy.js';

const p = (klic) => (c) => c[klic] ?? 0, ruznych = (zacatek) => (c) => Object.keys(c).filter((k) => k.startsWith(zacatek)).length;
export const USPECHY = [
  { id: 'vratteto', cil: 1, ikona: 'kousek', kolik: p('vraceno') },
  { id: 'nalezy', cil: 100, ikona: 'lupa', kolik: p('vraceno') },
  { id: 'uklid', cil: 100, ikona: 'koste', kolik: p('zabito') },
  { id: 'velkyuklid', cil: 2000, ikona: 'kybl', kolik: p('zabito') },
  { id: 'gruntovani', cil: 15000, ikona: 'lesk', kolik: p('zabito') },
  { id: 'pepr', cil: 500, ikona: 'peprenka', kolik: p('zabil.peprenka') },
  { id: 'pohar', cil: 200, ikona: 'zmrzlina', kolik: p('zabil.zmrzlina') },
  { id: 'dozlatova', cil: 500, ikona: 'toustovac', kolik: p('zabil.toustovac') },
  { id: 'smoothie', cil: 500, ikona: 'mixer', kolik: p('zabil.mixer') },
  { id: 'flambovani', cil: 500, ikona: 'horak', kolik: p('zabil.horak') },
  { id: 'plac', cil: 300, ikona: 'placacka', kolik: p('zabil.placacka') },
  { id: 'kelimek', cil: 300, ikona: 'popkorn', kolik: p('zabil.popkorn') },
  { id: 'lepidlo', cil: 200, ikona: 'med', kolik: p('lep') },
  { id: 'trikar', cil: 40, ikona: 'varecka', kolik: p('triky') },
  { id: 'sehrani', cil: Object.keys(SOUHRY).length, ikona: 'souhra', kolik: ruznych('souhra.') },
  { id: 'hnizdo', cil: 10, ikona: 'srsen', kolik: p('hmyz.srsen') },
  { id: 'kral', cil: 10, ikona: 'mandle', kolik: p('hmyz.rohac') },
  { id: 'sefkuchar', cil: 12, ikona: 'cepice', kolik: ruznych('spec.') },
  { id: 'plnystul', cil: 20, ikona: 'ubrus', kolik: p('maxVezi') },
  { id: 'cukrovka', cil: 1500, ikona: 'cukrenka', kolik: p('maxCukr') },
  { id: 'nedockavec', cil: 30, ikona: 'budik', kolik: p('brzy') },
  { id: 'malo', cil: 1, ikona: 'stolicka', kolik: p('malo') },
  { id: 'svacinka', cil: 1, ikona: 'korpus', kolik: p('vyhra.lehka') },
  { id: 'oslava', cil: 1, ikona: 'hvezda', kolik: p('vyhra.stredni') },
  { id: 'hostina', cil: 1, ikona: 'poklop', kolik: p('vyhra.tezka') },
  { id: 'cestovatel', cil: MAPY.length, ikona: 'mapa', kolik: ruznych('mapa.') },
  { id: 'cisty', cil: 1, ikona: 'poleva_l', kolik: p('cista') },
  { id: 'bezkonce', cil: 35, ikona: 'nekonecno', kolik: p('maxVlna') },
  { id: 'ucen', cil: 6, ikona: 'kniha', kolik: (c, postup) => postup.recepty.length },
  { id: 'dennimenu', cil: 1, ikona: 'kalendar', kolik: p('vyzev') },
  { id: 'tyden', cil: 7, ikona: 'svicky', kolik: p('vyzev') },
  { id: 'stamgast', cil: 10, ikona: 'hrnek', kolik: p('her') },
];
