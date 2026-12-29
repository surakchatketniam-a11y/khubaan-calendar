/* sw.js — เปิดใช้ได้แม้ไม่มีเน็ต รายชื่อไฟล์และเลขรุ่นใส่โดย build.mjs */
const V = '__VERSION__', FILES = __FILES__;
addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== V) await caches.delete(k); await clients.claim(); })()));
addEventListener('message', e => { if (e.data === 'skip') skipWaiting(); });
addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/__/')) return;
  e.respondWith((async () => {
    const c = await caches.open(V);
    return await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('/')) || fetch(e.request);
  })());
});
addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(a => a[0] ? a[0].focus() : clients.openWindow('/')));
});
