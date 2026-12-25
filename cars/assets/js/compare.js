// Compare two cars side by side.
(function () {
  const OV = window.OV, $ = OV.$, $$ = OV.$$, t = OV.t, esc = OV.esc;
  const q = new URLSearchParams(location.search), saved = OV.cmp.get();
  let a = OV.car(q.get('a')) || OV.car(saved[0]) || OV.CARS[0], b = OV.car(q.get('b')) || OV.car(saved[1]) || OV.CARS.find((c) => c.id !== a.id && c.body === a.body) || OV.CARS[1];
  if (b.id === a.id) b = OV.CARS.find((c) => c.id !== a.id);
  const N = (v) => (v ? OV.num(v) : '<small style="font-size:.6em">' + t('tbc') + '</small>');
  const ROWS = [['price', 'price', -1, (c) => OV.aed(c.price)], ['hp', 'sp_hp', 1, (c) => N(c.hp)], ['s', 'sp_s', -1, (c) => c.s.toFixed(1) + ' ' + t('un_s')], ['top', 'sp_top', 1, (c) => OV.num(c.top)], ['nm', 'sp_nm', 1, (c) => N(c.nm)], ['year', 'd_year', 1, (c) => c.year], ['km', 'd_km', -1, (c) => OV.num(c.km) + ' ' + t('u_km')]];
  function draw() {
    const opt = (cur, other) => OV.CARS.map((c) => '<option value="' + c.id + '"' + (c.id === cur.id ? ' selected' : '') + (c.id === other.id ? ' disabled' : '') + '>' + esc(OV.name(c)) + '</option>').join('');
    const card = (c, o, k) => '<div class="cmpc"><a href="car?id=' + c.id + '"><img src="' + OV.img(c) + '" alt="' + esc(OV.name(c)) + '" width="1200" height="750"></a><div class="in-c"><div class="mk" style="font-size:.66rem;letter-spacing:.24em;text-transform:uppercase;color:var(--a)">' + esc(c.make) + '</div><h3>' + esc(c.model) + '</h3><label class="field"><span>' + t('cp_change') + '</span><select data-k="' + k + '">' + opt(c, o) + '</select></label></div></div>';
    $('#cmpg').innerHTML = card(a, b, 'a') + card(b, a, 'b');
    $$('#cmpg select').forEach((s) => s.onchange = () => { const c = OV.car(s.value); if (!c) return; if (s.dataset.k === 'a') a = c; else b = c; draw(); });
    let wa = 0, wb = 0;
    $('#rows').innerHTML = ROWS.map((r) => {
      const va = a[r[0]], vb = b[r[0]], mx = Math.max(va, vb) || 1, win = va === vb || va === null || vb === null ? 0 : (va - vb) * r[2] > 0 ? 1 : 2; if (win === 1) wa++; if (win === 2) wb++;
      const pct = (v) => r[0] === 'year' ? Math.max(8, (v - 1950) / 76 * 100) : Math.max(6, v / mx * 100);
      return '<div class="crow rv"><div class="l"><div class="v ' + (win === 1 ? 'win' : '') + '">' + r[3](a) + '</div><div class="bar"><i data-w="' + pct(va) + '"></i></div></div><div class="lab">' + t(r[1]) + '</div><div class="r"><div class="v ' + (win === 2 ? 'win' : '') + '">' + r[3](b) + '</div><div class="bar"><i data-w="' + pct(vb) + '"></i></div></div></div>';
    }).join('') + [['d_eng', (c) => t('eng_' + c.eng)], ['d_drive', (c) => t('dr_' + c.drive)], ['d_seats', (c) => c.seats]].map((r) => '<div class="crow rv"><div class="l mut sm">' + r[1](a) + '</div><div class="lab">' + t(r[0]) + '</div><div class="r mut sm">' + r[1](b) + '</div></div>').join('');
    const fast = a.s <= b.s ? a : b, cheap = a.price <= b.price ? a : b;
    $('#verdict').innerHTML = '<div class="eyebrow">' + t('cp_ve') + '</div><h2 class="d3" style="margin:14px 0 10px">' + (wa === wb ? t('cp_tie') : t('cp_win', { car: esc(OV.name(wa > wb ? a : b)), n: Math.max(wa, wb), m: ROWS.length })) + '</h2><p class="mut">' + t('cp_vp', { fast: esc(OV.name(fast)), cheap: esc(OV.name(cheap)) }) + '</p><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px"><a class="btn solid" href="car?id=' + a.id + '">' + esc(a.model) + '</a><a class="btn solid" href="car?id=' + b.id + '">' + esc(b.model) + '</a><button class="btn" data-act="viewing">' + t('cp_both') + '</button></div>';
    OV.scan(document); setTimeout(() => $$('#rows .bar i').forEach((i) => { i.style.width = i.dataset.w + '%'; }), 120);
    history.replaceState(history.state, '', 'compare?a=' + a.id + '&b=' + b.id);
  }
  document.addEventListener('ov:lang', draw); draw();
})();
