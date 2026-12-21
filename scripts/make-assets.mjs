// Makes public/devon-troedel-resume.pdf and public/share.png from the built site.
// Run after editing src/data/career.ts or the resume page:
//   npm run build && npm run assets
// Needs Chrome. Set CHROME if it isn't in the usual Windows place.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { buildHall } from '../src/lib/venue.mjs';

const run = promisify(execFile);
const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };

const css = (await readFile('dist/resume/index.html', 'utf8')).match(/href="(\/_astro\/[^"]+\.css)"/)[1];
const seats = buildHall().map((p, i) => `<circle cx="${p.x}" cy="${p.y}" r="8" fill="${i < 480 ? '#ffc24b' : '#ffffff33'}"/>`).join('');
const share = `<!doctype html><link rel="stylesheet" href="${css}"><style>body{margin:0;width:1200px;height:630px;background:#a5143a;color:#fff;position:relative;overflow:hidden}
h1{position:absolute;left:64px;top:52px;font-size:74px}p{position:absolute;left:66px;top:146px;font-size:33px;color:#ffdfe6}svg{position:absolute;left:150px;top:196px;width:900px}</style>
<h1>Devon Troedel</h1><p>Data engineer. Warehouses, reports, and web apps.</p><svg viewBox="-14 20 1028 490">${seats}</svg>`;

const server = createServer(async (req, res) => {
  const url = req.url.split('?')[0];
  if (url === '/share-card') return res.writeHead(200, { 'content-type': 'text/html' }).end(share);
  const file = path.join('dist', path.normalize(url.endsWith('/') ? url + 'index.html' : url));
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }).end(body);
  } catch { res.writeHead(404).end(); }
}).listen(0, '127.0.0.1');
await new Promise((ok) => server.once('listening', ok));
const base = `http://127.0.0.1:${server.address().port}`;

// Each run reuses its own Chrome profile under node_modules, so nothing needs cleaning up.
const shot = (name, args, url) => run(chrome, ['--headless=new', '--disable-gpu', '--no-first-run',
  `--user-data-dir=${path.resolve('node_modules/.cache/assets', name)}`, '--virtual-time-budget=4000', ...args, base + url], { timeout: 45000 });
const out = (f) => path.resolve('public', f);
await Promise.all([
  shot('pdf', [`--print-to-pdf=${out('devon-troedel-resume.pdf')}`, '--no-pdf-header-footer'], '/resume/'),
  shot('share', [`--screenshot=${out('share.png')}`, '--window-size=1200,630', '--hide-scrollbars'], '/share-card'),
]);
server.close();
const pages = ((await readFile(out('devon-troedel-resume.pdf'), 'latin1')).match(/\/Type\s*\/Page\b/g) || []).length;
console.log(`resume: ${pages} page(s)`);
if (pages !== 1) { console.error('The resume should fit on one page.'); process.exit(1); }
