// Home Match: six questions, every listing scored, top three with reasons.
(function(){
const Q = [
  {k:'goal', q:'q1', o:[['live','q1a','🏡'], ['rent','q1b','💰'], ['both','q1c','⚖️']]},
  {k:'budget', q:'q2', o:[['a','q2a','◇'], ['b','q2b','◆'], ['c','q2c','◆◆'], ['d','q2d','◆◆◆'], ['e','q2e','👑']]},
  {k:'who', q:'q3', o:[['me','q3a','🧍'], ['two','q3b','👫'], ['fam','q3c','👨‍👩‍👧']]},
  {k:'vibe', q:'q4', o:[['beach','q4a','🏖️'], ['city','q4b','🌆'], ['green','q4c','🌳'], ['value','q4d','💎']]},
  {k:'work', q:'q5', o:[['difc','q5a','🏦'], ['dic','q5b','💻'], ['dxb','q5c','✈️'], ['home','q5d','🏠']]},
  {k:'when', q:'q6', o:[['now','q6a','🔑'], ['wait','q6b','🏗️']]}
];
const RANGE = {a:[0, 1e6], b:[1e6, 2e6], c:[2e6, 4e6], d:[4e6, 8e6], e:[8e6, 1e10]};
const VIBE = {beach:['marina','palm'], city:['downtown','businessbay'], green:['hills','jvc'], value:['jvc','businessbay']};
const el = document.getElementById('quiz');
let step = -1, ans = {};
document.querySelector('.ftr') && (document.querySelector('.ftr').style.display = 'none');

function score(p){
  let s = 0; const why = [];
  const [lo, hi] = RANGE[ans.budget];
  if (p.price <= hi && p.price >= lo * .6) { s += 30; why.push(t('w_budget')); }
  else if (p.price <= hi * 1.15 && p.price > hi) { s += 16; why.push(t('w_near')); }
  else if (p.price < lo * .6) s += 12;
  const b = p.beds, fit = ans.who === 'me' ? (b <= 1 ? 20 : b === 2 ? 12 : 4) : ans.who === 'two' ? (b === 1 || b === 2 ? 20 : b === 3 ? 12 : 6) : (b >= 3 ? 20 : b === 2 ? 9 : 0);
  s += fit; if (fit >= 20) why.push(t('w_size'));
  if (VIBE[ans.vibe].includes(p.area)) { s += 20; why.push(t('w_area') + ': ' + tx(areaById(p.area).en, areaById(p.area).ar)); }
  if (ans.work === 'home') s += 15;
  else { const pl = placeById(ans.work), m = driveMin(p, pl); s += m <= 20 ? 15 : m <= 30 ? 10 : m <= 45 ? 5 : 0; if (m <= 30) why.push(m + ' ' + t('min') + ' ' + t('w_drive')); }
  if (ans.when === 'now') { s += p.status === 'ready' ? 15 : 3; if (p.status === 'ready') why.push(t('w_ready')); }
  else { s += p.status === 'offplan' ? 15 : 10; if (p.status === 'offplan') why.push(t('w_off')); }
  const y = Fin.yieldOf(p);
  if (ans.goal !== 'live' && y >= .065) { s += ans.goal === 'rent' ? 10 : 5; why.push(t('w_yield') + ' ' + areaById(p.area).yield); }
  if (Fin.goldenVisa(p)) why.push(t('w_gv'));
  return {p, pct: Math.min(99, Math.round(s / (ans.goal === 'rent' ? 110 : ans.goal === 'both' ? 105 : 100) * 100)), why: why.slice(0, 4)};
}
function render(){
  if (step < 0) {
    el.innerHTML = `<div class="qstep"><div class="eyebrow">${t('m_e')}</div><h1 style="max-width:820px;margin:0 auto .3em">${t('m_t')}</h1>
      <p class="muted" style="max-width:560px;margin:0 auto 26px">${t('m_p')}</p><button class="btn gold" id="mGo" style="font-size:1.05rem;padding:1em 2.2em">✦ ${t('m_start')}</button></div>`;
    document.getElementById('mGo').onclick = () => { step = 0; render(); };
    return;
  }
  if (step < Q.length) {
    const q = Q[step];
    el.innerHTML = `<div class="qbar"><i style="width:${step / Q.length * 100}%"></i></div><div class="qstep">
      <div class="muted small">${step + 1} / ${Q.length}</div><h2>${t(q.q)}</h2>
      <div class="qopts">${q.o.map(o => `<button class="qopt ${ans[q.k] === o[0] ? 'pick' : ''}" data-v="${o[0]}"><span class="em">${o[2]}</span>${t(o[1])}</button>`).join('')}</div>
      <button class="btn qback" id="qBack">← ${t('m_back')}</button></div>`;
    let busy = false;
    el.querySelector('.qopts').onclick = e => { const b = e.target.closest('.qopt'); if (!b || busy) return; busy = true;
      ans[q.k] = b.dataset.v; b.classList.add('pick'); const r = b.getBoundingClientRect(); spawnParticles(r.left + r.width / 2, r.top + r.height / 2, 16);
      setTimeout(() => { step++; render(); }, 320); };
    document.getElementById('qBack').onclick = () => { step--; render(); };
    return;
  }
  const res = LISTINGS.map(score).sort((a, b) => b.pct - a.pct).slice(0, 3);
  const msg = tx('Hi Sarab, Home Match picked these for me: ', 'مرحباً سراب، اختار توافق المنزل هذه لي: ') + res.map(r => `${r.p.id} (${r.pct}%)`).join(', ') + tx('. Can you send details?', '. هل يمكن إرسال التفاصيل؟');
  el.innerHTML = `<div class="qbar"><i style="width:100%"></i></div><div class="qstep"><div class="eyebrow">${t('m_e')}</div><h2>${t('m_res')}</h2>
    <div class="mres">${res.map((r, i) => `<div class="mr" style="animation-delay:${i * .15}s"><div class="ph"><img src="assets/img/${r.p.imgs[0]}" alt="">
      <button class="fav" type="button" data-fav="${r.p.id}" aria-label="${t('save')}">♥</button>
      <div class="ring" style="--v:0" data-v="${r.pct}"><b>0%</b><small>${t('m_match')}</small></div></div>
      <div class="bd"><b class="gold" style="font-size:1.2rem">${fmtAED(r.p.price)}</b><h3 style="font-size:1.25rem">${esc(tx(r.p.en, r.p.ar))}</h3>
      <ul>${r.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul><a class="btn sm" href="property.html?id=${r.p.id}">◆ ${t('tour3d')} <span class="arr">→</span></a></div></div>`).join('')}</div>
    <p style="margin-top:30px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn gold" id="mAgent">${tx('Send my matches to an agent', 'أرسل نتائجي إلى وسيط')}</button><a class="btn wa" target="_blank" rel="noopener" href="${waLink(msg)}">${t('m_send')}</a><button class="btn" id="mAgain">↺ ${t('m_again')}</button></p></div>`;
  paintSaved();
  const ev = {ans: Object.assign({}, ans), top: res.map(r => r.p.id), best: res[0].pct};
  logLead('match', ev);
  document.getElementById('mAgent').onclick = () => Oasis.ask({kind:'match', title: tx('Send my matches to an agent', 'أرسل نتائجي إلى وسيط'), sub: res.map(r => r.p.id + ' ' + r.pct + '%').join(' · '), wa: waLink(msg),
    interest: 'Home Match: ' + res.map(r => `${r.p.id} ${r.pct}%`).join(', '), message: msg + ' ' + Q.map(q => { const o = q.o.find(x => x[0] === ans[q.k]); return o ? t(q.q) + ' ' + t(o[1]) : ''; }).filter(Boolean).join(' · '), value: res[0].p.price, event: ev});
  document.getElementById('mAgain').onclick = () => { ans = {}; step = 0; render(); };
  el.querySelectorAll('.ring').forEach((r, i) => { const v = +r.dataset.v, t0 = performance.now() + i * 150;
    const tick = n => { const k = Math.max(0, Math.min(1, (n - t0) / 1100)), e = 1 - Math.pow(1 - k, 3), c = Math.round(v * e);
      r.style.setProperty('--v', c); r.querySelector('b').textContent = c + '%'; if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick); });
  scrollTo({top:0, behavior:'smooth'});
}
render();
})();
