/* Oasis Business Suite page: how-it-works player, feature tabs, automation levels, industries, counters. */
(function () {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* how it works: steps auto-advance while the section is on screen; a tap picks a step and pauses */
  const flow = $('.obs-flow');
  if (flow) {
    const steps = $$('.obs-step', flow), imgs = $$('.obs-flow__img', flow), DUR = 6000;
    let cur = 0, timer = 0, seen = false, held = false;
    flow.style.setProperty('--obs-dur', DUR + 'ms');
    const show = i => {
      cur = (i + steps.length) % steps.length;
      steps.forEach((b, j) => { const on = j === cur; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
      imgs.forEach((f, j) => f.classList.toggle('is-on', j === cur));
      // restart the progress bar
      const bar = $('.obs-step__bar i', steps[cur]); if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
    };
    const tick = () => { clearTimeout(timer); if (seen && !held && !calm) timer = setTimeout(() => { show(cur + 1); tick(); }, DUR); };
    const view = $('.obs-flow__view', flow), grid = $('.obs-flow__grid', flow);
    steps.forEach((b, i) => b.addEventListener('click', () => {
      held = true; flow.classList.add('is-paused'); show(i); clearTimeout(timer);
      // on phones the screen sits above the list: bring it back into view so the change is seen
      if (matchMedia('(max-width: 900px)').matches) { const r = view.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight) scrollTo({ top: scrollY + grid.getBoundingClientRect().top - 72, behavior: calm ? 'auto' : 'smooth' }); }
    }));
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { show(cur); tick(); } else clearTimeout(timer); }, { threshold: .35 }).observe(flow);
  }

  /* feature tour tabs (arrow keys move between tabs) */
  const tabs = $$('.obs-tab'), pans = $$('.obs-pan');
  const pick = (i, focus) => {
    tabs.forEach((t, j) => { const on = j === i; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    pans.forEach((p, j) => { const on = j === i; p.classList.toggle('is-on', on); p.hidden = !on; });
    if (focus) tabs[i].focus();
    tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(i));
    t.addEventListener('keydown', e => {
      const rtl = document.documentElement.dir === 'rtl', next = rtl ? 'ArrowLeft' : 'ArrowRight', prev = rtl ? 'ArrowRight' : 'ArrowLeft';
      if (e.key === next) { e.preventDefault(); pick((i + 1) % tabs.length, true); }
      if (e.key === prev) { e.preventDefault(); pick((i - 1 + tabs.length) % tabs.length, true); }
    });
  });

  /* automation level picker */
  const lvWrap = $('.obs-lvs');
  if (lvWrap) {
    const lvs = $$('.obs-lv'), lvds = $$('.obs-lvd');
    lvs.forEach((b, i) => b.addEventListener('click', () => {
      lvWrap.style.setProperty('--lv', i);
      lvs.forEach((x, j) => { x.classList.toggle('is-on', j === i); x.setAttribute('aria-pressed', j === i); });
      lvds.forEach((d, j) => d.classList.toggle('is-on', j === i));
    }));
  }

  /* industries */
  const chips = $$('.obs-chip'), ipans = $$('.obs-ipan');
  chips.forEach((c, i) => c.addEventListener('click', () => {
    chips.forEach((x, j) => { x.classList.toggle('is-on', j === i); x.setAttribute('aria-pressed', j === i); });
    ipans.forEach((p, j) => { const on = j === i; p.classList.toggle('is-on', on); p.hidden = !on; });
    if (matchMedia('(max-width: 900px)').matches) ipans[i].scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  }));

  /* count-up numbers */
  const nums = $$('.obs-count');
  if (nums.length && !calm) {
    nums.forEach(n => { n.textContent = '0'; });
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; io.unobserve(e.target);
      const el = e.target, to = +el.dataset.to, t0 = performance.now(), d = 1400;
      const step = now => { const p = Math.min(1, (now - t0) / d); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }), { threshold: .6 });
    nums.forEach(n => io.observe(n));
  }
})();

/* folded sections: a link to one opens it; opening is tracked */
(function () {
  const open = () => {
    const el = location.hash.length > 1 && document.getElementById(location.hash.slice(1)), d = el && el.closest('details');
    if (d && !d.open) { d.open = true; d.scrollIntoView(); }
  };
  open(); addEventListener('hashchange', open);
  document.querySelectorAll('.obs-fold__item').forEach(d => d.addEventListener('toggle', () => { if (d.open && window.itoTrack) window.itoTrack('detail_open', { section: d.id }); }));
})();
