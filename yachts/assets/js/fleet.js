// Fleet page: filters by type, length, guests and price per hour. Filters live in the address so a link can be shared.
import { card, paintAll } from './stills.js';
const LZ = window.LZ, T = window.T, $ = (id) => document.getElementById(id);
const q = new URLSearchParams(location.search);
const num = (v, d, lo, hi) => { const n = parseInt(v, 10); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
const st = { type: ['sport', 'classic', 'fly', 'super'].includes(q.get('type')) ? q.get('type') : 'all', len: num(q.get('len'), 164, 52, 164), guests: num(q.get('guests'), 1, 1, 80), price: num(q.get('price'), 16000, 1200, 16000), sort: q.get('sort') || 'rec' };
$('fLen').value = st.len; $('fGuests').value = st.guests; $('fPrice').value = st.price;
function fill(el) { const p = (el.value - el.min) / (el.max - el.min) * 100; el.style.setProperty('--p', p + '%'); }
function draw() {
  $('types').innerHTML = ['all', 'sport', 'classic', 'fly', 'super'].map((t) => `<button type="button" class="chip ${st.type === t ? 'on' : ''}" data-t="${t}">${t === 'all' ? T('f_all') : T('type_' + t)}</button>`).join('');
  $('sort').innerHTML = [['rec', 'so_rec'], ['lo', 'so_price_lo'], ['hi', 'so_price_hi'], ['len', 'so_len']].map(([v, k]) => `<option value="${v}" ${st.sort === v ? 'selected' : ''}>${T(k)}</option>`).join('');
  $('vLen').textContent = st.len + ' ' + T('ft'); $('vGuests').textContent = st.guests; $('vPrice').textContent = window.money(st.price);
  ['fLen', 'fGuests', 'fPrice'].forEach((i) => fill($(i)));
  let list = LZ.YACHTS.filter((y) => (st.type === 'all' || y.type === st.type) && y.ft <= st.len && y.guests >= st.guests && y.rate <= st.price);
  if (st.sort === 'lo') list.sort((a, b) => a.rate - b.rate); else if (st.sort === 'hi') list.sort((a, b) => b.rate - a.rate); else if (st.sort === 'len') list.sort((a, b) => b.ft - a.ft);
  $('count').textContent = T('f_count', { n: list.length, t: LZ.YACHTS.length });
  $('grid').innerHTML = list.length ? list.map(card).join('') : `<div class="empty" style="grid-column:1/-1"><h3>${T('f_empty')}</h3><p class="muted" style="margin:10px 0 20px">${T('f_empty_p')}</p><button class="btn" type="button" id="reset">${T('f_reset')}</button> <a class="btn gold" href="concierge">${T('n_plan')}</a></div>`;
  $('grid').querySelectorAll('.rv').forEach((e, i) => e.style.setProperty('--d', Math.min(i, 5) * 0.06 + 's'));
  paintAll(); window.reveal();
  const u = new URLSearchParams(); if (st.type !== 'all') u.set('type', st.type); if (st.len < 164) u.set('len', st.len); if (st.guests > 1) u.set('guests', st.guests); if (st.price < 16000) u.set('price', st.price); if (st.sort !== 'rec') u.set('sort', st.sort);
  history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : ''));
}
$('types').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { st.type = b.dataset.t; draw(); } });
[['fLen', 'len'], ['fGuests', 'guests'], ['fPrice', 'price']].forEach(([id, k]) => $(id).addEventListener('input', (e) => { st[k] = +e.target.value; draw(); }));
$('sort').addEventListener('change', (e) => { st.sort = e.target.value; draw(); });
$('grid').addEventListener('click', (e) => { if (e.target.closest('#reset')) { Object.assign(st, { type: 'all', len: 164, guests: 1, price: 16000 }); $('fLen').value = 164; $('fGuests').value = 1; $('fPrice').value = 16000; draw(); } });
document.addEventListener('lz:lang', draw);
draw();
