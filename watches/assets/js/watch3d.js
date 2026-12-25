// 3D watches: licensed glTF models (see docs/credits.md), recoloured, re-dialled and animated here.
import * as T from 'three';
import { GLTFLoader } from '../vendor/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../vendor/libs/meshopt_decoder.module.js';
export { hasGL } from './cards.js';

const BASE = new URL('../', import.meta.url).href, TAU = Math.PI * 2;
export const METALS = {
  steel: { c: 0xd3d6da, r: .13 }, gold: { c: 0xf0b955, r: .13 }, rose: { c: 0xe9a888, r: .13 },
  platinum: { c: 0xf0f1f3, r: .1 }, dlc: { c: 0x1d1d21, r: .3 }, titanium: { c: 0x8b8e94, r: .3 }
};
const LUME = 0x7dffc9;
const lum = hex => { const c = new T.Color(hex); return .2126 * c.r + .7152 * c.g + .0722 * c.b; };
const cv = n => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
const tex = (c, flip = true) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.flipY = flip; return t; };

const nap = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); }); // lets the page breathe between heavy steps
const calm = fn => window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 1200 }) : setTimeout(fn, 300);
export const mark = n => { if (!performance.getEntriesByName(n).length) performance.mark(n); };

// only the lettering a watch really uses
const face = (f, t) => document.fonts ? Promise.race([document.fonts.load(f, t).catch(() => {}), new Promise(r => setTimeout(r, 1800))]) : Promise.resolve();
export const fontsReady = s => Promise.all([face('600 40px "Cormorant Garamond"'), face('700 40px "Manrope"')].concat(!s || s.idx === 'indic' ? face('700 40px "DM Digits"', '١٢') : []));
const ENG_FACE = { script: ['italic 500 40px "Cormorant Garamond"'], arabic: ['700 40px "Amiri"', 'دار'] };

// ---------- model files, each fetched once and only when needed ----------
const gl = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), cache = new Map();
const PRE = window.DM_PRE = window.DM_PRE || {}; // the page head may have started some of these already
const bytes = u => { const p = PRE[u] || fetch(BASE + u).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.arrayBuffer(); }); delete PRE[u]; return p; };
function file(n) {
  if (!cache.has(n)) cache.set(n, bytes('models/' + n + '.glb').then(b => gl.parseAsync(b, BASE)).then(g => g.scene).catch(e => { cache.delete(n); throw e; }));
  return cache.get(n);
}
let printImg = null;
const pilotPrint = () => printImg || (printImg = new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = BASE + 'img/pilot_print.webp'; }));
export const filesFor = s => s.body === 'pilot' ? ['pilot'] : s.body === 'zodiac' ? ['zodiac'] : s.body === 'pocket' ? ['pocket'] : [s.body === 'chrono' ? 'chrono' : 'sport3', 'strap_' + (s.strap || 'bracelet')];
export const preload = s => Promise.all(filesFor(s).map(file)).catch(() => {});

// Studio light: a small picture on a log scale (tools/light_pack.mjs), unpacked to real brightness here.
const SKY = [3504, 200];
const unpack = async (b, L) => { // runs in a worker: picture to half floats
  const im = await createImageBitmap(new Blob([b], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), W = im.width, H = im.height;
  const c = self.OffscreenCanvas ? new OffscreenCanvas(W, H) : Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const s = g.getImageData(0, 0, W, H).data, d = new Uint16Array(W * H * 4); for (let i = 0; i < s.length; i += 4) { d[i] = L[s[i]]; d[i + 1] = L[s[i + 1]]; d[i + 2] = L[s[i + 2]]; d[i + 3] = 15360; } return { d, W, H };
};
async function sky() {
  const L = new Uint16Array(256), m = Math.log2(1 + SKY[0] * SKY[1]); for (let i = 0; i < 256; i++) L[i] = T.DataUtils.toHalfFloat((Math.pow(2, i / 255 * m) - 1) / SKY[1]);
  const b = await bytes('env/studio.webp'); let o;
  try {
    if (!self.OffscreenCanvas) throw 0; const u = URL.createObjectURL(new Blob(['const unpack = ' + unpack + '; onmessage = e => unpack(e.data[0], e.data[1]).then(o => postMessage(o, [o.d.buffer]), () => postMessage(0));'], { type: 'text/javascript' })), w = new Worker(u);
    o = await new Promise((ok, no) => { w.onmessage = e => e.data ? ok(e.data) : no(0); w.onerror = no; setTimeout(no, 2500); w.postMessage([b, L]); }).finally(() => { w.terminate(); URL.revokeObjectURL(u); });
  } catch (e) { o = await unpack(b, L); }
  const t = new T.DataTexture(o.d, o.W, o.H, T.RGBAFormat, T.HalfFloatType); t.colorSpace = T.LinearSRGBColorSpace; t.minFilter = t.magFilter = T.LinearFilter; t.generateMipmaps = false; t.flipY = true; t.needsUpdate = true; return t;
}
let hdr = null; const envs = new WeakMap();
function studio(renderer, done) {
  if (envs.has(renderer)) return done(envs.get(renderer));
  hdr = hdr || sky().catch(e => { hdr = null; throw e; });
  const p = new T.PMREMGenerator(renderer); p.compileEquirectangularShader();
  hdr.then(t => { t.mapping = T.EquirectangularReflectionMapping; const e = p.fromEquirectangular(t).texture; p.dispose(); envs.set(renderer, e); done(e); }).catch(() => {});
}

// ---------- dial, drawn to fit the real dial plate ----------
const ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'], INDIC = ['١٢', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '١٠', '١١'];
const inkOf = s => lum(s.dial) > .38 ? '#1b1813' : '#f3ecdc';
function crescent(g, x, y, r, col) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, .62, TAU - .62); g.arc(x + r * .42, y, r * .74, TAU - .86, .86, true); g.closePath(); g.fill(); }
function finish(g, s, R) {
  const N = R * 2; g.fillStyle = s.dial; g.fillRect(-R, -R, N, N);
  if (s.finish === 'guilloche') {
    for (let k = 0; k < 120; k++) { const a = k / 120 * TAU, d = R * .5; g.strokeStyle = k % 2 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.2)'; g.lineWidth = 2; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, d, 0, TAU); g.stroke(); }
  } else if (s.finish === 'meteor') {
    for (let i = 0; i < 320; i++) { const a = [.5, 1.6, 2.6][i % 3] + (Math.random() - .5) * .12, x = (Math.random() - .5) * N, y = (Math.random() - .5) * N, l = 60 + Math.random() * 380; g.strokeStyle = `rgba(${Math.random() > .45 ? '255,255,255' : '0,0,0'},${.04 + Math.random() * .13})`; g.lineWidth = 1 + Math.random() * 8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  } else if (s.finish === 'matte') {
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${Math.random() > .5 ? '255,255,255' : '0,0,0'},.03)`; g.fillRect((Math.random() - .5) * N, (Math.random() - .5) * N, 2, 2); }
  } else {
    for (let i = 0; i < 1500; i++) { const a = Math.random() * TAU; g.strokeStyle = `rgba(${Math.random() > .5 ? '255,255,255' : '0,0,0'},${.015 + Math.random() * .045})`; g.lineWidth = 1 + Math.random(); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * R, Math.sin(a) * R); g.stroke(); }
  }
  const vg = g.createRadialGradient(0, 0, R * .3, 0, 0, R); vg.addColorStop(0, 'rgba(255,255,255,.05)'); vg.addColorStop(.65, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.38)'); g.fillStyle = vg; g.fillRect(-R, -R, N, N);
}
function dialCanvas(s, mm) { // mm: half width of the plate the canvas covers
  const N = 1024, c = cv(N), g = c.getContext('2d'), R = N / 2, u = R / mm, ink = inkOf(s); g.translate(R, R); finish(g, s, R);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (mm > 16) { // outer ring with the minute track
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, h = i % 5 === 0; g.strokeStyle = ink; g.globalAlpha = h ? 1 : .75; g.lineWidth = h ? 7 : 3.5; g.beginPath(); g.moveTo(Math.sin(a) * 15.15 * u, -Math.cos(a) * 15.15 * u); g.lineTo(Math.sin(a) * 15.95 * u, -Math.cos(a) * 15.95 * u); g.stroke(); }
    g.globalAlpha = 1; return c;
  }
  const num = s.idx && s.idx !== 'baton';
  if (num) {
    const set = s.idx === 'roman' ? ROMAN : INDIC; g.fillStyle = ink; g.font = s.idx === 'roman' ? `600 ${2.9 * u}px "Cormorant Garamond", serif` : `700 ${3.5 * u}px "DM Digits", serif`;
    for (let i = 0; i < 12; i++) { if (i === 3) continue; if (s.body === 'chrono' && (i === 6 || i === 9)) continue; const a = i / 12 * TAU, r = 12.3 * u; g.save(); g.translate(Math.sin(a) * r, -Math.cos(a) * r); if (s.idx === 'roman') g.rotate(a > Math.PI / 2 && a < Math.PI * 1.5 ? a + Math.PI : a); g.fillText(set[i], 0, s.idx === 'indic' ? -.3 * u : .1 * u); g.restore(); }
  }
  const chrono = s.body === 'chrono', y0 = chrono ? -9.1 : num ? -8.2 : -8.6;
  crescent(g, 0, y0 * u, .95 * u, ink); g.fillStyle = ink;
  g.font = `600 ${1.35 * u}px "Cormorant Garamond", serif`; g.fillText((s.brand || 'Dar Miqat').toUpperCase(), 0, (y0 + 2.1) * u);
  if (!chrono) { g.font = `600 ${.72 * u}px "Manrope", sans-serif`; g.globalAlpha = .85; g.fillText((s.line || '').toUpperCase(), 0, 6.3 * u); g.fillText('AUTOMATIC', 0, 7.4 * u); g.globalAlpha = 1; }
  // today's date, in the model's own window
  g.save(); if (chrono) g.rotate(.53); const dx = 9.95 * u; g.fillStyle = '#f7f4ec'; g.fillRect(dx - 1.05 * u, -.75 * u, 2.1 * u, 1.5 * u); g.fillStyle = '#15130f'; g.font = `700 ${1.2 * u}px "Manrope", sans-serif`; g.fillText(new Date().getDate(), dx, .07 * u); g.restore();
  return c;
}
function pilotCanvas(s, print) {
  const N = 1024, c = cv(N), g = c.getContext('2d'), R = N / 2, u = R / 19.8; g.translate(R, R); finish(g, s, R);
  if (print) { const p = cv(N), q = p.getContext('2d'); q.drawImage(print, 0, 0, N, N); q.globalCompositeOperation = 'source-in'; q.fillStyle = inkOf(s); q.fillRect(0, 0, N, N); g.drawImage(p, -R, -R); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = inkOf(s); g.font = `600 ${1.45 * u}px "Cormorant Garamond", serif`; g.fillText((s.brand || '').toUpperCase(), 0, -9.2 * u);
  return c;
}
function subTexture(src, s) { // the counters: keep the print, change the plate colour
  const N = 768, c = cv(N), g = c.getContext('2d'), hexs = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  const light = lum(s.dial) > .38, base = hexs(s.subColor || s.dial), k = s.subColor ? 1 : light ? .9 : .62, ink = hexs(s.subColor ? (lum(s.subColor) > .38 ? '#1b1813' : '#f3ecdc') : inkOf(s));
  g.drawImage(src.image, 0, 0, N, N); g.globalCompositeOperation = 'source-in'; g.fillStyle = `rgb(${ink})`; g.fillRect(0, 0, N, N); g.globalCompositeOperation = 'destination-over'; g.fillStyle = `rgb(${base.map(v => Math.round(v * k))})`; g.fillRect(0, 0, N, N);
  const t = tex(c, false); t.wrapS = src.wrapS; t.wrapT = src.wrapT; return t;
}

function glowCanvas(s, print) { // which printed marks light up at night
  const N = 512, c = cv(N), g = c.getContext('2d'), R = N / 2; g.fillStyle = '#000'; g.fillRect(0, 0, N, N);
  if (s.body === 'pilot') { if (print) { const p = cv(N), q = p.getContext('2d'); q.drawImage(print, 0, 0, N, N); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff'; q.fillRect(0, 0, N, N); g.drawImage(p, 0, 0); } return c; }
  if (s.idx && s.idx !== 'baton') { const u = R / 14.95, set = s.idx === 'roman' ? ROMAN : INDIC; g.translate(R, R); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = s.idx === 'roman' ? `600 ${2.9 * u}px "Cormorant Garamond", serif` : `700 ${3.5 * u}px "DM Digits", serif`; for (let i = 0; i < 12; i++) { if (i === 3 || (s.body === 'chrono' && (i === 6 || i === 9))) continue; const a = i / 12 * TAU, r = 12.3 * u; g.save(); g.translate(Math.sin(a) * r, -Math.cos(a) * r); if (s.idx === 'roman') g.rotate(a > Math.PI / 2 && a < Math.PI * 1.5 ? a + Math.PI : a); g.fillText(set[i], 0, s.idx === 'indic' ? -.3 * u : .1 * u); g.restore(); } }
  return c;
}
function enamelCanvas(s) { // the pocket watch: a fresh enamel ring around the open gears
  const N = 1024, c = cv(N), g = c.getContext('2d'), R = N / 2; g.translate(R, R); const e = g.createRadialGradient(-120, -160, 40, 0, 0, R); e.addColorStop(0, '#fffdf6'); e.addColorStop(1, '#ebe5d6'); g.fillStyle = e; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
  g.fillStyle = g.strokeStyle = '#17150f'; g.textAlign = 'center'; g.textBaseline = 'middle'; [.985, .925, .36, .335].forEach((k, i) => { g.lineWidth = i > 1 ? 4 : 2; g.beginPath(); g.arc(0, 0, R * k, 0, TAU); g.stroke(); });
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; g.lineWidth = i % 5 ? 2 : 7; g.beginPath(); g.moveTo(Math.sin(a) * R * .925, -Math.cos(a) * R * .925); g.lineTo(Math.sin(a) * R * .985, -Math.cos(a) * R * .985); g.stroke(); }
  g.font = '600 118px "Cormorant Garamond", serif'; for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * TAU); g.fillText(ROMAN[i], 0, -R * .77); g.restore(); }
  g.font = '600 34px "Cormorant Garamond", serif'; g.fillText((s.brand || '').toUpperCase(), 0, -R * .53); g.font = '600 17px "Manrope", sans-serif'; g.fillText('DAR MIQAT · DUBAI', 0, R * .52);
  return c;
}

// ---------- caseback ----------
const ENG = { script: 'italic 500 SIZEpx "Cormorant Garamond", serif', serif: '600 SIZEpx "Cormorant Garamond", serif', block: '700 SIZEpx "Manrope", sans-serif', arabic: '700 SIZEpx "Amiri", serif' };
function backCanvas(s) {
  const N = 1024, c = cv(N), g = c.getContext('2d'), R = N / 2; g.translate(R, R); g.fillStyle = '#c4c4c4'; g.fillRect(-R, -R, N, N);
  for (let i = 0; i < 2600; i++) { const a = Math.random() * TAU, r = Math.random() * R; g.strokeStyle = `rgba(${Math.random() > .5 ? '255,255,255' : '0,0,0'},${.04 + Math.random() * .08})`; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, r, a, a + .25 + Math.random() * .6); g.stroke(); }
  const eng = fn => { g.fillStyle = 'rgba(255,255,255,.55)'; g.save(); g.translate(1.5, 2.5); fn(); g.restore(); g.fillStyle = 'rgba(18,16,12,.88)'; fn(); };
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeStyle = 'rgba(20,18,14,.6)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R * .93, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 0, R * .7, 0, TAU); g.stroke();
  const ring = `${(s.brand || '').toUpperCase()}  ·  SAPPHIRE CRYSTAL  ·  ${s.water || '10 ATM'}  ·  No. ${s.serial || '0427'}  ·  DAR MIQAT DUBAI  ·  `; g.font = '700 40px "Manrope", sans-serif';
  eng(() => { for (let i = 0; i < ring.length; i++) { g.save(); g.rotate(i / ring.length * TAU); g.fillText(ring[i], 0, -R * .815); g.restore(); } });
  const e = s.engraving || {}, text = (e.text || '').trim();
  if (text) {
    const lines = text.split('\n').slice(0, 3), f = ENG[e.font] || ENG.script; let size = lines.length === 1 ? 150 : 118;
    const fit = () => { g.font = f.replace('SIZE', size); return Math.max(...lines.map(l => g.measureText(l).width)); }; while (fit() > R * 1.2 && size > 34) size -= 6;
    eng(() => lines.forEach((l, i) => g.fillText(l, 0, (i - (lines.length - 1) / 2) * size * 1.08)));
  } else { eng(() => crescent(g, 0, -40, 120, g.fillStyle)); g.font = '600 58px "Cormorant Garamond", serif'; eng(() => g.fillText('Dar Miqat', 0, 165)); }
  return c;
}
function plateCanvas(perlage) {
  const c = cv(512), g = c.getContext('2d'); g.fillStyle = '#c9c9c9'; g.fillRect(0, 0, 512, 512);
  if (perlage) for (let y = 0; y < 17; y++) for (let x = 0; x < 17; x++) { const cx = x * 32 + (y % 2) * 16, cy = y * 32, r = g.createRadialGradient(cx - 6, cy - 6, 2, cx, cy, 20); r.addColorStop(0, '#fff'); r.addColorStop(.6, '#9a9a9a'); r.addColorStop(1, '#d6d6d6'); g.fillStyle = r; g.beginPath(); g.arc(cx, cy, 20, 0, TAU); g.fill(); }
  else for (let i = 0; i < 13; i++) { const l = g.createLinearGradient(i * 40, 0, i * 40 + 40, 0); l.addColorStop(0, '#8f8f8f'); l.addColorStop(.5, '#fff'); l.addColorStop(1, '#a5a5a5'); g.fillStyle = l; g.fillRect(i * 40, 0, 40, 512); }
  return c;
}
function gearShape(n, ro, ri) {
  const s = new T.Shape(), d = TAU / n; for (let i = 0; i < n; i++) [[ri, 0], [ro, .22], [ro, .5], [ri, .72]].forEach(([r, k], j) => { const x = Math.cos(i * d + k * d) * r, y = Math.sin(i * d + k * d) * r; (i || j) ? s.lineTo(x, y) : s.moveTo(x, y); });
  s.closePath(); for (let k = 0; k < 5; k++) { const p = new T.Path(), a = k / 5 * TAU; p.absarc(Math.cos(a) * ri * .56, Math.sin(a) * ri * .56, ri * .24, 0, TAU, true); s.holes.push(p); } return s;
}

// how far each part travels when the watch opens, in millimetres
const OPEN = { glass: 54, bezel: 42, bezel_pol: 42, bezel_br: 42, rehaut: 36, hand_sec: 30, hand_min: 27, hand_hour: 24, pins: 21, signs: 20, idx: 19, idx_lume: 19, sub: 15, sub_ring: 15, dial: 11, dial_ring: 11, trim: 11, sheen: 11, date: 10, gears: 5, back: -40, bdisc: -40 };
const DISC = { sport3: [-8.35, 16.4], chrono: [-8.35, 16.4], pilot: [-7.75, 17.6], zodiac: [-7.85, 16.8], pocket: [-7.75, 15.5] };

export class Watch {
  constructor(spec) { this.group = new T.Group(); this.inner = new T.Group(); this.group.add(this.inner); this.parts = {}; this.own = []; this.ex = 0; this.strapK = 0; this.lume = false; this.ready = this.set(spec); }
  static async load(spec) { const w = new Watch(spec); await w.ready; return w; }
  mat(o) { const m = new T.MeshStandardMaterial(o); this.own.push(m); return m; }
  async set(spec) {
    const job = this.job = {}; this.spec = spec;
    const gone = () => job !== this.job || this.dead, eg = spec.engraving, ef = eg && eg.text && ENG_FACE[eg.font];
    const [src, print] = await Promise.all([Promise.all(filesFor(spec).map(file)), spec.body === 'pilot' ? pilotPrint() : null, fontsReady(spec), ef ? face(...ef) : null]); if (gone()) return this;
    const D = {}, B0 = spec.body || 'sport3'; // drawn one by one, so no single long pause
    if (B0 === 'pilot') D.dial = pilotCanvas(spec, print); else if (B0 === 'pocket') D.enamel = enamelCanvas(spec); else if (B0 !== 'zodiac') { D.dial = dialCanvas(spec, 14.95); await nap(); if (gone()) return this; D.trim = dialCanvas(spec, 16.3); if (B0 === 'chrono') { await nap(); if (gone()) return this; let m = null; src[0].traverse(o => { if (o.isMesh && o.material.name === 'sub') m = o.material; }); if (m) D.sub = subTexture(m.map, spec); } }
    await nap(); if (gone()) { if (D.sub) D.sub.dispose(); return this; }
    this.clear(); const s = spec, body = s.body || 'sport3', M = METALS[s.metal] || METALS.steel, H = METALS[s.handsMetal || s.metal] || M, dark = s.metal === 'dlc';
    const pol = this.mat({ color: M.c, metalness: 1, roughness: M.r }), hand = this.mat({ color: H.c, metalness: 1, roughness: .16 }), idx = this.mat({ color: H.c, metalness: 1, roughness: .14 });
    this.lumeMat = this.mat({ color: 0xf1f4ec, metalness: 0, roughness: .5, emissive: LUME, emissiveIntensity: 0 });
    const glass = this.mat({ color: 0x000000, metalness: 0, roughness: .02, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor });
    this.envMats = [[pol, 1.15], [hand, 1.25], [idx, 1.25], [glass, .55]];
    const strapCol = new T.Color(s.strapColor || '#2a1a12'), made = {};
    const conv = m => {
      const n = m.name; if (made[n]) return made[n]; let r;
      if (n === 'metal_pol') r = pol; else if (n === 'hand') r = hand; else if (n === 'idx') r = idx; else if (n === 'lume') r = this.lumeMat; else if (n === 'glass') r = glass;
      else if (/^(metal_br|metal_brh|strap_br|back_pol)$/.test(n)) { r = m.clone(); this.own.push(r); r.normalMap = null; r.color.set(M.c); r.metalness = 1; r.roughness = dark ? 1.15 : .92; this.envMats.push([r, 1.1]); }
      else if (n === 'dial' || n === 'trim') { r = this.mat({ map: tex(D[n], false), metalness: s.finish === 'matte' ? .1 : .55, roughness: s.finish === 'matte' ? .7 : .42 }); this.envMats.push([r, .9]); if (n === 'dial') { r.emissive.set(LUME); r.emissiveIntensity = 0; r.emissiveMap = tex(cv(4), false); this.glow = r; this.drawGlow = () => { this.drawGlow = null; r.emissiveMap.dispose(); r.emissiveMap = tex(glowCanvas(s, print), false); }; } }
      else if (n === 'sub') { r = this.mat({ map: D.sub, metalness: .4, roughness: .45 }); this.envMats.push([r, .8]); }
      else if (n === 'leather' || n === 'strap_tex') { r = m.clone(); this.own.push(r); r.color.copy(strapCol).multiplyScalar(n === 'leather' ? 1.35 : 2.9); r.metalness = 0; r.metalnessMap = null; if (n === 'leather') r.roughness = 1.1; else { r.roughnessMap = null; r.roughness = .48; } this.envMats.push([r, .75]); }
      else if (n === 'leather_side') r = this.mat({ color: strapCol.clone().multiplyScalar(.7), roughness: .6 });
      else if (n === 'thread') r = this.mat({ color: s.stitch || strapCol.clone().lerp(new T.Color(0xffffff), .25), roughness: .9 });
      else if (n === 'rubber') { r = m.clone(); this.own.push(r); r.color.set(s.strapColor || '#121214'); r.roughness = .62; r.metalness = 0; this.envMats.push([r, .8]); }
      else { r = m.clone(); this.own.push(r); if (n === 'z') { this.zmat = r; r.color.setScalar(.72); this.envMats.push([r, .8]); } else if (/body|chain|button|gear/.test(n)) { r.metalness = 1; this.envMats.push([r, 1.2]); } }
      made[n] = r; return r;
    };
    for (const sc of src) for (const o of sc.children) {
      const k = o.clone(), c = new T.Group(), n = o.name; k.traverse(x => { if (x.isMesh) x.material = conv(x.material); }); c.add(k);
       if (/^idx/.test(n) && s.idx && s.idx !== 'baton') continue;
      c.userData.z = body === 'pocket' && /^hand/.test(n) ? .5 : 0; c.userData.o = OPEN[n] || 0; c.userData.s = /^(st_|chain)/.test(n); this.parts[n] = c; this.inner.add(c); if (n === 'glass') k.traverse(x => { x.renderOrder = 5; });
    }
    if (s.finish === 'sunburst' && (body === 'sport3' || body === 'chrono' || body === 'pilot')) this.addSheen(body === 'pilot' ? 17.5 : 14.8);
    const [bz, br] = DISC[body] || DISC.sport3; this.backMat = this.mat({ map: tex(cv(4)), color: new T.Color(M.c).multiplyScalar(dark ? 2.4 : 1.05), metalness: .5, roughness: .46, side: T.DoubleSide }); this.envMats.push([this.backMat, 1.5]);
    const bd = new T.Mesh(new T.CircleGeometry(br, 72), this.backMat); bd.rotation.y = Math.PI; bd.position.z = bz; bd.userData = { z: bz, o: OPEN.bdisc }; this.parts.bdisc = bd; this.inner.add(bd);
    this.zc = body === 'pocket' ? 5 : 17; this.inner.position.y = body === 'pocket' ? -6 : 0;
    if (body === 'pocket') { const e = new T.Mesh(new T.RingGeometry(5.6, 19, 96), this.mat({ map: tex(D.enamel), roughness: .16, metalness: 0 })); this.envMats.push([e.material, .7]); e.userData = { z: .1, o: 0 }; this.parts.enamel = e; this.inner.add(e); }
    this.inner.scale.setScalar((1 + ((s.size || 42) - 42) * .006) * (body === 'zodiac' ? .84 : body === 'pilot' ? .96 : 1));
    this.mov = null; if (this.ex > .001) this.movement(); this.lay(); this.setLume(this.lume); this.tick();
    if (this.eager || (eg && eg.text)) this.drawBack(); else calm(() => { if (!gone() && !this.backDone) this.drawBack(); }); calm(() => { if (!gone() && this.drawGlow) this.drawGlow(); }); return this;
  }
  addSheen(r) {
    const c = cv(512), g = c.getContext('2d'); g.translate(256, 256); const q = g.createConicGradient(0, 0, 0);
    [[0, .5], [.07, .04], [.2, 0], [.3, .03], [.42, .32], [.5, .5], [.57, .04], [.7, 0], [.8, .03], [.92, .32], [1, .5]].forEach(([p, a]) => q.addColorStop(p, `rgba(255,255,255,${a})`)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 256, 0, TAU); g.fill();
    const m = new T.MeshBasicMaterial({ map: tex(c), color: new T.Color(this.spec.dial).lerp(new T.Color(0xffffff), .18), transparent: true, opacity: .62, depthWrite: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor }); this.own.push(m);
    const p = new T.Mesh(new T.CircleGeometry(r, 72), m); p.userData = { z: .055, o: OPEN.sheen }; p.renderOrder = 1; this.sheen = p; this.parts.sheen = p; this.inner.add(p);
  }
  movement() {
    if (this.mov) return; const g = this.mov = new T.Group(), k = this.spec.body === 'pocket' ? 1.3 : 1; g.scale.setScalar(k); g.userData = { z: -4.2, o: -19 }; this.inner.add(g); this.parts.mov = g;
    const warm = /gold|rose/.test(this.spec.metal), rh = this.mat({ map: tex(plateCanvas(false)), color: warm ? 0xf3d9a4 : 0xe6e8ec, metalness: 1, roughness: .28 }), pl = this.mat({ map: tex(plateCanvas(true)), color: 0xd8dade, metalness: 1, roughness: .34 }), br = this.mat({ color: 0xe9b964, metalness: 1, roughness: .24 }), ruby = this.mat({ color: 0xc01638, metalness: .1, roughness: .06, emissive: 0x3a0210 }), blue = this.mat({ color: 0x2447b8, metalness: 1, roughness: .22 });
    pl.map.repeat.set(.032, .032); pl.map.offset.set(.5, .5); rh.map.repeat.set(.045, .045); rh.map.offset.set(.5, .5); [pl, rh].forEach(m => { m.map.wrapS = m.map.wrapT = T.RepeatWrapping; }); this.envMats.push([rh, 1.2], [pl, 1.1], [br, 1.2], [blue, 1.3]);
    const add = (geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
    const disc = new T.Shape(); disc.absarc(0, 0, 15.4, 0, TAU); add(new T.ExtrudeGeometry(disc, { depth: 1, bevelEnabled: true, bevelSize: .15, bevelThickness: .15, bevelSegments: 2, curveSegments: 72 }), pl, 0, 0, -1);
    const sect = (a, b, r0, r1) => { const p = new T.Shape(); p.absarc(0, 0, r1, a, b, false); p.absarc(0, 0, r0, b, a, true); p.closePath(); return new T.ExtrudeGeometry(p, { depth: .7, bevelEnabled: true, bevelSize: .16, bevelThickness: .16, bevelSegments: 3, curveSegments: 48 }); };
    add(sect(.15, 2.2, 3.4, 14.9), rh, 0, 0, 1.6); add(sect(2.35, 3.5, 5.2, 14.9), rh, 0, 0, 1.6); this.gears = [];
    [[36, 4.1, 3.6, 6.2, -4.4, .45, 1], [28, 2.9, 2.5, 11.2, .4, .8, -1.4], [54, 5.4, 4.9, -1.4, 5.2, .5, .4]].forEach(([n, ro, ri, x, y, z, v]) => { const o = add(new T.ExtrudeGeometry(gearShape(n, ro, ri), { depth: .3, bevelEnabled: false }), br, x, y, z); this.gears.push([o, v]); });
    [[4, 9.5], [9.5, 5], [-8, 8], [-11.4, 2.4], [6.2, -4.4], [11.2, .4]].forEach(([x, y]) => { add(new T.TorusGeometry(.8, .2, 10, 24), br, x, y, 2.5); add(new T.SphereGeometry(.62, 16, 10), ruby, x, y, 2.35); });
    [[1.5, 13], [12.6, 6.2], [-4.6, 13], [-13.6, .6], [12, -7.4], [-13, -6.4]].forEach(([x, y], i) => { const o = add(new T.CylinderGeometry(.75, .75, .4, 18).rotateX(Math.PI / 2), blue, x, y, i < 4 ? 2.55 : .2); o.add(new T.Mesh(new T.BoxGeometry(1.3, .22, .1), this.mat({ color: 0x0a1230 }))); o.children[0].position.z = .18; });
    this.movP = file('escapement').then(sc => { if (this.mov !== g) return; const e = this.esc = sc.clone(); e.traverse(x => { if (x.isMesh) { x.material = x.material.clone(); this.own.push(x.material); this.envMats.push([x.material, 1.2]); } }); e.scale.setScalar(.82); e.position.set(-4.6, -5.2, 1.4); g.add(e); this.escP = {}; const PV = { balance: [2.414, -2.378], wheel: [-5.873, 7.25], fork: [-1.044, 2.393] }; [...e.children].forEach(c => { const v = PV[c.name]; if (!v) return; const h = new T.Group(); h.position.set(v[0], v[1], 0); c.position.x -= v[0]; c.position.y -= v[1]; h.add(c); e.add(h); this.escP[c.name] = h; }); }).catch(() => {});
  }
  lay() {
    const k = this.ex; if (k > .001 && !this.mov && this.parts.dial) this.movement(); if (this.mov) this.mov.visible = k > .02;
    for (const n in this.parts) { const p = this.parts[n], u = p.userData; p.position.z = u.z + u.o * k; if (u.s) this.fade(p); }
    this.inner.position.z = this.zc * (1 - k) - 6 * k;
  }
  fade(p) {
    const k = Math.min(1, Math.max(this.strapK, this.ex * 2.2)); p.visible = k < .985; p.position.z = p.userData.z - k * 26; if (k === p.userData.k) return; p.userData.k = k;
    p.traverse(x => { if (!x.isMesh) return; if (k > 0) this.ghost(x); if (x.userData.f) { x.material = k > 0 ? x.userData.f : x.userData.b; x.userData.f.opacity = 1 - k; } });
  }
  ghost(x) { if (x.userData.f) return; const f = x.userData.f = x.material.clone(); x.userData.b = x.material; this.own.push(f); f.transparent = true; const e = this.envMats.find(q => q[0] === x.userData.b); if (e) this.envMats.push([f, e[1]]); }
  setExplode(k) { if (k === this.ex) return; this.ex = k; this.lay(); }
  setStrap(k) { if (Math.abs(k - this.strapK) < .0005 && k !== 0 && k !== 1) return; if (k === this.strapK) return; this.strapK = k; for (const n in this.parts) if (this.parts[n].userData.s) this.fade(this.parts[n]); }
  setLume(on) { this.lume = on; if (on && this.drawGlow) this.drawGlow(); if (this.lumeMat) this.lumeMat.emissiveIntensity = on ? 1.5 : 0; if (this.zmat) this.zmat.emissiveIntensity = on ? 2.6 : 1; if (this.glow) this.glow.emissiveIntensity = on ? 1.3 : 0; }
  drawBack() { this.backDone = true; if (this.backMat) { this.backMat.map.dispose(); this.backMat.map = tex(backCanvas(this.spec)); } }
  setEngraving(text, font) { this.spec.engraving = { text, font }; this.drawBack(); const f = ENG_FACE[font]; if (f && text && document.fonts && !document.fonts.check(...f)) face(...f).then(() => { if (!this.dead) this.drawBack(); }); }
  tick(now) {
    const d = now || new Date(), sec = d.getSeconds() + (now ? 0 : Math.floor(d.getMilliseconds() / 125) / 8), min = d.getMinutes() + sec / 60, hr = d.getHours() % 12 + min / 60, p = this.parts;
    if (p.hand_hour) p.hand_hour.rotation.z = -hr / 12 * TAU; if (p.hand_min) p.hand_min.rotation.z = -min / 60 * TAU; if (p.hand_sec) p.hand_sec.rotation.z = -sec / 60 * TAU;
    if (this.mov && this.mov.visible) { const t = performance.now() / 1000; this.gears.forEach(([o, v]) => { o.rotation.z = t * v * .5; }); const e = this.escP; if (e) { const b = Math.sin(t * Math.PI * 3); if (e.balance) e.balance.rotation.z = b * 2.4; if (e.fork) e.fork.rotation.z = Math.max(-1, Math.min(1, b * 6)) * .09; if (e.wheel) e.wheel.rotation.z = -Math.floor(t * 3) * TAU / 30; } }
  }
  sheenTo(a) { if (this.sheen) this.sheen.rotation.z = a; }
  clear() { this.inner.clear(); this.parts = {}; this.sheen = this.mov = this.esc = this.escP = this.zmat = this.glow = this.drawGlow = null; this.backDone = false; this.own.forEach(m => { if (m.map && m.map.isCanvasTexture) m.map.dispose(); if (m.emissiveMap && m.emissiveMap.isCanvasTexture) m.emissiveMap.dispose(); m.dispose(); }); this.own = []; this.envMats = []; }
  dispose() { this.dead = true; this.clear(); }
}

export class Stage {
  constructor(canvas, o = {}) {
    this.canvas = canvas; this.o = Object.assign({ drag: true, dist: 192, fov: 26, auto: 0 }, o);
    const r = this.renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.preserve });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, o.maxDpr || 2)); r.debug.checkShaderErrors = false; r.toneMapping = T.ACESFilmicToneMapping; r.outputColorSpace = T.SRGBColorSpace;
    this.scene = new T.Scene(); this.envReady = new Promise(ok => studio(r, e => { this.scene.environment = e; ok(); }));
    this.camera = new T.PerspectiveCamera(this.o.fov, 1, 5, 1500); this.pivot = new T.Group(); this.scene.add(this.pivot);
    const key = this.key = new T.DirectionalLight(0xfff2dd, 1.1); key.position.set(-60, 90, 130); this.scene.add(key); const rim = this.rim = new T.DirectionalLight(0xffffff, .9); rim.position.set(90, 30, -60); this.scene.add(rim);
    this.v = { yaw: 0, pitch: 0, dist: this.o.dist, x: 0, y: 0 }; this.tg = Object.assign({}, this.v); this.vel = 0; this.idle = 0; this.sw = 0; this.swT = 0; this.so = 0; this.env = 1; this.envT = 1;
    this.running = false; this.visible = true; this.frame = this.frame.bind(this); if (this.o.drag) this.bindDrag();
    new ResizeObserver(() => this.resize()).observe(canvas); this.resize();
    if ('IntersectionObserver' in window) new IntersectionObserver(e => { this.visible = e[e.length - 1].isIntersecting; if (this.visible && this.running) this.kick(); }).observe(canvas);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && this.running) this.kick(); });
  }
  setWatch(w, keep) { if (this.watch === w) return; if (this.watch) { this.pivot.remove(this.watch.group); if (!keep) this.watch.dispose(); } this.watch = w; if (w) { this.pivot.add(w.group); w.setLume(this.envT < .5); } }
  dress(w) { const en = this.scene.environment; if (en) for (const [m] of w.envMats) if (m.envMap !== en) { m.envMap = en; m.envMapRotation.set(0, .9, 0); m.needsUpdate = true; } }
  async prep(w) { // compile off the main thread where the browser can, then hand over pictures one at a time
    await this.envReady; if (w.dead) return w; this.dress(w); await nap(); try { await this.renderer.compileAsync(w.group, this.camera, this.scene); } catch (e) {}
    const seen = new Set(); w.group.traverse(o => { if (o.isMesh) for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap']) if (o.material[k]) seen.add(o.material[k]); });
    for (const t of seen) { if (w.dead) return w; if (t.image) this.renderer.initTexture(t); await nap(); } return w;
  }
  // Everything a watch only shows later (its movement, the fading strap): built, compiled and drawn once in a single pixel,
  // one part per frame, so the first time it is needed there is no pause.
  async extras(w, open = true) {
    const turn = () => new Promise(r => { let k = 0; const f = () => { if (!k++) r(); }; requestAnimationFrame(f); setTimeout(f, 120); }), rest = () => new Promise(r => calm(r));
    const spec = w.spec, gone = () => w.dead || w.spec !== spec; await rest(); if (gone()) return;
    if (open && !w.mov) { w.movement(); w.lay(); } if (w.mov) await w.movP; if (gone()) return; await turn();
    const L = [], pic = new Set(); w.group.traverse(o => { if (o.isMesh) L.push([o, o.material]); }); for (const n in w.parts) if (w.parts[n].userData.s) w.parts[n].traverse(o => { if (o.isMesh) { w.ghost(o); L.push([o, o.userData.f]); } });
    this.dress(w); const T1 = L.map(([o, m]) => { const t = new T.Mesh(o.geometry, m); t.frustumCulled = false; return t; }), r = this.renderer, once = new Set();
    for (const t of T1) { if (once.has(t.material)) continue; once.add(t.material); if (gone()) return; r.compile(t, this.camera, this.scene); for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap']) if (t.material[k]) pic.add(t.material[k]); await turn(); }
    const all = new T.Group(); all.add(...T1); try { await r.compileAsync(all, this.camera, this.scene); } catch (e) {} all.clear();
    for (const x of pic) { if (gone()) return; if (x.image) r.initTexture(x); await turn(); }
    for (const t of T1) { if (gone()) return; const v = this.pivot.visible; this.pivot.visible = false; this.scene.add(t); r.setScissor(0, 0, 1, 1); r.setScissorTest(true); r.render(this.scene, this.camera); r.setScissorTest(false); this.scene.remove(t); this.pivot.visible = v; if (this.canvas.style.opacity !== '0') this.render(); await turn(); }
  }
  resize() { const c = this.canvas, w = c.clientWidth, h = c.clientHeight; if (!w || !h) return; this.renderer.setSize(w, h, false); this.aspect = w / h; this.camera.aspect = this.aspect; this.camera.updateProjectionMatrix(); this.render(); }
  bindDrag() {
    const c = this.canvas; let on = false, px = 0, py = 0;
    c.addEventListener('pointerdown', e => { on = true; px = e.clientX; py = e.clientY; this.idle = 0; this.vel = 0; try { c.setPointerCapture(e.pointerId); } catch (x) {} c.classList.add('grab'); this.o.onDrag && this.o.onDrag(); });
    c.addEventListener('pointermove', e => { if (!on) return; const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY; this.tg.yaw += dx * .0085; this.tg.pitch = Math.max(-1.1, Math.min(1.1, this.tg.pitch + dy * .006)); this.vel = dx * .0085; this.idle = 0; });
    const up = () => { on = false; c.classList.remove('grab'); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('lostpointercapture', up); this.isDragging = () => on;
  }
  to(t) { Object.assign(this.tg, t); this.idle = 0; }
  snap(t) { Object.assign(this.tg, t); Object.assign(this.v, this.tg); }
  setLume(on) { this.envT = on ? .03 : 1; if (this.watch) this.watch.setLume(on); }
  start() { this.running = true; this.kick(); return this; }
  stop() { this.running = false; }
  kick() { if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.frame); } }
  frame(now) {
    this.raf = 0; if (!this.running || !this.visible || document.hidden) return;
    const dt = Math.min(.25, Math.max(0, (now - this.last) / 1000)); this.last = now; const v = this.v, tg = this.tg, k = 1 - Math.exp(-dt * (this.o.ease || 6)), drag = this.isDragging && this.isDragging(); this.idle += dt;
    if (this.o.drag && !drag && Math.abs(this.vel) > .0004) { tg.yaw += this.vel; this.vel *= Math.exp(-dt * 3.2); }
    this.sw += ((this.o.auto && this.idle > 1.5 && !drag ? 1 : 0) - this.sw) * Math.min(1, dt * 1.5); this.swT += dt; for (const p in v) v[p] += (tg[p] - v[p]) * k; this.env += (this.envT - this.env) * k;
    if (this.o.onFrame) this.o.onFrame(now / 1000, dt);
    if (this.watch) { const back = Math.cos(v.yaw) < -.1 ? 1 : 0; this.so += (back - this.so) * Math.min(1, dt * 4.5); if (Math.abs(back - this.so) < .004) this.so = back; this.watch.setStrap(this.so * this.so * (3 - 2 * this.so)); this.watch.tick(); }
    if (this.o.skip && this.o.skip()) { this.raf = requestAnimationFrame(this.frame); return; }
    this.render(); this.raf = requestAnimationFrame(this.frame);
  }
  render() {
    const v = this.v, fit = Math.max(1, .82 / (this.aspect || 1)), e = this.env, yaw = v.yaw + Math.sin(this.swT * .6) * (this.o.auto || 0) * this.sw; this.scene.environmentIntensity = e; this.renderer.toneMappingExposure = .6 + e * .45; this.key.intensity = 1.1 * e; this.rim.intensity = .9 * e;
    if (this.watch) { this.dress(this.watch); if (this.scene.environment) for (const [m, i] of this.watch.envMats) m.envMapIntensity = i * e * 1.02; if (this.watch.sheen) this.watch.sheen.material.opacity = .62 * e; this.watch.sheenTo(-yaw * 1.6 + v.pitch * 1.2 + .5); }
    this.camera.position.set(0, 0, v.dist * fit); this.pivot.position.set(v.x, v.y, 0); this.pivot.rotation.set(v.pitch, yaw, 0, 'XYZ'); this.renderer.render(this.scene, this.camera);
  }
}
