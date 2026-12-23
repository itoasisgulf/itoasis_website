// Home page: example chat and service groups. Built by build_home.py
const HOME={"en":{"chat":{"food":["Are you open now, and do you have vegetarian dishes?","Yes, we are open until 11:30 pm. There are 6 vegetarian dishes. Shall I send the menu?","Yes please. Can I talk to someone about a party of 20?","Menu sent. A call is booked for 4:00 pm. What name should I give the manager?"],"salon":["How much is a haircut and colour?","Haircut is AED 90 and full colour starts at AED 250, depending on length.","My hair is long. Can someone call me?","Of course. A call is booked for 5:30 pm today. May I have your name?"],"shop":["Where are you, and do you have parking?","Al Satwa, next to the main park. There is free parking behind the shop.","Do you sell school shoes?","Yes, sizes 28 to 40, from AED 89. Leave your number and our team will call you about your size."],"trade":["Do you supply A4 paper in bulk?","Yes, by the box or the pallet, with delivery to all seven emirates.","I need a price for 200 boxes.","I have passed that to sales. A call is booked for 11:00 am tomorrow. Which company is it for?"]}},"ar":{"chat":{"food":["هل أنتم مفتوحون الآن؟ وهل لديكم أطباق نباتية؟","نعم، مفتوحون حتى 11:30 مساءً. لدينا 6 أطباق نباتية. هل أرسل لك القائمة؟","نعم من فضلك. هل يمكنني التحدث مع أحد بخصوص حفلة لـ 20 شخصاً؟","أرسلنا القائمة وحجزنا لك مكالمة الساعة 4:00 مساءً. ما الاسم الذي أبلغه للمدير؟"],"salon":["كم سعر قص الشعر والصبغة؟","قص الشعر 90 درهماً، والصبغة الكاملة تبدأ من 250 درهماً حسب الطول.","شعري طويل. هل يمكن أن يتصل بي أحد؟","بالتأكيد. حجزنا لك مكالمة اليوم الساعة 5:30 مساءً. ما اسمك من فضلك؟"],"shop":["أين موقعكم؟ وهل توجد مواقف سيارات؟","في السطوة بجانب الحديقة الرئيسية. وتوجد مواقف مجانية خلف المتجر.","هل تبيعون أحذية مدرسية؟","نعم، من مقاس 28 إلى 40، وتبدأ من 89 درهماً. اترك رقمك وسيتصل بك فريقنا بخصوص مقاسك."],"trade":["هل توردون ورق A4 بالجملة؟","نعم، بالصندوق أو بالمنصة، مع التوصيل إلى الإمارات السبع.","أحتاج سعر 200 صندوق.","حوّلت طلبك إلى المبيعات، وحجزنا لك مكالمة غداً الساعة 11:00 صباحاً. ما اسم الشركة؟"]}}};
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const ar = document.documentElement.lang === 'ar', L = HOME[ar ? 'ar' : 'en'];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, mq = matchMedia('(max-width: 700px)');

  // Example chat: the visitor picks the kind of business
  let run = 0;
  function chat(biz) {
    const me = ++run, li = $$('#chat li');
    L.chat[biz].forEach((m, i) => { li[i].textContent = m; });
    if (calm) return;
    li.forEach(x => x.classList.add('wait'));
    li.forEach((x, i) => setTimeout(() => { if (me === run) x.classList.remove('wait'); }, 200 + i * 800));
  }
  const chips = $$('#chatPick button');
  chips.forEach(b => b.addEventListener('click', () => {
    chips.forEach(x => x.setAttribute('aria-pressed', x === b));
    io.disconnect(); chat(b.dataset.biz);
  }));
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); chat('food'); } }, { threshold: .4 });
  io.observe($('.hm-chat'));

  if (ar) $('.hm-oasis__pic img').src = '/assets/suite/home-ar.webp';

  // WhatsApp opens with a first line already written
  const hi = ar ? 'مرحباً آي تي أويسس، لدي سؤال عن خدماتكم.' : 'Hi IT Oasis, I have a question about your services.';
  addEventListener('load', () => $$('a[href="https://wa.me/971552865557"]').forEach(a => { a.href += '?text=' + encodeURIComponent(hi); }));

  // Service groups: open on wide screens, folded on phones
  const fold = () => $$('.hm-svc').forEach(d => { d.open = !mq.matches; });
  fold(); mq.addEventListener('change', fold);
  $$('.hm-svc summary').forEach(s => s.addEventListener('click', e => { if (!mq.matches) e.preventDefault(); }));
})();
