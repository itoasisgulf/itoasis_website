// Home page: scroll film, featured rail, live 3D, engine sound, journey line.
import { Film, SCENES } from './film.js';
const OV = window.OV, $ = OV.$, $$ = OV.$$, t = OV.t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ----- featured rail and marquee -----
const feat = ['lamborghini-veneno', 'aston-martin-db4', 'lamborghini-aventador', 'mercedes-slr-mclaren', 'porsche-911-turbo-s', 'rolls-royce-ghost'];
function drawRail() { $('#rail').innerHTML = feat.map((id) => OV.cardHTML(OV.car(id))).join(''); $$('#rail .cmp').forEach((b) => b.remove()); $$('#rail .card').forEach((c) => c.classList.add('in')); }
drawRail();
$('#marq').innerHTML = [0, 1].map(() => OV.CARS.map((m) => '<span>' + m.short + '</span>').join('')).join('');

// ----- film -----
const film = $('#film'), stick = $('.stick', film), beats = $$('.fb', film), panel = $('#fpanel'), chap = $('#chap'), prog = $('#fprog');
const ROOM = { huracan: 'lamborghini-huracan', turbos: 'porsche-911-turbo-s', db4: 'aston-martin-db4', ghost: 'rolls-royce-ghost', aventador: 'lamborghini-aventador' }, RK = Object.keys(ROOM);
let cur = -1, room = '', roomDrawn = '';
function drawPanel(k) {
  const c = OV.car(ROOM[k]), n = RK.indexOf(k) + 1; roomDrawn = k + OV.lang();
  panel.innerHTML = '<div class="eyebrow">' + t('rm') + ' <span class="ltr">0' + n + ' / 05</span></div><h2><bdi>' + c.make + ' ' + c.model + '</bdi></h2><p>' + t('ro_' + k) + '</p>' +
    '<dl><div><dt>' + t('sp_hp') + '</dt><dd class="ltr">' + c.hp + '</dd></div><div><dt>' + t('un_100') + '</dt><dd><span class="ltr">' + c.s.toFixed(1) + '</span> ' + t('un_s') + '</dd></div><div><dt>' + t('d_year') + '</dt><dd class="ltr">' + c.year + '</dd></div><div><dt>' + t('un_top') + '</dt><dd class="ltr">' + c.top + '</dd></div></dl>' +
    '<div class="pr"><b>' + OV.aed(c.price) + '</b><span class="mut sm">' + t('un_sample') + '</span></div><div class="acts"><a class="btn solid" href="car?id=' + c.id + '">' + t('rm_open') + '</a><button class="btn" data-act="enquiry" data-car="' + c.id + '">' + t('rm_ask') + '</button><a class="btn l3" href="atelier?car=' + c.id + '">' + t('rm_3d') + '</a></div>';
}
// halfway down the film the live car starts loading quietly
function warm3d() { if (warm3d.on) return; warm3d.on = 1; OV.mods(); OV.warm('huracan', { low: 1 }); }
const tops = () => film.getBoundingClientRect().top + scrollY;
const player = new Film($('#filmCv'), (i, x, a) => {
  const k = SCENES[i].k, isRoom = !!ROOM[k];
  if (i !== cur) { cur = i; film.dataset.k = isRoom ? 'room' : k; film.classList.toggle('light', k === 'turbos'); $$('button', chap).forEach((b) => b.classList.toggle('on', +b.dataset.i === i)); }
  beats.forEach((b) => b.classList.toggle('on', +b.dataset.s === i && x >= +b.dataset.a && x <= +b.dataset.b));
  const show = isRoom && a.mix < 0.35 || isRoom && a.mix > 0.8;
  if (show && roomDrawn !== k + OV.lang()) drawPanel(k); panel.classList.toggle('on', show);
  prog.style.transform = 'scaleX(' + clamp(player.pos / (player.len - 0.001), 0, 1) + ')';
});
OV.film = player; player.slow = !!(navigator.connection && (navigator.connection.saveData || /2g|3g/.test(navigator.connection.effectiveType || '')));
film.style.height = 'calc(' + (player.len + 1) * 100 + 'vh)';
// on wide screens the car rooms leave room for the panel beside the car
function aside() { const wide = innerWidth > 900 && innerWidth > innerHeight; player.aside = wide ? { w: panel.offsetWidth + Math.max(20, Math.min(64, innerWidth * 0.04)) - 10, rtl: OV.lang() === 'ar', keys: ROOM } : innerWidth < 700 && innerHeight > innerWidth ? { w: 0, top: innerHeight - 308, keys: ROOM } : null; player.sig = ''; }
const onScroll = () => { if (scrollY > 4 && scrollY < tops() + film.offsetHeight - innerHeight * 0.5) player.go(); if (player.goal > player.len * 0.5) warm3d(); player.goal = clamp((scrollY - tops()) / innerHeight, 0, player.len - 0.001); };
addEventListener('scroll', onScroll, { passive: true });
['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach((e) => addEventListener(e, () => player.go(), { once: true, passive: true }));
let lw = innerWidth; addEventListener('resize', () => { player.resize(); aside(); onScroll(); lw = innerWidth; });
new IntersectionObserver((e) => { player.show(e[0].isIntersecting); }).observe(film);
const NAMES = { arrive: 'ch_arrive', city: 'ch_city', desert: 'ch_desert' };
function drawChap() { chap.innerHTML = SCENES.map((s, i) => '<button data-i="' + i + '" class="' + (i === cur ? 'on' : '') + '">' + (NAMES[s.k] ? t(NAMES[s.k]) : OV.car(ROOM[s.k]).short) + '</button>').join(''); }
drawChap();
const jump = (y) => scrollTo({ top: y, behavior: 'instant' });
chap.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const s = player.S[+b.dataset.i]; jump(tops() + (s.a + (+b.dataset.i ? 0.25 : 0)) * innerHeight); });
$('#fskip').onclick = () => { jump(tops() + film.offsetHeight - 60); };
document.addEventListener('ov:lang', () => { drawRail(); drawChap(); roomDrawn = ''; aside(); drawPick(); });
aside(); onScroll(); player.pos = player.goal;

// ----- loader: waits for the first frames of the film -----
const loader = $('#loader'), loadN = $('#loadN'); let loaded = false, n = 0;
// the opening picture is on screen: loader gone and the first frame drawn
function pic() { const f = () => requestAnimationFrame(() => (+getComputedStyle(loader).opacity < 0.1 && player.sig ? OV.mark('picture-ready') : f())); f(); }
function endLoad() { if (loaded) return; loaded = true; loader.classList.add('off'); sessionStorage.setItem('ov_seen', '1'); pic(); }
if (sessionStorage.getItem('ov_seen')) { loader.style.transition = 'none'; endLoad(); }
else {
  const iv = setInterval(() => { const r = scrollY > 50 ? 1 : (player.F[0].bm ? 1 : 0.7); n = Math.min(100, n + Math.max(0.3, (r * 100 - n) * 0.25 + (r === 1 ? 8 : 0))); loadN.textContent = String(Math.floor(n)).padStart(3, '0'); if (n >= 100) { clearInterval(iv); endLoad(); } }, 30);
  setTimeout(() => { clearInterval(iv); endLoad(); }, 5000);
}

// ----- live 3D, loaded only when it is about to be seen -----
const SWP = ['ember', 'saffron', 'racing', 'gulf', 'pearl', 'obsidian']; let live = null, lp = 'ember', llit = false;
$('#swl').innerHTML = SWP.map((p) => '<button data-p="' + p + '" class="' + (p === lp ? 'on' : '') + '" aria-label="' + p + '"><i style="background:' + OV.PAINT_HEX[p] + '"></i></button>').join('');
$('#swl').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; lp = b.dataset.p; $$('#swl button').forEach((x) => x.classList.toggle('on', x === b)); if (live) live.setCar({ paint: lp }); };
$('#lvL').onclick = () => { llit = !llit; if (live) live.lights(llit); };
const lio = new IntersectionObserver((e) => {
  if (!e[0].isIntersecting) return; lio.disconnect(); const cv = $('#lvCv'), ld = $('#lvLoad'); cv.addEventListener('ov:load', (x) => { $('i', ld).style.width = x.detail * 100 + '%'; ld.classList.toggle('off', x.detail >= 1); });
  warm3d(); cv.classList.add('wait'); const pre = $('#lvStill'); cv.addEventListener('ov:ready', () => { cv.classList.remove('wait'); pre.classList.add('gone'); }, { once: true });
  import('./car3d.js').then(({ Stage }) => { live = OV.stage = new Stage(cv, { lockY: true, auto: 0.18, az: 0.85, el: 0.13 }); live.lights(llit); return live.setCar({ id: 'huracan', paint: lp }); }).catch(() => { ld.classList.add('off'); cv.remove(); });
}, { rootMargin: '900px' }); lio.observe($('#live'));

// ----- engine sound -----
const ENG = [['v10', 'eng_v10na', 'Huracán'], ['v12', 'eng_v12na', 'Aventador'], ['v8', 'eng_v8s', 'SLR McLaren'], ['f6', 'eng_f6t', '911 Turbo (930)']];
let kind = 'v10', eng = null, held = false, idleT;
function drawPick() {
  $('#engPick').innerHTML = ENG.map((e) => '<button type="button" class="opt ' + (e[0] === kind ? 'on' : '') + '" data-v="' + e[0] + '"><span>' + t(e[1]) + '</span><small>' + e[2] + '</small></button>').join('');
  OV.pick($('#engPick'), '.opt', (v) => { kind = v; if (eng) { eng.stop(); eng = null; } });
}
drawPick();
const tacho = $('#tacho'), A0 = 150, SW = 240;
const pt = (deg, r) => { const a = deg * Math.PI / 180; return [200 + r * Math.cos(a), 200 + r * Math.sin(a)]; };
let svg = '<circle cx="200" cy="200" r="186" fill="none" stroke="rgba(255,255,255,.08)"/>';
for (let i = 0; i <= 45; i++) {
  const d = A0 + SW * i / 45, big = i % 5 === 0, red = i >= 38, a = pt(d, 172), b = pt(d, big ? 150 : 162);
  svg += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="' + (red ? '#ff5a2a' : 'rgba(255,255,255,' + (big ? 0.8 : 0.3) + ')') + '" stroke-width="' + (big ? 2.5 : 1.2) + '"/>';
  if (big) { const c = pt(d, 128); svg += '<text x="' + c[0] + '" y="' + (c[1] + 6) + '" text-anchor="middle" fill="' + (red ? '#ff5a2a' : '#a09a90') + '" font-size="17" font-family="Outfit,sans-serif">' + i / 5 + '</text>'; }
}
svg += '<g class="needle" id="needle" style="transform:rotate(' + A0 + 'deg)"><line x1="170" y1="200" x2="364" y2="200" stroke="#ff5a2a" stroke-width="3" stroke-linecap="round"/></g><circle cx="200" cy="200" r="13" fill="#0e0e11" stroke="#ff5a2a" stroke-width="2"/>';
tacho.innerHTML = svg;
const needle = $('#needle'), rpmN = $('#rpmN'), pedal = $('#pedal');
const bars = [$('#eqL'), $('#eqR')].map((e) => { e.innerHTML = '<i></i>'.repeat(10); return $$('i', e); });
function tick(rpm, r) {
  needle.style.transform = 'rotate(' + (A0 + SW * clamp(r, 0, 1)) + 'deg)'; rpmN.textContent = OV.num(Math.round(rpm / 10) * 10);
  const lv = eng && eng.on ? eng.levels(10) : []; bars.forEach((bs) => bs.forEach((b, i) => { b.style.height = (8 + (lv[i] || 0) * 92) + '%'; }));
}
function press(on) {
  if (on === held) return; held = on; pedal.classList.toggle('down', on); clearTimeout(idleT);
  if (on) {
    if (!eng) { eng = new OV.Engine(kind); eng.onTick = tick; }
    if (!eng.start()) { OV.toast(t('s_nosound')); return; }
    eng.throttle(1); if (navigator.vibrate) navigator.vibrate([20, 40, 60]);
  } else if (eng) { eng.throttle(0); idleT = setTimeout(() => { if (eng) { eng.stop(); eng = null; } }, 6000); }
}
pedal.addEventListener('pointerdown', (e) => { e.preventDefault(); try { pedal.setPointerCapture(e.pointerId); } catch (_) {} press(true); });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => pedal.addEventListener(ev, () => press(false)));
pedal.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(true); } });
pedal.addEventListener('keyup', () => press(false)); pedal.addEventListener('blur', () => press(false));
pedal.addEventListener('contextmenu', (e) => e.preventDefault());
const stopAll = () => { held = false; pedal.classList.remove('down'); if (eng) { eng.stop(); eng = null; } };
document.addEventListener('visibilitychange', () => { if (document.hidden) stopAll(); });
addEventListener('pagehide', stopAll);
new IntersectionObserver((e) => { if (!e[0].isIntersecting) stopAll(); }).observe($('#sound'));

// ----- journey line -----
const jour = $('#jour');
addEventListener('scroll', () => { const r = jour.getBoundingClientRect(); jour.style.setProperty('--p', clamp((innerHeight * 0.8 - r.top) / (r.height + innerHeight * 0.3), 0, 1)); }, { passive: true });
