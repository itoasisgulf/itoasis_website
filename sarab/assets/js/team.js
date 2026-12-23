// Team view: what the agency sees. Events come from this browser only; samples fill an empty demo.
(function(){
const el = document.getElementById('tmain');
const H = 3600e3, now = Date.now();
const SAMPLE = [
  {type:'view', at:now - .3 * H, data:{id:'SR-1042', when:tx('Sat 10:00', 'السبت 10:00'), mode:t('vw_vid'), name:'Omar'}, sample:1, no:'LH-2026-00085'},
  {type:'match', at:now - 1.2 * H, data:{ans:{budget:'c', who:'fam', vibe:'green', goal:'live'}, top:['SR-1117','SR-1090','SR-1071'], best:91, name:'Priya'}, sample:1, no:'LH-2026-00082'},
  {type:'share', at:now - 2.5 * H, data:{ids:['SR-1063','SR-1110'], name:'Alexei'}, sample:1, no:'LH-2026-00079'},
  {type:'save', at:now - 3.1 * H, data:{id:'SR-1078'}, sample:1},
  {type:'form', at:now - 5 * H, data:{name:'Fatima', intent:'buy', area:'palm', phone:'•••••••4567'}, sample:1, no:'LH-2026-00073'},
  {type:'match', at:now - 26 * H, data:{ans:{budget:'a', who:'me', vibe:'value', goal:'rent'}, top:['SR-1084'], best:68, name:'Chen'}, sample:1, no:'LH-2026-00070'}
];
const BUD = {a:'q2a', b:'q2b', c:'q2c', d:'q2d', e:'q2e'}, WHO = {me:'q3a', two:'q3b', fam:'q3c'}, VIB = {beach:'q4a', city:'q4b', green:'q4c', value:'q4d'};
const nm = id => { const p = LISTINGS.find(x => x.id === id); return p ? id + ' ' + tx(p.bld, p.bldAr) : id; };
function heat(e){
  if (e.type === 'view' || e.type === 'form' || e.type === 'share' || e.type === 'plan') return 'hot';
  if (e.type === 'match') return e.data.best >= 80 ? 'hot' : 'warm';
  return 'warm';
}
function what(e){
  const d = e.data, who = d.name ? '<b>' + esc(d.name) + '</b> · ' : '';
  if (e.type === 'view') return who + t('ev_view') + ' · ' + nm(d.id) + ' · ' + esc(d.when || '') + ' · ' + esc(d.mode || '');
  if (e.type === 'match') return who + t('ev_match') + ' · ' + [BUD[d.ans.budget], WHO[d.ans.who], VIB[d.ans.vibe]].filter(Boolean).map(t).join(', ') + ' · ' + tx('best', 'الأفضل') + ' ' + nm(d.top[0]) + ' ' + d.best + '%';
  if (e.type === 'plan') return who + tx('Asked for the floor plan', 'طلب المخطط') + ' · ' + nm(d.id) + ' · ' + tx('Type', 'النوع') + ' ' + esc(d.code || '');
  if (e.type === 'save') return who + t('ev_save') + ' · ' + nm(d.id);
  if (e.type === 'share') return who + t('ev_share') + ' · ' + d.ids.map(nm).join(', ');
  if (e.type === 'form') { const a = areaById(d.area); return who + t('ev_form') + ' · ' + esc(d.intent || '') + (a ? ' · ' + tx(a.en, a.ar) : '') + (d.phone ? ' · ' + esc(d.phone) : ''); }
  return e.type;
}
const ago = at => { const m = Math.round((Date.now() - at) / 60000); return m < 1 ? tx('just now', 'الآن') : m < 60 ? m + ' ' + t('min') : m < 1440 ? Math.round(m / 60) + tx(' h', ' س') : Math.round(m / 1440) + tx(' d', ' ي'); };
// where a lead went: into Oasis (with its lead number), waiting to send, or this device only
function badge(e){
  if (e.sample) return !e.no ? '' : ` <span class="ob in">${tx('In Oasis', 'في أواسيس')} · ${e.no}</span>`;
  if (!e.oasis) return '';
  const m = {sent: ['in', tx('In Oasis', 'في أواسيس') + (e.no ? ' · ' + esc(e.no) : '')], queued: ['wait', tx('Waiting to send', 'بانتظار الإرسال')], sending: ['wait', tx('Waiting to send', 'بانتظار الإرسال')],
    local: ['dev', tx('This device only', 'على هذا الجهاز فقط')], refused: ['bad', tx('Refused by Oasis', 'رفضه أواسيس')], off: ['bad', tx('Oasis form switched off', 'نموذج أواسيس متوقف')], expired: ['bad', tx('Not sent, too old', 'لم يُرسل، قديم')]}[e.oasis];
  return m ? ` <span class="ob ${m[0]}">${m[1]}</span>` : '';
}
// Connect Oasis: paste the web form link from Oasis > Lead hub > Forms. Saved in this browser.
function connectBox(){
  let box = document.getElementById('oConn');
  if (!box) { box = document.createElement('div'); box.id = 'oConn'; box.className = 'glass oconn'; el.after(box); }
  const cur = Oasis.form();
  box.innerHTML = `<div class="eyebrow">Oasis CRM</div><h3>${cur ? '✓ ' + tx('Leads go straight into Oasis', 'العملاء يصلون مباشرة إلى أواسيس') : tx('Connect Oasis', 'اربط أواسيس')}</h3>
    <p class="muted small">${tx('Every enquiry, viewing, Home Match and shortlist from this site becomes a lead in Oasis, with the listing, budget, campaign and consent. Paste the web form link from Oasis > Lead hub > Forms.', 'كل استفسار ومعاينة وتوافق منزل وقائمة من هذا الموقع يصبح عميلاً محتملاً في أواسيس، مع العقار والميزانية والحملة والموافقة. الصق رابط نموذج الويب من أواسيس > مركز العملاء > النماذج.')}</p>
    <div class="orow"><input id="oUrl" dir="ltr" placeholder="https://app.itoasisgulf.com/api/pub/leadhub/form?f=lf_..." value="${esc(store.get('sarab_oasis_form') || '')}"><button class="btn gold sm" id="oSave">${tx('Save', 'حفظ')}</button></div>
    <p class="err small" id="oErr"></p>
    <p class="muted small">${cur ? tx('Connected to', 'متصل بـ') + ' <b dir="ltr">' + esc(cur.split('/api/')[0]) + '</b>' : tx('Not connected: leads stay on this device and go by WhatsApp.', 'غير متصل: يبقى العملاء على هذا الجهاز ويُرسلون عبر واتساب.')}</p>`;
  box.querySelector('#oSave').onclick = () => {
    const v = box.querySelector('#oUrl').value.trim();
    if (!Oasis.setForm(v)) { box.querySelector('#oErr').textContent = tx('That is not an Oasis web form link. It looks like https://your-oasis/api/pub/leadhub/form?f=lf_...', 'هذا ليس رابط نموذج أواسيس. يبدو هكذا https://your-oasis/api/pub/leadhub/form?f=lf_...'); return; }
    toast(v ? tx('Oasis connected', 'تم ربط أواسيس') : tx('Oasis disconnected', 'تم فصل أواسيس')); Oasis.flush().then(render); render();
  };
}
function render(){
  const mine = readLeads(), all = mine.concat(SAMPLE).sort((a, b) => b.at - a.at);
  const day = all.filter(e => Date.now() - e.at < 24 * H);
  const k = [[day.length, 'ag_k1'], [all.filter(e => e.type === 'view').length, 'ag_k2'], [all.filter(e => e.type === 'match').length, 'ag_k3'], [all.filter(e => e.type === 'save').length + Saved.list().length * 0, 'ag_k4']];
  el.innerHTML = `<div class="kpis">${k.map(x => `<div class="kpi"><b>${x[0]}</b><span>${t(x[1])}</span></div>`).join('')}</div>
    <div class="glass">${all.map(e => { const h = heat(e); return `<div class="lead"><span class="heat ${h}">${t(h === 'hot' ? 'ag_hot' : h === 'warm' ? 'ag_warm' : 'ag_info')}</span>
      <div>${what(e)}${e.sample ? ` <span class="chip" style="font-size:.62rem;padding:.15em .5em">${t('ag_sample')}</span>` : ''}${badge(e)}</div><div class="w">${ago(e.at)}</div></div>`; }).join('')}</div>
    <p style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap"><button class="btn sm" id="tClear">${t('ag_clear')}</button>${Oasis.pending() ? `<button class="btn sm" id="tRetry">${tx('Send waiting leads now', 'أرسل العملاء المنتظرين الآن')} (${Oasis.pending()})</button>` : ''}</p>`;
  document.getElementById('tClear').onclick = () => { store.set('sarab_events', '[]'); store.set('sarab_outbox', '[]'); render(); };
  const rb = document.getElementById('tRetry'); if (rb) rb.onclick = async () => { rb.disabled = true; await Oasis.flush(); render(); };
  connectBox();
}
render();
})();
