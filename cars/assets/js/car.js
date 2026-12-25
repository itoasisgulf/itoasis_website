// Car page: gallery, live 360, counters, finance, flows.
(function () {
  const OV = window.OV, $ = OV.$, $$ = OV.$$, t = OV.t, esc = OV.esc;
  const id = (new URLSearchParams(location.search).get('id') || '').toLowerCase().trim(), car = OV.car(id);
  if (!car) {
    $('#chero').remove(); $('#mbar').remove(); document.body.classList.remove('has-mbar');
    const draw = () => { $('#cbody').innerHTML = '<div class="empty" style="margin-top:120px"><h1 class="d3" style="margin-bottom:10px">' + t('c_none') + '</h1><p class="mut" style="margin-bottom:20px">' + t('c_none_p') + '</p><a class="btn solid" href="inventory">' + t('h_b1') + '</a></div>'; };
    draw(); document.addEventListener('ov:lang', draw); return;
  }
  let off360 = () => {}; const img = $('#cimg'); let view = 'hero', stage = null, eng = null, fin = { down: 25, term: 48 };
  const RATE = 4.99, LIST = car.status === 'reserved' || car.status === 'wait', NEWC = car.status === 'wait', cnt = (v, d) => (v ? '<span data-count="' + v + '"' + (d ? ' data-dec="' + d + '"' : '') + '>0</span>' : '<span style="font-size:.42em;white-space:nowrap">' + t('tbc') + '</span>');
  function monthly() { const P = car.price * (1 - fin.down / 100), r = RATE / 1200, n = fin.term; return P * r / (1 - Math.pow(1 + r, -n)); }
  function setView(v) {
    view = v; $$('#thumbs button').forEach((b) => b.classList.toggle('on', b.dataset.v === v));
    if (v === '360') return open360();
    $('#ccv').hidden = true; off360(); img.style.opacity = 0; const im = new Image(); im.onload = () => { img.src = im.src; img.style.opacity = 1; }; im.src = OV.img(car, v);
  }
  function open360() {
    const cv = $('#ccv'); cv.hidden = false;
    if (stage || cv.dataset.on) { if (stage) stage.resize(); if (stage && stage.car) img.style.opacity = 0; return; } cv.dataset.on = 1;
    const small = innerWidth < innerHeight, ld = $('#cload'); cv.classList.add('wait'); ld.classList.remove('off'); OV.grab(OV.url3d.model(car.m3)).catch(() => {}); OV.toast(t('c_drag'));
    // the same car from the same side stands in until the live one is ready
    const still = OV.still($('#chero'), car.m3, { fitY: 0.8, sy: small ? -0.05 : 0.04, before: cv }); if (still) still.ready().then(() => { if (view === '360') img.style.opacity = 0; }).catch(() => {});
    const bad = () => { ld.classList.add('off'); if (stage) { stage.dispose(); stage = null; } delete cv.dataset.on; if (view === '360') setView('hero'); OV.toast(t('c_no3d')); };
    off360 = () => { if (still) still.off(); };
    import('./car3d.js').then(({ Stage }) => {
      stage = new Stage(cv, { lockY: true, auto: 0.25, az: 0.8, el: 0.14 }); OV.stage = stage; stage.shift.set(0, small ? -0.05 : 0.04); stage.lights(1);
      cv.addEventListener('ov:load', (e) => { $('i', ld).style.width = e.detail * 100 + '%'; ld.classList.toggle('off', e.detail >= 1); });
      cv.addEventListener('ov:ready', () => { cv.classList.remove('wait'); off360(); if (view === '360') img.style.opacity = 0; });
      return stage.setCar({ id: car.m3, paint: car.paint });
    }).catch(bad);
  }
  function head() {
    document.title = OV.name(car) + ' | Orvane';
    $('#ctags').innerHTML = (car.status === 'new' ? '<span class="tag hot">' + t('st_new') + '</span>' : LIST ? '<span class="tag">' + t(car.status === 'wait' ? 'st_wait' : 'st_res') + '</span>' : '<span class="tag"><i></i>' + t('st_show') + '</span>') + '<span class="tag">' + t('b_' + car.body) + '</span><span class="tag ltr">' + car.year + '</span>';
    $('#cmake').textContent = car.make; $('#cname').textContent = car.model; $('#cprice').innerHTML = OV.aed(car.price);
    $('#thumbs').innerHTML = OV.VIEWS.map((v) => '<button data-v="' + v + '" class="' + (v === view ? 'on' : '') + '" aria-label="' + t('c_photo') + '"><img src="' + OV.img(car, v + '_s') + '" alt="" width="240" height="150" loading="lazy"></button>').join('') + '<button class="t360 ' + (view === '360' ? 'on' : '') + '" data-v="360">360&deg;</button>';
    $$('#thumbs button').forEach((b) => b.onclick = () => setView(b.dataset.v));
  }
  function body() {
    const others = OV.CARS.filter((c) => c.id !== car.id).sort((a, b) => (a.body === car.body ? 0 : 1) - (b.body === car.body ? 0 : 1) || Math.abs(a.price - car.price) - Math.abs(b.price - car.price)).slice(0, 3);
    const row = (k, v) => '<div><span>' + t(k) + '</span><b>' + v + '</b></div>';
    $('#cbody').innerHTML = '<div class="cgrid"><div>' +
      '<div class="specg rv"><div><b>' + cnt(car.hp) + '</b><span>' + t('sp_hp') + '</span></div><div><b><span data-count="' + car.s + '" data-dec="1">0</span><small>' + t('un_s') + '</small></b><span>' + t('sp_s') + '</span></div><div><b><span data-count="' + car.top + '">0</span></b><span>' + t('sp_top') + '</span></div><div><b>' + cnt(car.nm) + '</b><span>' + t('sp_nm') + '</span></div></div>' +
      '<div class="blk"><div class="eyebrow rv">' + t('c_story_e') + '</div><h2 class="d3 rv">' + t('c_story_' + car.body) + '</h2><p class="lead rv" style="max-width:62ch">' + t(NEWC ? 'c_story_p2' : 'c_story_p', { car: esc(OV.name(car)), km: OV.num(car.km) }) + '</p></div>' +
      '<div class="blk"><div class="eyebrow rv">' + t('c_det_e') + '</div><h2 class="d3 rv">' + t('c_det_t') + '</h2><div class="tbl rv">' +
        row('d_year', '<span class="ltr">' + car.year + '</span>') + row('d_km', '<span class="ltr">' + OV.num(car.km) + '</span> ' + t('u_km')) + row('d_eng', t('eng_' + car.eng)) + row('d_drive', t('dr_' + car.drive)) + row('d_body', t('b_' + car.body)) + row('d_seats', car.seats) + row('d_col', t('pn_' + car.paint)) + row('d_spec', t(car.body === 'classic' || NEWC ? 'd_gcc_no' : 'd_gcc')) + row('d_war', t('d_war_v')) + row('d_svc', t(NEWC ? 'tbc' : 'd_svc_v')) + '</div></div>' +
      '<div class="blk"><div class="eyebrow rv">' + t('c_feat_e') + '</div><h2 class="d3 rv">' + t('c_feat_t') + '</h2><ul class="feat rv">' + car.feat.map((f) => '<li>' + t(f) + '</li>').join('') + '</ul></div>' +
      '<div class="blk"><div class="eyebrow rv">' + t('s_e') + '</div><h2 class="d3 rv">' + t('c_snd_t') + '</h2><button class="snd rv" id="snd"><div class="eq" id="sndEq">' + '<i></i>'.repeat(7) + '</div><div><b>' + t('c_snd_b') + '</b><small>' + t('eng_' + car.eng) + '</small></div></button></div>' +
      '<div class="blk" id="finance"><div class="eyebrow rv">' + t('fi_e') + '</div><h2 class="d3 rv">' + t('fi_t') + '</h2><div class="calc rv">' +
        '<div class="rng"><div class="top"><span>' + t('fi_down') + '</span><b id="fDownV"></b></div><input type="range" id="fDown" min="20" max="80" step="5" value="' + fin.down + '" aria-label="' + t('fi_down') + '"></div>' +
        '<div class="rng"><div class="top"><span>' + t('fi_term') + '</span><b id="fTermV"></b></div><input type="range" id="fTerm" min="12" max="60" step="12" value="' + fin.term + '" aria-label="' + t('fi_term') + '"></div>' +
        '<div class="sum"><div><span>' + t('fi_loan') + '</span><b id="fLoan"></b></div><div><span>' + t('fi_rate') + '</span><b class="ltr">' + RATE + '%</b></div><div><span>' + t('fi_int') + '</span><b id="fInt"></b></div></div>' +
        '<div class="monthly"><div><div class="sm mut">' + t('fi_month') + '</div><b id="fMonth"></b></div><button class="btn" id="fAsk">' + t('fi_ask') + '</button></div><p class="mut sm">' + t('fi_note') + '</p></div></div>' +
      '</div><aside class="side rv"><div class="mk" style="font-size:.7rem;letter-spacing:.26em;text-transform:uppercase;color:var(--a);font-weight:500">' + esc(car.make) + ' ' + esc(car.model) + '</div><div class="price">' + OV.aed(car.price) + '</div><div class="mut sm">' + t('c_from') + ' <b style="color:var(--tx)" id="sMonth"></b> ' + t('c_pm') + '</div>' +
        '<button class="btn solid block" data-act="reserve" data-car="' + car.id + '">' + t(LIST ? 'c_wait' : 'c_reserve') + '</button><button class="btn block" data-act="viewing" data-car="' + car.id + '">' + t('c_view') + '</button><button class="btn block wa" data-act="wa" data-car="' + car.id + '">' + OV.WA + '<span>' + t('whatsapp') + '</span></button>' +
        '<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-top:6px"><a class="link" href="atelier?car=' + car.id + '">' + t('c_3d') + '</a><a class="link" href="compare?a=' + car.id + '">' + t('compare') + '</a></div><p class="mut sm">' + t('cr_by') + ' <a class="ul" href="credits"><bdi>' + esc(OV.MODELS3D.find((m) => m[0] === car.id)[2]) + '</bdi></a></p><p class="demo">' + t('demo_note') + '</p></aside></div>' +
      '<div class="blk"><div class="sechead"><div><div class="eyebrow rv">' + t('c_more_e') + '</div><h2 class="d2 rv">' + t('c_more_t') + '</h2></div><a class="link rv" href="inventory">' + t('c_all') + '</a></div><div class="grid">' + others.map(OV.cardHTML).join('') + '</div></div>';
    $$('#cbody .card .cmp').forEach((b) => b.remove());
    $('#mbar').innerHTML = '<button class="btn solid" data-act="reserve" data-car="' + car.id + '">' + t(LIST ? 'c_wait_s' : 'c_reserve_s') + '</button><button class="btn" data-act="viewing" data-car="' + car.id + '">' + t('c_view_s') + '</button><button class="btn wa" data-act="wa" data-car="' + car.id + '" aria-label="WhatsApp">' + OV.WA + '</button>';
    const dn = $('#fDown'), tm = $('#fTerm');
    const upd = () => {
      fin.down = +dn.value; fin.term = +tm.value; const m = monthly(), loan = car.price * (1 - fin.down / 100);
      dn.style.setProperty('--v', (fin.down - 20) / 60 * 100 + '%'); tm.style.setProperty('--v', (fin.term - 12) / 48 * 100 + '%');
      $('#fDownV').innerHTML = '<span class="ltr">' + fin.down + '%</span> · ' + OV.aed(car.price * fin.down / 100); $('#fTermV').textContent = t('fi_months', { n: fin.term });
      $('#fLoan').innerHTML = OV.aed(loan); $('#fInt').innerHTML = OV.aed(m * fin.term - loan); $('#fMonth').innerHTML = OV.aed(m); $('#sMonth').innerHTML = OV.aed(m);
    };
    dn.oninput = tm.oninput = upd; upd();
    $('#fAsk').onclick = () => OV.flow.enquiry(car, { eyebrow: 'fi_e', sub: t('fi_sub'), msg: t('fi_msg', { car: OV.name(car), down: fin.down, term: fin.term }), rows: [[t('fi_month'), OV.aed(monthly())]] });
    const snd = $('#snd'), bars = $$('#sndEq i'); let tmr;
    snd.onclick = () => {
      if (eng) { eng.stop(); eng = null; clearTimeout(tmr); return; }
      eng = new OV.Engine(car.snd); if (!eng.start()) { OV.toast(t('s_nosound')); eng = null; return; }
      eng.onTick = () => { const lv = eng && eng.on ? eng.levels(7) : []; bars.forEach((b, i) => { b.style.height = (8 + (lv[i] || 0) * 92) + '%'; }); };
      const seq = [[300, 1], [1500, 0], [2300, 1], [4200, 0]]; seq.forEach((s) => setTimeout(() => eng && eng.throttle(s[1]), s[0]));
      tmr = setTimeout(() => { if (eng) { eng.stop(); eng = null; } }, 6000);
    };
    OV.scan($('#cbody'));
  }
  const stop = () => { if (eng) { eng.stop(); eng = null; } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); }); addEventListener('pagehide', stop);
  img.src = OV.img(car); img.alt = OV.name(car); img.decode().then(OV.shown).then(() => OV.mark('picture-ready')).catch(() => {});
  // once the page is calm, fetch the 3D quietly so the 360 view opens at once
  if (!OV.lite) addEventListener('load', () => setTimeout(() => { OV.mods(); OV.warm(car.m3, { low: 1 }); }, 1200));
  head(); body();
  document.addEventListener('ov:lang', () => { stop(); head(); body(); });
})();
