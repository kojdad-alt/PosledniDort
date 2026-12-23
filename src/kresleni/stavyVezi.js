// Co se děje s vyřazenou věží: pavučina, náklon, piliny, hvězdičky. A efekty schopností hmyzu z jadro/schopnosti.js.
import * as T from '../../vendor/three.min.js';
import { slij, kuz } from './tvary.js';

/** Pavučina jako obrázek: paprsky a prověšené oblouky. Kreslí se na zvon kolem věže. */
function platnoSite() {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 512; c.height = 256; x.strokeStyle = '#fff'; x.lineCap = 'round';
  const N = 10, dx = 512 / N, rady = [18, 62, 108, 156, 206, 246];
  x.lineWidth = 5; for (let i = 0; i <= N; i++) { x.beginPath(); x.moveTo(i * dx, 0); x.lineTo(i * dx, 256); x.stroke(); }
  x.lineWidth = 3.4; for (const y of rady) for (let i = 0; i < N; i++) { x.beginPath(); x.moveTo(i * dx, y); x.quadraticCurveTo((i + 0.5) * dx, y - 20, (i + 1) * dx, y); x.stroke(); }
  x.fillStyle = 'rgba(255,255,255,.13)'; x.fillRect(0, 0, 512, 256);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 4; return t;
}
function hvezda() { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const u = (i / 10) * 6.2832 + Math.PI / 2, r = i % 2 ? 0.1 : 0.23; s[i ? 'lineTo' : 'moveTo'](Math.cos(u) * r, Math.sin(u) * r); } return new T.ShapeGeometry(s); }

export function vytvorStavy(scena, kamera, efekty, zvuk) {
  const o = new T.Object3D(), MAX = 40;
  const inst = (g, m, n = MAX) => { const i = new T.InstancedMesh(g, m, n); i.frustumCulled = false; i.count = 0; i.visible = false; scena.add(i); return i; };
  const zvon = new T.LatheGeometry([[0, 2.35], [0.5, 2.2], [0.86, 1.6], [1.02, 0.9], [1.3, 0.06]].map(([x, y]) => new T.Vector2(x, y)), 20);
  const sit = inst(zvon, new T.MeshBasicMaterial({ map: platnoSite(), transparent: true, side: T.DoubleSide, depthWrite: false, toneMapped: false }));
  const hvezdy = inst(hvezda(), new T.MeshBasicMaterial({ color: 0xffd23d, side: T.DoubleSide, toneMapped: false }), MAX * 3);
  const uz = new Map(); // id věže → jak daleko je síť napnutá (0–1)
  const hotovo = (m, n) => { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; };
  return {
    krok(h, modely, cas, dt) {
      let ns = 0, nh = 0;
      for (const v of h.veze) {
        const m = modely.get(v.id); if (!m) continue; const mimo = v.mimo > 0, p = m.koren.rotation, cil = mimo && v.mimoKym !== 'mura' ? 0.24 : 0;
        p.z += (cil - p.z) * Math.min(1, dt * 9); p.x = mimo && v.mimoKym === 'dupnuti' ? Math.sin(cas * 34) * 0.05 : 0;
        if (v.sit > 0 && ns < MAX) { const u = Math.min(1, (uz.get(v.id) ?? 0) + dt * 4); uz.set(v.id, u); o.position.set(v.x, 0, v.z); o.rotation.set(0, v.id, 0); const k = 1 + Math.sin(u * Math.PI) * 0.25; o.scale.set(u * k, 0.4 + u * 0.6, u * k); o.updateMatrix(); sit.setMatrixAt(ns++, o.matrix); } else uz.delete(v.id);
        if (mimo && v.mimoKym !== 'mura') for (let i = 0; i < 3 && nh < MAX * 3; i++) { const u = cas * 3.2 + i * 2.094; o.position.set(v.x + Math.cos(u) * 0.75, 2.5 + Math.sin(cas * 5 + i) * 0.08, v.z + Math.sin(u) * 0.75); o.quaternion.copy(kamera.quaternion); o.scale.setScalar(1.15); o.updateMatrix(); hvezdy.setMatrixAt(nh++, o.matrix); }
        if (mimo && v.mimoKym === 'mura' && Math.random() < dt * 9) efekty.dym(v.x, 1.4, v.z, 0x8d97a8, 1, 0.6);
      }
      for (const e of h.hmyz) if (e.hryze && Math.random() < dt * 26) { const v = e.hryze.vez; efekty.kusy(e.x + (v.x - e.x) * 0.6, 0.5, e.z + (v.z - e.z) * 0.6, [0xe3b878, 0xb5713c, 0xf4e0b8], 2, 4); zvuk.hryzani(e.x); }
      for (const e of h.hmyz) if (e.T.sef && e.stoji > 0.1) for (let i = 0; i < 4 && nh < MAX * 3; i++) { const u = cas * 4 + i * 1.571; o.position.set(e.x + Math.cos(u) * 1.2, (e.T.let ? 2.3 : 0) + 1.35 * e.T.vel, e.z + Math.sin(u) * 1.2); o.quaternion.copy(kamera.quaternion); o.scale.setScalar(1.9); o.updateMatrix(); hvezdy.setMatrixAt(nh++, o.matrix); }
      hotovo(sit, ns); hotovo(hvezdy, nh);
    },
    udalost(u) {
      const vpred = (d) => [u.x + Math.sin(u.smer) * d, u.z + Math.cos(u.smer) * d];
      switch (u.typ) {
        case 'vyrazeno': if (u.kym !== 'mura') { efekty.dym(u.vez.x, 0.5, u.vez.z, 0xf4e0b8, 7, 4); efekty.kusy(u.vez.x, 0.7, u.vez.z, [0xe3b878, 0xb5713c], 10, 6); } zvuk.vyrazeno(u.vez.x); break;
        case 'pavucina': for (let i = 0; i <= 9; i++) efekty.jiskry(u.x + (u.vez.x - u.x) * i / 9, 0.6 + Math.sin(i / 9 * Math.PI) * 1.1, u.z + (u.vez.z - u.z) * i / 9, 0xffffff, 1, 0.6); zvuk.pavucina(u.vez.x); break;
        case 'ocisteno': efekty.kusy(u.vez.x, 1.2, u.vez.z, [0xffffff, 0xe3edf8], 16, 7); efekty.kruh(u.vez.x, u.vez.z, 2, 0xffffff); zvuk.ocisteno(u.vez.x); break;
        case 'koule': { const [x, z] = vpred(1.35); efekty.kusy(x, 0.9, z, [0xc98f4a, 0xf0c27a], 2, 4); zvuk.zasah(x); break; }
        case 'kouleRozbita': { const [x, z] = vpred(1.35); efekty.kusy(x, 0.7, z, [0xc98f4a, 0xf0c27a, 0xd9486e, 0xfff6ea], 26, 8); efekty.kruh(x, z, 2, 0xf0c27a); zvuk.dopad(x); break; }
        case 'laka': efekty.jiskry(u.x, 2.7, u.z, 0xffe08a, 6, 3); break;
      }
    },
  };
}
