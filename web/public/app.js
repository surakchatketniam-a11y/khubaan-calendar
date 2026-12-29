/* app.js — หน้าจอของเว็บแอป ตรรกะปฏิทินอยู่ใน core.js, รูปแบบข้อมูลและการรวมอยู่ใน store.js, ที่เก็บในเครื่องอยู่ใน db.js */
{
const $ = id => document.getElementById(id), C = Cal;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const DAYCOL = [['#c4161c', '#fff'], ['#f2c230', '#1b1a1f'], ['#ef9dba', '#1b1a1f'], ['#2f8a4a', '#fff'], ['#ee8a2e', '#1b1a1f'], ['#6db7e6', '#1b1a1f'], ['#6f4397', '#fff']];
const RKCOL = ['#b06a2c', '#2e8b57', '#a33a3a', '#4b7f3a', '#3b7ea1', '#c86a94', '#5f5a66', '#c79a1e', '#8a6fb0'];
const STICK = [['🩺', 'หาหมอ'], ['💊', 'กินยา'], ['🦷', 'ทำฟัน'], ['🙏', 'ใส่บาตร'], ['🪷', 'ไหว้พระ'], ['💸', 'จ่ายบิล'], ['💡', 'ค่าไฟ'], ['💧', 'ค่าน้ำ'], ['🎂', 'วันเกิด'], ['✈️', 'เดินทาง'], ['🚗', 'รถ'], ['💼', 'ประชุม'], ['🏫', 'โรงเรียน'], ['📝', 'สอบ'], ['🛒', 'ซื้อของ'], ['🍚', 'กินข้าว'], ['🌾', 'งานนา'], ['🌱', 'เพาะปลูก'], ['🏃', 'ออกกำลัง'], ['🎉', 'งานเลี้ยง'], ['💍', 'งานแต่ง'], ['🏠', 'งานบ้าน'], ['❤️', 'พิเศษ'], ['⭐', 'สำคัญ']];
const INFO = { 'วันมาฆบูชา': 'ระลึกถึงวันที่พระสงฆ์ 1,250 รูปมาประชุมพร้อมกันโดยไม่ได้นัดหมาย และพระพุทธเจ้าทรงแสดงโอวาทปาติโมกข์', 'วันวิสาขบูชา': 'ระลึกถึงวันประสูติ ตรัสรู้ และปรินิพพานของพระพุทธเจ้า', 'วันอาสาฬหบูชา': 'ระลึกถึงวันที่พระพุทธเจ้าทรงแสดงปฐมเทศนา และเกิดพระสงฆ์รูปแรก', 'วันเข้าพรรษา': 'พระสงฆ์เริ่มอยู่จำพรรษาในวัดเดียวตลอดสามเดือน', 'วันออกพรรษา': 'สิ้นสุดการอยู่จำพรรษาสามเดือนของพระสงฆ์', 'วันลอยกระทง': 'ลอยกระทงขอขมาพระแม่คงคาในคืนเพ็ญเดือนสิบสอง', 'วันสงกรานต์': 'ปีใหม่ไทย สรงน้ำพระ รดน้ำขอพรผู้ใหญ่ และกลับบ้านหาครอบครัว', 'วันรัฐธรรมนูญ': 'ระลึกถึงวันพระราชทานรัฐธรรมนูญฉบับถาวรฉบับแรก 10 ธันวาคม 2475', 'ตรุษจีน': 'วันขึ้นปีใหม่ตามจันทรคติจีน ไหว้เจ้า ไหว้บรรพบุรุษ และรับอั่งเปา', 'เช็งเม้ง': 'เทศกาลไหว้และทำความสะอาดสุสานบรรพบุรุษ', 'สารทจีน': 'ไหว้บรรพบุรุษและดวงวิญญาณไร้ญาติ กลางเดือนเจ็ดจีน', 'ไหว้พระจันทร์': 'คืนเพ็ญเดือนแปดจีน ไหว้พระจันทร์และกินขนมไหว้พระจันทร์กับครอบครัว', 'ตังโจ่ย': 'วันเหมายัน กินขนมบัวลอยเพื่อความกลมเกลียวของครอบครัว', 'ไหว้บ๊ะจ่าง': 'เทศกาลวันที่ห้าเดือนห้าจีน ระลึกถึงกวีชวีหยวน', 'เริ่มเทศกาลกินเจ': 'ถือศีลกินเจเก้าวันต้นเดือนเก้าจีน' };

/* ---------- สถานะ ---------- */
const ls = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const localDay = (d = new Date()) => C.key(d.getFullYear(), d.getMonth() + 1, d.getDate());
let today = localDay();
const shift = n => C.toK(C.toN(today) + n);
let S = Store.empty(), recs = new Map(), space = ls.get('khubaan-uid', 'local'), ready = false;
let bells = ls.get('khubaan-bells', {}); // เวลาที่เตือนไปแล้ว/เลื่อนไว้ เป็นของเครื่องนี้เท่านั้น
const saveBells = () => { for (const id in bells) if (!S.notes.some(n => n.id === id)) delete bells[id]; ls.set('khubaan-bells', bells); };
const deviceSet = () => Object.fromEntries(Object.keys(Store.DEVICE).map(k => [k, S.set[k]]));
const tabs = new BroadcastChannel('khubaan');
let writing = Promise.resolve();
const write = f => writing = writing.then(f).catch(e => { console.error(e); toast('บันทึกในเครื่องนี้ไม่ได้ พื้นที่อาจเต็มหรือเบราว์เซอร์ปิดการเก็บข้อมูล'); });
/* บันทึกเฉพาะชิ้นที่เปลี่ยน */
function save(only) {
  const out = [];
  for (const k of only || new Set([...Store.keys(S), ...recs.keys()])) {
    if (k[0] === '~') continue; const j = Store.get(S, k), r = recs.get(k); if (j === (r?.j ?? null)) continue;
    const n = { j, b: r?.b ?? null, r: r?.r || 0 }; if (j === null && n.b === null) { recs.delete(k); out.push([k, null]); } else { recs.set(k, n); out.push([k, n]); }
  }
  ls.set('khubaan-device', deviceSet()); if (!out.length) return;
  const sp = space; write(() => DB.put(sp, out)).then(() => tabs.postMessage({ sp, keys: out.map(x => x[0]) })); window.Sync?.kick();
}
async function loadSpace(sp) {
  const m = await DB.load(sp); space = sp; recs = m; S = Store.empty();
  S.set = { ...S.set, ...Store.set(ls.get('khubaan-device', {}), Store.DEVICE) };
  for (const [k, r] of recs) if (k[0] !== '~') Store.put(S, k, r.j);
}
/* แท็บอื่นของเครื่องเดียวกันบันทึก → รวมเข้ามา */
let fromTabs = new Set();
tabs.onmessage = e => { if (e.data.sp !== space) { if (e.data.moved) location.reload(); return; } e.data.keys.forEach(k => fromTabs.add(k)); if (!$('dInk').open) readTabs(); };
async function readTabs() {
  const sp = space, ks = [...fromTabs]; fromTabs.clear();
  for (const k of ks) { const n = await DB.get(sp, k); if (sp !== space) return; const o = recs.get(k), mine = Store.get(S, k), j = Store.merge(k, o?.j ?? null, mine, n?.j ?? null); if (n) recs.set(k, n); else recs.delete(k); if (j !== mine) Store.put(S, k, j); }
  if (ks.length) draw();
}
let sel = today, Y = +today.slice(0, 4), M = +today.slice(5, 7);
let tt; function toast(t) { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 2600); }

const longDate = k => `วัน${C.WD[C.dow(k)]}ที่ ${+k.slice(8)} ${C.MO[+k.slice(5, 7) - 1]} ${+k.slice(0, 4) + 543}`;
const HOLST = { complete: 'ครบตามประกาศ', waiting: 'รอยืนยัน', partial: 'ยังไม่ครบ' };
const holInfo = y => { const h = Holidays.years[y]; return h ? HOLST[h.status] + (h.note ? ' — ' + h.note : '') : 'ไม่มีข้อมูล'; };
const evOf = k => [...C.events(k).filter(e => e.type !== 'cn' || S.set.cnfest && !S.set.simple), ...S.ics.filter(e => e.date === k).map(e => ({ name: e.name, type: 'x' }))];
const notesOf = k => S.notes.filter(n => C.occurs(n, k)).sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
const REP = { day: 'ทุกวัน', week: 'ทุกสัปดาห์', month: 'ทุกเดือน', year: 'ทุกปี', holy: 'ทุกวันพระ' };

/* ---------- เส้นลายมือ: เก็บเป็นจุดในพิกัด 400×300 ---------- */
function dPath(p) {
  if (p.length < 4) return `M${p[0]} ${p[1]}l.1 0`;
  let d = `M${p[0]} ${p[1]}`;
  for (let i = 2; i < p.length - 2; i += 2) d += `Q${p[i]} ${p[i + 1]} ${((p[i] + p[i + 2]) / 2).toFixed(1)} ${((p[i + 1] + p[i + 3]) / 2).toFixed(1)}`;
  return d + `L${p.at(-2)} ${p.at(-1)}`;
}
const strokes = (a, k = 1) => a.map(s => `<path d="${dPath(s.p)}" stroke="${esc(s.c)}" stroke-width="${s.w * k}"/>`).join('');
const inkOf = k => (S.ink[k] || []).find(p => p.length);
const LOTUS = '<svg class="lotus" viewBox="0 0 100 70" aria-hidden="true"><path d="M50 4c14 16 16 38 0 60C34 42 36 20 50 4z"/><path d="M27 14c17 9 24 28 21 50C29 57 21 36 27 14z" opacity=".75"/><path d="M73 14c-17 9-24 28-21 50 19-7 27-28 21-50z" opacity=".75"/><path d="M4 33c20-2 36 10 43 31C25 68 9 55 4 33zM96 33c-20-2-36 10-43 31 22 4 38-9 43-31z" opacity=".55"/></svg>';
const MARK = { x: 'M18 14Q48 44 84 88M82 12Q54 46 16 86', slash: 'M84 12Q50 48 16 88', circle: 'M58 7C22 2 4 28 8 54c5 32 36 42 60 35 26-8 32-38 22-59C82 13 64 6 42 10', box: 'M10 12Q50 8 91 11 88 50 92 90 50 87 9 91 12 50 10 9' };
function mark(kind) {
  const own = inkOf('mark:' + kind), cls = kind === 'now' ? 'mk tdy' : 'mk';
  if (S.set[kind] === 'own' && own) return `<svg class="${cls}" viewBox="0 0 400 300" preserveAspectRatio="none" style="opacity:1" aria-hidden="true">${strokes(own, 2)}</svg>`;
  const d = MARK[S.set[kind] === 'own' ? (kind === 'now' ? 'circle' : 'x') : S.set[kind]];
  return d ? `<svg class="${cls}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>` : '';
}

/* ---------- หน้าเดือน ---------- */
$('wd').innerHTML = C.WD.map((w, i) => `<div style="--c:${DAYCOL[i][0]}"><span class="fw">${w === 'พฤหัสบดี' ? 'พฤหัส' : w}</span></div>`).join('');
const phone = matchMedia('(max-width:899px)'); const tight = matchMedia('(max-width:1399px)'); // ช่องแคบ ใส่ชื่อเดือนจันทรคติไม่พอ
function drawWd() { document.querySelectorAll('.fw').forEach((e, i) => e.textContent = phone.matches ? C.WDS[i] : C.WD[i]); }
function drawMonth() {
  const s = S.set, first = C.key(Y, M, 1), len = new Date(Date.UTC(Y, M, 0)).getUTCDate(), lead = C.dow(first), sm = s.simple;
  $('mTh').textContent = `${C.MO[M - 1]} ${Y + 543}`; $('mNum').textContent = M;
  $('mSub').textContent = 'ปี' + C.zodiac(C.key(Y, M, 15));
  $('mEn').textContent = new Date(Date.UTC(Y, M - 1, 15)).toLocaleDateString('en', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const c1 = C.chinese(first), c2 = C.chinese(C.key(Y, M, len));
  $('mCn').textContent = s.chinese && !sm && c1 && c2 ? [...new Set([c1.monthText, c2.monthText])].join(' – ') : '';
  let h = '<div class="cell"></div>'.repeat(lead);
  for (let d = 1; d <= len; d++) {
    const k = C.key(Y, M, d), L = C.thaiLunar(k), z = C.chinese(k), ev = evOf(k), off = ev.some(e => e.type === 'off') || C.dow(k) === 0, no = notesOf(k), ink = inkOf(k), holy = L?.holy && s.holy;
    const lu = !s.lunar || !L ? '' : tight.matches || sm ? `${L.waxing ? 'ขึ้น' : 'แรม'} ${C.thaiNum(L.kham)}${phone.matches ? "" : " ค่ำ"}` : L.text;
    h += `<button class="cell${off ? ' off' : ''}${k < today ? ' past' : ''}${holy ? ' holy' : ''}" data-k="${k}" aria-pressed="${k === sel}" aria-label="${esc([longDate(k), L?.text, holy && 'วันพระ', ...ev.map(e => e.name), no.length && `โน้ต ${no.length} รายการ`].filter(Boolean).join(', '))}">
${holy ? LOTUS : ''}<span class="n">${d}</span>${k === today ? mark('now') : k < today ? mark('past') : ''}
${ev[0] ? `<span class="ev ${ev[0].type}">${esc(phone.matches ? ev[0].name.replace(/^วัน/, '') : ev[0].name)}</span>` : ''}
${s.chinese && !sm && z ? `<span class="zh${z.day === 1 || z.day === 15 ? ' key' : ''}" lang="zh-Hant">${z.text}</span>` : ''}
${S.stick[k]?.length ? `<span class="st">${S.stick[k].slice(0, 2).map(x => `<span>${esc(x)}</span>`).join('')}</span>` : ''}
${no.length ? `<span class="no">${'<i></i>'.repeat(Math.min(no.length, 4))}</span>` : ''}<span class="lu">${lu}</span>
${ink && s.ink ? `<svg class="hand" viewBox="0 0 400 300">${strokes(ink, 1.6)}</svg>` : ''}</button>`;
  }
  $('grid').innerHTML = h + '<div class="cell"></div>'.repeat((7 - (lead + len) % 7) % 7);
}

/* ---------- ใบปฏิทินฉีก (รายวัน) ---------- */
const SPK = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6a8 8 0 0 1 0 12"/></svg>';
const nowMin = () => { const d = new Date(Date.now() + 7 * 36e5); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
function drawLeaf() {
  const k = sel, s = S.set, sm = s.simple, L = C.thaiLunar(k), z = C.chinese(k), ev = evOf(k), [bg, fg] = DAYCOL[C.dow(k)], no = notesOf(k), ky = C.kalayok(k), ink = inkOf(k), lf = $('leaf');
  lf.style.setProperty('--day', bg); lf.style.setProperty('--dayink', fg);
  let h = `<div class="band"><b>วัน${C.WD[C.dow(k)]}</b><button class="say" id="say" aria-label="อ่านวันนี้ให้ฟัง">${SPK}</button></div>
<div class="big${ev.some(e => e.type === 'off') || C.dow(k) === 0 ? ' off' : ''}"><strong>${+k.slice(8)}</strong><div><p>${C.MO[+k.slice(5, 7) - 1]} ${+k.slice(0, 4) + 543}</p><p class="l">${L ? L.text : 'ยังไม่มีข้อมูลจันทรคติปีนี้'}${L?.holy ? ' · วันพระ' : ''}</p>${!sm ? `<p class="c">${z && s.chinese ? `จีน <span lang="zh-Hant">${z.monthText}${z.text}</span> · ` : ''}จ.ศ. ${C.culasakaraj(k)}</p>` : ''}</div></div><div class="body">`;
  if (ev.length) h += `<div class="evs">${ev.map((e, i) => `<button class="${e.type}" data-ev="${i}">${esc(e.name)}</button>`).join('')}</div>`;
  h += `<section><h3>โน้ต${no.length ? `<small>${no.length} รายการ</small>` : ''}</h3>${no.length ? `<ul class="notes">${no.map(n => `<li><button data-note="${esc(n.id)}"><b>${n.time || 'ทั้งวัน'}</b><span>${esc(n.text)}${n.repeat !== 'none' || +n.lead ? `<small>${[REP[n.repeat], +n.lead && `เตือนก่อน ${n.lead} นาที`].filter(Boolean).join(' · ')}</small>` : ''}</span></button></li>`).join('')}</ul>` : '<p class="empty">ยังไม่มีโน้ต แตะปุ่มโน้ตเพื่อเพิ่ม</p>'}</section>`;
  if (S.stick[k]?.length) h += `<div class="stl">${S.stick[k].map(esc).join('')}</div>`;
  const rk = !sm && s.rerk ? C.rerkDay(k) : null;
  if (rk) h += `<section><h3>ฤกษ์บน<small>${C.moonAt(k, k === today ? nowMin() : 720)}</small></h3><div class="tl">${rk.map(r => `<i style="flex:${r.to - r.from};--k:${RKCOL[r.nak % 9]}"></i>`).join('')}${k === today ? `<u style="left:${nowMin() / 14.4}%"></u>` : ''}</div><ul class="rk">${rk.map(r => `<li><span>${C.hhmm(r.from)}–${C.hhmm(r.to)}</span><div><b>${r.rerk.name}</b> ${r.rerk.gloss}<small>${r.rerk.use}</small></div></li>`).join('')}</ul></section>`;
  if (!sm && s.kalayok && ky.length) h += `<section><h3>กาลโยค</h3><p class="ky">${ky.map(x => `<b class="${x.good ? 'g' : 'r'}">วัน${x.name}</b>`).join(' และ ')} ${ky.some(x => x.good) && ky.some(x => !x.good) ? 'ตำราให้ทั้งคุณและโทษ ควรดูฤกษ์อื่นประกอบ' : ky[0].good ? 'ตำราว่าเป็นวันดี เหมาะเริ่มงานมงคล' : 'ตำราว่าไม่นิยมเริ่มงานมงคล'}</p></section>`;
  if (ink) h += `<button class="inkth" id="inkth" aria-label="เปิดลายมือ"><svg viewBox="0 0 400 300">${strokes(ink)}</svg></button>`;
  lf.innerHTML = h + '</div>';
  $('say').onclick = () => say(speech(k));
  if ($('inkth')) $('inkth').onclick = () => openInk(k);
}
$('leaf').addEventListener('click', e => {
  const n = e.target.closest('[data-note]'), v = e.target.closest('[data-ev]');
  if (n) openNote(S.notes.find(x => x.id === n.dataset.note));
  if (v) openEvent(evOf(sel)[v.dataset.ev], sel);
});
const speech = k => [longDate(k), C.thaiLunar(k)?.text, C.thaiLunar(k)?.holy && 'เป็นวันพระ', ...evOf(k).map(e => e.name), ...notesOf(k).map(n => `${n.time ? 'เวลา ' + n.time.replace(':', ' นาฬิกา ') + ' นาที ' : ''}${n.text}`)].filter(Boolean).join(', ').replace(/ 00 นาที/g, '');

function draw() {
  document.body.classList.toggle('simple', S.set.simple);
  document.documentElement.style.setProperty('--fs', S.set.simple ? Math.max(1.2, S.set.size) : S.set.size);
  drawWd(); drawMonth(); drawLeaf(); tick();
}
const commit = () => { save(); draw(); };
function pick(k, focus) {
  sel = k; const y = +k.slice(0, 4), m = +k.slice(5, 7);
  if (y !== Y || m !== M) { go(y, m, false); } else { document.querySelectorAll('[data-k]').forEach(c => c.setAttribute('aria-pressed', c.dataset.k === k)); }
  drawLeaf(); if (focus) document.querySelector(`[data-k="${k}"]`)?.focus();
}
function go(y, m, reselect = true) {
  if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; }
  if (y < 2022 || y > 2027) return toast('มีข้อมูลที่ยืนยันแล้วเฉพาะ พ.ศ. 2565–2570');
  const fwd = y * 12 + m > Y * 12 + M, sh = $('sheet'), fx = matchMedia('(prefers-reduced-motion:reduce)').matches ? 'none' : S.set.turn;
  document.querySelectorAll('.flip').forEach(e => e.remove());
  sh.classList.remove('slideL', 'slideR'); // ล้างแบบเลื่อนของครั้งก่อน ไม่เช่นนั้นจะติดไปกับแผ่นที่พลิกและทับเอฟเฟกต์ใหม่
  if (fx === 'flip') { // ใบเก่าพลิกข้ามห่วงขึ้นไป เผยใบใหม่ด้านล่าง
    const c = sh.cloneNode(true); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); c.inert = true; c.setAttribute('aria-hidden', 'true');
    c.style.cssText = `left:${sh.offsetLeft}px;top:${sh.offsetTop}px;width:${sh.offsetWidth}px;height:${sh.offsetHeight}px`;
    c.classList.add('flip'); c.onanimationend = () => c.remove(); $('app').append(c);
  } else if (fx === 'slide') { void sh.offsetWidth; sh.classList.add(fwd ? 'slideL' : 'slideR'); }
  Y = y; M = m;
  if (reselect) sel = today.startsWith(C.key(y, m, 1).slice(0, 7)) ? today : C.key(y, m, 1);
  drawMonth(); drawLeaf();
}
$('prev').onclick = () => go(Y, M - 1); $('next').onclick = () => go(Y, M + 1); $('todayBtn').onclick = () => pick(today);
$('grid').addEventListener('click', e => { const c = e.target.closest('[data-k]'); if (c && !swiped) pick(c.dataset.k); });
$('grid').addEventListener('dblclick', e => { const c = e.target.closest('[data-k]'); if (c) openInk(c.dataset.k); });
$('grid').addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (d && e.target.dataset.k) { e.preventDefault(); const k = C.toK(C.toN(e.target.dataset.k) + d); if (k >= '2022-01-01' && k <= '2027-12-31') pick(k, true); } });
let sx = null, sy, swiped = false;
$('sheet').addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; swiped = false; }, { passive: true });
$('sheet').addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) { swiped = true; setTimeout(() => swiped = false, 350); go(Y, M + (dx < 0 ? 1 : -1)); } }, { passive: true });
phone.addEventListener('change', draw); tight.addEventListener('change', draw);

/* ---------- กล่องโต้ตอบ ---------- */
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());
let editing = null;
function openNote(n, draft) {
  editing = n?.id || null; const v = draft || n || { text: '', date: sel, time: '', repeat: 'none', lead: 0 };
  $('nTitle').textContent = n ? 'แก้ไขโน้ต' : 'โน้ตใหม่'; $('nDel').hidden = !n; $('nErr').textContent = '';
  $('nText').value = v.text; $('nDate').value = v.date; $('nTime').value = v.time; $('nRepeat').value = v.repeat; $('nLead').value = v.lead; $('dNote').showModal(); $('nText').focus();
}
const readNote = () => ({ text: $('nText').value.trim(), date: $('nDate').value, time: $('nTime').value, repeat: $('nRepeat').value, lead: +$('nLead').value });
$('fNote').onsubmit = e => {
  e.preventDefault(); const v = readNote();
  if (!v.text) return $('nErr').textContent = 'พิมพ์ข้อความก่อนบันทึก'; if (!v.date) return $('nErr').textContent = 'เลือกวันที่ก่อนบันทึก';
  const old = S.notes.find(n => n.id === editing);
  if (old) { Object.assign(old, v); delete old.until; delete bells[old.id]; saveBells(); } else S.notes.push({ id: 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), ...v, made: Date.now() });
  $('dNote').close(); save(); if (!old) pick(v.date); draw(); toast(v.time ? 'บันทึกแล้ว จะเตือนเมื่อเปิดแอปค้างไว้' : 'บันทึกโน้ตแล้ว'); unlockAudio(); if (v.time) askNotify();
};
$('nDel').onclick = () => { const i = S.notes.findIndex(n => n.id === editing); if (i >= 0) S.notes.splice(i, 1); $('dNote').close(); commit(); toast('ลบโน้ตแล้ว'); };
$('bNote').onclick = () => openNote();

function drawStick() { const has = S.stick[sel] || []; $('stFor').textContent = longDate(sel); $('stk').innerHTML = STICK.map(([e, t]) => `<button data-s="${e}" aria-pressed="${has.includes(e)}"><span>${e}</span>${t}</button>`).join(''); }
$('bStick').onclick = () => { drawStick(); $('dStick').showModal(); };
$('stk').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; const a = S.stick[sel] ||= [], i = a.indexOf(b.dataset.s); i < 0 ? a.push(b.dataset.s) : a.splice(i, 1); if (!a.length) delete S.stick[sel]; commit(); drawStick(); };

let jy = Y;
function drawJump() { $('yInfo').textContent = `วันหยุด: ${holInfo(jy + 543)}`; $('yNow').textContent = 'พ.ศ. ' + (jy + 543); $('mos').innerHTML = C.MO.map((m, i) => `<button data-m="${i + 1}"${jy === Y && i + 1 === M ? ' aria-current="true"' : ''}>${m}</button>`).join(''); }
$('jumpBtn').onclick = () => { jy = Y; drawJump(); $('dJump').showModal(); };
$('yPrev').onclick = () => { jy = Math.max(2022, jy - 1); drawJump(); }; $('yNext').onclick = () => { jy = Math.min(2027, jy + 1); drawJump(); };
$('mos').onclick = e => { const b = e.target.closest('[data-m]'); if (b) { $('dJump').close(); go(jy, +b.dataset.m); } };

function find() {
  const q = $('q').value.trim().toLowerCase(), out = [];
  if (q) {
    S.notes.forEach(n => n.text.toLowerCase().includes(q) && out.push([n.date, n.text]));
    for (let n = C.toN(today) - 60; n < Math.min(C.toN(today) + 400, C.toN('2028-01-01')); n++) { const k = C.toK(n); evOf(k).forEach(e => e.name.toLowerCase().includes(q) && out.push([k, e.name])); }
  }
  out.sort((a, b) => a[0].localeCompare(b[0]));
  $('res').innerHTML = out.slice(0, 40).map(([k, t]) => `<button data-go="${k}"><span>${+k.slice(8)} ${C.MO[+k.slice(5, 7) - 1].slice(0, 7)} ${+k.slice(0, 4) + 543}</span>${esc(t)}</button>`).join('') || (q ? '<p class="empty">ไม่พบ ลองคำที่สั้นลง</p>' : '');
}
$('q').oninput = find; $('bFind').onclick = () => { $('dFind').showModal(); find(); };
$('res').onclick = e => { const b = e.target.closest('[data-go]'); if (b) { $('dFind').close(); pick(b.dataset.go); } };

function openEvent(e, k) {
  $('eName').textContent = e.name; $('eWhen').textContent = longDate(k); const base = e.name.replace(/^ชดเชย/, ''), t = INFO[base] || (e.type === 'off' ? 'วันหยุดราชการตามประกาศ' : 'ยังไม่มีคำอธิบายของวันนี้');
  $('eText').textContent = t; $('eWiki').href = 'https://th.wikipedia.org/w/index.php?search=' + encodeURIComponent(base); $('eSay').onclick = () => say(e.name + ' ' + t); $('dEvent').showModal();
}

/* ---------- เสียง ---------- */
let ac; function unlockAudio() { try { ac ||= new AudioContext(); ac.resume(); } catch {} }
addEventListener('pointerdown', unlockAudio, { once: true });
function bell() { if (!S.set.bell || !ac) return; [0, .45, .9].forEach((t, i) => [880, 1320, 2210].forEach((f, j) => { const o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime + t; o.frequency.value = f * (i === 1 ? .8 : 1); g.gain.setValueAtTime(.18 / (j + 1), a); g.gain.exponentialRampToValueAtTime(.001, a + 1.1); o.connect(g).connect(ac.destination); o.start(a); o.stop(a + 1.2); })); }
function say(t) {
  const sy = window.speechSynthesis; if (!sy) return toast('เบราว์เซอร์นี้ไม่มีเสียงอ่าน');
  if (sy.speaking) return sy.cancel();
  const v = sy.getVoices().find(x => /^th/i.test(x.lang)); if (!v && sy.getVoices().length) return toast('เครื่องนี้ยังไม่มีเสียงภาษาไทย');
  const u = new SpeechSynthesisUtterance(t); u.lang = 'th-TH'; if (v) u.voice = v; u.rate = .95; sy.speak(u);
}

/* ---------- การเตือน: ทำงานเมื่อเปิดแอปค้างไว้ (รวมถึงอยู่แท็บหลัง) ปิดแอปแล้วไม่เตือน ---------- */
const askNotify = () => { if (window.Notification?.permission === 'default') Notification.requestPermission().catch(() => {}); };
async function notify(n) { if (document.hidden && window.Notification?.permission === 'granted') (await navigator.serviceWorker?.getRegistration())?.showNotification('ถึงเวลาแล้ว', { body: n.text, icon: 'icons/icon-192.png', tag: n.id || 'test', requireInteraction: true }); }
let ringing = null;
function ring(n, k) { ringing = { n, k }; $('aWhen').textContent = `${longDate(k)}${n.time ? ' · ' + n.time + ' น.' : ''}`; $('aText').textContent = n.text; $('aStop').hidden = !n.repeat || n.repeat === 'none'; $('dAlarm').showModal(); notify(n); bell(); if (S.set.voice) setTimeout(() => ringing && window.speechSynthesis && !speechSynthesis.speaking && say('ถึงเวลา ' + n.text), 2200); }
function checkAlarms() {
  if (ringing || $('dInk').open) return; const t = Date.now();
  for (const n of S.notes) {
    const b = bells[n.id] ||= {};
    if (b.snooze && t >= b.snooze) { delete b.snooze; saveBells(); return ring(n, today); }
    if (!n.time) continue;
    for (const k of [today, shift(1)]) { // ดูพรุ่งนี้ด้วย เผื่อเตือนล่วงหน้าข้ามเที่ยงคืน
      if (!C.occurs(n, k)) continue; const at = new Date(k + 'T' + n.time).getTime() - n.lead * 6e4, tag = k + n.time;
      if (t >= at && t < at + 6e5 && at >= (n.made || 0) - 6e4 && b.fired !== tag) { b.fired = tag; saveBells(); return ring(n, k); }
    }
  }
}
const quiet = () => { ringing = null; window.speechSynthesis?.cancel(); $('dAlarm').close(); };
$('dAlarm').addEventListener('close', () => { ringing = null; window.speechSynthesis?.cancel(); });
$('aOk').onclick = quiet;
$('aSnooze').onclick = () => { if (S.notes.includes(ringing.n)) { (bells[ringing.n.id] ||= {}).snooze = Date.now() + 6e5; saveBells(); } quiet(); toast('จะเตือนอีกครั้งใน 10 นาที'); };
$('aStop').onclick = () => { ringing.n.until = ringing.k; quiet(); commit(); toast('หยุดเตือนรายการนี้แล้ว'); };

/* ---------- เขียนลายมือ ---------- */
const saveInk = () => save(['ink:' + ik]); // เก็บทุกเส้นทันที เผื่อปิดแอปกลางคัน
const PEN = [['น้ำเงิน', '#1650b8'], ['แดง', '#c4161c'], ['ดำ', '#1b1a1f'], ['เขียว', '#1b7a43']];
let ik, ip = 0, pen = 0, width = 5, erase = false, redo = [], cur = null, penSeen = false;
function openInk(k) {
  ik = k; ip = 0; redo = []; erase = false; S.ink[k] ||= [[]];
  const m = k.startsWith('mark:'); $('iNum').textContent = m ? '' : +k.slice(8); $('iDay').textContent = m ? (k === 'mark:now' ? 'วาดสัญลักษณ์วันนี้' : 'วาดสัญลักษณ์วันที่ผ่านมา') : `${C.WD[C.dow(k)]} ${C.MO[+k.slice(5, 7) - 1]} ${+k.slice(0, 4) + 543}`; $('iLun').textContent = m ? 'วาดให้เต็มกระดาษ' : C.thaiLunar(k)?.text || '';
  drawInk(); drawTools(); $('dInk').showModal();
}
function drawInk() {
  const pg = S.ink[ik], ghost = ik.startsWith('mark:') ? (ik === 'mark:now' ? today : shift(-1)).slice(8) : ik.slice(8);
  $('iSvg').innerHTML = `<text x="200" y="205" text-anchor="middle" font-family="Trirong,serif" font-weight="800" font-size="160" fill="#eee9e0" stroke="none">${+ghost}</text>${[75, 150, 225].map(y => `<path d="M0 ${y}H400" stroke="#dfe7ee" stroke-width="1"/>`).join('')}<g id="iG">${strokes(pg[ip])}</g>`;
  $('iPages').innerHTML = ik.startsWith('mark:') ? '' : pg.map((_, i) => `<button data-p="${i}"${i === ip ? ' aria-current="true"' : ''} aria-label="แผ่นที่ ${i + 1}">${i + 1}</button>`).join('') + (pg.length < 5 ? '<button data-p="add">+ แผ่น</button>' : '');
}
function drawTools() { $('iTools').innerHTML = PEN.map(([n, c], i) => `<button data-t="pen${i}" aria-pressed="${!erase && pen === i}"><i style="--p:${c};width:26px;height:8px"></i>${n}</button>`).join('') + [2.5, 5, 9].map((w, i) => `<button data-t="w${w}" aria-pressed="${width === w}"><i style="--p:#1b1a1f;width:26px;height:${w}px"></i>${['เล็ก', 'กลาง', 'ใหญ่'][i]}</button>`).join('') + `<button data-t="erase" aria-pressed="${erase}">ยางลบ</button><button data-t="undo">ย้อน</button><button data-t="redo">ทำซ้ำ</button><button data-t="clear">ล้างแผ่น</button>`; }
$('iTools').onclick = e => {
  const t = e.target.closest('[data-t]')?.dataset.t; if (!t) return; const a = S.ink[ik][ip];
  if (t.startsWith('pen')) { pen = +t.slice(3); erase = false; } else if (t === 'erase') erase = !erase; else if (t[0] === 'w') width = +t.slice(1);
  else if (t === 'undo') { if (a.length) redo.push(a.pop()); else if (redo.all) { a.push(...redo.all); redo.all = null; } } else if (t === 'redo') { if (redo.length) a.push(redo.pop()); } else if (t === 'clear') { redo = []; redo.all = a.splice(0); toast('ล้างแล้ว กดย้อนเพื่อเอากลับ'); }
  drawTools(); drawInk(); saveInk();
};
$('iPages').onclick = e => { const p = e.target.closest('[data-p]')?.dataset.p; if (!p) return; if (p === 'add') { S.ink[ik].push([]); ip = S.ink[ik].length - 1; } else ip = +p; redo = []; drawInk(); };
const pt = e => { const m = $('iSvg').getScreenCTM().inverse(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [+q.x.toFixed(1), +q.y.toFixed(1)]; };
function rub(e) { const [x, y] = pt(e), a = S.ink[ik][ip], i = a.findIndex(s => { for (let j = 0; j < s.p.length; j += 2) if (Math.hypot(s.p[j] - x, s.p[j + 1] - y) < 11) return true; return false; }); if (i >= 0) { a.splice(i, 1); drawInk(); } }
const iv = $('iSvg');
iv.addEventListener('pointerdown', e => { if (e.pointerType === 'pen') penSeen = true; if (cur || penSeen && e.pointerType === 'touch') return; iv.setPointerCapture(e.pointerId); if (erase) { cur = { id: e.pointerId, rub: true }; return rub(e); } redo = []; cur = { id: e.pointerId, s: { c: PEN[pen][1], w: width, p: pt(e) } }; const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('stroke', cur.s.c); p.setAttribute('stroke-width', width); p.setAttribute('d', dPath(cur.s.p)); $('iG').append(cur.el = p); });
iv.addEventListener('pointermove', e => { if (cur?.id !== e.pointerId) return; if (cur.rub) return rub(e); const evs = e.getCoalescedEvents?.() || []; for (const c of evs.length ? evs : [e]) { const [x, y] = pt(c), p = cur.s.p; if (Math.hypot(x - p.at(-2), y - p.at(-1)) > 1.2) p.push(x, y); } cur.el.setAttribute('d', dPath(cur.s.p)); });
const up = e => { if (cur?.id !== e.pointerId) return; if (cur.s) S.ink[ik][ip].push(cur.s); cur = null; saveInk(); };
iv.addEventListener('pointerup', up); iv.addEventListener('pointercancel', up);
$('iDone').onclick = () => $('dInk').close();
$('dInk').addEventListener('close', () => { S.ink[ik] = S.ink[ik].filter(p => p.length); if (!S.ink[ik].length) delete S.ink[ik]; commit(); readTabs(); });
$('bInk').onclick = () => openInk(sel);

/* ---------- ตั้งค่า ---------- */
const SW = [['lunar', 'ข้างขึ้นข้างแรม'], ['holy', 'ดอกบัววันพระ'], ['chinese', 'วันที่จีน'], ['cnfest', 'เทศกาลจีน'], ['rerk', 'ฤกษ์บน'], ['kalayok', 'กาลโยค'], ['ink', 'ลายมือในช่องวัน'], ['bell', 'เสียงกระดิ่ง'], ['voice', 'เสียงพูดเตือน']];
const selOpt = (id, label, opts) => `<label>${label}<select data-set="${id}">${opts.map(([v, t]) => `<option value="${v}"${String(S.set[id]) === String(v) ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
function drawSet() {
  $('setBody').innerHTML = `<div id="acct" class="acct"></div><div class="sw"><label><input type="checkbox" data-sw="simple"${S.set.simple ? ' checked' : ''}><b>โหมดง่าย ตัวใหญ่ เมนูน้อย</b></label></div><h3>แสดงบนปฏิทิน</h3><div class="sw">${SW.map(([k, t]) => `<label><input type="checkbox" data-sw="${k}"${S.set[k] ? ' checked' : ''}>${t}</label>`).join('')}</div>
<h3>หน้าตา</h3><div class="two">${selOpt('size', 'ขนาดตัวอักษร', [[.9, 'เล็ก'], [1, 'ปกติ'], [1.15, 'ใหญ่'], [1.3, 'ใหญ่มาก']])}${selOpt('turn', 'เปลี่ยนเดือนแบบ', [['flip', 'พลิกข้ามห่วง'], ['slide', 'เลื่อนแผ่น'], ['none', 'ทันที']])}${selOpt('now', 'สัญลักษณ์วันนี้', [['circle', 'วงกลม'], ['box', 'กรอบ'], ['own', 'วาดเอง'], ['off', 'ไม่แสดง']])}${selOpt('past', 'วันที่ผ่านมา', [['x', 'กากบาท'], ['slash', 'ขีดเดียว'], ['own', 'วาดเอง'], ['off', 'ตัวจางอย่างเดียว']])}</div>
<h3>การเตือนและข้อมูล</h3><div class="rowb"><button class="ghost" id="tAlarm">ลองเสียงเตือน</button><button class="ghost" id="bkSave">บันทึกไฟล์สำรอง</button></div>
<label style="margin-top:14px">กู้คืนจากไฟล์สำรอง (แทนข้อมูลปัจจุบัน)<br><input type="file" id="bkIn" accept=".json,application/json"></label>
<label style="margin-top:14px">เพิ่มวันหยุดจากไฟล์ .ics<br><input type="file" id="icsIn" accept=".ics,text/calendar"></label>${S.ics.length ? `<button class="ghost" id="icsClr">ลบวันหยุดที่นำเข้า ${S.ics.length} รายการ</button>` : ''}
<details class="samp hol"><summary>สถานะข้อมูลวันหยุดแต่ละปี</summary><ul>${Object.keys(Holidays.years).reverse().map(y => `<li><b>${y}</b> ${holInfo(y)}</li>`).join('')}</ul><p>ปรับปรุงข้อมูลเมื่อ ${longDate(Holidays.updated)}</p></details>
<p class="samp">ฤกษ์และกาลโยคเป็นความเชื่อตามตำรา</p>
<h3>เกี่ยวกับและเครดิต</h3><div class="rowb"><button class="ghost" id="updBtn" hidden></button></div><p class="credit">เว็บปฏิทินคู่บ้านเขียนขึ้นใหม่ คู่กับแอป Android ที่พัฒนาต่อจาก <a href="https://github.com/somboonsrs/thai-calendar" target="_blank" rel="noopener">Thai Calendar (ปฏิทินไทย) โดย suksmile</a><br>ใช้ astronomy-engine (MIT, Don Cross), Firebase JS SDK (Apache-2.0) และฟอนต์ Sarabun, Trirong (SIL OFL 1.1, Cadson Demak)<br>ไม่มีโฆษณาและไม่มีตัวติดตาม ถ้าไม่ล็อกอิน ข้อมูลอยู่ในเครื่องนี้เท่านั้น ถ้าล็อกอิน ข้อมูลจะเก็บบน Firebase ของ Google ที่สิงคโปร์ และผู้ดูแลระบบเข้าถึงได้ทางเทคนิค <a href="privacy.html">อ่านเรื่องความเป็นส่วนตัว</a></p>`;
  drawAcct(); drawUpd();
}
$('bSet').onclick = () => { loadSync().catch(() => {}); drawSet(); $('dSet').showModal(); };
$('setBody').addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.sw) { S.set[t.dataset.sw] = t.checked; commit(); }
  if (t.dataset.set) { S.set[t.dataset.set] = t.dataset.set === 'size' ? +t.value : t.value; commit(); if (t.value === 'own') { $('dSet').close(); openInk('mark:' + t.dataset.set); } }
  if (t.id === 'bkIn' && t.files[0]) {
    const f = t.files[0]; let n = null; try { n = Store.restore(JSON.parse(await f.text())); } catch {}
    t.value = ''; if (!n) return toast('ไฟล์นี้ไม่ใช่ข้อมูลสำรองของปฏิทินคู่บ้าน');
    if (!confirm(`กู้คืนโน้ต ${n.notes.length} รายการ และลายมือ ${Object.keys(n.ink).length} วัน แทนข้อมูลปัจจุบัน${space === 'local' ? '' : 'ทุกเครื่องที่ใช้บัญชีนี้'}ใช่ไหม`)) return;
    S = n; commit(); $('dSet').close(); return toast('กู้คืนข้อมูลแล้ว');
  }
  if (t.id === 'icsIn' && t.files[0]) { const a = C.parseICS(await t.files[0].text()); if (!a.length) return toast('ไม่พบวันหยุดในไฟล์นี้'); S.ics.push(...a.filter(x => !S.ics.some(y => y.date === x.date && y.name === x.name))); commit(); drawSet(); toast(`เพิ่มแล้ว ${a.length} รายการ`); }
});
$('setBody').addEventListener('click', async e => {
  const id = e.target.id;
  if (id === 'tAlarm') { $('dSet').close(); unlockAudio(); ring({ text: 'ทดสอบเสียงเตือน', time: C.hhmm(nowMin()) }, today); }
  if (id === 'bkSave') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = `ปฏิทินคู่บ้าน-${today}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); }
  if (id === 'icsClr') { S.ics = []; commit(); drawSet(); }
  if (id === 'updBtn') checkUpdate();
  if (id === 'login') login();
  if (id === 'logout') logout();
  if (id === 'wipe') wipe();
});

/* ---------- บัญชีและการซิงก์ ---------- */
let user = ls.get('khubaan-email', ''), state = null, loading;
function loadSync() {
  return loading ||= new Promise((ok, no) => { const e = document.createElement('script'); e.src = 'sync.js'; e.onload = ok; e.onerror = () => { e.remove(); loading = null; no(new Error('โหลดระบบซิงก์ไม่ได้')); }; document.head.append(e); })
    .then(() => new Promise(ok => Sync.onUser(u => onUser(u).catch(e => { console.error(e); toast('เปิดข้อมูลของบัญชีไม่ได้ ลองปิดแล้วเปิดใหม่'); }).then(ok))));
}
const host = {
  recs: () => recs, busy: () => $('dInk').open, since: () => recs.get('~s')?.s || 0,
  setSince(s) { recs.set('~s', { s }); const sp = space; write(() => DB.put(sp, [['~s', { s }]])); },
  status(s) { state = s; drawAcct(); },
  settle(k, sent, merged, rev) {
    const o = recs.get(k) || { j: null, b: null, r: 0 }, j = Store.merge(k, sent, o.j, merged), n = { j, b: merged, r: rev };
    if (j !== o.j) { Store.put(S, k, j); soon(); }
    const gone = j === null && merged === null; gone ? recs.delete(k) : recs.set(k, n);
    const sp = space; write(() => DB.put(sp, [[k, gone ? null : n]])).then(() => tabs.postMessage({ sp, keys: [k] }));
  }
};
let st; const soon = () => { clearTimeout(st); st = setTimeout(draw, 60); };
const enter = (sp, email) => { ls.set('khubaan-uid', sp === 'local' ? null : sp); ls.set('khubaan-email', email || null); user = email; };
async function onUser(u) {
  if ($('dInk').open) $('dInk').close();
  if (!u) { Sync.detach(); state = null; if (space !== 'local') await leave(); return drawAcct(); }
  if (space !== u.uid) {
    if (space !== 'local') await leave();
    await writing; const mine = [...recs].filter(([k]) => k[0] !== '~'); await loadSpace(u.uid);
    const add = []; // ของที่จดไว้ก่อนล็อกอิน ย้ายเข้าบัญชี
    for (const [k, r] of mine) { const c = recs.get(k); if (k === 'set' && c) continue; const j = Store.merge(k, null, r.j, c?.j ?? null); if (j !== (c?.j ?? null)) { const n = { j, b: c?.b ?? null, r: c?.r || 0 }; recs.set(k, n); Store.put(S, k, j); add.push([k, n]); } }
    await DB.move('local', u.uid, add); enter(u.uid, u.email); tabs.postMessage({ sp: u.uid, moved: true, keys: [] }); draw();
  }
  enter(u.uid, u.email); Sync.attach(u.uid, host); drawAcct();
}
const unsent = () => [...recs].filter(([k, r]) => k[0] !== '~' && r.j !== r.b).length;
/* ออกจากบัญชี: ลบสำเนาในเครื่องนี้ เว้นแต่ยังมีของที่ส่งไม่ครบ จะเก็บไว้รอล็อกอินครั้งหน้า */
async function leave() { await writing; const old = space, keep = unsent(); enter('local', ''); if (!keep) await DB.clear(old); await loadSpace('local'); tabs.postMessage({ sp: 'local', moved: true, keys: [] }); draw(); }
const ERR = { 'auth/popup-blocked': 'เบราว์เซอร์บล็อกหน้าต่างล็อกอิน อนุญาตป๊อปอัปแล้วลองใหม่', 'auth/network-request-failed': 'ไม่มีเน็ต ลองใหม่เมื่อออนไลน์', 'auth/operation-not-allowed': 'ระบบยังไม่เปิดล็อกอิน Google', 'auth/user-mismatch': 'ต้องเลือกบัญชีเดียวกับที่ล็อกอินอยู่' };
const authErr = e => { if (/popup-closed|cancelled-popup/.test(e.code)) return; console.error(e); toast(ERR[e.code] || 'ทำรายการไม่สำเร็จ ตรวจเน็ตแล้วลองใหม่'); };
async function login() { try { if (!window.Sync) await loadSync(); await Sync.signIn(); toast('ล็อกอินแล้ว กำลังซิงก์'); } catch (e) { authErr(e); } }
async function logout() {
  try { if (!window.Sync) await loadSync(); if (unsent()) await Promise.race([Sync.kick(), new Promise(r => setTimeout(r, 5000))]);
    if (unsent() && !confirm(`ยังมี ${unsent()} รายการที่ส่งขึ้นบัญชีไม่ครบ จะเก็บไว้ในเครื่องนี้และส่งต่อเมื่อล็อกอินอีกครั้ง ออกจากระบบเลยไหม`)) return;
    await Sync.signOut(); toast('ออกจากระบบแล้ว'); } catch (e) { authErr(e); }
}
async function wipe() {
  if (!confirm('ลบข้อมูลทั้งหมดบนคลาวด์และบัญชีนี้ถาวรใช่ไหม กู้คืนไม่ได้ เครื่องนี้จะยังเก็บสำเนาไว้ ส่วนเครื่องอื่นจะถูกออกจากระบบ')) return;
  try {
    if (!window.Sync) await loadSync();
    // เก็บสำเนาไว้ในเครื่องก่อน แล้วจึงลบบนคลาวด์
    await Sync.wipe(async () => { await writing; await DB.put('local', [...recs].filter(([k, r]) => k[0] !== '~' && r.j !== null).map(([k, r]) => [k, { j: r.j, b: null, r: 0 }])); });
    toast('ลบข้อมูลบนคลาวด์แล้ว');
  } catch (e) { authErr(e); }
}
function drawAcct() {
  const el = $('acct'); if (!el) return;
  if (space === 'local') { el.innerHTML = '<p>ข้อมูลเก็บในเครื่องนี้ ล็อกอินเพื่อให้โน้ตและลายมือตรงกันทุกเครื่อง</p><button class="go" id="login">ล็อกอินด้วย Google</button><p class="samp"><a href="privacy.html">ล็อกอินแล้วเก็บข้อมูลอะไรบ้าง</a></p>'; return; }
  const n = unsent(), t = !navigator.onLine || !state ? (n ? `ออฟไลน์อยู่ มี ${n} รายการรอส่ง` : navigator.onLine ? 'กำลังเชื่อมต่อ' : 'ออฟไลน์อยู่ ใช้ต่อได้ตามปกติ')
    : state.error === 'too-large' ? 'ลายมือบางวันใหญ่เกินไป ยังไม่ได้ซิงก์วันนั้น' : state.error ? `ซิงก์ไม่สำเร็จ จะลองใหม่เอง${n ? ` มี ${n} รายการรอส่ง` : ''}` : n ? `กำลังส่ง ${n} รายการ` : state.live ? 'ซิงก์ครบแล้ว' : 'กำลังเชื่อมต่อ';
  el.innerHTML = `<p>บัญชี <b>${esc(user)}</b><br><span role="status">${t}</span></p><div class="rowb"><button class="ghost" id="logout">ออกจากระบบ</button><button class="ghost danger" id="wipe">ลบข้อมูลบนคลาวด์</button></div>`;
}
addEventListener('online', () => { if (space !== 'local') loadSync().then(() => Sync.kick()).catch(() => {}); drawAcct(); });
addEventListener('offline', drawAcct);
$('dInk').addEventListener('close', () => window.Sync?.kick());

/* ---------- นาฬิกา ---------- */
let rkCache = {};
function tick() {
  const d = new Date(), t = localDay(d);
  if (t !== today) { const follow = sel === today; today = t; if (follow) pick(t); draw(); return; }
  $('clock').textContent = `วัน${C.WD[C.dow(today)]}ที่ ${+today.slice(8)} ${C.MO[+today.slice(5, 7) - 1]} ${+today.slice(0, 4) + 543} เวลา ${d.toTimeString().slice(0, 8)}`;
  if (rkCache.k !== today) rkCache = { k: today, r: C.rerkDay(today) };
  const m = nowMin(), r = rkCache.r?.find(x => m < x.to); $('nowRerk').textContent = S.set.rerk && !S.set.simple && r ? `ฤกษ์${r.rerk.name}${r.to < 1440 ? ' ถึง ' + C.hhmm(r.to) + ' น.' : ''}` : '';
}
setInterval(() => ready && tick(), 1000); setInterval(() => ready && checkAlarms(), 5000);

/* ---------- เริ่มทำงาน ---------- */
(async () => {
  draw(); // เห็นปฏิทินก่อน ข้อมูลตามมา
  try { await loadSpace(space); } catch (e) { console.error(e); toast('เบราว์เซอร์นี้ไม่ให้เก็บข้อมูล สิ่งที่จดจะหายเมื่อปิดหน้า'); }
  ready = true; draw(); navigator.storage?.persist?.().catch(() => {});
  if (space !== 'local' && navigator.onLine) loadSync().catch(() => {});
})();
/* ---------- รุ่นใหม่ ----------
   บอกผู้ใช้แล้วให้กดเอง ถ้ายังไม่กด จะเปลี่ยนให้ตอนพับหน้าจอและไม่มีกล่องเปิดค้าง ข้อความที่พิมพ์อยู่จึงไม่หาย */
let reg = null, fresh = false, swap = false;
function drawUpd() { const b = $('updBtn'); if (b) { b.textContent = fresh ? 'อัปเดตเป็นรุ่นใหม่' : 'ตรวจหารุ่นใหม่'; b.className = fresh ? 'go' : 'ghost'; b.hidden = !reg; } }
function onFresh() {
  if (fresh) return; fresh = true; drawUpd();
  $('upd').innerHTML = '<span>มีรุ่นใหม่พร้อมใช้</span><button class="go" id="updGo">อัปเดต</button><button class="ghost" id="updNo">ภายหลัง</button>';
  $('updGo').onclick = update; $('updNo').onclick = () => $('upd').replaceChildren();
}
async function update() { await writing; if (reg.waiting) { swap = true; reg.waiting.postMessage('skip'); } else location.reload(); }
async function checkUpdate() {
  if (fresh) return update();
  try {
    await reg.update(); const w = reg.installing;
    if (w) { toast('พบรุ่นใหม่ กำลังดาวน์โหลด'); return; }
    if (!reg.waiting) toast('เป็นรุ่นล่าสุดแล้ว');
  } catch { toast('ตรวจไม่ได้ ลองใหม่เมื่อมีเน็ต'); }
}
if ('serviceWorker' in navigator && location.port !== '5055') {
  const sw = navigator.serviceWorker, had = !!sw.controller;
  sw.addEventListener('controllerchange', () => { if (swap) location.reload(); else if (had) onFresh(); }); // แท็บอื่นเพิ่งอัปเดต หน้านี้ยังเป็นรุ่นเก่า
  sw.register('sw.js').then(r => {
    reg = r; drawUpd(); if (r.waiting && r.active) onFresh();
    r.addEventListener('updatefound', () => { const w = r.installing; w.addEventListener('statechange', () => { if (w.state === 'installed' && r.active) onFresh(); }); });
    const look = () => r.update().catch(() => {});
    addEventListener('visibilitychange', () => { if (!document.hidden) look(); else if (fresh && !document.querySelector('dialog[open]')) update(); });
    setInterval(look, 36e5); // เปิดตั้งโต๊ะทิ้งไว้ทั้งวันก็รู้ว่ามีรุ่นใหม่
  }).catch(console.error);
}
}
