// Loads the 3D early and quietly, and shows a sharp still of the same car, same angle, until the live one is ready.
(function () {
  const OV = window.OV, D = document, got = {}, PI = Math.PI;
  const cn = navigator.connection; OV.lite = !!(cn && (cn.saveData || /2g/.test(cn.effectiveType || '')));
  // one download per file, shared by whoever asks first
  OV.grab = function (url, o) {
    o = o || {}; let g = got[url];
    if (!g) {
      g = got[url] = { on: [], v: 0 };
      g.p = fetch(url, { priority: o.low ? 'low' : 'high' }).then(async (r) => {
        if (!r.ok) throw new Error(url); const n = +r.headers.get('content-length') || 0; if (!r.body || !n) return r.arrayBuffer();
        const rd = r.body.getReader(), all = []; let k = 0; for (;;) { const x = await rd.read(); if (x.done) break; all.push(x.value); k += x.value.length; g.v = Math.min(0.95, k / n); g.on.forEach((f) => f(g.v)); }
        const b = new Uint8Array(k); let at = 0; all.forEach((c) => { b.set(c, at); at += c.length; }); return b.buffer;
      });
      g.p.catch(() => { delete got[url]; });
    }
    if (o.on) { g.on.push(o.on); o.on(g.v); } return g.p;
  };
  OV.drop = (url) => { delete got[url]; };
  const base = new URL('assets/', D.baseURI).href;
  OV.url3d = { model: (m) => base + 'models/' + m + '.glbz', light: (n) => base + 'env/' + n + '.webp', still: (m, s) => base + 'img/still/' + m + '_' + s + '.webp' };
  // everything a car needs, fetched side by side
  OV.warm = function (m, o) { OV.grab(OV.url3d.model(m), o).catch(() => {}); OV.grab(OV.url3d.light('studio'), o).catch(() => {}); };
  OV.mods = function () {
    if (OV.mods.done) return; OV.mods.done = 1;
    ['js/car3d.js', 'js/dress.js', 'vendor/three.module.min.js', 'vendor/GLTFLoader.js', 'vendor/BufferGeometryUtils.js', 'vendor/meshopt_decoder.module.js'].forEach((f) => { const l = D.createElement('link'); l.rel = 'modulepreload'; l.href = base + f; l.setAttribute('fetchpriority', 'low'); D.head.appendChild(l); });
  };
  OV.mark = (n) => { if (!performance.getEntriesByName(n).length) performance.mark(n); };

  // Length, half width, height and aim point of each model in metres.
  OV.DIM = { huracan: [4.46,1.08,1.187,0.6], turbos: [4.54,1.019,1.269,0.6], db4: [4.477,0.86,1.373,0.6], ghost: [5.4,1.08,1.573,0.76], aventador: [4.78,1.08,1.884,0.76], amggt: [4.55,1.077,1.285,0.6], urus: [5.11,1.08,1.594,0.76], veneno: [5.019,1.08,1.18,0.6], slr: [4.66,0.984,1.303,0.6], p930: [4.29,0.954,1.65,0.76], r8: [4.43,1.024,1.238,0.6], roadster: [4.069,0.838,1.045,0.6] };
  // How the stills were taken: picture shape, and how much more than the screen they cover.
  OV.SHOT = { az: 0.8, el: 0.14, zoom: 1.02, fitY: 0.72, w: { a: 2.09, rw: 1.35, rh: 1.12 }, s: { a: 0.6, rw: 1, rh: 1.12 } };
  // the camera distance the live stage would choose (same sum as in car3d.js)
  OV.dist = function (B, aspect, o) {
    const vf = 26 * PI / 360, hT = Math.tan(vf) * aspect, vT = Math.tan(vf) * o.fitY, ce = Math.cos(o.el), se = Math.sin(o.el), sa = Math.sin(o.az), ca = Math.cos(o.az); let d = 3;
    for (const X of [B[0] / 2, -B[0] / 2]) for (const Z of [B[1] * 0.96, -B[1] * 0.96]) for (const Y of [-B[3], B[2] - B[3]]) {
      const f = X * sa * ce + Y * se + Z * ca * ce, r = X * ca - Z * sa, u = Y * ce - (X * sa + Z * ca) * se; d = Math.max(d, Math.abs(r) / (hT * 0.95) + f, Math.abs(u) / vT + f);
    }
    return d * o.zoom;
  };
  // box: the element that holds the canvas, o: how that stage is set up
  OV.still = function (box, m, o) {
    const B = OV.DIM[m], S = OV.SHOT; o = Object.assign({ az: S.az, el: S.el, zoom: 1, fitY: 0.8, sx: 0, sy: 0 }, o); if (!B) return null;
    const img = new Image(); img.className = 'still'; img.alt = ''; img.decoding = 'async'; img.setAttribute('fetchpriority', 'high'); img.draggable = false; let set = '';
    const fit = () => {
      const W = box.clientWidth, H = box.clientHeight; if (!W || !H) return; const k = W / H > 1.3 ? 'w' : 's', s = S[k], q = OV.dist(B, s.a, S) / OV.dist(B, W / H, o);
      const h = s.rh * H * q, w = s.rw * s.a * H * q; img.style.cssText = 'width:' + w + 'px;height:' + h + 'px;left:' + (W / 2 + o.sx * W - w / 2) + 'px;top:' + (H / 2 + o.sy * H - h / 2) + 'px';
      if (set !== k) { set = k; img.src = OV.url3d.still(m, k); }
    };
    fit(); box.insertBefore(img, o.before || null); addEventListener('resize', fit);
    return { img, ready: () => img.decode(), off: () => { removeEventListener('resize', fit); img.classList.add('gone'); setTimeout(() => img.remove(), 700); } };
  };
  // after the opening curtain has gone up, so the mark is honest
  OV.shown = function () { const c = D.getElementById('curtain'); return new Promise((r) => { const f = () => requestAnimationFrame(() => (!c || c.getBoundingClientRect().bottom < innerHeight * 0.25 ? r() : f())); f(); }); };

  if (D.body.dataset.page === 'atelier') {
    const q = new URLSearchParams(location.search), car = OV.car(q.get('car')) || OV.CARS[0], sc = q.get('scene'), cv = D.getElementById('atCv'); OV.warm(car.m3); if (sc === 'desert' || sc === 'city') OV.grab(OV.url3d.light(sc)).catch(() => {});
    const go = () => { const s = OV.first = OV.still(cv.parentElement, car.m3, { zoom: 1.02, fitY: 0.72, sy: 0.05, before: cv }); if (s) s.ready().then(OV.shown).then(() => OV.mark('picture-ready')).catch(() => {}); };
    // the dock under the stage gets its height from its buttons, so wait until they are drawn
    if (window.__dock) go(); else D.addEventListener('ov:dock', go, { once: true });
  }
})();
