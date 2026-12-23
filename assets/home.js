// Home page: business picker, set-up receipt, example chat, product tabs. Built by build_home.py
const HOME={"en":{"biz":{"food":"Restaurant or café","shop":"Shop","salon":"Salon or spa","laundry":"Laundry","trade":"Trading company","office":"Office"},"sw":{"food":"Till, tables and kitchen screens","shop":"Till, barcodes and stock","salon":"Booking calendar, till and commission","laundry":"Garment tags, orders and drivers","trade":"Quotations, stock and cheques","office":"Invoices, accounts and customers"},"hw":{"food":"Till, kitchen and receipt printers","shop":"Till, scanner and label printer","salon":"Till and receipt printer","laundry":"Till, scanner and tag printer","trade":"Computers and label printer","office":"Computers and printers"},"ph":{"food":"Our own software runs the counter, the kitchen and the books.","shop":"Our own software runs the counter, the stock and the books.","salon":"Our own software runs the bookings, the till and the books.","laundry":"Our own software runs the orders, the drivers and the books.","trade":"Our own software runs the quotations, the stock and the books.","office":"Our own software runs the invoices, the customers and the books."},"pm":{"food":["/restaurant-pos-software","See it for restaurants"],"shop":["/retail-pos-software","See it for shops"],"salon":["/salon-software","See it for salons"],"laundry":["/laundry-software","See it for laundries"],"trade":["/trading-erp-software","See it for trading companies"],"office":["/oasis-business-suite","See everything it does"]},"chat":{"food":["Hi, do you have a table for 4 tonight at 8?","Yes, 8:00 pm is free for 4. Inside or terrace?","Terrace please. Name is Omar.","Booked: Omar, 4 people, terrace, 8:00 pm. See you tonight."],"shop":["Do you have the black school shoes in size 34?","Yes, 3 pairs left. Shall I hold one for you?","Yes, I will come at 6.","Held for you until closing time today. See you at 6."],"salon":["Can I get a haircut and colour on Friday?","Friday has 2:00 pm and 5:30 pm free. Which one suits you?","5:30, with Maya if possible.","Booked: Friday 5:30 pm with Maya, haircut and colour."],"laundry":["Can you pick up 6 shirts tomorrow?","Yes. Morning 9 to 11, or evening 5 to 7?","Evening.","Pickup booked for tomorrow, 5 to 7 pm, 6 shirts."],"trade":["Do you have 200 boxes of A4 paper?","Yes, in stock. Which emirate should we deliver to?","Sharjah, this week.","Order request saved: 200 boxes, Sharjah, this week. Our sales team will confirm the price."],"office":["Can I meet someone about my company accounts?","Yes. Wednesday 11:00 am or Thursday 3:00 pm?","Thursday.","Booked: Thursday, 3:00 pm at our office."]}},"ar":{"biz":{"food":"مطعم أو مقهى","shop":"متجر","salon":"صالون أو سبا","laundry":"مغسلة","trade":"شركة تجارة","office":"مكتب"},"sw":{"food":"صندوق البيع والطاولات وشاشات المطبخ","shop":"صندوق البيع والباركود والمخزون","salon":"تقويم الحجوزات وصندوق البيع والعمولات","laundry":"بطاقات القطع والطلبات والسائقون","trade":"عروض الأسعار والمخزون والشيكات","office":"الفواتير والحسابات والعملاء"},"hw":{"food":"صندوق البيع وطابعات المطبخ والإيصالات","shop":"صندوق البيع والماسح وطابعة الملصقات","salon":"صندوق البيع وطابعة الإيصالات","laundry":"صندوق البيع والماسح وطابعة البطاقات","trade":"أجهزة الكمبيوتر وطابعة الملصقات","office":"أجهزة الكمبيوتر والطابعات"},"ph":{"food":"برنامجنا يدير الكاونتر والمطبخ والحسابات.","shop":"برنامجنا يدير الكاونتر والمخزون والحسابات.","salon":"برنامجنا يدير الحجوزات وصندوق البيع والحسابات.","laundry":"برنامجنا يدير الطلبات والسائقين والحسابات.","trade":"برنامجنا يدير عروض الأسعار والمخزون والحسابات.","office":"برنامجنا يدير الفواتير والعملاء والحسابات."},"pm":{"food":["/ar/restaurant-pos-software","شاهده للمطاعم"],"shop":["/ar/retail-pos-software","شاهده للمتاجر"],"salon":["/ar/salon-software","شاهده للصالونات"],"laundry":["/ar/laundry-software","شاهده للمغاسل"],"trade":["/ar/trading-erp-software","شاهده لشركات التجارة"],"office":["/ar/oasis-business-suite","شاهد كل ما يقدمه"]},"chat":{"food":["مرحباً، هل لديكم طاولة لأربعة أشخاص الليلة الساعة 8؟","نعم، الساعة 8:00 مساءً متاحة لأربعة أشخاص. في الداخل أم على التراس؟","على التراس. الاسم عمر.","تم الحجز: عمر، 4 أشخاص، التراس، 8:00 مساءً. نراكم الليلة."],"shop":["هل لديكم الحذاء المدرسي الأسود مقاس 34؟","نعم، بقي 3 أزواج. هل أحجز لك واحداً؟","نعم، سآتي الساعة 6.","حجزناه لك حتى موعد الإغلاق اليوم. نراك الساعة 6."],"salon":["هل يمكنني حجز قص وصبغ شعر يوم الجمعة؟","يوم الجمعة متاح الساعة 2:00 و5:30 مساءً. أيهما يناسبك؟","5:30، مع مايا إن أمكن.","تم الحجز: الجمعة 5:30 مساءً مع مايا، قص وصبغ."],"laundry":["هل يمكنكم استلام 6 قمصان غداً؟","نعم. صباحاً من 9 إلى 11، أم مساءً من 5 إلى 7؟","مساءً.","تم حجز الاستلام غداً من 5 إلى 7 مساءً، 6 قمصان."],"trade":["هل لديكم 200 صندوق ورق A4؟","نعم، متوفر. إلى أي إمارة نوصل الطلب؟","الشارقة، هذا الأسبوع.","حفظنا طلبك: 200 صندوق، الشارقة، هذا الأسبوع. سيؤكد فريق المبيعات السعر."],"office":["هل يمكنني مقابلة أحد بخصوص حسابات شركتي؟","نعم. الأربعاء 11:00 صباحاً أم الخميس 3:00 مساءً؟","الخميس.","تم الحجز: الخميس، 3:00 مساءً في مكتبنا."]}}};
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const ar = document.documentElement.lang === 'ar', L = HOME[ar ? 'ar' : 'en'];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const money = n => ar ? n.toLocaleString('en-US') + ' درهماً' : 'AED ' + n.toLocaleString('en-US');
  const W = ar ? { hi: 'مرحباً آي تي أويسس، نشاطي: ', need: 'أحتاج إلى:', sum: 'الأسعار المعلنة، السنة الأولى: ', vat: ' غير شامل الضريبة', free: 'مجاناً', freeD: 'مجاناً مع خطة ذكاء اصطناعي 12 شهراً', none: 'لست متأكداً؟ راسلنا وسننصحك.', only: 'عرض سعر', yr: '12 شهراً: ', ask: 'لست متأكداً مما أحتاجه. هل يمكنكم نصحي؟', askB: 'اسألنا على واتساب', plain: 'مرحباً آي تي أويسس، لدي سؤال عن خدماتكم.', more: n => n === 1 ? '+ بند واحد بعرض سعر' : n === 2 ? '+ بندان بعرض سعر' : `+ ${n} بنود بعرض سعر` }
    : { hi: 'Hi IT Oasis, I run: ', need: 'I need:', sum: 'Listed prices, first year: ', vat: ' plus VAT', free: 'Free', freeD: 'Free with AI on a 12-month plan', none: 'Not sure yet? Ask us and we will advise.', only: 'By quote', yr: '12 months: ', ask: 'I am not sure what I need yet. Can you advise?', askB: 'Ask us on WhatsApp', plain: 'Hi IT Oasis, I have a question about your services.', more: n => `+ ${n} item${n > 1 ? 's' : ''} to quote` };
  // What each kind of business usually starts with
  const START = { food: 'sw web hw net', shop: 'sw web hw net', salon: 'sw web ai hw', laundry: 'sw web hw', trade: 'sw web net it', office: 'web net it' };
  const mq = matchMedia('(max-width: 700px)'), tabs = $$('#prodTabs [role=tab]');
  const show = t => tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
  const wrap = $('.rc-wrap'), rc = $('#receipt'), box = Object.fromEntries($$('[data-item]').map(i => [i.dataset.item, i]));
  const webP = $('[data-p="web"]'), webD = $('[data-d="web"]'), webPrice = webP.innerHTML, webText = webD.textContent;
  const aiP = $('[data-p="ai"]'), aiPrice = aiP.innerHTML, sendT = $('#rcSendT'), sendText = sendT.innerHTML, PRICED = ['sw', 'web', 'ai'];
  const KEY = 'ito-setup', WA = 'https://wa.me/971552865557';
  // hand: items the visitor ticked or unticked, kept when the business or the language changes
  let biz = 'food', hand = {}, touched = false;

  function total() {
    const free = box.web.checked && box.ai.checked;
    webP.innerHTML = free ? `<s>${webPrice}</s> <b>${W.free}</b>` : webPrice;
    webD.textContent = free ? W.freeD : webText;
    aiP.innerHTML = aiPrice + (box.ai.checked ? `<small>${W.yr}${money(249 * 12)}</small>` : '');
    const n = (box.sw.checked ? 1999 : 0) + (box.web.checked && !free ? 999 : 0) + (box.ai.checked ? 249 * 12 : 0);
    const on = Object.keys(box).filter(k => box[k].checked), quotes = on.filter(k => !PRICED.includes(k)).length;
    $('#rcSum').textContent = n ? money(n) : on.length ? W.only : W.none;
    $('#rcMore').textContent = n && quotes ? W.more(quotes) : '';
    rc.classList.toggle('is-bare', !n); rc.classList.toggle('is-none', !on.length);
    if (on.length) sendT.innerHTML = sendText; else sendT.textContent = W.askB;
    const lines = on.map(k => {
      const row = box[k].closest('.rc__row'), p = k === 'web' && free ? W.freeD : (k === 'ai' ? aiP.firstElementChild : row.querySelector('.rc__price')).textContent.trim();
      return `- ${row.querySelector('b').textContent} (${p})`;
    });
    const text = [W.hi + L.biz[biz], ...(on.length ? [W.need, ...lines] : [W.ask]), ...(n ? [W.sum + money(n) + W.vat + (quotes ? ' ' + W.more(quotes) : '')] : [])].join('\n');
    // every WhatsApp button on the page carries the list once the visitor has used the receipt
    $$(`a[href^="${WA}"]`).forEach(a => { a.href = WA + '?text=' + encodeURIComponent(a.id === 'rcSend' || touched ? text : W.plain); });
    try { sessionStorage.setItem('ito-list', text); if (touched) sessionStorage.setItem(KEY, JSON.stringify({ biz, hand })); } catch (e) {}
  }

  let run = 0;
  function chat() {
    const me = ++run, li = $$('#chat li');
    L.chat[biz].forEach((m, i) => { li[i].textContent = m; });
    $('#chatBiz').textContent = L.biz[biz];
    if (calm) return;
    li.forEach(x => x.classList.add('wait'));
    li.forEach((x, i) => setTimeout(() => { if (me === run) x.classList.remove('wait'); }, 250 + i * 850));
  }

  // The software section follows the business too
  const FOOD = ['floor', 'kitchen'];
  function software() {
    $('#prodH').textContent = L.ph[biz];
    const m = $('#prodMore'); m.href = L.pm[biz][0]; m.textContent = L.pm[biz][1];
    FOOD.forEach(k => { $('#pt-' + k).hidden = biz !== 'food'; });
    if (biz !== 'food' && FOOD.some(k => $('#pt-' + k).getAttribute('aria-selected') === 'true')) show(tabs[0]);
  }

  function draw() {
    const start = START[biz].split(' ');
    $$('#bizPick input').forEach(r => { r.checked = r.value === biz; });
    Object.keys(box).forEach(k => { box[k].checked = k in hand ? hand[k] : start.includes(k); });
    $('[data-d="sw"]').textContent = L.sw[biz]; $('[data-d="hw"]').textContent = L.hw[biz];
    $('#rcBiz').textContent = L.biz[biz];
    software(); total();
  }
  $$('#bizPick input').forEach(r => r.addEventListener('change', () => {
    biz = r.value; touched = true; draw(); chat();
    if (calm) { if (mq.matches) wrap.scrollIntoView(); return; }
    rc.classList.remove('is-print'); void rc.offsetWidth; rc.classList.add('is-print');
    if (mq.matches) wrap.scrollIntoView({ behavior: 'smooth' });
  }));
  rc.addEventListener('change', e => { hand[e.target.dataset.item] = e.target.checked; touched = true; total(); });
  rc.addEventListener('submit', e => e.preventDefault());

  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { chat(); io.disconnect(); } }, { threshold: .4 });
  io.observe($('.hm-chat'));

  // The phone bar steps aside only while the receipt's own WhatsApp button is on screen
  addEventListener('load', () => {
    total();
    const act = $('.act'); if (!act) return;
    new IntersectionObserver(es => act.classList.toggle('is-off', es[es.length - 1].isIntersecting)).observe($('#rcSend'));
  });

  // Product tabs, with arrow keys
  tabs.forEach(x => {
    x.addEventListener('click', () => show(x));
    x.addEventListener('keydown', e => {
      const d = { ArrowRight: ar ? -1 : 1, ArrowLeft: ar ? 1 : -1 }[e.key]; if (!d) return;
      const seen = tabs.filter(t => !t.hidden), n = seen[(seen.indexOf(x) + d + seen.length) % seen.length];
      show(n); n.focus(); e.preventDefault();
    });
  });
  if (ar) { const p = $('#pp-home picture'); p.querySelector('source').remove(); p.classList.remove('has-m'); p.querySelector('img').src = '/assets/suite/home-ar.webp'; }

  // Service groups: open on wide screens, folded on phones
  const fold = () => $$('.hm-svc').forEach(d => { d.open = !mq.matches; });
  fold(); mq.addEventListener('change', fold);
  $$('.hm-svc summary').forEach(s => s.addEventListener('click', e => { if (!mq.matches) e.preventDefault(); }));

  // Start from what the visitor chose earlier. pageshow runs after the browser has put old form values back.
  const restore = () => {
    try { const o = JSON.parse(sessionStorage.getItem(KEY)); if (o && START[o.biz]) { biz = o.biz; hand = o.hand || {}; touched = true; } } catch (e) {}
    draw();
  };
  restore(); addEventListener('pageshow', restore);
})();
