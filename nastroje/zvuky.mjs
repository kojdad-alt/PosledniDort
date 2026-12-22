// Změří zvuky bez poslouchání: odehraje je ve skrytém Chromu do paměti a vypíše hlasitost a ostrost.
// node nastroje/zvuky.mjs [složka pro WAV]    „ostrost“ = podíl energie nad 2 kHz (tam zvuk řeže do uší), „těžiště“ = kde je zvuku nejvíc
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const koren = path.resolve(process.env.KOREN ?? path.join(import.meta.dirname, '..')), kam = process.argv[2];
const puppeteer = (await import('file:///' + createRequire(process.env.PUPPETEER_OD ?? path.join(koren, 'x.js')).resolve('puppeteer-core'))).default;
const srv = http.createServer((q, o) => { const f = path.join(koren, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (q.url === '/prazdna') return o.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html>'); if (!f.startsWith(koren) || !fs.existsSync(f)) return o.writeHead(404).end(); o.writeHead(200, { 'content-type': 'text/javascript' }); fs.createReadStream(f).pipe(o); }).listen(0);
const b = await puppeteer.launch({ executablePath: ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((c) => fs.existsSync(c)), headless: true, args: ['--mute-audio'] });
const s = await b.newPage(); s.on('pageerror', (e) => console.log('CHYBA', e.message)); await s.goto(`http://localhost:${srv.address().port}/prazdna`);
const vys = await s.evaluate(async () => {
  const SR = 44100, V = (...k) => (z) => k.forEach((x) => ['mixer', 'horak'].includes(x) ? z.smycky?.({ [x]: 1 }) : z.vystrel?.(x)); // mixér a hořák hučí ve smyčce
  // „bitva“: hustá střelba všech druhů věží, jak ji hráč slyší dlouhé minuty; hlavně tahle nesmí unavovat
  const bitva = (z, t) => { const i = Math.round(t * 20); z.smycky?.({ mixer: 1, horak: 1 }); ['peprenka', 'zmrzlina', 'placacka', 'toustovac', 'popkorn'].forEach((x, k) => { if (i % [3, 14, 9, 26, 11][k] === 0) z.vystrel?.(x); }); if (i % 17 === 0) z.vystrel?.('med', 'vcely'); if (i % 21 === 0) z.lep?.(); if (i % 40 > 30) z.hryzani?.(); if (i % 4 === 0) z.zasah?.('peprenka'); if (i % 9 === 0) z.smrt?.('mravenec'); if (i % 26 === 13) z.dopad?.(); };
  const SCENY = {
    bitva: [5, bitva, true], pepřenka: [0.6, V('peprenka')], zmrzlina: [0.6, V('zmrzlina')], toustovač: [0.6, V('toustovac')], mixér: [0.6, V('mixer')], hořák: [0.6, V('horak')], plácačka: [0.6, V('placacka')], popkorn: [0.6, V('popkorn')], ...Object.fromEntries(['gatling', 'chilli', 'mrazak', 'poleva', 'dvojity', 'spaleny', 'elektro', 'obri', 'kino', 'slany', 'vcely'].map((v) => [v, [0.6, (z) => z.vystrel?.('peprenka', v)]])), med: [0.6, (z) => z.lep?.()], lednice: [0.6, (z) => z.lednice?.()], váleček: [2.2, (z) => z.valecek?.()], mléko: [0.9, (z) => z.mleko?.()], 'vařečka letí': [0.6, (z) => z.varecka?.()], vařečka: [0.6, (z) => z.plac?.()], souhra: [0.6, (z) => z.souhra?.()], 'nová souhra': [1.1, (z) => z.objev?.()], úspěch: [1, (z) => z.vyhraMala?.()],
    smrt: [0.6, (z) => z.smrt?.('mravenec')], dopad: [0.6, (z) => z.dopad?.()], krádež: [0.8, (z) => z.kradez?.()], vráceno: [0.8, (z) => z.vraceno?.()], 'na dortu': [0.6, (z) => z.naDort?.()], útěk: [0.8, (z) => z.utek?.()], stavba: [0.6, (z) => z.stavba?.()], vylepšení: [0.8, (z) => z.vylepseni?.()], 'vlna začíná': [0.9, (z) => z.vlna?.()], 'vlna hotová': [1.1, (z) => z.hotovo?.()], šéf: [1.2, (z) => z.sef?.()], výhra: [1.8, (z) => z.vyhra?.()], ohňostroj: [0.6, (z) => z.bouchacka?.()], oslava: [4.5, (z, t) => { const i = Math.round(t * 20); if (i === 1) z.vyhra?.(); if (i % 8 === 4 && t < 3.8) z.bouchacka?.((i % 24) - 12); }, true], 'věž mimo': [0.8, (z) => z.vyrazeno?.()], hlodání: [0.5, (z) => z.hryzani?.()], pavučina: [0.6, (z) => z.pavucina?.()], 'pavučina pryč': [0.6, (z) => z.ocisteno?.()], 'příchod šéfa': [1.5, (z) => z.sefPrichod?.()], nápřah: [1.4, (z) => z.napriah?.()], zuřivost: [1, (z) => z.zurivost?.()], přerušeno: [0.8, (z) => z.preruseno?.()], dupnutí: [1, (z) => z.dupnuti?.()], rozkaz: [0.8, (z) => z.rozkaz?.()], snůška: [0.8, (z) => z.snuska?.()], nálet: [0.9, (z) => z.nalet?.()],
    nejde: [0.5, (z) => z.nejde?.()], klik: [0.4, (z) => z.klik?.()],
    'hudba klid': [12, null, 0, ['klid', 0.2]], 'hudba vlna': [12, null, 0, ['vlna', 0.2]], 'hudba boj': [12, null, 0, ['vlna', 1]], 'hudba šéf': [12, null, 0, ['sef', 1]], 'bitva s hudbou': [12, bitva, true, ['vlna', 1]],
  };
  const out = {};
  for (const [jm, [delka, hraj, stale, hudba]] of Object.entries(SCENY)) {
    localStorage.clear(); const C = new OfflineAudioContext(1, SR * delka, SR); C.close = C.resume = () => Promise.resolve(); window.AudioContext = function () { return C; };
    performance.now = () => 1e4 + C.currentTime * 1000; const { vytvorZvuk } = await import('/src/zvuk.js'), z = vytvorZvuk(); z.start(); for (const h of [z.hudba]) h?.hlasitost?.(0);
    const pust = OfflineAudioContext.prototype.resume, m = hudba && (await import('/src/hudba.js')).vytvorHudbu(C, z.vystupHudby, 5); if (m) { while (!m.pripraveno) await new Promise((r) => setTimeout(r, 10)); m.krok(...hudba); m.naplno(); m.planuj(1.5); }
    const kdy = (t) => C.suspend(t).then(() => { hraj?.(z, t); m?.planuj(t + 1.5); pust.call(C); }); if (!stale && !hudba) kdy(0.25); else for (let t = 0.05; t < delka; t += hraj ? 0.05 : 1) kdy(t);
    const buf = await C.startRendering(); out[jm] = Array.from(buf.getChannelData(0), (v) => Math.round(Math.max(-1, Math.min(1, v)) * 32767));
  }
  return out;
});
await b.close(); srv.close();
/** Hlasitost vážená křivkou A (jak hlasité to připadá uchu), z Fourierovy transformace po oknech. */
function zmer(x) {
  const N = 4096, SR = 44100; let e = 0, vys = 0, tez = 0, vah = 0, okna = 0, spicka = 0; for (const v of x) spicka = Math.max(spicka, Math.abs(v) / 32768);
  for (let o = 0; o + N <= x.length; o += N) {
    const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) re[i] = (x[o + i] / 32768) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
    for (let i = 1, j = 0; i < N; i++) { let k = N >> 1; for (; j & k; k >>= 1) j ^= k; j ^= k; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; } }
    for (let l = 2; l <= N; l <<= 1) { const u = (-2 * Math.PI) / l; for (let i = 0; i < N; i += l) for (let k = 0; k < l / 2; k++) { const c = Math.cos(u * k), d = Math.sin(u * k), a = i + k, q = a + l / 2, r = re[q] * c - im[q] * d, m = re[q] * d + im[q] * c; re[q] = re[a] - r; im[q] = im[a] - m; re[a] += r; im[a] += m; } }
    okna++; for (let i = 2; i < N / 2; i++) { const f = (i * SR) / N, p = re[i] ** 2 + im[i] ** 2, f2 = f * f, A = ((12194 ** 2 * f2 * f2) / ((f2 + 20.6 ** 2) * Math.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2))) * 1.26, w = p * A * A; vah += w; tez += w * f; if (f > 2000) vys += w; e += p; }
  }
  return { dB: 10 * Math.log10(vah / okna / (N * N * 0.09) + 1e-12), ostrost: vys / (vah || 1), teziste: tez / (vah || 1), spicka };
}
for (const [jm, x] of Object.entries(vys)) {
  const m = zmer(x); console.log(`${jm.padEnd(20)} ${m.dB.toFixed(1).padStart(6)} dB(A)   ostrost ${(m.ostrost * 100).toFixed(0).padStart(3)} %   těžiště ${m.teziste.toFixed(0).padStart(5)} Hz   špička ${m.spicka.toFixed(2)}`);
  if (kam) { fs.mkdirSync(kam, { recursive: true }); const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + x.length * 2, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(88200, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(x.length * 2, 40); fs.writeFileSync(path.join(kam, jm.replace(/[^\p{L}\d]+/gu, '-') + '.wav'), Buffer.concat([h, Buffer.from(Int16Array.from(x).buffer)])); }
}
