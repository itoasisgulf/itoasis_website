// Home page: business picker, set-up receipt, example chat, product tabs. Built by build_home.py
const HOME={"en":{"biz":{"food":"Restaurant or café","shop":"Shop","salon":"Salon or spa","laundry":"Laundry","trade":"Trading company","office":"Office"},"sw":{"food":"Till, tables and kitchen screens","shop":"Till, barcodes and stock","salon":"Booking calendar, till and commission","laundry":"Garment tags, orders and drivers","trade":"Quotations, stock and cheques","office":"Invoices, accounts and customers"},"hw":{"food":"Till, kitchen and receipt printers","shop":"Till, scanner and label printer","salon":"Till and receipt printer","laundry":"Till, scanner and tag printer","trade":"Computers and label printer","office":"Computers and printers"},"chat":{"food":["Hi, do you have a table for 4 tonight at 8?","Yes, 8:00 pm is free for 4. Inside or terrace?","Terrace please. Name is Omar.","Booked: Omar, 4 people, terrace, 8:00 pm. See you tonight."],"shop":["Do you have the black school shoes in size 34?","Yes, 3 pairs left. Shall I hold one for you?","Yes, I will come at 6.","Held for you until closing time today. See you at 6."],"salon":["Can I get a haircut and colour on Friday?","Friday has 2:00 pm and 5:30 pm free. Which one suits you?","5:30, with Maya if possible.","Booked: Friday 5:30 pm with Maya, haircut and colour."],"laundry":["Can you pick up 6 shirts tomorrow?","Yes. Morning 9 to 11, or evening 5 to 7?","Evening.","Pickup booked for tomorrow, 5 to 7 pm, 6 shirts."],"trade":["Do you have 200 boxes of A4 paper?","Yes, in stock. Which emirate should we deliver to?","Sharjah, this week.","Order request saved: 200 boxes, Sharjah, this week. Our sales team will confirm the price."],"office":["Can I meet someone about my company accounts?","Yes. Wednesday 11:00 am or Thursday 3:00 pm?","Thursday.","Booked: Thursday, 3:00 pm at our office."]}},"ar":{"biz":{"food":"مطعم أو مقهى","shop":"متجر","salon":"صالون أو سبا","laundry":"مغسلة","trade":"شركة تجارة","office":"مكتب"},"sw":{"food":"صندوق البيع والطاولات وشاشات المطبخ","shop":"صندوق البيع والباركود والمخزون","salon":"تقويم الحجوزات وصندوق البيع والعمولات","laundry":"بطاقات القطع والطلبات والسائقون","trade":"عروض الأسعار والمخزون والشيكات","office":"الفواتير والحسابات والعملاء"},"hw":{"food":"صندوق البيع وطابعات المطبخ والإيصالات","shop":"صندوق البيع والماسح وطابعة الملصقات","salon":"صندوق البيع وطابعة الإيصالات","laundry":"صندوق البيع والماسح وطابعة البطاقات","trade":"أجهزة الكمبيوتر وطابعة الملصقات","office":"أجهزة الكمبيوتر والطابعات"},"chat":{"food":["مرحباً، هل لديكم طاولة لأربعة أشخاص الليلة الساعة 8؟","نعم، الساعة 8:00 مساءً متاحة لأربعة أشخاص. في الداخل أم على التراس؟","على التراس. الاسم عمر.","تم الحجز: عمر، 4 أشخاص، التراس، 8:00 مساءً. نراكم الليلة."],"shop":["هل لديكم الحذاء المدرسي الأسود مقاس 34؟","نعم، بقي 3 أزواج. هل أحجز لك واحداً؟","نعم، سآتي الساعة 6.","حجزناه لك حتى موعد الإغلاق اليوم. نراك الساعة 6."],"salon":["هل يمكنني حجز قص وصبغ شعر يوم الجمعة؟","يوم الجمعة متاح الساعة 2:00 و5:30 مساءً. أيهما يناسبك؟","5:30، مع مايا إن أمكن.","تم الحجز: الجمعة 5:30 مساءً مع مايا، قص وصبغ."],"laundry":["هل يمكنكم استلام 6 قمصان غداً؟","نعم. صباحاً من 9 إلى 11، أم مساءً من 5 إلى 7؟","مساءً.","تم حجز الاستلام غداً من 5 إلى 7 مساءً، 6 قمصان."],"trade":["هل لديكم 200 صندوق ورق A4؟","نعم، متوفر. إلى أي إمارة نوصل الطلب؟","الشارقة، هذا الأسبوع.","حفظنا طلبك: 200 صندوق، الشارقة، هذا الأسبوع. سيؤكد فريق المبيعات السعر."],"office":["هل يمكنني مقابلة أحد بخصوص حسابات شركتي؟","نعم. الأربعاء 11:00 صباحاً أم الخميس 3:00 مساءً؟","الخميس.","تم الحجز: الخميس، 3:00 مساءً في مكتبنا."]}}};
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const ar = document.documentElement.lang === 'ar', L = HOME[ar ? 'ar' : 'en'];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const money = n => ar ? n.toLocaleString('en-US') + ' درهماً' : 'AED ' + n.toLocaleString('en-US');
  const W = ar ? { hi: 'مرحباً آي تي أويسس، نشاطي: ', need: 'أحتاج إلى:', sum: 'السنة الأولى، الأسعار المعلنة: ', vat: ' غير شامل الضريبة', free: 'مجاناً', freeD: 'مجاناً مع خطة ذكاء اصطناعي 12 شهراً', none: 'اختر بنداً واحداً على الأقل', only: 'عرض سعر' }
    : { hi: 'Hi IT Oasis, I run: ', need: 'I need:', sum: 'First year, listed prices: ', vat: ' plus VAT', free: 'Free', freeD: 'Free with AI on a 12-month plan', none: 'Tick at least one item', only: 'By quote' };
  // What each kind of business usually starts with
  const START = { food: 'sw web hw net', shop: 'sw web hw net', salon: 'sw web ai hw', laundry: 'sw web hw', trade: 'sw web net it', office: 'web net it' };
  const rc = $('#receipt'), box = Object.fromEntries($$('[data-item]').map(i => [i.dataset.item, i]));
  const webP = $('[data-p="web"]'), webD = $('[data-d="web"]'), webPrice = webP.innerHTML, webText = webD.textContent;
  let biz = 'food';

  function total() {
    const free = box.web.checked && box.ai.checked;
    webP.innerHTML = free ? `<s>${webPrice}</s> <b>${W.free}</b>` : webPrice;
    webD.textContent = free ? W.freeD : webText;
    const n = (box.sw.checked ? 1999 : 0) + (box.web.checked && !free ? 999 : 0) + (box.ai.checked ? 249 * 12 : 0);
    const on = Object.keys(box).filter(k => box[k].checked);
    $('#rcSum').textContent = n ? money(n) : on.length ? W.only : W.none;
    const lines = on.map(k => {
      const row = box[k].closest('.rc__row'), p = k === "web" && free ? W.freeD : row.querySelector('.rc__price').textContent.trim();
      return `- ${row.querySelector('b').textContent} (${p})`;
    });
    const text = [W.hi + L.biz[biz], ...(on.length ? [W.need, ...lines] : []), ...(n ? [W.sum + money(n) + W.vat] : [])].join('\n');
    $('#rcSend').href = 'https://wa.me/971552865557?text=' + encodeURIComponent(text);
    try { sessionStorage.setItem('ito-list', text); } catch (e) {}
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

  function pick(b) {
    biz = b;
    const start = START[b].split(' ');
    Object.keys(box).forEach(k => { box[k].checked = start.includes(k); });
    $('[data-d="sw"]').textContent = L.sw[b]; $('[data-d="hw"]').textContent = L.hw[b];
    $('#rcBiz').textContent = L.biz[b];
    total(); chat();
    if (!calm) { rc.classList.remove('is-print'); void rc.offsetWidth; rc.classList.add('is-print'); }
  }
  $$('#bizPick input').forEach(r => { r.addEventListener('change', () => pick(r.value)); if (r.checked && r.value !== 'food') pick(r.value); });
  rc.addEventListener('change', total);
  rc.addEventListener('submit', e => e.preventDefault());
  total();

  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { chat(); io.disconnect(); } }, { threshold: .4 });
  io.observe($('.hm-chat'));

  // The phone bar waits until the receipt, which has its own WhatsApp button, is off screen.
  // It watches the outer box: the receipt itself is clipped while its print animation plays.
  addEventListener('load', () => {
    const act = $('.act'); if (!act) return;
    act.classList.add('is-off');
    new IntersectionObserver(([e]) => act.classList.toggle('is-off', e.isIntersecting || e.boundingClientRect.top > 0)).observe(rc.closest('.rc-wrap'));
  });

  // Product tabs, with arrow keys
  const tabs = $$('#prodTabs [role=tab]');
  const show = i => tabs.forEach((x, j) => { x.setAttribute('aria-selected', i === j); x.tabIndex = i === j ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = i !== j; });
  tabs.forEach((x, i) => {
    x.addEventListener('click', () => show(i));
    x.addEventListener('keydown', e => {
      const d = { ArrowRight: ar ? -1 : 1, ArrowLeft: ar ? 1 : -1 }[e.key]; if (!d) return;
      const n = (i + d + tabs.length) % tabs.length; show(n); tabs[n].focus(); e.preventDefault();
    });
  });

  // Service groups: all open on wide screens, only the first on phones
  const mq = matchMedia('(max-width: 700px)');
  const fold = () => $$('.hm-svc').forEach((d, i) => { d.open = !mq.matches || i === 0; });
  fold(); mq.addEventListener('change', fold);
  $$('.hm-svc summary').forEach(s => s.addEventListener('click', e => { if (!mq.matches) e.preventDefault(); }));
})();
