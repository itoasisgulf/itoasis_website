import { card, thumbs } from './cards.js';
const DM = window.DM, $ = DM.$, qs = new URLSearchParams(location.search);
const F = { style: qs.get('style') || '', metal: qs.get('metal') || '', price: qs.get('price') || '', cond: qs.get('cond') || '' };
const DEF = { style: ['dress', 'sport', 'chrono', 'complication'], metal: ['steel', 'gold', 'rose', 'dark'], price: ['p1', 'p2', 'p3'], cond: ['new', 'pre'] };
for (const k in F) if (!DEF[k].includes(F[k])) F[k] = '';
const SW = { steel: '#cfd3d8', gold: '#e5b657', rose: '#e3a084', dark: '#2a2a2e' };
const metalOf = w => (w.v.metal === 'dlc' || w.v.metal === 'titanium') ? 'dark' : w.v.metal;
const priceOf = w => w.price < 50000 ? 'p1' : w.price <= 150000 ? 'p2' : 'p3';
const pass = w => (!F.style || w.style === F.style) && (!F.metal || metalOf(w) === F.metal) && (!F.price || priceOf(w) === F.price) && (!F.cond || w.cond === F.cond);
function filters() {
  $('#filters').innerHTML = Object.keys(DEF).map(k => `<div class="frow" role="group"><span>${DM.t('f_' + k)}</span><button type="button" class="chip ${F[k] ? '' : 'on'}" data-k="${k}" data-v="">${DM.t('all')}</button>${DEF[k].map(v => `<button type="button" class="chip ${F[k] === v ? 'on' : ''}" data-k="${k}" data-v="${v}">${k === 'metal' ? `<i class="sw" style="background:${SW[v]}"></i>` : ''}${DM.t((k === 'style' ? 's_' : k === 'metal' ? 'fm_' : k === 'cond' ? 'fc_' : '') + v)}</button>`).join('')}</div>`).join('');
}
function grid() {
  const so = $('#sort').value; let list = DM.W.filter(pass);
  if (so === 'lo') list.sort((a, b) => a.price - b.price); else if (so === 'hi') list.sort((a, b) => b.price - a.price); else if (so === 'new') list.sort((a, b) => (a.cond > b.cond ? 1 : -1) || b.year - a.year);
  const g = $('#grid');
  g.innerHTML = list.length ? list.map(card).join('') : `<div class="empty"><h3>${DM.t('none_t')}</h3><p>${DM.t('none_p')}</p><div style="margin-top:18px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn gold sm" type="button" id="reset">${DM.t('reset')}</button><a class="btn sm" href="concierge">${DM.t('nav_con')}</a></div></div>`;
  $('#count').textContent = DM.t(list.length === 1 ? 'count1' : 'countn', { n: list.length });
  DM.reveal(g); thumbs(g);
  const u = new URLSearchParams(); for (const k in F) if (F[k]) u.set(k, F[k]); history.replaceState(history.state, '', location.pathname + (u.toString() ? '?' + u : ''));
}
$('#filters').addEventListener('click', e => { const c = e.target.closest('.chip'); if (!c) return; F[c.dataset.k] = c.dataset.v; filters(); grid(); });
$('#grid').addEventListener('click', e => { if (e.target.closest('#reset')) { for (const k in F) F[k] = ''; filters(); grid(); } });
$('#sort').addEventListener('change', grid);
document.addEventListener('dm:lang', () => { filters(); grid(); });
filters(); grid();
