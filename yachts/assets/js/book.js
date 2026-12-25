// Booking flow: yacht and time, extras, route, details, then a "reserved" screen.
// It is a demo: nothing is sent, no payment is taken, personal details stay in memory only.
import { paintAll } from './stills.js';
import { mountMap, routeCards } from './map.js';
const LZ = window.LZ, T = window.T, app = document.getElementById('app');
const KEY = 'lz_book', SLOTS = ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'];
const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = new Date(); today.setHours(12, 0, 0, 0);
const minDate = new Date(today); minDate.setDate(minDate.getDate() + 1);
const maxDate = new Date(today); maxDate.setDate(maxDate.getDate() + 365);
const loc = () => (window.LANG === 'ar' ? 'ar-AE-u-nu-latn' : 'en-GB');
const isFull = (yacht, d) => { let h = 7; const s = yacht + d; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h % 6 === 0; };
const okDate = (yacht, d) => /^\d{4}-\d\d-\d\d$/.test(d || '') && d >= iso(minDate) && d <= iso(maxDate) && !isFull(yacht, d);

// ---- state
let b = { yacht: 'layali-75', date: '', time: '', hours: 0, guests: 0, extras: {}, route: '', step: 1, reached: 1, done: null };
try { const s = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (s && LZ.yacht(s.yacht)) b = Object.assign(b, s); } catch (e) { }
const person = { name: '', phone: '', email: '', notes: '' };
const q = new URLSearchParams(location.search);
if (LZ.yacht(q.get('yacht'))) { if (b.done) b = { yacht: q.get('yacht'), date: '', time: '', hours: 0, guests: 0, extras: {}, route: '', step: 1, reached: 1, done: null }; b.yacht = q.get('yacht'); }
if (q.get('hours')) b.hours = parseInt(q.get('hours'), 10) || 0;
if (q.get('guests')) b.guests = parseInt(q.get('guests'), 10) || 0;
if (LZ.ROUTES.some((r) => r.id === q.get('route'))) b.route = q.get('route');
if (SLOTS.includes(q.get('time'))) b.time = q.get('time');
if (q.get('extras')) { b.extras = {}; q.get('extras').split(',').forEach((p) => { const [k, v] = p.split(':'); const e = LZ.EXTRAS.find((x) => x.id === k); if (e) b.extras[k] = Math.max(1, Math.min(e.max || 1, parseInt(v, 10) || 1)); }); }
if (q.toString()) history.replaceState(null, '', location.pathname + location.hash);
const hero = document.querySelector('.phero');
let shownStep = 0, notice = {}, calM = null, map = null, cards = null;
const Y = () => LZ.yacht(b.yacht);
function tidy() {
  const y = Y();
  if (!Number.isFinite(b.hours) || b.hours < y.minH) b.hours = Math.max(y.minH, b.hours ? y.minH : Math.max(y.minH, 3));
  if (b.hours > LZ.RULES.maxHours) b.hours = LZ.RULES.maxHours;
  if (!Number.isFinite(b.guests) || b.guests < 1) b.guests = Math.min(y.guests, b.guests === 0 ? Math.min(8, y.guests) : 1);
  if (b.guests > y.guests) { b.guests = y.guests; notice.guests = T('b_max', { name: window.yname(y), n: y.guests }); }
  if (b.date && !okDate(b.yacht, b.date)) { b.date = ''; notice.date = T('b_gone'); }
  if (!SLOTS.includes(b.time)) b.time = '';
  if (!LZ.ROUTES.some((r) => r.id === b.route)) b.route = '';
  const r = LZ.ROUTES.find((x) => x.id === b.route);
  if (r && b.hours < r.minH) b.hours = r.minH;
  for (const k in b.extras) { const e = LZ.EXTRAS.find((x) => x.id === k); if (!e || !b.extras[k]) delete b.extras[k]; }
  b.step = Math.min(4, Math.max(1, b.step | 0)); b.reached = Math.min(4, Math.max(1, b.reached | 0));
}
const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(b)); } catch (e) { } };
const valid1 = () => okDate(b.yacht, b.date) && !!b.time;
const allowed = () => (!valid1() ? 1 : !b.route ? Math.min(3, b.reached) : b.reached);

// ---- pieces
function fmtDate(d) { return d ? new Date(d + 'T12:00:00').toLocaleDateString(loc(), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : T('s_none'); }
function lineName(l) { return l.k === 'charter' ? T('l_charter', { n: l.note }) : l.k.startsWith('x_') ? T(l.k) + (l.extra.per !== 'trip' ? ' × ' + l.qty : '') : T('l_' + l.k); }
function sumHTML(Q) {
  const y = Q.y;
  return `<div class="eyebrow">${T('b_sum')}</div><h3>${window.yname(y)}</h3><div class="pic"><img data-still="${y.id}|hero" alt=""></div>
  <dl><div><dt>${T('s_date')}</dt><dd>${fmtDate(b.date)}</dd></div><div><dt>${T('s_time')}</dt><dd>${b.time || T('s_none')}</dd></div>
  <div><dt>${T('s_hours')}</dt><dd>${T('hours_n', { n: Q.hours })}</dd></div><div><dt>${T('s_guests')}</dt><dd>${Q.guests}</dd></div>
  <div><dt>${T('s_route')}</dt><dd>${b.route ? T('r_' + b.route) : T('s_none')}</dd></div>
  ${Q.lines.map((l) => `<div><dt>${lineName(l)}</dt><dd>${window.money(l.amount)}</dd></div>`).join('')}
  <div><dt>${T('l_vat')}</dt><dd>${window.money(Q.vat)}</dd></div></dl>
  <div class="tot"><span>${T('l_total')}</span><b>${window.money(Q.total)}</b></div>
  <div class="dep"><span>${T('l_deposit')}</span><b>${window.money(Q.deposit)}</b></div>
  <div class="dep"><span>${T('l_balance')}</span><b>${window.money(Q.total - Q.deposit)}</b></div>`;
}
let lastTotal = 0;
function sum() {
  const Q = LZ.quote(b);
  document.querySelectorAll('[data-sum]').forEach((e) => { e.innerHTML = sumHTML(Q); });
  const bt = document.getElementById('barTot');
  if (bt) { bt.textContent = window.money(Q.total); if (lastTotal && lastTotal !== Q.total) { bt.classList.remove('bump'); void bt.offsetWidth; bt.classList.add('bump'); } }
  document.querySelectorAll('.sum .tot b').forEach((e) => { if (lastTotal && lastTotal !== Q.total) { e.classList.add('bump'); setTimeout(() => e.classList.remove('bump'), 320); } });
  lastTotal = Q.total; paintAll(); save();
}
function calHTML() {
  if (!calM) { const d = b.date ? new Date(b.date + 'T12:00:00') : minDate; calM = { y: d.getFullYear(), m: d.getMonth() }; }
  const first = new Date(calM.y, calM.m, 1, 12), days = new Date(calM.y, calM.m + 1, 0).getDate(), lead = (first.getDay() + 6) % 7;
  const dn = []; for (let i = 0; i < 7; i++) dn.push(new Date(2024, 0, 1 + i, 12).toLocaleDateString(loc(), { weekday: 'short' }));
  const prevOk = new Date(calM.y, calM.m, 0, 12) >= minDate, nextOk = new Date(calM.y, calM.m + 1, 1, 12) <= maxDate;
  let g = dn.map((d) => `<span>${d}</span>`).join('') + '<i></i>'.repeat(lead);
  for (let d = 1; d <= days; d++) {
    const dt = new Date(calM.y, calM.m, d, 12), s = iso(dt), out = s < iso(minDate) || s > iso(maxDate), full = !out && isFull(b.yacht, s), wk = [5, 6, 0].includes(dt.getDay());
    g += `<button type="button" data-d="${s}" class="${full ? 'full ' : ''}${wk ? 'wk ' : ''}${b.date === s ? 'on' : ''}" ${out || full ? 'disabled' : ''}>${d}</button>`;
  }
  return `<div class="top"><button type="button" data-cal="-1" ${prevOk ? '' : 'disabled'} aria-label="‹">‹</button><b>${first.toLocaleDateString(loc(), { month: 'long', year: 'numeric' })}</b><button type="button" data-cal="1" ${nextOk ? '' : 'disabled'} aria-label="›">›</button></div><div class="grid">${g}</div><div class="key"><span>${T('b_wkd')}</span><span>${T('b_full')}</span></div>`;
}
function step1() {
  const y = Y();
  return `<h2>${T('b1_h')}</h2>
  <div class="fld"><div class="lbl">${T('b_yacht')}</div><div class="ypick" id="ypick">${LZ.YACHTS.map((x) => `<button type="button" data-y="${x.id}" class="${x.id === b.yacht ? 'on' : ''}"><div class="pic"><img data-still="${x.id}|hero" alt=""></div><div class="t"><b>${window.yname(x)}</b><span>${x.guests} ${T('guests')} · ${window.money(x.rate)}</span></div></button>`).join('')}</div></div>
  <div class="two"><div class="fld"><div class="lbl">${T('b_date')}</div><div class="cal" id="cal">${calHTML()}</div><div class="warn" id="wDate">${notice.date || ''}</div></div>
  <div><div class="fld"><div class="lbl">${T('b_time')}</div><div class="slots" id="slots">${SLOTS.map((s) => `<button type="button" class="chip ${b.time === s ? 'on' : ''}" data-t="${s}">${s}</button>`).join('')}</div><div class="warn" id="wTime">${notice.time || ''}</div></div>
  <div class="fld"><div class="lbl">${T('b_hours')}</div><div class="stepper"><button type="button" data-h="-1" aria-label="-">−</button><output>${b.hours}</output><button type="button" data-h="1" aria-label="+">+</button></div><div class="${notice.hours ? 'note-up' : 'hintline'}">${notice.hours || T('b_minh', { n: y.minH, name: window.yname(y) })}</div></div>
  <div class="fld"><div class="lbl">${T('b_guests')}</div><div class="stepper"><button type="button" data-g="-1" aria-label="-">−</button><output>${b.guests}</output><button type="button" data-g="1" aria-label="+">+</button></div><div class="${notice.guests ? 'note-up' : 'hintline'}">${notice.guests || T('b_max', { name: window.yname(y), n: y.guests })}</div></div></div></div>`;
}
function step2() {
  return `<h2>${T('b2_h')}</h2><p class="muted">${T('b2_lead')}</p><div class="fld xgrid">${LZ.EXTRAS.map((e) => {
    const qn = b.extras[e.id] || 0, price = T('x_per_' + e.per, { p: window.money(e.price) });
    return `<div class="xcard ${qn ? 'on' : ''}" data-x="${e.id}" role="button" tabindex="0" aria-pressed="${qn ? 'true' : 'false'}"><div class="ico">${window.icon(e.icon)}</div><div><b>${T('x_' + e.id)}</b><span>${T('x_' + e.id + '_d')}</span><em>${price}</em>
    ${e.per === 'unit' ? `<div class="qty"><button type="button" data-q="-1" aria-label="-">−</button><output>${qn}</output><button type="button" data-q="1" aria-label="+">+</button></div>` : ''}</div><i class="tick">✓</i></div>`; }).join('')}</div>`;
}
function step3() { return `<h2>${T('b3_h')}</h2><p class="muted">${T('b3_lead')}</p><div class="note-up" id="rNote">${notice.route || ''}</div><div class="fld"><div id="bmap"></div><div class="routes" id="bcards"></div><div class="warn" id="wRoute"></div></div>`; }
function step4() {
  return `<h2>${T('b4_h')}</h2><p class="muted">${T('b4_lead')}</p><form class="fld" id="pf" novalidate>${window.demoNote()}<div class="form">${window.inp('name', 'i_name', 'name', true)}${window.inp('phone', 'i_phone', 'phone', true, 'tel')}${window.inp('email', 'i_email', 'email', false, 'email', 'full')}
  <label class="inp full"><span>${T('i_notes')}</span><textarea name="notes" maxlength="400" placeholder="${T('i_notes_ph')}"></textarea></label></div><p class="hintline" style="margin-top:14px">${T('b_pay_note')}</p></form>`;
}
function doneHTML() {
  const d = b.done, Q = LZ.quote(b);
  const text = T('b_wa_text', { ref: d.ref, name: window.yname(Q.y), date: fmtDate(b.date), time: b.time, hours: Q.hours, guests: Q.guests, route: T('r_' + b.route), total: window.money(Q.total) });
  return `<div class="done"><canvas id="fx"></canvas><div class="seal">${window.icon('check')}</div><h2>${T('b_done_h')}</h2><p class="lead" style="margin:14px auto 0">${T('b_done_p')}</p>
  <div class="muted" style="margin-top:22px;font-size:13px">${T('b_ref')}</div><div class="ref">${d.ref}</div>
  <div class="glass sum" data-sum></div>
  <div class="nav2" style="justify-content:center"><a class="btn gold" target="_blank" rel="noopener" href="${window.waLink(text)}">${T('b_wa')}</a><button class="btn" type="button" id="again">${T('b_new')}</button><a class="btn" href="./">${T('b_home')}</a></div></div>`;
}
function draw() {
  tidy();
  if (b.done) {
    app.innerHTML = doneHTML(); hero.hidden = true; shownStep = 0; document.body.classList.remove('has-bar'); sum(); window.scrollTo({ top: 0 });
    return;
  }
  b.step = Math.min(b.step, allowed());
  const names = ['bs_1', 'bs_2', 'bs_3', 'bs_4'];
  const yp = document.getElementById('ypick'), keepScroll = yp ? yp.scrollLeft : null;
  app.innerHTML = `<div class="book"><div>
    <div class="prog">${names.map((k, i) => `<button type="button" data-go="${i + 1}" class="${b.step === i + 1 ? 'on' : i + 1 < b.step ? 'ok' : ''}" ${i + 1 <= allowed() ? '' : 'disabled'}><b>${i + 1}</b><span>${T(k)}</span></button>`).join('')}</div>
    <section class="step on ${shownStep === b.step ? 'still' : ''}">${[step1, step2, step3, step4][b.step - 1]()}</section></div>
    <aside class="glass sum desk" data-sum></aside></div>
  <div class="bar bbar"><button type="button" class="tot" id="openSum"><small>${T('b_details')}</small><b id="barTot"></b></button>
    <div style="display:flex;gap:8px">${b.step > 1 ? `<button class="btn" type="button" id="back" aria-label="${T('b_back')}"><i>${window.LANG === 'ar' ? '→' : '←'}</i><span>${T('b_back')}</span></button>` : ''}<button class="btn gold" type="button" id="next">${b.step === 4 ? T('b_reserve') : T('b_next')}</button></div></div>
  <div class="sheet" id="sheet"><div class="glass sum" data-sum></div></div>
  <div class="paying" id="paying"><div><i></i><h3>${T('b_paying')}</h3><p class="muted">${T('b_paying_p')}</p></div></div>`;
  shownStep = b.step; document.body.classList.add('has-bar'); hero.hidden = false;
  const yp2 = document.getElementById('ypick');
  if (yp2) { if (keepScroll != null) yp2.scrollLeft = keepScroll; else { const on = yp2.querySelector('.on'); if (on) { const a = on.getBoundingClientRect(), c = yp2.getBoundingClientRect(); yp2.scrollLeft += window.LANG === 'ar' ? a.right - c.right + 20 : a.left - c.left - 20; } } }
  if (b.step === 3) {
    if (!b.route) b.route = b.hours >= 2 ? 'palm' : 'marina';
    map = mountMap(document.getElementById('bmap'), { selected: b.route || 'palm', onPick: (id) => setRoute(id) });
    cards = routeCards(document.getElementById('bcards'), { get current() { return b.route; }, pick: (id) => { map.pick(id); } }, { onPick: (id) => setRoute(id) });
  }
  if (b.step === 4) { const f = document.getElementById('pf'); for (const k in person) if (f[k]) f[k].value = person[k]; }
  sum(); notice = {};
}
function setRoute(id) {
  const r = LZ.ROUTES.find((x) => x.id === id); if (!r) return;
  b.route = id; const n = document.getElementById('rNote');
  if (b.hours < r.minH) { b.hours = r.minH; if (n) n.textContent = T('b_route_up', { route: T('r_' + id), n: r.minH }); } else if (n) n.textContent = '';
  const w = document.getElementById('wRoute'); if (w) w.textContent = '';
  if (cards) cards.draw(); sum();
}
function go(step, push) {
  step = Math.min(step, allowed()); b.step = step; b.reached = Math.max(b.reached, step);
  if (push) history.pushState({ s: step }, '', '#step-' + step); else history.replaceState({ s: step }, '', '#step-' + step);
  draw();
  const top = app.getBoundingClientRect().top + window.scrollY - 90; if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' });
}
function next() {
  if (b.step === 1) {
    let ok = true;
    if (!okDate(b.yacht, b.date)) { document.getElementById('wDate').textContent = T('b_pickdate'); ok = false; }
    if (!b.time) { document.getElementById('wTime').textContent = T('b_picktime'); ok = false; }
    if (!ok) { const w = document.querySelector('.warn:not(:empty)'); if (w) w.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
  }
  if (b.step === 3 && !b.route) { setRoute(map ? map.current : 'palm'); }
  if (b.step === 4) return reserve();
  b.reached = Math.max(b.reached, b.step + 1); go(b.step + 1, true);
}
function reserve() {
  const f = document.getElementById('pf'); keepPerson();
  if (!window.checkForm(f)) return;
  if (!valid1() || !b.route) { go(allowed(), true); return; }
  const p = document.getElementById('paying'); p.classList.add('on');
  setTimeout(() => {
    const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let ref = 'LZ-'; for (let i = 0; i < 6; i++) ref += A[Math.floor(Math.random() * A.length)];
    b.done = { ref }; save(); history.replaceState({ s: 'done' }, '', '#done'); draw(); confetti();
  }, 1700);
}
function keepPerson() { const f = document.getElementById('pf'); if (f) for (const k in person) if (f[k]) person[k] = f[k].value; }
function confetti() {
  const c = document.getElementById('fx'); if (!c || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const x = c.getContext('2d'), W = c.width = window.innerWidth, H = c.height = window.innerHeight, P = [];
  for (let i = 0; i < 110; i++) P.push({ x: W / 2 + (Math.random() - 0.5) * 80, y: H * 0.3, vx: (Math.random() - 0.5) * 11, vy: -Math.random() * 11 - 2, s: 3 + Math.random() * 5, r: Math.random() * 6, c: ['#ecd7a4', '#c9a45c', '#fff', '#b8893a'][i % 4] });
  const t0 = performance.now();
  (function f(now) { const k = (now - t0) / 3200; x.clearRect(0, 0, W, H); if (k > 1) { c.remove(); return; }
    P.forEach((p) => { p.vy += 0.22; p.x += p.vx; p.y += p.vy; p.vx *= 0.99; p.r += 0.1; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.globalAlpha = 1 - k; x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6); x.restore(); });
    requestAnimationFrame(f); })(t0);
}

// ---- events
app.addEventListener('click', (e) => {
  const t = e.target;
  const yb = t.closest('[data-y]'); if (yb) { if (yb.dataset.y !== b.yacht) { b.yacht = yb.dataset.y; const y = Y(); if (b.hours < y.minH) { b.hours = y.minH; notice.hours = T('b_minh', { n: y.minH, name: window.yname(y) }); } draw(); } return; }
  const cb = t.closest('[data-cal]'); if (cb) { const d = new Date(calM.y, calM.m + (+cb.dataset.cal), 1); calM = { y: d.getFullYear(), m: d.getMonth() }; document.getElementById('cal').innerHTML = calHTML(); return; }
  const db = t.closest('[data-d]'); if (db && !db.disabled) { b.date = db.dataset.d; document.getElementById('cal').innerHTML = calHTML(); document.getElementById('wDate').textContent = ''; sum(); return; }
  const tb = t.closest('[data-t]'); if (tb) { b.time = tb.dataset.t; document.querySelectorAll('#slots .chip').forEach((c) => c.classList.toggle('on', c === tb)); document.getElementById('wTime').textContent = ''; sum(); return; }
  const hb = t.closest('[data-h]'); if (hb) { const y = Y(), n = b.hours + (+hb.dataset.h), r = LZ.ROUTES.find((x) => x.id === b.route), lo = Math.max(y.minH, r ? r.minH : 0);
    if (n < lo) notice.hours = n < y.minH ? T('b_minh', { n: y.minH, name: window.yname(y) }) : T('b_route_up', { route: T('r_' + r.id), n: r.minH }); else if (n > LZ.RULES.maxHours) notice.hours = T('b_maxh'); else b.hours = n; draw(); return; }
  const gb = t.closest('[data-g]'); if (gb) { const y = Y(), n = b.guests + (+gb.dataset.g); if (n > y.guests) notice.guests = T('b_max', { name: window.yname(y), n: y.guests }); else if (n >= 1) b.guests = n; draw(); return; }
  const qb = t.closest('[data-q]'); if (qb) { const id = qb.closest('[data-x]').dataset.x, e2 = LZ.EXTRAS.find((x) => x.id === id); b.extras[id] = Math.max(0, Math.min(e2.max || 1, (b.extras[id] || 0) + (+qb.dataset.q))); draw(); return; }
  const xb = t.closest('[data-x]'); if (xb) { const id = xb.dataset.x; if (b.extras[id]) delete b.extras[id]; else b.extras[id] = 1; draw(); return; }
  const gp = t.closest('[data-go]'); if (gp && !gp.disabled) { keepPerson(); const s = +gp.dataset.go; if (s !== b.step) go(s, true); return; }
  if (t.closest('#next')) return next();
  if (t.closest('#back')) { keepPerson(); return go(b.step - 1, true); }
  if (t.closest('#openSum')) { document.getElementById('sheet').classList.add('on'); return; }
  if (t.id === 'sheet') { t.classList.remove('on'); return; }
  if (t.closest('#again')) { b = { yacht: b.yacht, date: '', time: '', hours: 0, guests: 0, extras: {}, route: '', step: 1, reached: 1, done: null }; calM = null; lastTotal = 0; history.replaceState({ s: 1 }, '', '#step-1'); draw(); }
});
app.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.xcard')) { e.preventDefault(); e.target.click(); } if (e.key === 'Escape') { const s = document.getElementById('sheet'); if (s) s.classList.remove('on'); } });
app.addEventListener('submit', (e) => { e.preventDefault(); next(); });
window.addEventListener('popstate', () => {
  keepPerson();
  if (b.done) { history.replaceState({ s: 'done' }, '', '#done'); draw(); return; }
  const m = /^#step-(\d)$/.exec(location.hash); b.step = m ? Math.min(+m[1], allowed()) : 1; draw();
});
document.addEventListener('lz:lang', () => { keepPerson(); draw(); });

tidy();
{ const m = /^#step-(\d)$/.exec(location.hash); if (m && !b.done) b.step = Math.min(+m[1], allowed()); else if (!b.done) b.step = Math.min(b.step, allowed()); }
history.replaceState({ s: b.done ? 'done' : b.step }, '', b.done ? '#done' : '#step-' + b.step);
draw();
