// Render sample frames to PNG for visual QA and run the geometry audit across all shots.
import { chromium } from 'playwright-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('web');
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  if (u === '/favicon.ico') { res.writeHead(204); res.end(); return; }
  const p = path.join(ROOT, u === '/' ? 'index.html' : u);
  if (!fs.existsSync(p) || !p.startsWith(ROOT)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const browser = await chromium.launch({
  executablePath: process.env.CHROME || chromium.executablePath(),
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader',
    ...(process.env.GL === 'none' ? [] : [`--use-gl=${process.env.GL || 'angle'}`, `--use-angle=${process.env.ANGLE || 'swiftshader'}`]),
    '--ignore-gpu-blocklist', '--disable-gpu-sandbox', '--disable-accelerated-2d-canvas', '--disable-gpu-watchdog', '--hide-scrollbars',
    ...(process.env.LOCAL_GL ? ['--disable-gpu-compositing'] : [])],
});
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
const errs = [];
page.on('console', m => { if (m.type() === 'error') { errs.push(m.text()); console.log('CONSOLE ERR:', m.text()); } });
page.on('pageerror', e => { errs.push(String(e)); console.log('PAGE ERR:', String(e)); });
await page.goto(`http://127.0.0.1:${port}/index.html?qa=1`, { waitUntil: 'load' });
try { await page.waitForFunction(() => window.__READY__ === true, null, { timeout: 600000 }); }
catch (e) { throw new Error('startup failed: ' + (errs.join(' | ') || String(e))); }
fs.mkdirSync('preview', { recursive: true });
const frames = [28, 89, 166, 275, 379, 501, 579, 636, 706, 803, 884, 969, 1059, 1173, 1257, 1333, 1407, 1496, 1575, 1664, 1756, 1872, 1955, 2028, 2111, 2224, 2338, 2479, 2584, 2681, 2763, 2852, 2913, 2964, 3044, 3170, 3260, 3341, 3413, 3494, 3564, 3640, 3723, 3831, 3915, 3998, 4074, 4163, 4233, 4303, 4364, 4433, 4531, 4679, 4773, 4843, 5004, 5284, 5464, 5601, 5691, 5761, 5841, 5949, 6048, 6162, 6244, 6315, 6424, 6591, 6705, 6800, 6882, 6971, 7080, 7233, 7353, 7474, 7594, 7744, 7834, 7895, 7966, 8065, 8176, 8326, 8450, 8725];
for (const f of frames) {
  const data = await page.evaluate(async n => { await window.renderFrame(n); return document.getElementById('c').toDataURL('image/png'); }, f);
  const name = f >= 8388 ? `f${String(f).padStart(4, '0')}_choice` : `f${String(f).padStart(4, '0')}`;
  fs.writeFileSync(`preview/${name}.png`, Buffer.from(data.split(',')[1], 'base64'));
  const a = await page.evaluate(n => window.__AUDIT__(n), f);
  if (a.issues.length) console.log('AUDIT', f, a.shot, a.issues.join(' | '));
}
const all = await page.evaluate(() => {
  const out = [];
  for (const s of window.__DBG__.SHOTS) { const f = Math.floor((s.s + s.e) / 2); out.push({ f, ...window.__AUDIT__(f) }); }
  return out;
});
console.log('SHOT AUDIT:', JSON.stringify(all));
await browser.close(); server.close();
