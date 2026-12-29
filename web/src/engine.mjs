/* engine.mjs — ตัวซิงก์ ไม่ผูกกับ Firebase (backend ถูกส่งเข้ามา) จึงทดสอบใน Node ได้
   host:    recs() Map, settle(k, sent, merged, rev), since(), setSince(ms), busy(), status(s)
   backend: listen(since, onDocs, onError) → หยุดฟัง, transact(k, fn(cur|null) → ค่าใหม่|undefined) */
export function createEngine({ host, backend, merge, limit = 900000, retry = 30000 }) {
  const late = new Map(); let stopped = false, pushing = false, again = false, timer, off, live = false, err = null;
  const dirty = () => [...host.recs()].filter(([k, r]) => k[0] !== '~' && r.j !== r.b).map(([k]) => k);
  const report = () => { if (!stopped) host.status({ pending: dirty().length, live, pushing, error: err }); };

  // ของที่เข้ามาขณะผู้ใช้กำลังเขียน หรือขณะเครื่องนี้มีของรอส่ง จะรอไว้ก่อน ไม่ทับ
  function drain() {
    if (stopped || host.busy()) return;
    for (const [k, d] of late) {
      const rec = host.recs().get(k) || { j: null, b: null, r: 0 };
      if (d.r <= rec.r) late.delete(k);
      else if (rec.j === rec.b) { late.delete(k); host.settle(k, rec.j, d.v, d.r); }
    }
  }
  async function pushOne(k) {
    const sent = host.recs().get(k); if (!sent || sent.j === sent.b) return;
    const { j, b, r } = sent; let v, rev;
    if (j && j.length > limit) throw Object.assign(new Error(k), { code: 'too-large' });
    await backend.transact(k, cur => {
      v = (cur?.r || 0) === r ? j : merge(k, b, j, cur ? cur.v : null);
      if (cur && cur.v === v) { rev = cur.r; return undefined; }
      if (!cur && v === null) { rev = 0; return undefined; }
      rev = (cur?.r || 0) + 1; return { v, r: rev };
    });
    if (!stopped) host.settle(k, j, v, rev);
  }
  async function push() {
    if (pushing) { again = true; return; }
    if (stopped || host.busy()) return;
    pushing = true; clearTimeout(timer); let fail = null;
    do {
      again = false; const q = dirty(); report();
      await Promise.all(Array.from({ length: 5 }, async () => { for (let k; (k = q.shift()) && !stopped;) { try { await pushOne(k); } catch (e) { fail = e; } } }));
    } while (again && !stopped && !fail);
    pushing = false; if (stopped) return;
    err = fail ? fail.code || 'unknown' : null; drain(); report();
    if (fail) timer = setTimeout(push, retry); else if (dirty().length && !host.busy()) timer = setTimeout(push, 1000);
  }
  function listen() {
    off = backend.listen(Math.max(0, host.since() - 60000), async (docs, fromCache) => {
      if (stopped) return;
      let max = host.since();
      for (const d of docs) { if (d.r > (late.get(d.k)?.r || 0)) late.set(d.k, d); if (d.s > max) max = d.s; }
      drain(); live = !fromCache;
      // จำจุดล่าสุดต่อเมื่อทุกชิ้นถูกนำไปใช้แล้ว ไม่เช่นนั้นปิดหน้ากลางคันจะพลาด
      if (!late.size && max > host.since()) host.setSince(max);
      report(); if (dirty().length) push();
    }, e => { live = false; err = e.code || 'unknown'; report(); if (!stopped) timer = setTimeout(() => { if (!stopped) listen(); }, retry); });
  }
  listen(); push();
  return { kick() { drain(); report(); return push(); }, stop() { stopped = true; clearTimeout(timer); off?.(); } };
}
