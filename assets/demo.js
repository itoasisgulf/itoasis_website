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
