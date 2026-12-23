// WhatsApp demo: pick a business, tap a question, watch the answer. All the text is in the page;
// this only switches which conversation shows and plays it. Without it the first one stays visible.
(() => {
  const d = document.querySelector('[data-wad]'); if (!d) return;
  const $$ = s => [...d.querySelectorAll(s)];
  const ar = document.documentElement.lang === 'ar';
  const track = (n, p) => { if (window.itoTrack) window.itoTrack(n, p); };
  if (ar) $$('a.wad__cta').forEach(a => { a.href = a.href.split('?')[0] + '?text=' + encodeURIComponent(a.dataset.ar); });
  function showQ(id, play) {
    $$('.wad__chat').forEach(c => { c.hidden = c.dataset.chat !== id; c.classList.remove('is-play'); });
    const c = d.querySelector('[data-chat="' + id + '"]');
    if (play) { void c.offsetWidth; c.classList.add('is-play'); }
    $$('[data-q]').forEach(b => b.setAttribute('aria-pressed', b.dataset.q === id));
    const ph = d.querySelector('.wad__phone');
    if (play && ph.getBoundingClientRect().top < 60) ph.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  function showBiz(b, play) {
    $$('[data-biz]').forEach(x => x.setAttribute('aria-pressed', x.dataset.biz === b));
    $$('[data-for]').forEach(x => { x.hidden = x.dataset.for !== b; });
    showQ(b + '-0', play);
  }
  $$('[data-biz]').forEach(b => b.addEventListener('click', () => { seen(); showBiz(b.dataset.biz, true); track('demo_business', { business: b.dataset.biz }); }));
  $$('[data-q]').forEach(b => b.addEventListener('click', () => { seen(); showQ(b.dataset.q, true); track('demo_question', { question: b.dataset.q }); }));
  // play the first conversation once, when the phone scrolls into view
  let io;
  function seen() { if (io) { io.disconnect(); io = null; } }
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen(); showQ('rest-0', true); track('demo_view', {}); } }, { threshold: .5 });
    io.observe(d.querySelector('.wad__phone'));
  }
})();

// Till demo: tap an item, and the receipt, stock, books and owner's report all move.
// The page already shows one finished sale; this only makes it live.
(() => {
  const t = document.querySelector('[data-till]'); if (!t) return;
  const ar = document.documentElement.lang === 'ar';
  const $ = s => t.querySelector(s), $$ = s => [...t.querySelectorAll(s)];
  const set = (k, v) => { $('[data-t="' + k + '"]').textContent = v; };
  const money = n => ar ? n.toFixed(2) + ' درهم' : 'AED ' + n.toFixed(2);
  const track = (n, p) => { if (window.itoTrack) window.itoTrack(n, p); };
  const out = $('.till__out'), rows = $$('[data-t="stock"] li');
  let st, sent = 0;
  $$('[data-p]').forEach(b => { b.lastElementChild.textContent = money(+b.dataset.p); });
  function sell(btn, live) {
    const i = st.btns.indexOf(btn); if (i < 0 || st.left[i] < 1) return;
    const p = +btn.dataset.p, name = x => x.firstElementChild.textContent;
    st.left[i]--; st.sold[i]++; st.n++; st.sum += p;
    set('line', name(btn)); set('amt', money(p)); set('no', 1040 + st.n); set('vat', money(p * 5 / 105));
    rows.forEach((r, j) => { r.firstElementChild.textContent = name(st.btns[j]); r.lastElementChild.textContent = st.left[j]; r.classList.toggle('is-low', st.left[j] <= 5); });
    $('[data-t="low"]').hidden = !st.left.some(x => x <= 5);
    set('sales', money(st.sum)); set('vatsum', money(st.sum * 5 / 105)); set('n', st.n);
    set('best', name(st.btns[st.sold.indexOf(Math.max(...st.sold))]));
    btn.disabled = st.left[i] < 1;
    if (!live) return;
    out.classList.remove('is-hit'); void out.offsetWidth; out.classList.add('is-hit');
    if (sent++ < 5) track('till_sale', { business: st.b });
  }
  function biz(b) {
    $$('[data-tb]').forEach(x => x.setAttribute('aria-pressed', x.dataset.tb === b));
    $$('[data-tfor]').forEach(x => { x.hidden = x.dataset.tfor !== b; });
    const btns = $$('[data-tfor="' + b + '"] button'); btns.forEach(x => { x.disabled = false; });
    st = { b, btns, left: btns.map(x => +x.dataset.s), sold: btns.map(() => 0), n: 0, sum: 0 };
    sell(btns[0], false);
  }
  $$('[data-tb]').forEach(x => x.addEventListener('click', () => { biz(x.dataset.tb); track('till_business', { business: x.dataset.tb }); }));
  $$('[data-p]').forEach(x => x.addEventListener('click', () => sell(x, true)));
  biz('rest');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); track('till_view', {}); } }, { threshold: .4 });
    io.observe(t);
  }
})();
