// Home: one scroll story. Arrive at the pavilion, walk in, then every watch gets its own full-screen scene.
import { Watch, Stage, preload, fontsReady, hasGL } from './watch3d.js';
import { card, thumbs, still } from './cards.js';
const DM = window.DM, $ = DM.$, $$ = DM.$$;
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), seg = (p, a, b) => { const k = cl((p - a) / (b - a)); return k * k * (3 - 2 * k); };

$('#marq').innerHTML = [0, 1].map(() => window.DM_MAISONS.map(m => `<span>${m}</span>`).join('')).join('');
function feat() { const g = $('#featured'); g.innerHTML = DM.W.filter(w => !w.featured).slice(0, 4).map(card).join(''); DM.reveal(g); thumbs(g); }
$('#bookBtn').addEventListener('click', () => DM.openViewing(null));

// ---------- the running order, lengths in screens ----------
const HERO = 'DM-1005', SEG = [{ film: 1, len: 3.7 }, { id: HERO, len: 1.35, yaw: .42, pitch: .16, first: 1 }, { id: HERO, len: 1.5, open: 1 },
  { id: 'DM-1001', len: 1.25, yaw: .46, pitch: .2 }, { id: 'DM-1004', len: 1.25, yaw: -.4, pitch: .16 }, { id: 'DM-1012', len: 1.25, yaw: .5, pitch: .24 }, { id: 'DM-1009', len: 1.25, yaw: -.36, pitch: .1 }, { id: HERO, len: 1.1, night: 1, yaw: .3, pitch: .12 }];
let at = 0; SEG.forEach(s => { s.a = at; at += s.len; s.w = s.id && DM.byId(s.id); }); const TOTAL = at;
const SHOW = SEG.filter(s => s.w && !s.open && !s.night);
const sec = $('#stage'), stick = $('#stick'), rail = $('#rail'), copy = $('#heroCopy'), shade = $('#shade'), skip = $('#skip'), ld = $('#ld'), film = $('#filmCv'), cv = $('#heroCv');
sec.style.height = (TOTAL + 1) * 100 + 'vh'; if (!hasGL) stick.classList.add('nogls');

function build() {
  const ar = DM.lang === 'ar', ch = n => ((ar ? 1.75 : 2.05) / Math.max(ar ? 5 : 5.6, n.length)).toFixed(3);
  $('#bgs').innerHTML = SEG.map((s, i) => { if (s.film) return ''; const c = s.night ? ['#0a1512', '#010202'] : s.w.s, nm = ar ? s.w.ar : s.w.model; return `<div class="bg" data-i-seg="${i}" style="--c1:${c[0]};--c2:${c[1]};">${s.night || s.open ? '' : `<div class="nm" style="--ch:${ch(nm)}">${DM.esc(nm)}</div>`}${hasGL ? '' : `<img src="${still(s.w)}" alt="" loading="lazy">`}</div>`; }).join('');
  $('#nmf').innerHTML = SEG.map((s, i) => s.film || s.night || s.open ? '' : `<div class="nm" data-n="${i}" style="--ch:${ch(ar ? s.w.ar : s.w.model)}">${DM.esc(ar ? s.w.ar : s.w.model)}</div>`).join('');
  $('#panels').innerHTML = SEG.map((s, i) => {
    if (s.film) return ''; const w = s.w;
    if (s.open) return `<div class="cap side" data-seg="${i}"><div class="eyebrow">${DM.t('c3e')}</div><h3>${DM.t('c3t')}</h3><p>${DM.t('c3p')}</p></div>`;
    if (s.night) return `<div class="cap fin" data-seg="${i}"><div class="eyebrow">${DM.t('c5e')}</div><h3>${DM.t('c5t')}</h3><p><span class="livetime"><i></i><span>${DM.t('h_live')}</span> <b class="lt"></b></span></p><div class="cta"><a class="btn gold" href="collection">${DM.t('h_b1')}</a><a class="btn" href="atelier">${DM.t('h_b2')}</a></div></div>`;
    return `<article class="pn" data-seg="${i}"><div class="eyebrow"><span>${DM.esc(w.brand)}</span><em>0${SHOW.indexOf(s) + 1} / 0${SHOW.length}</em></div><h2>${DM.esc(w.model)}</h2>
    <p>${DM.esc(w.d[DM.lang] || w.d.en)}</p><dl><div><dt>${DM.t('sp_case')}</dt><dd>${w.v.size} mm · ${DM.t('m_' + w.v.metal)}</dd></div><div><dt>${DM.t('sp_res')}</dt><dd>${w.reserve} ${DM.t('hours_u')}</dd></div><div><dt>${DM.t('sp_cal')}</dt><dd>${w.cal}</dd></div></dl>
    ${DM.money(w.price)}<div class="bt"><button class="btn gold" type="button" data-res="${w.id}">${DM.t('sc_res')}</button><a class="btn" href="watch?id=${w.id}">${DM.t('sc_det')}</a></div></article>`;
  }).join('');
  rail.innerHTML = SEG.map((s, i) => s.film || s.open ? '' : `<button type="button" data-go="${i}" aria-label="${DM.esc(s.night ? DM.t('c5e') : s.w.model)}"><span>${DM.esc(s.night ? DM.t('c5e') : s.w.model)}</span></button>`).join('');
  bgs = $$('.bg', stick); nms = $$('#nmf .nm'); pns = $$('[data-seg]', stick); last = -1; lts = $$('.lt', stick); clock();
}
let nms = [], bgs = [], pns = [], lts = [], last = -1;
const caps = $$('.cap.mid', stick), clock = () => lts.forEach(e => { e.textContent = new Date().toLocaleTimeString('en-GB'); }); setInterval(clock, 1000);
$('#panels').addEventListener('click', e => { const b = e.target.closest('[data-res]'); if (b) DM.openReserve(DM.byId(b.dataset.res)); });
const go = i => scrollTo({ top: sec.offsetTop + (SEG[i].a + SEG[i].len * (SEG[i].night ? .7 : .46)) * innerHeight, behavior: 'instant' });
rail.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go); });
skip.addEventListener('click', () => go(1));

// ---------- arrival film: a rendered walk, scrubbed by scroll ----------
const N = 96, cx = film.getContext('2d', { alpha: false }); let dir = '', imgs = [], shown = '', order = [], busy = 0, live = false;
const src = i => `assets/film/${dir}/${String(i).padStart(3, '0')}.webp`;
function pick() { const d = innerWidth / innerHeight < 1 ? 'port' : 'land'; if (d === dir) return; dir = d; imgs = []; shown = ''; order = [0]; const seen = new Set([0]); for (const st of [16, 8, 4, 2, 1]) for (let i = st === 16 ? 95 : 0; i >= 0 && i < N; i += st === 16 ? -16 : st) if (!seen.has(i)) { seen.add(i); order.push(i); } pump(); }
function pump() { while (busy < (live ? 5 : 1) && order.length && (live || imgs.length === 0)) { const i = order.shift(), d = dir, im = new Image(); busy++; im.decoding = 'async'; const end = () => { busy--; pump(); }; im.onload = () => { if (d === dir) { imgs[i] = im; shown = ''; } end(); }; im.onerror = end; im.src = src(i); if (!imgs.length) imgs[0] = null; } }
const near = f => { for (let k = 0; k < N; k++) { if (imgs[f - k]) return imgs[f - k]; if (imgs[f + k]) return imgs[f + k]; } return null; };
function size() { const r = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(innerWidth * r), h = Math.round(stick.clientHeight * r); if (film.width !== w || film.height !== h) { film.width = w; film.height = h; shown = ''; } pick(); }
function paint(im, a) { const W = film.width, H = film.height, s = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s; cx.globalAlpha = a; cx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); }
let ff = 0;
function draw(k, still) { // blends two frames while moving, settles on one sharp frame at rest
  const f0 = cl(k) * (N - 1), f1 = still ? Math.round(f0) : f0; ff = still && Math.abs(f1 - ff) < 1 ? (Math.abs(f1 - ff) < .06 ? f1 : ff + (f1 - ff) * .22) : f1;
  const f = ff, i = Math.floor(f), t = Math.round((f - i) * 8) / 8, key = i + '|' + t; if (key === shown) return;
  const A = near(i), B = imgs[i + 1]; if (!A) return; shown = key; paint(A, 1); if (B && imgs[i] && t > 0) paint(B, t); cx.globalAlpha = 1;
}
const begin = () => { live = true; pump(); }; if (document.readyState === 'complete') setTimeout(begin, 200); else addEventListener('load', () => setTimeout(begin, 200)); addEventListener('scroll', begin, { once: true, passive: true });

// ---------- scroll position to picture ----------
let goal = 0, pos = 0, inView = true;
const read = () => { goal = cl((scrollY - sec.offsetTop) / innerHeight, 0, TOTAL); };
function ui() {
  const fk = pos / SEG[0].len, o = 1 - seg(fk, .06, .2);
  copy.style.opacity = o; copy.style.visibility = o < .02 ? 'hidden' : 'visible'; copy.style.translate = `0 ${-50 * (1 - o)}px`;
  shade.style.opacity = .35 + .65 * o; if (pos < SEG[1].a + .4) draw(fk, pos === goal);
  caps.forEach(c => c.classList.toggle('on', fk >= +c.dataset.a && fk < +c.dataset.b)); skip.style.opacity = fk < .97 ? 1 : 0; skip.style.pointerEvents = fk < .97 ? '' : 'none';
  bgs.forEach(b => { const s = SEG[+b.dataset.iSeg], k = pos - s.a, a = seg(k, -.12, .16); b.style.opacity = a; b.style.visibility = a < .01 || k > s.len + .3 ? 'hidden' : 'visible'; if (a > 0) { b.style.setProperty('--rot', (k * 26).toFixed(2) + 'deg'); b.style.setProperty('--nx', ((k / s.len - .5) * -9 * (DM.lang === 'ar' ? -1 : 1)).toFixed(2) + 'vw'); } });
  nms.forEach(e => { const s = SEG[+e.dataset.n], k = (pos - s.a) / s.len, a = seg(k, .1, .3) * (1 - seg(k, .78, .94)); e.style.opacity = a; e.style.visibility = a < .01 ? 'hidden' : 'visible'; e.style.setProperty('--nx', ((k - .5) * -9 * (DM.lang === 'ar' ? -1 : 1)).toFixed(2) + 'vw'); });
  pns.forEach(e => { const s = SEG[+e.dataset.seg], k = (pos - s.a) / s.len; e.classList.toggle('on', k > (s.open ? .3 : s.night ? .3 : .2) && (k < .8 || !!s.night)); });
  rail.classList.toggle('on', pos > SEG[1].a - .05 && pos < TOTAL - .02);
  const ci = cur(); if (ci !== last) { last = ci; const m = SEG[ci].open ? ci - 1 : ci; $$('button', rail).forEach(b => b.classList.toggle('on', +b.dataset.go === m)); }
  document.body.classList.toggle('instage', inView && scrollY < sec.offsetTop + sec.offsetHeight - innerHeight * .7);
}
const cur = () => { let i = SEG.length - 1; while (i > 0 && pos < SEG[i].a) i--; return i; };
let lt = 0, raf = 0;
function loop(n) { raf = 0; const dt = Math.min(.1, (n - lt) / 1000); lt = n; const d = goal - pos; pos = Math.abs(d) < .0006 || Math.abs(d) > 2.2 ? goal : pos + d * (1 - Math.exp(-dt * 9)); ui(); if (inView && !document.hidden) raf = requestAnimationFrame(loop); }
const kick = () => { if (!raf) { lt = performance.now(); raf = requestAnimationFrame(loop); } };
new IntersectionObserver(e => { inView = e[e.length - 1].isIntersecting; if (inView) kick(); else document.body.classList.remove('instage'); }).observe(stick);
document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
addEventListener('scroll', read, { passive: true }); addEventListener('resize', () => { size(); read(); });
feat(); build(); document.addEventListener('dm:lang', () => { feat(); build(); }); size(); read(); pos = goal; kick();

// ---------- live 3D: one canvas, one watch at a time, each model fetched just before its scene ----------
if (hasGL) {
  let st = null, on = -2, ex = 0, mx = 0, my = 0; const got = new Map();
  const get = id => { if (!got.has(id)) got.set(id, fontsReady().then(() => Watch.load(DM.byId(id).v)).then(w => { got.set(id, w); return w; }).catch(() => { got.delete(id); })); return got.get(id); };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } }, { passive: true });
  const start = () => {
    try { st = new Stage(cv, { drag: true, ease: 7, maxDpr: innerWidth < 861 ? 1.75 : 2 }); } catch (e) { stick.classList.add('nogls'); hasNo = true; return; }
    st.o.skip = () => !st.watch || on < 1; st.o.onFrame = frame; st.start();
  };
  let hasNo = false;
  const frame = (t, dt) => {
    const i = cur(), s = SEG[i], near2 = pos > SEG[1].a - .25;
    if (s.film && !near2) { on = -1; cv.style.opacity = 0; ld.classList.remove('on'); return; }
    const S = s.film ? SEG[1] : s, j = s.film ? 1 : i, w = get(S.id); if (SEG[j + 1]) { const nx = SEG[j + 1]; if (pos > S.a + S.len * .25) get(nx.id); }
    if (!w || w.then) { on = -1; st.setWatch(null, true); cv.style.opacity = 0; ld.classList.add('on'); return; }
    ld.classList.remove('on'); const fresh = j !== on && !(S.open && SEG[on] && SEG[on].id === S.id) && !(SEG[on] && SEG[on].open && S.first); st.setWatch(w, true);
    const mob = innerWidth / innerHeight < 1 || innerWidth < 861, r = document.documentElement.dir === 'rtl' ? -1 : 1, k = (pos - S.a) / S.len;
    const e = S.first || S.open ? 1 : seg(k, -.02, .34), x = S.open || S.night ? (S.open ? seg(k, .86, 1) : 0) : S.first ? 0 : seg(k, .74, 1), far = mob ? 190 : 125;
    const oo = S.open ? seg(k, .02, .4) - seg(k, .78, .93) : 0, c = S.first ? seg(k, 0, .3) : 1, sway = Math.sin(t * .5) * .05;
    let yaw = (S.yaw || .42) * (S.night ? 1 : 1) + (S.open ? 0 : (k - .5) * .5) - 2.3 * (1 - e) + 1.6 * x + mx * .3 + sway, pitch = (S.pitch || .16) + my * .18 + .35 * (1 - e);
    if (S.open) { yaw = (.42 + .25) * (1 - oo) - 1.0 * oo + sway - (k - .5) * .25 * oo; pitch = .16 + .06 * oo; }
    const dist = (mob ? 182 : 204) + (S.first ? 34 * (1 - c) : 0) + (mob ? 112 : 40) * oo + (S.night ? 26 : 0);
    const X = (mob ? 0 : -13 * r) * c * (S.night ? 0 : 1) * (1 - oo) - (mob ? 7 : 12 * r) * oo, Y = -far * (1 - e) + far * x + (mob ? 13 * c + (S.night ? 3 : 0) + 4 * oo : S.night ? 9 : 0);
    ex = oo; w.setExplode(ex); const L = !!S.night; if (st.nt !== L || fresh) { st.nt = L; st.setLume(L); }
    if (fresh) { st.vel = 0; st.snap({ yaw, pitch, dist, x: X, y: Y }); if (L) st.env = .03; else st.env = 1; }
    on = j; const kk = st.isDragging() ? 0 : Math.min(1, dt * 5); st.tg.yaw += (yaw - st.tg.yaw) * kk; st.tg.pitch += (pitch - st.tg.pitch) * kk; st.tg.dist = dist; st.tg.x = X; st.tg.y = Y;
    cv.style.opacity = S.first ? seg(pos - S.a, -.1, .1) : 1;
  };
  const arm = () => { if (!st && !hasNo && goal > SEG[0].len * .3) { start(); get(HERO); } }; addEventListener('scroll', arm, { passive: true }); arm();
  addEventListener('load', () => setTimeout(() => { if (!st) preload(DM.byId(HERO).v); }, 3500));
}
