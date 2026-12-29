// npm run dev: เปิด public/ ที่ http://localhost:5055 ต่อกับ emulator (ต้องรัน firebase emulators:start --only auth,firestore --project demo-khubaan)
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname, join, normalize } from 'node:path';
const root = new URL('./public', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
createServer(async (q, r) => {
  const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)), f = join(root, p === '\\' || p === '/' ? 'index.html' : p);
  try { const b = await readFile(f); r.writeHead(200, { 'content-type': T[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b); } catch { r.writeHead(404).end(); }
}).listen(+process.env.PORT || 5055, '127.0.0.1', function () { console.log('http://localhost:' + this.address().port); });
