// Trust tools on the property page: verified listing box, price history with past sales, agent card.
// All numbers are generated demo data for fictional buildings, labelled as such on the page.
(function(){
function rng(str){ let h = 1779033703; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 3432918353), h = h << 13 | h >>> 19;
  return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
const MONTHS = 24;
const monthLabel = (d, short) => d.toLocaleDateString(LANG === 'ar' ? 'ar-AE-u-nu-latn' : 'en-GB', short ? {month:'short', year:'2-digit'} : {day:'numeric', month:'short', year:'numeric'});

function history(p){
  const r = rng(p.bld), house = p.type === 'villa' || p.type === 'townhouse';
  const g = .05 + r() * .045, now = p.price / p.sqft * (1 + r() * .07), areaK = .88 + r() * .06;
  const bld = [], area = [], t0 = new Date(); t0.setDate(1);
  for (let m = 0; m < MONTHS; m++){
    const d = new Date(t0); d.setMonth(t0.getMonth() - (MONTHS - 1 - m));
    const k = Math.pow(1 + g, -(MONTHS - 1 - m) / 12);
    bld.push({d, v: now * k * (1 + (r() - .5) * .035)}); area.push({d, v: now * areaK * k * (1 + (r() - .5) * .02)});
  }
  const f = b => house ? .7 + .32 * b : .5 + .3 * b, sales = [];
  for (let i = 0; i < 9; i++){
    const m = MONTHS - 1 - Math.floor(Math.pow(r(), 1.3) * 18), b = Math.max(house ? 2 : 0, p.beds + Math.round((r() - .5) * 2.2));
    const sq = Math.round(p.sqft * f(b) / f(p.beds) * (.94 + r() * .12) / 5) * 5, psf = bld[m].v * (.94 + r() * .12);
    const d = new Date(bld[m].d); d.setDate(1 + Math.floor(r() * 27));
    sales.push({d, m, beds:b, sqft:sq, floor: house ? null : 2 + Math.floor(r() * (p.floors - 3)), price: Math.round(psf * sq / 5000) * 5000});
  }
  sales.sort((a, b) => b.d - a.d);
  const avg6 = bld.slice(-6).reduce((s, x) => s + x.v, 0) / 6, mine = p.price / p.sqft;
  return {bld, area, sales, g, avg6, diff: (mine - avg6) / avg6, mine};
}

function chart(h){
  const W = 420, H = 230, pl = 46, pr = 22, pt = 16, pb = 28;
  const all = h.bld.concat(h.area).map(x => x.v).concat(h.sales.map(s => s.price / s.sqft), [h.mine]);
  const lo = Math.min(...all) * .96, hi = Math.max(...all) * 1.03;
  const X = m => pl + m / (MONTHS - 1) * (W - pl - pr), Y = v => pt + (1 - (v - lo) / (hi - lo)) * (H - pt - pb);
  const line = s => s.map((x, m) => (m ? 'L' : 'M') + X(m).toFixed(1) + ' ' + Y(x.v).toFixed(1)).join(' ');
  let svg = '';
  for (let k = 0; k <= 3; k++){ const v = lo + (hi - lo) * k / 3; svg += `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(255,255,255,.07)"/><text x="${pl - 6}" y="${Y(v) + 4}" text-anchor="end" fill="#a8a29a" font-size="10">${Math.round(v).toLocaleString()}</text>`; }
  [0, 6, 12, 18, 23].forEach(m => { svg += `<text x="${X(m)}" y="${H - 8}" text-anchor="middle" fill="#a8a29a" font-size="10">${monthLabel(h.bld[m].d, 1)}</text>`; });
  svg += `<path d="${line(h.area)}" fill="none" stroke="#8a8378" stroke-width="2" stroke-dasharray="4 4"/>`;
  svg += `<path d="${line(h.bld)} L${X(MONTHS - 1)} ${H - pb} L${X(0)} ${H - pb} Z" fill="url(#hg)" opacity=".35"/><path class="hline" d="${line(h.bld)}" fill="none" stroke="#f0d79e" stroke-width="2.5"/>`;
  h.sales.forEach(s => { svg += `<circle cx="${X(s.m)}" cy="${Y(s.price / s.sqft)}" r="4" fill="#25d366" stroke="#0b0b0e" stroke-width="1.5"><title>${monthLabel(s.d)} · ${fmtAED(s.price)}</title></circle>`; });
  svg += `<circle cx="${X(MONTHS - 1)}" cy="${Y(h.mine)}" r="6" fill="#d9b36c" stroke="#fff" stroke-width="2"/>`;
  return `<defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0d79e"/><stop offset="1" stop-color="#f0d79e" stop-opacity="0"/></linearGradient></defs>` + svg;
}

window.Trust = {
  history,
  // panel for the Price history tab
  histPanel(p){
    const h = history(p), d = h.diff, pc = Math.abs(Math.round(d * 100));
    const verdict = d < -.03 ? ['good', tx(`${pc}% below recent sales in this building`, `أقل بـ ${pc}% من المبيعات الأخيرة في هذا المبنى`), tx('Good value','قيمة جيدة')]
      : d > .05 ? ['high', tx(`${pc}% above recent sales in this building`, `أعلى بـ ${pc}% من المبيعات الأخيرة في هذا المبنى`), tx('Priced high','سعر مرتفع')]
      : ['fair', tx('In line with recent sales in this building', 'متوافق مع المبيعات الأخيرة في هذا المبنى'), tx('Fair price','سعر عادل')];
    const pos = Math.max(4, Math.min(96, 50 + d * 250));
    const yr = h.bld[MONTHS - 1].v / h.bld[MONTHS - 13].v - 1;
    const bb = s => s.beds ? s.beds + ' ' + (s.beds === 1 ? tx('bed','غرفة') : tx('bed','غرف')) : t('studio');
    return `<div class="tgrid">
      <div class="ctlz">
        <div class="pv ${verdict[0]}"><span class="pvl">${verdict[2]}</span><b>${verdict[1]}</b>
          <div class="pvbar"><i style="inset-inline-start:${pos}%"></i></div><div class="pvax"><span>${tx('Below','أقل')}</span><span>${tx('Fair','عادل')}</span><span>${tx('Above','أعلى')}</span></div></div>
        <div class="kv"><span>${tx('This home, per sq ft','هذا العقار، للقدم²')}</span><b>${fmtAED(h.mine)}</b></div>
        <div class="kv"><span>${tx('Building average, last 6 months','متوسط المبنى، آخر 6 أشهر')}</span><b>${fmtAED(h.avg6)}</b></div>
        <div class="kv hl"><span>${tx('Building price change, 12 months','تغير سعر المبنى، 12 شهراً')}</span><b>+${(yr * 100).toFixed(1)}%</b></div>
        <div class="kv"><span>${tx('Sales in the last 18 months','المبيعات في آخر 18 شهراً')}</span><b>${h.sales.length}</b></div>
      </div>
      <div class="outz"><h4>${tx('Price per sq ft, 24 months','السعر للقدم²، 24 شهراً')}</h4><svg viewBox="0 0 420 230" class="chart">${chart(h)}</svg>
        <div class="legend"><span><i class="lg1"></i>${tx(p.bld, p.bldAr)}</span><span><i class="lg3"></i>${tx('Area average','متوسط المنطقة')}</span><span><i class="lg2"></i>${tx('Past sales','مبيعات سابقة')}</span><span><i class="lg4"></i>${tx('This home','هذا العقار')}</span></div></div>
    </div>
    <h4 style="margin-top:22px">${tx('Recent sales in ' + p.bld, 'المبيعات الأخيرة في ' + p.bldAr)}</h4>
    <div class="txw"><table class="txt"><thead><tr><th>${tx('Date','التاريخ')}</th><th>${tx('Home','العقار')}</th>${p.floors > 3 ? `<th>${t('p_floor')}</th>` : ''}<th>${t('sqft')}</th><th>${tx('Price','السعر')}</th><th>${tx('Per sq ft','للقدم²')}</th></tr></thead>
      <tbody>${h.sales.map(s => `<tr><td>${monthLabel(s.d)}</td><td>${bb(s)}</td>${p.floors > 3 ? `<td>${s.floor}</td>` : ''}<td>${s.sqft.toLocaleString()}</td><td><b>${fmtAED(s.price)}</b></td><td>${fmtAED(s.price / s.sqft)}</td></tr>`).join('')}</tbody></table></div>
    <p class="muted small">${tx('Demo data for a fictional building. On a live site this comes from Dubai Land Department sales records.', 'بيانات تجريبية لمبنى وهمي. في الموقع الحقيقي تأتي من سجلات مبيعات دائرة الأراضي والأملاك في دبي.')}</p>`;
  },
  // verified box under the facts
  verifiedBox(p){
    if (!p.verified) return `<div class="vbox wait"><b>⏳ ${tx('Check in progress','التحقق جارٍ')}</b><span>${tx('Our team is checking this listing against the title deed. Ask the agent for the permit before you pay anything.', 'يتحقق فريقنا من هذا الإعلان مقابل سند الملكية. اطلب التصريح من الوكيل قبل دفع أي مبلغ.')}</span></div>`;
    const checks = [tx('Owner and title deed match','المالك وسند الملكية متطابقان'), tx('Price confirmed with the owner','السعر مؤكد مع المالك'), tx('Photos taken at the home','الصور ملتقطة في العقار'), tx('Advertising permit active','تصريح الإعلان ساري')];
    return `<div class="vbox"><div class="vh"><span class="vtick">✓</span><div><b>${tx('Verified listing','إعلان موثّق')}</b><span>${tx(`Checked by our team ${p.vdays} days ago`, `تحقق منه فريقنا قبل ${p.vdays} أيام`)} · ${tx('Permit','التصريح')} <span dir="ltr">${p.permit}</span> (${tx('demo','تجريبي')})</span></div></div>
      <ul>${checks.map(c => `<li>✓ ${c}</li>`).join('')}</ul></div>`;
  },
  // agent card for the side panel
  agentCard(p){
    const a = agentFor(p), stars = '★★★★★'.slice(0, Math.round(a.rating)) + '☆☆☆☆☆'.slice(0, 5 - Math.round(a.rating));
    return `<div class="agc">
      <div class="agh"><div class="agav">${a.ini}</div><div><b>${tx(a.en, a.ar)}</b>${a.super ? `<span class="agsup">◆ ${tx('Super agent','وكيل مميز')}</span>` : ''}<span class="muted small">${tx(...a.role)}</span></div></div>
      <div class="agst"><span class="stars" aria-label="${a.rating} / 5">${stars}</span> <b>${a.rating.toFixed(1)}</b> <span class="muted small">· ${a.reviews} ${tx('reviews','تقييم')}</span></div>
      <div class="agk"><div><b>${a.reply} ${t('min')}</b><span>${tx('Usual reply','الرد المعتاد')}</span></div><div><b>${a.deals}</b><span>${tx('Deals this year','صفقات هذا العام')}</span></div></div>
      <p class="muted small" style="margin:8px 0 0">${tx('Speaks','يتحدث')}: ${a.langs.join(', ')}</p>
      <button class="btn sm" id="agRev" type="button" style="margin-top:10px">${tx('Read reviews','اقرأ التقييمات')}</button>
      <div class="agrev" id="agRevs" hidden>${REVIEWS.map(r => `<div><span class="stars">${'★'.repeat(r[0])}</span> <b>${r[1]}</b><p>${tx(r[2], r[3])}</p></div>`).join('')}<p class="muted small">${tx('Demo reviews.','تقييمات تجريبية.')}</p></div>
    </div>`;
  }
};
const REVIEWS = [
  [5, 'Sara M.', 'Answered every question on WhatsApp within minutes and sent the floor plan the same day.', 'أجاب على كل أسئلتي عبر واتساب خلال دقائق وأرسل المخطط في نفس اليوم.'],
  [5, 'Rahul K.', 'No pressure. Showed us three homes in one afternoon and was honest about the service charge.', 'بدون ضغط. أرانا ثلاثة عقارات في عصر واحد وكان صريحاً بشأن رسوم الخدمة.'],
  [4, 'Ahmed A.', 'Good negotiation on the price. Paperwork at the trustee office took a bit longer than planned.', 'تفاوض جيد على السعر. أخذت الأوراق في مكتب الأمين وقتاً أطول قليلاً من المتوقع.']
];
})();
