// Collection page: filters kept in the address bar, compare picks.
(function () {
  const OV = window.OV, $ = OV.$, $$ = OV.$$, t = OV.t;
  const makes = [...new Set(OV.CARS.map((c) => c.make))], bodies = ['coupe', 'hypercar', 'gt', 'saloon', 'suv', 'classic'];
  const PR = { u1: [0, 1e6], m12: [1e6, 2e6], m25: [2e6, 5e6], o5: [5e6, 1e12] }, years = [...new Set(OV.CARS.map((c) => c.year))].sort((a, b) => b - a);
  const q = new URLSearchParams(location.search), ok = (v, list) => (list.includes(v) ? v : '');
  const st = { make: ok(q.get('make') || '', makes), body: ok(q.get('body') || '', bodies), price: ok(q.get('price') || '', Object.keys(PR)), year: ok(q.get('year') || '', years.map(String)), sort: ok(q.get('sort') || '', ['low', 'high', 'power', 'new']) };
  const grid = $('#grid');
  function chips(el, key, label, list, name) {
    el.innerHTML = '<span class="flabel">' + t(label) + '</span>' + [''].concat(list).map((v) => '<button class="chip ' + (st[key] === v ? 'on' : '') + '" data-v="' + v + '">' + (v ? name(v) : t('all')) + '</button>').join('');
    $$('.chip', el).forEach((b) => b.onclick = () => { st[key] = b.dataset.v; draw(); });
  }
  function sel(el, key, opts) { el.innerHTML = opts.map((o) => '<option value="' + o[0] + '">' + o[1] + '</option>').join(''); el.value = st[key]; el.onchange = () => { st[key] = el.value; draw(); }; }
  function draw() {
    chips($('#fMake'), 'make', 'fl_make', makes, (v) => v);
    chips($('#fBody'), 'body', 'fl_body', bodies, (v) => t('b_' + v));
    sel($('#fPrice'), 'price', [['', t('any')], ['u1', t('p_u1')], ['m12', t('p_m12')], ['m25', t('p_m25')], ['o5', t('p_o5')]]);
    sel($('#fYear'), 'year', [['', t('any')]].concat(years.map((y) => [String(y), String(y)])));
    sel($('#fSort'), 'sort', [['', t('so_feat')], ['low', t('so_low')], ['high', t('so_high')], ['power', t('so_power')], ['new', t('so_new')]]);
    let list = OV.CARS.filter((c) => (!st.make || c.make === st.make) && (!st.body || c.body === st.body) && (!st.year || String(c.year) === st.year) && (!st.price || (c.price >= PR[st.price][0] && c.price < PR[st.price][1])));
    if (st.sort === 'low') list.sort((a, b) => a.price - b.price); else if (st.sort === 'high') list.sort((a, b) => b.price - a.price);
    else if (st.sort === 'power') list.sort((a, b) => b.hp - a.hp); else if (st.sort === 'new') list.sort((a, b) => b.year - a.year || a.km - b.km);
    $('#cnt').textContent = t(list.length === 1 ? 'i_count1' : 'i_count', { n: list.length });
    const active = Object.keys(st).some((k) => st[k]); $('#reset').hidden = !active;
    grid.innerHTML = list.length ? list.map(OV.cardHTML).join('') : '<div class="empty"><h3 class="d3" style="margin-bottom:10px">' + t('i_none') + '</h3><p class="mut" style="margin-bottom:20px">' + t('i_none_p') + '</p><button class="btn" id="reset2">' + t('fl_reset') + '</button></div>';
    $$('.card', grid).forEach((c, i) => c.style.setProperty('--d', Math.min(i, 8) * 0.05 + 's'));
    const r2 = $('#reset2'); if (r2) r2.onclick = reset;
    OV.scan(grid); bar();
    const p = new URLSearchParams(); for (const k in st) if (st[k]) p.set(k, st[k]);
    history.replaceState(history.state, '', location.pathname + (p.toString() ? '?' + p : ''));
  }
  function reset() { for (const k in st) st[k] = ''; draw(); }
  function bar() {
    const a = OV.cmp.get();
    $$('.cmp', grid).forEach((b) => b.classList.toggle('on', a.includes(b.dataset.cmp)));
    $('#cbar').classList.toggle('on', a.length > 0);
    $('#cbarT').textContent = a.length === 2 ? a.map((i) => OV.car(i).model).join('  ·  ') : t('cmp_one', { car: a[0] ? OV.car(a[0]).model : '' });
    $('#cbarGo').style.display = a.length === 2 ? '' : 'none';
    if (a.length === 2) $('#cbarGo').href = 'compare?a=' + a[0] + '&b=' + a[1];
  }
  grid.addEventListener('click', (e) => { const b = e.target.closest('.cmp'); if (!b) return; e.preventDefault(); OV.cmp.toggle(b.dataset.cmp); bar(); });
  $('#reset').onclick = reset;
  $('#cbarX').onclick = () => { sessionStorage.removeItem('ov_cmp'); bar(); };
  document.addEventListener('ov:lang', draw); addEventListener('pageshow', bar);
  draw();
})();
