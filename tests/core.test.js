// รัน: node --test tests/core.test.js
const test = require('node:test'), assert = require('node:assert/strict');
const C = require('../prototype/core.js');
const has = (k, n) => assert.ok(C.events(k).some(e => e.name === n), `${k} ควรมี ${n} แต่ได้ ${JSON.stringify(C.events(k))}`);

test('วันสำคัญทางพุทธศาสนาตรงกับวันที่ประกาศจริง 2566–2570', () => {
  const T = { 'วันมาฆบูชา': ['2023-03-06', '2024-02-24', '2025-02-12', '2026-03-03', '2027-02-21'],
    'วันวิสาขบูชา': ['2023-06-03', '2024-05-22', '2025-05-11', '2026-05-31', '2027-05-20'],
    'วันอาสาฬหบูชา': ['2023-08-01', '2024-07-20', '2025-07-10', '2026-07-29', '2027-07-18'] };
  for (const n in T) T[n].forEach(k => has(k, n));
});
test('ปีจันทรคติต่อกันพอดี ไม่มีวันขาดหรือซ้ำ', () => {
  let prev = null;
  for (let n = C.toN('2021-12-05'); n <= C.toN('2027-12-31'); n++) {
    const L = C.thaiLunar(C.toK(n)); assert.ok(L);
    const day = L.waxing ? L.kham : L.kham + 15;
    if (prev) assert.ok(day === prev + 1 || (day === 1 && prev >= 29), C.toK(n));
    prev = day;
  }
});
test('ข้างขึ้นข้างแรมตามข่าวรายวัน', () => {
  assert.equal(C.thaiLunar('2026-10-05').text, 'แรม ๙ ค่ำ เดือน ๑๐');
  assert.equal(C.thaiLunar('2026-12-24').text, 'ขึ้น ๑๕ ค่ำ เดือน ๑');
  assert.equal(C.thaiLunar('2026-01-01').text, 'ขึ้น ๑๓ ค่ำ เดือน ๒');
});
test('ปฏิทินจีน', () => {
  has('2026-02-17', 'ตรุษจีน'); has('2027-02-06', 'ตรุษจีน'); has('2026-12-22', 'ตังโจ่ย'); has('2026-04-05', 'เช็งเม้ง');
  assert.equal(C.chinese('2026-12-28').text, '二十'); assert.equal(C.chinese('2026-12-09').text, '初一');
});
test('ฤกษ์บน ลาหิรี: 28 ธ.ค. 2569 เปลี่ยน ทลิทโท → มหัทธโน ราว 18:02–18:03', () => {
  // หนังสือพิมพ์รายวันใช้ตำราอื่น เวลาจึงต่างได้หลายชั่วโมง ห้ามใช้เป็น fixture ดู docs/ACCURACY.md
  const s = C.rerkDay('2026-12-28');
  assert.equal(s[0].rerk.name, 'ทลิทโท'); assert.equal(s[1].rerk.name, 'มหัทธโน');
  assert.ok(Math.abs(s[0].to - 1082.5) <= 1.5, C.hhmm(s[0].to));
  assert.ok(Math.abs(C.ayanamsa(Date.parse('2026-12-28T00:00Z')) - (24 + 14 / 60 + 3 / 3600)) < 0.001);
});
test('ช่วงฤกษ์ต่อเนื่องเต็ม 24 ชั่วโมงและต่อกันข้ามวัน', () => {
  let last = null;
  for (let n = C.toN('2026-01-01'); n < C.toN('2027-01-01'); n++) {
    const s = C.rerkDay(C.toK(n)); assert.equal(s[0].from, 0); assert.equal(s.at(-1).to, 1440);
    s.forEach((x, i) => i && assert.equal(x.from, s[i - 1].to));
    if (last !== null) assert.equal(s[0].nak, last); last = s.at(-1).nak;
  }
});
test('กาลโยค จ.ศ. 1387–1389 และวันเปลี่ยนศก', () => {
  const y = k => C.kalayok(k).map(x => x.name).join();
  assert.equal(y('2026-02-06'), 'ธงชัย,อธิบดี'); assert.equal(y('2026-02-05'), 'อุบาทว์'); assert.equal(y('2026-02-01'), 'โลกาวินาศ');
  assert.equal(y('2026-05-04'), 'ธงชัย,โลกาวินาศ'); assert.equal(y('2026-05-02'), 'อธิบดี'); assert.equal(y('2026-05-03'), 'อุบาทว์');
  assert.equal(y('2027-04-20'), 'โลกาวินาศ'); assert.equal(y('2027-04-21'), 'อุบาทว์');
  assert.equal(C.culasakaraj('2026-04-15'), 1387); assert.equal(C.culasakaraj('2026-04-16'), 1388);
  assert.equal(C.zodiac('2026-12-29'), 'มะเมีย');
});
test('วันหยุดธนาคาร 2570 ตามประกาศ ธปท. ครบทุกวันที่ไม่ใช่วันแรงงาน/ชดเชยเฉพาะธนาคาร', () => {
  for (const d of ['01-01', '02-22', '04-06', '04-13', '04-14', '04-15', '05-04', '05-20', '06-03', '07-19', '07-28', '08-12', '10-13', '10-25', '12-06', '12-10', '12-31'])
    assert.ok(C.events('2027-' + d).some(e => e.type === 'off'), d);
});
test('เตือนซ้ำ', () => {
  const n = (date, repeat, x) => ({ date, repeat, ...x });
  assert.ok(C.occurs(n('2027-01-31', 'month'), '2027-02-28')); assert.ok(!C.occurs(n('2027-01-31', 'month'), '2027-03-30'));
  assert.ok(C.occurs(n('2024-02-29', 'year'), '2027-02-28')); assert.ok(C.occurs(n('2026-12-01', 'holy'), '2026-12-24'));
  assert.ok(!C.occurs(n('2026-12-01', 'day'), '2026-11-30')); assert.ok(!C.occurs(n('2026-12-01', 'day', { until: '2026-12-05' }), '2026-12-06'));
  assert.ok(!C.occurs(n('2026-12-01', 'none'), '2026-12-02'));
});
test('อ่าน .ics', () => assert.deepEqual(C.parseICS('BEGIN:VEVENT\r\nDTSTART;VALUE=DATE:20270101\r\nSUMMARY:New\\, Year\r\nEND:VEVENT'), [{ date: '2027-01-01', name: 'New, Year' }]));
test('ไฟล์ข้อมูลวันหยุดถูกรูปแบบ', () => {
  const H = require('../prototype/holidays.js'), real = k => C.toK(C.toN(k)) === k;
  assert.ok(real(H.updated)); for (const md in H.every) assert.ok(real('2024-' + md) && H.every[md], md);
  for (let y = 2565; y <= 2570; y++) assert.ok(H.years[y], `ต้องมีสถานะของปี ${y}`);
  for (const [y, h] of Object.entries(H.years)) {
    assert.ok(['complete', 'waiting', 'partial'].includes(h.status), y); assert.ok(h.status === 'complete' || h.note, `${y} ต้องบอกว่าขาดอะไร`);
    if (Object.keys(h.days).length) assert.ok(h.source.length, `${y} ต้องมีที่มา`);
    for (const [k, name] of Object.entries(h.days)) {
      assert.ok(real(k) && +k.slice(0, 4) === +y - 543 && name, `${k} ผิดรูปแบบหรือผิดปี`);
      assert.ok(!H.every[k.slice(5)], `${k} ซ้ำกับวันหยุดประจำปี`); has(k, name);
    }
  }
});
