// Interactive 3D tour on the real yacht model: turn it, cut it open deck by deck, change the light.
import { THREE, createStage, makeRenderer, loadYacht, loadCity, cityMaterial, hasWebGL, bob, mark } from './ocean.js';
import { DECKS, buildDeck } from './interior.js';

const T = (k, v) => (window.T ? window.T(k, v) : k), LZ = window.LZ;
const lerp = (a, b, k) => a + (b - a) * k, V3 = THREE.Vector3;
const TIMES = ['day', 'gold', 'dusk', 'night'];

export function mountViewer(el, opts = {}) {
  const o = Object.assign({ embed: false, time: 0, deck: null }, opts);
  if (!hasWebGL()) { el.classList.add('v3d-off'); el.innerHTML = `<p class="v3d-msg" data-i="v_nogl">${T('v_nogl')}</p>`; return null; }
  el.classList.add('v3d'); if (o.embed) el.classList.add('embed');
  const old = el.querySelector('.v3d-poster'); // the page may already show the picture
  el.innerHTML = `<img class="v3d-poster" alt=""><canvas></canvas><div class="v3d-labels"></div>
    <div class="v3d-hint"><span data-i="v_hint">${T('v_hint')}</span></div>
    <div class="v3d-light" role="group"></div><div class="v3d-decks" role="group"></div>
    <aside class="v3d-panel" hidden></aside><div class="v3d-load"><i></i><span data-i="v_loading">${T('v_loading')}</span></div>`;
  const $ = (s) => el.querySelector(s), canvas = $('canvas'), labels = $('.v3d-labels'), elDecks = $('.v3d-decks'), elPanel = $('.v3d-panel'), elLight = $('.v3d-light'), elLoad = $('.v3d-load'), poster = old || $('.v3d-poster');
  if (old) $('.v3d-poster').replaceWith(old);
  let renderer; try { renderer = makeRenderer(canvas, { clip: true }); } catch (e) { el.classList.add('v3d-off'); el.innerHTML = `<p class="v3d-msg">${T('v_nogl')}</p>`; return null; }

  let stage = null, Y = null, sel = -1, time = o.time, timeTo = o.time, skyKey = '', skyBusy = false, visible = true, raf = 0, last = 0, lastTouch = 0, auto = true, job = 0, shift = 0, slow = 0, cityIn = 1;
  const cam = { th: -0.62, ph: 0.09, r: 60, ty: 4 }, to = { ...cam };
  const aspect = () => el.clientWidth / Math.max(1, el.clientHeight), HF = Math.tan(17 * Math.PI / 180);
  const fitR = (L, k = 1.12) => Math.max(L * 1.35, L * k / (2 * HF * aspect()));

  async function setYacht(spec) {
    const my = ++job; const pic = `assets/img/${spec.id}-view${aspect() < 0.9 ? '-tall' : ''}.webp`; if (poster.getAttribute('src') !== pic) poster.src = pic; elLoad.hidden = false; el.classList.remove('ready', 'inside'); elPanel.hidden = true; labels.innerHTML = '';
    try {
      const file = loadYacht(spec.id).then(async (y) => { while (!stage) await new Promise((r) => setTimeout(r, 15)); return stage.warm(y); }); file.catch(() => 0); // yacht, sky and water load side by side
      if (!stage) { const st = await createStage(renderer, { prepare: [cityMaterial(true), new THREE.MeshStandardMaterial({ transparent: true })] }); stage = st; size(); }
      await sky(); const whole = await file; if (my !== job) return;
      await stage.early; if (my !== job) return;
      if (Y) { stage.scene.remove(Y.group); }
      const box = new THREE.Box3().setFromObject(whole), L = spec.m, plan = LZ.deckPlan(spec), decks = DECKS[spec.id].map((d, i) => ({ ...d, key: plan[i].key, rooms: plan[i].rooms, cap: plan[i].cap, capKind: plan[i].capKind }));
      const group = new THREE.Group(); group.add(whole); stage.scene.add(group);
      Y = { spec, L, box, whole, group, decks, parts: null, low: null, high: null, lift: 0, spread: 0, night: -1 };
      stage.W.uBoat.value.set(0, 0, 1, 0); stage.W.uBoatSize.value.set(L * 0.94, spec.beam);
      sel = -1; buildUI(); select(-1, true); 
      // same angle as the still picture, so one melts into the other
      to.th = cam.th = -0.62; lastTouch = performance.now(); last = 0; renderer.toneMappingExposure = 1.05 + 0.25 * Math.min(1, time / 2.2); draw(performance.now()); await stage.settled(); if (my !== job) return;
      elLoad.hidden = true; el.classList.add('ready'); requestAnimationFrame(() => mark('3d-ready')); kick();
      if (!stage.city) { stage.city = true; loadCity(true).then((c) => stage.warm(c)).then((c) => { cityIn = 0; stage.city = c; c.userData.fade(0); c.position.set(-300, 0, -2700); stage.scene.add(c); stage.onNight(c.userData.setNight); }).catch(() => 0); }
    } catch (e) {
      if (my !== job) return; console.warn('viewer', e); elLoad.innerHTML = `<span>${T('v_fail')}</span><button type="button" class="btn sm">${T('v_retry')}</button>`;
      elLoad.querySelector('button').onclick = () => { elLoad.innerHTML = `<i></i><span>${T('v_loading')}</span>`; setYacht(spec); };
    }
  }
  function buildUI() {
    if (!Y) return;
    elDecks.innerHTML = `<button type="button" data-d="-1"><b>${T('v_ext')}</b></button>` + Y.decks.map((d, i) => `<button type="button" data-d="${i}"><b>${T('deck_' + d.key)}</b></button>`).reverse().join('') + `<button type="button" data-d="x"><b>${T('v_explode')}</b></button>`;
    elDecks.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.d === String(sel)));
    elLight.innerHTML = [['day', 0], ['gold', 1], ['night', 3]].map(([k, v]) => `<button type="button" data-t="${v}" class="${v === timeTo ? 'on' : ''}">${T('v_' + k)}</button>`).join('');
  }
  function panel() {
    if (!Y || sel === -1 || sel === 'x') { elPanel.hidden = true; labels.innerHTML = ''; return; }
    const d = Y.decks[sel]; elPanel.hidden = false;
    elPanel.innerHTML = `<div class="eyebrow">${window.yname(Y.spec)}</div><h3>${T('deck_' + d.key)}</h3>
      <p class="cap">${T(d.capKind === 'sleeps' ? 'v_sleeps' : 'v_upto', { n: d.cap })}</p>
      <ol>${d.rooms.map((r, i) => `<li><i>${i + 1}</i><span>${T('room_' + r.k)}</span>${r.g ? `<em>${T(r.k === 'crew' ? 'v_crew_n' : 'v_guests_n', { n: r.g })}</em>` : ''}</li>`).join('')}</ol>
      <button type="button" class="v3d-close" aria-label="${T('close')}">×</button>`;
    labels.innerHTML = d.rooms.map((r, i) => `<span class="v3d-dot" style="opacity:0"><i>${i + 1}</i><b>${T('room_' + r.k)}</b></span>`).join('');
  }
  // a copy of the yacht that only shows what lies between two heights
  async function slice(lo, hi) { const y = await loadYacht(Y.spec.id), a = new THREE.Plane(new V3(0, 1, 0), -lo), b = new THREE.Plane(new V3(0, -1, 0), hi); y.userData.mats.forEach((m) => { m.clippingPlanes = [a, b]; m.clipShadows = true; }); y.userData.cut = (l, h, dy) => { a.constant = -(l + dy); b.constant = h + dy; y.position.y = dy; }; y.userData.setNight(Math.max(0, Y.night)); y.userData.cut(lo, hi, 0); return y; }
  async function rooms(i) { const d = Y.decks[i]; if (!d.room) d.room = buildDeck(Y.whole, d, d.rooms, Y.L).then((g) => { d.g = g; return g; }).catch((e) => { d.room = null; throw e; }); return d.room; }

  async function select(k, instant) {
    if (!Y) return; const y = Y; sel = k; const L = Y.L, tall = aspect() < 0.9, d = Y.decks[k], Hh = Y.box.max.y;
    if (k === 'x') { to.ph = 0.36; to.r = fitR(L, 1.3) * (tall ? 1 : 1.12); to.ty = Hh * 0.5 + (Y.decks.length - 1) * gap() * 0.5; to.th = -0.7; }
    else if (k >= 0) { to.ph = tall ? 1.2 : 0.86; to.r = L * (tall ? 2.25 : 1.24); if (tall) to.th = -Math.PI / 2 + Math.round((to.th + Math.PI / 2) / (2 * Math.PI)) * 2 * Math.PI; to.ty = d.f + 0.4; }
    else { to.ph = 0.085; to.r = fitR(L); to.ty = Hh * 0.36; }
    auto = k === -1; elDecks.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.d === String(k))); el.classList.toggle('inside', k !== -1); panel();
    if (instant) Object.assign(cam, to); if (o.onDeck) o.onDeck(k); kick();
    if (k === -1) return;
    try {
      if (k === 'x') {
        if (!Y.parts) { const D = Y.decks, all = await Promise.all(D.map((q, i) => slice(bnd(i), bnd(i + 1)))); await Promise.all(D.map((q, i) => rooms(i))); if (Y !== y) return; Y.parts = all; all.forEach((p, i) => { p.visible = false; Y.group.add(p); if (!D[i].g.parent) Y.group.add(D[i].g); }); }
      } else {
        if (!Y.low) { const a = await slice(-30, 60), b = await slice(-30, 60); if (Y !== y) return; if (!Y.low) { Y.low = a; Y.high = b; Y.group.add(a, b); a.visible = b.visible = false; } }
        await rooms(k); if (Y !== y) return; if (!d.g.parent) Y.group.add(d.g);
        if (sel === k) { Y.lift = 0; Y.cut = k; }
      }
      Y.shadow = ''; kick();
    } catch (e) { console.warn('deck', e); }
  }
  // height where deck i begins
  const bnd = (i) => (i <= 0 ? -30 : i >= Y.decks.length ? 60 : Y.spec.type === 'sport' ? Y.decks[0].c : Y.decks[i].f - 0.1);
  const gap = () => 1.6 + Y.L * 0.035;

  // ---- input
  const ptr = new Map(); let down = null, pinch = 0;
  const clampR = (r) => Math.min(fitR(Y.L) * 1.7, Math.max(Y.L * 0.42, r));
  canvas.addEventListener('pointerdown', (e) => { ptr.set(e.pointerId, e); down = { t: performance.now(), moved: 0 }; try { canvas.setPointerCapture(e.pointerId); } catch (_) { } lastTouch = performance.now(); el.classList.add('used'); });
  canvas.addEventListener('pointermove', (e) => {
    const p = ptr.get(e.pointerId); if (!p) return;
    if (ptr.size === 1) { const dx = e.clientX - p.clientX, dy = e.clientY - p.clientY; if (down) down.moved += Math.abs(dx) + Math.abs(dy); to.th -= dx * 0.007; to.ph = Math.min(1.5, Math.max(0.02, to.ph + dy * 0.005)); }
    else if (ptr.size === 2) { ptr.set(e.pointerId, e); const [a, b] = [...ptr.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pinch && Y) to.r = clampR(to.r * pinch / d); pinch = d; if (down) down.moved += 99; }
    ptr.set(e.pointerId, e); lastTouch = performance.now();
  });
  const up = (e) => { ptr.delete(e.pointerId); pinch = 0; if (e.type === 'pointerup' && down && down.moved < 8 && performance.now() - down.t < 450) tap(e); if (!ptr.size) down = null; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', (e) => { if (!Y || (o.embed && !e.ctrlKey)) return; e.preventDefault(); to.r = clampR(to.r * (1 + Math.sign(e.deltaY) * 0.08)); lastTouch = performance.now(); }, { passive: false });
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  function tap(e) {
    if (!Y || !stage) return; const r = canvas.getBoundingClientRect(); v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(v2, stage.camera);
    let y = null, idx = null;
    if (sel === 'x' && Y.parts) { let best = 1e9; Y.parts.forEach((p, i) => { const h = ray.intersectObject(p, true).find((q) => { const yy = q.point.y - p.position.y; return yy >= bnd(i) && yy <= bnd(i + 1); }); if (h && h.distance < best) { best = h.distance; idx = i; } }); }
    else { const c = sel >= 0 ? Y.decks[sel].c : 1e9; const vis = Y.whole.visible; Y.whole.visible = true; const h = ray.intersectObject(Y.whole, true).find((q) => q.point.y - Y.group.position.y <= c); Y.whole.visible = vis; if (h) y = h.point.y - Y.group.position.y; }
    if (y != null) { idx = 0; Y.decks.forEach((d, i) => { if (y > bnd(i)) idx = i; }); }
    if (idx != null && idx !== sel) select(idx);
  }
  elDecks.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) select(b.dataset.d === 'x' ? 'x' : +b.dataset.d); });
  elLight.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; timeTo = +b.dataset.t; elLight.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); if (stage) stage.preload(...TIMES).catch(() => 0); });
  elPanel.addEventListener('click', (e) => { if (e.target.closest('.v3d-close')) select(-1); });
  document.addEventListener('lz:lang', () => { buildUI(); panel(); });

  function size() { const w = el.clientWidth, h = el.clientHeight; if (!w || !h || !stage) return; stage.camera.fov = 34; stage.resize(w, h); if (Y) { if (sel === -1) to.r = fitR(Y.L); else if (sel === 'x') to.r = fitR(Y.L, 1.3) * 1.12; } }
  new ResizeObserver(size).observe(el);
  const kick = () => { if (visible && !document.hidden && !raf && Y) raf = requestAnimationFrame(frame); };
  new IntersectionObserver((en) => { visible = en[0].isIntersecting; kick(); }, { threshold: 0.01 }).observe(el); document.addEventListener('visibilitychange', kick);
  function sky() {
    if (skyBusy) return null; const q = Math.round(time * 16) / 16, i = Math.min(2, Math.floor(q)), m = q - i, inside = sel !== -1, key = q + (inside ? 'i' : ''); if (key === skyKey) return null; skyBusy = true; const az = lerp(2.55, 3.95, Math.min(1, q));
    return (m > 0.001 ? stage.setSky(TIMES[i], TIMES[i + 1], m, az) : stage.setSky(TIMES[i], TIMES[i], 0, az)).then(() => { skyKey = key; if (Y) Y.shadow = ''; }).catch(() => 0).finally(() => { skyBusy = false; });
  }
  const tmp = new V3();
  function frame(now) {
    raf = 0; if (!visible || document.hidden || !Y) return; raf = requestAnimationFrame(frame); draw(now);
  }
  function draw(now) {
    const t = now / 1000, dt = Math.min(0.06, t - last || 0.016); last = t; const k = 1 - Math.pow(0.0025, dt), S = stage, c = S.camera;
    if (dt > 0.04) { if (++slow > 40 && renderer.getPixelRatio() > 1) { renderer.setPixelRatio(Math.max(1, renderer.getPixelRatio() - 0.25)); size(); slow = 0; } } else slow = Math.max(0, slow - 1);
    if (auto && now - lastTouch > 2500) to.th += dt * 0.1;
    for (const q of ['th', 'ph', 'r', 'ty']) cam[q] = lerp(cam[q], to[q], k);
    if (Math.abs(time - timeTo) > 0.004) time = lerp(time, timeTo, 1 - Math.pow(0.06, dt)); else time = timeTo; sky();
    const inside = sel !== -1, n = Math.max(0, Math.min(1, time / 2.2)); if (Math.abs(n - Y.night) > 0.01) { Y.night = n; [Y.whole, Y.low, Y.high, ...(Y.parts || [])].forEach((p) => p && p.userData.setNight(n)); }
    if (cityIn < 1) { cityIn = Math.min(1, cityIn + dt * 1.4); S.city.userData.fade(cityIn); }
    // which pieces show
    const x = sel === 'x' && Y.parts, cut = sel >= 0 && Y.low && Y.cut === sel; Y.spread = lerp(Y.spread, x ? 1 : 0, 1 - Math.pow(0.02, dt)); if (cut) Y.lift = Math.min(1, lerp(Y.lift, 1.06, 1 - Math.pow(0.02, dt))); const spreading = Y.parts && (x || Y.spread > 0.02) && !cut;
    Y.whole.visible = !cut && !spreading; if (Y.low) { Y.low.visible = !!cut; Y.high.visible = !!cut && Y.lift < 0.9; if (cut) { const h = Y.decks[sel].c; Y.low.userData.cut(-30, h, 0); Y.high.userData.cut(h, 60, Y.lift * Y.L * 0.75); } }
    if (Y.parts) Y.parts.forEach((p, i) => { p.visible = !!spreading; if (spreading) { p.userData.cut(bnd(i), bnd(i + 1), i * gap() * Y.spread); } });
    Y.decks.forEach((d, i) => { if (d.g) { d.g.visible = spreading ? true : cut && i === sel; d.g.position.y = spreading ? i * gap() * Y.spread : 0; } });
    // the sea steps back while you look inside, so the lower deck stays dry
    const wy = inside && (cut || x) && (sel === 0 || x) ? Math.min(-1.6, Y.box.min.y - 0.6) : 0; S.water.position.y = lerp(S.water.position.y, wy, k);
    const b = bob(t, inside ? 0 : 0.8, Y.L); Y.group.position.y = lerp(Y.group.position.y, b.y, 0.2); Y.group.rotation.x = lerp(Y.group.rotation.x, b.r, 0.2); Y.group.rotation.z = lerp(Y.group.rotation.z, b.p, 0.2);
    S.W.uUnder.value.set(0, 0.2 * n * n, 0.24 * n * n); S.W.uCalm.value = 0.13; renderer.toneMappingExposure = lerp(renderer.toneMappingExposure, inside ? 1.3 + 0.9 * n : 1.05 + 0.25 * n, k);
    const key = [cut ? sel : x ? 'x' : -1, Y.lift > 0.9, Math.round(Y.spread * 8), Y.decks.map((d) => (d.g ? 1 : 0))].join() + skyKey; if (key !== Y.shadow && !skyBusy) { Y.shadow = key; S.shadow(tmp.set(0, 2, 0), Y.L * (x ? 1.4 : 1.12)); }
    const ce = Math.cos(cam.ph), se = Math.sin(cam.ph), W = el.clientWidth, Hh = el.clientHeight;
    c.position.set(Math.sin(cam.th) * ce * cam.r, Math.max(1.3, cam.ty + se * cam.r), Math.cos(cam.th) * ce * cam.r); c.lookAt(0, cam.ty, 0);
    shift = lerp(shift, inside && sel !== 'x' ? (aspect() < 0.9 ? 1 : 2) : 0, k); if (shift > 0.02) { if (aspect() < 0.9) c.setViewOffset(W, Hh, 0, -0.105 * Hh * shift, W, Hh); else c.setViewOffset(W, Hh, (window.LANG === 'ar' ? -1 : 1) * 0.03 * W * shift, 0, W, Hh); } else if (c.view) c.clearViewOffset();
    S.render(t);
    if (cut && labels.children.length && Y.decks[sel].g) Y.decks[sel].g.userData.pos.forEach((p, i) => { const s = labels.children[i]; if (!s) return; tmp.copy(p).project(c); s.style.transform = `translate(${((tmp.x + 1) / 2 * W).toFixed(1)}px,${((1 - tmp.y) / 2 * Hh).toFixed(1)}px)`; s.style.opacity = tmp.z < 1 && Y.lift > 0.35 ? 1 : 0; });
  }
  const api = { setYacht, select, get yacht() { return Y; }, get sel() { return sel; }, get stage() { return stage; }, cam: to, renderer, hold() { lastTouch = Infinity; } }; el._viewer = api;
  setYacht(o.spec || LZ.YACHTS[0]).then(() => { if (o.deck != null) setTimeout(() => select(o.deck), 700); });
  return api;
}
