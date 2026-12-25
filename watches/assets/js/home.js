// Home: one scroll story. Arrive at the pavilion, walk in, then every watch gets its own full-screen scene.
import { card, thumbs, still, hasGL, seen } from './cards.js';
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
sec.style.height = (TOTAL + 1) * 100 + 'vh';

function build() {
  const ar = DM.lang === 'ar', ch = n => ((ar ? 1.75 : 2.05) / Math.max(ar ? 5 : 5.6, n.length)).toFixed(3);
  $('#bgs').innerHTML = SEG.map((s, i) => { if (s.film) return ''; const c = s.night ? ['#0a1512', '#010202'] : s.w.s, nm = ar ? s.w.ar : s.w.model; return `<div class="bg" data-i-seg="${i}" style="--c1:${c[0]};--c2:${c[1]};">${s.night || s.open ? '' : `<div class="nm" style="--ch:${ch(nm)}">${DM.esc(nm)}</div>`}</div>`; }).join('');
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
const N = 96, cx = film.getContext('2d', { alpha: false }); let dir = '', imgs = [], todo = new Set(), shown = '', busy = 0, phase = 0, hungry = false, ext = 'webp';
const src = i => `assets/film/${dir}/${String(i).padStart(3, '0')}.${i ? ext : 'webp'}`;
const level = i => i === N - 1 || i % 16 === 0 ? 0 : i % 8 === 0 ? 1 : i % 4 === 0 ? 2 : i % 2 === 0 ? 3 : 4; // rough walk first, then the frames in between
const canAvif = new Promise(r => { const i = new Image(); i.onload = () => r(i.width > 0); i.onerror = () => r(false); i.src = 'data:image/avif;base64,AAAAHGZ0eXBhdmlmAAAAAG1pZjFhdmlmbWlhZgAAANZtZXRhAAAAAAAAACFoZGxyAAAAAAAAAABwaWN0AAAAAAAAAAAAAAAAAAAAACJpbG9jAAAAAERAAAEAAQAAAAAA+gABAAAAAAAAAB0AAAAjaWluZgAAAAAAAQAAABVpbmZlAgAAAAABAABhdjAxAAAAAA5waXRtAAAAAAABAAAAVmlwcnAAAAA4aXBjbwAAAAxhdjFDgSACAAAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAABZpcG1hAAAAAAAAAAEAAQOBAgMAAAAlbWRhdBIACgc4AAaQENBpMhAcQmLk4AAWAACQNY48fohQ'; }).then(k => { if (k) ext = 'avif'; });
function pick() { const d = innerWidth / innerHeight < 1 ? 'port' : 'land'; if (d === dir) return; dir = d; imgs = []; shown = ''; todo = new Set(Array(N).keys()); pump(); }
function next() { if (!imgs[0]) return todo.has(0) ? 0 : -1; if (!phase) return -1; const c = goal / SEG[0].len * (N - 1); let b = -1, bs = 1e9; for (const i of todo) { const l = level(i); if (phase < 2 && l > 0) continue; const s = l * 14 + Math.abs(i - c); if (s < bs) { bs = s; b = i; } } return b; }
function pump() { // phase 0: first picture only. 1: a rough walk. 2: he scrolls, fetch the rest, but a watch he is waiting for goes first
  while (busy < (phase < 2 ? 2 : hungry ? 1 : 4)) { const i = next(); if (i < 0) return; todo.delete(i); const d = dir, im = new Image(); busy++; im.decoding = 'async'; if (!i) im.fetchPriority = 'high'; const end = () => { busy--; pump(); }; im.onload = () => im.decode().catch(() => {}).then(() => { if (d === dir) { imgs[i] = im; shown = ''; if (!i) seen(im); } end(); }); im.onerror = end; im.src = src(i); }
}
const low = f => { while (f >= 0 && !imgs[f]) f--; return f; }, high = f => { while (f < N && !imgs[f]) f++; return f < N ? f : -1; };
function size() { const r = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(innerWidth * r), h = Math.round(stick.clientHeight * r); if (film.width !== w || film.height !== h) { film.width = w; film.height = h; shown = ''; } pick(); }
function paint(im, a) { const W = film.width, H = film.height, s = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s; cx.globalAlpha = a; cx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); }
let ff = 0;
function draw(k, still) { // blends two frames while moving, settles on one sharp frame at rest
  const f0 = cl(k) * (N - 1), f1 = still ? Math.round(f0) : f0; ff = still && Math.abs(f1 - ff) < 1 ? (Math.abs(f1 - ff) < .06 ? f1 : ff + (f1 - ff) * .22) : f1;
  const f = ff, a = low(Math.floor(f)), b = high(Math.floor(f) + 1); if (a < 0 && b < 0) return; const mix = a >= 0 && b >= 0 && b - a <= 4 && f > a, t = mix ? Math.round((f - a) / (b - a) * 8) / 8 : 0, i = a < 0 ? b : b < 0 || mix ? a : f - a <= b - f ? a : b, key = i + '|' + t; if (key === shown) return;
  shown = key; paint(imgs[i], 1); if (mix && t > 0) paint(imgs[b], t); cx.globalAlpha = 1;
}
const begin = () => { if (phase < 2) canAvif.then(() => { phase = 2; pump(); }); }; addEventListener('scroll', begin, { once: true, passive: true });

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

// ---------- where the watch stands in each scene, shared by the still picture and the live 3D ----------
const mobile = () => innerWidth / innerHeight < 1 || innerWidth < 861;
const scene = () => { const i = cur(), film = !!SEG[i].film; return film && pos <= SEG[1].a - .25 ? null : [film ? SEG[1] : SEG[i], film ? 1 : i]; };
function pose(S, k, oo) {
  const mob = mobile(), r = document.documentElement.dir === 'rtl' ? -1 : 1, e = S.first || S.open ? 1 : seg(k, -.02, .34), x = S.open || S.night ? (S.open ? seg(k, .86, 1) : 0) : S.first ? 0 : seg(k, .74, 1), far = mob ? 190 : 125, c = S.first ? seg(k, 0, .3) : 1;
  return { mob, r, e, x, dist: (mob ? 182 : 204) + (S.first ? 34 * (1 - c) : 0) + (mob ? 112 : 40) * oo + (S.night ? 26 : 0), X: (mob ? 0 : -13 * r) * c * (S.night ? 0 : 1) * (1 - oo) - (mob ? 7 : 12 * r) * oo, Y: -far * (1 - e) + far * x + (mob ? 13 * c + (S.night ? 3 : 0) + 4 * oo : S.night ? 9 : 0) };
}
// The still stands in the same place, at the same size and angle, until the real watch has faded in over it.
let liveK = 0; const stills = $('#stills'), pics = {};
const pic = id => { if (!pics[id]) { const im = pics[id] = new Image(); im.alt = ''; im.decoding = 'async'; im.src = still(DM.byId(id), '_scene'); stills.append(im); } return pics[id]; };
function shots() {
  const s = scene(); let on = null;
  if (s && liveK < 1) {
    const [S, j] = s, k = (pos - S.a) / S.len, p = pose(S, k, 0), h = stick.clientHeight, u = h / (2 * Math.tan(13 * Math.PI / 180) * p.dist * Math.max(1, .82 / (stick.clientWidth / h))); on = pic(S.id); const z = 92.35 * u * (S.id === 'DM-1009' ? 1.45 : 1); // the pocket watch picture is taken from further back, for its chain
    on.style.width = on.style.height = z.toFixed(1) + 'px'; on.style.transform = `translate(-50%,-50%) translate(${(p.X * u).toFixed(1)}px,${(-p.Y * u).toFixed(1)}px)`; on.style.opacity = S.first ? seg(pos - S.a, -.1, .1) : 1; on.style.filter = S.night ? 'brightness(.3)' : '';
    ld.classList.toggle('on', !on.complete);
  } else ld.classList.remove('on');
  for (const id in pics) pics[id].style.visibility = pics[id] === on ? 'visible' : 'hidden';
}
let lt = 0, raf = 0;
function loop(n) { raf = 0; const dt = Math.min(.1, (n - lt) / 1000); lt = n; const d = goal - pos; pos = Math.abs(d) < .0006 || Math.abs(d) > 2.2 ? goal : pos + d * (1 - Math.exp(-dt * 9)); ui(); shots(); if (inView && !document.hidden) raf = requestAnimationFrame(loop); }
const kick = () => { if (!raf) { lt = performance.now(); raf = requestAnimationFrame(loop); } };
new IntersectionObserver(e => { inView = e[e.length - 1].isIntersecting; if (inView) kick(); else document.body.classList.remove('instage'); }).observe(stick);
document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
addEventListener('scroll', read, { passive: true }); addEventListener('resize', () => { size(); read(); });
feat(); build(); document.addEventListener('dm:lang', () => { feat(); build(); }); size(); read(); pos = goal; kick();

// ---------- live 3D: one canvas, one watch at a time, each model fetched just before its scene ----------
if (hasGL) {
  let st = null, E = null, on = -2, ex = 0, mx = 0, my = 0; const got = new Map();
  const get = id => { if (!got.has(id)) got.set(id, E.Watch.load(DM.byId(id).v).then(w => st.prep(w)).then(w => { got.set(id, w); if (st.live) st.extras(w, id === HERO); return w; }).catch(() => { setTimeout(() => got.delete(id), 4000); })); return got.get(id); };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } }, { passive: true });
  const frame = (t, dt) => {
    const now = scene(); if (!now) { on = -1; cv.style.opacity = 0; liveK = 0; hungry = false; const h = got.get(HERO); if (h && !h.then) liveK = 1; return; }
    const [S, j] = now, w = get(S.id), was = hungry; hungry = !w || !!w.then; if (was && !hungry) pump();
    if (hungry) { on = -1; liveK = 0; st.setWatch(null, true); cv.style.opacity = 0; return; }
    const nx = SEG.slice(j + 1).find(s => s.id !== S.id); if (nx && pos > S.a - .1) { pic(nx.id); get(nx.id); } // the next one, quietly
    const fresh = j !== on && !(S.open && SEG[on] && SEG[on].id === S.id) && !(SEG[on] && SEG[on].open && S.first); st.setWatch(w, true);
    const k = (pos - S.a) / S.len, oo = S.open ? seg(k, .02, .4) - seg(k, .78, .93) : 0, p = pose(S, k, oo), sway = Math.sin(t * .5) * .05 * liveK;
    let yaw = (S.yaw || .42) + (S.open ? 0 : (k - .5) * .5) - 2.3 * (1 - p.e) + 1.6 * p.x + mx * .3 + sway, pitch = (S.pitch || .16) + my * .18 + .35 * (1 - p.e);
    if (S.open) { yaw = (.42 + .25) * (1 - oo) - 1.0 * oo + sway - (k - .5) * .25 * oo; pitch = .16 + .06 * oo; }
    ex = oo; w.setExplode(ex); const L = !!S.night; if (st.nt !== L || fresh) { st.nt = L; st.setLume(L); }
    if (fresh) { st.vel = 0; const at = { yaw, pitch, dist: p.dist, x: p.X, y: p.Y }; st.snap(liveK < 1 && !S.open ? Object.assign({}, at, { yaw: S.yaw, pitch: S.pitch }) : at); if (L) st.env = .03; else st.env = 1; } // a late watch starts where its picture is
    on = j; const kk = st.isDragging() ? 0 : Math.min(1, dt * 5); st.tg.yaw += (yaw - st.tg.yaw) * kk; st.tg.pitch += (pitch - st.tg.pitch) * kk; st.tg.dist = p.dist; st.tg.x = p.X; st.tg.y = p.Y;
    liveK = Math.min(1, liveK + dt / .4); cv.style.opacity = liveK * (S.first ? seg(pos - S.a, -.1, .1) : 1);
  };
  // The first watch is made ready behind the arrival film, so the handover has no wait.
  const FILES = ['js/watch3d.js', 'vendor/three.module.min.js', 'vendor/loaders/GLTFLoader.js', 'vendor/utils/BufferGeometryUtils.js', 'vendor/libs/meshopt_decoder.module.js'];
  let warm = 0; const heat = async () => {
    if (warm++) return; FILES.forEach(u => { const l = document.createElement('link'); l.rel = 'modulepreload'; l.href = 'assets/' + u; document.head.append(l); });
    const P = window.DM_PRE = window.DM_PRE || {}; ['env/studio.webp', 'models/sport3.glb', 'models/strap_bracelet.glb'].forEach(u => { P[u] = fetch('assets/' + u).then(r => { if (!r.ok) throw new Error(u); return r.arrayBuffer(); }); P[u].catch(() => {}); });
    try { E = await import('./watch3d.js'); st = new E.Stage(cv, { drag: true, ease: 7, maxDpr: innerWidth < 861 ? 1.75 : 2 }); } catch (e) { return; }
    st.o.skip = () => !st.watch || on < 1; st.o.onFrame = frame; const w = await get(HERO); if (w && !st.watch) { st.setWatch(w, true); st.render(); liveK = scene() ? 0 : 1; requestAnimationFrame(() => E.mark('3d-ready')); } const more = () => { st.live = true; if (w) st.extras(w); }; if (scrollY > 4) more(); else addEventListener('scroll', more, { once: true, passive: true }); /* the movement is only fetched once he scrolls */ st.start(); if (phase < 1) canAvif.then(() => { phase = Math.max(1, phase); pump(); });
  };
  const first = () => { const im = imgs[0]; if (im) { pic(HERO); heat(); } else setTimeout(first, 60); }, light = navigator.connection && navigator.connection.saveData;
  if (!light) first(); addEventListener('scroll', heat, { once: true, passive: true }); if (scrollY > 40) { begin(); heat(); }
} else if (scrollY > 40) begin();
