// Radost z povedených věcí: drobky letící zpátky na dort, dopad nové věže a otočka při vylepšení.
import * as T from '../../vendor/three.min.js';
import { lakBarvy } from './tvary.js';
import { drobekTvar } from './hmyz3d.js';
import { hladce } from '../jadro/matika.js';

export const BARVA_UROVNE = [0xffffff, 0x7ee08a, 0x4fb3ff, 0xffc53d];
const NEJVIC = 24, VYSKA_DORTU = 2.15;

export function vytvorRadost(scena, efekty) {
  const m = new T.InstancedMesh(drobekTvar(), lakBarvy({ roughness: 0.5 }), NEJVIC), o = new T.Object3D(); m.frustumCulled = false; m.castShadow = true; m.count = 0; scena.add(m);
  let letci = [], pohyby = [];
  /** Věž se hýbe celá i s podtáckem; co se nestihne dohrát, skončí rovnou na svém místě. */
  const pohyb = (koren, delka, krok, konec) => { pohyby = pohyby.filter((p) => p.koren !== koren || (p.krok(1), false)); krok(0); pohyby.push({ koren, t: 0, delka, krok, konec }); };
  return {
    /** Kolik drobků je teprve ve vzduchu (dort je ukáže, až když dopadnou). */
    get naCeste() { return letci.reduce((s, l) => s + l.kolik, 0); },
    drobky(x, y, z, cil, kolik, dopad) {
      const n = Math.min(5, kolik), d = Math.hypot(cil.x - x, cil.z - z);
      for (let i = 0; i < n; i++) { const u = Math.random() * 6.28, r = Math.random() * 1.1; letci.push({ x, y, z, cx: cil.x + Math.sin(u) * r, cz: cil.z + Math.cos(u) * r, t: -i * 0.1, delka: 0.5 + d * 0.017, vys: 2.4 + d * 0.1, bok: (Math.random() - 0.5) * 2.4, toc: 4 + Math.random() * 5, kolik: i ? 1 : kolik - n + 1, stopa: 0, dopad }); }
    },
    pad(koren, dopad) { pohyb(koren, 0.19, (t) => { koren.position.y = 3.1 * (1 - t * t); }, dopad); },
    otocka(koren, uroven, konec) {
      const b = BARVA_UROVNE[uroven] ?? BARVA_UROVNE[3], { x, z } = koren.position;
      pohyb(koren, 0.46, (t) => {
        koren.position.y = Math.sin(t * Math.PI) * 0.95; koren.rotation.y = t >= 1 ? 0 : hladce(0, 1, t) * 6.2832; if (t <= 0 || t >= 1) return;
        for (const s of [0, 3.14]) efekty.jiskry(x + Math.sin(t * 11 + s) * 1.15, 0.2 + t * 2.3, z + Math.cos(t * 11 + s) * 1.15, b, 1, 0.8);
      }, () => { efekty.prstenec(x, z, b, 10, 5); efekty.kruh(x, z, 2.2, b); efekty.jiskry(x, 1, z, b, uroven > 2 ? 30 : 14, uroven > 2 ? 11 : 7); konec?.(); });
    },
    krok(dt) {
      for (const p of [...pohyby]) { p.t = Math.min(1, p.t + dt / p.delka); p.krok(p.t); if (p.t >= 1) { pohyby.splice(pohyby.indexOf(p), 1); p.konec?.(); } }
      let i = 0;
      for (const l of [...letci]) {
        l.t += dt / l.delka; if (l.t >= 1) { letci.splice(letci.indexOf(l), 1); l.dopad?.(l.cx, VYSKA_DORTU, l.cz, l.kolik); continue; } if (l.t < 0 || i >= NEJVIC) continue;
        const u = hladce(0, 1, l.t) * 0.35 + l.t * 0.65, s = Math.sin(u * Math.PI), dx = l.cx - l.x, dz = l.cz - l.z, d = Math.hypot(dx, dz) || 1;
        o.position.set(l.x + dx * u + (dz / d) * l.bok * s, l.y + (VYSKA_DORTU - l.y) * u + s * l.vys, l.z + dz * u - (dx / d) * l.bok * s); o.rotation.set(l.t * l.toc, l.t * l.toc * 1.3, 0); o.scale.setScalar(1.05 + s * 0.55); o.updateMatrix(); m.setMatrixAt(i++, o.matrix);
        l.stopa += dt; if (l.stopa > 0.035) { l.stopa = 0; efekty.jiskry(o.position.x, o.position.y, o.position.z, Math.random() < 0.5 ? 0x9bf0b0 : 0xffe08a, 1, 0.7); }
      }
      m.count = i; m.visible = i > 0; m.instanceMatrix.needsUpdate = true;
    },
    smaz() { letci = []; pohyby = []; },
  };
}
