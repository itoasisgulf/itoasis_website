// "Plan it for me": five answers, then a draft plan built on screen. Nothing is sent.
import { paintAll } from './stills.js';
const LZ = window.LZ, T = window.T, app = document.getElementById('app');
const q = new URLSearchParams(location.search);
const st = { occ: LZ.OCCASIONS.includes(q.get('occasion')) ? q.get('occasion') : 'birthday', when: 2, guests: 12, budget: 15000, wish: new Set([1]), plan: null };
const fill = (el) => el.style.setProperty('--p', ((el.value - el.min) / (el.max - el.min) * 100) + '%');
// Day times are shared out evenly, and sunset always sits at 17:30, when the sun really goes down in a Dubai winter.
function makePlan() {
  const w = st.wish, sunset = w.has(1), active = w.has(2) || w.has(5) || w.has(7);
  const start = sunset ? (active ? 14 : 16) : 12;
  const hours = sunset && active ? 6 : st.guests > 40 ? 5 : 4;
  const fits = LZ.YACHTS.filter((y) => y.guests >= st.guests).sort((a, b) => a.rate - b.rate);
  const extras = {}; if (w.has(4)) extras.chef = 1; if (w.has(3)) extras[st.occ === 'birthday' || st.occ === 'corporate' ? 'dj' : 'oud'] = 1; if (w.has(6)) extras.flowers = 1; if (w.has(7)) extras.jetski = 2; if (w.has(8)) extras.photo = 1; if (st.occ === 'birthday') extras.cake = 1;
  const route = sunset ? 'burj' : active ? 'palm' : 'marina';
  const book = (y) => ({ yacht: y.id, hours: Math.max(hours, y.minH), guests: Math.min(st.guests, y.guests), extras, route });
  let pick = fits.filter((y) => LZ.quote(book(y)).total <= st.budget).pop();
  const over = !pick; if (!pick) pick = fits[0] || LZ.YACHTS[LZ.YACHTS.length - 1];
  const b = book(pick), end = (start + b.hours) * 60 - 30;
  const tm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.round(m % 60 / 5) * 5 % 60).padStart(2, '0');
  const steps = [[start * 60, 'it_board'], [start * 60 + 30, 'it_cruise']];
  const day = [[5, 'it_kids'], [2, 'it_swim'], [7, 'it_toys'], ...(sunset ? [[8, 'it_photo']] : [])].filter(([i]) => w.has(i)).map((x) => x[1]);
  const eve = [...(sunset ? [] : [[8, 'it_photo']]), [6, 'it_surprise'], [3, 'it_music'], [4, 'it_dine']].filter(([i]) => w.has(i)).map((x) => x[1]);
  const share = (list, from, to) => list.forEach((k, i) => steps.push([Math.floor((from + (to - from) * i / list.length) / 5) * 5, k]));
  if (sunset) { share(day, start * 60 + 60, 17 * 60 + 30); steps.push([17 * 60 + 30, 'it_sunset']); share(eve, 17 * 60 + 50, end); } else share(day.concat(eve), start * 60 + 60, end);
  steps.push([end, 'it_back']);
  return { b, pick, over, steps: steps.map(([m, k]) => [tm(m), k]), start: String(start).padStart(2, '0') + ':00', quote: LZ.quote(b) };
}
function draw() {
  const p = st.plan;
  app.innerHTML = `<form class="glass" style="padding:26px" novalidate id="f">${window.demoNote()}
    <div class="fld" style="margin-top:0"><div class="lbl">${T('pl_occ')}</div><div class="chips" id="occ">${LZ.OCCASIONS.map((o) => `<button type="button" class="chip ${st.occ === o ? 'on' : ''}" data-o="${o}">${T('oc_' + o)}</button>`).join('')}</div></div>
    <div class="fld"><div class="lbl">${T('pl_when')}</div><div class="chips" id="when">${[1, 2, 3, 4].map((i) => `<button type="button" class="chip ${st.when === i ? 'on' : ''}" data-w="${i}">${T('wh_' + i)}</button>`).join('')}</div></div>
    <div class="fld rng"><label for="pg"><span class="lbl" style="margin:0">${T('pl_guests')}</span><b>${st.guests}</b></label><input id="pg" type="range" min="2" max="80" value="${st.guests}"></div>
    <div class="fld rng"><label for="pb"><span class="lbl" style="margin:0">${T('pl_budget')}</span><b>${window.money(st.budget)}</b></label><input id="pb" type="range" min="3000" max="120000" step="1000" value="${st.budget}"></div>
    <div class="fld"><div class="lbl">${T('pl_wishes')}</div><div class="chips" id="wish">${[1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<button type="button" class="chip ${st.wish.has(i) ? 'on' : ''}" data-x="${i}">${T('w_' + i)}</button>`).join('')}</div></div>
    <div class="form" style="margin-top:26px">${window.inp('name', 'i_name', 'name', true)}${window.inp('phone', 'i_phone', 'phone', true, 'tel')}</div>
    <button class="btn gold wide" style="margin-top:20px" type="submit">${T('pl_submit')}</button></form>
  <div id="out">${p ? `<div class="glass itin" style="animation:pop .6s"><div class="eyebrow">${T('pl_ok_h')}</div><h2>${T('pl_pick', { name: window.yname(p.pick) })}</h2>
    <div style="border-radius:14px;overflow:hidden;aspect-ratio:16/9;margin:16px 0;background:var(--n7)"><img data-still="${p.pick.id}|${st.wish.has(1) ? 'sunset' : 'hero'}|960|540" alt="" style="width:100%;height:100%;object-fit:cover"></div>
    <p class="muted">${T('pl_why', { guests: p.pick.guests, hours: p.b.hours })} ${T('r_' + p.b.route)}.</p>${p.over ? `<p class="note-up">${T('pl_over')}</p>` : ''}
    <ol>${p.steps.map(([t, k]) => `<li><b>${t}</b>${T(k)}</li>`).join('')}</ol>
    <div class="sum" style="position:static;padding:0"><div class="tot"><span>${T('pl_est')}</span><b>${window.money(p.quote.total)}</b></div></div>
    <p class="hintline">${T('pl_ok_p')}</p>
    <div class="nav2" style="margin-top:18px"><a class="btn gold" href="book?${new URLSearchParams({ yacht: p.b.yacht, hours: p.b.hours, guests: p.b.guests, route: p.b.route, extras: Object.entries(p.b.extras).map(([k, v]) => k + ':' + v).join(','), time: p.start })}">${T('pl_book_it')}</a><a class="btn" target="_blank" rel="noopener" href="${window.waLink()}">${T('y_ask')}</a></div></div>`
    : `<div class="glass itin"><div class="eyebrow">${T('oc_' + st.occ)}</div><h2>${T('pl_teaser')}</h2><p class="lead" style="margin-top:12px">${T('oc_' + st.occ + '_p')}</p><div style="border-radius:14px;overflow:hidden;aspect-ratio:16/10;margin-top:18px;background:var(--n7)"><img data-still="aurelia-130|sunset|960|600" alt="" style="width:100%;height:100%;object-fit:cover"></div></div>`}</div>`;
  app.querySelectorAll('input[type=range]').forEach(fill);
  paintAll();
}
let keep = {};
const save = () => { const f = document.getElementById('f'); if (f) keep = { name: f.name.value, phone: f.phone.value }; };
const restore = () => { const f = document.getElementById('f'); if (f) { f.name.value = keep.name || ''; f.phone.value = keep.phone || ''; } };
const redraw = () => { save(); draw(); restore(); };
app.addEventListener('click', (e) => {
  const b = e.target.closest('button.chip'); if (!b) return;
  if (b.dataset.o) st.occ = b.dataset.o; else if (b.dataset.w) st.when = +b.dataset.w; else if (b.dataset.x) { const i = +b.dataset.x; st.wish.has(i) ? st.wish.delete(i) : st.wish.add(i); }
  redraw();
});
app.addEventListener('input', (e) => {
  if (e.target.id === 'pg') { st.guests = +e.target.value; e.target.previousElementSibling.querySelector('b').textContent = st.guests; fill(e.target); }
  if (e.target.id === 'pb') { st.budget = +e.target.value; e.target.previousElementSibling.querySelector('b').textContent = window.money(st.budget); fill(e.target); }
});
app.addEventListener('submit', (e) => {
  e.preventDefault(); if (!window.checkForm(e.target)) return;
  st.plan = makePlan(); redraw();
  const out = document.getElementById('out'); if (window.innerWidth < 900) out.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
document.addEventListener('lz:lang', redraw);
draw();
