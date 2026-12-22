// Věže z kuchyňského nádobí. Každá má podstavec (nehýbe se), hlavu (míří) a vlastní animaci výstřelu.
import * as T from '../../vendor/three.min.js';
import { sit, slij, lakBarvy, kv, val, kou, kuz, soustruh } from './tvary.js';
import { STAVBA_NOVE } from './veze3dNove.js';

const DREVO = 0xb5713c, DREVO2 = 0x8a5229, KOV = 0xc9d2dd, KOV2 = 0x8e9aab, BILA = 0xfdfcf6, MODRA = 0x1f4e8c, CERVENA = 0xe5484d, ZLATA = 0xffc53d, CERNA = 0x2a2f3a;
const HVEZDY = [0xffffff, 0x7ee08a, 0x4fb3ff, 0xffc53d];

/** Korkový podtácek; barva lemu a puntíky ukazují úroveň. */
function podstavec(uroven) {
  const d = [[val(0.92, 0.96, 0.16, 20), 0xd2a06a, 0, 0.08, 0], [new T.TorusGeometry(0.86, 0.07, 6, 24), uroven ? HVEZDY[uroven] : 0xf4ead8, 0, 0.17, 0, Math.PI / 2]];
  for (let i = 0; i < Math.min(3, uroven); i++) d.push([kou(0.1, 0), HVEZDY[uroven], (i - (Math.min(3, uroven) - 1) / 2) * 0.28, 0.26, 0.78]);
  return sit(d);
}

const STAVBA = {
  ...STAVBA_NOVE,
  peprenka(u, volba) {
    const chilli = volba === 'chilli', gat = volba === 'gatling', a = chilli ? 0xc92a2a : DREVO, b = chilli ? 0x7f1d1d : DREVO2, k = 1 + u * 0.05;
    const mlynek = [[soustruh([[0, -0.75], [0.36, -0.75], [0.38, -0.5], [0.24, -0.2], [0.3, 0.15], [0.33, 0.35], [0, 0.35]]), a], [val(0.34, 0.34, 0.1), KOV, 0, 0.4, 0], [soustruh([[0, 0], [0.33, 0], [0.36, 0.2], [0.2, 0.42], [0, 0.45]]), b, 0, 0.45, 0], [kou(0.11, 1), u > 1 ? ZLATA : KOV, 0, 0.96, 0]];
    const hlava = new T.Group(), telo = sit([...mlynek.map((d) => { const x = [...d]; return x; })]); telo.rotation.x = Math.PI / 2 + 0.32; telo.rotation.order = 'YXZ'; telo.scale.setScalar(k); telo.position.set(0, 0.95, 0); telo.rotation.x = -(Math.PI / 2 - 0.3);
    hlava.add(sit([[kv(0.16, 0.7, 0.3), KOV2, 0.42, 0.6, 0], [kv(0.16, 0.7, 0.3), KOV2, -0.42, 0.6, 0]]), telo);
    if (gat) for (let i = 0; i < 5; i++) { const x = (i / 5) * 6.28, h = sit([[val(0.07, 0.07, 0.5, 8), KOV2]]); h.rotation.x = Math.PI / 2; h.position.set(Math.cos(x) * 0.2, 0.75 + Math.sin(x) * 0.2, 0.85); hlava.add(h); }
    return { hlava, anim(v, cas) { const s = Math.max(0, 1 - v.vystrel * 7); telo.position.z = -s * 0.16; telo.rotation.y = gat ? cas * 14 * (v.cil ? 1 : 0.1) : s * 0.9; } };
  },
  zmrzlina(u, volba) {
    const led = volba === 'mrazak', C = volba === 'poleva' ? [0x7b3f1d, 0x7b3f1d, 0xffe0ea] : led ? [0xbfeaff, 0xe6f8ff, 0x8fd3ff] : [0xffb3d1, 0xfff3d6, 0xa8e6b0];
    const hlava = new T.Group(), kop = [];
    hlava.add(sit([[soustruh([[0, 0], [0.42, 0], [0.12, 0.12], [0.12, 0.34], [0.5, 0.6], [0.66, 0.92], [0.58, 0.92], [0, 0.5]]), led ? 0x9fd8f5 : BILA, 0, 0.16, 0]]));
    C.slice(0, Math.min(3, u + 1)).forEach((b, i) => { const m = sit([[kou(0.38, 1), b], ...(volba === 'poleva' && i === 0 ? [[kou(0.4, 1), 0x7b3f1d, 0, 0.05, 0]] : [])]); m.position.set([0.2, -0.2, 0][i], [1.12, 1.12, 1.5][i], [0.1, 0.02, -0.02][i]); kop.push(m); hlava.add(m); });
    if (u >= 1) { const v = sit([[val(0.06, 0.06, 0.75, 6), 0xe0a458, 0.28, 1.6, -0.2, 0.2, 0, -0.35]]); hlava.add(v); }
    if (u >= 2) hlava.add(sit([[kou(0.13, 1), CERVENA, 0, u >= 2 ? 1.95 : 1.6, 0]]));
    return { hlava, anim(v) { const s = Math.max(0, 1 - v.vystrel * 5); kop.forEach((k, i) => k.scale.set(1 + s * 0.12, 1 - s * 0.22 * (i ? 0.6 : 1), 1 + s * 0.12)); } };
  },
  toustovac(u, volba) {
    const b = volba === 'spaleny' ? CERNA : [KOV, 0x9fd3c7, 0xf26d6d, 0xf26d6d][u], hlava = new T.Group(), n = volba === 'dvojity' ? 2 : 1, sirka = 0.72 + (n - 1) * 0.42;
    hlava.add(sit([[kv(sirka, 0.86, 1.36), b, 0, 0.66, 0], [kv(sirka + 0.08, 0.14, 1.42), KOV2, 0, 0.28, 0], [kv(sirka - 0.1, 0.06, 1.2), CERNA, 0, 1.1, 0], [kv(0.1, 0.1, 0.24), CERNA, sirka / 2 + 0.05, 0.8, 0.45], [val(0.1, 0.1, 0.08, 10), ZLATA, sirka / 2 + 0.03, 0.5, -0.3, 0, 0, Math.PI / 2]]));
    const tousty = []; for (let i = 0; i < n; i++) { const t = sit([[kv(0.17, 0.62, 0.92), volba === 'spaleny' ? 0x3b2417 : 0xd99a4e], [kv(0.18, 0.5, 0.78), volba === 'spaleny' ? 0x1f130c : 0xf6d69a, 0, 0, 0]]); t.position.set((i - (n - 1) / 2) * 0.42, 1, 0); tousty.push(t); hlava.add(t); }
    return { hlava, anim(v) { const q = v.vystrel < 0.12 ? 1 - v.vystrel / 0.12 : 0, zpet = Math.min(1, Math.max(0, (v.vystrel - 0.3) * 2)); tousty.forEach((t) => { t.position.y = 0.78 + zpet * 0.3 + q * 0.8; t.visible = v.vystrel < 0.1 || v.vystrel > 0.3; }); hlava.scale.set(1 + q * 0.08, 1 - q * 0.14, 1 + q * 0.08); } };
  },
  mixer(u, volba) {
    const hlava = new T.Group(), b = volba === 'cepele' ? CERVENA : volba === 'tornado' ? 0x7c5cff : [BILA, 0x7bd88f, 0x4fb3ff, 0][u] || BILA;
    hlava.add(sit([[soustruh([[0, 0], [0.62, 0], [0.56, 0.42], [0.4, 0.5], [0, 0.5]], 12), b, 0, 0.16, 0], [val(0.09, 0.09, 0.08, 10), CERVENA, 0, 0.42, 0.52, Math.PI / 2 - 0.2], [val(0.52, 0.5, 0.1, 14), CERNA, 0, 1.72, 0], [kou(0.12, 1), b, 0, 1.82, 0]]));
    const sklo = new T.Mesh(val(0.5, 0.38, 1.05, 14), new T.MeshStandardMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.32, roughness: 0.1, depthWrite: false })); sklo.position.y = 1.18; hlava.add(sklo);
    const noze = sit([[kv(0.72, 0.05, 0.13), KOV, 0, 0, 0, 0.25], [kv(0.72, 0.05, 0.13), KOV, 0, 0, 0, 0.25, Math.PI / 2], [val(0.05, 0.05, 0.5, 6), KOV2, 0, 0.1, 0]]); noze.position.y = 0.86;
    const stava = sit([[kuz(0.38, 0.75, 9), [0xff9a3d, 0xff6b9a, 0x9be15d, 0xffd23d][u]]], { transparent: true, opacity: 0.85 }); stava.rotation.x = Math.PI; stava.position.y = 1.12; hlava.add(noze, stava);
    // čepele vyjíždějící ven, aby bylo vidět, kam mixér dosáhne
    const ven = new T.Group(); for (let i = 0; i < 4; i++) { const m = sit([[kv(0.16, 0.05, 1.25), KOV, 0, 0, 0.62], [kuz(0.16, 0.4, 4), KOV, 0, 0, 1.4, Math.PI / 2, 0, 0, 1, 1, 0.3]]); m.rotation.y = i * Math.PI / 2; ven.add(m); } ven.position.y = 0.42; hlava.add(ven);
    let ot = 0; return { hlava, bezMireni: true, anim(v, cas, dt) { const kam = v.cil ? 1 : 0; this.k = (this.k ?? 0) + (kam - (this.k ?? 0)) * Math.min(1, dt * 9); ot += dt * (1.5 + 24 * this.k); noze.rotation.y = ot; stava.rotation.y = ot * 0.7; ven.rotation.y = -ot * 0.8; ven.scale.setScalar(0.35 + this.k * (v.v.dosah / 1.65 - 0.35) * 0.98); hlava.position.x = Math.sin(cas * 90) * 0.02 * this.k; } };
  },
  horak(u, volba) {
    const b = volba === 'modry' ? 0x2a6bff : volba === 'karamel' ? 0xc97a1e : [0x3a7d44, 0x2f9e8f, 0xe07b1a][u] ?? 0xe07b1a, hlava = new T.Group();
    hlava.add(sit([[soustruh([[0, 0], [0.42, 0], [0.44, 0.1], [0.44, 0.72], [0.3, 0.92], [0.14, 0.98], [0, 0.98]]), b, 0, 0.16, -0.18], [kv(0.45, 0.2, 0.02), BILA, 0, 0.62, 0.27], [val(0.1, 0.12, 0.3), KOV2, 0, 1.22, -0.18], [val(0.09, 0.09, 0.85), KOV, 0, 1.32, 0.2, Math.PI / 2 - 0.12], [val(0.17, 0.12, 0.32), KOV2, 0, 1.27, 0.68, Math.PI / 2 - 0.12], [kou(0.12, 0), CERNA, 0, 1.44, -0.24]]));
    return { hlava, anim(v, cas) { hlava.position.y = v.cil ? Math.sin(cas * 60) * 0.015 : 0; } };
  },
  placacka(u, volba) {
    const b = volba === 'elektro' ? ZLATA : volba === 'obri' ? 0x2f9e44 : [CERVENA, 0xff7a3d, 0x1e90ff][u] ?? CERVENA, v = volba === 'obri' ? 1.35 : 1 + u * 0.06, hlava = new T.Group(), ruka = new T.Group(), D = [[val(0.06, 0.07, 1.25, 8), KOV2, 0, 0.6, 0]];
    for (let i = 0; i < 6; i++) D.push([kv(0.045, 0.85 * v, 0.05), b, (i / 5 - 0.5) * 0.8 * v, 1.2 + 0.42 * v, 0]); for (let i = 0; i < 6; i++) D.push([kv(0.84 * v, 0.045, 0.05), b, 0, 1.2 + (i / 5) * 0.84 * v, 0]);
    ruka.add(sit(D)); ruka.position.y = 0.5; hlava.add(sit([[val(0.3, 0.42, 0.5, 10), MODRA, 0, 0.4, 0], [kou(0.17, 1), KOV, 0, 0.66, 0]]), ruka);
    return { hlava, anim(t, cas) { const s = t.vystrel < 0.16 ? Math.sin((t.vystrel / 0.16) * Math.PI) : 0; ruka.rotation.x = -0.5 + s * 1.9 + Math.sin(cas * 2 + t.id) * 0.04; } };
  },
};

/** Věže přesahují svoje políčko jen o chlup, na mobilu jsou díky tomu čitelné. */
const VEL = 1.16;
export function postavVez(typ, uroven = 0, volba = null) {
  const g = new T.Group(), s = STAVBA[typ](Math.min(uroven, 3), volba); s.hlava.position.y = 0; if (!s.bezPodstavce) g.add(podstavec(uroven)); g.add(s.hlava);
  let skok = 1, uhelT = Math.PI;
  return {
    koren: g, hlava: s.hlava, skoc() { skok = 0; },
    krok(v, cas, dt) {
      if (!s.bezMireni) { let d = v.smer - uhelT; d = Math.atan2(Math.sin(d), Math.cos(d)); uhelT += d * Math.min(1, dt * 14); s.hlava.rotation.y = uhelT; }
      s.anim(v, cas, dt); skok = Math.min(1, skok + dt * 3.2); const p = skok < 1 ? 1 + Math.sin(skok * Math.PI * 2.5) * 0.28 * (1 - skok) : 1; g.scale.set((2 - p) * VEL, p * VEL, (2 - p) * VEL);
    },
    zahod() { g.traverse((o) => { o.geometry?.dispose?.(); o.material?.dispose?.(); }); },
  };
}
