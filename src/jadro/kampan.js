// Kampaň: pořadí map, odemykání a nejlepší výsledky. Jen pravidla, o uložení se stará main.js.
import { MAPY } from '../data/mapy.js';
import { OBTIZNOST } from './hra.js';

/** Další mapa se odemkne výhrou, nebo když na předchozí přežiješ tolik vln. Obtížnost nerozhoduje. */
export const VLN_K_ODEMCENI = 15;
export const OBTIZNOSTI = Object.keys(OBTIZNOST);

/** Rekordy z první verze neměly `prezito`, jen vlnu, ve které hra skončila. */
const prezito = (r) => r?.prezito ?? (r?.hvezdy ? 25 : Math.max(0, (r?.vlna ?? 0) - 1));

/** Spojí starý rekord s novým výsledkem. Vrátí null, když se nic nezlepšilo. */
export function zlepsi(stary, { vlna = 0, prezito: p = 0, hvezdy = 0 }) {
  const n = { vlna: Math.max(vlna, stary?.vlna ?? 0), prezito: Math.max(p, prezito(stary)), hvezdy: Math.max(hvezdy, stary?.hvezdy ?? 0) };
  return stary && n.vlna === stary.vlna && n.hvezdy === (stary.hvezdy ?? 0) && n.prezito === prezito(stary) ? null : n;
}
export const predchozi = (id) => MAPY[MAPY.findIndex((m) => m.id === id) - 1]?.id ?? null;
export const nasledujici = (id) => { const i = MAPY.findIndex((m) => m.id === id); return i < 0 ? null : MAPY[i + 1]?.id ?? null; };
/** rekord(mapa, obtiznost) vrací uložený rekord nebo null */
export function odemcena(id, rekord) {
  const p = predchozi(id); if (!p) return MAPY.some((m) => m.id === id);
  return OBTIZNOSTI.some((o) => { const r = rekord(p, o); return !!r?.hvezdy || prezito(r) >= VLN_K_ODEMCENI; });
}
