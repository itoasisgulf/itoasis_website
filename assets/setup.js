// Oasis page: business picker and set-up receipt. Built by build_home.py
const SETUP={"en":{"biz":{"food":"Restaurant or café","shop":"Shop","salon":"Salon or spa","laundry":"Laundry","trade":"Trading company","office":"Office"},"sw":{"food":"Till, tables and kitchen screens","shop":"Till, barcodes and stock","salon":"Booking calendar, till and commission","laundry":"Garment tags, orders and drivers","trade":"Quotations, invoices and stock","office":"Invoices, accounts and customers"},"hw":{"food":"Till, kitchen and receipt printers","shop":"Till, scanner and label printer","salon":"Till and receipt printer","laundry":"Till, scanner and tag printer","trade":"Computers and label printer","office":"Computers and printers"}},"ar":{"biz":{"food":"مطعم أو مقهى","shop":"متجر","salon":"صالون أو سبا","laundry":"مغسلة","trade":"شركة تجارة","office":"مكتب"},"sw":{"food":"صندوق البيع والطاولات وشاشات المطبخ","shop":"صندوق البيع والباركود والمخزون","salon":"تقويم الحجوزات وصندوق البيع والعمولات","laundry":"بطاقات القطع والطلبات والسائقون","trade":"عروض الأسعار والفواتير والمخزون","office":"الفواتير والحسابات والعملاء"},"hw":{"food":"صندوق البيع وطابعات المطبخ والإيصالات","shop":"صندوق البيع والماسح وطابعة الملصقات","salon":"صندوق البيع وطابعة الإيصالات","laundry":"صندوق البيع والماسح وطابعة البطاقات","trade":"أجهزة الكمبيوتر وطابعة الملصقات","office":"أجهزة الكمبيوتر والطابعات"}}};
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const ar = document.documentElement.lang === 'ar', L = SETUP[ar ? 'ar' : 'en'];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const money = n => ar ? n.toLocaleString('en-US') + ' درهماً' : 'AED ' + n.toLocaleString('en-US');
  const W = ar ? { hi: 'مرحباً آي تي أويسس، نشاطي: ', need: 'أحتاج إلى:', sum: 'الأسعار المعلنة، السنة الأولى: ', vat: ' غير شامل الضريبة', free: 'مجاناً', freeD: 'مجاناً مع خطة ذكاء اصطناعي 12 شهراً', freeO: 'مجاناً مع خطة أوازيس السنوية', none: 'لست متأكداً؟ راسلنا وسننصحك.', only: 'عرض سعر', yr: '12 شهراً: ', ask: 'لست متأكداً مما أحتاجه. هل يمكنكم نصحي؟', askB: 'اسألنا على واتساب', plain: 'مرحباً آي تي أويسس، لدي سؤال عن خدماتكم.', more: n => n === 1 ? '+ بند واحد بعرض سعر' : n === 2 ? '+ بندان بعرض سعر' : `+ ${n} بنود بعرض سعر` }
    : { hi: 'Hi IT Oasis, I run: ', need: 'I need:', sum: 'Listed prices, first year: ', vat: ' plus VAT', free: 'Free', freeD: 'Free with AI on a 12-month plan', freeO: 'Free with your yearly Oasis plan', none: 'Not sure yet? Ask us and we will advise.', only: 'By quote', yr: '12 months: ', ask: 'I am not sure what I need yet. Can you advise?', askB: 'Ask us on WhatsApp', plain: 'Hi IT Oasis, I have a question about your services.', more: n => `+ ${n} item${n > 1 ? 's' : ''} to quote` };
  // What each kind of business usually starts with
  const START = { food: 'sw web hw net', shop: 'sw web hw net', salon: 'sw web ai hw', laundry: 'sw web hw', trade: 'sw web net it', office: 'web net it' };
  const mq = matchMedia('(max-width: 700px)');
  const wrap = $('.rc-wrap'), rc = $('#receipt'), box = Object.fromEntries($$('[data-item]').map(i => [i.dataset.item, i]));
  const webP = $('[data-p="web"]'), webD = $('[data-d="web"]'), webPrice = webP.innerHTML, webText = webD.textContent;
  const aiP = $('[data-p="ai"]'), aiPrice = aiP.innerHTML, sendT = $('#rcSendT'), sendText = sendT.innerHTML, PRICED = ['sw', 'web', 'ai'];
  const KEY = 'ito-setup', WA = 'https://wa.me/971552865557';
  // hand: items the visitor ticked or unticked, kept when the business or the language changes
  let biz = 'food', hand = {}, touched = false;

  function total() {
    const free = box.web.checked && (box.sw.checked || box.ai.checked), why = box.sw.checked ? W.freeO : W.freeD;
    webP.innerHTML = free ? `<s>${webPrice}</s> <b>${W.free}</b>` : webPrice;
    webD.textContent = free ? why : webText;
    aiP.innerHTML = aiPrice + (box.ai.checked ? `<small>${W.yr}${money(249 * 12)}</small>` : '');
    const n = (box.sw.checked ? 1999 : 0) + (box.web.checked && !free ? 999 : 0) + (box.ai.checked ? 249 * 12 : 0);
    const on = Object.keys(box).filter(k => box[k].checked), quotes = on.filter(k => !PRICED.includes(k)).length;
    $('#rcSum').textContent = n ? money(n) : on.length ? W.only : W.none;
    $('#rcMore').textContent = n && quotes ? W.more(quotes) : '';
    rc.classList.toggle('is-bare', !n); rc.classList.toggle('is-none', !on.length);
    if (on.length) sendT.innerHTML = sendText; else sendT.textContent = W.askB;
    const lines = on.map(k => {
      const row = box[k].closest('.rc__row'), p = k === 'web' && free ? why : (k === 'ai' ? aiP.firstElementChild : row.querySelector('.rc__price')).textContent.trim();
      return `- ${row.querySelector('b').textContent} (${p})`;
    });
    const text = [W.hi + L.biz[biz], ...(on.length ? [W.need, ...lines] : [W.ask]), ...(n ? [W.sum + money(n) + W.vat + (quotes ? ' ' + W.more(quotes) : '')] : [])].join('\n');
    // every WhatsApp button on the page carries the list once the visitor has used the receipt
    $$(`a[href^="${WA}"]`).forEach(a => { a.href = WA + '?text=' + encodeURIComponent(a.id === 'rcSend' || touched ? text : W.plain); });
    try { sessionStorage.setItem('ito-list', text); if (touched) sessionStorage.setItem(KEY, JSON.stringify({ biz, hand })); } catch (e) {}
  }

  function draw() {
    const start = START[biz].split(' ');
    $$('#bizPick input').forEach(r => { r.checked = r.value === biz; });
    Object.keys(box).forEach(k => { box[k].checked = k in hand ? hand[k] : start.includes(k); });
    $('[data-d="sw"]').textContent = L.sw[biz]; $('[data-d="hw"]').textContent = L.hw[biz];
    $('#rcBiz').textContent = L.biz[biz];
    total();
  }
  $$('#bizPick input').forEach(r => r.addEventListener('change', () => {
    biz = r.value; touched = true; draw();
    if (calm) { if (mq.matches) wrap.scrollIntoView(); return; }
    rc.classList.remove('is-print'); void rc.offsetWidth; rc.classList.add('is-print');
    if (mq.matches) wrap.scrollIntoView({ behavior: 'smooth' });
  }));
  rc.addEventListener('change', e => { hand[e.target.dataset.item] = e.target.checked; touched = true; total(); });
  rc.addEventListener('submit', e => e.preventDefault());

  // The phone bar steps aside only while the receipt's own WhatsApp button is on screen
  addEventListener('load', () => {
    total();
    const act = $('.act'); if (!act) return;
    new IntersectionObserver(es => act.classList.toggle('is-off', es[es.length - 1].isIntersecting)).observe($('#rcSend'));
  });

  // Start from what the visitor chose earlier. pageshow runs after the browser has put old form values back.
  const restore = () => {
    try { const o = JSON.parse(sessionStorage.getItem(KEY)); if (o && START[o.biz]) { biz = o.biz; hand = o.hand || {}; touched = true; } } catch (e) {}
    draw();
  };
  restore(); addEventListener('pageshow', restore);
})();
