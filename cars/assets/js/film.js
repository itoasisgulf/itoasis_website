// Scroll film: pre-rendered frames of the real 3D cars, drawn on one canvas.
// Frames near the playhead are decoded, the rest stay compressed, so phones cope.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (x) => x * x * (3 - 2 * x);
const BASE = new URL('../film/', import.meta.url).href;
// n = frames in the wide and tall sets, vh = scroll length, enter = how the scene arrives
export const SCENES = [
  { k: 'arrive', w: 48, t: 40, vh: 330 },
  { k: 'huracan', w: 18, t: 16, vh: 120, enter: 'fade' }, { k: 'turbos', w: 18, t: 16, vh: 120, enter: 'up' }, { k: 'db4', w: 18, t: 16, vh: 120, enter: 'side' },
  { k: 'ghost', w: 18, t: 16, vh: 120, enter: 'up' }, { k: 'aventador', w: 18, t: 16, vh: 120, enter: 'side' },
  { k: 'city', w: 22, t: 18, vh: 140, enter: 'fade' }, { k: 'desert', w: 22, t: 18, vh: 140, enter: 'fade' }
];
const MIX = 0.34; // share of a screen used to change scenes
export class Film {
  constructor(canvas, onScene) {
    this.cv = canvas; this.x = canvas.getContext('2d', { alpha: false }); this.on = onScene; this.pos = 0; this.goal = 0; this.sig = '';
    this.calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let a = 0; this.S = SCENES.map((s) => { const o = { ...s, a, b: a + s.vh / 100 }; a = o.b; return o; }); this.len = a;
    this.resize(); this.run = this.run.bind(this); this.visible = true; requestAnimationFrame(this.run);
  }
  resize() {
    const w = this.cv.clientWidth, h = this.cv.clientHeight; if (!w || !h) return; const d = Math.min(window.devicePixelRatio || 1, 1.5), set = h > w ? 't' : 'w';
    const W = Math.round(w * d), H = Math.round(h * d); if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; }
    if (set !== this.set) { this.set = set; if (this.F) this.F.forEach((f) => f.bm && f.bm.close()); this.build(); } this.sig = '';
  }
  build() {
    this.F = []; this.S.forEach((s, si) => { s.n = s[this.set]; s.f0 = this.F.length; for (let i = 0; i < s.n; i++) this.F.push({ s: si, i, url: BASE + s.k + '/' + this.set + String(i).padStart(2, '0') + '.webp', st: 0 }); });
    this.busy = 0; this.gen = (this.gen || 0) + 1; this.pump();
  }
  // which scene and frame a scroll position shows; the last part of a scene overlaps the next one
  at(p) {
    p = clamp(p, 0, this.len - 1e-4); let i = this.S.findIndex((s) => p < s.b); if (i < 0) i = this.S.length - 1; const s = this.S[i], nx = this.S[i + 1];
    const end = s.b, st = i ? s.a - MIX : 0, t = clamp((p - st) / (end - st), 0, 1), mix = nx ? clamp((p - (end - MIX)) / MIX, 0, 1) : 0;
    return { i, t, mix, t2: nx ? clamp((p - (end - MIX)) / (nx.b - end + MIX), 0, 1) : 0 };
  }
  idx(si, t) { const s = this.S[si]; return s.f0 + Math.round((this.calm ? 0.5 : t) * (s.n - 1)); }
  // nearest decoded frame of the same scene
  pick(si, t) { const s = this.S[si], c = this.idx(si, t); for (let d = 0; d < s.n; d++) { for (const j of [c - d, c + d]) if (j >= s.f0 && j < s.f0 + s.n && this.F[j].bm) return this.F[j]; } return null; }
  // off screen the film stops downloading, so the rest of the page gets the line
  show(v) { this.visible = v; if (v) this.pump(); }
  go() { if (!this.moved) { this.moved = true; this.pump(); } }
  ready(n) { let k = 0; for (let i = 0; i < n; i++) if (this.F[i].bm) k++; return k / n; }
  pump() {
    if (!this.F || this.visible === false) return; const a = this.at(this.pos), c = this.idx(a.i, a.t), gen = this.gen, back = 7, fwd = 15;
    // decoded window
    this.F.forEach((f, j) => { const near = j >= c - back && j <= c + fwd; if (!near && f.bm && (j < c - back - 6 || j > c + fwd + 6)) { f.bm.close(); f.bm = null; } });
    const dec = (j) => { const f = this.F[j]; if (!f || !f.blob || f.bm || f.d) return; f.d = 1; createImageBitmap(f.blob).then((b) => { f.d = 0; if (gen !== this.gen) { b.close(); return; } f.bm = b; this.sig = ''; }).catch(() => { f.d = 0; f.blob = null; }); };
    for (let k = 0; k <= fwd; k++) { dec(c + k); if (k <= back) dec(c - k); }
    // downloads: before the visitor scrolls only every second frame of the arrival and one per later scene,
    // then a coarse set around the playhead first, filled in after, a few at a time
    const rank = (f, d) => d + (f.i % 4 === 0 ? 0 : f.i % 2 === 0 ? 10 : 22), order = [], lim = this.slow ? 4 : 8; let list = this.F.map((f, j) => ({ j, f, r: rank(f, j >= c ? j - c : (c - j) * 2) })).filter((o) => !o.f.st);
    if (!this.moved) list = list.filter((o) => (o.f.s === 0 ? o.f.i % 2 === 0 : o.f.i === Math.round((this.S[o.f.s].n - 1) / 2))); else list = list.filter((o) => o.j < c + (this.slow ? 40 : 70) && o.j > c - 30);
    list.sort((x, y) => x.r - y.r).forEach((o) => order.push(o.j));
    for (const j of order) { if (this.busy >= lim) break; const f = this.F[j]; if (!f || f.st) continue; f.st = 1; this.busy++; fetch(f.url).then((r) => { if (!r.ok) throw 0; return r.blob(); }).then((b) => { f.blob = b; f.st = 2; }).catch(() => { f.tries = (f.tries || 0) + 1; f.st = f.tries < 3 ? 0 : 3; }).then(() => { if (gen !== this.gen) return; this.busy--; this.pump(); }); }
  }
  put(f, dx, dy, zoom) {
    if (!f) return; const { width: W, height: H } = this.cv, b = f.bm, x = this.x, side = this.aside && this.S[f.s].enter && this.S[f.s].k in this.aside.keys ? this.aside : null;
    x.save(); x.translate((dx || 0) * W, (dy || 0) * H);
    if (!side) { const k = Math.max(W / b.width, H / b.height) * (zoom || 1), w = b.width * k, h = b.height * k; x.drawImage(b, (W - w) / 2, (H - h) / 2, w, h); x.restore(); return; }
    // Car rooms make space for the panel: the picture steps aside and its plain backdrop is stretched to the edges.
    const dpr = W / this.cv.clientWidth, free = W - side.w * dpr, k = side.top ? W * 1.07 / b.width : Math.max(free / b.width * 1.04, H * 0.74 / b.height), w = b.width * k, h = b.height * k;
    const X = side.top ? (W - w) / 2 : side.rtl ? W - free / 2 - w / 2 : free / 2 - w / 2, Y = side.top ? Math.max(H - h * 1.5, Math.min(side.top * dpr - h * 0.665, H * 0.12)) : (H - h) * 0.6;
    const R = X + w, B = Y + h;
    const L0 = Math.min(0, X), R0 = Math.max(W, R);
    // a tiny soft copy of the picture gives smooth edges, with no streaks from picture grain
    if (!f.soft) {
      const mk = (cw, ch) => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; return [c, q]; };
      const [m1, q1] = mk(160, 90); q1.drawImage(b, 0, 0, 160, 90); const [m2, q2] = mk(40, 24); q2.drawImage(m1, 0, 0, 40, 24); f.soft = m2;
    }
    const m = f.soft, mw = m.width, mh = m.height, j = (sx, sy, sw, sh, X0, Y0, X1, Y1) => { if (X1 - X0 > 0.5 && Y1 - Y0 > 0.5) x.drawImage(m, sx, sy, sw, sh, X0, Y0, X1 - X0, Y1 - Y0); };
    x.imageSmoothingQuality = 'high';
    j(0, 0, mw, 1, X, 0, R, Y + 1); j(0, mh - 1, mw, 1, X, B - 1, R, H); j(0, 0, 1, mh, L0, Y, X + 1, B); j(mw - 1, 0, 1, mh, R - 1, Y, R0, B);
    j(0, 0, 1, 1, L0, 0, X + 1, Y + 1); j(mw - 1, 0, 1, 1, R - 1, 0, R0, Y + 1); j(0, mh - 1, 1, 1, L0, B - 1, X + 1, H); j(mw - 1, mh - 1, 1, 1, R - 1, B - 1, R0, H);
    x.drawImage(b, X, Y, w, h); x.restore();
  }
  run() {
    this.raf = requestAnimationFrame(this.run); if (!this.visible) return; const d = this.goal - this.pos, far = Math.abs(d) > 2.5;
    this.pos += far || this.calm ? d : d * 0.16; if (Math.abs(d) < 0.0008) this.pos = this.goal;
    const a = this.at(this.pos), A = this.pick(a.i, a.t), B = a.mix > 0 ? this.pick(a.i + 1, a.t2) : null, c = this.idx(a.i, a.t); if (c !== this.last) { this.last = c; this.pump(); }
    const m = B ? ease(a.mix) : 0, sig = (A ? A.s + ':' + A.i : '-') + '|' + (B ? B.s + ':' + B.i + '@' + m.toFixed(3) : '');
    if (sig !== this.sig && A) {
      this.sig = sig; const x = this.x, { width: W, height: H } = this.cv;
      if (!B) this.put(A); else {
        const how = this.calm ? 'fade' : this.S[a.i + 1].enter; x.save();
        if (how === 'fade') { this.put(A, 0, 0, 1 + m * 0.06); x.globalAlpha = m; this.put(B); }
        else if (how === 'up') { this.put(A, 0, -0.22 * m); x.beginPath(); x.rect(0, H * (1 - m), W, H); x.clip(); this.put(B, 0, 0.22 * (1 - m)); }
        else { this.put(A, -0.2 * m, 0); x.beginPath(); x.rect(W * (1 - m), 0, W, H); x.clip(); this.put(B, 0.2 * (1 - m), 0); }
        x.restore();
      }
    }
    const lead = a.mix > 0.55 ? a.i + 1 : a.i; this.on(lead, lead === a.i ? a.t : a.t2, a);
  }
}
