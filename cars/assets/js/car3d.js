// Live 3D stage. Loads one licensed car model at a time and lights it like a studio.
import * as THREE from '../vendor/three.module.min.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import { MeshoptDecoder } from '../vendor/meshopt_decoder.module.js';
import { dress, applyPaint, applyLamps, paintOf, PAINTS, RIMS, CARS3D } from './dress.js';
const PI = Math.PI, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, sstep = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const OV = window.OV, rest = () => new Promise((r) => setTimeout(r));
const loader = new GLTFLoader(); try { MeshoptDecoder.useWorkers(2); } catch (e) { /* unpacked on the page instead */ } loader.setMeshoptDecoder(MeshoptDecoder);
// model files are packed once more with gzip
async function unpack(buf) {
  const b = new Uint8Array(buf); if (b[0] !== 0x1f || b[1] !== 0x8b) return buf;
  if (window.DecompressionStream) return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const out = (await import('../vendor/fflate.js')).gunzipSync(b); return out.buffer.slice(out.byteOffset, out.byteOffset + out.byteLength);
}
// Light maps are pictures: colour in the upper half, extra brightness in the lower half.
async function lightMap(r, name) {
  const url = OV.url3d.light(name), bm = await createImageBitmap(new Blob([await OV.grab(url)], { type: 'image/webp' }), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), w = bm.width, h = bm.height / 2;
  const t = new THREE.Texture(bm); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true;
  const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, colorSpace: THREE.LinearSRGBColorSpace });
  const m = new THREE.ShaderMaterial({ depthTest: false, toneMapped: false, uniforms: { t: { value: t } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: 'uniform sampler2D t;varying vec2 v;void main(){vec3 c=texture2D(t,vec2(v.x,.5+v.y*.5)).rgb;float g=texture2D(t,vec2(v.x,v.y*.5)).g;c=mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));gl_FragColor=vec4(min(c*exp2(g*15.9375),60000.),1.);}' });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), s = new THREE.Scene(); q.frustumCulled = false; s.add(q); const old = r.getRenderTarget(), tm = r.toneMapping; r.toneMapping = THREE.NoToneMapping; r.setRenderTarget(rt); r.render(s, new THREE.Camera()); r.setRenderTarget(old); r.toneMapping = tm;
  t.dispose(); m.dispose(); q.geometry.dispose(); bm.close(); rt.texture.mapping = THREE.EquirectangularReflectionMapping; return rt;
}

// Softboxes over a dark room, mixed with a real studio light map.
function studioScene(hdr) {
  const s = new THREE.Scene(); s.background = new THREE.Color('#0b0b0d');
  const L = (w, h, i, x, y, z, c = '#fff') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0.4, 0); s.add(m); };
  if (hdr) { const b = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ map: hdr, side: THREE.BackSide, color: '#707070' })); hdr.mapping = THREE.UVMapping; s.add(b); }
  L(9, 2.6, 7, 0, 7, 0); L(12, 0.7, 9, 0, 4, 8); L(12, 0.7, 7, 0, 4, -8); L(0.8, 4, 8, 9, 2.6, 2); L(0.8, 4, 8, -9, 2.6, -2); L(14, 2.2, 1.1, 0, 1.4, 11); L(14, 2.2, 0.9, 0, 1.4, -11);
  return s;
}
function floorTex() { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 20, 128, 128, 128); g.addColorStop(0, '#fff'); g.addColorStop(0.55, '#999'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); }

export class Stage {
  constructor(canvas, o = {}) {
    this.o = Object.assign({ alpha: true, interactive: true, auto: 0.12, lockY: false, accent: '#ff5a2a', fov: 26, el: 0.14, az: 0.78, zoom: 1, mirror: true, minEl: 0.02, fitY: 0.8 }, o);
    this.canvas = canvas; this.small = matchMedia('(max-width:800px)').matches;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1; r.outputColorSpace = THREE.SRGBColorSpace;
    this.pr = Math.min(window.devicePixelRatio || 1, this.small ? 1.75 : 2);
    r.setPixelRatio(this.pr); this.q = 1; this._qi = 0; this._ft = []; this._still = 0; this._ups = 0;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(this.o.fov, 1, 0.5, 80);
    this.az = this.taz = this.o.az; this.el = this.tel = this.o.el; this.zoom = this.tzoom = this.o.zoom;
    this.target = new THREE.Vector3(0, 0.6, 0); this.shift = new THREE.Vector2(0, 0); this.dim = { L: 4.6, W: 1, H: 1.25 };
    this.cfg = {}; this.lit = 0; this.tlit = 0; this.spin = 0; this.auto = this.o.auto; this.idle = 0; this.visible = true; this.dirty = true;
    this.root = new THREE.Group(); this.scene.add(this.root); this._floor(); this.env = ''; this.setEnv(this.o.env || 'studio');
    if (this.o.interactive) this._controls();
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas);
    this.io = new IntersectionObserver((e) => { this.visible = e[0].isIntersecting; if (this.visible) this.dirty = true; }); this.io.observe(canvas);
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; }); canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.dirty = true; });
    this.resize(); this._last = performance.now();
    const tick = (now) => { if (this.dead) return; this._raf = requestAnimationFrame(tick); this._frame(now); }; this._raf = requestAnimationFrame(tick);
  }
  _floor() {
    const f = this.floor = new THREE.Mesh(new THREE.CircleGeometry(7.5, 72), new THREE.MeshStandardMaterial({ color: '#050506', metalness: 0.2, roughness: 0.45, transparent: true, opacity: 0.86, alphaMap: floorTex(), depthWrite: false }));
    f.rotation.x = -PI / 2; f.renderOrder = 1; this.scene.add(f);
    const g = this.ring = new THREE.Mesh(new THREE.RingGeometry(3.15, 3.17, 128), new THREE.MeshBasicMaterial({ color: this.o.accent, transparent: true, opacity: 0.45, depthWrite: false })); g.rotation.x = -PI / 2; g.position.y = 0.003; g.renderOrder = 2; this.scene.add(g);
    const s = this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, color: 0x000000 })); s.rotation.x = -PI / 2; s.position.y = 0.005; s.renderOrder = 3; s.visible = false; this.scene.add(s);
  }
  // ----- light: studio, desert road or city rooftop at night -----
  setEnv(name) { if (this.env !== name) { this.env = name; this.envReady = this._env(name); } return this.envReady; }
  async _env(name) {
    const pm = new THREE.PMREMGenerator(this.r);
    const use = (sc, tex) => {
      if (this.dead || this.env !== name) return; const old = this._envRT; this._envRT = sc ? pm.fromScene(sc, 0.012) : pm.fromEquirectangular(tex); this.scene.environment = this._envRT.texture; if (old) old.dispose();
      const out = name !== 'studio'; this.scene.background = out ? this._envRT.texture : null; this.scene.backgroundBlurriness = 0.05; this.scene.backgroundIntensity = name === 'city' ? 0.16 : 0.42; this.r.toneMappingExposure = name === 'studio' ? 1 : name === 'city' ? 1.25 : 0.72;
      this.floor.material.color.set(name === 'desert' ? '#3a332c' : '#050506'); this.floor.material.opacity = out ? 0.94 : 0.86; this.dirty = true; pm.dispose();
    };
    try { const rt = await lightMap(this.r, name); use(name === 'studio' ? studioScene(rt.texture) : null, rt.texture); rt.dispose(); } catch (e) { if (name === 'studio' || !this.scene.environment) use(studioScene(null)); }
  }
  // ----- car: id is the model file, paint and rim can change live -----
  async setCar(cfg) {
    const newCar = cfg.id && cfg.id !== this.cfg.id; Object.assign(this.cfg, cfg);
    if (!newCar) { if (this.d) { this._paint(false); this._trim(); } this.dirty = true; return true; }
    const id = cfg.id, url = OV.url3d.model(id), say = (v) => { if (this.cfg.id === id) this.canvas.dispatchEvent(new CustomEvent('ov:load', { detail: v })); }; say(0);
    const g = await loader.parseAsync(await unpack(await OV.grab(url, { on: say })), ''); OV.drop(url); await this.envReady; while (this._making) await this._making; // never remove a car that is still being prepared
    if (this.dead || this.cfg.id !== id) return false;
    // the heavy steps are spread out, so nothing on the page freezes
    this._wait = true; this._drop(); const car = this.car = g.scene, d = this.d = dress(THREE, car, id); this.wheels = d.wheels;
    const an = this.r.capabilities.getMaxAnisotropy(); d.meshes.forEach((m) => { if (m.material.map) m.material.map.anisotropy = Math.min(4, an); });
    this.root.add(car); car.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(car); this.dim = { L: b.max.x - b.min.x, W: Math.min(1.08, (b.max.z - b.min.z) / 2), H: b.max.y, x0: b.min.x, x1: b.max.x, z: (b.max.z - b.min.z) / 2 };
    this.target.y = this.dim.H > 1.5 ? 0.76 : 0.6;
    const live = () => !this.dead && this.cfg.id === id && this.car === car; await rest(); if (!live()) return false; this._shadow(b); this._paint(true); this._trim(); applyLamps(d.lamps, this.lit);
    if (this.o.mirror && !this.small) { const m = this.mir = car.clone(); m.scale.y = -1; this.root.add(m); this.mwheels = []; m.traverse((o) => { if (/^wheel_/.test(o.name) && o.parent && !/^wheel_/.test(o.parent.name)) this.mwheels.push(o); }); }
    if (this._xr) this.xray(true); await rest(); if (!live()) return false;
    this._place(); this._making = this.r.compileAsync(this.scene, this.cam).catch(() => {}); await this._making; this._making = null; if (!live()) return false;
    const seen = new Set(); for (const o of d.meshes) for (const k of ['map', 'normalMap', 'roughnessMap', 'emissiveMap']) { const t = o.material[k]; if (t && !seen.has(t)) { seen.add(t); this.r.initTexture(t); if (seen.size % 3 === 0) await rest(); } } if (!live()) return false;
    this._wait = false; this._new = true; this.dirty = true; say(1); return true;
  }
  _drop() {
    if (!this.car) return; this.root.remove(this.car); if (this.mir) this.root.remove(this.mir); this.mir = null; const mats = new Set();
    this.car.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); mats.add(o.material); } }); mats.forEach((m) => { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); }); this.car = null; this.d = null;
  }
  // Soft contact shadow, measured from the real underside of the car.
  _shadow(b) {
    const w = 160, h = 96, pad = 0.75, X = (b.max.x - b.min.x) / 2 + pad, Z = (b.max.z - b.min.z) / 2 + pad, cx = (b.max.x + b.min.x) / 2, cz = (b.max.z + b.min.z) / 2;
    const cam = new THREE.OrthographicCamera(-X, X, Z, -Z, 0.01, 3), rt = new THREE.WebGLRenderTarget(w, h), s = new THREE.Scene(), bl = new THREE.MeshBasicMaterial({ color: '#fff', side: THREE.DoubleSide });
    cam.position.set(cx, -0.02, cz); cam.up.set(0, 0, -1); cam.lookAt(cx, 1, cz); s.background = new THREE.Color('#000'); s.overrideMaterial = bl; const par = this.car.parent; s.add(this.car);
    const grab = (far) => { cam.far = far; cam.updateProjectionMatrix(); this.r.setRenderTarget(rt); this.r.render(s, cam); const px = new Uint8Array(w * h * 4); this.r.readRenderTargetPixels(rt, 0, 0, w, h, px); const a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = px[i * 4] / 255; return a; };
    const blur = (a, R) => { for (let n = 0; n < 3; n++) for (const [dx, dy] of [[1, 0], [0, 1]]) { const o = new Float32Array(a.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let t = 0; for (let k = -R; k <= R; k++) { const xx = x + k * dx, yy = y + k * dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h) t += a[yy * w + xx]; } o[y * w + x] = t / (2 * R + 1); } a = o; } return a; };
    const tm = this.r.toneMapping; this.r.toneMapping = THREE.NoToneMapping; const all = blur(grab(3), 5), low = blur(grab(0.2), 2); this.r.setRenderTarget(null); this.r.toneMapping = tm; par.add(this.car); rt.dispose(); bl.dispose();
    const D = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, j = i * 4; D[j] = D[j + 1] = D[j + 2] = 0; D[j + 3] = 255 * Math.min(0.97, all[i] * 0.85 + low[i] * 0.8); }
    const t = new THREE.DataTexture(D, w, h); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; const S = this.shadow; if (S.material.map) S.material.map.dispose(); S.material.map = t; S.material.needsUpdate = true;
    S.scale.set(X * 2, -Z * 2, 1); S.material.side = THREE.DoubleSide; S.position.x = cx; S.position.z = cz; S.visible = true;
  }
  _paint(now) {
    const m = this.d.paint; if (!m) return; const p = paintOf(this.cfg.paint), g = this._goal = m.clone(); applyPaint(g, p); this._from = { c: m.color.clone(), me: m.metalness, r: m.roughness, k: m.clearcoat }; this._t = now ? 1 : 0; if (now) this._stepPaint(1);
  }
  _stepPaint(t) { const m = this.d.paint, a = this._from, g = this._goal; m.color.copy(a.c).lerp(g.color, t); m.metalness = lerp(a.me, g.metalness, t); m.roughness = lerp(a.r, g.roughness, t); m.clearcoat = lerp(a.k, g.clearcoat, t); }
  _trim() { const own = (CARS3D[this.cfg.id] || {}).own, k = this.cfg.rim || own; if (RIMS[k]) this.d.rims.forEach((m) => m.color.set(RIMS[k])); }
  lights(on) { this.tlit = on ? 1 : 0; this.dirty = true; }
  xray(on) {
    this._xr = on; if (!this.d) return; const f = (m) => { if (!m) return; m.transparent = on; m.opacity = on ? 0.1 : 1; m.depthWrite = !on; m.side = on ? THREE.FrontSide : THREE.DoubleSide; m.needsUpdate = true; }; f(this.d.paint); f(this.d.accent); this.dirty = true;
  }
  view(az, el, zoom) { if (az != null) this.taz = az; if (el != null) this.tel = el; if (zoom != null) this.tzoom = zoom; this.idle = 0; this.dirty = true; }
  rev(v) { this.spin = v; this.dirty = true; }
  _controls() {
    const c = this.canvas, pts = new Map(); let pinch = 0;
    c.style.touchAction = this.o.lockY ? 'pan-y' : 'none'; c.style.cursor = 'grab';
    c.addEventListener('pointerdown', (e) => { pts.set(e.pointerId, [e.clientX, e.clientY]); try { c.setPointerCapture(e.pointerId); } catch (_) {} c.style.cursor = 'grabbing'; this.idle = 0; this.vaz = 0; });
    c.addEventListener('pointermove', (e) => {
      const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY;
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) this.tzoom = clamp(this.tzoom * pinch / d, 0.5, 1.5); pinch = d; }
      else { this.taz -= dx * 0.008; this.vaz = -dx * 0.008; if (!this.o.lockY || e.pointerType === 'mouse') this.tel = clamp(this.tel + dy * 0.005, this.o.minEl, 1.25); }
      this.idle = 0; this.dirty = true;
    });
    const up = (e) => { pts.delete(e.pointerId); pinch = 0; c.style.cursor = 'grab'; if (this.vaz) this.taz += this.vaz * 10; this.vaz = 0; };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    if (this.o.wheelZoom) c.addEventListener('wheel', (e) => { e.preventDefault(); this.tzoom = clamp(this.tzoom * (1 + e.deltaY * 0.0012), 0.5, 1.5); this.idle = 0; this.dirty = true; }, { passive: false });
  }
  resize() { const w = this.canvas.clientWidth | 0, h = this.canvas.clientHeight | 0; if (!w || !h) return; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.dirty = true; }
  _place() {
    const B = this.dim, c = this.cam, vf = c.fov * PI / 360, hfT = Math.tan(vf) * c.aspect;
    const ce = Math.cos(this.el), se = Math.sin(this.el), sa = Math.sin(this.az), ca = Math.cos(this.az), t = this.target, vT = Math.tan(vf) * this.o.fitY; let d = 3;
    // far enough back that every corner of the car stays in the picture
    for (const X of [B.L / 2, -B.L / 2]) for (const Z of [B.W * 0.96, -B.W * 0.96]) for (const Y of [-t.y, B.H - t.y]) {
      const f = X * sa * ce + Y * se + Z * ca * ce, r = X * ca - Z * sa, u = Y * ce - (X * sa + Z * ca) * se; d = Math.max(d, Math.abs(r) / (hfT * 0.95) + f, Math.abs(u) / vT + f);
    }
    d *= this.zoom;
    c.position.set(t.x + d * Math.sin(this.az) * ce, Math.max(0.12, t.y + d * Math.sin(this.el)), t.z + d * Math.cos(this.az) * ce); c.lookAt(t);
    if (this.shift.x || this.shift.y) { const vh = 1000, vw = vh * c.aspect; c.setViewOffset(vw, vh, -this.shift.x * vw, -this.shift.y * vh, vw, vh); } else if (c.view) c.clearViewOffset();
    this.dist = d;
  }
  // Keeps movement smooth on slower devices: fewer pixels while moving, full sharpness at rest.
  _res(q) { if (q === this.q) return; this.q = q; this.r.setPixelRatio(Math.max(0.7, this.pr * q)); this.dirty = true; }
  _tune(ms, any) {
    const moving = any && (Math.abs(this.taz - this.az) + Math.abs(this.tel - this.el) + Math.abs(this.tzoom - this.zoom) > 0.025 || this.spin > 0), Q = [1, 0.75, 0.55, 0.42];
    if (!moving) { this._ft.length = 0; this._still++; if (this._still >= 9) this._res(any && this._qi ? 0.75 : 1); return; }
    if (this._still) { this._still = 0; this._res(Q[this._qi]); return; }
    this._ft.push(ms); if (this._ft.length < 14) return; const mid = this._ft.sort((a, b) => a - b)[7], avg = this._ft.reduce((a, b) => a + b, 0) / 14; this._ft.length = 0;
    if ((mid > 21 || avg > 26) && this._qi < 3) { this._qi++; this._good = 0; this._res(Q[this._qi]); }
    else if (avg < 17.6 && this._qi > 0 && this._ups < 2 && (this._good = (this._good || 0) + 1) > 14) { this._good = 0; this._ups++; this._qi--; this._res(Q[this._qi]); }
  }
  _frame(now) {
    const raw = now - this._last, dt = Math.min(0.05, raw / 1000); this._last = now; if (!this.visible || !this.car || this.lost || this._wait) return; this.idle += dt; let moving = false;
    if (this.auto && this.idle > 2.5 && !this.hold) { this.taz += this.auto * dt; moving = true; }
    const k = 1 - Math.exp(-dt * 7);
    for (const [a, b] of [['az', 'taz'], ['el', 'tel'], ['zoom', 'tzoom']]) if (Math.abs(this[b] - this[a]) > 1e-4) { this[a] += (this[b] - this[a]) * k; moving = true; }
    if (Math.abs(this.tlit - this.lit) > 0.003) { this.lit += (this.tlit - this.lit) * (1 - Math.exp(-dt * 6)); applyLamps(this.d.lamps, this.lit); moving = true; }
    if (this._t < 1) { this._t = Math.min(1, this._t + dt * 2.2); this._stepPaint(sstep(0, 1, this._t)); moving = true; }
    if (this.spin) { this.wheels.forEach((w) => { w.rotation.z -= this.spin * dt; }); if (this.mir) this.mwheels.forEach((w, i) => { w.rotation.z = this.wheels[i] ? this.wheels[i].rotation.z : 0; }); moving = true; }
    this._tune(raw, moving || this.dirty); if (!moving && !this.dirty) return;
    this.dirty = false; this._place(); this.r.render(this.scene, this.cam); if (this._new) { this._new = false; OV.mark('3d-ready'); this.canvas.dispatchEvent(new Event('ov:ready')); } if (this.afterRender) this.afterRender();
  }
  project(v, out) { const p = (this._pv || (this._pv = new THREE.Vector3())).copy(v).project(this.cam); out.x = (p.x * 0.5 + 0.5) * this.canvas.clientWidth; out.y = (-p.y * 0.5 + 0.5) * this.canvas.clientHeight; out.behind = p.z > 1; return out; }
  dispose() { this.dead = true; cancelAnimationFrame(this._raf); this.ro.disconnect(); this.io.disconnect(); this._drop(); this.r.dispose(); }
}
export { THREE, PAINTS, RIMS };
