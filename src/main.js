// Spojuje pravidla s kreslením, rozhraním a zvukem.
import * as T from '../vendor/three.min.js';
import { vytvorMapu, POLE } from './jadro/mapa.js';
import * as J from './jadro/hra.js';
import { tlum, omez } from './jadro/matika.js';
import { MAPY } from './data/mapy.js';
import * as kampan from './jadro/kampan.js';
import { VEZE, cenaVylepseni } from './data/veze.js';
import { postavStul } from './kresleni/stul.js';
import { postavVez } from './kresleni/veze3d.js';
import { STRELY_NOVE, vytvorZnacky } from './kresleni/veze3dNove.js';
import { vytvorHmyz } from './kresleni/hmyz3d.js';
import { vytvorEfekty } from './kresleni/castice.js';
import { vytvorRozhrani, TYPY } from './ui/rozhrani.js';
import { vytvorZvuk } from './zvuk.js';
import { t } from './texty.js';

const ui = document.getElementById('ui'), platno = document.getElementById('platno'), cisla = document.getElementById('cisla'), dotaz = new URLSearchParams(location.search);
const uloz = (k, v) => { try { localStorage.setItem('dort.' + k, JSON.stringify(v)); } catch { /* soukromé okno */ } }, nacti = (k, v) => { try { return JSON.parse(localStorage.getItem('dort.' + k)) ?? v; } catch { return v; } };
const nast = { obtiznost: 'stredni', mapa: MAPY[0].id, ...nacti('nastaveni', {}) };
// kampaň: rekordy jsou po mapách a obtížnostech, zamčenou mapu jde v menu jen prohlížet
const rekord = (m, o) => nacti(`rekord.${m}.${o}`, null), odemcena = (id) => kampan.odemcena(id, rekord); if (!odemcena(nast.mapa)) nast.mapa = MAPY[0].id;
let prohlizena = nast.mapa, nova = null;
const VZDUCH = 2.3, BARVY_HMYZU = { mravenec: [0x9c4029, 0x7a2e1d], blecha: [0x8661ad], snek: [0xc26a3d, 0xe9c58f], moucha: [0x55657c, 0xd13b3b], housenka: [0x8fd14f, 0xffd23d], clanek: [0x8fd14f], beruska: [0xe2312f, 0x23262f], srsen: [0xffc21f, 0x23262f], rohac: [0x5b2a86, 0xffc53d] };

let r; try { r = new T.WebGLRenderer({ canvas: platno, antialias: true, powerPreference: 'high-performance' }); } catch { ui.innerHTML = `<section class="obrazovka"><div class="karta smalt"><p>${t('bezWebgl')}</p></div></section>`; throw new Error('WebGL není'); }
r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 0.95;
let hustota = Math.min(devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1.5 : 2);

/** Obrázky věží do lišty: vyfotí se jednou z hotových 3D modelů. */
function vyfotVeze() {
  const c = document.createElement('canvas'), f = new T.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true }), s = new T.Scene(), k = new T.PerspectiveCamera(26, 1, 0.1, 50), o = {};
  f.setSize(176, 176); f.toneMapping = T.NeutralToneMapping; k.position.set(2.7, 3.5, 4.6); k.lookAt(0, 0.86, 0); const l = new T.DirectionalLight(0xfff4df, 3); l.position.set(-3, 6, 5); s.add(l, new T.HemisphereLight(0xe6f1ff, 0xbfa58a, 1.7));
  for (const typ of TYPY) { const m = postavVez(typ, 0); m.krok({ smer: 0.5, cil: 0, vystrel: 9, id: 0, v: { dosah: 3 } }, 0, 1); m.koren.scale.setScalar(typ === 'placacka' ? 0.8 : typ === 'mixer' ? 0.95 : 1); s.add(m.koren); f.render(s, k); o[typ] = c.toDataURL(); s.remove(m.koren); }
  f.dispose(); return o;
}

const scena = new T.Scene(), kam = new T.PerspectiveCamera(27, 1, 5, 400), zvuk = vytvorZvuk(), efekty = vytvorEfekty(scena), hmyz = vytvorHmyz(scena, kam), znacky = vytvorZnacky(scena);
let mapa, stul, h, stav = 'menu', modely = new Map(), vyber = null, vez = null, rych = 1, zbytek = 0, cas = 0, treseni = 0;
const pohled = { x: 0, z: 0, priblizeni: 1, cx: 0, cz: 0, cp: 1 };

// ---------- kamera ----------
let zakladDal = 40;
function rozmer() {
  const w = innerWidth, v = innerHeight; r.setPixelRatio(hustota); r.setSize(w, v, false); kam.aspect = w / v;
  // vzdálenost, ze které se vejde celý stůl; lišta dole ubírá kus obrazu
  const tan = Math.tan((kam.fov / 2) * Math.PI / 180), sir = (mapa?.W ?? 22) * POLE + 2.6, hl = (mapa?.H ?? 13) * POLE + 4.5; zakladDal = Math.max(sir / 2 / (tan * kam.aspect) * 1.0, hl / 2 / tan * 1.0); kam.updateProjectionMatrix();
}
function posunKameru(dt) {
  const m = (1 - 1 / pohled.cp) * mapa.W * POLE * 0.5 + 2, n = (1 - 1 / pohled.cp) * mapa.H * POLE * 0.6 + 2; pohled.cx = omez(pohled.cx, -m, m); pohled.cz = omez(pohled.cz, -n, n);
  for (const [a, b] of [['x', 'cx'], ['z', 'cz'], ['priblizeni', 'cp']]) pohled[a] += (pohled[b] - pohled[a]) * tlum(12, dt);
  treseni = Math.max(0, treseni - dt * 2.4); const d = zakladDal / pohled.priblizeni, u = 1.02, tr = treseni * treseni * 0.7, vys = 1.9 / pohled.priblizeni;
  kam.position.set(pohled.x + Math.sin(cas * 71) * tr, Math.sin(u) * d, pohled.z + vys + Math.cos(u) * d + Math.cos(cas * 83) * tr); kam.lookAt(pohled.x, 0, pohled.z + vys);
}
const paprsek = new T.Raycaster(), rovina = new T.Plane(new T.Vector3(0, 1, 0), 0), bod3 = new T.Vector3(), ndc = new T.Vector2();
function naStole(x, y) { ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1); paprsek.setFromCamera(ndc, kam); return paprsek.ray.intersectPlane(rovina, bod3); }

// ---------- pomůcky na stole ----------
const kruhM = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, depthWrite: false }), okrajM = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false }), dosah = new T.Group(); dosah.add(new T.Mesh(new T.CircleGeometry(1, 56).rotateX(-Math.PI / 2), kruhM), new T.Mesh(new T.RingGeometry(0.985, 1.01, 72).rotateX(-Math.PI / 2), okrajM)); dosah.position.y = 0.09; dosah.visible = false; scena.add(dosah);
let mrizka = null, mrizkaC = null, duch = null, kurzor = null;
function ukazDosah(x, z, d, ok = true) { dosah.visible = true; dosah.position.set(x, 0.09, z); dosah.scale.set(d, 1, d); for (const m of [kruhM, okrajM]) m.color.set(ok ? 0xffffff : 0xff5a4a); }
function postavMrizku() { // zelená políčka pro věže, medová pro pasti na cestě
  for (const m of [mrizka, mrizkaC]) if (m) { scena.remove(m); m.geometry.dispose(); m.material.dispose(); }
  const o = new T.Object3D(), jedna = (co, barva, y) => { const b = []; for (let q = 0; q < mapa.H; q++) for (let s = 0; s < mapa.W; s++) if (mapa[co](s, q)) b.push(co === 'naCeste' ? mapa.naCestu(mapa.stred(s, q).x, mapa.stred(s, q).z) : mapa.stred(s, q)); const m = new T.InstancedMesh(new T.PlaneGeometry(POLE * 0.84, POLE * 0.84).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: barva, transparent: true, opacity: 0.32, depthWrite: false }), b.length); b.forEach((p, i) => { o.position.set(p.x, y, p.z); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.visible = false; scena.add(m); return m; };
  mrizka = jedna('volne', stul.mrizka, 0.05); mrizkaC = jedna('naCeste', 0xff8a00, 0.08);
}
function zrusDucha() { if (duch) { scena.remove(duch.m.koren); duch.m.zahod(); duch = null; } }
function ukazDucha(typ) { zrusDucha(); if (!typ) return; const m = postavVez(typ, 0); m.koren.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.62; o.castShadow = false; } }); m.krok({ smer: 0.4, cil: 0, vystrel: 9, id: 0, v: { dosah: 3 } }, 0, 1); m.koren.visible = false; scena.add(m.koren); duch = { typ, m }; }

// ---------- čísla nad stolem ----------
const zasoba = Array.from({ length: 26 }, () => cisla.appendChild(document.createElement('b'))); let ciP = 0;
function cislo(text, x, y, z, barva = '#fff') { bod3.set(x, y, z).project(kam); if (Math.abs(bod3.x) > 1 || Math.abs(bod3.y) > 1) return; const e = zasoba[ciP = (ciP + 1) % zasoba.length]; e.textContent = text; e.style.color = barva; e.style.transform = `translate(${((bod3.x + 1) / 2 * innerWidth - 12).toFixed(0)}px, ${((1 - bod3.y) / 2 * innerHeight - 12).toFixed(0)}px)`; e.classList.remove('ukaz'); void e.offsetWidth; e.classList.add('ukaz'); }

// ---------- akce hráče ----------
function pripravMapu(id) { if (mapa?.id === id) return; stul?.zahod(); mapa = vytvorMapu(MAPY.find((m) => m.id === id) ?? MAPY[0]); stul = postavStul(scena, mapa); postavMrizku(); rozmer(); }
function novaHra() { for (const m of modely.values()) { scena.remove(m.koren); m.zahod(); } modely = new Map(); pripravMapu(prohlizena); nova = null; h = J.novaHra(mapa, { obtiznost: nast.obtiznost, seminko: (Math.random() * 1e6) | 0 }); vyber = null; vez = null; zbytek = 0; ukazDucha(null); Object.assign(pohled, { cx: 0, cz: 0, cp: 1 }); }
const akce = {
  hrat() { if (!odemcena(prohlizena)) return; novaHra(); stav = 'hra'; R.zavriObr(); R.ukaz(true); }, znovu() { akce.hrat(); }, dal() { stav = 'hra'; R.zavriObr(); R.ukaz(true); },
  menu() { novaHra(); stav = 'menu'; R.ukaz(false); ukazMenu(); ukazkaDoMenu(); },
  obtiznost(o) { nast.obtiznost = o; uloz('nastaveni', nast); ukazMenu(); },
  mapa(id) { if (id === prohlizena) return; prohlizena = id; if (odemcena(id)) { nast.mapa = id; uloz('nastaveni', nast); } akce.menu(); },
  dalsiMapa() { const d = kampan.nasledujici(mapa.id); if (!d || !odemcena(d)) return; prohlizena = nast.mapa = d; uloz('nastaveni', nast); akce.hrat(); },
  pauza() { if (stav === 'hra') { stav = 'pauza'; R.pauza(); } else if (stav === 'pauza') { stav = 'hra'; R.zavriObr(); } }, zvuk() { zvuk.prepni(); R.pauza(); },
  rychlost() { rych = rych % 3 + 1; }, vybrana: () => vyber,
  vyber(typ) { if (stav !== 'hra') return; if (vyber === typ) typ = null; if (typ && h.cukr < VEZE[typ].urovne[0].cena) { R.nejde(); zvuk.nejde(); typ = null; } else zvuk.klik(); vyber = typ; vez = null; R.popis(typ); ukazDucha(typ); kurzor = null; },
  vlna() { if (stav === 'hra' && J.pustVlnu(h)) zvuk.vlna(); },
  vylepsi(volba) { if (!vez) return; if (vez.uroven === 2 && !volba) return; if (J.vylepsi(h, vez, volba ?? null)) return; R.nejde(); zvuk.nejde(); },
  prodej() { if (vez) { J.prodej(h, vez); vez = null; } }, mireni() { if (vez) { vez.mireni = J.MIRENI[(J.MIRENI.indexOf(vez.mireni) + 1) % 4]; zvuk.klik(); } }, zrus() { vyber = null; vez = null; R.popis(null); ukazDucha(null); },
};
const R = vytvorRozhrani(ui, akce, vyfotVeze(), zvuk);
function ukazMenu() { R.menu({ ...nast, mapa: prohlizena }, { rekord, odemcena }); }

function klepni(x, y, dotyk) {
  const p = naStole(x, y); if (!p || stav !== 'hra') return; const [s, q] = mapa.pole(p.x, p.z), tam = h.veze.find((v) => v.s === s && v.r === q);
  if (tam) { vyber = null; ukazDucha(null); R.popis(null); vez = vez === tam ? null : tam; zvuk.klik(); return; }
  if (!vyber) { vez = null; return; }
  if (!J.mistoPro(h, vyber, s, q)) { zvuk.nejde(); return; }
  // na dotyku první klepnutí ukáže dosah, druhé na stejné místo postaví
  if (dotyk && (!kurzor || kurzor[0] !== s || kurzor[1] !== q)) { kurzor = [s, q]; return; }
  if (J.postav(h, vyber, s, q)) { if (h.cukr < VEZE[vyber].urovne[0].cena) akce.zrus(); kurzor = null; } else { R.nejde(); zvuk.nejde(); }
}
const prsty = new Map(); let tah = null;
platno.addEventListener('pointerdown', (e) => { zvuk.start(); platno.setPointerCapture(e.pointerId); prsty.set(e.pointerId, [e.clientX, e.clientY]); if (prsty.size === 1) tah = { x: e.clientX, y: e.clientY, cx: pohled.cx, cz: pohled.cz, hybal: false, tl: e.button }; else { const [a, b] = [...prsty.values()]; tah = { stip: Math.hypot(a[0] - b[0], a[1] - b[1]), cp: pohled.cp, hybal: true }; } });
platno.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse' && vyber && stav === 'hra') { const p = naStole(e.clientX, e.clientY); kurzor = p ? mapa.pole(p.x, p.z) : null; }
  if (!prsty.has(e.pointerId) || !tah) return; prsty.set(e.pointerId, [e.clientX, e.clientY]);
  if (tah.stip) { const [a, b] = [...prsty.values()]; if (b) pohled.cp = omez(tah.cp * Math.hypot(a[0] - b[0], a[1] - b[1]) / tah.stip, 1, 3); return; }
  const dx = e.clientX - tah.x, dy = e.clientY - tah.y; if (Math.hypot(dx, dy) > 9) tah.hybal = true;
  if (tah.hybal) { const k = 2 * zakladDal / pohled.priblizeni * Math.tan((kam.fov / 2) * Math.PI / 180) / innerHeight; pohled.cx = tah.cx - dx * k; pohled.cz = tah.cz - dy * k * 1.2; }
});
const pust = (e) => { if (tah && !tah.hybal && prsty.size === 1 && e.type === 'pointerup') { if (tah.tl === 2) akce.zrus(); else klepni(e.clientX, e.clientY, e.pointerType !== 'mouse'); } prsty.delete(e.pointerId); if (!prsty.size) tah = null; };
platno.addEventListener('pointerup', pust); platno.addEventListener('pointercancel', pust); platno.addEventListener('contextmenu', (e) => e.preventDefault());
platno.addEventListener('wheel', (e) => { e.preventDefault(); pohled.cp = omez(pohled.cp * Math.exp(-e.deltaY * 0.0012), 1, 3); }, { passive: false });
addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey) return; const c = +e.key;
  if (stav === 'menu' && /^Arrow(Left|Right)$/.test(e.key)) { const d = (e.key === 'ArrowLeft' ? kampan.predchozi : kampan.nasledujici)(prohlizena); if (d) akce.mapa(d); return; }
  if (e.key === 'Escape') { if (stav === 'hra' && (vyber || vez)) akce.zrus(); else akce.pauza(); } else if (e.code === 'KeyP') akce.pauza(); else if (e.code === 'KeyM') { zvuk.prepni(); if (stav === 'pauza') R.pauza(); } else if (stav !== 'hra') return;
  else if (c >= 1 && c <= TYPY.length) akce.vyber(TYPY[c - 1]); else if (e.code === 'Space') { e.preventDefault(); akce.vlna(); } else if (e.code === 'KeyF') akce.rychlost(); else if (e.code === 'KeyU') akce.vylepsi(); else if (e.code === 'KeyX') akce.prodej(); else if (e.code === 'KeyT') akce.mireni();
});
addEventListener('resize', rozmer); document.addEventListener('visibilitychange', () => { if (document.hidden && stav === 'hra' && h.stav === 'vlna') akce.pauza(); });

// ---------- střely ----------
const strelyM = Object.fromEntries(Object.entries({ peprenka: [new T.IcosahedronGeometry(0.11, 0), 0x2b2320], zmrzlina: [new T.IcosahedronGeometry(0.27, 1), 0xffb3d1], placacka: [new T.BoxGeometry(0.42, 0.42, 0.07), 0xe5484d], toustovac: [new T.BoxGeometry(0.62, 0.14, 0.62), 0xd99a4e], popkorn: [STRELY_NOVE.popkorn], med: [STRELY_NOVE.med] }).map(([k, [g, b]]) => { const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: b ?? 0xffffff, vertexColors: b === undefined, flatShading: true, roughness: 0.7 }), 160); m.frustumCulled = false; m.castShadow = true; scena.add(m); return [k, m]; })), so = new T.Object3D();
function kresliStrely() {
  const n = {}; for (const s of h.strely) { if (s.t < 0) continue; const k = s.vez.typ, m = strelyM[k], i = n[k] ?? 0; if (!m || i >= 160) continue; n[k] = i + 1;
    if (s.druh === 'oblouk') { const u = omez(s.t / s.v.let, 0, 1); so.position.set(s.x0 + (s.cx - s.x0) * u, 1.3 + Math.sin(u * Math.PI) * 4.4 - u * 1.2, s.z0 + (s.cz - s.z0) * u); so.rotation.set(u * 9, 0.4, u * 5); }
    else { const c0 = Math.hypot(s.cx - s.x0, s.cz - s.z0) || 1, u = omez(1 - Math.hypot(s.cx - s.x, s.cz - s.z) / c0, 0, 1); so.position.set(s.x, 1.05 + ((s.naVzduch ? VZDUCH + 0.4 : 0.4) - 1.05) * u + Math.sin(u * Math.PI) * (s.v.hop ?? 0), s.z); if (k === 'med') so.rotation.set(0, Math.atan2(s.cx - s.x, s.cz - s.z), Math.sin(s.t * 20) * 0.3); else so.rotation.set(s.t * 12, s.t * 9, 0); }
    so.scale.setScalar(1); so.updateMatrix(); m.setMatrixAt(i, so.matrix); }
  for (const [k, m] of Object.entries(strelyM)) { m.count = n[k] ?? 0; m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; }
}

function udalosti() {
  for (const u of h.udalosti) switch (u.typ) {
    case 'postaveno': { const m = postavVez(u.vez.typ); m.koren.position.set(u.vez.x, 0, u.vez.z); m.skoc(); scena.add(m.koren); modely.set(u.vez.id, m); efekty.kruh(u.vez.x, u.vez.z, 1.7, 0xffffff); efekty.dym(u.vez.x, 0.2, u.vez.z, 0xffffff, 6, 4); if (stav === 'hra') (zvuk[u.vez.typ] ?? zvuk.stavba)(); break; }
    case 'vylepseno': { const s = modely.get(u.vez.id); if (s) { scena.remove(s.koren); s.zahod(); } const m = postavVez(u.vez.typ, u.vez.uroven, u.vez.volba); m.koren.position.set(u.vez.x, 0, u.vez.z); m.skoc(); scena.add(m.koren); modely.set(u.vez.id, m); efekty.jiskry(u.vez.x, 0.8, u.vez.z, 0xffd23d, 22, 8); efekty.kruh(u.vez.x, u.vez.z, 2.1, 0xffc53d); zvuk.vylepseni(); break; }
    case 'prodano': { const s = modely.get(u.vez.id); if (s) { scena.remove(s.koren); s.zahod(); modely.delete(u.vez.id); } efekty.dym(u.vez.x, 0.5, u.vez.z, 0xffffff, 9, 4); cislo('+' + u.cena, u.vez.x, 1, u.vez.z, '#ffe08a'); zvuk.prodej(); break; }
    case 'vystrel': zvuk.vystrel(u.vez.typ); break;
    case 'zasah': if (u.vez === 'zmrzlina') { efekty.kusy(u.x, u.let ? VZDUCH : 0.4, u.z, [0xffb3d1, 0xffffff], 5, 4); efekty.kruh(u.x, u.z, 1.7, 0xbfe6ff); } else if (u.vez === 'placacka') { efekty.jiskry(u.x, VZDUCH + 0.4, u.z, 0xffffff, 7, 7); } else if (u.vez === 'popkorn') efekty.kusy(u.x, u.let ? VZDUCH : 0.4, u.z, [0xfffbef, 0xfff0c2, 0xf2b84b], 3, 4); else if (u.vez === 'med') efekty.jiskry(u.x, u.let ? VZDUCH : 0.5, u.z, 0xffc21f, 4, 4); else efekty.kusy(u.x, u.let ? VZDUCH : 0.4, u.z, [0x2b2320], 2, 3); zvuk.zasah(); break;
    case 'lep': efekty.kusy(u.x, 0.15, u.z, [0xffac1c, 0xffd06a], 5, 3); efekty.kruh(u.x, u.z, 1, 0xffc53d); zvuk.lep(); break;
    case 'dopad': efekty.kusy(u.x, 0.3, u.z, [0xd99a4e, 0xf6d69a, 0x8a5229], 14, 8); efekty.kruh(u.x, u.z, u.r, 0xffe0a3); efekty.dym(u.x, 0.2, u.z, 0xf6e3c0, 4, 3); zvuk.dopad(); break;
    case 'blesk': for (let i = 0; i <= 7; i++) efekty.jiskry(u.x + (u.x2 - u.x) * i / 7, VZDUCH + 0.4 + (Math.random() - 0.5) * 0.5, u.z + (u.z2 - u.z) * i / 7, 0xffe96b, 1, 1); break;
    case 'stit': efekty.jiskry(u.x, 0.7, u.z, 0x7fd4ff, 12, 6); break;
    case 'smrt': efekty.kusy(u.x, u.let ? VZDUCH : 0.4, u.z, BARVY_HMYZU[u.druh], u.sef ? 46 : 9, u.sef ? 12 : 6); cislo('+' + u.odmena, u.x, u.let ? VZDUCH + 0.5 : 1, u.z); if (u.sef) { treseni = 1; efekty.kruh(u.x, u.z, 5, 0xffc53d); efekty.jiskry(u.x, 1, u.z, 0xffd23d, 40, 14); zvuk.sef(); } else zvuk.smrt(); break;
    case 'kradez': efekty.kusy(u.x, 1.3, u.z, [0xf0c27a, 0xd9486e, 0xfff6ea], 8 + u.kolik * 3, 6); zvuk.kradez(); if (u.kolik >= 3) treseni = 0.7; break;
    case 'utek': cislo('−' + u.kolik, u.x, 1.2, u.z, '#ff8a7a'); zvuk.utek(); break;
    case 'vraceno': cislo(t('vratil'), u.x, 1.9, u.z, '#9bf0b0'); efekty.jiskry(mapa.dort.x, 2.2, mapa.dort.z, 0x9bf0b0, 10, 5); zvuk.vraceno(); break;
    case 'vlna': { const s = J ? h.fronta.find((f) => ['srsen', 'rohac'].includes(f.druh)) : null; R.hlaska(s ? `${t('sef')} ${t('h_' + s.druh)}` : `${t('vlna')} ${u.cislo}`); if (u.brzy) cislo('+' + u.brzy, mapa.dort.x, 3, mapa.dort.z, '#ffe08a'); break; }
    case 'vlnaHotova': { const n = zapisRekord(0, u.cislo); nova ??= n; if (u.cislo !== h.cilVln) { R.hlaska(n ? `${t('novaMapa')}: ${t('mapa_' + n)}` : `${t('hotova')} +${u.bonus}`); if (n) zvuk.vyhra(); else zvuk.hotovo(); } break; }
    case 'vyhra': stav = 'konec'; zapisRekord(u.hvezdy); R.konec(h, true, coDal()); zvuk.vyhra(); for (let i = 0; i < 6; i++) efekty.jiskry(mapa.dort.x + (Math.random() - 0.5) * 6, 3, mapa.dort.z + (Math.random() - 0.5) * 6, [0xffd23d, 0xff6b9a, 0x7fd4ff][i % 3], 24, 14); break;
    case 'prohra': stav = 'konec'; zapisRekord(); R.konec(h, false, coDal()); zvuk.prohra(); break;
  }
  h.udalosti.length = 0;
}
/** Uloží zlepšený rekord a vrátí id mapy, která se tím odemkla (jinak null). */
function zapisRekord(hvezdy = 0, prezito = 0) { const n = kampan.zlepsi(rekord(mapa.id, h.obtiznost), { vlna: h.vlna, prezito, hvezdy }), dalsi = kampan.nasledujici(mapa.id), byla = dalsi && odemcena(dalsi); if (n) uloz(`rekord.${mapa.id}.${h.obtiznost}`, n); return dalsi && !byla && odemcena(dalsi) ? dalsi : null; }
const coDal = () => { const d = kampan.nasledujici(mapa.id); return { dalsi: d && odemcena(d) ? d : null, nova }; };
/** V menu za kartou běží malá ukázka: pár věží a nekonečný zástup. */
function ukazkaDoMenu() { h.cukr = 1e6; for (const [typ, s, q, u] of mapa.def.ukazka ?? []) { const v = J.postav(h, typ, s, q); for (let i = 0; v && i < u; i++) J.vylepsi(h, v); } h.udalosti = h.udalosti.filter((u) => u.typ === 'postaveno'); udalosti(); for (const v of h.veze) { const s = modely.get(v.id); scena.remove(s.koren); const m = postavVez(v.typ, v.uroven); m.koren.position.set(v.x, 0, v.z); scena.add(m.koren); modely.set(v.id, m); } }

function krok(dt) {
  cas += dt;
  if (stav === 'hra' || stav === 'menu') {
    if (stav === 'menu') { h.vlna = Math.min(h.vlna, 12); h.dort = h.drobku; h.ztraceno = 0; if (h.stav === 'stavba') { h.vlna = 3 + ((cas / 20) | 0) % 9; J.pustVlnu(h); h.udalosti.length = 0; } }
    zbytek = Math.min(zbytek + dt * (stav === 'hra' ? rych : 1), 0.25); while (zbytek >= J.DT) { zbytek -= J.DT; J.krok(h); if (h.udalosti.length) { if (stav === 'menu') h.udalosti = h.udalosti.filter((u) => ['zasah', 'dopad', 'smrt', 'stit'].includes(u.typ) && !u.sef).map((u) => ({ ...u })); const z = stav; udalosti(); if (z !== stav) break; } }
  }
  if (vez && !h.veze.includes(vez)) vez = null;
  for (const v of h.veze) { modely.get(v.id)?.krok(v, cas, stav === 'pauza' ? 0 : dt); if (v.v.druh === 'plamen' && v.cil && v.vystrel < 0.17 && stav !== 'pauza') { efekty.plamen(v.x, 1.25, v.z, v.smer, v.v.dosah, v.v.sirka, v.volba === 'modry'); zvuk.vystrel('horak'); } if (v.v.druh === 'kolem' && v.cil) zvuk.vystrel('mixer'); }
  hmyz.krok(h, cas, VZDUCH); kresliStrely(); stul.dort.nastav(h.dort); stul.dort.krok(cas); stul.krok(cas, h); if (stav !== 'pauza') efekty.krok(dt * (stav === 'hra' ? 1 + (rych - 1) * 0.5 : 1));
  dosah.visible = false; mrizka.visible = !!vyber && stav === 'hra' && !VEZE[vyber].cesta; mrizkaC.visible = !!vyber && stav === 'hra' && !!VEZE[vyber].cesta; let nahled = null;
  if (duch) { const ok = kurzor && J.muzuStavet(h, duch.typ, ...kurzor), nad = kurzor && kurzor[0] >= 0 && kurzor[1] >= 0 && kurzor[0] < mapa.W && kurzor[1] < mapa.H; duch.m.koren.visible = !!nad; if (nad) { const p = J.kamStoji(h, duch.typ, ...kurzor), na = J.mistoPro(h, duch.typ, ...kurzor) ? p : mapa.stred(...kurzor); if (VEZE[duch.typ].cesta) duch.m.hlava.rotation.y = p.smer; if (VEZE[duch.typ].druh === 'podpora') nahled = { x: p.x, z: p.z, dosah: VEZE[duch.typ].urovne[0].dosah }; p.x = na.x; p.z = na.z; duch.m.koren.position.set(p.x, 0, p.z); ukazDosah(p.x, p.z, VEZE[duch.typ].urovne[0].dosah, ok); } }
  else if (vez && stav === 'hra') ukazDosah(vez.x, vez.z, vez.v.dosah);
  znacky.krok(h, cas, nahled); posunKameru(dt); if (stav === 'menu' && innerWidth > innerHeight) kam.setViewOffset(innerWidth, innerHeight, -innerWidth * 0.13, 0, innerWidth, innerHeight); else kam.clearViewOffset();
  if (stav !== 'menu') R.krok(h, vyber, vez, rych);
  r.render(scena, kam);
}
let minule = performance.now(), mereno = 0, snimku = 0;
function smycka(ted) { requestAnimationFrame(smycka); const dt = Math.min(0.1, (ted - minule) / 1000); minule = ted; mereno += dt; snimku++; if (mereno > 2.5) { if (snimku / mereno < 40 && hustota > 0.75) { hustota = Math.max(0.75, hustota * 0.8); rozmer(); } mereno = 0; snimku = 0; } krok(dt); }
akce.menu();
if (dotaz.has('test')) window.__dort = { krok, akce, J, r, get h() { return h; }, get mapa() { return mapa; }, get stav() { return stav; }, set vez(v) { vez = v; }, set kurzor(k) { kurzor = k; }, naObrazovku(x, z) { bod3.set(x, 0, z).project(kam); return [(bod3.x + 1) / 2 * innerWidth, (1 - bod3.y) / 2 * innerHeight]; }, set rych(x) { rych = x; } };
else requestAnimationFrame(smycka);
