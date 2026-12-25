// Shared behaviour for every Orvane page: language, menu, page changes,
// reveal on scroll, forms and the engine sound. Nothing is sent anywhere.
(function () {
  const OV = window.OV, D = document, $ = (s, r) => (r || D).querySelector(s), $$ = (s, r) => [...(r || D).querySelectorAll(s)];
  OV.$ = $; OV.$$ = $$;
  const LOGO = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle class="o" cx="32" cy="32" r="26" fill="none" stroke="currentColor" stroke-width="2"/><path d="M19 45 45 19" stroke="#ff5a2a" stroke-width="2"/><circle cx="32" cy="32" r="3.2" fill="#ff5a2a"/></svg>';
  OV.LOGO = LOGO;
  const WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.500-1.200A9 9 0 1 0 12 3z" fill="none" stroke="currentColor" stroke-width="1.600"/><path d="M9 8.200c0 3.200 2.600 6.200 6.200 6.800l1-1.600-2-1-1 1c-1-.500-2-1.500-2.500-2.500l1-1-1-2z" fill="currentColor"/></svg>';
  OV.WA = WA;

  // ----- language -----
  const qs = new URLSearchParams(location.search);
  let lang = qs.get('lang') || localStorage.getItem('ov_lang') || 'en';
  if (lang !== 'ar') lang = 'en';
  OV.lang = () => lang;
  OV.t = (k, vars) => {
    let s = (OV.S[lang] && OV.S[lang][k]) ?? OV.S.en[k] ?? k;
    if (vars) for (const v in vars) s = s.split('{' + v + '}').join(vars[v]);
    return s;
  };
  const t = OV.t;
  OV.num = (n, d) => Number(n).toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  OV.aed = (n) => lang === 'ar' ? '<span class="ltr">' + OV.num(Math.round(n)) + '</span> ' + t('aed') : '<span class="ltr">AED ' + OV.num(Math.round(n)) + '</span>';
  OV.aedT = (n) => lang === 'ar' ? OV.num(Math.round(n)) + ' ' + t('aed') : 'AED ' + OV.num(Math.round(n));
  OV.name = (c) => c.make + ' ' + c.model;
  OV.apply = (root) => {
    $$('[data-i]', root).forEach((e) => { e.textContent = t(e.dataset.i); });
    $$('[data-ih]', root).forEach((e) => { e.innerHTML = t(e.dataset.ih); });
    $$('[data-ph]', root).forEach((e) => { e.placeholder = t(e.dataset.ph); });
    $$('[data-al]', root).forEach((e) => { e.setAttribute('aria-label', t(e.dataset.al)); });
    $$('[data-tipk]', root).forEach((e) => { e.dataset.tip = t(e.dataset.tipk); e.setAttribute('aria-label', t(e.dataset.tipk)); });
  };
  function setLang(l, first) {
    lang = l; localStorage.setItem('ov_lang', l);
    D.documentElement.lang = l; D.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    OV.apply(D);
    const tk = D.body.dataset.title; if (tk) D.title = t(tk) + ' | Orvane';
    $$('.lang').forEach((b) => { b.textContent = l === 'ar' ? 'EN' : 'ع'; b.setAttribute('aria-label', l === 'ar' ? 'English' : 'العربية'); });
    if (!first) D.dispatchEvent(new CustomEvent('ov:lang'));
  }
  OV.setLang = setLang;

  // ----- chrome: nav, menu, footer -----
  const page = D.body.dataset.page;
  const links = [['inventory', 'n_collection', 'inventory'], ['atelier', 'n_atelier', 'atelier'], ['compare', 'n_compare', 'compare'], ['trade-in', 'n_trade', 'trade'], ['concierge', 'n_concierge', 'concierge']];
  const nav = D.createElement('header'); nav.className = 'nav';
  nav.innerHTML = '<div class="wrap"><a class="logo" href="./" aria-label="Orvane">' + LOGO + '<span>ORVANE</span></a><nav>' +
    links.map((l) => '<a href="' + l[0] + '" class="' + (l[2] === page ? 'on' : '') + '" data-i="' + l[1] + '"></a>').join('') +
    '</nav><div class="right"><button class="btn sm solid" data-act="viewing" data-i="n_book"></button><button class="lang"></button><button class="burger" data-al="menu"><i></i><i></i></button></div></div>';
  const menu = D.createElement('div'); menu.className = 'menu';
  menu.innerHTML = '<a class="big" href="./" data-i="n_home"></a>' + links.map((l, i) => '<a class="big" style="transition-delay:' + (0.06 * (i + 1)) + 's" href="' + l[0] + '" data-i="' + l[1] + '"></a>').join('') +
    '<div class="foot"><button class="btn solid" data-act="viewing" data-i="n_book"></button><button class="btn" data-act="wa">' + WA.replace('<svg', '<svg width="18" height="18"') + '<span data-i="whatsapp"></span></button></div>';
  D.body.prepend(menu); D.body.prepend(nav);
  if (!D.body.classList.contains('atelier')) {
    const f = D.createElement('footer');
    f.innerHTML = '<div class="wrap"><div class="fgrid"><div><a class="logo" href="./">' + LOGO + '<span>ORVANE</span></a><p class="mut sm" style="margin-top:16px;max-width:34ch" data-i="f_about"></p></div>' +
      '<div><h5 data-i="f_explore"></h5><ul>' + links.map((l) => '<li><a href="' + l[0] + '" data-i="' + l[1] + '"></a></li>').join('') + '<li><a href="credits" data-i="n_credits"></a></li></ul></div>' +
      '<div><h5 data-i="f_gallery"></h5><ul><li data-i="f_addr1"></li><li data-i="f_addr2"></li><li data-i="f_hours"></li></ul></div>' +
      '<div><h5 data-i="f_talk"></h5><ul><li><span class="ltr">' + OV.PHONE + '</span></li><li><span class="ltr">hello@orvane.example</span></li><li><a href="#" data-act="wa" data-i="whatsapp"></a></li></ul></div></div>' +
      '<div class="fbig" aria-hidden="true">ORVANE</div><div class="fnote"><span data-i="f_demo"></span><span data-i="f_by"></span><span data-i="f_aff" style="flex-basis:100%;color:var(--mut)"></span></div></div>';
    D.body.append(f);
  }
  const sheet = D.createElement('div'); sheet.className = 'sheet'; sheet.innerHTML = '<div class="box" role="dialog" aria-modal="true"></div>';
  const toastEl = D.createElement('div'); toastEl.className = 'toast'; toastEl.innerHTML = '<span></span>';
  const cur = D.createElement('div'); cur.className = 'cur';
  D.body.append(sheet, toastEl, cur);

  $$('.lang').forEach((b) => b.addEventListener('click', () => setLang(lang === 'ar' ? 'en' : 'ar')));
  $('.burger').addEventListener('click', () => D.body.classList.toggle('menu-open'));
  let lastY = 0;
  addEventListener('scroll', () => {
    const y = scrollY; nav.classList.toggle('solid', y > 30);
    nav.classList.toggle('hide', y > lastY && y > 400 && !D.body.classList.contains('menu-open')); lastY = y;
  }, { passive: true });

  // ----- page changes -----
  const curtain = $('#curtain');
  if (curtain) { curtain.innerHTML = LOGO; const up = () => curtain.classList.add('up'); requestAnimationFrame(() => requestAnimationFrame(up)); setTimeout(up, 250); }
  addEventListener('pageshow', (e) => { if (e.persisted && curtain) { curtain.classList.remove('down'); curtain.classList.add('up'); D.body.classList.remove('menu-open'); } });
  OV.go = (href) => {
    if (!curtain || matchMedia('(prefers-reduced-motion:reduce)').matches) { location.href = href; return; }
    curtain.style.transition = 'none'; curtain.classList.remove('up'); curtain.classList.add('down'); void curtain.offsetWidth;
    curtain.style.transition = ''; curtain.classList.remove('down');
    setTimeout(() => { location.href = href; }, 560);
  };
  D.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]');
    if (act) {
      const a = act.dataset.act, car = act.dataset.car ? OV.car(act.dataset.car) : null;
      if (OV.flow[a]) { e.preventDefault(); D.body.classList.remove('menu-open'); OV.flow[a](car); return; }
    }
    const a = e.target.closest('a[href]'); if (!a) return;
    const h = a.getAttribute('href');
    if (!h || h.startsWith('#') || a.target || e.metaKey || e.ctrlKey || e.shiftKey || /^(https?:|mailto:|tel:)/.test(h)) { if (h === '#') e.preventDefault(); return; }
    const u = new URL(h, location.href);
    if (u.pathname === location.pathname && u.search === location.search) { if (!u.hash) { e.preventDefault(); D.body.classList.remove('menu-open'); scrollTo({ top: 0, behavior: 'smooth' }); } return; }
    e.preventDefault(); OV.go(h);
  });

  // ----- reveal and counters -----
  OV.count = (el, to, dec, dur) => {
    if (el._done) return; el._done = 1;
    const t0 = performance.now(); dur = dur || 1600;
    const f = (n) => { const p = Math.min(1, (n - t0) / dur), e = 1 - Math.pow(1 - p, 4); el.textContent = OV.num(to * e, dec); if (p < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
    setTimeout(() => { el.textContent = OV.num(to, dec); }, dur + 400);
  };
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    $$('[data-count]', e.target).concat(e.target.matches('[data-count]') ? [e.target] : []).forEach((c) => OV.count(c, +c.dataset.count, +(c.dataset.dec || 0)));
  }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  OV.scan = (root) => $$('.rv,.line,[data-count],.jour>div', root).forEach((e) => { if (!e.classList.contains('in')) io.observe(e); });

  // ----- cursor -----
  if (matchMedia('(hover:hover) and (min-width:981px)').matches) {
    let x = 0, y = 0, cx = 0, cy = 0, seen = false;
    addEventListener('pointermove', (e) => {
      x = e.clientX; y = e.clientY; if (!seen) { seen = true; cx = x; cy = y; cur.style.opacity = 1; }
      const d = e.target.closest && e.target.closest('[data-drag]'), a = e.target.closest && e.target.closest('a,button,.opt,.chip,input,select,label');
      cur.classList.toggle('drag', !!d && !a); cur.classList.toggle('act', !!a && !d);
      cur.textContent = d && !a ? t('drag') : '';
    }, { passive: true });
    const loop = () => { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; cur.style.transform = 'translate(' + cx + 'px,' + cy + 'px)'; requestAnimationFrame(loop); };
    loop();
  }

  // ----- toast and sheet -----
  let tt;
  OV.toast = (m) => { $('span', toastEl).textContent = m; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 2800); };
  const box = $('.box', sheet); let sheetOpen = false, lastFocus = null;
  OV.sheet = {
    open(render) {
      box.innerHTML = '<button class="x" data-al="close">&#10005;</button><div class="in-s"></div>';
      render($('.in-s', box)); OV.apply(box);
      if (!sheetOpen) { sheetOpen = true; lastFocus = D.activeElement; history.pushState({ sheet: 1 }, ''); }
      sheet.classList.add('on'); D.documentElement.style.overflow = 'hidden'; box.scrollTop = 0;
    },
    close(fromPop) {
      if (!sheetOpen) return; sheetOpen = false; sheet.classList.remove('on'); D.documentElement.style.overflow = '';
      if (!fromPop && history.state && history.state.sheet) history.back();
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
  };
  addEventListener('popstate', () => OV.sheet.close(true));
  sheet.addEventListener('click', (e) => { if (e.target === sheet || e.target.closest('.x') || e.target.closest('[data-close]')) OV.sheet.close(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { OV.sheet.close(); D.body.classList.remove('menu-open'); } });

  // ----- form helpers -----
  const latin = (s) => String(s).replace(/[\u0660-\u0669]/g, (d) => d.charCodeAt(0) - 0x660).replace(/[\u06F0-\u06F9]/g, (d) => d.charCodeAt(0) - 0x6F0);
  OV.latin = latin;
  OV.fieldsHTML = (opt) => '<label class="field" data-f="name"><span data-i="fm_name"></span><input name="name" maxlength="60" autocomplete="off" data-ph="fm_name_ph"><em class="err" data-i="er_name"></em></label>' +
    '<div class="two"><label class="field" data-f="phone"><span data-i="fm_phone"></span><input name="phone" inputmode="tel" maxlength="22" autocomplete="off" dir="ltr" placeholder="+971 50 000 0000"><em class="err" data-i="er_phone"></em></label>' +
    '<label class="field" data-f="email"><span data-i="fm_email"></span><input name="email" inputmode="email" maxlength="80" autocomplete="off" dir="ltr" placeholder="name@example.com"><em class="err" data-i="er_email"></em></label></div>' +
    (opt && opt.msg ? '<label class="field" data-f="msg"><span data-i="fm_msg"></span><textarea name="msg" maxlength="500" data-ph="' + (opt.msgPh || 'fm_msg_ph') + '"></textarea></label>' : '');
  OV.readFields = (root, st) => {
    let ok = true; const bad = (f, b) => { const el = $('[data-f=' + f + ']', root); if (el) el.classList.toggle('bad', b); if (b) ok = false; };
    const g = (n) => { const e = $('[name=' + n + ']', root); return e ? e.value.trim() : ''; };
    const name = g('name'), phone = latin(g('phone')).replace(/[\s\-().]/g, ''), email = g('email');
    bad('name', name.replace(/[^\p{L}]/gu, '').length < 2);
    bad('phone', !/^\+?\d{8,15}$/.test(phone));
    bad('email', email !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email));
    if (ok) Object.assign(st, { name, phone, email, msg: g('msg') });
    else { const f = $('.bad input', root); if (f) f.focus(); }
    return ok;
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  OV.esc = esc;
  OV.doneHTML = (title, text, rows) => {
    const ref = 'ORV-' + (10000 + Math.floor(Math.random() * 89999));
    return '<div class="done"><svg viewBox="0 0 84 84" fill="none" stroke="#ff5a2a" stroke-width="2"><circle cx="42" cy="42" r="38"/><path d="M27 43l10 10 20-22" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<div class="eyebrow" style="justify-content:center" data-i="dn_eyebrow"></div><h3 style="padding:0">' + title + '</h3><p class="mut">' + text + '</p><div class="ref">' + ref + '</div>' +
      (rows ? '<div class="sum" style="text-align:start;margin-bottom:16px">' + rows.map((r) => '<div><span>' + r[0] + '</span><b>' + r[1] + '</b></div>').join('') + '</div>' : '') +
      '<p class="demo" style="text-align:start" data-i="dn_note"></p><div class="acts" style="margin-top:16px"><button class="btn solid" data-close data-i="dn_close"></button></div></div>';
  };
  function wizard(cfg) {
    const st = cfg.state || {}; let i = 0;
    OV.sheet.open((el) => {
      const draw = () => {
        const s = cfg.steps[i], last = i === cfg.steps.length - 1;
        el.innerHTML = '<div class="eyebrow">' + t(cfg.eyebrow) + '</div><h3>' + cfg.title + '</h3>' + (cfg.sub ? '<p class="mut sm">' + cfg.sub + '</p>' : '') +
          '<div class="steps">' + cfg.steps.map((_, k) => '<i class="' + (k <= i ? 'on' : '') + '"></i>').join('') + '</div>' +
          '<div class="form">' + s.html(st) + '<p class="demo" data-i="demo_note"></p><div class="acts">' + (i ? '<button class="btn" data-back data-i="back"></button>' : '') +
          '<button class="btn solid" data-next>' + t(last ? cfg.cta : 'next') + '</button></div></div>';
        OV.apply(el); if (s.bind) s.bind(el, st);
        $('[data-next]', el).onclick = () => {
          if (s.check && !s.check(el, st)) return;
          if (last) { el.innerHTML = cfg.done(st); OV.apply(el); $('.box', sheet).scrollTop = 0; if (navigator.vibrate) navigator.vibrate(30); }
          else { i++; draw(); $('.box', sheet).scrollTop = 0; }
        };
        const b = $('[data-back]', el); if (b) b.onclick = () => { i--; draw(); };
      };
      draw();
    });
  }
  OV.wizard = wizard;
  OV.pick = (el, sel, cb) => $$(sel, el).forEach((o) => o.addEventListener('click', () => { $$(sel, el).forEach((x) => x.classList.remove('on')); o.classList.add('on'); cb(o.dataset.v, o); }));
  const days = () => {
    const out = [], f = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-AE-u-nu-latn' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    for (let k = 1; k <= 6; k++) { const d = new Date(); d.setDate(d.getDate() + k); out.push(f.format(d)); }
    return out;
  };
  const detailStep = (opt) => ({ html: () => OV.fieldsHTML(opt), bind: (el, st) => { for (const n of ['name', 'phone', 'email', 'msg']) { const e = $('[name=' + n + ']', el); if (e && st[n]) e.value = st[n]; } }, check: (el, st) => OV.readFields(el, st) });

  OV.flow = {
    reserve(car) {
      car = car || OV.CARS[0];
      wizard({
        eyebrow: 'rs_eyebrow', title: esc(OV.name(car)), sub: t('rs_sub'), cta: 'rs_cta', state: { dep: 25000 },
        steps: [
          { html: (st) => '<div class="flabel" data-i="rs_choose"></div><div class="opts">' + [10000, 25000, 50000].map((d) => '<button type="button" class="opt ' + (st.dep === d ? 'on' : '') + '" data-v="' + d + '"><span>' + OV.aed(d) + '</span><small>' + t(d === 10000 ? 'rs_h24' : d === 25000 ? 'rs_h72' : 'rs_h7') + '</small></button>').join('') + '</div><p class="mut sm" data-i="rs_refund"></p>',
            bind: (el, st) => OV.pick(el, '.opt', (v) => { st.dep = +v; }) },
          detailStep(),
          { html: (st) => '<div class="sum"><div><span>' + t('car') + '</span><b>' + esc(OV.name(car)) + ' ' + car.year + '</b></div><div><span>' + t('price') + '</span><b>' + OV.aed(car.price) + '</b></div><div><span>' + t('rs_dep') + '</span><b>' + OV.aed(st.dep) + '</b></div><div><span>' + t('rs_bal') + '</span><b>' + OV.aed(car.price - st.dep) + '</b></div><div><span>' + t('fm_name') + '</span><b>' + esc(st.name) + '</b></div><div><span>' + t('fm_phone') + '</span><b class="ltr">' + esc(st.phone) + '</b></div></div><p class="mut sm" data-i="rs_nopay"></p>' }
        ],
        done: (st) => OV.doneHTML(t('rs_done_t'), t('rs_done_p', { car: esc(OV.name(car)) }), [[t('rs_dep'), OV.aed(st.dep)], [t('fm_name'), esc(st.name)]])
      });
    },
    viewing(car) {
      const ds = days();
      wizard({
        eyebrow: 'vw_eyebrow', title: car ? esc(OV.name(car)) : t('vw_title'), sub: t('vw_sub'), cta: 'vw_cta', state: { where: 'gallery', day: ds[0], time: '18:00' },
        steps: [
          { html: (st) => '<div class="flabel" data-i="vw_where"></div><div class="opts" data-g="where">' + [['gallery', 'vw_gallery', 'vw_gallery_s'], ['home', 'vw_home', 'vw_home_s']].map((o) => '<button type="button" class="opt ' + (st.where === o[0] ? 'on' : '') + '" data-v="' + o[0] + '"><span>' + t(o[1]) + '</span><small>' + t(o[2]) + '</small></button>').join('') + '</div>' +
              '<div class="flabel" data-i="vw_day"></div><div class="opts" data-g="day">' + ds.map((d) => '<button type="button" class="opt ' + (st.day === d ? 'on' : '') + '" data-v="' + d + '">' + d + '</button>').join('') + '</div>' +
              '<div class="flabel" data-i="vw_time"></div><div class="opts" data-g="time">' + ['10:00', '12:00', '16:00', '18:00', '20:00', '21:30'].map((d) => '<button type="button" class="opt ltr ' + (st.time === d ? 'on' : '') + '" data-v="' + d + '">' + d + '</button>').join('') + '</div>',
            bind: (el, st) => { for (const g of ['where', 'day', 'time']) OV.pick(el, '[data-g=' + g + '] .opt', (v) => { st[g] = v; }); } },
          detailStep()
        ],
        done: (st) => OV.doneHTML(t('vw_done_t'), t('vw_done_p'), [[t('vw_when'), esc(st.day) + ' · <span class="ltr">' + st.time + '</span>'], [t('vw_where'), t(st.where === 'home' ? 'vw_home' : 'vw_gallery')], [t('fm_name'), esc(st.name)]])
      });
    },
    enquiry(car, ctx) {
      ctx = ctx || {};
      wizard({
        eyebrow: ctx.eyebrow || 'eq_eyebrow', title: ctx.title || (car ? esc(OV.name(car)) : t('eq_title')), sub: ctx.sub || t('eq_sub'), cta: 'eq_cta', state: { msg: ctx.msg || '' },
        steps: [detailStep({ msg: 1 })],
        done: (st) => OV.doneHTML(t('eq_done_t'), t('eq_done_p'), [[t('fm_name'), esc(st.name)]].concat(ctx.rows || []))
      });
    },
    wa(car, text) {
      const msg = text || (car ? t('wa_car', { car: OV.name(car) + ' ' + car.year }) : t('wa_gen'));
      OV.sheet.open((el) => {
        el.innerHTML = '<div class="eyebrow" data-i="whatsapp"></div><h3 data-i="wa_title"></h3><p class="mut sm" data-i="wa_sub"></p><div class="wa-bubble">' + esc(msg) + '</div><p class="demo">' + t('wa_note', { n: '<span class="ltr">' + OV.PHONE + '</span>' }) + '</p><div class="acts" style="margin-top:16px"><button class="btn solid" data-close data-i="dn_close"></button></div>';
      });
    }
  };

  // ----- engine sound (made in the browser, no audio files) -----
  const KINDS = {
    v8: { cyl: 8, idle: 850, max: 8200, det: [1, 0.5, 1.5, 2.01], g: [0.5, 0.55, 0.22, 0.12], w: ['sawtooth', 'square', 'sawtooth', 'triangle'], burble: 0.45 },
    v10: { cyl: 10, idle: 1000, max: 8700, det: [1, 0.5, 2, 2.5], g: [0.5, 0.35, 0.28, 0.16], w: ['sawtooth', 'sawtooth', 'sawtooth', 'triangle'], burble: 0.2 },
    v12: { cyl: 12, idle: 900, max: 9200, det: [1, 0.5, 2, 3.01], g: [0.48, 0.3, 0.3, 0.14], w: ['sawtooth', 'triangle', 'sawtooth', 'sawtooth'], burble: 0.1 },
    f6: { cyl: 6, idle: 900, max: 7600, det: [1, 0.5, 1.5, 2], g: [0.5, 0.45, 0.24, 0.14], w: ['sawtooth', 'square', 'triangle', 'sawtooth'], burble: 0.35 },
    ev: { cyl: 0, idle: 0, max: 18000, det: [1, 1.5, 2.02, 3], g: [0.4, 0.2, 0.12, 0.05], w: ['sine', 'sine', 'triangle', 'sine'], burble: 0 }
  };
  OV.Engine = class {
    constructor(kind) { this.k = KINDS[kind] || KINDS.v8; this.kind = kind; this.rpm = 0; this.th = 0; this.on = false; }
    start() {
      if (this.on) return true;
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      const c = this.c = new AC(), k = this.k;
      const out = this.out = c.createGain(); out.gain.value = 0;
      const comp = c.createDynamicsCompressor(); const an = this.an = c.createAnalyser(); an.fftSize = 64; an.smoothingTimeConstant = 0.6;
      out.connect(comp); comp.connect(c.destination); comp.connect(an);
      const lp = this.lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 400; lp.Q.value = 1.4;
      const sh = c.createWaveShaper(), cv = new Float32Array(512); for (let i = 0; i < 512; i++) { const x = i / 256 - 1; cv[i] = Math.tanh(x * 2.4); } sh.curve = cv;
      const pre = this.pre = c.createGain(); pre.gain.value = 0.8; pre.connect(sh); sh.connect(lp); lp.connect(out);
      this.os = k.det.map((d, i) => { const o = c.createOscillator(), g = c.createGain(); o.type = k.w[i]; g.gain.value = k.g[i]; o.connect(g); g.connect(pre); o.start(); return o; });
      const lfo = this.lfo = c.createOscillator(), lg = c.createGain(); lfo.type = 'sine'; lg.gain.value = k.burble * 0.5; lfo.connect(lg); lg.connect(pre.gain); lfo.start();
      const buf = c.createBuffer(1, c.sampleRate, c.sampleRate), ch = buf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
      const ns = c.createBufferSource(); ns.buffer = buf; ns.loop = true; const bp = this.bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 0.8; const ng = this.ng = c.createGain(); ng.gain.value = 0.02;
      ns.connect(bp); bp.connect(ng); ng.connect(out); ns.start();
      this.rpm = k.idle || 0; this.on = true; this._t = performance.now();
      const tick = () => { if (!this.on) return; this._r = requestAnimationFrame(tick); this._step(); };
      tick(); if (c.state === 'suspended') c.resume();
      return true;
    }
    _step() {
      const now = performance.now(), dt = Math.min(0.06, (now - this._t) / 1000); this._t = now;
      const k = this.k, c = this.c, tgt = k.idle + this.th * (k.max - k.idle);
      this.rpm += (tgt - this.rpm) * Math.min(1, dt * (tgt > this.rpm ? 2.6 : 1.5));
      const r = this.rpm / k.max, f = k.cyl ? this.rpm / 60 * k.cyl / 2 : 140 + this.rpm * 0.045, tt = c.currentTime;
      this.os.forEach((o, i) => o.frequency.setTargetAtTime(f * k.det[i], tt, 0.02));
      this.lfo.frequency.setTargetAtTime(Math.max(2, f / 4), tt, 0.05);
      this.lp.frequency.setTargetAtTime((k.cyl ? 260 : 900) + r * (2400 + 2600 * this.th), tt, 0.05);
      this.bp.frequency.setTargetAtTime(700 + r * 2600, tt, 0.05); this.ng.gain.setTargetAtTime(0.015 + 0.09 * this.th * r, tt, 0.05);
      this.out.gain.setTargetAtTime(k.cyl ? 0.13 + 0.2 * r : 0.02 + 0.22 * r, tt, 0.06);
      if (this.onTick) this.onTick(this.rpm, r);
    }
    throttle(v) { this.th = Math.max(0, Math.min(1, v)); }
    levels(n) { const out = []; if (!this.an) return out; const d = new Uint8Array(this.an.frequencyBinCount); this.an.getByteFrequencyData(d); for (let i = 0; i < n; i++) out.push(d[Math.floor(i * d.length * 0.7 / n)] / 255); return out; }
    stop() {
      if (!this.on) return; this.on = false; cancelAnimationFrame(this._r);
      const c = this.c; try { this.out.gain.setTargetAtTime(0, c.currentTime, 0.08); } catch (_) {}
      setTimeout(() => { try { c.close(); } catch (_) {} }, 400); if (this.onTick) this.onTick(0, 0);
    }
  };
  OV.cardHTML = (c) => {
    const st = c.status === 'new' ? '<span class="tag hot">' + t('st_new') + '</span>' : c.status === 'reserved' || c.status === 'wait' ? '<span class="tag">' + t(c.status === 'wait' ? 'st_wait' : 'st_res') + '</span>' : '<span class="tag"><i></i>' + t('st_show') + '</span>';
    return '<article class="card rv" data-id="' + c.id + '"><a class="cover" href="car?id=' + c.id + '" aria-label="' + esc(OV.name(c)) + '"></a><div class="ph"><div class="tags">' + st + '<span class="tag ltr">' + c.year + '</span></div>' +
      '<img src="' + OV.img(c) + '" alt="' + esc(OV.name(c)) + '" loading="lazy" width="1200" height="750"><img class="alt" src="' + OV.img(c, 'side') + '" alt="" loading="lazy" width="1200" height="750"></div>' +
      '<div class="bd"><div><div class="mk">' + esc(c.make) + '</div><h3>' + esc(c.model) + '</h3></div><div class="specs">' + (c.hp ? '<span><b class="ltr">' + OV.num(c.hp) + '</b> ' + t('u_hp') + '</span>' : '') + '<span><b class="ltr">' + c.s.toFixed(1) + '</b> ' + t('u_s') + '</span><span><b class="ltr">' + OV.num(c.km) + '</b> ' + t('u_km') + '</span><span>' + t('b_' + c.body) + '</span></div>' +
      '<div class="row"><div class="price">' + OV.aed(c.price) + '</div><button class="cmp" data-cmp="' + c.id + '"><i></i><span>' + t('compare') + '</span></button></div></div></article>';
  };
  // compare picks, kept for this tab only
  OV.cmp = {
    get() { try { return JSON.parse(sessionStorage.getItem('ov_cmp') || '[]').filter((i) => OV.car(i)).slice(0, 2); } catch (_) { return []; } },
    toggle(id) { let a = this.get(); if (a.includes(id)) a = a.filter((x) => x !== id); else { if (a.length >= 2) { OV.toast(t('cmp_max')); return a; } a.push(id); } sessionStorage.setItem('ov_cmp', JSON.stringify(a)); return a; }
  };
  setLang(lang, true);
  OV.scan(D);
  D.addEventListener('ov:lang', () => OV.scan(D));
})();
