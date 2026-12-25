// Trade-in valuation: two steps, an estimate from simple demo maths, nothing sent.
(function () {
  const OV = window.OV, $ = OV.$, $$ = OV.$$, t = OV.t, esc = OV.esc, el = $('#tform');
  const st = { car: '', year: '2023', km: '', band: 'b', cond: 'good', gcc: 'yes', step: 1 };
  const BAND = { a: 220000, b: 480000, c: 850000, d: 1700000 };
  function est() {
    const age = Math.max(0, 2026 - +st.year), km = Math.min(+st.km || 0, 250000);
    const v = BAND[st.band] * Math.pow(0.87, age) * (1 - km / 250000 * 0.38) * ({ ex: 1, good: 0.93, fair: 0.82 }[st.cond]) * (st.gcc === 'yes' ? 1 : 0.9);
    return [Math.round(v * 0.94 / 1000) * 1000, Math.round(v * 1.06 / 1000) * 1000, v / BAND[st.band]];
  }
  const opts = (g, list) => '<div class="opts" data-g="' + g + '">' + list.map((o) => '<button type="button" class="opt ' + (st[g] === o[0] ? 'on' : '') + '" data-v="' + o[0] + '"><span>' + o[1] + '</span>' + (o[2] ? '<small>' + o[2] + '</small>' : '') + '</button>').join('') + '</div>';
  function draw() {
    if (st.step === 3) return;
    const ys = []; for (let y = 2026; y >= 2012; y--) ys.push(y);
    if (st.step === 1) {
      el.innerHTML = '<div class="eyebrow">' + t('ti_s1') + '</div><div class="steps"><i class="on"></i><i></i></div><div class="form">' +
        '<label class="field" data-f="car"><span>' + t('ti_car') + '</span><input name="car" maxlength="60" autocomplete="off" placeholder="' + t('ti_car_ph') + '"><em class="err">' + t('er_car') + '</em></label>' +
        '<div class="two"><label class="field"><span>' + t('d_year') + '</span><select name="year">' + ys.map((y) => '<option>' + y + '</option>').join('') + '</select></label>' +
        '<label class="field" data-f="km"><span>' + t('ti_km') + '</span><input name="km" inputmode="numeric" maxlength="9" autocomplete="off" dir="ltr" placeholder="25,000"><em class="err">' + t('er_km') + '</em></label></div>' +
        '<div class="flabel">' + t('ti_band') + '</div>' + opts('band', [['a', t('ti_ba')], ['b', t('ti_bb')], ['c', t('ti_bc')], ['d', t('ti_bd')]]) +
        '<div class="flabel">' + t('ti_cond') + '</div>' + opts('cond', [['ex', t('ti_ex'), t('ti_ex_s')], ['good', t('ti_good'), t('ti_good_s')], ['fair', t('ti_fair'), t('ti_fair_s')]]) +
        '<div class="flabel">' + t('ti_gcc') + '</div>' + opts('gcc', [['yes', t('yes')], ['no', t('no')]]) +
        '<div class="acts"><button class="btn solid" id="tNext">' + t('ti_see') + '</button></div></div>';
      $('[name=car]', el).value = st.car; $('[name=year]', el).value = st.year; $('[name=km]', el).value = st.km;
      for (const g of ['band', 'cond', 'gcc']) OV.pick(el, '[data-g=' + g + '] .opt', (v) => { st[g] = v; });
      $('#tNext').onclick = () => {
        const car = $('[name=car]', el).value.trim(), km = OV.latin($('[name=km]', el).value).replace(/[\s,.]/g, '');
        st.car = car; st.year = $('[name=year]', el).value; st.km = km;
        const b1 = car.replace(/[^\p{L}\p{N}]/gu, '').length < 2, b2 = !/^\d{1,6}$/.test(km) || +km > 600000;
        $('[data-f=car]', el).classList.toggle('bad', b1); $('[data-f=km]', el).classList.toggle('bad', b2);
        if (b1 || b2) { $('.bad input', el).focus(); return; }
        st.step = 2; draw(); el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    } else {
      const e = est();
      el.innerHTML = '<div class="eyebrow">' + t('ti_s2') + '</div><div class="steps"><i class="on"></i><i class="on"></i></div><div class="est"><div class="mut sm">' + esc(st.car) + ' · <span class="ltr">' + st.year + ' · ' + OV.num(st.km) + ' km</span></div><b><span id="eLo">0</span> &ndash; <span id="eHi">0</span></b><div class="mut sm">' + t('aed') + '</div><div class="gauge"><i id="gDot"></i></div><div class="sm mut" style="display:flex;justify-content:space-between"><span>' + t('ti_low') + '</span><span>' + t('ti_high') + '</span></div></div>' +
        '<p class="mut sm" style="margin:14px 0 18px">' + t('ti_est_note') + '</p><div class="form">' + OV.fieldsHTML() +
        '<label class="field"><span>' + t('ti_want') + '</span><select name="want"><option value="">' + t('ti_want_none') + '</option>' + OV.CARS.map((c) => '<option value="' + c.id + '">' + esc(OV.name(c)) + '</option>').join('') + '</select></label>' +
        '<p class="demo">' + t('demo_note') + '</p><div class="acts"><button class="btn" id="tBack">' + t('back') + '</button><button class="btn solid" id="tSend">' + t('ti_send') + '</button></div></div>';
      OV.apply(el); OV.count($('#eLo'), e[0]); OV.count($('#eHi'), e[1]);
      setTimeout(() => { $('#gDot').style.left = Math.max(4, Math.min(96, e[2] * 110)) + '%'; }, 100);
      for (const n of ['name', 'phone', 'email']) if (st[n]) $('[name=' + n + ']', el).value = st[n];
      $('#tBack').onclick = () => { st.step = 1; draw(); };
      $('#tSend').onclick = () => {
        if (!OV.readFields(el, st)) return;
        const w = OV.car($('[name=want]', el).value); st.step = 3;
        el.innerHTML = OV.doneHTML(t('ti_done_t'), t('ti_done_p'), [[t('ti_car'), esc(st.car) + ' <span class="ltr">' + st.year + '</span>'], [t('ti_range'), OV.aed(e[0]) + ' &ndash; ' + OV.aed(e[1])]].concat(w ? [[t('ti_want'), esc(OV.name(w))]] : []));
        OV.apply(el); $('[data-close]', el).textContent = t('ti_again'); $('[data-close]', el).onclick = () => { Object.assign(st, { car: '', km: '', step: 1 }); draw(); };
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    }
  }
  document.addEventListener('ov:lang', draw); draw();
})();
