// Concierge page: route line that draws with scroll, services, questions.
(function () {
  const OV = window.OV, $ = OV.$, t = OV.t;
  const SV = ['sv1', 'sv2', 'sv3', 'sv4', 'sv5', 'sv6'], FQ = ['fq1', 'fq2', 'fq3', 'fq4', 'fq5'];
  function draw() {
    $('#svc').innerHTML = SV.map((k, i) => '<div class="card rv" style="--d:' + (i % 3) * 0.08 + 's"><div class="bd"><div class="mk ltr">0' + (i + 1) + '</div><h3>' + t(k) + '</h3><p class="mut sm">' + t(k + 'p') + '</p></div></div>').join('');
    $('#faq').innerHTML = FQ.map((k) => '<details class="rv" style="border-bottom:1px solid var(--line);padding:16px 0"><summary style="cursor:pointer;font-size:1.05rem;list-style:none;display:flex;justify-content:space-between;gap:14px;min-height:32px;align-items:center"><span>' + t(k) + '</span><span style="color:var(--a)">+</span></summary><p class="mut" style="margin-top:10px">' + t(k + 'a') + '</p></details>').join('');
    OV.scan(document);
  }
  const path = $('#rpath'), truck = $('#truck'), box = $('#routeBox'), route = $('#route'), len = path.getTotalLength();
  function sc() {
    const r = box.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.25)));
    route.style.setProperty('--p', p); const pt = path.getPointAtLength(len * p); truck.setAttribute('transform', 'translate(' + pt.x + ',' + pt.y + ')');
  }
  addEventListener('scroll', sc, { passive: true }); sc();
  $('#coAsk').onclick = () => OV.flow.enquiry(null, { eyebrow: 'co_e', title: t('co_ask'), sub: t('co_ask_sub') });
  document.addEventListener('ov:lang', draw); draw();
})();
