// Sell or trade: four short steps, an indicative range, then contact details.
const DM = window.DM, $ = DM.$;
const BASE = { 'Auberon Vaye': 90000, 'Castel Noir': 40000, 'Halcyon Reef': 45000, 'Meridiane': 180000, 'Tessaro': 28000, 'Kogen': 12000, 'Dar Miqat': 55000, other: 30000 };
const Q = [
  { k: 'maison', opts: window.DM_MAISONS.map(m => [m, m]).concat([['other', null]]) },
  { k: 'year', opts: [['y1', 1], ['y2', .86], ['y3', .72], ['y4', .6]] },
  { k: 'cond', opts: [['k1', 1], ['k2', .92], ['k3', .8], ['k4', .64]] },
  { k: 'set', opts: [['b1', 1], ['b2', .95], ['b3', .9], ['b4', .85]] },
  { k: 'goal', opts: [['g1', 1], ['g2', 1.08]] }
];
let step = 0; const A = {};
const lab = (q, o) => q.k === 'maison' ? (o[1] || DM.t('other_m')) : DM.t('sv_' + o[0]);
function render() {
  const h = $('#val'), bar = `<div class="steps">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>`;
  if (step < Q.length) {
    const q = Q[step];
    h.innerHTML = `${bar}<p class="mu" style="font-size:.8rem">${DM.t('step', { a: step + 1, b: 6 })}</p><h3 style="font-size:2rem;margin:4px 0 18px">${DM.t('sq_' + q.k)}</h3>
      <div class="opts">${q.opts.map(o => `<button type="button" class="optb ${A[q.k] === o[0] ? 'on' : ''}" data-v="${DM.esc(o[0])}">${DM.esc(lab(q, o))}${q.k !== 'maison' && DM.t('sv_' + o[0] + 'd') !== 'sv_' + o[0] + 'd' ? `<small>${DM.t('sv_' + o[0] + 'd')}</small>` : ''}</button>`).join('')}</div>
      <div style="display:flex;gap:10px;margin-top:22px;justify-content:space-between"><button class="btn sm" type="button" id="back" ${step ? '' : 'style="visibility:hidden"'}>${DM.t('back')}</button><button class="btn gold sm" type="button" id="next">${DM.t('next')}</button></div>`;
  } else {
    const f = k => Q.find(q => q.k === k).opts.find(o => o[0] === A[k])[1];
    const mid = BASE[A.maison] * f('year') * f('cond') * f('set') * f('goal'), lo = Math.round(mid * .88 / 500) * 500, hi = Math.round(mid * 1.12 / 500) * 500;
    h.innerHTML = `${bar}<div class="range-out"><p class="eyebrow" style="justify-content:center">${DM.t(A.goal === 'g2' ? 'sr_trade' : 'sr_cash')}</p><span class="v" id="rv">AED 0</span><p class="mu" style="margin-top:10px;font-size:.88rem">${DM.t('sr_note')}</p></div>
      <form class="form">${DM.fields(DM.person.concat([{ n: 'model', l: 'f_model', ph: 'ph_model', max: 80 }, { n: 'email', l: 'f_email', t: 'email', ph: 'ph_email' }]))}${DM.note()}
      <div style="display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap"><button class="btn sm" type="button" id="back">${DM.t('back')}</button><button class="btn gold" type="submit" style="flex:1">${DM.t('sr_go')}</button></div></form>`;
    const el = $('#rv'), t0 = performance.now(), tick = n => { const k = Math.min(1, (n - t0) / 1400), e = 1 - Math.pow(1 - k, 3); el.textContent = `AED ${DM.num(Math.round(lo * e / 500) * 500)} - ${DM.num(Math.round(hi * e / 500) * 500)}`; if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    DM.bindForm(h.querySelector('form'), { host: h, okT: 'sr_okT', okP: 'sr_okP', again: () => { step = 0; for (const k in A) delete A[k]; render(); },
      extra: () => [[DM.t('sr_range'), `AED ${DM.num(lo)} - ${DM.num(hi)}`]].concat(Q.map(q => [DM.t('sq_' + q.k), lab(q, q.opts.find(o => o[0] === A[q.k]))])) });
  }
}
$('#val').addEventListener('click', e => {
  const o = e.target.closest('.optb');
  if (o) { const q = Q[step]; A[q.k] = o.dataset.v; DM.$$('.optb', $('#val')).forEach(b => b.classList.toggle('on', b === o)); setTimeout(() => { if (Q[step] === q) { step++; render(); } }, 260); return; }
  if (e.target.closest('#back')) { step = Math.max(0, step - 1); render(); }
  if (e.target.closest('#next')) { if (!A[Q[step].k]) { DM.toast(DM.t('pick')); return; } step++; render(); }
});
document.addEventListener('dm:lang', render); render();
