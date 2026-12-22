// Co je vidět na stole při souboji s šéfem: kruh nápřahu, který se plní, a efekty jednotlivých schopností.
import * as T from '../../vendor/three.min.js';
import { schopnostSefa } from '../jadro/sefove.js';

const BARVA = { dupnuti: 0xff4a3a, nalet: 0xffc21f, snuska: 0xfff1c9, rozkaz: 0xff8a1f };
export function vytvorSefa3d(scena, efekty, zvuk, vyska) {
  const kruhy = Array.from({ length: 4 }, () => { const m = (g, o) => { const x = new T.Mesh(g.rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ transparent: true, opacity: o, depthWrite: false, toneMapped: false })); x.visible = false; scena.add(x); return x; }; return { lem: m(new T.RingGeometry(0.965, 1, 64), 0.95), vypln: m(new T.CircleGeometry(1, 56), 0.3) }; });
  return {
    krok(h) {
      let n = 0;
      for (const e of h.hmyz) if (e.napriah > 0 && n < kruhy.length) {
        const S = schopnostSefa(e), K = kruhy[n++], r = S.dosah ?? 2.6, u = 1 - e.napriah / S.priprava; K.lem.visible = K.vypln.visible = true;
        for (const m of [K.lem, K.vypln]) { m.position.set(e.x, m === K.lem ? 0.11 : 0.1, e.z); m.material.color.set(BARVA[S.typ]); } K.lem.scale.setScalar(r); K.vypln.scale.setScalar(Math.max(0.01, r * u));
      }
      for (; n < kruhy.length; n++) kruhy[n].lem.visible = kruhy[n].vypln.visible = false;
    },
    /** Vrací, jak moc se má otřást kamera. */
    udalost(u) {
      switch (u.typ) {
        case 'sef': efekty.dym(u.sef.x, 0.3, u.sef.z, 0xb08a5c, 14, 5); zvuk.sefPrichod(); return 0.8;
        case 'napriah': zvuk.napriah(u.x); return 0;
        case 'fazeSefa': efekty.jiskry(u.x, 1.4, u.z, 0xff5a3a, 26, 9); efekty.kruh(u.x, u.z, 3.4, 0xff5a3a); zvuk.zurivost(u.x); return 0.6;
        case 'preruseno': efekty.jiskry(u.x, 1.8, u.z, 0xffffff, 24, 9); efekty.kruh(u.x, u.z, 3, 0x9bf0b0); zvuk.preruseno(); return 0.3;
        case 'padl': efekty.dym(u.x, 0.4, u.z, 0xf4e0b8, 12, 5); efekty.kusy(u.x, 1, u.z, [0x7a4a22, 0x5a3216, 0xffc53d, 0xd7263d], 34, 11); zvuk.dopad(u.x); return 0.8;
        case 'ozil': efekty.kruh(u.x, u.z, 4, 0xff5a3a); efekty.jiskry(u.x, 1, u.z, 0xffd23d, 30, 11); zvuk.zurivost(u.x); return 0.7;
        case 'schopnost':
          if (u.co === 'dupnuti') { efekty.kruh(u.x, u.z, u.r, 0xff6a4a); efekty.kruh(u.x, u.z, u.r * 0.6, 0xffe0a3); for (let i = 0; i < 10; i++) { const a = i * 0.628; efekty.dym(u.x + Math.cos(a) * u.r * 0.6, 0.2, u.z + Math.sin(a) * u.r * 0.6, 0xf4e0b8, 1, 3); } zvuk.dupnuti(u.x); return 1; }
          if (u.co === 'rozkaz') { efekty.kruh(u.x, u.z, u.r, 0xffa03a); zvuk.rozkaz(); return 0.2; }
          if (u.co === 'snuska') { efekty.kusy(u.x, 0.5, u.z, [0xfff6e0, 0xf4e0b8], 14, 5); zvuk.snuska(); return 0; }
          efekty.jiskry(u.x, vyska, u.z, 0xffe96b, 22, 9); zvuk.nalet(u.x); return 0.2;
      }
      return 0;
    },
  };
}
