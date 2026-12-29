// สร้างไฟล์ที่ใช้จริงใน public/: คัดลอกตรรกะปฏิทินจาก prototype/ (แหล่งเดียว), รวม Firebase SDK, สร้าง service worker
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { copyFileSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
for (const f of ['core.js', 'holidays.js', 'astronomy.browser.min.js']) copyFileSync('../prototype/' + f, 'public/' + f);
await build({ entryPoints: ['src/sync.mjs'], bundle: true, minify: true, format: 'iife', target: 'es2021', outfile: 'public/sync.js', legalComments: 'eof' });
const files = readdirSync('public', { recursive: true, withFileTypes: true }).filter(f => f.isFile() && f.name !== 'sw.js')
  .map(f => (f.parentPath.replaceAll('\\', '/') + '/' + f.name).replace(/^public\//, '')).sort();
const h = createHash('sha256').update(readFileSync('src/sw.js')); for (const f of files) h.update(f).update(readFileSync('public/' + f));
const v = h.digest('hex').slice(0, 12), list = files.map(f => f === 'index.html' ? '/' : '/' + f);
writeFileSync('public/sw.js', readFileSync('src/sw.js', 'utf8').replace('__VERSION__', v).replace('__FILES__', JSON.stringify(list)));
console.log(`build ${v} — ${files.length} ไฟล์`);
