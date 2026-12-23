// Ad pages: keeps the campaign (utm, gclid, fbclid) on every link and adds a short reference to the WhatsApp message.
(() => {
  const q = new URLSearchParams(location.search), keep = [...q].filter(([k]) => /^(utm_\w+|gclid|fbclid)$/.test(k));
  const clean = v => (v || '').replace(/[^\p{L}\p{N} _-]/gu, '').slice(0, 40);
  const ref = [document.body.dataset.lp, clean(q.get('utm_source')), clean(q.get('utm_campaign'))].filter(Boolean).join(' / ');
  window.LPREF = '\n(Ref: ' + ref + ')';
  document.querySelectorAll('.lp-wa').forEach(a => { const u = new URL(a.href); u.search = '?text=' + encodeURIComponent(u.searchParams.get('text') + window.LPREF); a.href = u.href; });
  document.querySelectorAll('.lp-book, .lp-lang').forEach(a => { const u = new URL(a.href); keep.forEach(([k, v]) => u.searchParams.set(k, v)); if (a.className === 'lp-book') u.searchParams.set('from', 'lp-' + document.body.dataset.lp); a.href = u.href; });
  // On phones the button follows you once the big ones are off the screen
  const seen = new Set(), bar = document.getElementById('lpBar');
  const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); bar.classList.toggle('is-on', !seen.size); });
  document.querySelectorAll('.lp-cta, #rcSend').forEach(c => io.observe(c));
})();
