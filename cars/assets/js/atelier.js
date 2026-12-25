// 3D atelier: turn the real car, change paint, rims and scene, open the spec panel.
import { PAINTS, RIMS } from './dress.js';
const OV = window.OV, $ = OV.$, $$ = OV.$$, t = OV.t, esc = OV.esc;
const q = new URLSearchParams(location.search), ENV = ['studio', 'desert', 'city'];
let car = OV.car(q.get('car')) || OV.CARS[0];
const has = (list, v, d) => (list.includes(v) ? v : d);
const st = { paint: has(PAINTS.map((p) => p.id), q.get('paint'), car.paint), rim: has(Object.keys(RIMS), q.get('rim'), ''), env: has(ENV, q.get('scene'), 'studio') };
let tab = 'model', lit = false, blue = false, viewI = 0, eng = null, stage = null, sndT = [];
const VIEWS = [[0.8, 0.14, 1.02], [0, 0.05, 1], [-2.35, 0.18, 1.02], [0.6, 0.95, 1.1], [1.571, 0.08, 1]];
// Cars whose rims are one piece with the tyre picture cannot change rim colour.
const FIXED = ['lamborghini-huracan', 'porsche-911-930'];
// The listed price already covers the paint and rims the car comes with.
const paintCost = (p) => (p === car.paint ? 0 : OV.PAINT_COST[p]), rimCost = (r) => (r ? OV.RIM_COST[r] : 0);
const total = () => car.price + paintCost(st.paint) + rimCost(st.rim);
const plus = (n) => (n ? '+ ' + OV.aedT(n) : t('a_incl'));
const ICON = { studio: '#2a2a30,#0c0c0e', desert: '#8fb4d8,#c49a63', city: '#101a38,#c98a4a' };
const url = () => { const p = { car: car.id, paint: st.paint }; if (st.rim) p.rim = st.rim; if (st.env !== 'studio') p.scene = st.env; return 'atelier?' + new URLSearchParams(p); };

function ui() {
  const rims = !FIXED.includes(car.id); if (!rims) { st.rim = ''; if (tab === 'finish') tab = 'paint'; }
  $('#atName').innerHTML = '<bdi>' + esc(OV.name(car)) + '</bdi>'; $('#bigName').textContent = st.env === 'studio' ? car.short : ''; document.title = OV.name(car) + ' | ' + t('t_at') + ' | Orvane';
  $('#tabs').innerHTML = [['model', 'a_tm'], ['paint', 'a_tp'], ['finish', 'rn'], ['scene', 'a_ts']].filter((x) => rims || x[0] !== 'finish').map((x) => '<button class="' + (x[0] === tab ? 'on' : '') + '" data-t="' + x[0] + '">' + t(x[1]) + '</button>').join('');
  $$('#tabs button').forEach((b) => b.onclick = () => { tab = b.dataset.t; ui(); });
  $$('.pane').forEach((p) => p.classList.toggle('on', p.dataset.p === tab));
  $('#pModel').innerHTML = OV.CARS.map((c) => '<button class="pick ' + (c.id === car.id ? 'on' : '') + '" data-v="' + c.id + '"><b><bdi>' + esc(c.make + ' ' + c.short) + '</bdi></b><small>' + t('b_' + c.body) + ' · ' + OV.aedT(c.price) + '</small></button>').join('');
  $('#pPaint').innerHTML = PAINTS.map((p) => '<button class="sw ' + (p.id === st.paint ? 'on' : '') + '" data-v="' + p.id + '" style="--c:' + OV.PAINT_HEX[p.id] + '"><i></i>' + t('pn_' + p.id) + '</button>').join('');
  $('#pFinish').innerHTML = [''].concat(Object.keys(RIMS)).map((r) => '<button class="sw ' + (r === st.rim ? 'on' : '') + '" data-v="' + r + '" style="--c:' + (RIMS[r] || 'conic-gradient(#c9ccd1,#35363b,#c9ccd1)') + '"><i></i>' + t(r ? 'rn_' + r : 'rn_own') + '</button>').join('');
  $('#pScene').innerHTML = ENV.map((e) => '<button class="sw ' + (e === st.env ? 'on' : '') + '" data-v="' + e + '" style="--c:linear-gradient(' + ICON[e] + ')"><i></i>' + t('en_' + e) + '</button>').join('');
  $$('#pModel .pick').forEach((b) => { b.onpointerdown = () => OV.grab(OV.url3d.model(OV.car(b.dataset.v).m3)).catch(() => {}); });
  $$('#pModel .pick').forEach((b) => b.onclick = () => { if (b.dataset.v === car.id) return; car = OV.car(b.dataset.v); st.paint = car.paint; st.rim = ''; if (eng) sound(); build(); ui(); });
  $$('#pPaint .sw').forEach((b) => b.onclick = () => { st.paint = b.dataset.v; stage && stage.setCar({ paint: st.paint }); ui(); });
  $$('#pFinish .sw').forEach((b) => b.onclick = () => { st.rim = b.dataset.v; stage && stage.setCar({ rim: st.rim }); ui(); });
  $$('#pScene .sw').forEach((b) => b.onclick = () => { st.env = b.dataset.v; stage && stage.setEnv(st.env); ui(); });
  const on = $('.pane.on .on'); if (on) { const p = on.parentElement, a = on.getBoundingClientRect(), r = p.getBoundingClientRect(); if (a.left < r.left || a.right > r.right) p.scrollLeft += a.left - r.left - (r.width - a.width) / 2; }
  $('#atPrice').innerHTML = OV.aed(total());
  const n = (v) => (v ? OV.num(v) : t('tbc'));
  $('#specp').innerHTML = '<div class="eyebrow">' + t('a_spec') + '</div><h4><bdi>' + esc(OV.name(car)) + '</bdi></h4><div class="sum">' +
    [[t('sp_hp'), n(car.hp)], [t('sp_s'), car.s.toFixed(1) + ' ' + t('un_s')], [t('sp_top'), n(car.top)], [t('sp_nm'), n(car.nm)], [t('d_eng'), t('eng_' + car.eng)], [t('d_drive'), t('dr_' + car.drive)], [t('a_tp'), t('pn_' + st.paint) + ' · ' + plus(paintCost(st.paint))], [t('rn'), t(st.rim ? 'rn_' + st.rim : 'rn_own') + ' · ' + plus(rimCost(st.rim))]].map((r) => '<div><span>' + r[0] + '</span><b>' + r[1] + '</b></div>').join('') +
    '</div><div style="margin-top:14px"><small class="mut" style="font-size:.66rem;letter-spacing:.18em;text-transform:uppercase">' + t('a_total') + '</small><div class="price" style="font-size:1.4rem">' + OV.aed(total()) + '</div></div><a class="link" style="margin-top:12px" href="car?id=' + car.id + '">' + t('a_open') + '</a>';
  history.replaceState(history.state, '', url());
}
const HOT = ['hs1', 'hs2', 'hs3'], hp = { x: 0, y: 0 }; let hotEls = [], hotT, hv = [], V3 = null;
function build() {
  if (!stage) return; const want = car.id; $('#hotc').classList.remove('on');
  stage.setCar({ id: car.m3, paint: st.paint, rim: st.rim }).then((ok) => {
    if (!ok || want !== car.id) return; const B = stage.dim, w = stage.wheels.find((x) => /FL/.test(x.name)), p = new V3(); if (w) w.getWorldPosition(p); else p.set(1.3, 0.35, 0.8);
    hv[0].set(B.x1 - 0.32, B.H * 0.5, B.z * 0.62); hv[1].set(p.x, p.y, Math.abs(p.z) + 0.14); hv[2].set(B.x0 + 0.06, B.H * 0.62, 0);
  }).catch(() => { $('#atLoad').classList.add('off'); OV.toast(t('c_no3d')); });
}
function hots() {
  if (!stage || !stage.car) return; const c = stage.cam.position, vis = [c.x > 0.5 && c.z > -1, c.z > 1.5, c.x < -1.5];
  hotEls.forEach((e, i) => { stage.project(hv[i], hp); e.style.transform = 'translate(' + hp.x + 'px,' + hp.y + 'px)'; e.classList.toggle('off', !vis[i] || blue); });
}
function sound() {
  const b = $('#tSound'); sndT.forEach(clearTimeout); sndT = [];
  if (eng) { eng.stop(); eng = null; b.classList.remove('on'); if (stage) stage.rev(0); return; }
  eng = new OV.Engine(car.snd); if (!eng.start()) { eng = null; OV.toast(t('s_nosound')); return; }
  b.classList.add('on'); const mine = eng;
  eng.onTick = (rpm, r) => { if (stage && eng === mine) stage.rev(r * 26); };
  sndT = [[400, 1], [1900, 0], [2700, 1], [5200, 0]].map((s) => setTimeout(() => { if (eng === mine) eng.throttle(s[1]); }, s[0])); sndT.push(setTimeout(() => { if (eng === mine) sound(); }, 8000));
}
const cv = $('#atCv');
// fade from the still to the live car, then fetch the next car in the list quietly
cv.classList.add('wait'); cv.addEventListener('ov:ready', () => {
  cv.classList.remove('wait'); if (OV.first) { OV.first.off(); OV.first = null; }
  const nx = OV.CARS[(OV.CARS.indexOf(car) + 1) % OV.CARS.length]; if (!OV.lite) setTimeout(() => OV.grab(OV.url3d.model(nx.m3), { low: 1 }).catch(() => {}), 1500);
});
cv.addEventListener('ov:load', (e) => { $('#atLoad i').style.width = e.detail * 100 + '%'; $('#atLoad').classList.toggle('off', e.detail >= 1); });
ui(); window.__dock = 1; document.dispatchEvent(new Event('ov:dock'));
import('./car3d.js').then(({ Stage, THREE }) => {
  V3 = THREE.Vector3; hv = HOT.map(() => new V3());
  stage = new Stage(cv, { auto: 0.14, wheelZoom: true, az: 0.8, el: 0.14, zoom: 1.02, fitY: 0.72, env: st.env }); OV.stage = stage; stage.shift.set(0, 0.05); stage.lights(lit); if (blue) stage.xray(true); build(); stage.afterRender = hots;
  cv.addEventListener('pointerdown', () => { $('#atHint').style.opacity = 0; $('#hotc').classList.remove('on'); }, { passive: true });
}).catch(() => { stage = null; $('#atLoad').classList.add('off'); $('#atHint').removeAttribute('data-i'); $('#atHint').textContent = t('c_no3d'); });
$('#hots').innerHTML = HOT.map((k, i) => '<button class="hsp off" data-k="' + i + '" data-al="' + k + '" aria-label="' + t(k) + '"></button>').join('');
hotEls = $$('.hsp');
hotEls.forEach((e) => e.onclick = () => {
  const i = +e.dataset.k, c = $('#hotc'), r = $('#stg').getBoundingClientRect(); c.innerHTML = '<b>' + t(HOT[i]) + '</b>' + t(HOT[i] + 'p'); if (!stage || !hv.length) return; stage.project(hv[i], hp);
  c.style.left = Math.max(10, Math.min(r.width - c.offsetWidth - 70, hp.x - 130)) + 'px'; c.style.top = Math.max(80, Math.min(r.height - 120, hp.y + 24)) + 'px';
  c.classList.add('on'); stage.hold = true; clearTimeout(hotT); hotT = setTimeout(() => { c.classList.remove('on'); stage.hold = false; }, 4200);
});
$('#tLight').onclick = (e) => { lit = !lit; e.currentTarget.classList.toggle('on', lit); stage && stage.lights(lit); };
$('#tBlue').onclick = (e) => { blue = !blue; e.currentTarget.classList.toggle('on', blue); stage && stage.xray(blue); };
$('#tView').onclick = () => { viewI = (viewI + 1) % VIEWS.length; const v = VIEWS[viewI]; if (stage) { const turns = Math.round((stage.taz - v[0]) / (Math.PI * 2)); stage.view(v[0] + turns * Math.PI * 2, v[1], v[2]); } };
$('#tSpec').onclick = (e) => { e.currentTarget.classList.toggle('on', $('#specp').classList.toggle('on')); };
$('#tSound').onclick = sound;
$('#atSend').onclick = () => { const rim = t(st.rim ? 'rn_' + st.rim : 'rn_own'); OV.flow.enquiry(car, { eyebrow: 'a_e', sub: t('a_send_sub'), msg: t('a_msg', { car: OV.name(car), paint: t('pn_' + st.paint), rim }), rows: [[t('a_tp'), t('pn_' + st.paint)], [t('rn'), rim], [t('a_total'), OV.aed(total())]] }); };
const stop = () => { if (eng) sound(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); }); addEventListener('pagehide', stop);
document.addEventListener('ov:lang', ui);
