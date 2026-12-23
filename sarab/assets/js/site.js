// Shared: language, header, footer, reveal, particle wake, helpers.
(function(){
const T = {
  nav_home:['Home','الرئيسية'], nav_list:['Properties','العقارات'], nav_areas:['Areas','المناطق'], nav_about:['About','من نحن'], nav_contact:['Contact','تواصل'],
  cta_view:['Book a viewing','احجز معاينة'], lang:['العربية','English'],
  hero_t:['Dubai homes, seen before you visit.','منازل دبي، تراها قبل أن تزورها.'],
  hero_p:['Fly from the skyline to the front door of every home we list. Satellite, street, building, floor and room, in one smooth journey.','حلّق من الأفق حتى باب كل منزل نعرضه. من القمر الصناعي إلى الشارع والمبنى والطابق والغرفة في رحلة واحدة سلسة.'],
  hero_b1:['Explore properties','استكشف العقارات'], hero_b2:['Try the 3D journey','جرّب الرحلة ثلاثية الأبعاد'], scroll:['Scroll','مرّر'],
  s_area:['Area','المنطقة'], s_type:['Type','النوع'], s_beds:['Bedrooms','غرف النوم'], s_budget:['Budget','الميزانية'], s_go:['Search','بحث'],
  any:['Any','الكل'], studio:['Studio','استوديو'], upto:['Up to','حتى'],
  b_eyebrow:['Built for you, live','يُبنى أمامك'],
  st0_t:['Foundation','الأساسات'], st0_p:['Every Sarab tower starts deep. Scroll to watch one rise.','كل برج من سراب يبدأ من العمق. مرّر لتشاهده يرتفع.'],
  st1_t:['Structure','الهيكل'], st1_p:['Floor by floor, the core and slabs go up.','طابقاً بعد طابق، يرتفع القلب والأسقف.'],
  st2_t:['Facade','الواجهة'], st2_p:['Glass, light and shade. Switch the time of day below.','زجاج وضوء وظل. غيّر وقت اليوم بالأسفل.'],
  st3_t:['Residences','المساكن'], st3_p:['Lights on. Pick a floor and step inside on any listing page.','الأضواء مضاءة. اختر طابقاً وادخل من صفحة أي عقار.'],
  floors:['Floors','طوابق'], height:['Height','الارتفاع'], units:['Homes','وحدات'], view:['View','الإطلالة'],
  morning:['Morning','صباح'], golden:['Golden hour','الغروب'], night:['Twilight','المساء'],
  feat_e:['Featured','مختارة'], feat_t:['Homes worth the trip','منازل تستحق الزيارة'], all_list:['See all properties','كل العقارات'],
  xr_e:['Look through the walls','انظر عبر الجدران'], xr_t:['X-ray any home','أشعة سينية لأي منزل'], xr_p:['Move your finger or mouse over the photo to reveal the plan behind it.','حرّك إصبعك أو الفأرة فوق الصورة لتكشف المخطط خلفها.'],
  ar_e:['Neighbourhoods','الأحياء'], ar_t:['Where Dubai lives','أين تعيش دبي'], from:['From','ابتداءً من'], gy:['Gross yield','العائد الإجمالي'],
  stat1:['Homes listed','عقار معروض'], stat2:['Areas covered','منطقة'], stat3:['Languages','لغات'], stat4:['Reply time, minutes','دقائق للرد'],
  cta_t:['Talk to a real person in minutes','تحدّث مع مستشار خلال دقائق'], cta_p:['WhatsApp us your budget and area. We send matching homes with a 3D tour.','أرسل لنا ميزانيتك والمنطقة على واتساب. نرسل لك منازل مناسبة مع جولة ثلاثية الأبعاد.'],
  wa:['WhatsApp us','راسلنا على واتساب'],
  f_about:['A fictional Dubai brokerage built as a live demo of a modern property website.','وسيط عقاري خيالي في دبي صُمم كعرض حي لموقع عقاري حديث.'],
  f_demo:['Demo website by IT Oasis Gulf. Sarab Estates, its buildings, units and prices are fictional. Area names are real places for context only.','موقع تجريبي من آي تي أويسس الخليج. سراب العقارية ومبانيها ووحداتها وأسعارها خيالية. أسماء المناطق حقيقية للسياق فقط.'],
  credits:['Credits and licences','المصادر والتراخيص'],
  apt:['Apartment','شقة'], villa:['Villa','فيلا'], townhouse:['Townhouse','تاون هاوس'], penthouse:['Penthouse','بنتهاوس'],
  ready:['Ready','جاهز'], offplan:['Off-plan','على الخارطة'], status:['Status','الحالة'], all:['All','الكل'],
  bed:['bed','غرف'], bath:['bath','حمام'], sqft:['sq ft','قدم²'], tour3d:['3D tour','جولة 3D'],
  l_t:['Properties for sale','عقارات للبيع'], l_p:['Every listing opens a 3D journey from the satellite to the room.','كل عقار يفتح رحلة ثلاثية الأبعاد من القمر الصناعي حتى الغرفة.'],
  sort:['Sort','ترتيب'], s_new:['Newest','الأحدث'], s_low:['Price low to high','السعر من الأقل'], s_high:['Price high to low','السعر من الأعلى'],
  results:['homes found','عقار'], reset:['Clear filters','مسح الفلاتر'], none:['No homes match. Try a wider budget or another area.','لا توجد نتائج. جرّب ميزانية أوسع أو منطقة أخرى.'],
  min:['Min price','أقل سعر'], max:['Max price','أعلى سعر'],
  p_floor:['Floor','الطابق'], p_unit:['Unit','الوحدة'], p_hand:['Handover','التسليم'], p_plan:['Payment plan','خطة الدفع'], p_ref:['Ref','المرجع'],
  p_about:['About this home','عن هذا المنزل'], p_amen:['Amenities','المرافق'],
  j_e:['3D journey','رحلة ثلاثية الأبعاد'], j_t:['From the sky to the sofa','من السماء إلى الأريكة'],
  j_start:['Start the journey','ابدأ الرحلة'], j_sub:['About 40 seconds. Tap any step to jump.','حوالي 40 ثانية. اضغط أي خطوة للانتقال.'],
  j1:['Dubai','دبي'], j2:['Area','المنطقة'], j3:['Building','المبنى'], j4:['Floor','الطابق'], j5:['Inside','الداخل'],
  j1p:['Satellite view of Dubai. Your home is the gold pin.','منظر دبي من القمر الصناعي. منزلك هو الدبوس الذهبي.'],
  j2p:['Zooming into the neighbourhood. Real 3D buildings from open map data.','نقترب من الحي. مبانٍ ثلاثية الأبعاد حقيقية من بيانات خرائط مفتوحة.'],
  j3p:['The building in gold. Drag to orbit around it.','المبنى باللون الذهبي. اسحب للدوران حوله.'],
  j4p:['Your floor is lit. Drag to spin the tower, pinch to zoom.','طابقك مضاء. اسحب لتدوير البرج، وقرّب بإصبعين.'],
  j5p:['Inside the home. Drag to look around, tap the gold dots to move rooms.','داخل المنزل. اسحب للنظر حولك، واضغط النقاط الذهبية للتنقل بين الغرف.'],
  j4v:['Home','المنزل'], j4vp:['Your home is lit. Drag to spin around it, pinch to zoom.','منزلك مضاء. اسحب للدوران حوله، وقرّب بإصبعين.'],
  next:['Next','التالي'], prev:['Back','السابق'], replay:['Replay','إعادة'], auto:['Auto play','تشغيل تلقائي'], pause:['Pause','إيقاف'],
  r_living:['Living room','غرفة المعيشة'], r_bed:['Bedroom','غرفة النوم'], r_hall:['Bathroom','الحمام'],
  drag:['Drag to look around','اسحب للنظر حولك'], entering:['Entering the building','الدخول إلى المبنى'], stepping:['Stepping inside','الدخول إلى الشقة'],
  enquire:['Enquire about this home','استفسر عن هذا المنزل'], call:['Call','اتصال'], agent:['Your consultant','مستشارك'],
  similar:['Similar homes','منازل مشابهة'], notfound:['This listing is not available.','هذا العقار غير متوفر.'],
  a_t:['Area guide','دليل المناطق'], a_p:['Six Dubai neighbourhoods we know street by street.','ست مناطق في دبي نعرفها شارعاً شارعاً.'], see_homes:['See homes','عرض المنازل'],
  ab_t:['A brokerage that shows, not tells','وسيط يُريك ولا يكتفي بالكلام'],
  ab_p1:['Sarab Estates is a fictional Dubai brokerage. It exists to show what a modern property website can do: real maps, 3D buildings, 360 interiors and instant WhatsApp replies, in English and Arabic.','سراب العقارية وسيط خيالي في دبي. وُجد ليُظهر ما يمكن لموقع عقاري حديث أن يفعله: خرائط حقيقية ومبانٍ ثلاثية الأبعاد وجولات داخلية 360 وردود فورية على واتساب، بالعربية والإنجليزية.'],
  ab_p2:['Buyers decide faster when they can see the view, the floor and the room before a visit. Fewer wasted viewings for them, more serious leads for you.','يقرر المشترون أسرع عندما يرون الإطلالة والطابق والغرفة قبل الزيارة. معاينات أقل هدراً لهم، وعملاء أكثر جدية لك.'],
  v1:['Honest prices','أسعار صادقة'], v1p:['Every price shown is the asking price. No bait listings.','كل سعر معروض هو السعر المطلوب. لا إعلانات وهمية.'],
  v2:['See it first','شاهده أولاً'], v2p:['3D journey and 360 rooms on every listing.','رحلة ثلاثية الأبعاد وغرف 360 لكل عقار.'],
  v3:['Fast replies','ردود سريعة'], v3p:['WhatsApp answers in minutes, seven days a week.','ردود واتساب خلال دقائق، سبعة أيام في الأسبوع.'],
  c_t:['Tell us what you are looking for','أخبرنا عما تبحث عنه'], c_p:['We reply on WhatsApp, usually within minutes.','نرد على واتساب، عادة خلال دقائق.'],
  c_name:['Your name','اسمك'], c_phone:['Mobile (WhatsApp)','الجوال (واتساب)'], c_email:['Email (optional)','البريد الإلكتروني (اختياري)'], c_int:['I want to','أرغب في'],
  c_buy:['Buy','شراء'], c_rent:['Rent','استئجار'], c_sell:['Sell','بيع'], c_msg:['Message','الرسالة'], c_send:['Send','إرسال'],
  c_ok_t:['Thank you, we got it','شكراً، وصلتنا رسالتك'], c_ok_p:['This is a demo, so nothing was sent. A real site sends this straight to the agent CRM and WhatsApp.','هذا موقع تجريبي، لذلك لم يُرسل شيء. الموقع الحقيقي يرسلها مباشرة إلى نظام الوسيط وواتساب.'],
  c_wa:['Or chat now on WhatsApp','أو تحدث الآن على واتساب'],
  e_name:['Please type your name','يرجى كتابة اسمك'], e_phone:['Please type a UAE mobile, for example 050 123 4567','يرجى كتابة رقم جوال إماراتي، مثل 050 123 4567'], e_email:['That email does not look right','البريد الإلكتروني غير صحيح'],
  office:['Office','المكتب'], hours:['Hours','ساعات العمل'], hours_v:['Mon to Sat, 9am to 8pm','الاثنين إلى السبت، 9 صباحاً إلى 8 مساءً'],
  addr:['Demo address, Business Bay, Dubai','عنوان تجريبي، الخليج التجاري، دبي']
};
Object.assign(T, window.T2 || {});
const store = {get(k){ try { return localStorage.getItem(k); } catch(_) { return null; } }, set(k, v){ try { localStorage.setItem(k, v); } catch(_) {} }};
window.store = store;
const qLang = new URLSearchParams(location.search).get('lang');
if (qLang === 'ar' || qLang === 'en') store.set('sarab_lang', qLang);
const lang = (qLang || store.get('sarab_lang')) === 'ar' ? 'ar' : 'en';
const L = lang === 'ar' ? 1 : 0;
window.LANG = lang;
window.t = k => (T[k] ? T[k][L] : k);
window.tx = (en, ar) => (L ? ar : en);
document.documentElement.lang = lang;
document.documentElement.dir = L ? 'rtl' : 'ltr';

// currency: AED per 1 unit. Indicative demo rates, not live.
window.CUR = {AED:[1,'درهم'], USD:[3.6725,'دولار'], EUR:[3.95,'يورو'], GBP:[4.65,'جنيه'], INR:[0.0425,'روبية'], PKR:[0.0132,'روبية باكستانية'], SAR:[0.979,'ريال'], CNY:[0.505,'يوان'], RUB:[0.041,'روبل']};
let cur = store.get('sarab_cur'); if (!CUR[cur]) cur = 'AED';
window.CURCODE = cur;
const num = n => n.toLocaleString(L ? 'ar-AE-u-nu-latn' : 'en-US', {maximumFractionDigits:0});
window.fmtAEDonly = n => (L ? num(Math.round(n)) + ' درهم' : 'AED ' + num(Math.round(n)));
window.fmtAED = n => { if (cur === 'AED') return fmtAEDonly(n); const v = n / CUR[cur][0], r = v > 1e5 ? Math.round(v/1000)*1000 : Math.round(v);
  return L ? num(r) + ' ' + CUR[cur][1] : cur + ' ' + num(r); };
window.fmtShort = n => { const v = n / CUR[cur][0], c = L ? ' ' + CUR[cur][1] : '', pre = L ? '' : cur + ' ';
  if (v >= 1e9) return pre + (Math.round(v/1e7)/100) + (L ? ' مليار' : 'B') + c;
  if (v >= 1e6) return pre + (Math.round(v/1e4)/100) + (L ? ' مليون' : 'M') + c;
  return pre + Math.round(v/1000) + (L ? ' ألف' : 'K') + c; };
window.areaById = id => AREAS.find(a => a.id === id);
window.WA = '971500000000'; // demo number
window.waLink = msg => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
window.esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

window.cardHTML = p => {
  const a = areaById(p.area);
  return `<a class="card rv tilt" href="property?id=${p.id}">
    <div class="ph"><img loading="lazy" src="assets/img/${p.imgs[0]}" alt="${esc(tx(p.en,p.ar))}">
      <button class="fav" type="button" data-fav="${p.id}" aria-label="${t('save')}">♥</button>
      <div class="tags"><span class="chip ${p.status==='offplan'?'':'green'}">${t(p.status)}</span>${p.verified ? `<span class="chip vf" title="${tx('Checked by our team','تم التحقق من فريقنا')}">✓ ${tx('Verified','موثّق')}</span>` : ''}</div>
      <span class="chip d3">◆ ${t('tour3d')}</span></div>
    <div class="bd"><div class="price">${fmtAED(p.price)}</div><h3>${esc(tx(p.en,p.ar))}</h3>
      <div class="meta"><span>${tx(a.en,a.ar)}</span><span>${p.beds? p.beds+' '+t('bed') : t('studio')}</span><span>${p.baths} ${t('bath')}</span><span>${p.sqft.toLocaleString()} ${t('sqft')}</span></div></div></a>`;
};

function applyI18n(root){
  root.querySelectorAll('[data-i]').forEach(el => { el.textContent = t(el.dataset.i); });
  root.querySelectorAll('[data-ph]').forEach(el => { el.placeholder = t(el.dataset.ph); });
}
window.applyI18n = applyI18n;

const page = document.body.dataset.page;
const waSvg = '<svg viewBox="0 0 24 24" fill="#062b14"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>';
document.body.insertAdjacentHTML('afterbegin', `
<div class="progress" id="prog"></div>
<header class="hdr" id="hdr"><div class="in">
  <a class="logo" href="./" aria-label="Sarab Estates"><i>S</i><span>${L?'سراب':'SARAB'}</span></a>
  <nav class="nav" id="nav">
    <a href="./" class="${page==='home'?'on':''}" data-i="nav_home"></a>
    <a href="listings" class="${page==='list'||page==='prop'?'on':''}" data-i="nav_list"></a>
    <a href="map" class="${page==='map'?'on':''}" data-i="nav_map"></a>
    <a href="match" class="${page==='match'?'on':''}"><span class="spark">✦</span> <span data-i="nav_match"></span></a>
    <a href="areas" class="${page==='areas'?'on':''}" data-i="nav_areas"></a>
    <a href="contact" class="${page==='contact'?'on':''}" data-i="nav_contact"></a>
    <label class="curSel" title="${t('cur_note')}"><span data-i="cur"></span><select id="curSel">${Object.keys(CUR).map(c => `<option ${c===cur?'selected':''}>${c}</option>`).join('')}</select></label>
  </nav>
  <div class="tools"><a class="savedBtn ${page==='saved'?'on':''}" href="saved" aria-label="${t('nav_saved')}">♥<b id="savedN"></b></a><button class="btn lang" id="langBtn" data-i="lang"></button><a class="btn gold" href="contact" data-i="cta_view"></a>
  <button class="burger" id="burger" aria-label="Menu"><span></span><span></span><span></span></button></div>
</div></header>
<canvas id="wake"></canvas>`);
document.body.insertAdjacentHTML('beforeend', `
<footer class="ftr"><div class="wrap"><div class="cols">
  <div><div class="logo" style="margin-bottom:12px"><i>S</i><span>${L?'سراب العقارية':'SARAB ESTATES'}</span></div><p data-i="f_about"></p></div>
  <div><a href="listings" data-i="nav_list"></a><br><a href="areas" data-i="nav_areas"></a><br><a href="about" data-i="nav_about"></a><br><a href="contact" data-i="nav_contact"></a></div>
  <div><span data-i="office"></span>: <span data-i="addr"></span><br><span data-i="hours"></span>: <span data-i="hours_v"></span><br><a href="about#credits" data-i="credits"></a><br><a href="about" data-i="nav_about"></a> · <a href="team" data-i="ag_link"></a></div>
</div><p class="demo" data-i="f_demo"></p></div></footer>
<a class="waFloat" id="waFloat" href="${waLink(L?'مرحباً، أبحث عن عقار في دبي':'Hi, I am looking for a property in Dubai')}" target="_blank" rel="noopener" aria-label="WhatsApp">${waSvg}</a>`);
applyI18n(document);

document.getElementById('curSel').onchange = e => { store.set('sarab_cur', e.target.value); location.reload(); };
document.getElementById('langBtn').onclick = () => { const nl = L ? 'en' : 'ar'; store.set('sarab_lang', nl); const u = new URL(location.href); u.searchParams.set('lang', nl); location.href = u.href; };
const nav = document.getElementById('nav');
document.getElementById('burger').onclick = () => nav.classList.toggle('open');
nav.addEventListener('click', e => { if (e.target.tagName === 'A') nav.classList.remove('open'); });

const hdr = document.getElementById('hdr'), prog = document.getElementById('prog');
function onScroll(){
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
  hdr.classList.toggle('solid', y > 40 || page !== 'home');
  prog.style.width = (h > 0 ? y / h * 100 : 0) + '%';
}
addEventListener('scroll', onScroll, {passive:true}); onScroll();

// reveal on scroll
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), {rootMargin:'0px 0px -8% 0px'});
window.observeReveal = root => (root||document).querySelectorAll('.rv:not(.in)').forEach(el => io.observe(el));
observeReveal();

// card tilt on desktop pointers
window.bindTilt = root => {
  if (!matchMedia('(hover:hover)').matches) return;
  (root||document).querySelectorAll('.tilt').forEach(c => {
    c.onpointermove = e => { const r = c.getBoundingClientRect(), x = (e.clientX-r.left)/r.width-.5, y = (e.clientY-r.top)/r.height-.5;
      c.style.transform = `perspective(900px) rotateY(${x*7}deg) rotateX(${-y*7}deg) translateY(-4px)`; };
    c.onpointerleave = () => { c.style.transform = ''; };
  });
};
bindTilt();

// gold particle wake that follows the pointer or finger
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv = document.getElementById('wake'), cx = cv.getContext('2d');
let parts = [], dpr = Math.min(devicePixelRatio || 1, 2), running = false;
function size(){ cv.width = innerWidth*dpr; cv.height = innerHeight*dpr; }
size(); addEventListener('resize', size);
function spawn(x, y, n){ if (reduce) return; for (let i=0;i<n;i++) parts.push({x, y, vx:(Math.random()-.5)*1.6, vy:(Math.random()-.5)*1.6-.4, life:1, r:Math.random()*2.2+.6});
  if (parts.length > 220) parts.splice(0, parts.length-220); if (!running){ running = true; requestAnimationFrame(tick); } }
function tick(){
  cx.clearRect(0,0,cv.width,cv.height);
  for (const p of parts){ p.x += p.vx; p.y += p.vy; p.vy += .015; p.life -= .018;
    cx.globalAlpha = Math.max(p.life,0)*.9; cx.fillStyle = p.life > .5 ? '#f0d79e' : '#d9b36c';
    cx.beginPath(); cx.arc(p.x*dpr, p.y*dpr, p.r*dpr, 0, 6.283); cx.fill(); }
  parts = parts.filter(p => p.life > 0);
  if (parts.length) requestAnimationFrame(tick); else { running = false; cx.clearRect(0,0,cv.width,cv.height); }
}
let lx = 0, ly = 0;
addEventListener('pointermove', e => { const d = Math.hypot(e.clientX-lx, e.clientY-ly); if (d > 6){ spawn(e.clientX, e.clientY, Math.min(4, d/10|0+1)); lx = e.clientX; ly = e.clientY; } }, {passive:true});
window.spawnParticles = spawn;

// saved homes, lead log, toast
const jget = (k, d) => { try { const v = JSON.parse(store.get(k)); return v == null ? d : v; } catch(_) { return d; } };
const jput = (k, v) => store.set(k, JSON.stringify(v));
window.logLead = (type, data, extra) => { const l = jget('sarab_events', []); l.unshift(Object.assign({type, data:data||{}, at:Date.now()}, extra || {})); jput('sarab_events', l.slice(0, 80)); };
window.readLeads = () => jget('sarab_events', []);
window.Saved = {
  list: () => jget('sarab_saved', []).filter(id => LISTINGS.some(p => p.id === id)),
  has: id => Saved.list().includes(id),
  toggle(id){ const l = Saved.list(), i = l.indexOf(id); if (i >= 0) l.splice(i, 1); else { l.unshift(id); logLead('save', {id}); } jput('sarab_saved', l); paintSaved(); return i < 0; }
};
function paintSaved(){
  const l = Saved.list(), n = document.getElementById('savedN');
  if (n) { n.textContent = l.length || ''; n.parentElement.classList.toggle('has', l.length > 0); }
  document.querySelectorAll('[data-fav]').forEach(b => { const on = l.includes(b.dataset.fav); b.classList.toggle('on', on); if (b.dataset.lbl) b.querySelector('span').textContent = t(on ? 'saved' : 'save'); });
}
window.paintSaved = paintSaved; paintSaved();
document.addEventListener('click', e => { const b = e.target.closest('[data-fav]'); if (!b) return; e.preventDefault(); e.stopPropagation();
  const on = Saved.toggle(b.dataset.fav); if (on) { const r = b.getBoundingClientRect(); spawn(r.left + r.width/2, r.top + r.height/2, 14); } });
let toastT = 0;
window.toast = msg => { let el = document.getElementById('toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast glass'; document.body.appendChild(el); }
  el.textContent = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2600); };
})();
