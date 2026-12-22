// Portréty hmyzu vyfocené z hotových 3D modelů: ikony, ohlášení šéfa. Vlastní malý renderer, fotí se jen na požádání.
import * as T from '../../vendor/three.min.js';

export function vytvorPortrety(model) {
  const c = document.createElement('canvas'), f = new T.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true }), s = new T.Scene(), k = new T.PerspectiveCamera(22, 1, 0.1, 60), hotove = new Map();
  f.toneMapping = T.NeutralToneMapping; const l = new T.DirectionalLight(0xfff4df, 3); l.position.set(3, 6, 5); s.add(l, new T.HemisphereLight(0xe6f1ff, 0xbfa58a, 1.8));
  /** Postaví model do středu záběru tak, aby se vešel celý. */
  function postav(druh, natoceni) { const m = model(druh), g = new T.Group(), b = new T.Box3().setFromObject(m), st = b.getCenter(new T.Vector3()), r = b.getSize(new T.Vector3()).length() / 2; m.position.sub(st); g.add(m); g.rotation.y = natoceni; s.add(g); let d = r / Math.sin((k.fov / 2) * Math.PI / 180);
    // přiblíží se tak, aby model vyplnil obrázek; střed záběru se srovná podle toho, co je opravdu vidět
    g.updateMatrixWorld(true); const body = []; m.traverse((o) => { const p = o.geometry?.attributes.position; if (p) for (let i = 0; i < p.count; i += 7) body.push(new T.Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); }); const v = new T.Vector3(); let sx = 0, sy = 0;
    for (let i = 0; i < 4; i++) { k.position.set(0, d * 0.42, d * 0.91); k.lookAt(0, 0, 0); k.updateMatrixWorld(); k.clearViewOffset(); k.updateProjectionMatrix(); let a = 9, b2 = -9, c1 = 9, d2 = -9; for (const p of body) { v.copy(p).project(k); a = Math.min(a, v.x); b2 = Math.max(b2, v.x); c1 = Math.min(c1, v.y); d2 = Math.max(d2, v.y); } sx = (a + b2) / 2; sy = (c1 + d2) / 2; d *= Math.max(b2 - a, d2 - c1) / 1.92; }
    k.setViewOffset(100, 100, sx * 50, -sy * 50, 100, 100); return g; }
  const uklid = (g) => { s.remove(g); g.traverse((o) => o.geometry?.dispose?.()); };
  return {
    /** Obrázek (data URL) daného druhu; podruhé se už nefotí. */
    foto(druh, vel = 160) { const id = druh + vel; if (!hotove.has(id)) { f.setPixelRatio(1); f.setSize(vel, vel, false); const g = postav(druh, 0.62); f.render(s, k); hotove.set(id, c.toDataURL()); uklid(g); } return hotove.get(id); },
  };
}
