// Saved homes, compared side by side. Best value per row in gold.
(function(){
const el = document.getElementById('smain');
function render(){
  const ps = Saved.list().map(id => LISTINGS.find(p => p.id === id));
  if (!ps.length) {
    el.innerHTML = `<div class="empty"><h3>${t('saved_none')}</h3><p style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a class="btn gold" href="listings.html">${t('nav_list')}</a><a class="btn" href="match.html">✦ ${t('nav_match')}</a></p></div>`;
    return;
  }
  const difc = placeById('difc');
  const mo = p => Fin.monthly(p.price * .75, 4.25, 25);
  const rows = [
    [t('s_budget'), p => p.price, fmtAED, 'min'],
    ['AED / ' + t('sqft'), p => p.price / p.sqft, v => fmtAED(Math.round(v)), 'min'],
    [t('s_beds'), p => p.beds, (v, p) => bedsLabel(p), 'max'],
    [t('sqft'), p => p.sqft, v => v.toLocaleString(), 'max'],
    [t('monthly') + ' (25%, 4.25%, 25y)', mo, fmtAED, 'min'],
    [t('inv_net'), p => Fin.invest(p, 4).net, v => pct(v), 'max'],
    [tx('Drive to DIFC', 'القيادة إلى مركز دبي المالي'), p => driveMin(p, difc), v => v + ' ' + t('min'), 'min'],
    [tx('Golden Visa', 'الإقامة الذهبية'), p => Fin.goldenVisa(p) ? 1 : 0, v => v ? tx('Yes', 'نعم') : tx('No', 'لا'), 'max'],
    [t('status'), p => p.status, (v, p) => t(v) + (p.handover ? ' · ' + p.handover : ''), null]
  ];
  const best = r => { if (!r[3] || ps.length < 2) return null; const vs = ps.map(r[1]); const b = r[3] === 'min' ? Math.min(...vs) : Math.max(...vs); return vs.every(v => v === b) ? null : b; };
  el.innerHTML = `<div class="grid" id="sgrid">${ps.map(cardHTML).join('')}</div>
    <h2 style="margin-top:60px">${t('compare')}</h2>
    <div class="ctable"><table><tr><th></th>${ps.map(p => `<td class="hd"><img src="assets/img/${p.imgs[0]}" alt=""><a href="property.html?id=${p.id}">${esc(tx(p.en, p.ar))}</a><br><button class="btn sm" style="margin-top:8px" data-fav="${p.id}">${t('remove')}</button></td>`).join('')}</tr>
    ${rows.map(r => { const b = best(r); return `<tr><th>${r[0]}</th>${ps.map(p => { const v = r[1](p); return `<td class="${b !== null && v === b ? 'best' : ''}">${r[2](v, p)}</td>`; }).join('')}</tr>`; }).join('')}
    </table></div>
    <p class="muted small" style="margin-top:10px">${t('inv_note')}</p>
    <p style="margin-top:24px;display:flex;gap:10px;flex-wrap:wrap"><button class="btn gold" id="sAgent">${tx('Send my shortlist to the team', 'أرسل قائمتي إلى الفريق')}</button><a class="btn wa" id="sWa" target="_blank" rel="noopener">${t('saved_wa')}</a></p>`;
  document.getElementById('sWa').href = waLink(tx('Hi Sarab, my shortlist: ', 'مرحباً سراب، قائمتي المختصرة: ') + ps.map(p => `${p.id} ${tx(p.en, p.ar)}`).join('; '));
  document.getElementById('sWa').onclick = () => logLead('share', {ids: ps.map(p => p.id)});
  document.getElementById('sAgent').onclick = () => Oasis.ask({kind:'share', title: tx('Send my shortlist to the team', 'أرسل قائمتي إلى الفريق'), sub: ps.map(p => p.id).join(' · '), wa: document.getElementById('sWa').href,
    interest: 'Shortlist: ' + ps.map(p => `${p.id} ${p.en}`).join('; '), message: tx('My shortlist', 'قائمتي') + ': ' + ps.map(p => `${p.id} ${p.en} ${fmtAEDonly(p.price)}`).join('; '), value: Math.max(...ps.map(p => p.price)), event: {ids: ps.map(p => p.id)}});
  paintSaved(); observeReveal(); bindTilt();
}
render();
document.addEventListener('click', e => { if (e.target.closest('[data-fav]')) setTimeout(render, 0); });
})();
