// Triky na stole: váleček, rozlité mléko a vařečka, k tomu náhled, kam dopadnou. Jen čte h.triky.
import * as T from '../../vendor/three.min.js';
import { sit, slij, kv, val, kou, kuz, soustruh } from './tvary.js';
import { TRIKY } from '../data/triky.js';
import { omez, hladce } from '../jadro/matika.js';

const DREVO = 0xd79a5b, DREVO2 = 0xb5713c, BILA = 0xfdfcf6, MODRA = 0x1f4e8c;
const PLNO = 0xffffff;

/** Váleček leží napříč cestou (osa x), kutálí se kolem ní. */
const valecek = () => sit([[val(0.52, 0.52, 1.9, 16), DREVO, 0, 0, 0, 0, 0, Math.PI / 2], ...[-0.7, 0, 0.7].map((x) => [val(0.53, 0.53, 0.07, 16), DREVO2, x, 0, 0, 0, 0, Math.PI / 2]), ...[-1, 1].flatMap((s) => [[val(0.12, 0.12, 0.24, 8), 0x8e9aab, s * 1.05, 0, 0, 0, 0, Math.PI / 2], [val(0.2, 0.16, 0.5, 10), 0xe5484d, s * 1.38, 0, 0, 0, 0, s * Math.PI / 2], [kou(0.19, 1), 0xe5484d, s * 1.64, 0, 0]]), ...[0.4, 2.5, 4.6].map((a, i) => [kv(0.5, 0.04, 0.14), 0xf6e3c0, -0.4 + i * 0.4, Math.cos(a) * 0.51, Math.sin(a) * 0.51, a])]);
const varecka = () => sit([[kou(0.62, 2), DREVO, 0, 0, 0, 0, 0, 0, 1, 0.2, 1.35], [kou(0.44, 2), DREVO2, 0, 0.07, 0, 0, 0, 0, 1, 0.16, 1.35], [val(0.13, 0.11, 3, 8), DREVO, 0, 0.02, 2.1, Math.PI / 2], [kou(0.17, 1), 0xe5484d, 0, 0.02, 3.6]]);
const lalok = (n, r, seed) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283 + seed, v = 0.2 + ((i * 37 + seed * 10) % 10) / 60; return [val(v, v * 1.04, 0.05, 14), PLNO, Math.sin(a) * r, 0, Math.cos(a) * r]; });
const mleko = () => { const m = new T.Mesh(slij([[val(0.86, 0.9, 0.055, 30), PLNO], ...lalok(9, 0.8, 0.3), ...[[1.12, 0.35], [-1.02, -0.6], [0.3, -1.14]].map(([x, z]) => [val(0.08, 0.08, 0.05, 10), PLNO, x, 0, z])]), new T.MeshStandardMaterial({ color: 0xfbfdff, transparent: true, opacity: 0.93, roughness: 0.15, emissive: 0x8fa9c8, emissiveIntensity: 0.22 })); m.receiveShadow = true; return m; };
const sklenice = () => { const g = sit([[soustruh([[0, 0], [0.4, 0], [0.5, 1.1], [0.44, 1.1], [0.35, 0.1], [0, 0.1]], 14), 0xd5ecfa], [val(0.42, 0.38, 0.35, 14), BILA, 0, 0.26, 0]]); return g; };

/** Obrázky do tlačítek. */
export const ikonyTriku = () => {
  const o = {}, dej = (k, ...m) => { o[k] = new T.Group(); o[k].add(...m); };
  const v = valecek(); v.rotation.set(0, 0.75, 0); v.position.y = 0.85; v.scale.setScalar(0.78); dej('valecek', v);
  const l = mleko(), s = sklenice(); l.material.color.set(0xb9d6f5); l.scale.set(1.05, 1, 0.9); l.position.y = 0.3; s.rotation.z = 1.35; s.position.set(0.95, 0.72, -0.1); s.scale.setScalar(1.15); dej('mleko', l, s);
  const w = varecka(); w.rotation.set(1.05, 0, 0.55, 'ZXY'); w.position.set(0.55, 1.62, 0); w.scale.setScalar(0.72); dej('varecka', w); return o;
};

export function vytvorTriky3d(scena, efekty) {
  const zive = new Map(), vyrob = { valecek, varecka, mleko() { const g = new T.Group(), s = sklenice(), stin = mleko(); s.rotation.z = 1.4; stin.material.color.set(0x7fa6d6); stin.material.emissiveIntensity = 0; stin.position.y = -0.02; g.add(mleko(), s, stin); return g; } };
  // náhled: kruh pro mléko a vařečku, šipky po cestě pro váleček
  const kruhM = new T.MeshBasicMaterial({ color: PLNO, transparent: true, opacity: 0.32, depthWrite: false }), okrajM = new T.MeshBasicMaterial({ color: MODRA, transparent: true, opacity: 0.95, depthWrite: false }), nahled = new T.Group(); nahled.add(new T.Mesh(new T.CircleGeometry(1, 48).rotateX(-Math.PI / 2), kruhM), new T.Mesh(new T.RingGeometry(0.94, 1.02, 56).rotateX(-Math.PI / 2), okrajM)); nahled.position.y = 0.11; scena.add(nahled);
  const sipky = new T.InstancedMesh(new T.ShapeGeometry(new T.Shape([[-0.75, -0.3], [0, 0.45], [0.75, -0.3], [0.75, 0.12], [0, 0.87], [-0.75, 0.12]].map(([x, y]) => new T.Vector2(x, y)))).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, side: T.DoubleSide, depthWrite: false }), 24), o = new T.Object3D(), p = { x: 0, z: 0, smer: 0 }; sipky.frustumCulled = false; scena.add(sipky);
  let prach = 0;

  return {
    vymaz() { for (const m of zive.values()) scena.remove(m); zive.clear(); },
    /** cil = { id, kam } nebo null; kam je výsledek kamTrik (null = sem trik nejde, pak x, z ukazují prst). */
    krok(h, cas, dt, cil) {
      for (const b of h.triky.bezi) {
        let m = zive.get(b); if (!m) { m = vyrob[b.id](); zive.set(b, m); scena.add(m); }
        if (b.id === 'valecek') { m.position.set(b.x, 0.62 + Math.abs(Math.sin(cas * 17)) * 0.05, b.z); m.rotation.set(-(b.od - b.d) / 0.52, b.smer, 0, 'YXZ'); m.scale.setScalar(1.05 * hladce(0, 0.15, b.cas)); if ((prach += dt) > 0.05) { prach = 0; efekty.dym(b.x, 0.25, b.z, 0xfff3dc, 2, 3); } }
        else if (b.id === 'mleko') { const [l, s, stin] = m.children, R = b.T.polomer, k = hladce(0, 0.35, b.cas), kon = 1 - hladce(b.T.cas - 0.9, b.T.cas, b.cas); m.position.set(b.x, 0.075, b.z); l.scale.set(R * (0.2 + 0.8 * k), 1, R * (0.2 + 0.8 * k) * 0.98); l.material.opacity = 0.93 * kon; stin.scale.copy(l.scale).multiplyScalar(1.045); stin.material.opacity = 0.75 * kon; s.position.set(R * 0.2, 0.5, -R * 0.2); s.scale.setScalar(1.1 * k * Math.sqrt(kon)); s.rotation.y = 0.7; }
        else { const N = b.T.prodleva, u = b.cas < N ? 1 - (b.cas / N) ** 2 : hladce(N + 0.18, N + 0.5, b.cas); m.position.set(b.x, 0.22 + u * 2.6, b.z + 0.1); m.rotation.set(-u * 1.05, 0.5, 0, 'YXZ'); m.scale.setScalar(1.55); }
      }
      for (const [b, m] of zive) if (!h.triky.bezi.includes(b)) { scena.remove(m); m.traverse((x) => { x.geometry?.dispose?.(); x.material?.dispose?.(); }); zive.delete(b); }
      const T_ = cil && TRIKY[cil.id], jde = !!cil?.kam, cesta = T_?.kam === 'cesta';
      nahled.visible = !!cil && !(cesta && jde); if (nahled.visible) { nahled.position.set(cil.x, 0.11, cil.z); const r = cesta ? 0.8 : T_.polomer; nahled.scale.set(r, 1, r); kruhM.color.set(jde ? 0xffffff : 0xff5a4a); okrajM.color.set(jde ? MODRA : 0xd7263d); }
      let n = 0; if (cesta && jde) for (let d = cil.kam.d - ((cas * 5) % 1.6); d > Math.max(0.8, cil.kam.d - T_.delka) && n < 24; d -= 1.6) { h.mapa.kde(cil.kam.cesta, d, false, p); o.position.set(p.x, 0.12, p.z); o.rotation.y = p.smer + Math.PI; o.scale.setScalar(omez((cil.kam.d - d) * 0.8 + 0.4, 0.4, 1)); o.updateMatrix(); sipky.setMatrixAt(n++, o.matrix); }
      sipky.count = n; sipky.visible = n > 0; sipky.instanceMatrix.needsUpdate = true;
    },
  };
}
