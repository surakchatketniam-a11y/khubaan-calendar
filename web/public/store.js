/* store.js — ตรรกะข้อมูลล้วน ๆ (ไม่แตะ DOM) ใช้ได้ทั้งเบราว์เซอร์ (window.Store) และ Node
   ข้อมูลถูกแตกเป็นชิ้นตามคีย์ แต่ละชิ้นเป็นข้อความ JSON:
     note:<id>  stick:<วัน>  ink:<วัน|mark:now|mark:past>  ics  set
   เรคคอร์ดในเครื่อง { j: ค่าปัจจุบัน, b: ค่าที่ซิงก์ครั้งล่าสุด, r: เลขรุ่นบนคลาวด์ } — j ≠ b แปลว่ารอซิงก์ */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(); else root.Store = make();
})(typeof self !== 'undefined' ? self : this, function () {
  const SYNCED = { chinese: true, lunar: true, holy: true, rerk: true, kalayok: true, cnfest: true, ink: true, now: 'circle', past: 'x' };
  const DEVICE = { simple: false, size: 1, turn: 'flip', bell: true, voice: true }; // ค่าเฉพาะเครื่อง ไม่ซิงก์
  const DAY = /^\d{4}-\d\d-\d\d$/, INK = /^(\d{4}-\d\d-\d\d|mark:now|mark:past)$/, ID = /^[\w-]{1,40}$/;
  const REPEAT = ['none', 'day', 'week', 'month', 'year', 'holy'], MARKS = ['circle', 'box', 'x', 'slash', 'own', 'off'];
  const num = (x, lo, hi, d) => Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : d;
  const text = (x, n) => typeof x === 'string' ? x.slice(0, n) : '';
  const list = x => Array.isArray(x) ? x : [];
  const empty = () => ({ v: 1, notes: [], stick: {}, ink: {}, ics: [], set: { ...SYNCED, ...DEVICE } });

  /* กรองทุกอย่างที่มาจากไฟล์สำรองหรือคลาวด์ ก่อนนำไปแสดงผล */
  function note(n) {
    if (!n || typeof n !== 'object' || !ID.test(n.id) || !DAY.test(n.date)) return null;
    const o = { id: n.id, text: text(n.text, 2000), date: n.date, time: /^\d\d:\d\d$/.test(n.time) ? n.time : '', repeat: REPEAT.includes(n.repeat) ? n.repeat : 'none', lead: num(+n.lead, 0, 1440, 0) };
    if (DAY.test(n.until || '')) o.until = n.until;
    const skip = list(n.skip).filter(d => DAY.test(d)); if (skip.length) o.skip = skip;
    if (Number.isFinite(n.made)) o.made = n.made;
    return o;
  }
  function stroke(s) {
    const p = list(s?.p); if (p.length < 2 || p.length % 2 || !p.every(Number.isFinite)) return null;
    return { c: /^#[0-9a-f]{6}$/i.test(s.c) ? s.c : '#1b1a1f', w: num(s.w, .5, 40, 5), p };
  }
  const pages = a => { const o = list(a).slice(0, 5).map(p => list(p).map(stroke).filter(Boolean)).filter(p => p.length); return o.length ? o : null; };
  const stick = a => { const o = [...new Set(list(a).filter(x => typeof x === 'string' && x && x.length <= 12))].slice(0, 24); return o.length ? o : null; };
  const ics = a => { const o = list(a).filter(x => x && DAY.test(x.date) && typeof x.name === 'string').map(x => ({ date: x.date, name: x.name.slice(0, 200) })); return o.length ? o : null; };
  function set(s, def = SYNCED) {
    const o = {};
    for (const k in def) {
      const v = s?.[k], d = def[k];
      o[k] = typeof d === 'boolean' ? (typeof v === 'boolean' ? v : d) : k === 'size' ? num(+v, .9, 1.3, 1) : k === 'turn' ? (['flip', 'slide', 'none'].includes(v) ? v : d) : MARKS.includes(v) ? v : d;
    }
    return o;
  }

  const kind = k => k.split(':')[0], rest = k => k.slice(k.indexOf(':') + 1);
  function clean(k, v) {
    switch (kind(k)) {
      case 'note': { const n = note(v); return n && n.id === rest(k) ? n : null; }
      case 'stick': return DAY.test(rest(k)) ? stick(v) : null;
      case 'ink': return INK.test(rest(k)) ? pages(v) : null;
      case 'ics': return ics(v);
      case 'set': return v ? set(v) : null;
      default: return null;
    }
  }
  const parse = j => { try { return j == null ? null : JSON.parse(j); } catch { return null; } };
  const pack = (k, v) => { const c = clean(k, v); return c === null ? null : JSON.stringify(c); };

  /** ค่าปัจจุบันของคีย์หนึ่งในสถานะ S (null = ไม่มี) */
  function get(S, k) {
    const id = rest(k);
    switch (kind(k)) {
      case 'note': return pack(k, S.notes.find(n => n.id === id));
      case 'stick': return pack(k, S.stick[id]);
      case 'ink': return pack(k, S.ink[id]);
      default: return pack(k, S[k]);
    }
  }
  const keys = S => [...S.notes.map(n => 'note:' + n.id), ...Object.keys(S.stick).map(d => 'stick:' + d), ...Object.keys(S.ink).map(d => 'ink:' + d), 'ics', 'set'];
  /** ใส่ค่าลงสถานะ S โน้ตแก้ในวัตถุเดิมเพื่อไม่ให้กล่องที่เปิดอยู่หลุดการอ้างอิง */
  function put(S, k, j) {
    const v = clean(k, parse(j)), id = rest(k), box = { stick: S.stick, ink: S.ink }[kind(k)];
    if (box) { if (v) box[id] = v; else delete box[id]; return; }
    if (k === 'ics') { S.ics = v || []; return; }
    if (k === 'set') { S.set = { ...S.set, ...(v || SYNCED) }; return; }
    if (kind(k) !== 'note') return;
    const i = S.notes.findIndex(n => n.id === id);
    if (!v) { if (i >= 0) S.notes.splice(i, 1); } else if (i < 0) S.notes.push(v);
    else { for (const f in S.notes[i]) delete S.notes[i][f]; Object.assign(S.notes[i], v); }
  }
  /** อ่านไฟล์สำรองทั้งก้อน คืน null ถ้าไม่ใช่ไฟล์ของเรา */
  function restore(j) {
    if (j?.v !== 1 || !Array.isArray(j.notes)) return null;
    const S = empty();
    S.notes = j.notes.map(note).filter(Boolean);
    for (const d in j.stick || {}) put(S, 'stick:' + d, JSON.stringify(j.stick[d]));
    for (const d in j.ink || {}) put(S, 'ink:' + d, JSON.stringify(j.ink[d]));
    S.ics = ics(j.ics) || []; S.set = { ...set(j.set), ...set(j.set, DEVICE) };
    return S;
  }

  /* ---------- รวมสามทาง: base = ค่าที่เคยตรงกัน, mine, theirs ---------- */
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function sets(b, m, t) { // ของที่ใครเพิ่มก็อยู่ครบ ของที่ฝ่ายหนึ่งลบก็หายไป
    const s = a => new Set(a.map(x => JSON.stringify(x))), B = s(b), Mi = s(m), T = s(t);
    return [...t.filter(x => { const j = JSON.stringify(x); return Mi.has(j) || !B.has(j); }), ...m.filter(x => { const j = JSON.stringify(x); return !B.has(j) && !T.has(j); })];
  }
  function merge(k, base, mine, theirs) {
    if (mine === theirs || base === theirs) return mine;
    if (base === mine) return theirs;
    const b = parse(base), m = parse(mine), t = parse(theirs);
    switch (kind(k)) {
      case 'set': if (!b) return theirs ?? mine; // เครื่องที่เพิ่งล็อกอินใช้ค่าของบัญชี
      // falls through
      case 'note': {
        if (!m || !t) return mine ?? theirs; // ฝ่ายหนึ่งลบ อีกฝ่ายแก้ → เก็บไว้
        const o = {}; for (const f of new Set([...Object.keys(t), ...Object.keys(m)])) { const v = eq(m[f], b?.[f]) ? t[f] : m[f]; if (v !== undefined) o[f] = v; }
        return pack(k, o);
      }
      case 'ink': return pack(k, Array.from({ length: Math.max(m?.length || 0, t?.length || 0) }, (_, i) => sets(b?.[i] || [], m?.[i] || [], t?.[i] || [])));
      default: return pack(k, sets(b || [], m || [], t || []));
    }
  }
  return { SYNCED, DEVICE, empty, get, keys, put, restore, merge, set };
});
