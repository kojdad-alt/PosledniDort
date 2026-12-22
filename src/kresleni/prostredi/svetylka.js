// Světla, která nejsou jen obrázek: plamínky svíček (s opravdovým světlem u prvních pár) a blikající žárovičky.
import * as T from '../../../vendor/three.min.js';

/** kde = [[x, y, z, velikost]], svetel = kolik plamínků i svítí (každé světlo něco stojí, stačí dvě tři) */
export function plaminky(k, kde, { barva = 0xffb14a, svetel = 0, sila = 60, dosah = 18 } = {}) {
  const g = new T.LatheGeometry([[0, -0.2], [0.13, -0.05], [0.15, 0.08], [0.08, 0.3], [0, 0.52]].map(([x, y]) => new T.Vector2(x, y)), 8), n = kde.length, o = new T.Object3D();
  const vnejsi = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color: barva, toneMapped: false }), n), jadro = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color: 0xfff3c4, toneMapped: false }), n);
  const zar = new T.InstancedMesh(new T.IcosahedronGeometry(1, 2), new T.MeshBasicMaterial({ color: barva, transparent: true, opacity: 0.13, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }), n);
  const svetla = kde.slice(0, svetel).map(([x, y, z]) => { const s = new T.PointLight(barva, sila, dosah, 1.7); s.position.set(x, y + 0.9, z); k.add(s); return s; });
  for (const m of [vnejsi, jadro, zar]) { m.frustumCulled = false; k.add(m); }
  return {
    krok(cas) {
      kde.forEach(([x, y, z, v = 1], i) => {
        const b = Math.sin(cas * 9 + i * 2.1) * 0.5 + Math.sin(cas * 14.7 + i * 5) * 0.3, dej = (m, q, yy) => { o.position.set(x, y + yy, z); o.scale.set(q * (1 - b * 0.07), q * (1 + b * 0.14), q * (1 - b * 0.07)); o.rotation.set(Math.sin(cas * 2 + i) * 0.1, 0, Math.sin(cas * 3.1 + i * 2) * 0.12); o.updateMatrix(); m.setMatrixAt(i, o.matrix); };
        dej(vnejsi, v * 1.35, 0.2); dej(jadro, v * 0.75, 0.17); dej(zar, v * (0.95 + b * 0.06), 0.3); if (svetla[i]) svetla[i].intensity = sila * (1 + b * 0.13);
      });
      for (const m of [vnejsi, jadro, zar]) m.instanceMatrix.needsUpdate = true;
    },
  };
}
/** Barevné žárovičky, které se střídavě rozsvěcují. kde = [[x, y, z]] */
export function zarovicky(k, kde, barvy, vel = 0.2) {
  const m = new T.InstancedMesh(new T.IcosahedronGeometry(vel, 1), new T.MeshBasicMaterial({ toneMapped: false }), kde.length), o = new T.Object3D(), c = new T.Color(), B = barvy.map((b) => new T.Color(b)); m.frustumCulled = false;
  kde.forEach((p, i) => { o.position.set(...p); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, B[i % B.length]); }); k.add(m);
  return { krok(cas) { kde.forEach((_, i) => { const s = 0.5 + 0.5 * Math.sin(cas * 1.6 + (i % 3) * 2.094); m.setColorAt(i, c.copy(B[i % B.length]).multiplyScalar(0.28 + s * 0.95)); }); m.instanceColor.needsUpdate = true; } };
}
