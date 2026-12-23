// Leads into Oasis. Every enquiry (contact form, viewing, Home Match, shortlist) is posted to the agency's Oasis Lead hub web form
// (POST <oasis>/api/pub/leadhub/form?f=<token>), so it lands in the CRM as a lead with source, listing, budget and consent.
// The form link comes from OASIS_FORM below, or from the Team view's "Connect Oasis" box (saved in this browser).
// No link: the lead stays in this browser and WhatsApp is offered, as before. Link set but unreachable: the lead waits in an
// outbox and is sent again on the next visit or when the phone is back online. Each lead has one submission id, so a retry never
// makes a second lead in Oasis.
(function(){
window.OASIS_FORM = window.OASIS_FORM || ''; // e.g. https://app.itoasisgulf.com/api/pub/leadhub/form?f=lf_...
const jget = (k, d) => { try { const v = JSON.parse(store.get(k)); return v == null ? d : v; } catch(_) { return d; } };
const jput = (k, v) => store.set(k, JSON.stringify(v));
const FORM_RE = /^(https:\/\/[^/\s]+|http:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?)\/api\/pub\/leadhub\/form\?f=lf_[0-9a-f]{4,40}_[A-Za-z0-9_-]{20,60}$/;
const Oasis = window.Oasis = {
  form: () => { const v = store.get('sarab_oasis_form'); return v && FORM_RE.test(v) ? v : (FORM_RE.test(OASIS_FORM) ? OASIS_FORM : ''); },
  validForm: s => FORM_RE.test(String(s || '').trim()),
  setForm(s){ s = String(s || '').trim(); if (s && !FORM_RE.test(s)) return false; store.set('sarab_oasis_form', s); return true; },
  me: () => jget('sarab_me', {}),
  forgetMe(){ store.set('sarab_me', '{}'); }
};
// digits only; Arabic-Indic digits allowed
const digits = s => String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '');
Oasis.phoneOk = s => { const d = digits(s); return /^(?:00971|971|0)?5\d{8}$/.test(d) || (String(s).trim().startsWith('+') && d.length >= 9 && d.length <= 15); };
// one tidy form for Oasis: +9715XXXXXXXX for UAE mobiles, else + and the digits
Oasis.phoneNorm = s => { const d = digits(s); const m = /^(?:00971|971|0)?(5\d{8})$/.exec(d); if (m) return '+971' + m[1]; return '+' + d.replace(/^00/, ''); };

// first touch: campaign tags and where the visitor came from, kept for this visit
(function(){
  const q = new URLSearchParams(location.search), utm = {};
  ['source', 'medium', 'campaign', 'term', 'content'].forEach(k => { const v = q.get('utm_' + k); if (v) utm[k] = v.slice(0, 80); });
  try {
    if (!sessionStorage.getItem('sarab_touch')) sessionStorage.setItem('sarab_touch', JSON.stringify({utm, referrer: document.referrer.slice(0, 200), landing: location.pathname.split('/').pop() + location.search.slice(0, 120)}));
  } catch(_){}
})();
const touch = () => { try { return JSON.parse(sessionStorage.getItem('sarab_touch')) || {}; } catch(_) { return {}; } };
const sid = () => 'web_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);

// mark an event in the local list (Team view) with how far it got
function mark(id, patch){ const l = jget('sarab_events', []); const e = l.find(x => x.sid === id); if (e) { Object.assign(e, patch); jput('sarab_events', l); } }
async function post(item){
  const url = Oasis.form(); if (!url) return {state: 'local'};
  let r;
  try {
    r = await fetch(url, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(item.body), mode: 'cors', credentials: 'omit'});
  } catch(_) { return {state: 'queued'}; }
  let j = {}; try { j = await r.json(); } catch(_) {}
  if (r.ok) return {state: 'sent', no: j.no || ''};
  if (r.status === 400) return {state: 'refused', why: String(j.error || j.message || '').slice(0, 140)};
  if (r.status === 404) return {state: 'off'};
  return {state: 'queued'};
}
// Send one lead. Returns {state: sent|queued|local|refused|off, no}
Oasis.send = async function(kind, f){
  const tc = touch(), me = {name: f.name, phone: f.phone}; if (f.remember !== false) jput('sarab_me', me);
  const item = {sid: sid(), at: Date.now(), body: {
    submission_id: '', name: String(f.name).trim().slice(0, 80), phone: Oasis.phoneNorm(f.phone), email: String(f.email || '').trim().slice(0, 120),
    message: String(f.message || '').slice(0, 1500), interest: String(f.interest || '').slice(0, 200), value: f.value ? String(Math.round(f.value)) : undefined,
    lang: LANG, consent: !!f.consent, website: '', referrer: tc.referrer || '', landing: tc.landing || '', utm: tc.utm || {}
  }};
  item.body.submission_id = item.sid;
  logLead(kind, Object.assign({}, f.event || {}, {name: item.body.name.split(' ')[0], phone: item.body.phone.replace(/\d(?=\d{3})/g, '•')}), {sid: item.sid, oasis: 'sending'});
  const r = await post(item);
  if (r.state === 'queued') { const ob = jget('sarab_outbox', []); ob.push(item); jput('sarab_outbox', ob.slice(-30)); }
  mark(item.sid, {oasis: r.state, no: r.no || ''});
  return r;
};
// outbox: send again what could not go out
let flushing = false;
Oasis.flush = async function(){
  if (flushing || !Oasis.form()) return; flushing = true;
  try {
    const ob = jget('sarab_outbox', []), keep = [];
    for (const it of ob) { if (Date.now() - it.at > 14 * 864e5) { mark(it.sid, {oasis: 'expired'}); continue; }
      const r = await post(it); if (r.state === 'queued') keep.push(it); else mark(it.sid, {oasis: r.state, no: r.no || ''}); }
    jput('sarab_outbox', keep);
  } finally { flushing = false; }
};
Oasis.pending = () => jget('sarab_outbox', []).length;
addEventListener('online', () => Oasis.flush());
setTimeout(() => Oasis.flush(), 1500);

// The words the buyer sees after sending
Oasis.result = r => r.state === 'sent' ? tx('Sent to the Sarab team', 'تم الإرسال إلى فريق سراب') + (r.no ? ' · ' + r.no : '')
  : r.state === 'queued' ? tx('Saved. We could not reach our team just now, it will go as soon as you are online. Or send it on WhatsApp now.', 'تم الحفظ. لم نتمكن من الوصول إلى فريقنا الآن، وسيُرسل فور اتصالك. أو أرسله الآن على واتساب.')
  : r.state === 'refused' ? (r.why || tx('Please check your details', 'يرجى التحقق من بياناتك'))
  : r.state === 'off' ? tx('Online enquiries are paused. Please send it on WhatsApp.', 'الاستفسارات الإلكترونية متوقفة. يرجى الإرسال عبر واتساب.')
  : tx('Demo: kept on this phone only. Send it on WhatsApp to reach us.', 'تجريبي: محفوظ على هذا الجهاز فقط. أرسله على واتساب للوصول إلينا.');

// A small sheet that asks for name + mobile once (remembered on this phone), then sends.
// opts: {title, sub, kind, interest, message, value, event, wa}  -> resolves the send result or null if closed
Oasis.ask = function(opts){
  return new Promise(done => {
    const me = Oasis.me(), id = 'oSheet';
    { const old = document.getElementById(id); if (old) old.remove(); }
    const el = document.createElement('div'); el.id = id; el.className = 'osheet';
    el.innerHTML = `<div class="osh glass" role="dialog" aria-modal="true" aria-labelledby="oT">
      <button class="ox" type="button" aria-label="${tx('Close', 'إغلاق')}">×</button>
      <div class="eyebrow">${tx('Sarab team', 'فريق سراب')}</div><h3 id="oT">${esc(opts.title)}</h3>${opts.sub ? `<p class="muted small">${esc(opts.sub)}</p>` : ''}
      <p class="odemo small">${tx('Demo site: please use made-up details. Leads go to a public Oasis demo.', 'موقع تجريبي: يرجى استخدام بيانات وهمية. تذهب الطلبات إلى نسخة تجريبية عامة من أواسيس.')}</p>
      <form novalidate>
        <label class="field"><span>${t('c_name')}</span><input name="n" autocomplete="name" value="${esc(me.name || '')}"><span class="err"></span></label>
        <label class="field"><span>${t('c_phone')}</span><input name="p" type="tel" inputmode="tel" autocomplete="tel" placeholder="050 123 4567" value="${esc(me.phone || '')}"><span class="err"></span></label>
        <input name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
        <label class="ock"><input type="checkbox" name="c" checked> <span>${tx('Sarab Estates may contact me about this on WhatsApp, phone or email.', 'أوافق على تواصل سراب العقارية معي بشأن هذا عبر واتساب أو الهاتف أو البريد.')}</span></label>
        <button class="btn gold" type="submit" style="width:100%;justify-content:center">${tx('Send to the team', 'أرسل إلى الفريق')}</button>
        <p class="ores small" hidden></p>
        <a class="btn wa" target="_blank" rel="noopener" href="${opts.wa}" style="width:100%;justify-content:center;margin-top:10px">${tx('Or send on WhatsApp', 'أو أرسل عبر واتساب')}</a>
      </form></div>`;
    document.body.appendChild(el);
    const form = el.querySelector('form'), [nI, pI] = [form.n, form.p], errs = form.querySelectorAll('.err'), res = form.querySelector('.ores'), go = form.querySelector('[type=submit]');
    let out = null, busy = false;
    const close = () => { el.classList.remove('on'); setTimeout(() => el.remove(), 250); document.removeEventListener('keydown', key); done(out); };
    const key = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', key);
    el.querySelector('.ox').onclick = close; el.onclick = e => { if (e.target === el) close(); };
    [nI, pI].forEach((x, i) => x.addEventListener('input', () => { errs[i].textContent = ''; }));
    form.onsubmit = async e => {
      e.preventDefault(); if (busy) return;
      let ok = true;
      errs[0].textContent = nI.value.trim().length >= 2 ? '' : (ok = false, t('e_name'));
      errs[1].textContent = Oasis.phoneOk(pI.value) ? '' : (ok = false, t('e_phone'));
      if (!ok) { (errs[0].textContent ? nI : pI).focus(); return; }
      if (form.website.value) { close(); return; }
      busy = true; go.disabled = true; go.textContent = tx('Sending…', 'جارٍ الإرسال…');
      out = await Oasis.send(opts.kind, {name: nI.value, phone: pI.value, consent: form.c.checked, interest: opts.interest, message: opts.message, value: opts.value, event: opts.event});
      res.hidden = false; res.textContent = Oasis.result(out); res.className = 'ores small ' + out.state;
      if (out.state === 'refused') { busy = false; go.disabled = false; go.textContent = tx('Send to the team', 'أرسل إلى الفريق'); return; }
      go.textContent = out.state === 'sent' ? '✓ ' + tx('Sent', 'تم الإرسال') : '✓ ' + tx('Saved', 'تم الحفظ'); go.classList.add('done');
      if (out.state === 'sent') setTimeout(close, 2200);
    };
    requestAnimationFrame(() => { el.classList.add('on'); (me.name ? (me.phone ? go : pI) : nI).focus({preventScroll: true}); });
  });
};
})();
