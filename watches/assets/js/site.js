// Shared chrome: language, header, footer, page transitions, modal, forms, chat preview.
(function () {
  const S = window.DM_STR, W = window.DM_WATCHES, qs = new URLSearchParams(location.search);
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  let lang = qs.get('lang') || store.get('dm_lang') || 'en'; if (lang !== 'ar') lang = 'en';
  const DM = window.DM = { get lang() { return lang; }, W };
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  DM.$ = $; DM.$$ = $$;
  DM.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  DM.t = (k, v) => { let s = (S[lang] && S[lang][k]) ?? S.en[k] ?? k; if (v) for (const p in v) s = s.split('{' + p + '}').join(v[p]); return s; };
  DM.num = n => Number(n).toLocaleString('en-US');
  DM.money = n => `<span class="price"><small>AED</small>${DM.num(n)}</span>`;
  DM.byId = id => W.find(w => w.id === id);
  DM.name = w => w.brand + ' ' + w.model;

  const mark = '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="24" cy="24" r="22" stroke="#d6b26c" stroke-width="1.2"/><path d="M30 10a15 15 0 1 0 0 28 12 12 0 1 1 0-28Z" fill="#d6b26c"/><circle cx="31" cy="24" r="2.2" fill="#f4dfae"/><path d="M24 2v4M24 42v4M2 24h4M42 24h4" stroke="#d6b26c" stroke-width="1.2"/></svg>';
  DM.ic = {
    wa: '<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm0 2.4a10.6 10.6 0 1 1-5.5 19.7l-.4-.2-3.8 1 1-3.7-.3-.4A10.6 10.6 0 0 1 16 5.400Zm-4.300 5.300c-.3 0-.7 0-1 .4-.400.400-1.400 1.300-1.400 3.200s1.400 3.800 1.600 4c.2.300 2.700 4.300 6.700 5.900 3.300 1.300 4 1 4.700 1 .700-.100 2.300-1 2.600-1.900.300-.900.300-1.700.200-1.900l-.700-.400-2.400-1.200c-.300-.100-.600-.200-.800.200l-1.100 1.400c-.200.200-.400.300-.800.100a8.700 8.700 0 0 1-4.300-3.800c-.300-.600.300-.500.900-1.700.100-.200 0-.400 0-.600l-1.100-2.700c-.300-.700-.600-.600-.800-.600h-.700Z"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 3 4.500 6v5.500c0 4.600 3.100 8.200 7.500 9.500 4.400-1.300 7.500-4.900 7.500-9.500V6L12 3Z"/><path d="m8.500 12 2.500 2.500 4.500-5"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/></svg>'
  };

  // ----- language -----
  DM.apply = (root = document) => {
    $$('[data-i]', root).forEach(e => { const s = DM.t(e.dataset.i); if (s.indexOf('<') > -1) e.innerHTML = s; else e.textContent = s; });
    $$('[data-i-ph]', root).forEach(e => e.placeholder = DM.t(e.dataset.iPh));
    $$('[data-i-aria]', root).forEach(e => e.setAttribute('aria-label', DM.t(e.dataset.iAria)));
  };
  function setLang(l, first) {
    lang = l; store.set('dm_lang', l);
    document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    DM.apply(); const tk = document.body.dataset.title; if (tk) document.title = DM.t(tk) + ' | Dar Miqat (' + DM.t('demo') + ')';
    const b = $('.lang'); if (b) { b.textContent = l === 'ar' ? 'EN' : 'ع'; b.setAttribute('aria-label', l === 'ar' ? 'English' : 'العربية'); }
    if (!first) document.dispatchEvent(new CustomEvent('dm:lang'));
  }
  DM.setLang = setLang;

  // ----- chrome -----
  const page = document.body.dataset.page;
  const nav = [['collection', 'collection', 'nav_col'], ['atelier', 'atelier', 'nav_atl'], ['sell', 'sell', 'nav_sell'], ['concierge', 'concierge', 'nav_con']];
  document.body.insertAdjacentHTML('afterbegin', `
<div class="veil on" aria-hidden="true">${mark}</div>
<header class="hdr"><div class="in">
  <a class="logo" href="./" aria-label="Dar Miqat">${mark}<span>Dar Miqat<small data-i="tagline"></small></span></a>
  <nav class="nav" id="nav">${nav.map(n => `<a href="${n[1]}" class="${page === n[0] ? 'on' : ''}" data-i="${n[2]}"></a>`).join('')}</nav>
  <button class="lang" type="button"></button>
  <button class="burger" type="button" data-i-aria="menu" aria-expanded="false" aria-controls="nav"><i></i><i></i></button>
</div></header>`);
  document.body.insertAdjacentHTML('beforeend', `
<footer class="ftr"><div class="wrap">
  <div class="cols">
    <div><a class="logo" href="./">${mark}<span>Dar Miqat</span></a><p style="max-width:34ch;margin-top:12px" data-i="ft_about"></p></div>
    <div><h4 data-i="ft_explore"></h4>${nav.map(n => `<a href="${n[1]}" data-i="${n[2]}"></a>`).join('')}</div>
    <div><h4 data-i="ft_visit"></h4><p data-i="addr"></p><p data-i="hours"></p></div>
    <div><h4 data-i="ft_talk"></h4><p class="ltr">+971 4 000 0000</p><p>salon@darmiqat.example</p><a href="#" data-chat data-i="ft_wa"></a></div>
  </div>
  <div class="legal"><span><span data-i="ft_aff"></span> <span data-i="ft_demo"></span></span><a href="credits" data-i="ft_cred" style="text-decoration:underline"></a><span data-i="ft_by"></span></div>
</div></footer>
<button class="fab" type="button" data-chat data-i-aria="ft_wa">${DM.ic.wa}</button>
<div class="modal" id="modal" role="dialog" aria-modal="true"><div class="sheet"><button class="x" type="button" data-i-aria="close">×</button><div id="modalBody"></div></div></div>
<div class="toast" id="toast" role="status"></div>`);

  const hdr = $('.hdr'), veil = $('.veil');
  const onScroll = () => hdr.classList.toggle('solid', scrollY > 24 || page !== 'home');
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $('.lang').addEventListener('click', () => setLang(lang === 'ar' ? 'en' : 'ar'));
  const burger = $('.burger'), menu = on => { document.documentElement.classList.toggle('menu-open', on); burger.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : ''; };
  burger.addEventListener('click', () => menu(!document.documentElement.classList.contains('menu-open')));

  // page transitions
  const lift = () => { veil.classList.remove('on'); menu(false); };
  addEventListener('pageshow', () => requestAnimationFrame(() => setTimeout(lift, 60)));
  setTimeout(lift, 1500);
  document.addEventListener('click', e => {
    const chat = e.target.closest('[data-chat]'); if (chat) { e.preventDefault(); DM.openChat(DM.current || null); return; }
    const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const href = a.getAttribute('href'); if (!href || href[0] === '#' || /^(https?:|mailto:|tel:)/.test(href)) { if (href && href[0] === '#') menu(false); return; }
    const u = new URL(href, location.href);
    if (u.pathname === location.pathname && u.search === location.search) { menu(false); return; }
    e.preventDefault(); veil.classList.add('on'); setTimeout(() => { location.href = href; }, 380);
  });

  // reveal
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); if (e.target.dataset.count) count(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' }) : null;
  DM.reveal = (root = document) => $$('.rv:not(.in),[data-count]:not(.in)', root).forEach(e => io ? io.observe(e) : e.classList.add('in'));
  function count(el) { const to = +el.dataset.count, t0 = performance.now(); const f = n => { const k = Math.min(1, (n - t0) / 1600), v = Math.round(to * (1 - Math.pow(1 - k, 3))); el.textContent = DM.num(v) + (el.dataset.suf || ''); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }

  // toast
  let tt; DM.toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); };

  // ----- modal (the back button closes it) -----
  const modal = $('#modal'), mbody = $('#modalBody'); let pushed = false, lastFocus = null;
  DM.modal = html => {
    lastFocus = document.activeElement; mbody.innerHTML = html; DM.apply(mbody); modal.classList.add('on'); document.body.style.overflow = 'hidden'; modal.querySelector('.sheet').scrollTop = 0;
    if (!pushed) { history.pushState({ dmModal: 1 }, ''); pushed = true; }
    setTimeout(() => { const f = mbody.querySelector('input,select,textarea,button'); if (f && matchMedia('(min-width:861px)').matches) f.focus(); }, 80);
    return mbody;
  };
  const hide = () => { modal.classList.remove('on'); document.body.style.overflow = ''; clearTimeout(DM._chatT); if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) {} };
  DM.closeModal = () => { if (pushed) history.back(); else hide(); };
  addEventListener('popstate', () => { if (pushed) { pushed = false; hide(); } });
  modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('.x') || e.target.closest('[data-close]')) DM.closeModal(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (modal.classList.contains('on')) DM.closeModal(); else menu(false); } });

  // ----- forms: validate, then show a success screen. Nothing leaves the browser. -----
  const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  DM.fields = list => list.map(f => {
    if (f.row) return `<div class="f2">${DM.fields(f.row)}</div>`;
    const lab = `<span>${DM.t(f.l)}${f.req ? ' *' : ''}</span>`, a = `name="${f.n}" ${f.req ? 'data-req="1"' : ''} data-k="${f.k || f.t || 'text'}" data-l="${f.l}"`;
    let c;
    if (f.t === 'select') c = `<select ${a}>${f.ph ? `<option value="">${DM.t(f.ph)}</option>` : ''}${f.opts.map(o => `<option value="${DM.esc(DM.t(o))}">${DM.esc(DM.t(o))}</option>`).join('')}</select>`;
    else if (f.t === 'textarea') c = `<textarea ${a} maxlength="600" placeholder="${f.ph ? DM.esc(DM.t(f.ph)) : ''}"></textarea>`;
    else c = `<input ${a} type="${f.t || 'text'}" maxlength="${f.max || 80}" ${f.t === 'date' ? `min="${today()}"` : ''} ${f.t === 'tel' ? 'inputmode="tel" dir="ltr"' : ''} ${f.t === 'email' ? 'dir="ltr"' : ''} autocomplete="off" placeholder="${f.ph ? DM.esc(DM.t(f.ph)) : ''}">`;
    return `<label class="fld">${lab}${c}<em></em></label>`;
  }).join('');
  const check = el => {
    const v = el.value.trim(), k = el.dataset.k, req = el.dataset.req;
    if (!v) return req ? 'err_req' : '';
    if (k === 'name' && (v.length < 2 || !/\p{L}/u.test(v))) return 'err_name';
    if (k === 'tel') { const d = v.replace(/[\s\-().+]/g, ''); if (!/^\d{7,15}$/.test(d)) return 'err_phone'; }
    if (k === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'err_email';
    if (k === 'date' && v < today()) return 'err_date';
    return '';
  };
  DM.bindForm = (form, o) => {
    form.setAttribute('novalidate', '');
    const mark = el => { const e = check(el), f = el.closest('.fld'); f.classList.toggle('err', !!e); f.querySelector('em').textContent = e ? DM.t(e) : ''; return !e; };
    form.addEventListener('input', e => { if (e.target.closest('.fld.err')) mark(e.target); });
    form.addEventListener('focusout', e => { if (e.target.matches('input,select,textarea') && e.target.value.trim()) mark(e.target); });
    form.addEventListener('submit', e => {
      e.preventDefault(); if (form.dataset.busy) return;
      const els = $$('input,select,textarea', form), bad = els.filter(el => !mark(el));
      if (bad.length) { bad[0].focus(); bad[0].scrollIntoView({ block: 'center', behavior: 'smooth' }); DM.toast(DM.t('err_fix')); return; }
      form.dataset.busy = 1; const btn = form.querySelector('[type=submit]'); if (btn) btn.textContent = DM.t('sending');
      const rows = (o.extra ? o.extra() : []).concat(els.filter(el => el.value.trim()).map(el => [DM.t(el.dataset.l), el.value.trim()]));
      setTimeout(() => {
        const ref = 'DM-' + Math.random().toString(36).slice(2, 8).toUpperCase();
        const host = o.host || form;
        host.innerHTML = `<div class="done"><div class="seal">${DM.ic.check}</div><h3>${DM.t(o.okT)}</h3><p class="mu">${DM.t(o.okP)}</p>
          <div class="refno">${ref}</div><dl>${rows.map(r => `<dt>${DM.esc(r[0])}</dt><dd>${DM.esc(r[1])}</dd>`).join('')}</dl>
          <p class="demo-note">${DM.t('demo_sent')}</p><div style="margin-top:16px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap">${o.again ? `<button class="btn" type="button" data-again>${DM.t('again')}</button>` : `<button class="btn gold" type="button" data-close>${DM.t('done')}</button>`}<a class="btn" href="collection">${DM.t('nav_col')}</a></div></div>`;
        const ag = host.querySelector('[data-again]'); if (ag) ag.addEventListener('click', o.again);
        host.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); const sh = host.closest('.sheet'); if (sh) sh.scrollTop = 0;
      }, 700);
    });
  };
  const person = [{ row: [{ n: 'name', l: 'f_name', k: 'name', req: 1, ph: 'ph_name' }, { n: 'phone', l: 'f_phone', t: 'tel', req: 1, ph: 'ph_phone', max: 22 }] }];
  DM.person = person;
  const note = () => `<p class="demo-note">${DM.t('demo_note')}</p>`;
  DM.note = note;
  const sum = w => w ? `<div class="sumline"><span>${DM.esc(DM.name(w))}</span><b>AED ${DM.num(w.price)}</b></div>` : '';

  DM.openReserve = w => {
    const dep = Math.round(w.price * .1 / 100) * 100;
    const b = DM.modal(`<h3>${DM.t('rs_t')}</h3><p class="sub">${DM.t('rs_p')}</p>${sum(w)}
      <div class="sumline"><span>${DM.t('rs_dep')}</span><b>AED ${DM.num(dep)}</b></div>
      <form class="form" style="margin-top:14px">${DM.fields(person.concat([{ n: 'email', l: 'f_email', t: 'email', req: 1, ph: 'ph_email' }, { n: 'how', l: 'f_handover', t: 'select', opts: ['ho_1', 'ho_2', 'ho_3'] }]))}
      ${note()}<p class="mu" style="font-size:.82rem">${DM.t('rs_nocard')}</p><button class="btn gold block" type="submit">${DM.t('rs_go')}</button></form>`);
    DM.bindForm(b.querySelector('form'), { host: b, okT: 'rs_okT', okP: 'rs_okP', extra: () => [[DM.t('watch'), DM.name(w)], [DM.t('rs_dep'), 'AED ' + DM.num(dep)]] });
  };
  DM.openViewing = w => {
    const b = DM.modal(`<h3>${DM.t('vw_t')}</h3><p class="sub">${DM.t('vw_p')}</p>${sum(w)}
      <form class="form" style="margin-top:14px">${DM.fields(person.concat([{ row: [{ n: 'date', l: 'f_date', t: 'date', req: 1 }, { n: 'time', l: 'f_time', t: 'select', opts: ['tm_1', 'tm_2', 'tm_3', 'tm_4'] }] }, { n: 'where', l: 'f_where', t: 'select', opts: ['wh_1', 'wh_2', 'wh_3'] }]))}
      ${note()}<button class="btn gold block" type="submit">${DM.t('vw_go')}</button></form>`);
    DM.bindForm(b.querySelector('form'), { host: b, okT: 'vw_okT', okP: 'vw_okP', extra: () => w ? [[DM.t('watch'), DM.name(w)]] : [] });
  };

  // ----- WhatsApp concierge preview (scripted, nothing is sent) -----
  DM.openChat = w => {
    const b = DM.modal(`<h3>${DM.t('ch_t')}</h3><p class="sub">${DM.t('ch_p')}</p><div class="chat" id="chat" aria-live="polite"></div><div class="qr" id="qr"></div><p class="demo-note" style="margin-top:14px">${DM.t('ch_note')}</p>`);
    const chat = b.querySelector('#chat'), qr = b.querySelector('#qr');
    const add = (cls, html) => { const d = document.createElement('div'); d.className = 'm ' + cls; d.innerHTML = html; chat.appendChild(d); chat.scrollTop = chat.scrollHeight; return d; };
    const bot = (html, then) => { const d = add('bot', '<span class="typing"><i></i><i></i><i></i></span>'); DM._chatT = setTimeout(() => { if (!d.isConnected) return; d.innerHTML = html; chat.scrollTop = chat.scrollHeight; then && then(); }, 1100); };
    const nm = w ? DM.esc(DM.name(w)) : '';
    const replies = () => { qr.innerHTML = ['ch_q1', 'ch_q2', 'ch_q3'].map(k => `<button class="chip" type="button" data-q="${k}">${DM.t(k)}</button>`).join(''); };
    qr.addEventListener('click', e => {
      const q = e.target.closest('[data-q]'); if (!q) return; const k = q.dataset.q; qr.innerHTML = ''; add('me', DM.esc(DM.t(k)));
      if (k === 'ch_q1') bot(DM.t('ch_a1'), () => { qr.innerHTML = `<button class="btn gold sm" type="button" id="chv">${DM.t('vw_go')}</button>`; b.querySelector('#chv').addEventListener('click', () => DM.openViewing(w)); });
      else if (k === 'ch_q2') bot(DM.t('ch_a2'), () => { qr.innerHTML = `<a class="btn gold sm" href="sell">${DM.t('nav_sell')}</a>`; });
      else bot(DM.t('ch_a3'), replies);
    });
    add('me', w ? DM.t('ch_me_w', { w: nm }) : DM.esc(DM.t('ch_me')));
    bot(w ? DM.t('ch_hi_w', { w: nm, p: DM.num(w.price) }) : DM.t('ch_hi'), replies);
  };

  setLang(lang, true); DM.reveal();
  if ('fonts' in document) document.fonts.ready.then(() => document.documentElement.classList.add('fonts'));
})();
