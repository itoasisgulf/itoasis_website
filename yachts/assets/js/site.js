// Shared shell: language, header, footer, page transitions, WhatsApp button, forms.
(function () {
  const S = window.LZS, B = window.LZ.BRAND;
  let lang = 'en';
  try { lang = new URLSearchParams(location.search).get('lang') || localStorage.getItem('lz_lang') || 'en'; } catch (e) { }
  if (!S[lang]) lang = 'en';
  window.LANG = lang;
  window.T = (k, v) => {
    let s = (S[window.LANG] && S[window.LANG][k]); if (s == null) s = S.en[k]; if (s == null) s = k;
    if (v) for (const x in v) s = s.split('{' + x + '}').join(v[x]);
    return s;
  };
  const num = (n) => Number(n).toLocaleString('en-US');
  window.money = (n) => (window.LANG === 'ar' ? num(n) + ' درهم' : 'AED ' + num(n));
  window.yname = (y) => (window.LANG === 'ar' ? y.ar : y.name);
  window.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const MARK = '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="24" cy="24" r="22.5" stroke="#c9a45c"/><path d="M11 27h26l-4.5 6.5h-17z" fill="#c9a45c"/><path d="M23 9.5c5 3.6 8 8.600 9 14.500H23z" fill="#ecd7a4"/><path d="M21 13c-3.200 2.800-5.400 6.400-6.200 11H21z" fill="#c9a45c" opacity=".7"/><path d="M9 37.500c2.500-1.600 5-1.600 7.500 0s5 1.600 7.500 0 5-1.600 7.500 0 5 1.600 7.500 0" stroke="#ecd7a4" stroke-linecap="round"/></svg>';
  const WA = '<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16 3C8.800 3 3 8.800 3 16c0 2.300.6 4.500 1.700 6.400L3 29l6.800-1.700c1.900 1 4 1.600 6.200 1.600 7.200 0 13-5.800 13-13S23.200 3 16 3zm0 23.700c-2 0-3.900-.5-5.600-1.500l-.4-.2-4 1 1.100-3.900-.3-.4c-1.100-1.700-1.600-3.700-1.600-5.700C5.200 10 10 5.200 16 5.200S26.800 10 26.800 16 22 26.700 16 26.700zm5.900-8c-.3-.2-1.900-.9-2.200-1s-.5-.2-.7.200-.8 1-1 1.200-.4.2-.7.100c-1.900-.9-3.100-1.700-4.300-3.800-.3-.6.300-.5.900-1.700.1-.2 0-.4 0-.6l-1-2.400c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.100-.9.400-1.100 1.100-1.300 2.500-.6 4 .9 1.900 2.300 3.600 4 4.800 2.100 1.400 3.600 1.900 5.300 1.500.8-.2 1.900-.8 2.200-1.600.3-.8.3-1.400.2-1.600z"/></svg>';
  window.ICONS = {
    chef: '<path d="M7 11a4 4 0 1 1 2.500-7.100 4 4 0 0 1 5 0A4 4 0 1 1 17 11v6H7z"/><path d="M7 20h10"/>',
    jet: '<path d="M2 16c3 2 6 2 9 0s6-2 11 0"/><path d="M5 13l6-1 3-4h3l-2 4 5 1"/>',
    dj: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 4v3M4 12h3"/>',
    flower: '<circle cx="12" cy="9" r="2.200"/><path d="M12 6.800c0-3-3-3-3 0M14.200 9c3 0 3-3 0-3M12 11.200c0 3 3 3 3 0M9.800 9c-3 0-3 3 0 3M12 12v9M12 17c-2-2-4-2-5-1M12 15c2-2 4-2 5-1"/>',
    cam: '<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13.500" r="3.500"/><path d="M8 7l1.500-3h5L16 7"/>',
    drone: '<circle cx="5" cy="6" r="2.500"/><circle cx="19" cy="6" r="2.500"/><path d="M5 6h14M9 6v5h6V6M10 11l-2 6M14 11l2 6"/>',
    oud: '<ellipse cx="9" cy="15" rx="5" ry="6"/><path d="M12.500 10.500L20 3M18 3h3v3"/><circle cx="9" cy="15" r="1.500"/>',
    cake: '<path d="M4 20h16v-7H4zM4 16c2 1.500 4 1.500 6 0s4-1.500 6 0 2 1.500 4 0M12 13V9"/><path d="M12 5.500c1 1 1 2 0 2.500-1-.5-1-1.500 0-2.500z"/>',
    birthday: '<path d="M4 20h16v-7H4zM12 13V9"/><path d="M12 5.500c1 1 1 2 0 2.500-1-.5-1-1.500 0-2.500zM4 16c2 1.500 4 1.500 6 0s4-1.500 6 0 2 1.500 4 0"/>',
    proposal: '<circle cx="12" cy="15" r="6"/><path d="M9 6l3-3 3 3-3 3z"/>',
    corporate: '<rect x="4" y="8" width="16" height="12" rx="1.500"/><path d="M9 8V5h6v3M4 13h16"/>',
    sunset: '<path d="M3 17h18M6 20h12M12 4v3M4.500 9.500l2 2M19.500 9.500l-2 2"/><path d="M7 17a5 5 0 0 1 10 0"/>',
    family: '<circle cx="8" cy="8" r="2.500"/><circle cx="16" cy="9" r="2"/><path d="M3.500 19c0-3.500 2-5.500 4.500-5.500s4.500 2 4.500 5.500M13.500 19c0-2.500 1-4.500 2.500-4.500s4 1 4 4.500"/>',
    wedding: '<circle cx="9" cy="14" r="5"/><circle cx="15" cy="14" r="5"/><path d="M12 5l1.500-2M12 5l-1.500-2"/>',
    check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  };
  window.icon = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${window.ICONS[n] || ''}</svg>`;
  window.MARK = MARK;

  function apply(root) {
    (root || document).querySelectorAll('[data-i]').forEach((e) => { e.innerHTML = window.T(e.dataset.i); });
    (root || document).querySelectorAll('[data-ip]').forEach((e) => { e.placeholder = window.T(e.dataset.ip); });
    (root || document).querySelectorAll('[data-ia]').forEach((e) => { e.setAttribute('aria-label', window.T(e.dataset.ia)); });
    const tk = document.body.dataset.title; if (tk) document.title = window.T(tk).replace(/<[^>]+>/g, '') + ' | ' + B.name + ' (demo)';
  }
  window.applyI18n = apply;
  function setLang(l, silent) {
    window.LANG = l; try { localStorage.setItem('lz_lang', l); } catch (e) { }
    document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    apply();
    document.querySelectorAll('.wa').forEach((a) => { a.href = waLink(); });
    if (!silent) document.dispatchEvent(new CustomEvent('lz:lang'));
  }
  const waLink = (text) => `https://wa.me/${B.wa}?text=${encodeURIComponent(text || window.T('wa_text'))}`;
  window.waLink = waLink;

  // ---- shell
  const page = document.body.dataset.page;
  const links = [['./', 'n_home', 'home'], ['fleet', 'n_fleet', 'fleet'], ['view', 'n_3d', 'view'], ['./#occasions', 'n_occ', 'occ'], ['sale', 'n_sale', 'sale'], ['concierge', 'n_plan', 'concierge']];
  const hdr = document.createElement('header'); hdr.className = 'hdr';
  hdr.innerHTML = `<div class="wrap"><a class="logo" href="./" data-ia="n_home">${MARK}<span><span data-i="brand"></span><small data-i="brand_sub"></small></span></a>
    <nav class="nav">${links.map(([h, k, p]) => `<a href="${h}" class="${p === page ? 'on' : ''}" data-i="${k}"></a>`).join('')}</nav>
    <button class="lang" type="button" data-ia="lang_aria"></button>
    <a class="btn gold sm hbook" href="book" data-i="n_book"></a>
    <button class="burger" type="button" data-ia="menu"><i></i><i></i></button></div>`;
  document.body.prepend(hdr);
  const ftr = document.createElement('footer'); ftr.className = 'ftr';
  ftr.innerHTML = `<div class="wrap"><div class="g">
    <div><a class="logo" href="./">${MARK}<span><span data-i="brand"></span><small data-i="brand_sub"></small></span></a><p style="margin-top:16px;max-width:34ch" data-i="f_about"></p></div>
    <div><h4 data-i="f_explore"></h4><a href="fleet" data-i="n_fleet"></a><a href="view" data-i="n_3d"></a><a href="book" data-i="n_book"></a><a href="sale" data-i="n_sale"></a></div>
    <div><h4 data-i="f_service"></h4><a href="./#occasions" data-i="n_occ"></a><a href="concierge" data-i="n_plan"></a><a href="./#routes" data-i="f_routes"></a></div>
    <div><h4 data-i="f_contact"></h4><a href="tel:+97140000000"><span class="ltr">${B.phone}</span></a><a href="mailto:${B.email}"><span class="ltr">${B.email}</span></a><span data-i="f_addr"></span></div>
  </div><div class="legal"><span><span data-i="ft_aff"></span> <span data-i="f_demo"></span></span><span><a href="credits" data-i="cr_t"></a> · <span data-i="f_rights"></span></span></div></div>`;
  document.body.append(ftr);
  const wa = document.createElement('a'); wa.className = 'wa'; wa.target = '_blank'; wa.rel = 'noopener'; wa.href = waLink();
  wa.innerHTML = WA + '<span data-i="wa_btn"></span>'; wa.setAttribute('data-ia', 'wa_btn'); document.body.append(wa);
  let cur = document.querySelector('.curtain');
  if (!cur) { cur = document.createElement('div'); cur.className = 'curtain'; document.body.append(cur); }
  cur.innerHTML = MARK;

  const lb = hdr.querySelector('.lang');
  const paintLang = () => { lb.textContent = window.LANG === 'ar' ? 'EN' : 'عربي'; };
  lb.addEventListener('click', () => { setLang(window.LANG === 'ar' ? 'en' : 'ar'); paintLang(); });
  hdr.querySelector('.burger').addEventListener('click', () => document.body.classList.toggle('menu-open'));
  hdr.querySelector('.nav').addEventListener('click', (e) => { if (e.target.closest('a')) document.body.classList.remove('menu-open'); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.body.classList.remove('menu-open'); });
  const solid = () => hdr.classList.toggle('solid', window.scrollY > 24 || document.body.dataset.solid === '1');
  window.addEventListener('scroll', solid, { passive: true }); solid();

  setLang(lang, true); paintLang();

  // page transitions
  const lift = () => { cur.classList.remove('boot', 'on'); cur.classList.add('out'); };
  // speed marks: the first picture counts once it is decoded and the curtain is gone
  const open = new Promise((r) => { cur.addEventListener('transitionend', (e) => { if (e.target === cur) r(); }); setTimeout(r, 900); });
  setTimeout(lift, 40);
  window.picReady = () => open.then(() => new Promise((r) => requestAnimationFrame(r))).then(() => { if (!performance.getEntriesByName('picture-ready').length) performance.mark('picture-ready'); });
  const pic = document.querySelector('img[data-pic]'); if (pic) pic.decode().then(window.picReady).catch(() => 0);
  window.addEventListener('pageshow', (e) => { if (e.persisted) lift(); });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const href = a.getAttribute('href'); if (!href || href[0] === '#' || /^(https?:|mailto:|tel:)/.test(href)) return;
    const u = new URL(href, location.href);
    if (u.pathname === location.pathname && u.search === location.search) { if (u.hash) { const t = document.querySelector(u.hash); if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth' }); history.replaceState(null, '', u.hash); } } return; }
    e.preventDefault();
    cur.classList.remove('out', 'boot'); void cur.offsetWidth; cur.classList.add('on');
    setTimeout(() => { location.href = u.href; }, 520);
  });

  // arriving at a part of the page from another page: hold it in place while the page above is still loading, until the visitor moves
  const spot = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  if (spot && 'ResizeObserver' in window) {
    const hold = () => spot.scrollIntoView({ behavior: 'instant', block: 'start' });
    const ro = new ResizeObserver(hold), free = () => { ro.disconnect(); removeEventListener('load', hold); };
    ro.observe(document.body); addEventListener('load', hold);
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((n) => addEventListener(n, free, { once: true, passive: true }));
    setTimeout(free, 6000);
  }

  // reveal on scroll
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }) : null;
  window.reveal = (root) => (root || document).querySelectorAll('.rv:not(.in)').forEach((e) => (io ? io.observe(e) : e.classList.add('in')));
  window.reveal();

  // count up
  document.querySelectorAll('[data-count]').forEach((e) => {
    const to = +e.dataset.count; let done = false;
    const run = () => { if (done) return; done = true; const t0 = performance.now(); const f = (n) => { const k = Math.min(1, (n - t0) / 1400), v = Math.round(to * (1 - Math.pow(1 - k, 3))); e.textContent = v + (e.dataset.suf || ''); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
    if (io) new IntersectionObserver((en, o) => { if (en[0].isIntersecting) { run(); o.disconnect(); } }).observe(e); else run();
  });

  // forms: checks only, nothing is sent anywhere
  window.checkForm = (form) => {
    let ok = true, first = null;
    form.querySelectorAll('[data-v]').forEach((f) => {
      const v = f.value.trim(), kind = f.dataset.v, req = f.hasAttribute('data-req'); let msg = '';
      if (!v) { if (req) msg = window.T('e_req'); }
      else if (kind === 'name' && v.replace(/[^\p{L}]/gu, '').length < 2) msg = window.T('e_name');
      else if (kind === 'phone' && (v.replace(/\D/g, '').length < 7 || v.replace(/\D/g, '').length > 15 || /[^\d+\s()-]/.test(v))) msg = window.T('e_phone');
      else if (kind === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = window.T('e_email');
      const box = f.closest('.inp'); if (box) { box.classList.toggle('bad', !!msg); const sm = box.querySelector('small'); if (sm) sm.textContent = msg; }
      if (msg) { ok = false; first = first || f; }
    });
    if (first) { first.focus({ preventScroll: true }); first.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    return ok;
  };
  document.addEventListener('input', (e) => { const b = e.target.closest && e.target.closest('.inp.bad'); if (b) { b.classList.remove('bad'); const sm = b.querySelector('small'); if (sm) sm.textContent = ''; } });
  window.inp = (name, key, kind, req, type, extra) => `<label class="inp ${extra || ''}"><span>${window.T(key)}${req ? ' *' : ''}</span><input name="${name}" type="${type || 'text'}" data-v="${kind}" ${req ? 'data-req' : ''} ${kind === 'phone' || kind === 'email' ? 'dir="ltr"' : ''} maxlength="80" autocomplete="off" placeholder="${window.T(key + '_ph')}"><small></small></label>`;
  window.demoNote = () => `<p class="demo-note">${window.T('demo_note')}</p>`;
})();
