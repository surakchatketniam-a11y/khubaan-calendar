/* core.js — ตรรกะปฏิทินล้วน ๆ ไม่แตะ DOM ใช้ได้ทั้งเบราว์เซอร์ (window.Cal) และ Node (module.exports)
   วันที่ทั้งหมดเป็นคีย์ "YYYY-MM-DD" (ค.ศ.) และคิดเวลาไทย UTC+7 คงที่ */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./astronomy.browser.min.js'));
  else root.Cal = make(root.Astronomy);
})(typeof self !== 'undefined' ? self : this, function (Astro) {
  const DAY = 864e5, mod = (a, n) => ((a % n) + n) % n;
  const toN = k => { const [y, m, d] = k.split('-').map(Number); return Date.UTC(y, m - 1, d) / DAY; };
  const toK = n => new Date(n * DAY).toISOString().slice(0, 10);
  const key = (y, m, d) => toK(Date.UTC(y, m - 1, d) / DAY);
  const dow = k => mod(toN(k) + 4, 7); // 0 = อาทิตย์
  const thaiNum = n => String(n).replace(/\d/g, c => '๐๑๒๓๔๕๖๗๘๙'[c]);

  const WD = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
  const WDS = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
  const MO = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  const ANIMAL = ['ชวด', 'ฉลู', 'ขาล', 'เถาะ', 'มะโรง', 'มะเส็ง', 'มะเมีย', 'มะแม', 'วอก', 'ระกา', 'จอ', 'กุน'];

  /* ---------- จันทรคติไทย ----------
     start = ขึ้น ๑ ค่ำ เดือนอ้าย, N ปกติ 354 วัน, D อธิกวาร (เดือน ๗ มี 30 วัน), M อธิกมาส (เดือน ๘ สองหน)
     ตรวจกับวันมาฆะ/วิสาขะ/อาสาฬหะแล้ว ดู tests/ — ปี 2571 เปิดใช้ถึงสิ้นปี ค.ศ. 2027 เท่านั้น */
  const LUNAR = [
    { be: 2565, start: '2021-12-05', type: 'N' }, { be: 2566, start: '2022-11-24', type: 'M' },
    { be: 2567, start: '2023-12-13', type: 'N' }, { be: 2568, start: '2024-12-01', type: 'D' },
    { be: 2569, start: '2025-11-21', type: 'M' }, { be: 2570, start: '2026-12-10', type: 'N' },
    { be: 2571, start: '2027-11-29', type: 'N' }];
  const LUNAR_END = '2027-12-31';
  function lunarMonths(type) {
    const out = [];
    for (let m = 1; m <= 12; m++) {
      out.push({ m, len: m % 2 ? (m === 7 && type === 'D' ? 30 : 29) : 30 });
      if (m === 8 && type === 'M') out.push({ m: 8, len: 30, second: true });
    }
    return out;
  }
  function thaiLunar(k) {
    if (k > LUNAR_END) return null;
    const n = toN(k), y = [...LUNAR].reverse().find(x => toN(x.start) <= n);
    if (!y) return null;
    let r = n - toN(y.start);
    for (const mo of lunarMonths(y.type)) {
      if (r < mo.len) {
        const day = r + 1, waxing = day <= 15, kham = waxing ? day : day - 15;
        const label = mo.second ? '๘๘' : thaiNum(mo.m);
        return { be: y.be, month: mo.m, second: !!mo.second, waxing, kham, label,
          holy: kham === 8 || kham === 15 || day === mo.len,
          text: `${waxing ? 'ขึ้น' : 'แรม'} ${thaiNum(kham)} ค่ำ เดือน ${label}`, yearType: y.type };
      }
      r -= mo.len;
    }
    return null;
  }

  /* ---------- จันทรคติจีน (วันที่ 1 ของแต่ละเดือน, L = เดือนอธิก) ---------- */
  const CN = '2021-12-04:11 2022-01-03:12 2022-02-01:1 2022-03-03:2 2022-04-01:3 2022-05-01:4 2022-05-30:5 2022-06-29:6 2022-07-29:7 2022-08-27:8 2022-09-26:9 2022-10-25:10 2022-11-24:11 2022-12-23:12 2023-01-22:1 2023-02-20:2 2023-03-22:2L 2023-04-20:3 2023-05-19:4 2023-06-18:5 2023-07-18:6 2023-08-16:7 2023-09-15:8 2023-10-15:9 2023-11-13:10 2023-12-13:11 2024-01-11:12 2024-02-10:1 2024-03-10:2 2024-04-09:3 2024-05-08:4 2024-06-06:5 2024-07-06:6 2024-08-04:7 2024-09-03:8 2024-10-03:9 2024-11-01:10 2024-12-01:11 2024-12-31:12 2025-01-29:1 2025-02-28:2 2025-03-29:3 2025-04-28:4 2025-05-27:5 2025-06-25:6 2025-07-25:6L 2025-08-23:7 2025-09-22:8 2025-10-21:9 2025-11-20:10 2025-12-20:11 2026-01-19:12 2026-02-17:1 2026-03-19:2 2026-04-17:3 2026-05-17:4 2026-06-15:5 2026-07-14:6 2026-08-13:7 2026-09-11:8 2026-10-10:9 2026-11-09:10 2026-12-09:11 2027-01-08:12 2027-02-06:1 2027-03-08:2 2027-04-07:3 2027-05-06:4 2027-06-05:5 2027-07-04:6 2027-08-02:7 2027-09-01:8 2027-09-30:9 2027-10-29:10 2027-11-28:11 2027-12-28:12 2028-01-26:1'
    .split(' ').map(s => { const [d, m] = s.split(':'); return { d, n: toN(d), m: parseInt(m), leap: m.endsWith('L') }; });
  const H = '一二三四五六七八九十';
  const cnDay = d => d <= 10 ? '初' + H[d - 1] : d < 20 ? '十' + H[d - 11] : d === 20 ? '二十' : d < 30 ? '廿' + H[d - 21] : '三十';
  const cnMonth = m => ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '臘'][m - 1] + '月';
  function chinese(k) {
    const n = toN(k); if (n < CN[0].n || n >= CN[CN.length - 1].n) return null;
    let i = CN.length - 1; while (CN[i].n > n) i--;
    const day = n - CN[i].n + 1;
    return { month: CN[i].m, leap: CN[i].leap, day, text: cnDay(day), monthText: (CN[i].leap ? '閏' : '') + cnMonth(CN[i].m), last: CN[i + 1].n - 1 === n };
  }

  /* ---------- จุลศักราช / กาลโยค (ฐานวัน) ----------
     เปลี่ยนศก 16 เม.ย. สูตรตรวจกับปฏิทินที่เผยแพร่ จ.ศ. 1387–1389 ดู docs/ACCURACY.md */
  function culasakaraj(k) { const [y, m, d] = k.split('-').map(Number); return y - 638 - (m < 4 || (m === 4 && d < 16) ? 1 : 0); }
  function kalayok(k) {
    const c = culasakaraj(k), w = dow(k), f = x => mod(x - 1, 7);
    return [['ธงชัย', f(c * 10 + 3), 1], ['อธิบดี', f(c + 5), 1], ['อุบาทว์', f(c * 10 + 2), 0], ['โลกาวินาศ', f(c), 0]]
      .filter(x => x[1] === w).map(x => ({ name: x[0], good: !!x[2] }));
  }
  const zodiac = k => ANIMAL[mod(culasakaraj(k) + 638 - 4, 12)];

  /* ---------- ฤกษ์บน นิรายนะ ลาหิรี ---------- */
  const RERK = [['ทลิทโท', 'ผู้ขอ', 'เหมาะกับการขอความช่วยเหลือ สมัครงาน กู้ยืม'], ['มหัทธโน', 'ผู้มั่งมี', 'เหมาะกับเปิดกิจการ ขึ้นบ้านใหม่ งานมงคล'], ['โจโร', 'โจร', 'ตำราว่าใช้กับงานแข่งขันช่วงชิง ไม่นิยมทำงานมงคล'], ['ภูมิปาโล', 'ผู้รักษาแผ่นดิน', 'เหมาะกับงานที่ดิน ปลูกสร้าง งานมงคลถาวร'], ['เทศาตรี', 'ข้ามถิ่น', 'เหมาะกับการเดินทาง ค้าขาย งานบันเทิง'], ['เทวี', 'นางงาม', 'เหมาะกับหมั้นหมาย แต่งงาน งานความงาม'], ['เพชฌฆาต', 'ผู้ตัดขาด', 'ตำราว่าใช้กับงานตัดขาดเด็ดเดี่ยว ไม่นิยมทำงานมงคล'], ['ราชา', 'พระราชา', 'เหมาะกับงานพิธีใหญ่ เข้าพบผู้ใหญ่ รับตำแหน่ง'], ['สมโณ', 'นักบวช', 'เหมาะกับงานบุญ บวช เรียน ทำสมาธิ']]
    .map(([name, gloss, use]) => ({ name, gloss, use }));
  const SIGN = ['เมษ', 'พฤษภ', 'เมถุน', 'กรกฎ', 'สิงห์', 'กันย์', 'ตุล', 'พิจิก', 'ธนู', 'มังกร', 'กุมภ์', 'มีน'];
  const J2000 = Date.UTC(2000, 0, 1, 12), NAK = 360 / 27;
  const ayanamsa = ms => { const T = (ms - J2000) / DAY / 36525; return 23.857092 + (5028.796195 * T + 1.1054348 * T * T) / 3600; };
  const moonLon = ms => mod(Astro.EclipticGeoMoon(new Date(ms)).lon - ayanamsa(ms), 360);
  const localMs = (k, min = 0) => toN(k) * DAY - 7 * 36e5 + min * 6e4;
  function rerkDay(k) {
    if (!Astro) return null;
    const t0 = localMs(k), idx = min => Math.floor(moonLon(t0 + min * 6e4) / NAK), segs = [];
    let from = 0, cur = idx(0);
    for (let s = 0; s < 1440; s += 180) {
      const nx = idx(s + 180);
      if (nx !== cur) {
        let a = s, b = s + 180;
        while (b - a > .25) { const c = (a + b) / 2; idx(c) === cur ? a = c : b = c; }
        segs.push({ from, to: b, nak: cur, rerk: RERK[cur % 9] }); from = b; cur = nx;
      }
    }
    segs.push({ from, to: 1440, nak: cur, rerk: RERK[cur % 9] });
    return segs;
  }
  function moonAt(k, min) { const L = moonLon(localMs(k, min)), d = L % 30; return `ราศี${SIGN[Math.floor(L / 30)]} ${Math.floor(d)}°${String(Math.floor(d % 1 * 60)).padStart(2, '0')}′`; }
  const hhmm = m => { m = Math.floor(m); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

  /* ---------- วันหยุดและวันสำคัญ ---------- */
  const FIXED = { '01-01': 'วันขึ้นปีใหม่', '04-06': 'วันจักรี', '04-13': 'วันสงกรานต์', '04-14': 'วันสงกรานต์', '04-15': 'วันสงกรานต์', '05-04': 'วันฉัตรมงคล', '06-03': 'วันเฉลิมพระชนมพรรษา พระราชินี', '07-28': 'วันเฉลิมพระชนมพรรษา ร.10', '08-12': 'วันแม่แห่งชาติ', '10-13': 'วันนวมินทรมหาราช', '10-23': 'วันปิยมหาราช', '12-05': 'วันพ่อแห่งชาติ', '12-10': 'วันรัฐธรรมนูญ', '12-31': 'วันสิ้นปี' };
  const SPECIAL = { // วันหยุดชดเชยและกรณีพิเศษ ต้องอัปเดตทุกปีจากประกาศ
    '2026-01-02': 'วันหยุดพิเศษ', '2026-06-01': 'ชดเชยวันวิสาขบูชา', '2026-12-07': 'ชดเชยวันพ่อแห่งชาติ', '2026-12-16': 'วันหยุดกรณีพิเศษ',
    '2027-02-22': 'ชดเชยวันมาฆบูชา', '2027-10-25': 'ชดเชยวันปิยมหาราช', '2027-12-06': 'ชดเชยวันพ่อแห่งชาติ' };
  const OBSERVE = { '01-16': 'วันครู', '02-14': 'วันวาเลนไทน์', '05-01': 'วันแรงงาน', '12-25': 'วันคริสต์มาส' };
  const CNFEST = { '1-1': 'ตรุษจีน', '1-15': 'หยวนเซียว', '5-5': 'ไหว้บ๊ะจ่าง', '7-15': 'สารทจีน', '8-15': 'ไหว้พระจันทร์', '9-1': 'เริ่มเทศกาลกินเจ' };
  function buddhist(k) {
    const L = thaiLunar(k); if (!L) return null;
    const leap = L.yearType === 'M', full = L.waxing && L.kham === 15;
    if (full && L.month === (leap ? 4 : 3)) return 'วันมาฆบูชา';
    if (full && L.month === (leap ? 7 : 6)) return 'วันวิสาขบูชา';
    if (L.month === 8 && L.second === leap) { if (full) return 'วันอาสาฬหบูชา'; if (!L.waxing && L.kham === 1) return 'วันเข้าพรรษา'; }
    return null;
  }
  /* type: off = วันหยุดราชการ (ตัวแดง), th = วันสำคัญไทย, cn = เทศกาลจีน */
  function events(k) {
    const md = k.slice(5), y = +k.slice(0, 4), out = [], L = thaiLunar(k), C = chinese(k), b = buddhist(k);
    if (FIXED[md] && !(md === '10-13' && y < 2016)) out.push({ name: FIXED[md], type: 'off' });
    if (SPECIAL[k]) out.push({ name: SPECIAL[k], type: 'off' });
    if (b) out.push({ name: b, type: 'off' });
    if (L && L.waxing && L.kham === 15 && L.month === 11) out.push({ name: 'วันออกพรรษา', type: 'th' });
    if (L && L.waxing && L.kham === 15 && L.month === 12) out.push({ name: 'วันลอยกระทง', type: 'th' });
    if (OBSERVE[md]) out.push({ name: OBSERVE[md], type: 'th' });
    if (C && !C.leap && CNFEST[C.month + '-' + C.day]) out.push({ name: CNFEST[C.month + '-' + C.day], type: 'cn' });
    if (Astro && /^(04-0[4-6]|12-2[1-3])$/.test(md)) { // เช็งเม้ง 15° / ตังโจ่ย 270° ตามเวลาจีน UTC+8
      const t = toN(k) * DAY - 8 * 36e5, target = md[0] === '0' ? 15 : 270, s = x => Astro.SunPosition(new Date(x)).elon;
      if (s(t) < target && s(t + DAY) >= target) out.push({ name: target === 15 ? 'เช็งเม้ง' : 'ตังโจ่ย', type: 'cn' });
    }
    return out;
  }

  /* ---------- การเตือนซ้ำ ---------- */
  function occurs(note, k) {
    if (k < note.date || note.until && k > note.until || (note.skip || []).includes(k)) return false;
    if (k === note.date) return true;
    const [y, m, d] = k.split('-').map(Number), D = +note.date.slice(8), M = +note.date.slice(5, 7), last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const sameDay = d === Math.min(D, last); // วันที่ 31 ในเดือนสั้น เลื่อนมาวันสุดท้ายของเดือน
    switch (note.repeat) {
      case 'day': return true;
      case 'week': return dow(k) === dow(note.date);
      case 'month': return sameDay;
      case 'year': return m === M && sameDay;
      case 'holy': return !!thaiLunar(k)?.holy;
      default: return false;
    }
  }

  function parseICS(text) {
    const out = [], un = text.replace(/\r?\n[ \t]/g, '');
    for (const b of un.split('BEGIN:VEVENT').slice(1)) {
      const d = b.match(/DTSTART[^:\n]*:(\d{4})(\d\d)(\d\d)/), s = b.match(/SUMMARY[^:\n]*:(.*)/);
      if (d && s) out.push({ date: `${d[1]}-${d[2]}-${d[3]}`, name: s[1].trim().replace(/\\([,;\\])/g, '$1') });
    }
    return out;
  }
  return { toN, toK, key, dow, thaiNum, WD, WDS, MO, thaiLunar, chinese, culasakaraj, kalayok, zodiac, rerkDay, moonAt, ayanamsa, hhmm, events, occurs, parseICS, RERK };
});
