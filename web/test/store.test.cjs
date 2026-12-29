const test = require('node:test'), assert = require('node:assert/strict'), Store = require('../public/store.js');
const J = JSON.stringify, st = n => ({ c: '#1650b8', w: 5, p: [n, n, n + 1, n + 1] });
const ink = 'ink:2026-12-29', N = (o = {}) => J({ id: 'a', text: 'x', date: '2026-12-29', time: '', repeat: 'none', lead: 0, ...o });

test('ลายมือสองเครื่องเขียนพร้อมกัน เส้นอยู่ครบทั้งคู่', () => {
  const b = J([[st(1)]]), m = J([[st(1), st(2)]]), t = J([[st(1), st(3)]]);
  assert.deepEqual(JSON.parse(Store.merge(ink, b, m, t)), [[st(1), st(3), st(2)]]);
  assert.deepEqual(JSON.parse(Store.merge(ink, null, m, t)), [[st(1), st(3), st(2)]]);
});
test('เส้นที่ฝ่ายหนึ่งลบต้องไม่กลับมา และลบทั้งวันชนกับการเขียนเพิ่มเหลือเฉพาะเส้นใหม่', () => {
  assert.deepEqual(JSON.parse(Store.merge(ink, J([[st(1), st(2)]]), J([[st(2)]]), J([[st(1), st(2), st(3)]]))), [[st(2), st(3)]]);
  assert.deepEqual(JSON.parse(Store.merge(ink, J([[st(1)]]), null, J([[st(1), st(3)]]))), [[st(3)]]);
});
test('โน้ต: แก้คนละช่องรวมกัน, ลบชนแก้เก็บฉบับแก้, ฝ่ายเดียวแก้ใช้ฝ่ายนั้น', () => {
  const m = JSON.parse(Store.merge('note:a', N(), N({ text: 'ใหม่' }), N({ time: '09:00' })));
  assert.equal(m.text, 'ใหม่'); assert.equal(m.time, '09:00');
  assert.equal(Store.merge('note:a', N(), null, N({ text: 'แก้' })), N({ text: 'แก้' }));
  assert.equal(Store.merge('note:a', N(), null, N()), null);
  assert.equal(Store.merge('note:a', N(), N(), null), null);
});
test('ตั้งค่า: เครื่องที่เพิ่งล็อกอินใช้ค่าของบัญชี', () => {
  const t = J(Store.set({ chinese: false })); assert.equal(Store.merge('set', null, J(Store.SYNCED), t), t);
});
test('get/put ไปกลับได้ค่าเดิม และโน้ตยังเป็นวัตถุเดิม', () => {
  const S = Store.empty(); Store.put(S, 'note:a', N()); const ref = S.notes[0]; Store.put(S, 'note:a', N({ text: 'y' }));
  assert.equal(S.notes[0], ref); assert.equal(ref.text, 'y');
  Store.put(S, ink, J([[st(1)]])); Store.put(S, 'stick:2026-12-29', J(['🩺']));
  const S2 = Store.restore(JSON.parse(J(S))); for (const k of Store.keys(S)) assert.equal(Store.get(S2, k), Store.get(S, k), k);
  Store.put(S, 'note:a', null); assert.equal(S.notes.length, 0);
  S.ink['2026-12-30'] = [[]]; assert.equal(Store.get(S, 'ink:2026-12-30'), null);
});
test('ข้อมูลอันตรายในไฟล์สำรองถูกกรอง', () => {
  const S = Store.restore({ v: 1, notes: [{ id: '"><img>', text: 'x', date: '2026-01-01' }, { id: 'ok', text: 'x', date: '2026-01-01', time: '<b>' }], ink: { '2026-01-01': [[{ c: 'red"', w: 5, p: ['"><script>', 1] }, { c: 'x"', w: '9"', p: [1, 2] }]], '__proto__x': [[st(1)]] }, stick: {}, set: { now: '<x>', size: 99 } });
  assert.equal(S.notes.length, 1); assert.equal(S.notes[0].time, ''); assert.deepEqual(S.ink['2026-01-01'], [[{ c: '#1b1a1f', w: 5, p: [1, 2] }]]);
  assert.equal(Object.keys(S.ink).length, 1); assert.equal(S.set.now, 'circle'); assert.equal(S.set.size, 1.3);
  assert.equal(Store.restore({ v: 2 }), null); assert.equal(Store.restore(null), null);
});

/* จำลองสองเครื่องกับคลาวด์เดียว */
async function world() {
  const { createEngine } = await import('../src/engine.mjs'), cloud = new Map(), ears = new Set(); let clock = 1e6, online = true;
  const backend = {
    listen(since, cb) { const f = ds => online && cb(ds.filter(d => d.s > since), false); ears.add(f); queueMicrotask(() => f([...cloud.values()])); return () => ears.delete(f); },
    async transact(k, fn) { await null; if (!online) throw { code: 'unavailable' }; const c = cloud.get(k) || null, o = fn(c); if (o) { assert.equal(o.r, (c?.r || 0) + 1); const d = { ...o, k, s: ++clock }; cloud.set(k, d); ears.forEach(f => queueMicrotask(() => f([d]))); } }
  };
  const device = () => { const d = { recs: new Map(), busy: false, since: 0 };
    d.host = { recs: () => d.recs, busy: () => d.busy, since: () => d.since, setSince: s => d.since = s, status: s => d.status = s, settle: (k, sent, merged, r) => { const o = d.recs.get(k) || { j: null }; d.recs.set(k, { j: Store.merge(k, sent, o.j, merged), b: merged, r }); } };
    d.set = (k, j) => { const o = d.recs.get(k) || { b: null, r: 0 }; d.recs.set(k, { ...o, j }); return d.eng?.kick(); }; d.val = k => d.recs.get(k)?.j ?? null;
    d.start = () => d.eng = createEngine({ host: d.host, backend, merge: Store.merge, retry: 20 }); return d; };
  return { device, cloud, net: v => online = v, wait: (ms = 40) => new Promise(r => setTimeout(r, ms)) };
}
test('ซิงก์: แก้ออฟไลน์ทั้งสองเครื่องแล้วกลับมาตรงกัน', async () => {
  const w = await world(), A = w.device(), B = w.device(); A.start(); B.start();
  A.set(ink, J([[st(1)]])); await w.wait(); assert.equal(B.val(ink), J([[st(1)]]));
  w.net(false); A.set(ink, J([[st(1), st(2)]])); B.set(ink, J([[st(1), st(3)]])); A.set('note:a', N()); await w.wait(10); assert.ok(A.status.pending === 2 && A.status.error);
  w.net(true); await w.wait(120); assert.equal(A.val(ink), B.val(ink)); assert.equal(JSON.parse(A.val(ink))[0].length, 3); assert.equal(B.val('note:a'), N()); assert.equal(A.status.pending, 0);
  A.eng.stop(); B.eng.stop();
});
test('ซิงก์: ของที่เข้ามาขณะกำลังเขียนไม่ทับ และการลบไปถึงอีกเครื่อง', async () => {
  const w = await world(), A = w.device(), B = w.device(); A.start(); B.start();
  B.busy = true; A.set(ink, J([[st(1)]])); await w.wait(); assert.equal(B.val(ink), null); assert.equal(B.since, 0);
  B.recs.set(ink, { j: J([[st(2)]]), b: null, r: 0 }); B.busy = false; await B.eng.kick(); await w.wait();
  assert.equal(JSON.parse(A.val(ink))[0].length, 2); assert.equal(A.val(ink), B.val(ink));
  A.set(ink, null); await w.wait(); assert.equal(B.val(ink), null); A.eng.stop(); B.eng.stop();
});
