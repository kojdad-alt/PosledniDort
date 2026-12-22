// Domácí kocour. Tlapky má na hraně stolu, kouká po hmyzu, mrká a mrská ocasem.
import * as T from '../../../vendor/three.min.js';
import { kou, kuz, val } from '../tvary.js';
import { dekorace } from './spolecne.js';

/** Počátek je na hraně stolu, kocour kouká k +z. cepice = díly na hlavu navíc, svitiOci = oči vidět i ve tmě */
export function kocka({ cepice = [], srst = 0xe8923a, pruh = 0xb9621c, brich = 0xfff1dc, oci = 0x7cc84a, svitiOci = false } = {}) {
  const g = new T.Group(), hlava = new T.Group(), telo = [[kou(2.1, 1), srst, 0, -2.2, -1.6, 0, 0, 0, 1, 1.35, 1], [kou(1.3, 1), brich, 0, -1.6, -0.5]];
  for (const s of [-1, 1]) telo.push([kou(0.55, 1), srst, s * 1.15, 0.28, 0.45, 0, 0, 0, 0.95, 0.7, 1.3], [kou(0.34, 1), brich, s * 1.15, 0.26, 0.98, 0, 0, 0, 1.1, 0.75, 0.8]);
  g.add(dekorace(telo));
  hlava.add(dekorace([
    [kou(1.5, 1), srst, 0, 0, 0, 0, 0, 0, 1.12, 0.92, 0.95], [kou(0.5, 1), brich, -0.34, -0.42, 1.2], [kou(0.5, 1), brich, 0.34, -0.42, 1.2], [kou(0.17, 0), 0xe87a86, 0, -0.14, 1.62],
    ...[-1, 1].flatMap((s) => [[kuz(0.62, 1.05, 4), srst, s * 0.95, 1.3, 0, 0, 0, -s * 0.24], [kuz(0.36, 0.7, 4), 0xf2b0a8, s * 0.93, 1.24, 0.18, 0, 0, -s * 0.24], ...[-0.08, 0.1].map((v) => [val(0.02, 0.02, 1.5, 3), 0xffffff, s * 1.3, -0.4 + v, 1.2, 0, 0, Math.PI / 2 + s * v * 1.6])]),
    ...[-0.5, 0, 0.5].map((x) => [kou(0.2, 0), pruh, x, 1.12 - Math.abs(x) * 0.25, 0.55, 0, 0, 0, 0.6, 0.6, 2.6]), ...cepice,
  ]));
  const Oko = svitiOci ? T.MeshBasicMaterial : T.MeshStandardMaterial, bulvy = [-1, 1].map((s) => {
    const o = new T.Group(), b = new T.Mesh(kou(0.34, 2), new Oko({ color: oci })), z = new T.Mesh(kou(0.2, 1), new T.MeshBasicMaterial({ color: 0x14161c }));
    z.scale.set(0.5, 1.15, 0.6); z.position.z = 0.26; o.add(b, z); o.position.set(s * 0.56, 0.2, 1.18); hlava.add(o); return o;
  });
  hlava.position.set(0, 1.15, -0.25); g.add(hlava);
  const ocas = dekorace([0, 1, 2, 3, 4].map((i) => [kou(0.42 - i * 0.03, 1), i > 3 ? brich : i % 2 ? pruh : srst, 0, i * 0.62, 0])); ocas.position.set(2.3, -1.2, -2.6); g.add(ocas);
  let otoceni = 0;
  return {
    koren: g,
    /** cil = na co se dívá (hmyz na stole), bez něj se jen rozhlíží */
    krok(cas, cil) {
      const kam = cil ? Math.max(-1.15, Math.min(1.15, Math.atan2(cil.x - g.position.x, cil.z - g.position.z - 1))) : Math.sin(cas * 0.55) * 0.55 + Math.sin(cas * 0.21) * 0.2;
      otoceni += (kam - otoceni) * 0.05; hlava.rotation.y = otoceni; hlava.rotation.z = Math.sin(cas * 0.37) * 0.1; hlava.rotation.x = 0.2 + Math.sin(cas * 0.8) * 0.05;
      const m = cas % 4.3 < 0.13 ? 0.08 : 1; for (const o of bulvy) o.scale.y = m;
      ocas.rotation.z = -0.3 + Math.sin(cas * 1.7) * 0.35;
    },
  };
}
