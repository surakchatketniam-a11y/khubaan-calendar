/* db.js — ที่เก็บในเครื่อง (IndexedDB) แยก "space" ต่อบัญชี: 'local' = ยังไม่ล็อกอิน, หรือ uid */
window.DB = (() => {
  let open;
  const db = () => open ||= new Promise((ok, no) => {
    const q = indexedDB.open('khubaan', 1);
    q.onupgradeneeded = () => q.result.createObjectStore('rec');
    q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error);
  });
  const run = async (mode, fn) => {
    const t = (await db()).transaction('rec', mode, { durability: 'strict' }), out = fn(t.objectStore('rec'));
    return new Promise((ok, no) => { t.oncomplete = () => ok(out?.result); t.onerror = t.onabort = () => no(t.error); });
  };
  const range = sp => IDBKeyRange.bound([sp, ''], [sp, '\uffff']);
  return {
    async load(sp) {
      const m = new Map();
      await run('readonly', s => { s.openCursor(range(sp)).onsuccess = e => { const c = e.target.result; if (c) { m.set(c.key[1], c.value); c.continue(); } }; });
      return m;
    },
    get: (sp, k) => run('readonly', s => s.get([sp, k])),
    /** entries: [คีย์, เรคคอร์ด|null] เขียนพร้อมกันทั้งชุดหรือไม่เขียนเลย */
    put: (sp, entries) => run('readwrite', s => { for (const [k, r] of entries) r ? s.put(r, [sp, k]) : s.delete([sp, k]); }),
    /** ย้ายเข้า space ใหม่และล้างของเดิมในธุรกรรมเดียว */
    move: (from, to, entries) => run('readwrite', s => { for (const [k, r] of entries) s.put(r, [to, k]); s.delete(range(from)); }),
    clear: sp => run('readwrite', s => s.delete(range(sp)))
  };
})();
