// รันผ่าน npm run test:rules (Firestore emulator) เรียก REST ตรง ๆ ด้วยโทเคนจำลองของ emulator
import test from 'node:test'; import assert from 'node:assert/strict';
const P = 'demo-khubaan', base = `projects/${P}/databases/(default)/documents`, H = `http://${process.env.FIRESTORE_EMULATOR_HOST}/v1/`;
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url'), now = () => Math.floor(Date.now() / 1000);
const tok = uid => `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: uid, user_id: uid, iss: `https://securetoken.google.com/${P}`, aud: P, iat: now(), exp: now() + 3600, firebase: { sign_in_provider: 'google.com', identities: {} } })}.`;
const call = (uid, path, body, method = body ? 'POST' : 'GET') => fetch(H + path, { method, headers: { 'content-type': 'application/json', ...(uid && { authorization: 'Bearer ' + tok(uid) }) }, body: body && JSON.stringify(body) }).then(r => r.status);
const write = (as, owner, key, fields, stamp = true) => call(as, base + ':commit', { writes: [{ update: { name: `${base}/users/${owner}/data/${key}`, fields }, ...(stamp && { updateTransforms: [{ fieldPath: 's', setToServerValue: 'REQUEST_TIME' }] }) }] });
const f = (r, v = 'x', more = {}) => ({ v: v === null ? { nullValue: null } : { stringValue: v }, r: { integerValue: r }, ...more });

test('เจ้าของเขียนและอ่านได้ เลขรุ่นต้องเพิ่มทีละหนึ่ง', async () => {
  assert.equal(await write('u1', 'u1', 'set', f(1)), 200); assert.equal(await write('u1', 'u1', 'set', f(3)), 403); assert.equal(await write('u1', 'u1', 'set', f(1)), 403);
  assert.equal(await write('u1', 'u1', 'set', f(2, null)), 200); assert.equal(await write('u1', 'u1', 'note:n1', f(2)), 403);
  assert.equal(await call('u1', `${base}/users/u1/data`), 200);
});
test('คนอื่นและคนไม่ล็อกอินเข้าไม่ได้', async () => {
  for (const who of ['u2', null]) { assert.equal(await write(who, 'u1', 'ics', f(1)), 403); assert.equal(await call(who, `${base}/users/u1/data`), 403); assert.equal(await call(who, `${base}/users/u1/data/set`), 403); assert.equal(await call(who, `${base}/users/u1/data/set`, null, 'DELETE'), 403); }
});
test('รูปแบบผิดถูกปฏิเสธ', async () => {
  assert.equal(await write('u1', 'u1', 'evil', f(1)), 403); assert.equal(await write('u1', 'u1', 'ics', f(1, 'x', { z: { booleanValue: true } })), 403);
  assert.equal(await write('u1', 'u1', 'ics', f(1, 'x', { s: { timestampValue: '2020-01-01T00:00:00Z' } }), false), 403);
  assert.equal(await write('u1', 'u1', 'ics', f(1, 'x'.repeat(900001))), 403); assert.equal(await write('u1', 'u1', 'ics', f(1, 'x'.repeat(900000))), 200);
  assert.equal(await write('u1', 'u1', 'ink:mark:now', f(1)), 200); assert.equal(await write('u1', 'u1', 'stick:2026-12-29', f(1)), 200);
});
test('เจ้าของลบได้ และที่อื่นในฐานข้อมูลปิดหมด', async () => {
  assert.equal(await call('u1', `${base}/users/u1/data/set`, null, 'DELETE'), 200); assert.equal(await call('u1', `${base}/other/x`), 403);
});
