// Spojuje pravidla s kreslením, rozhraním a zvukem.
import * as T from '../vendor/three.min.js';
import { vytvorMapu, POLE } from './jadro/mapa.js';
import * as J from './jadro/hra.js';
import { zabal, rozbal, nahled } from './jadro/ulozena.js';
import { tlum, omez, hladce } from './jadro/matika.js';
import { vytvorRadost } from './kresleni/radost.js';
import { vytvorOslavu } from './kresleni/oslava.js';
import { vytvorBilanci } from './ui/bilance.js';
import { vytvorNavod } from './ui/navod.js';
import { zapniOffline } from './offline.js';
import { VEZE } from './data/veze.js';
import { MAPY } from './data/mapy.js';
import * as kampan from './jadro/kampan.js';
import { TRIKY } from './data/triky.js';
import { postavStul } from './kresleni/stul.js';
import { postavVez } from './kresleni/veze3d.js';
import { vytvorHmyz } from './kresleni/hmyz3d.js';
import { STRELY_NOVE, vytvorVlocky } from './kresleni/veze3dNove.js';
import { kresliSouhru } from './kresleni/souhry3d.js';
import { vytvorEfekty } from './kresleni/castice.js';
import { vytvorHudbu, naladaHry } from './hudba.js';
import { vytvorCisla } from './ui/cisla.js';
import { vytvorPoskozeni } from './ui/poskozeni.js';
import { otevriNastaveni, VYCHOZI } from './ui/nastaveni.js';
import { vytvorKvalitu } from './kresleni/kvalita.js';
import { vytvorRozhrani, TYPY } from './ui/rozhrani.js';
import { muzuTrik, kamTrik, pouzijTrik } from './jadro/triky.js';
import { vytvorTriky3d, ikonyTriku } from './kresleni/triky3d.js';
import { vytvorStavy } from './kresleni/stavyVezi.js';
import { vytvorZnacky } from './ui/znacky.js';
import { vytvorPortrety } from './kresleni/portrety.js';
import { vytvorSefa3d } from './kresleni/sef3d.js';
import { vytvorSefbar } from './ui/sefbar.js';
import { vytvorAtlas } from './ui/atlas.js';
import { vytvorPostup } from './ui/postup.js';
import { opravPostup, vyplat } from './jadro/postup.js';
import { vyzvaDne } from './jadro/vyzva.js';
import { vytvorZvuk } from './zvuk.js';
import { t, nastavJazyk } from './texty.js';

const ui = document.getElementById('ui'), platno = document.getElementById('platno'), cisla = document.getElementById('cisla'), dotaz = new URLSearchParams(location.search);
const uloz = (k, v) => { try { localStorage.setItem('dort.' + k, JSON.stringify(v)); } catch { /* soukromé okno */ } }, nacti = (k, v) => { try { return JSON.parse(localStorage.getItem('dort.' + k)) ?? v; } catch { return v; } };
const nast = { obtiznost: 'stredni', mapa: MAPY[0].id, ...VYCHOZI(), ...nacti('nastaveni', {}) }, postup = opravPostup(nacti('postup', null)), ulozPostup = () => uloz('postup', postup);
// kampaň: rekordy jsou po mapách a obtížnostech, zamčenou mapu jde v menu jen prohlížet
const rekord = (m, o) => nacti(`rekord.${m}.${o}`, null), odemcena = (id) => kampan.odemcena(id, rekord); if (!odemcena(nast.mapa)) nast.mapa = MAPY[0].id;
let prohlizena = nast.mapa, nova = null;
const VZDUCH = 2.3, CEKANI = 8, BARVY_HMYZU = { mravenec: [0x9c4029, 0x7a2e1d], blecha: [0x8661ad], snek: [0xc26a3d, 0xe9c58f], moucha: [0x55657c, 0xd13b3b], housenka: [0x8fd14f, 0xffd23d], clanek: [0x8fd14f], beruska: [0xe2312f, 0x23262f], termit: [0xe2c48a, 0xb9551c], hovnival: [0x1f6f78, 0x0d3a42], pavouk: [0x6a55b0, 0x2b2540], mura: [0xe6cfa0, 0xb98d5a], srsen: [0xffc21f, 0x23262f], rohac: [0x5b2a86, 0xffc53d], kralovna: [0xa92d4d, 0xffc53d], general: [0xd9ab6a, 0x43260f] };

let r; try { r = new T.WebGLRenderer({ canvas: platno, antialias: true, powerPreference: 'high-performance' }); } catch { ui.innerHTML = `<section class="obrazovka"><div class="karta smalt"><p>${t('bezWebgl')}</p></div></section>`; throw new Error('WebGL není'); }
r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 0.95;
const kvalita = vytvorKvalitu(() => rozmer());

/** Obrázky věží do lišty: vyfotí se jednou z hotových 3D modelů. */
function vyfotVeze() {
  const c = document.createElement('canvas'), f = new T.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true }), s = new T.Scene(), k = new T.PerspectiveCamera(26, 1, 0.1, 50), o = {};
  f.setSize(176, 176); f.toneMapping = T.NeutralToneMapping; k.position.set(2.7, 3.5, 4.6); k.lookAt(0, 0.86, 0); const l = new T.DirectionalLight(0xfff4df, 3); l.position.set(-3, 6, 5); s.add(l, new T.HemisphereLight(0xe6f1ff, 0xbfa58a, 1.7));
  for (const typ of TYPY) { const m = postavVez(typ, 0); m.krok({ smer: 0.5, cil: 0, vystrel: 9, id: 0, v: { dosah: 3 } }, 0, 1); m.koren.scale.setScalar(typ === 'placacka' ? 0.8 : typ === 'mixer' ? 0.95 : 1); s.add(m.koren); f.render(s, k); o[typ] = c.toDataURL(); s.remove(m.koren); }
  for (const [id, m] of Object.entries(ikonyTriku())) { s.add(m); f.render(s, k); o[id] = c.toDataURL(); s.remove(m); }
  f.dispose(); return o;
}

const scena = new T.Scene(), kam = new T.PerspectiveCamera(27, 1, 5, 400), zvuk = vytvorZvuk(), efekty = vytvorEfekty(scena), radost = vytvorRadost(scena, efekty), oslava = vytvorOslavu(scena, efekty, zvuk), hmyz = vytvorHmyz(scena, kam), vlocky = vytvorVlocky(scena), triky3d = vytvorTriky3d(scena, efekty), stavy = vytvorStavy(scena, kam, efekty, zvuk), znacky = vytvorZnacky(cisla, naObrazovku), portrety = vytvorPortrety(hmyz.model), sef3d = vytvorSefa3d(scena, efekty, zvuk, VZDUCH);
let mapa, stul, h, hudba, stav = 'menu', modely = new Map(), vyber = null, vez = null, miri = null, cilTriku = null, mys = null, rych = 1, zbytek = 0, cas = 0, treseni = 0, zpomaleni = 0, brzda = 0, sefVlny = 0, odpocet = 0, vNastaveni = false;
const pohled = { x: 0, z: 0, priblizeni: 1, cx: 0, cz: 0, cp: 1 };

// ---------- kamera ----------
let zakladDal = 40;
function rozmer() {
  const w = innerWidth, v = innerHeight; r.setPixelRatio(kvalita.hustota); r.setSize(w, v, false); kam.aspect = w / v;
  // vzdálenost, ze které se vejde celý stůl; lišta dole ubírá kus obrazu
  const tan = Math.tan((kam.fov / 2) * Math.PI / 180), sir = (mapa?.W ?? 22) * POLE + 2.6, hl = (mapa?.H ?? 13) * POLE + 4.5; zakladDal = Math.max(sir / 2 / (tan * kam.aspect) * 1.0, hl / 2 / tan * 1.0); kam.updateProjectionMatrix();
}
function posunKameru(dt) {
  const m = (1 - 1 / pohled.cp) * mapa.W * POLE * 0.5 + 2, n = (1 - 1 / pohled.cp) * mapa.H * POLE * 0.6 + 2; pohled.cx = omez(pohled.cx, -m, m); pohled.cz = omez(pohled.cz, -n, n);
  for (const [a, b] of [['x', 'cx'], ['z', 'cz'], ['priblizeni', 'cp']]) pohled[a] += (pohled[b] - pohled[a]) * tlum(12, dt);
  treseni = Math.max(0, treseni - dt * 2.4); const d = zakladDal / pohled.priblizeni, u = 1.02, tr = nast.klid ? 0 : treseni * treseni * 0.7, vys = 1.9 / pohled.priblizeni;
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
const cislaStolu = vytvorCisla(cisla, (x, y, z) => { const p = naObrazovku(x, y, z); return Math.abs(bod3.x) > 1 || Math.abs(bod3.y) > 1 ? null : p; });
function naObrazovku(x, y, z) { bod3.set(x, y, z).project(kam); return [(bod3.x + 1) / 2 * innerWidth, (1 - bod3.y) / 2 * innerHeight]; }
const poskozeni = vytvorPoskozeni(cislaStolu, VZDUCH);
function cislo(text, x, y, z, barva = '#fff') { if (stav !== 'menu') cislaStolu.pridej(text, x, y, z, barva); }

// ---------- akce hráče ----------
function pripravMapu(def) { if (mapa?.id === def.id) return; stul?.zahod(); mapa = vytvorMapu(def); stul = postavStul(scena, mapa); postavMrizku(); kvalita.stul(stul.koren); }
function novaHra({ recepty = postup.recepty, vyzva = null } = {}) { const V = vyzva && vyzvaDne(vyzva); for (const m of modely.values()) { scena.remove(m.koren); m.zahod(); } modely = new Map(); pripravMapu(V ? V.mapa : MAPY.find((m) => m.id === prohlizena) ?? MAPY[0]); nova = null; h = J.novaHra(mapa, V ? V.hra : { obtiznost: nast.obtiznost, seminko: (Math.random() * 1e6) | 0, beh: Date.now(), recepty: [...recepty] }); vyber = null; vez = null; miri = null; zbytek = 0; cislaStolu.smaz(); poskozeni.smaz(); radost.smaz(); bilance.smaz(); oslava.smaz(); R.schovejObjev(); R.hlaska(''); navod.zrus(); odpocet = CEKANI; ukazDucha(null); triky3d.vymaz(); Object.assign(pohled, { cx: 0, cz: 0, cp: 1 }); zpomaleni = 0; sefVlny = 0; sefbar.schovej(); atlas.schovejKartu(); }
// Rozehraná hra se ukládá jen mezi vlnami. Kdo zavře stránku uprostřed vlny, začne ji znovu.
const rozehrana = () => nahled(nacti('rozehrana', null), MAPY);
function ulozHru() { if (stav !== 'menu' && h.stav === 'stavba' && h.vlna > 0) uloz('rozehrana', zabal(h)); }
const akce = {
  hrat() { if (!odemcena(prohlizena)) return; novaHra(); stav = 'hra'; R.zavriObr(); R.ukaz(true); if (chceNavod()) { kam.clearViewOffset(); posunKameru(1); kam.updateMatrixWorld(); navod.zacni(h); } }, znovu() { if (h.vyzva) akce.vyzva(h.vyzva); else akce.hrat(); },
  vyzva(den) { novaHra({ vyzva: den }); stav = 'hra'; R.zavriObr(); R.ukaz(true); R.hlaska(t('vyzva')); }, sdilej(_, tlacitko) { P.sdilejVyzvu(h.vyzva, tlacitko); }, dal() { stav = 'hra'; R.zavriObr(); R.ukaz(true); },
  pokracuj() { const u = rozehrana(); if (!u) return akce.menu(); if (!u.vyzva) { Object.assign(nast, { mapa: u.mapa, obtiznost: u.obtiznost }); prohlizena = u.mapa; } novaHra(u); if (!rozbal(h, nacti('rozehrana', null))) { uloz('rozehrana', null); return akce.menu(); } udalosti(); stav = 'hra'; R.zavriObr(); R.ukaz(true); },
  menu() { if (h) ulozHru(); novaHra(); stav = 'menu'; R.ukaz(false); ukazMenu(); ukazkaDoMenu(); },
  obtiznost(o) { nast.obtiznost = o; uloz('nastaveni', nast); ukazMenu(); },
  mapa(id) { if (id === prohlizena) return; prohlizena = id; if (odemcena(id)) { nast.mapa = id; uloz('nastaveni', nast); } akce.menu(); },
  dalsiMapa() { const d = kampan.nasledujici(mapa.id); if (!d || !odemcena(d)) return; prohlizena = nast.mapa = d; uloz('nastaveni', nast); akce.hrat(); },
  pauza() { if (stav === 'hra') { stav = 'pauza'; ukazPauzu(); } else if (stav === 'pauza') { stav = 'hra'; vNastaveni = false; R.zavriObr(); } }, zvuk() { zvuk.prepni(); ukazPauzu(); },
  nastaveni() { vNastaveni = true; otevriNastaveni(R, nast, zmenNastaveni, nacti('navod', null) === 'znovu'); }, zpet() { if (stav === 'menu') ukazMenu(); else ukazPauzu(); },
  rychlost() { rych = rych % 3 + 1; }, vybrana: () => vyber,
  vyber(typ) { if (stav !== 'hra') return; if (vyber === typ || (typ && !J.povolena(h, typ))) typ = null; if (typ && h.cukr < J.cenaVeze(h, typ)) { R.nejde(); zvuk.nejde(); typ = null; } else zvuk.klik(); vyber = typ; vez = null; miri = null; R.popis(typ); ukazDucha(typ); kurzor = null; },
  vAtlasu: () => atlas.pocet(), atlas(d) { if (stav === 'hra') akce.pauza(); atlas.zapis(); atlas.otevri(d); },
  cistit() { const v = h.veze.filter((v) => v.sit > 0).sort((a, b) => a.sit - b.sit)[0]; if (v) J.ocisti(h, v); },
  miri: () => miri, objevene: () => nacti('souhry', []),
  trik(id) { // druhé klepnutí na stejné tlačítko míření zruší
    if (stav !== 'hra') return; if (miri === id) return akce.zrus();
    if (!muzuTrik(h, id)) { R.nejdeTrik(id); zvuk.nejde(); return; }
    akce.zrus(); miri = id; cilTriku = mys && naStole(...mys) ? { x: bod3.x, z: bod3.z } : null; R.popis(id); zvuk.klik();
  },
  vlna() { if (stav === 'hra' && J.pustVlnu(h)) zvuk.vlna(); },
  vylepsi(volba) { if (!vez) return; if (vez.uroven === 2 && !volba) return; if (J.vylepsi(h, vez, volba ?? null)) return; R.nejde(); zvuk.nejde(); },
  prodej() { if (vez) { J.prodej(h, vez); vez = null; } }, mireni() { if (vez) { vez.mireni = J.MIRENI[(J.MIRENI.indexOf(vez.mireni) + 1) % 4]; zvuk.klik(); } }, zrus() { vyber = null; vez = null; miri = null; R.popis(null); ukazDucha(null); },
};
const obrazky = vyfotVeze(); let R = vytvorRozhrani(ui, akce, obrazky, zvuk, portrety.foto);
const navod = vytvorNavod(ui, { naObrazovku: (x, z) => naObrazovku(x, 0, z), klid: () => nast.klid }, () => uloz('navod', 'hotovo'));
/** Návod se ukáže jen jednou a jen tomu, kdo ještě nehrál. */
function chceNavod() { const v = nacti('navod', null); return v ? v === 'znovu' : !postup.pocty.maxVlna && !MAPY.some((m) => ['lehka', 'stredni', 'tezka'].some((o) => rekord(m.id, o))); }
const bilance = vytvorBilanci(ui, obrazky), sefbar = vytvorSefbar(ui, portrety, (x) => R.hlaska(x)), atlas = vytvorAtlas(ui, portrety, zvuk, { nacti, uloz, otevrit: (d) => akce.atlas(d) }), P = vytvorPostup(ui, { postup, uloz: ulozPostup, ikony: obrazky, zvuk, atlas: () => akce.atlas(), vAtlasu: () => akce.vAtlasu(), hrajVyzvu: (den) => akce.vyzva(den), nastaveni: () => akce.nastaveni() });
function zmenNastaveni(k, v) {
  if (k === 'navod') { uloz('navod', 'znovu'); zvuk.klik(); return; }
  if (k === 'jazyk') { nastavJazyk(v); R.zahod(); R = vytvorRozhrani(ui, akce, obrazky, zvuk, portrety.foto); R.ukaz(stav !== 'menu'); atlas.schovejKartu(); akce.nastaveni(); return; }
  nast[k] = v; uloz('nastaveni', nast); pouzijNastaveni(k); if (k === 'efekty') zvuk.stavba(); else if (k !== 'hudba') zvuk.klik();
}
function pouzijNastaveni(k) { zvuk.hlasitost({ hudba: nast.hudba / 10, efekty: nast.efekty / 10 }); document.documentElement.classList.toggle('klid', nast.klid); if (!k || k === 'kvalita') kvalita.nastav(nast.kvalita); }
/** Připíše hvězdy za hru do kuchařky (každou jen jednou) a vrátí řádek na závěrečnou kartu. */
function odmen() { if (h.vyzva && (h.vyhrano || h.stav === 'konec')) { P.zapisVyzvu(h); uloz('rozehrana', null); } const n = vyplat(postup, h); if (n) ulozPostup(); return P.zisk(n); }
function ukazPauzu() { vNastaveni = false; R.pauza(P.okolnosti(h.vyzva)); }
function ukazMenu() { vNastaveni = false; R.menu({ ...nast, mapa: prohlizena }, { rekord, odemcena }, rozehrana()); P.cedulky(); }

function klepni(x, y, dotyk) {
  if (oslava.bezi) return oslava.preskoc(); const p = naStole(x, y); if (!p || stav !== 'hra') return; const [s, q] = mapa.pole(p.x, p.z), tam = h.veze.find((v) => v.s === s && v.r === q);
  if (tam && J.ocisti(h, tam)) return;
  if (tam) { vyber = null; ukazDucha(null); R.popis(null); vez = vez === tam ? null : tam; zvuk.klik(); return; }
  if (!vyber) { vez = null; return; }
  if (!J.mistoPro(h, vyber, s, q)) { zvuk.nejde(); return; }
  // na dotyku první klepnutí ukáže dosah, druhé na stejné místo postaví
  if (dotyk && (!kurzor || kurzor[0] !== s || kurzor[1] !== q)) { kurzor = [s, q]; return; }
  if (J.postav(h, vyber, s, q)) { if (h.cukr < J.cenaVeze(h, vyber)) akce.zrus(); kurzor = null; } else { R.nejde(); zvuk.nejde(); }
}
/** Míření trikem: prst nebo myš ukazuje, puštění trik použije. Puštění mimo stůl nebo na tlačítku ho zruší. */
function miritTrikem(x, y) { const p = naStole(x, y); cilTriku = p ? { x: p.x, z: p.z } : null; }
function pustTrik(e) {
  miritTrikem(e.clientX, e.clientY); if (document.elementFromPoint(e.clientX, e.clientY) !== platno) return akce.zrus();
  if (cilTriku && pouzijTrik(h, miri, cilTriku.x, cilTriku.z)) { miri = null; R.popis(null); } else { zvuk.nejde(); if (h.stav !== 'vlna') akce.zrus(); }
}
const prsty = new Map(); let tah = null;
platno.addEventListener('pointerdown', (e) => { zvuk.start(); platno.setPointerCapture(e.pointerId); prsty.set(e.pointerId, [e.clientX, e.clientY]); if (prsty.size === 1) tah = { x: e.clientX, y: e.clientY, cx: pohled.cx, cz: pohled.cz, hybal: false, tl: e.button, mir: !!miri && e.button !== 2 }; else { const [a, b] = [...prsty.values()]; tah = { stip: Math.hypot(a[0] - b[0], a[1] - b[1]), cp: pohled.cp, hybal: true }; } if (tah.mir) miritTrikem(e.clientX, e.clientY); });
platno.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse') { mys = [e.clientX, e.clientY]; if (miri) miritTrikem(...mys); }
  if (e.pointerType === 'mouse' && vyber && stav === 'hra') { const p = naStole(e.clientX, e.clientY); kurzor = p ? mapa.pole(p.x, p.z) : null; }
  if (!prsty.has(e.pointerId) || !tah) return; prsty.set(e.pointerId, [e.clientX, e.clientY]);
  if (tah.stip) { const [a, b] = [...prsty.values()]; if (b) pohled.cp = omez(tah.cp * Math.hypot(a[0] - b[0], a[1] - b[1]) / tah.stip, 1, 3); return; }
  if (tah.mir) { if (miri) miritTrikem(e.clientX, e.clientY); return; }
  const dx = e.clientX - tah.x, dy = e.clientY - tah.y; if (Math.hypot(dx, dy) > 9) tah.hybal = true;
  if (tah.hybal) { const k = 2 * zakladDal / pohled.priblizeni * Math.tan((kam.fov / 2) * Math.PI / 180) / innerHeight; pohled.cx = tah.cx - dx * k; pohled.cz = tah.cz - dy * k * 1.2; }
});
const pust = (e) => { if (tah?.mir && miri) { if (e.type === 'pointerup') pustTrik(e); else akce.zrus(); } else if (tah && !tah.mir && !tah.hybal && prsty.size === 1 && e.type === 'pointerup') { if (tah.tl === 2) akce.zrus(); else klepni(e.clientX, e.clientY, e.pointerType !== 'mouse'); } prsty.delete(e.pointerId); if (!prsty.size) tah = null; };
platno.addEventListener('pointerup', pust); platno.addEventListener('pointercancel', pust); platno.addEventListener('contextmenu', (e) => e.preventDefault());
platno.addEventListener('wheel', (e) => { e.preventDefault(); pohled.cp = omez(pohled.cp * Math.exp(-e.deltaY * 0.0012), 1, 3); }, { passive: false });
addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey) return; const c = +e.key;
  if (oslava.bezi) { if (e.code === 'KeyM') zvuk.prepni(); else if (['Escape', 'Enter', 'NumpadEnter', 'Space'].includes(e.code)) { e.preventDefault(); oslava.preskoc(); } return; }
  if (stav === 'menu' && /^Arrow(Left|Right)$/.test(e.key)) { const d = (e.key === 'ArrowLeft' ? kampan.predchozi : kampan.nasledujici)(prohlizena); if (d) akce.mapa(d); return; }
  if (e.key === 'Escape') { if (vNastaveni) akce.zpet(); else if (stav === 'hra' && (vyber || vez || miri)) akce.zrus(); else akce.pauza(); } else if (e.code === 'KeyP') akce.pauza(); else if (e.code === 'KeyA') akce.atlas(); else if (e.code === 'KeyM') { zvuk.prepni(); if (stav === 'pauza') ukazPauzu(); } else if (stav !== 'hra') return;
  else if (c >= 1 && c <= TYPY.length) akce.vyber(TYPY[c - 1]); else if (e.code === 'Space') { e.preventDefault(); akce.vlna(); } else if (e.code === 'KeyF') akce.rychlost(); else if (e.code === 'KeyU') akce.vylepsi(); else if (e.code === 'KeyX') akce.prodej(); else if (e.code === 'KeyT') akce.mireni(); else if (e.code === 'KeyC') akce.cistit(); else for (const [id, T] of Object.entries(TRIKY)) if (e.code === 'Key' + T.klavesa) akce.trik(id);
});
addEventListener('resize', rozmer); addEventListener('pagehide', ulozHru); document.addEventListener('visibilitychange', () => { if (document.hidden) ulozHru(); if (document.hidden && stav === 'hra' && h.stav === 'vlna') akce.pauza(); });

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
  if (stav === 'hra') P.udalosti(h);
  for (const u of h.udalosti) switch (u.typ) {
    case 'postaveno': { const m = postavVez(u.vez.typ, u.vez.uroven, u.vez.volba); m.koren.position.set(u.vez.x, 0, u.vez.z); scena.add(m.koren); modely.set(u.vez.id, m); if (stav === 'hra') { const dosedla = () => { m.skoc(); efekty.kruh(u.vez.x, u.vez.z, 1.8, 0xffffff); efekty.prstenec(u.vez.x, u.vez.z, 0xfff6e6, 11, 4.5); efekty.kusy(u.vez.x, 0.2, u.vez.z, [0xdba85c, 0xf2cf8d], 7, 6); treseni = Math.max(treseni, 0.28); (u.vez.typ === 'lednice' ? zvuk.lednice : zvuk.stavba)(u.vez.x); }; if (nast.klid) dosedla(); else radost.pad(m.koren, dosedla); } break; }
    case 'vylepseno': { const s = modely.get(u.vez.id); if (s) { scena.remove(s.koren); s.zahod(); } const m = postavVez(u.vez.typ, u.vez.uroven, u.vez.volba); m.koren.position.set(u.vez.x, 0, u.vez.z); scena.add(m.koren); modely.set(u.vez.id, m); if (nast.klid) { m.skoc(); efekty.kruh(u.vez.x, u.vez.z, 2.1, 0xffc53d); } else radost.otocka(m.koren, u.vez.uroven, () => m.skoc()); if (u.vez.volba) { cislo(t(u.vez.volba) + '!', u.vez.x, 2.6, u.vez.z, '#ffd86b'); treseni = Math.max(treseni, 0.4); } zvuk.vylepseni(); break; }
    case 'prodano': { const s = modely.get(u.vez.id); if (s) { scena.remove(s.koren); s.zahod(); modely.delete(u.vez.id); } efekty.dym(u.vez.x, 0.5, u.vez.z, 0xffffff, 9, 4); efekty.kusy(u.vez.x, 0.6, u.vez.z, [0xffffff, 0xdfe9f7], 9, 6); cislo('+' + u.cena, u.vez.x, 1, u.vez.z, '#ffe08a'); zvuk.prodej(); break; }
    case 'vystrel': zvuk.vystrel(u.vez.typ, u.vez.volba, u.vez.x); break;
    case 'zasah': if (u.vez === 'zmrzlina') { efekty.kusy(u.x, u.let ? VZDUCH : 0.4, u.z, [0xffb3d1, 0xffffff], 5, 4); efekty.kruh(u.x, u.z, 1.7, 0xbfe6ff); } else if (u.vez === 'placacka') { efekty.jiskry(u.x, VZDUCH + 0.4, u.z, 0xffffff, 7, 7); } else if (u.vez === 'popkorn') efekty.kusy(u.x, u.let ? VZDUCH : 0.4, u.z, [0xfffbef, 0xfff0c2, 0xf2b84b], 3, 4); else if (u.vez === 'med') efekty.jiskry(u.x, u.let ? VZDUCH : 0.5, u.z, 0xffc21f, 4, 4); else efekty.kusy(u.x, u.let ? VZDUCH : 0.4, u.z, [0x2b2320], 2, 3); zvuk.zasah(u.x); break;
    case 'souhra': kresliSouhru(efekty, u, u.let ? VZDUCH : 0.5); zvuk.souhra(); { const zna = nacti('souhry', []); if (stav === 'hra' && !zna.includes(u.id)) { uloz('souhry', [...zna, u.id]); R.objev(u.id); zvuk.objev(); } } break;
    case 'lep': efekty.kusy(u.x, 0.15, u.z, [0xffac1c, 0xffd06a], 5, 3); if (stav === 'hra') atlas.zneskodnil(u.druh); efekty.kruh(u.x, u.z, 1, 0xffc53d); zvuk.lep(u.x); break;
    case 'trik': zvuk[u.id](u.x); if (u.id === 'mleko') { efekty.kusy(u.x, 0.4, u.z, [0xffffff, 0xe3eefb], 22, 9); efekty.kruh(u.x, u.z, 3.4, 0xffffff); } break;
    case 'drc': efekty.kusy(u.x, 0.4, u.z, [0xfff3dc, 0xd79a5b], 5, 6); efekty.kruh(u.x, u.z, 1.3, 0xfff3dc); zvuk.dopad(u.x); treseni = Math.max(treseni, 0.35); break;
    case 'plac': efekty.kruh(u.x, u.z, u.r * 1.3, 0xffffff); efekty.kruh(u.x, u.z, u.r * 0.8, 0xffe0a3); efekty.dym(u.x, 0.2, u.z, 0xfff3dc, 9, 7); efekty.jiskry(u.x, 0.6, u.z, 0xffe96b, 12, 9); treseni = Math.max(treseni, 0.75); zvuk.plac(u.x); break;
    case 'dopad': efekty.kusy(u.x, 0.3, u.z, [0xd99a4e, 0xf6d69a, 0x8a5229], 14, 8); efekty.kruh(u.x, u.z, u.r, 0xffe0a3); efekty.dym(u.x, 0.2, u.z, 0xf6e3c0, 4, 3); zvuk.dopad(u.x); break;
    case 'blesk': for (let i = 0; i <= 7; i++) efekty.jiskry(u.x + (u.x2 - u.x) * i / 7, VZDUCH + 0.4 + (Math.random() - 0.5) * 0.5, u.z + (u.z2 - u.z) * i / 7, 0xffe96b, 1, 1); break;
    case 'stit': efekty.jiskry(u.x, 0.7, u.z, 0x7fd4ff, 12, 6); break;
    case 'smrt': efekty.kusy(u.x, u.let ? VZDUCH : 0.4, u.z, BARVY_HMYZU[u.druh], u.sef ? 46 : 9, u.sef ? 12 : 6); cislo('+' + u.odmena, u.x, u.let ? VZDUCH + 0.5 : 1, u.z); if (u.sef) { treseni = 1; efekty.kruh(u.x, u.z, 6, 0xffc53d); efekty.kruh(u.x, u.z, 3.4, 0xffffff); efekty.prstenec(u.x, u.z, 0xfff0d0, 18, 9); efekty.jiskry(u.x, 1.2, u.z, 0xffd23d, 40, 19); efekty.jiskry(u.x, 1.2, u.z, 0xffffff, 14, 9); efekty.kusy(u.x, 1, u.z, [0xffffff, 0xdfe9f7], 22, 13); zpomal(1.3, 0.2); zvuk.sef(); } else zvuk.smrt(u.druh, u.x); break;
    case 'kradez': efekty.kusy(u.x, 1.3, u.z, [0xf0c27a, 0xd9486e, 0xfff6ea], 8 + u.kolik * 3, 6); zvuk.kradez(u.x); if (u.kolik >= 3) treseni = 0.7; break;
    case 'utek': cislo('−' + u.kolik, u.x, 1.2, u.z, '#ff8a7a'); zvuk.utek(); break;
    case 'vraceno': cislo(t('vratil'), mapa.dort.x, 3.4, mapa.dort.z, '#9bf0b0'); zvuk.vraceno(); radost.drobky(u.x, 0.9, u.z, mapa.dort, u.kolik, (x, y, z) => { efekty.jiskry(x, y, z, 0x9bf0b0, 9, 5); efekty.kusy(x, y, z, [0xf0c27a, 0xfff6ea], 4, 3); stul.dort.skoc(); zvuk.naDort(); }); break;
    case 'poklop': cislo(t('nedosahl'), u.x, 1.9, u.z, '#bfe6ff'); efekty.kruh(u.x, u.z, 2.4, 0xbfe6ff); zvuk.vraceno(); break;
    case 'dopeceno': cislo(t('dopeceno'), mapa.dort.x, 3, mapa.dort.z, '#9bf0b0'); efekty.dym(mapa.dort.x, 2, mapa.dort.z, 0xf6e3c0, 8, 4); break;
    case 'vlna': { bilance.zacatek(h); atlas.vlna(J.slozeni(h, u.cislo)); R.hlaska(`${t('vlna')} ${u.cislo}`); if (u.brzy) cislo('+' + u.brzy, mapa.dort.x, 3, mapa.dort.z, '#ffe08a'); break; }
    case 'vlnaHotova': { odpocet = CEKANI; const n = zapisRekord(0, u.cislo); nova ??= n; if (u.cislo !== h.cilVln) { R.hlaska(''); bilance.konec(h, u.cislo, u.bonus, n ? `${t('novaMapa')}: <b>${t('mapa_' + n)}</b>` : ''); if (n) zvuk.vyhra(); else zvuk.hotovo(); } if (u.cislo > h.cilVln && !h.vyzva) { odmen(); P.zapisHru(h); } ulozHru(); break; }
    case 'vyhra': stav = 'konec'; zapisRekord(u.hvezdy); zaver(true, odmen()); if (h.vyzva) h.stav = 'konec'; else ulozHru(); break;
    case 'prohra': stav = 'konec'; uloz('rozehrana', null); zapisRekord(); zaver(false, P.zapisHru(h) + odmen()); break;
    case 'sef': if (sefVlny === h.vlna) break; sefVlny = h.vlna; zpomal(1.6, 0.35); // ohlásí se jen první šéf vlny
    default: stavy.udalost(u); sefbar.udalost(u); treseni = Math.max(treseni, sef3d.udalost(u));
  }
  h.udalosti.length = 0;
}
/** Uloží zlepšený rekord a vrátí id mapy, která se tím odemkla (jinak null). */
function zapisRekord(hvezdy = 0, prezito = 0) { if (h.vyzva) { atlas.zapis(); return null; } const n = kampan.zlepsi(rekord(mapa.id, h.obtiznost), { vlna: h.vlna, prezito, hvezdy }), dalsi = kampan.nasledujici(mapa.id), byla = dalsi && odemcena(dalsi); atlas.zapis(); if (n) uloz(`rekord.${mapa.id}.${h.obtiznost}`, n); return dalsi && !byla && odemcena(dalsi) ? dalsi : null; }
/** Nejdřív oslava nad stolem, nebo chvilka ticha nad prázdným talířem, pak karta. Hvězdy, rekord i uložení jsou hotové předem, o nic nejde přijít. */
function zaver(vyhra, zisk) {
  const co = { ...coDal(), zisk }; akce.zrus(); bilance.smaz(); sefbar.schovej();
  if (vyhra) { R.hlaska(t('vyhra')); zvuk.vyhra(); if (!nast.klid) Object.assign(pohled, { cx: mapa.dort.x * 0.5, cz: mapa.dort.z * 0.3, cp: 1.35 }); } else { treseni = 0.8; efekty.dym(mapa.dort.x, 0.8, mapa.dort.z, 0xffffff, 12, 5); zvuk.prohra(); }
  oslava.zacni(vyhra, nast.klid, () => { Object.assign(pohled, { cx: 0, cz: 0, cp: 1 }); R.konec(h, vyhra, co); });
}
const coDal = () => { const d = kampan.nasledujici(mapa.id); return { dalsi: d && odemcena(d) ? d : null, nova }; };
/** V menu za kartou běží malá ukázka: pár věží a nekonečný zástup. */
function ukazkaDoMenu() { h.cukr = 1e6; for (const [typ, s, q, u] of mapa.def.ukazka ?? []) { const v = J.postav(h, typ, s, q); for (let i = 0; v && i < u; i++) J.vylepsi(h, v); } h.udalosti = h.udalosti.filter((u) => u.typ === 'postaveno'); udalosti(); for (const v of h.veze) { const s = modely.get(v.id); scena.remove(s.koren); const m = postavVez(v.typ, v.uroven); m.koren.position.set(v.x, 0, v.z); scena.add(m.koren); modely.set(v.id, m); } }

/** Čas na chvilku zpomalí a pak se plynule rozběhne: když šéf přileze a když padne. Zrychlená hra zpomalí stejně. */
function zpomal(sek, kolik) { if (!nast.klid) { zpomaleni = sek; brzda = kolik; } }
function tempo(dt) { if (navod.tempo < 1) dt *= navod.tempo / rych; if (zpomaleni <= 0 || stav === 'pauza') return dt; zpomaleni -= dt; return dt * (1 - (1 - brzda / rych) * hladce(0, 0.7, zpomaleni)); }
function krok(skutecne) {
  const dt = tempo(skutecne); cas += dt;
  if (stav === 'hra' || stav === 'menu') {
    if (stav === 'menu') { h.vlna = Math.min(h.vlna, 12); h.dort = h.drobku; h.ztraceno = 0; if (h.stav === 'stavba') { h.vlna = 3 + ((cas / 20) | 0) % 9; J.pustVlnu(h); h.udalosti.length = 0; } }
    zbytek = Math.min(zbytek + dt * (stav === 'hra' ? rych : 1), 0.25); while (zbytek >= J.DT) { zbytek -= J.DT; J.krok(h); if (h.udalosti.length) { if (stav === 'menu') h.udalosti = h.udalosti.filter((u) => ['zasah', 'dopad', 'smrt', 'stit', 'koule', 'kouleRozbita'].includes(u.typ) && !u.sef).map((u) => ({ ...u })); const z = stav; udalosti(); if (z !== stav) break; } }
  }
  if (vez && !h.veze.includes(vez)) vez = null;
  const pracuje = { mixer: 0, horak: 0 }; for (const v of h.veze) { modely.get(v.id)?.krok(v, cas, stav === 'pauza' ? 0 : dt); if (v.v.druh === 'plamen' && v.cil && v.vystrel < 0.17 && stav !== 'pauza') { efekty.plamen(v.x, 1.25, v.z, v.smer, v.v.dosah, v.v.sirka, v.volba === 'modry'); pracuje.horak++; } if (v.v.druh === 'kolem' && v.cil) pracuje.mixer++; }
  zvuk.tise = stav === 'menu'; zvuk.smycky(stav === 'hra' ? pracuje : {});
  if (zvuk.ctx) { hudba ??= vytvorHudbu(zvuk.ctx, zvuk.vystupHudby); hudba.krok(...naladaHry(h, stav === 'konec' && oslava.vyhra && !oslava.bezi ? 'menu' : stav), stav === 'pauza'); }
  hmyz.krok(h, cas, VZDUCH); stavy.krok(h, modely, cas, stav === 'pauza' ? 0 : dt); sef3d.krok(h); kresliStrely(); stul.dort.nastav(h.dort - radost.naCeste); stul.dort.krok(cas, dt); stul.krok(cas, h); if (stav !== 'pauza') { const d = dt * (stav === 'hra' ? 1 + (rych - 1) * 0.5 : 1); efekty.krok(d); radost.krok(d); bilance.krok(skutecne); oslava.krok(skutecne, mapa, [...modely.values()], nast.klid); } ui.classList.toggle('vMenu', stav === 'menu'); ui.classList.toggle('slavi', oslava.bezi && oslava.vyhra);
  dosah.visible = false; mrizka.visible = !!vyber && stav === 'hra' && !VEZE[vyber].cesta; mrizkaC.visible = !!vyber && stav === 'hra' && !!VEZE[vyber].cesta; let nahled = null;
  if (duch) { const ok = kurzor && J.muzuStavet(h, duch.typ, ...kurzor), nad = kurzor && kurzor[0] >= 0 && kurzor[1] >= 0 && kurzor[0] < mapa.W && kurzor[1] < mapa.H; duch.m.koren.visible = !!nad; if (nad) { const p = J.kamStoji(h, duch.typ, ...kurzor), na = J.mistoPro(h, duch.typ, ...kurzor) ? p : mapa.stred(...kurzor); if (VEZE[duch.typ].cesta) duch.m.hlava.rotation.y = p.smer; if (VEZE[duch.typ].druh === 'podpora') nahled = { x: p.x, z: p.z, dosah: VEZE[duch.typ].urovne[0].dosah }; p.x = na.x; p.z = na.z; duch.m.koren.position.set(p.x, 0, p.z); ukazDosah(p.x, p.z, J.vlastnostiVeze(h, duch.typ, 0).dosah, ok); } }
  else if (vez && stav === 'hra') ukazDosah(vez.x, vez.z, vez.v.dosah);
  vlocky.krok(h, cas, nahled); if (miri && (stav === 'menu' || stav === 'konec' || h.stav !== 'vlna')) akce.zrus(); triky3d.krok(h, cas, stav === 'pauza' ? 0 : dt, miri && cilTriku ? { id: miri, ...cilTriku, kam: kamTrik(h, miri, cilTriku.x, cilTriku.z) } : null); posunKameru(skutecne); if (stav === 'menu' && innerWidth > innerHeight) kam.setViewOffset(innerWidth, innerHeight, -innerWidth * 0.13, 0, innerWidth, innerHeight); else kam.clearViewOffset();
  if (stav === 'hra' && nast.poskozeni) poskozeni.krok(h, dt); if (stav !== 'pauza') cislaStolu.krok(skutecne);
  const samaVlna = nast.samy && stav === 'hra' && h.stav === 'stavba' && h.vlna > 0; if (samaVlna && (odpocet -= skutecne * rych) <= 0) akce.vlna();
  navod.krok(skutecne, { h, vyber, vez, miri }, stav === 'hra'); if (navod.id === 'vezNaStole') bilance.schovej();
  if (stav !== 'menu') R.krok(h, vyber, vez, rych, miri, samaVlna ? odpocet / CEKANI : 0); znacky.krok(h, stav === 'hra'); sefbar.krok(h, stav === 'hra' || stav === 'pauza', skutecne); atlas.krok(skutecne, stav === 'hra');
  r.render(scena, kam);
}
let minule = performance.now();
function smycka(ted) { requestAnimationFrame(smycka); const dt = Math.min(0.1, (ted - minule) / 1000); minule = ted; kvalita.snimek(dt); krok(dt); }
pouzijNastaveni(); akce.menu(); zapniOffline(ui);
if (dotaz.has('test')) window.__dort = { krok, akce, J, r, R, zvuk, postup, get hudba() { return hudba; }, get h() { return h; }, get mapa() { return mapa; }, get stav() { return stav; }, set vez(v) { vez = v; }, set kurzor(k) { kurzor = k; }, set cilTriku(c) { cilTriku = c; }, get miri() { return miri; }, pouzijTrik, navod, naObrazovku(x, z) { bod3.set(x, 0, z).project(kam); return [(bod3.x + 1) / 2 * innerWidth, (1 - bod3.y) / 2 * innerHeight]; }, set rych(x) { rych = x; }, pohled };
else requestAnimationFrame(smycka);
