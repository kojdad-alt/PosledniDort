// Kvalita obrazu: hustota bodů a stíny. „auto“ začne podle zařízení a ubírá, když hra nestíhá.
const STUPNE = { nizka: { hustota: 1, stiny: 0 }, stredni: { hustota: 1.5, stiny: 1024 }, vysoka: { hustota: 2, stiny: 2048 } };

export function vytvorKvalitu(naZmenu) {
  const dotyk = matchMedia('(pointer: coarse)').matches; let volba = 'auto', hustota = 1, stiny = 2048, koren = null, mereno = 0, snimku = 0;
  function pouzij() {
    koren?.traverse((o) => { if (!o.isDirectionalLight) return; o.castShadow = stiny > 0; if (stiny && o.shadow.mapSize.x !== stiny) { o.shadow.mapSize.set(stiny, stiny); o.shadow.map?.dispose(); o.shadow.map = null; } });
    naZmenu();
  }
  return {
    get hustota() { return hustota; }, get stiny() { return stiny; },
    nastav(k) { volba = STUPNE[k] ? k : 'auto'; const s = STUPNE[k] ?? { hustota: dotyk ? 1.5 : 2, stiny: dotyk ? 1024 : 2048 }; hustota = Math.min(devicePixelRatio || 1, s.hustota); stiny = s.stiny; mereno = snimku = 0; pouzij(); },
    /** Nový stůl má nová světla. */
    stul(k) { koren = k; pouzij(); },
    snimek(dt) {
      mereno += dt; snimku++; if (mereno < 2.5) return; const fps = snimku / mereno; mereno = snimku = 0; if (volba !== 'auto' || fps >= 40) return;
      if (hustota > 0.75) hustota = Math.max(0.75, hustota * 0.8); else if (stiny) stiny = stiny > 1024 ? 1024 : 0; else return; pouzij();
    },
  };
}
