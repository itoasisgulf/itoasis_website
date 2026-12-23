// Listings with filters synced to the URL.
(function(){
const q = new URLSearchParams(location.search);
const $ = id => document.getElementById(id);
const opt = (v, l) => `<option value="${v}">${l}</option>`;
const prices = [500e3, 1e6, 1.5e6, 2e6, 3e6, 5e6, 7.5e6, 10e6, 15e6, 20e6];
$('fArea').innerHTML = opt('', t('any')) + AREAS.map(a => opt(a.id, tx(a.en,a.ar))).join('');
$('fType').innerHTML = opt('', t('any')) + Object.keys(TYPES).map(k => opt(k, tx(...TYPES[k]))).join('');
$('fBeds').innerHTML = opt('', t('any')) + opt('0', t('studio')) + [1,2,3,4,5].map(n => opt(n, n + '+')).join('');
$('fMin').innerHTML = opt('', t('any')) + prices.map(n => opt(n, fmtShort(n))).join('');
$('fMax').innerHTML = opt('', t('any')) + prices.map(n => opt(n, fmtShort(n))).join('');
$('fSort').innerHTML = opt('new', t('s_new')) + opt('low', t('s_low')) + opt('high', t('s_high'));
const sel = {area:'fArea', type:'fType', beds:'fBeds', min:'fMin', max:'fMax', sort:'fSort'};
for (const [k, id] of Object.entries(sel)){ const v = q.get(k); if (v != null && [...$(id).options].some(o => o.value === v)) $(id).value = v; }
document.querySelector('.vfl').textContent = tx('Verified only','الموثّقة فقط');
$('fVer').checked = q.get('verified') === '1';
$('fVer').onchange = () => render();
let status = ['ready','offplan'].includes(q.get('status')) ? q.get('status') : '';
function segUI(){ $('fStatus').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === status)); }
segUI();
$('fStatus').onclick = e => { const b = e.target.closest('button'); if (!b) return; status = b.dataset.v; segUI(); render(); };
Object.values(sel).forEach(id => $(id).addEventListener('change', render));
const reset = () => { Object.values(sel).forEach(id => $(id).selectedIndex = 0); status = ''; $('fVer').checked = false; segUI(); render(); };
$('reset').onclick = reset; $('reset2').onclick = reset;
function render(){
  let min = +$('fMin').value || 0, max = +$('fMax').value || Infinity;
  if (min > max){ [min, max] = [max, min]; } // forgive a swapped range
  const beds = $('fBeds').value, area = $('fArea').value, type = $('fType').value, sort = $('fSort').value;
  let r = LISTINGS.filter(p => (!area || p.area === area) && (!type || p.type === type) && (!status || p.status === status)
    && (beds === '' || (beds === '0' ? p.beds === 0 : p.beds >= +beds)) && p.price >= min && p.price <= max && (!$('fVer').checked || p.verified));
  if (sort === 'low') r.sort((a,b) => a.price - b.price); else if (sort === 'high') r.sort((a,b) => b.price - a.price);
  $('list').innerHTML = r.map(cardHTML).join('');
  $('count').textContent = r.length + ' ' + t('results');
  $('empty').hidden = r.length > 0;
  observeReveal($('list')); bindTilt($('list'));
  const u = new URLSearchParams();
  for (const [k, id] of Object.entries(sel)) if ($(id).value && !(k === 'sort' && $(id).value === 'new')) u.set(k, $(id).value);
  if (status) u.set('status', status);
  if ($('fVer').checked) u.set('verified', '1');
  history.replaceState(null, '', 'listings' + (u.toString() ? '?' + u : ''));
}
render();
})();
