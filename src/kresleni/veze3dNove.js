// Popkornovač, sklenice medu a lednička. Stejná domluva jako ve veze3d.js: stavba vrací hlavu a svoji animaci.
import * as T from '../../vendor/three.min.js';
import { sit, slij, kv, val, kou, kuz, soustruh } from './tvary.js';

const KOV = 0xc9d2dd, KOV2 = 0x8e9aab, BILA = 0xfdfcf6, CERVENA = 0xe5484d, ZLATA = 0xffc53d, CERNA = 0x2a2f3a, MED = 0xffac1c, MED2 = 0xd97e08, DREVO = 0xb5713c;
const UROVEN = [0xf4ead8, 0x7ee08a, 0x4fb3ff, 0xffc53d];
const sklo = (g, o = {}) => new T.Mesh(g, new T.MeshStandardMaterial({ color: 0xe6f6ff, transparent: true, opacity: 0.3, roughness: 0.1, depthWrite: false, ...o }));

/** Jedno vybuchlé zrnko: tři bílé hrbolky a žlutý střed. */
const zrnko = (x, y, z, v = 1, b = 0xfffbef) => [[kou(0.12 * v, 1), b, x - 0.06 * v, y, z], [kou(0.11 * v, 1), b, x + 0.07 * v, y + 0.03 * v, z + 0.03 * v], [kou(0.1 * v, 1), 0xfff0c2, x, y + 0.08 * v, z - 0.05 * v], [kou(0.06 * v, 0), 0xf2b84b, x + 0.01, y - 0.06 * v, z + 0.05 * v]];

const vcela = (v = 1) => [[kou(0.13 * v, 1), 0xffc21f, 0, 0, 0.08 * v], [kou(0.135 * v, 1), CERNA, 0, 0, -0.04 * v], [kou(0.11 * v, 1), 0xffc21f, 0, 0, -0.14 * v], [kuz(0.04 * v, 0.12 * v, 5), CERNA, 0, 0, -0.28 * v, -Math.PI / 2], [kou(0.03 * v, 0), CERNA, -0.06 * v, 0.05 * v, 0.19 * v], [kou(0.03 * v, 0), CERNA, 0.06 * v, 0.05 * v, 0.19 * v], ...[-1, 1].map((s) => [kou(0.13 * v, 1), 0xeaf6ff, s * 0.14 * v, 0.12 * v, -0.02 * v, 0, 0, s * 0.5, 1, 0.16, 0.6])];

/** Střely nových věží; mají barvu ve vrcholech. */
export const STRELY_NOVE = { popkorn: slij(zrnko(0, 0, 0, 1.25)), med: slij(vcela(1.35)) };

export const STAVBA_NOVE = {
  popkorn(u, volba) {
    const hlava = new T.Group(), b = volba === 'slany' ? 0x2f7fd6 : volba === 'kino' ? 0xb3202c : [CERVENA, 0xff7a3d, 0x8a4fd0][u] ?? CERVENA, d = [];
    d.push([kv(1.02, 0.5, 0.86), b, 0, 0.56, 0], [kv(1.1, 0.07, 0.94), ZLATA, 0, 0.84, 0]);
    for (const x of [-0.34, 0, 0.34]) d.push([kv(0.15, 0.5, 0.88), BILA, x, 0.56, 0]);
    for (const x of [-0.56, 0.56]) d.push([val(0.27, 0.27, 0.08, 16), CERNA, x, 0.34, -0.12, 0, 0, Math.PI / 2], [val(0.18, 0.18, 0.1, 8), ZLATA, x, 0.34, -0.12, 0, 0, Math.PI / 2]);
    for (const [x, z] of [[-0.46, -0.38], [0.46, -0.38], [-0.46, 0.38], [0.46, 0.38]]) d.push([kv(0.06, 0.72, 0.06), ZLATA, x, 1.2, z]);
    hlava.add(sit(d));
    const hromada = [[kou(0.36, 1), 0xffefc0, 0, 0.9, 0, 0, 0, 0, 1.15, 0.7, 0.95]]; for (let i = 0; i < 9; i++) hromada.push(...zrnko(Math.sin(i * 2.4) * 0.3, 1.06 + (i % 3) * 0.05 + (i > 6 ? 0.1 : 0), Math.cos(i * 2.4) * 0.24, 1, volba === 'slany' && i % 2 ? 0xdff1ff : 0xfffbef));
    const kopa = sit(hromada); hlava.add(kopa); d.length = 0; d.push([kv(0.86, 0.06, 0.3), ZLATA, 0, 0.86, 0.56], [kv(0.9, 0.12, 0.05), b, 0, 0.88, 0.72]); for (let i = 0; i < 6; i++) d.push(...zrnko(-0.34 + i * 0.136, 0.97 + (i % 2) * 0.05, 0.56 + (i % 2) * 0.05, 1.05, volba === 'slany' && i % 2 ? 0xdff1ff : 0xfffbef)); hlava.add(sit(d)); const s = sklo(kv(0.94, 0.68, 0.78), { opacity: 0.13 }); s.position.y = 1.2; hlava.add(s);
    const strecha = sit([[kuz(0.84, 0.36, 4), b, 0, 0.18, 0, 0, Math.PI / 4], [kv(1.16, 0.08, 1), BILA, 0, 0, 0], [kou(0.1, 1), ZLATA, 0, 0.4, 0], ...(volba === 'kino' ? [-0.42, -0.14, 0.14, 0.42].map((x) => [kou(0.075, 0), 0xffe96b, x, 0, 0.53]) : []), ...(volba === 'slany' ? [[soustruh([[0, 0], [0.16, 0], [0.13, 0.3], [0, 0.34]], 8), KOV, 0.32, 0.12, 0.2, 0, 0, -0.5]] : [])]); strecha.position.y = 1.58; hlava.add(strecha);
    hlava.scale.setScalar(volba === 'kino' ? 1.06 : 0.96 + Math.min(u, 2) * 0.03);
    return { hlava, bezMireni: true, anim(v, cas) { const q = Math.max(0, 1 - v.vystrel * 3.2), var_ = v.cil ? Math.abs(Math.sin(cas * 21)) * 0.05 : 0; strecha.position.y = 1.58 + q * 0.42; strecha.rotation.z = q * 0.34; kopa.position.y = var_ + q * 0.1; kopa.scale.y = 1 + var_ * 2; } };
  },

  med(u, volba) {
    const hlava = new T.Group(), g = new T.Group(), louze = new T.Group(), m = new T.MeshStandardMaterial({ color: MED, transparent: true, opacity: 0.86, roughness: 0.12, metalness: 0.05 });
    // louže: kolo a pár laloků, ať nevypadá jako mince
    const kolo = new T.Mesh(slij([[val(0.84, 0.92, 0.05, 26), 0xffffff], ...[0.3, 1.4, 2.5, 3.6, 4.6, 5.6].map((a, i) => [val(0.24 + (i % 3) * 0.05, 0.28 + (i % 3) * 0.05, 0.045, 14), 0xffffff, Math.sin(a) * 0.78, -0.002, Math.cos(a) * 0.78])]), m); kolo.receiveShadow = true;
    const lesk = new T.Mesh(slij([[val(0.3, 0.3, 0.02, 16), 0xffffff, -0.3, 0.035, -0.25, 0, 0, 0, 1, 1, 0.5], [val(0.1, 0.1, 0.02, 10), 0xffffff, 0.1, 0.035, -0.4]]), new T.MeshBasicMaterial({ color: 0xfff0b8, transparent: true, opacity: 0.6 }));
    louze.add(kolo, lesk); louze.position.y = 0.05; g.add(louze);
    const tecky = Array.from({ length: Math.min(3, u) }, (_, i) => [kou(0.075, 1), UROVEN[u], 0, 0, (i - (Math.min(3, u) - 1) / 2) * 0.2]);
    if (volba === 'vcely') g.add(sit([...[[0.34, 0.1], [0.42, 0.28], [0.4, 0.46], [0.32, 0.62], [0.19, 0.75]].map(([r, y]) => [new T.TorusGeometry(r * 0.72, r * 0.42, 7, 16), y > 0.3 && y < 0.6 ? 0xf2c14e : 0xdfa53a, 0.8, y, 0, Math.PI / 2]), [kou(0.13, 1), CERNA, 0.44, 0.24, 0, 0, 0, 0, 0.5, 1, 1], ...tecky.map(([a, b, , , z]) => [a, b, 0.8, 0.95 - Math.abs(z) * 0.2, z])]));
    else {
      const sk = new T.Group(), plny = sit([[soustruh([[0, 0], [0.26, 0], [0.32, 0.08], [0.32, 0.5], [0.24, 0.6], [0.24, 0.68], [0, 0.68]], 14), MED2], [val(0.325, 0.325, 0.2, 14), BILA, 0, 0.3, 0], [val(0.33, 0.33, 0.05, 14), UROVEN[u], 0, 0.42, 0], [val(0.33, 0.33, 0.05, 14), UROVEN[u], 0, 0.18, 0]]); sk.add(plny, sklo(val(0.35, 0.35, 0.62, 14), { opacity: 0.22 }));
      sk.children[1].position.y = 0.33; sk.rotation.set(0, 0.35, 1.2); sk.position.set(1.12, 0.36, 0.05); sk.scale.setScalar(1.36); g.add(sk);
      g.add(sit([[val(0.045, 0.045, 0.85, 6), DREVO, -0.72, 0.36, 0.42, 0, 0, 1.15], ...[0, 1, 2, 3, 4].map((i) => [val(0.17 - Math.abs(i - 2) * 0.03, 0.17 - Math.abs(i - 2) * 0.03, 0.055, 10), i % 2 ? DREVO : 0xe0a458, -0.34 + i * 0.075, 0.19 - i * 0.034, 0.42, 0, 0, 1.15]), ...tecky.map(([a, b, , , z]) => [a, b, 0.92, 0.88, z])]));
    }
    if (volba === 'vosk') g.add(sit([0, 1, 2, 3, 4, 5].map((i) => [val(0.17, 0.17, 0.1, 6), i % 2 ? 0xffd76a : 0xf5b52e, -0.42 + (i % 3) * 0.3 + (i > 2 ? 0.15 : 0), 0.1, -0.5 + (i > 2 ? 0.26 : 0)])));
    const roj = volba === 'vcely' ? [0, 1, 2].map(() => { const v = sit(vcela(0.95)); g.add(v); return v; }) : [];
    hlava.add(g);
    return { hlava, bezPodstavce: true, anim(v, cas) {
      const plno = v.v.zasoba ? v.zasoba / v.v.zasoba : 1, q = Math.max(0, 1 - v.vystrel * 4), r = (v.v.zasoba ? v.v.dosah : 1.5) / 1.1 * (0.72 + 0.28 * plno); this.r = (this.r ?? r) + (r - (this.r ?? r)) * 0.08; louze.scale.set(0.92 * (0.8 + 0.2 * plno) * (1 + q * 0.07), 1, this.r * (1 - q * 0.05)); m.opacity = 0.55 + 0.33 * plno;
      roj.forEach((w, i) => { const a = cas * (2.2 + i * 0.4) + i * 2.1; w.position.set(0.8 + Math.sin(a) * 0.62, 1 + Math.sin(cas * 3 + i) * 0.16, Math.cos(a) * 0.62); w.rotation.y = a + Math.PI / 2; });
    } };
  },

  lednice(u, volba) {
    const hlava = new T.Group(), b = volba === 'vetrak' ? 0x8fd3ff : volba === 'bufet' ? 0xf4a6b8 : [0x9fe0cb, 0xffd98a, 0xf79a8c][u] ?? 0x9fe0cb, s = volba === 'bufet' ? 1.18 : 1.02, v = 1.36 + Math.min(u, 2) * 0.05;
    const telo = [[kv(s, v, 0.74), b, 0, 0.18 + v / 2, -0.06], [val(0.1, 0.1, s - 0.02, 10), b, 0, 0.18 + v - 0.02, 0.24, 0, 0, Math.PI / 2], [kv(s - 0.16, v - 0.18, 0.04), 0xfff7d6, 0, 0.18 + v / 2, 0.315]];
    for (const y of [0.52, 0.9]) telo.push([kv(s - 0.18, 0.04, 0.12), KOV, 0, y, 0.36]);
    // zásoby: sýr, mléko, rajče, zelí
    telo.push([kuz(0.16, 0.12, 3), 0xffcf3f, -0.24, 0.6, 0.38, 0, 0.5], [kv(0.13, 0.26, 0.1), BILA, 0.04, 0.67, 0.38], [kv(0.135, 0.07, 0.105), 0x4c86cf, 0.04, 0.68, 0.38], [kou(0.1, 1), CERVENA, 0.27, 0.63, 0.38], [kou(0.12, 1), 0x7ec850, -0.2, 1.04, 0.38], [kou(0.09, 1), 0xff9a3d, 0.06, 1.01, 0.38], [kou(0.09, 1), 0xff9a3d, 0.24, 1.01, 0.38], [val(0.08, 0.1, 0.2, 10), 0x8a4fd0, 0.22, 0.32, 0.38], [kv(0.3, 0.14, 0.1), 0xf0c27a, -0.16, 0.3, 0.38]);
    hlava.add(sit(telo)); const svetlo = new T.Mesh(new T.PlaneGeometry(s - 0.18, v - 0.2), new T.MeshBasicMaterial({ color: 0xfff1a8, transparent: true, opacity: 0, depthWrite: false })); svetlo.position.set(0, 0.18 + v / 2, 0.45); hlava.add(svetlo);
    const dvere = new T.Group(); dvere.position.set(-s / 2, 0, 0.32);
    dvere.add(sit([[kv(s, v * 0.62, 0.13), b, s / 2, 0.18 + v * 0.31, 0.06], [kv(s, v * 0.34, 0.13), b, s / 2, 0.18 + v * 0.83, 0.06], [kv(s - 0.04, 0.05, 0.1), KOV2, s / 2, 0.18 + v * 0.64, 0.05], [kv(0.06, 0.34, 0.07), KOV, s - 0.14, 0.18 + v * 0.45, 0.17], [kv(0.06, 0.2, 0.07), KOV, s - 0.14, 0.18 + v * 0.78, 0.17], [kou(0.07, 0), CERVENA, 0.3, 0.95, 0.13, 0, 0, 0, 1, 1, 0.4], [kv(0.2, 0.24, 0.02), BILA, 0.36, 0.72, 0.135, 0, 0, 0.12]])); hlava.add(dvere);
    let vrtule = null;
    if (volba === 'vetrak') { hlava.add(sit([[val(0.07, 0.16, 0.26, 8), KOV2, 0, 0.3 + v, -0.05], [new T.TorusGeometry(0.5, 0.04, 6, 24), KOV, 0, 0.82 + v, 0.02]])); vrtule = sit([[kou(0.1, 1), CERVENA], ...[0, 1, 2, 3].map((i) => [kv(0.18, 0.4, 0.03), 0xeaf6ff, Math.sin(i * 1.571) * 0.24, Math.cos(i * 1.571) * 0.24, 0, 0, 0.35, -i * 1.571])]); vrtule.position.set(0, 0.82 + v, 0.06); hlava.add(vrtule); }
    else if (volba === 'bufet') hlava.add(sit([[val(0.44, 0.36, 0.06, 18), BILA, 0, 0.23 + v, -0.05], [soustruh([[0, 0], [0.3, 0], [0.34, 0.12], [0.2, 0.3], [0, 0.34]], 14), 0xff8fa3, 0, 0.26 + v, -0.05], [kou(0.08, 1), 0xe02440, 0, 0.64 + v, -0.05], ...[0, 1, 2, 3, 4].map((i) => [kou(0.06, 1), BILA, Math.sin(i * 1.257) * 0.27, 0.37 + v, -0.05 + Math.cos(i * 1.257) * 0.27])]));
    else if (u) hlava.add(sit([[kv(0.34, 0.16, 0.26), [0, 0xc8794a, 0x8a5229][u], -0.18, 0.26 + v, -0.05], [soustruh([[0, 0], [0.13, 0], [0.15, 0.2], [0, 0.24]], 10), 0x4c86cf, 0.24, 0.18 + v, -0.05]]));
    return { hlava, bezMireni: true, anim(t, cas, dt) { const k = this.k = (this.k ?? 0) + ((t.cil ? 1 : 0) - (this.k ?? 0)) * Math.min(1, dt * 5); dvere.rotation.y = -k * 1.75 - Math.sin(cas * 1.7 + t.id) * 0.05 * k; svetlo.material.opacity = k * 0.3; if (vrtule) vrtule.rotation.z = (this.o = (this.o ?? 0) + dt * (2 + 22 * k)); } };
  },
};

/** Šipky nahoru u věží, kterým pomáhá lednička. nahled = kam se právě staví nová {x, z, dosah}. */
export function vytvorZnacky(scena) {
  const N = 90, o = new T.Object3D(), m = new T.InstancedMesh(slij([[kuz(0.24, 0.24, 4), 0xffffff, 0, 0.26, 0, 0, Math.PI / 4, 0, 1, 1, 0.55], [kv(0.15, 0.24, 0.13), 0xffffff, 0, 0.05, 0]]), new T.MeshBasicMaterial({ color: 0x19b8d8 }), N); m.frustumCulled = false; scena.add(m);
  return { krok(h, cas, nahled) {
    let i = 0; for (const v of h.veze) { if (i >= N || v.v.druh === 'podpora' || !(v.posila || (nahled && Math.hypot(v.x - nahled.x, v.z - nahled.z) <= nahled.dosah))) continue; const nov = !v.posila; o.position.set(v.x + 0.72, 0.34 + Math.sin(cas * 4 + v.id) * 0.08, v.z + 1.02); o.scale.setScalar(nov ? 1.7 : 1.3); o.updateMatrix(); m.setMatrixAt(i++, o.matrix); }
    m.count = i; m.visible = i > 0; m.instanceMatrix.needsUpdate = true;
  } };
}
