// Závěr hry: po výhře konfety, ohňostroj a poskakující nádobí kolem dortu, po prohře chvilka ticha nad prázdným talířem.
import * as T from '../../vendor/three.min.js';
import { Castice } from './castice.js';

const BARVY = [0xffd23d, 0xff6b9a, 0x7fd4ff, 0x8fe07a, 0xffffff, 0xe5484d];
export function vytvorOslavu(scena, efekty, zvuk) {
  let konf = null, zbyva = 0, vyhra = false, hotovo = null, dalsi = 0, skok = 0, dosyp = 0; const R = () => Math.random() - 0.5;
  function vystrel(mapa) {
    const x = mapa.dort.x * 0.5 + R() * mapa.W * 1.1, z = R() * mapa.H * 1.2 - 2, b = BARVY[(Math.random() * BARVY.length) | 0]; efekty.ohnostroj(x, 5, z, b); zvuk.bouchacka(x);
  }
  return {
    get bezi() { return zbyva > 0; }, get vyhra() { return vyhra; },
    zacni(jakaVyhra, klid, konec) { vyhra = jakaVyhra; hotovo = konec; zbyva = vyhra ? (klid ? 1.4 : 4.2) : 1.5; dalsi = 0.15; skok = 0; dosyp = vyhra && !klid ? 200 : 0; if (dosyp) konf ??= new Castice(scena, 220, new T.BoxGeometry(0.34, 0.03, 0.2), new T.MeshStandardMaterial({ roughness: 0.7 })); },
    preskoc() { if (zbyva > 0) zbyva = 0.001; },
    krok(dt, mapa, veze, klid) {
      if (konf) konf.krok(dt); if (zbyva <= 0) return;
      zbyva -= dt;
      if (vyhra && !klid) {
        for (let i = 0; i < 2 && dosyp > 0; i++, dosyp--) konf.pust({ x: R() * mapa.W * 2, y: 8 + Math.random() * 5, z: R() * mapa.H * 2, vx: R() * 2, vy: -1 - Math.random() * 2, vz: R() * 2, zije: 3 + Math.random() * 1.6, v0: 1, v1: 0.8, g: 2.2, barva: BARVY[(Math.random() * BARVY.length) | 0] });
        dalsi -= dt; if (dalsi <= 0 && zbyva > 0.5) { dalsi = 0.34 + Math.random() * 0.2; vystrel(mapa); }
        skok += dt; if (skok > 0.09 && veze.length) { skok = 0; veze[(Math.random() * veze.length) | 0].skoc(); }
      }
      if (zbyva <= 0) { const f = hotovo; hotovo = null; f?.(); }
    },
    smaz() { zbyva = 0; hotovo = null; konf?.smaz(); },
  };
}
