// Vykreslí PNG ikony z ikony/ikona.svg ve skrytém Chromu: node nastroje/ikony.mjs. Pouští se jen po změně SVG.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const koren = path.resolve(import.meta.dirname, '..'), puppeteer = (await import('file:///' + createRequire(process.env.PUPPETEER_OD ?? path.join(koren, 'x.js')).resolve('puppeteer-core'))).default, svg = fs.readFileSync(path.join(koren, 'ikony/ikona.svg'), 'utf8');
const b = await puppeteer.launch({ executablePath: ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((c) => fs.existsSync(c)), headless: true }), s = await b.newPage();
// „kryt“ = plná plocha až do rohů a obrázek zmenšený do bezpečného středu, protože si ho systém ořízne po svém
for (const [jmeno, vel, kryt] of [['ikona-192', 192, 0], ['ikona-512', 512, 0], ['ikona-kryt-512', 512, 0.8], ['ikona-apple-180', 180, 0.92]]) {
  await s.setViewport({ width: vel, height: vel, deviceScaleFactor: 1 }); const m = kryt || 1;
  await s.setContent(`<style>*{margin:0}body{width:${vel}px;height:${vel}px;display:grid;place-items:center;${kryt ? 'background:#1f4e8c' : ''}}svg{width:${vel * m}px;height:${vel * m}px;display:block}</style>${svg}`);
  await s.screenshot({ path: path.join(koren, 'ikony', jmeno + '.png'), omitBackground: !kryt }); console.log(jmeno, fs.statSync(path.join(koren, 'ikony', jmeno + '.png')).size, 'B');
}
await b.close();
