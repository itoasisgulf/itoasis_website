// Home page story, driven by scroll: the marina at dusk, stepping on board, one scene per yacht, then out at sea past the skyline.
import { mergeGeometries } from '../vendor/utils/BufferGeometryUtils.js';
import { THREE, createStage, makeRenderer, loadYacht, loadCity, cityMaterial, hasWebGL, tex, bob, small, mark } from './ocean.js';
const LZ = window.LZ, T = window.T, V3 = THREE.Vector3;
const cl = (x) => Math.min(1, Math.max(0, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
const HALF = Math.PI / 2;

// one scene per yacht: backdrop colour matched to the yacht
export const SCENES = [
  { id: 'sultana-164', glow: '#2a55d8', from: -0.95, to: -0.5 },
  { id: 'aurelia-130', glow: '#c98a2e', from: 0.35, to: 0.8 },
  { id: 'sirocco-62', glow: '#a3122b', from: -1.0, to: -0.55 },
  { id: 'mahara-60', glow: '#d2602a', from: 0.4, to: 0.85 },
  { id: 'dana-55', glow: '#0d8f93', from: -0.95, to: -0.5 },
];
const N = SCENES.length;
// timeline, in screen heights of scrolling
const LEN = { arrive: 2.4, board: 1.3, yacht: 1.35, sea: 2.4 };
const T_BOARD = LEN.arrive, T_YACHTS = T_BOARD + LEN.board, T_SEA = T_YACHTS + N * LEN.yacht, T_END = T_SEA + LEN.sea;

function html(sec) {
  sec.style.height = `${(T_END + 1) * 100}vh`; sec.style.height = `${(T_END + 1) * 100}svh`;
  const draw = () => {
    sec.querySelector('.st-panels').innerHTML = SCENES.map((s, i) => { const y = LZ.yacht(s.id); return `<article class="st-panel" data-k="${i}" style="--g:${s.glow}">
      <div class="eyebrow">${T('type_' + y.type)}</div><h2>${window.yname(y)}</h2><p>${T('st_' + s.id)}</p>
      <dl><div><dt>${T('sp_length')}</dt><dd>${y.ft} ${T('ft')}</dd></div><div><dt>${T('sp_guests')}</dt><dd>${y.guests}</dd></div><div><dt>${T('sp_cabins')}</dt><dd>${y.cabins}</dd></div><div><dt>${T('sp_speed')}</dt><dd>${y.knots} ${T('knots')}</dd></div></dl>
      <div class="price"><b>${window.money(y.rate)}</b> <span>${T('per_hour')}</span></div>
      <div class="acts"><a class="btn gold" href="book?yacht=${y.id}">${T('y_book')}</a><a class="btn" href="view?id=${y.id}">${T('st_inside')}</a></div></article>`; }).join('');
    const names = [T('st_n_marina'), T('st_n_board'), ...SCENES.map((s) => window.yname(LZ.yacht(s.id))), T('st_n_sea')];
    sec.querySelector('.st-nav').innerHTML = names.map((n, i) => `<button type="button" data-s="${i}" aria-label="${n}"><span>${n}</span><i></i></button>`).join('');
  };
  draw(); document.addEventListener('lz:lang', draw);
}
const stops = [0, T_BOARD + 0.55, ...SCENES.map((_, i) => T_YACHTS + (i + 0.5) * LEN.yacht), T_SEA + 1.1];

function nameSprite() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 512; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, fog: false })); m.renderOrder = -5;
  m.userData.set = (txt) => {
    const g = c.getContext('2d'), ar = window.LANG === 'ar'; g.clearRect(0, 0, 2048, 512); let fs = 400; const f = () => { g.font = ar ? `700 ${fs}px Amiri, serif` : `500 ${fs}px Cormorant, "Times New Roman", serif`; };
    f(); const w = g.measureText(txt).width; if (w > 1960) { fs = fs * 1960 / w; f(); } g.textAlign = 'center'; g.textBaseline = 'middle'; const gr = g.createLinearGradient(0, 90, 0, 430); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, 'rgba(255,255,255,.62)'); g.fillStyle = gr; g.fillText(txt, 1024, 262); t.needsUpdate = true;
  };
  return m;
}
function glowTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,225,170,1)'); r.addColorStop(0.25, 'rgba(255,190,110,.45)'); r.addColorStop(1, 'rgba(255,160,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }
const breath = () => new Promise((r) => setTimeout(r, 60));

const pierLamps = () => [0, 16, 34, 54].map((z) => { const l = new THREE.PointLight('#ffbd78', 34, 16, 1.7); l.position.set(0, 2.6, z); return l; });
async function buildMarina() {
  const g = new THREE.Group();
  const [col, nor, rou] = await Promise.all([tex('tex/weathered_planks_diffuse.webp', { srgb: true }), tex('tex/weathered_planks_nor_gl.webp'), tex('tex/weathered_planks_rough.webp')]);
  const wood = new THREE.MeshStandardMaterial({ map: col, normalMap: nor, roughnessMap: rou, color: '#d9b48a', roughness: 0.75 });
  const plank = (w, l, x, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.35, l), wood), uv = m.geometry.attributes.uv, p = m.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getZ(i) / 2.4, p.getX(i) / 2.4); m.position.set(x, 0.95, z); m.receiveShadow = true; g.add(m); };
  plank(5, 118, 0, 58);
  const stone = new THREE.MeshStandardMaterial({ color: '#cfc4b2', roughness: 0.55 }), gold = new THREE.MeshStandardMaterial({ color: '#d8b46a', metalness: 1, roughness: 0.22 }), dark = new THREE.MeshStandardMaterial({ color: '#0d1420', metalness: 0.5, roughness: 0.35 });
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.5, 118), stone); e.position.set(s * 2.6, 0.98, 58); g.add(e); }
  const bulb = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.2, 1.2) }), gt = glowTex(), post = new THREE.CylinderGeometry(0.07, 0.09, 0.75, 12), cap = new THREE.CylinderGeometry(0.1, 0.1, 0.13, 12);
  const pile = new THREE.CylinderGeometry(0.2, 0.2, 4, 14);
  // posts, lamps and piles: each kind drawn in one go
  const at = { post: [], cap: [], pile: [] };
  for (let z = 1; z < 112; z += 7) for (const s of [-1, 1]) {
    at.post.push([s * 2.25, 1.5, z]); at.cap.push([s * 2.25, 1.92, z]); at.pile.push([s * 2.75, -0.2, z + 3.5]);
  }
  const many = (geo, mat, list) => { const m = new THREE.InstancedMesh(geo, mat, list.length), M = new THREE.Matrix4(); list.forEach((q, i) => m.setMatrixAt(i, M.makeTranslation(...q))); m.frustumCulled = false; g.add(m); return m; };
  const one = (geo, mat, list) => g.add(new THREE.Mesh(mergeGeometries(list.map((q) => geo.clone().translate(...q))), mat));
  one(post, dark, at.post); one(cap, bulb, at.cap); one(pile, dark, at.pile);
  // the glow around each lamp always faces the viewer
  many(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { m: { value: gt } }, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vU; void main(){ vU=uv; vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.); p.xy+=position.xy; gl_Position=projectionMatrix*p; }',
    fragmentShader: 'uniform sampler2D m; varying vec2 vU; void main(){ gl_FragColor=texture2D(m,vU);\n#include <colorspace_fragment>\n}' }), at.cap);
  // the gate
  const gate = new THREE.Group(); for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.42, 5.4, 0.42), dark); p.position.set(s * 2.75, 3.6, 0); const li = new THREE.Mesh(new THREE.BoxGeometry(0.05, 5, 0.05), bulb); li.position.set(s * 2.52, 3.6, 0.2); gate.add(p, li); }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(7.4, 1.05, 0.5), dark); beam.position.set(0, 6.3, 0); const line = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.04, 0.05), bulb); line.position.set(0, 5.76, 0.2); const rim = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.05, 0.54), gold); rim.position.set(0, 6.84, 0); gate.add(beam, line, rim);
  const c = document.createElement('canvas'); c.width = 1024; c.height = 144; const x = c.getContext('2d'); x.font = '600 104px Cormorant, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffe3ab'; try { x.letterSpacing = '26px'; } catch (e) { } x.fillText('LAZWARD', 522, 78);
  const st = new THREE.CanvasTexture(c); st.colorSpace = THREE.SRGBColorSpace; const sign = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.84), new THREE.MeshBasicMaterial({ map: st, transparent: true, toneMapped: false })); sign.position.set(0, 6.3, 0.27); gate.add(sign); gate.position.z = 62; g.add(gate);
  return g;
}

export function mountStory(sec) {
  html(sec);
  const canvas = sec.querySelector('canvas'), lines = [...sec.querySelectorAll('.st-line')], veil = sec.querySelector('.st-veil'), poster = sec.querySelector('.st-poster'), wait = sec.querySelector('.st-wait');
  let p = 0, pTo = 0, scene = -2;
  const read = () => { const r = sec.getBoundingClientRect(); pTo = Math.min(T_END, Math.max(0, -r.top / window.innerHeight)); };
  window.addEventListener('scroll', read, { passive: true }); read(); p = pTo;
  sec.querySelector('.st-nav').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) window.scrollTo({ top: sec.offsetTop + stops[+b.dataset.s] * window.innerHeight, behavior: Math.abs(stops[+b.dataset.s] - pTo) > 3 ? 'auto' : 'smooth' }); });
  const where = (q) => (q < T_BOARD ? 0 : q < T_YACHTS ? 1 : q < T_SEA ? 2 + Math.min(N - 1, Math.floor((q - T_YACHTS) / LEN.yacht)) : 2 + N);
  function ui(q) {
    const w = where(q);
    if (w !== scene) {
      scene = w; sec.querySelectorAll('.st-nav button').forEach((b, i) => b.classList.toggle('on', i === w)); document.body.dataset.scene = sec.dataset.scene = w < 2 ? 'marina' : w < 2 + N ? 'yacht' : 'sea';
      if (!canvas.isConnected) poster.src = w < 2 ? 'assets/img/story-marina.webp' : w < 2 + N ? `assets/img/${SCENES[w - 2].id}-sunset.webp` : 'assets/img/story-sea.webp';
    }
    const loc = w >= 2 && w < 2 + N ? (q - T_YACHTS) / LEN.yacht - (w - 2) : 0;
    sec.querySelectorAll('.st-panel').forEach((e, i) => { const on = i === w - 2 && loc > 0.12 && loc < 0.92; e.classList.toggle('on', on); });
    const L = [q < 0.7, q > 0.95 && q < 2.0, q > T_BOARD + 0.1 && q < T_YACHTS - 0.18, q > T_SEA + 0.15 && q < T_SEA + 1.15, q > T_SEA + 1.45];
    lines.forEach((l, i) => l.classList.toggle('on', L[i]));
    // dark curtain between scenes
    let v = 0; const near = (a, h) => Math.max(0, 1 - Math.abs(q - a) / h); v = Math.max(near(T_YACHTS, 0.2), near(T_SEA, 0.22)); for (let i = 1; i < N; i++) v = Math.max(v, near(T_YACHTS + i * LEN.yacht, 0.13)); veil.style.opacity = Math.min(1, v * 1.7).toFixed(3);
  }
  let renderer = null; if (hasWebGL()) { try { renderer = makeRenderer(canvas, { maxDpr: small() ? 1.5 : 1.6 }); } catch (e) { renderer = null; } }
  if (!renderer) { canvas.remove(); sec.querySelector('source').remove(); sec.classList.add('nogl'); wait.remove(); scene = -2; const f = () => { p = lerp(p, pTo, 0.2); ui(p); requestAnimationFrame(f); }; f(); return; }

  run().catch((e) => { console.warn('story', e); canvas.remove(); sec.querySelector('source').remove(); sec.classList.add('nogl'); wait.remove(); scene = -2; const f = () => { p = pTo; ui(p); requestAnimationFrame(f); }; f(); });
  async function run() {
    // the pier lamps stay in the scene (at zero) when the marina is hidden: a change in the number of lights would rebuild every shader
    const lamps = pierLamps(), files0 = [loadYacht('aurelia-130'), buildMarina(), loadCity()]; files0.forEach((f) => f.catch(() => 0));
    const s = await createStage(renderer, { lamps, prepare: [cityMaterial(), new THREE.MeshStandardMaterial(), new THREE.MeshBasicMaterial()] }), cam = s.camera; let tall = false;
    const need = { sky: s.preload('gold', 'dusk'), city: files0[2].then(s.warm), aur: files0[0].then(s.warm), pier: files0[1].then(s.warm), fonts: document.fonts ? Promise.all([document.fonts.load('500 40px Cormorant'), window.LANG === 'ar' ? document.fonts.load('700 40px Amiri', 'ي') : 0]).catch(() => 0) : 0 };
    const [, city, aur, pier] = await Promise.all([need.sky, need.city, need.aur, need.pier, need.fonts]);
    const files = {}; for (const k of ['day', 'gold', 'dusk']) files[k] = null;
    city.position.set(-330, 0, -2500); s.scene.add(city); s.onNight(city.userData.setNight);
    const marina = new THREE.Group(); marina.add(pier); s.scene.add(marina);
    const put = (y, x, z, rot) => { const h = new THREE.Group(); h.add(y); h.position.set(x, 0, z); h.rotation.y = rot; marina.add(h); y.userData.setNight(0.62); return h; };
    const berth = [put(aur, 0, -23.5, HALF)];
    const side = [['falak-95', 1, 27], ['mahara-60', 1, 13], ['layali-75', -1, 24], ['dana-55', -1, 11]];
    // the neighbours arrive a moment later, so the first picture is quick
    const later = side.map(([id, d, z]) => () => loadYacht(id).then((y) => s.ease(y)).then((y) => { const L = LZ.yacht(id).m; berth.push(put(y, d * (3.6 + L / 2), z, d > 0 ? 0 : Math.PI)); shadowKey = ''; }));

    // yachts for the single scenes
    const solo = new THREE.Group(), name = nameSprite(); solo.add(name); s.scene.add(solo); const yachts = {}; let shown = -1;
    const get = (id) => { if (!yachts[id]) { yachts[id] = { g: null }; loadYacht(id).then((g) => s.ease(g)).then((g) => { const h = new THREE.Group(); h.add(g); h.visible = false; g.userData.setNight(0.35); solo.add(h); yachts[id].g = h; yachts[id].y = g; yachts[id].top = new THREE.Box3().setFromObject(g).max.y; shown = -1; }).catch(() => { yachts[id] = null; }); } return yachts[id]; };
    document.addEventListener('lz:lang', () => { shown = -1; });

    const cp = new THREE.CatmullRomCurve3([[2.5, 9.5, 97], [0.5, 3.8, 76], [0, 2.75, 52], [0.3, 2.8, 26], [-0.6, 5.2, 6], [-4.4, 9.6, 1], [-8.4, 13.4, -10], [-5.2, 13.2, -20], [0, 11.6, -20.4], [0, 10.9, -21.2]].map((v) => new V3(...v)), false, 'centripetal');
    const lp = new THREE.CatmullRomCurve3([[0, 9, -60], [0, 5.4, 0], [0, 4.4, -20], [0, 4.8, -20], [0, 6, -20], [0, 7, -24], [-1, 8, -34], [0, 6.4, -46], [0, 7, -50], [0, 7.4, -50]].map((v) => new V3(...v)), false, 'centripetal');
    const pos = new V3(), look = new V3(), box = new THREE.Box3(); let shadowKey = '', mode = '';
    const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; tall = w / h < 0.85; cam.fov = tall ? 52 : 36; s.resize(w, h); };
    new ResizeObserver(size).observe(canvas); size();
    let open = false, vis = true, raf = 0, last = 0, slow = 0, dpr = renderer.getPixelRatio(); const kick = () => { if (open && vis && !document.hidden && !raf) raf = requestAnimationFrame(frame); };
    new IntersectionObserver((e) => { document.body.classList.toggle('in-story', e[0].isIntersecting); }, { rootMargin: '-50% 0px' }).observe(sec);
    new IntersectionObserver((e) => { vis = e[0].isIntersecting; kick(); }).observe(sec); document.addEventListener('visibilitychange', kick);
    const sky = async (a, b, mix, az, tag) => { if (!s.ready(a) || !s.ready(b)) { await s.preload(a, b); } await s.setSky(a, b, mix, az); };
    let skyTag = '', skyBusy = false; const setSky = (a, b, mix, az, studio, glow, gaz) => { const tag = [a, b, Math.round(mix * 40), az, studio, glow].join(); s.studio(studio, glow, gaz); if (tag === skyTag || skyBusy) return; skyBusy = true; skyTag = tag; sky(a, b, mix, az).finally(() => { skyBusy = false; }); };

    // one file after the other, each made ready in the background. The yachts further down only start once the visitor scrolls.
    async function more() {
      await s.ease(name); solo.add(name); // the big name behind each yacht
      for (const f of later) { await f().catch(() => 0); await breath(); }
      while (pTo < 0.15) await new Promise((r) => addEventListener('scroll', r, { once: true, passive: true }));
      for (const x of SCENES) { get(x.id); await breath(); while (yachts[x.id] && !yachts[x.id].g) await breath(); }
    }
    function frame(now) {
      raf = 0; if (!vis || document.hidden) return; raf = requestAnimationFrame(frame);
      const t = now / 1000, dt = Math.min(0.1, t - last || 0.016); last = t;
      if (dt > 0.036) { if (++slow > 45 && dpr > 1) { dpr = Math.max(1, dpr - 0.2); renderer.setPixelRatio(dpr); size(); slow = 0; } } else slow = Math.max(0, slow - 1);
      p = Math.abs(pTo - p) > 2.5 ? pTo : lerp(p, pTo, 1 - Math.pow(0.006, dt)); ui(p); const w = scene; view(w, p, t);
      s.render(t); if (!sec.classList.contains('live')) { sec.classList.add('live'); requestAnimationFrame(() => mark('3d-ready')); setTimeout(more, 150); }
    }
    function view(w, q, t) {
      const inM = w < 2, inY = w >= 2 && w < 2 + N; marina.visible = inM; lamps.forEach((l) => { l.intensity = inM ? 34 : 0; }); city.visible = !inY; solo.visible = !inM; name.visible = inY;
      if (cam.view) cam.clearViewOffset();
      if (inM) {
        const u = cl(q / T_YACHTS); cp.getPoint(Math.min(1, u * 1.02), pos); lp.getPoint(Math.min(1, u * 1.02), look); if (tall && u < 0.5) pos.x *= 0.4; if (!tall) look.x -= 13 * (window.LANG === 'ar' ? -1 : 1) * (1 - sm(q / 0.9)); const fv = (tall ? 52 : 36) + (tall ? 4 : 9) * sm((u - 0.6) / 0.3); if (Math.abs(cam.fov - fv) > 0.05) { cam.fov = fv; cam.updateProjectionMatrix(); }
        cam.position.copy(pos); cam.position.y += Math.sin(t * 0.8) * 0.03; cam.lookAt(look); 
        setSky('gold', 'dusk', 0.62 + 0.38 * sm(u), -1.95, 0); s.W.uCalm.value = 0.09; s.W.uWake.value = 0; s.W.uOff.value.set(0, 0); s.W.uUnder.value.set(0, 0.1, 0.13); s.W.uBoat.value.set(0, -23.5, 0, -1); s.W.uBoatSize.value.set(40, 8.1);
        berth.forEach((h, i) => { const b = bob(t + i * 7, 0.45, 26); h.children[0].position.y = b.y; h.children[0].rotation.x = b.r; h.children[0].rotation.z = b.p; });
        if (shadowKey !== 'm' + berth.length) { shadowKey = 'm' + berth.length; s.shadow(look.set(0, 2, 5), 74); }
      } else if (cam.fov !== (tall ? 52 : 36)) { cam.fov = tall ? 52 : 36; cam.updateProjectionMatrix(); }
      if (inM) { /* drawn above */ } else if (inY) {
        const i = w - 2, c = SCENES[i], y = get(c.id), u = cl((q - T_YACHTS) / LEN.yacht - i), sp = LZ.yacht(c.id), L = sp.m; if (i + 1 < N) get(SCENES[i + 1].id);
        setSky('dusk', 'night', 1, -1.2, 1, c.glow, 0); const th = lerp(c.from, c.to, sm(u)) + Math.sin(t * 0.25) * 0.02;
        if (shown !== i && y && y.g) { shown = i; Object.values(yachts).forEach((o) => { if (o && o.g) o.g.visible = o === y; }); name.userData.set(window.LANG === 'ar' ? sp.ar.replace(/\s*\d+$/, '') : sp.name.replace(/\s*\d+$/, '')); shadowKey = ''; }
        s.S.uGlowAz.value = Math.atan2(-Math.cos(th), -Math.sin(th));
        const a = cam.aspect, hf = Math.tan(cam.fov * Math.PI / 360) * a, wide = !tall && canvas.clientWidth > 900, share = wide ? 0.68 : 1;
        const R = L * 1.12 / (2 * hf * share) * lerp(1.12, 1, sm(u)), top = y && y.top ? y.top : L * 0.3; const cy = 0.055 * R + 1.2;
        cam.position.set(Math.sin(th) * R, cy, Math.cos(th) * R); cam.lookAt(0, wide ? top * 0.52 : top * 0.2, 0);
        const cw = canvas.clientWidth, ch = canvas.clientHeight, dir = window.LANG === 'ar' ? -1 : 1; if (wide) cam.setViewOffset(cw, ch, cw * 0.155 * dir, 0, cw, ch); else cam.setViewOffset(cw, ch, 0, ch * (tall ? 0.17 : 0.12), cw, ch);
        const nb = L * 0.42, nw = (R + nb) * 2 * hf * share * 0.96, nh = nw / 4; name.scale.set(nw / 4, nw / 4, 1); name.position.set(-Math.sin(th) * nb, Math.max(nh * 0.42, top * 0.82) + nh * (tall ? 0.26 : 0.12), -Math.cos(th) * nb); name.rotation.y = th; name.material.opacity = sm(u * 5) * sm((1 - u) * 6);
        s.sun.position.set(Math.sin(th + 0.9) * L * 1.6, L * 1.3, Math.cos(th + 0.9) * L * 1.6); s.sun.color.set('#fff3e2'); s.sun.intensity = 1.5; s.W.uCalm.value = 0.06; s.W.uWake.value = 0; s.W.uUnder.value.set(0, 0, 0); s.W.uBoat.value.set(0, 0, 1, 0); s.W.uBoatSize.value.set(L, sp.beam);
        if (y && y.g) { const b = bob(t, 0.35, L); y.g.position.set(0, b.y, 0); y.g.rotation.set(b.r, 0, b.p); if (shadowKey !== 'y' + i) { shadowKey = 'y' + i; s.st.sunDir.set(Math.sin(th + 0.9), 0.85, Math.cos(th + 0.9)).normalize(); s.shadow(look.set(0, 2, 0), L * 1.15); } }
      } else {
        const u = cl((q - T_SEA) / LEN.sea), y = get('sultana-164'), sp = LZ.yacht('sultana-164'), L = sp.m, n = sm((u - 0.18) / 0.62);
        if (n < 0.5) setSky('gold', 'dusk', n * 2, -1.95, 0); else setSky('dusk', 'night', n * 2 - 1, -1.95, 0);
        if (y && y.g) { if (shown !== 99) { shown = 99; Object.values(yachts).forEach((o) => { if (o && o.g) o.g.visible = o === y; }); shadowKey = ''; } y.y.userData.setNight(sm(u * 1.5)); const b = bob(t, 1.3, L); y.g.position.set(0, b.y, 0); y.g.rotation.set(b.r, 0, b.p + 0.012); if (shadowKey !== 's' + Math.round(n * 6)) { shadowKey = 's' + Math.round(n * 6); s.shadow(look.set(0, 3, 0), L * 1.15); } }
        const th = lerp(0.62, -0.3, sm(u)) + Math.sin(t * 0.1) * 0.02, ph = lerp(0.045, 0.13, sm(u)), hf = Math.tan(cam.fov * Math.PI / 360) * cam.aspect, R = Math.max(L * lerp(1.35, 1.75, u), L * 0.98 / (2 * hf) * lerp(1, 1.25, u));
        cam.position.set(Math.sin(th) * Math.cos(ph) * R, 1.8 + Math.sin(ph) * R, Math.cos(th) * Math.cos(ph) * R); cam.lookAt(0, tall ? 13 : 9, 0); cam.setViewOffset(canvas.clientWidth, canvas.clientHeight, 0, canvas.clientHeight * 0.17 * sm((q - T_SEA - 1.1) / 0.5), canvas.clientWidth, canvas.clientHeight); s.sun.intensity = s.st.sunI + 0.9 * n;
        s.W.uCalm.value = 0.24; s.W.uWake.value = 1; s.W.uOff.value.x = t * 7; s.W.uBoat.value.set(0, 0, 1, 0); s.W.uBoatSize.value.set(L, 10); s.W.uUnder.value.set(0, 0.16 * n, 0.2 * n);
      }
      if (mode !== sec.dataset.scene) { mode = sec.dataset.scene; if (mode === 'yacht') Object.values(yachts).forEach((o) => o && o.y && o.y.userData.setNight(0.35)); }
    }
    await s.setSky('gold', 'dusk', 0.62, -1.95); await s.early; window.__story = { s, view, jump: (x) => { p = pTo = x; }, get p() { return p; }, yachts, T_END }; 
    // draw the first view under the still picture and let the graphics chip finish it, then show it
    size(); p = pTo; ui(p); for (let i = 0; i < 2; i++) { view(scene, p, 0); s.render(0); await s.settled(); } wait.remove(); open = true; kick();
  }
}
