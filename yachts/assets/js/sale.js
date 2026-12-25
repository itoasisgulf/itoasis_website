// Yachts for sale with an enquiry form. The form shows a thank you screen and sends nothing.
import { paintAll } from './stills.js';
const LZ = window.LZ, T = window.T, host = document.getElementById('sale'), modal = document.getElementById('modal'), box = document.getElementById('mbox');
let open = null;
function draw() {
  host.innerHTML = LZ.SALE.map((s) => { const y = LZ.yacht(s.id), name = window.yname(y); return `<article class="scard rv"><div class="pic"><img data-still="${y.id}|${s.id === 'falak-95' ? 'sunset' : s.id === 'rimal-85' ? 'stern' : 'hero'}" alt="${window.esc(name)}" loading="lazy"></div>
    <div class="body"><div class="eyebrow">${T('type_' + y.type)} · ${y.year}</div><h2>${name}</h2>
    <div><div class="muted">${T('sa_price')}</div><div class="big">${window.money(s.price)}</div></div>
    <table class="spec"><tr><td>${T('sp_length')}</td><td>${y.ft} ${T('ft')} / ${y.m} ${T('m')}</td></tr><tr><td>${T('sp_builder')}</td><td>${y.builder}</td></tr><tr><td>${T('sp_cabins')}</td><td>${y.cabins}</td></tr><tr><td>${T('sa_hours')}</td><td>${s.hours}</td></tr><tr><td>${T('sa_berth')}</td><td>${T(s.berth)}</td></tr></table>
    <div class="acts"><button class="btn gold" type="button" data-enq="${y.id}">${T('sa_enquire')}</button><a class="btn" href="view?id=${y.id}">${T('sa_view3d')}</a></div></div></article>`; }).join('');
  paintAll(); window.reveal();
  if (open) form(open);
}
function form(id) {
  open = id; const y = LZ.yacht(id), name = window.yname(y);
  box.innerHTML = `<button class="x" type="button" aria-label="${T('close')}">×</button><h3 style="margin:0 50px 14px 0">${T('sa_form_h', { name })}</h3>${window.demoNote()}
    <form class="form" novalidate>${window.inp('name', 'i_name', 'name', true)}${window.inp('phone', 'i_phone', 'phone', true, 'tel')}${window.inp('email', 'i_email', 'email', false, 'email', 'full')}
    <label class="inp full"><span>${T('sa_buy')}</span><select name="buy"><option>${T('sa_cash')}</option><option>${T('sa_fin')}</option><option>${T('sa_trade')}</option></select></label>
    <label class="inp full"><span>${T('i_msg')}</span><textarea name="msg" maxlength="400" placeholder="${T('i_msg_ph')}"></textarea></label>
    <button class="btn gold wide full" type="submit">${T('send')}</button></form>`;
  modal.classList.add('on');
}
function close() { modal.classList.remove('on'); open = null; }
host.addEventListener('click', (e) => { const b = e.target.closest('[data-enq]'); if (b) form(b.dataset.enq); });
modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('.x') || e.target.closest('[data-close]')) close(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
box.addEventListener('submit', (e) => {
  e.preventDefault(); if (!window.checkForm(e.target)) return;
  const y = LZ.yacht(open);
  box.innerHTML = `<div class="okbox"><div class="seal">${window.icon('check')}</div><h3>${T('sa_ok_h')}</h3><p class="muted" style="margin:10px 0 20px">${T('sa_ok_p')}</p><a class="btn" target="_blank" rel="noopener" href="${window.waLink(T('sa_wa', { name: window.yname(y) }))}">${T('y_ask')}</a> <button class="btn gold" type="button" data-close>${T('close')}</button></div>`;
  open = null;
});
document.addEventListener('lz:lang', draw);
draw();
