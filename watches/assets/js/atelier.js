// Atelier: configure the watch in 3D, engrave the caseback, hear it tick.
import { hasGL, seen } from './cards.js';
const engine = hasGL ? import('./watch3d.js') : null; if (engine) engine.catch(() => {}); seen(document.querySelector('#viewer .poster'));
const DM = window.DM, $ = DM.$, $$ = DM.$$, qs = new URLSearchParams(location.search);
const base = DM.byId(qs.get('id') || '') || DM.byId('DM-1005');
const S = Object.assign({}, base.v, { brand: 'Dar Miqat', line: 'Atelier', serial: 'A001', water: '100 M', subColor: null, handsMetal: null }); delete S.subColor; delete S.handsMetal;
if (S.body === 'pilot') S.body = 'chrono'; else if (S.body !== 'chrono') S.body = 'sport3';
let eng = { text: '', font: 'script' }, st = null, wm = null, exT = 0, ex = 0, lume = false, sound = false, shownPrice = 0;
const SW = { steel: 'linear-gradient(135deg,#f4f6f8,#9aa0a8)', gold: 'linear-gradient(135deg,#ffe7a6,#b98a2e)', rose: 'linear-gradient(135deg,#ffd2bd,#b86f52)', platinum: 'linear-gradient(135deg,#ffffff,#c4c8cd)', titanium: 'linear-gradient(135deg,#b5b8bd,#5d6066)', dlc: 'linear-gradient(135deg,#4a4a50,#0c0c0e)' };
const DIALS = { emerald: '#0b5a41', midnight: '#16357e', onyx: '#0c0c0e', ivory: '#efe7d8', burgundy: '#6a1023', ice: '#a9c3cf', salmon: '#dd9a7c', lagoon: '#0d6a70' };
const STRAPS = { cognac: '#6b3a1e', espresso: '#2a1a12', noir: '#141416', forest: '#0f4a36', navy: '#1c3268', sand: '#c9b08a' };
const ADD = { metal: { steel: 0, titanium: 4000, dlc: 6000, rose: 58000, gold: 54000, platinum: 96000 }, body: { sport3: 0, chrono: 14000 }, idx: { baton: 0, roman: 0, indic: 1200 }, finish: { sunburst: 0, matte: 0, guilloche: 6000, meteor: 9000 } };
const price = () => 38000 + ADD.metal[S.metal] + ADD.body[S.body] + (ADD.idx[S.idx] || 0) + (ADD.finish[S.finish] || 0) + (S.strap === 'bracelet' ? (ADD.metal[S.metal] > 20000 ? 48000 : 6000) : 0) + (S.size - 36) * 400;
if (!ADD.finish.hasOwnProperty(S.finish)) S.finish = 'sunburst';
if (!/^(bracelet|leather|rubber)$/.test(S.strap)) S.strap = 'leather'; if (!S.strapColor) S.strapColor = '#2a1a12';
if (!ADD.idx.hasOwnProperty(S.idx)) S.idx = 'baton';
const VIEWS = { front: { yaw: 0, pitch: 0 }, angle: { yaw: .55, pitch: .28 }, side: { yaw: 1.42, pitch: .08 }, back: { yaw: Math.PI, pitch: .1 } };
const TOOL = { night: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z"/></svg>', sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500H4ZM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/></svg>', inside: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg>' };

function chips(k, vals, pre) { return `<div class="sws">${vals.map(v => `<button type="button" class="chip ${S[k] === v ? 'on' : ''}" data-k="${k}" data-v="${v}">${DM.t(pre + v)}</button>`).join('')}</div>`; }
function sws(k, map, pre, cur) { return `<div class="sws">${Object.keys(map).map(v => `<button type="button" class="swb ${cur === map[v] || cur === v ? 'on' : ''}" data-k="${k}" data-v="${v}" style="background:${map[v]}" title="${DM.esc(DM.t(pre + v))}" aria-label="${DM.esc(DM.t(pre + v))}"></button>`).join('')}</div>`; }
const nameOf = (map, val, pre) => { const k = Object.keys(map).find(x => map[x] === val); return k ? DM.t(pre + k) : DM.t('custom'); };
function panel() {
  $('#opts').innerHTML = `
  <div class="opt" style="padding-top:0"><div class="lb"><span>${DM.t('o_body')}</span></div>${chips('body', ['sport3', 'chrono'], 'bd_')}</div>
  <div class="opt"><div class="lb"><span>${DM.t('o_metal')}</span><b>${DM.t('m_' + S.metal)}</b></div>${sws('metal', SW, 'm_', S.metal)}</div>
  <div class="opt"><div class="lb"><span>${DM.t('o_dial')}</span><b>${nameOf(DIALS, S.dial, 'd_')}</b></div>${sws('dial', DIALS, 'd_', S.dial)}</div>
  <div class="opt"><div class="lb"><span>${DM.t('o_finish')}</span></div>${chips('finish', ['sunburst', 'guilloche', 'matte', 'meteor'], 'fi_')}</div>
  <div class="opt"><div class="lb"><span>${DM.t('o_idx')}</span></div>${chips('idx', ['baton', 'roman', 'indic'], 'ix_')}</div>
  <div class="opt"><div class="lb"><span>${DM.t('o_strap')}</span></div>${chips('strap', ['bracelet', 'leather', 'rubber'], 'st_')}
    ${S.strap !== 'bracelet' ? `<div style="margin-top:12px">${sws('strapColor', STRAPS, 'sc_', S.strapColor)}</div>` : ''}</div>
  <div class="opt"><div class="lb"><span>${DM.t('o_size')}</span><b class="ltr">${S.size} mm</b></div><input class="rng" id="size" type="range" min="36" max="44" step="1" value="${S.size}" style="--p:${(S.size - 36) / 8 * 100}%" aria-label="${DM.esc(DM.t('o_size'))}"></div>
  <div class="opt" id="engrave"><div class="lb"><span>${DM.t('o_eng')}</span><b>${DM.t('free')}</b></div>
    <label class="fld"><textarea id="engT" rows="2" maxlength="44" placeholder="${DM.esc(DM.t('eng_ph'))}">${DM.esc(eng.text)}</textarea><em></em></label>
    <div class="sws" style="margin-top:10px">${['script', 'serif', 'block', 'arabic'].map(f => `<button type="button" class="chip ${eng.font === f ? 'on' : ''}" data-font="${f}">${DM.t('ef_' + f)}</button>`).join('')}</div>
    <p class="mu" style="font-size:.8rem;margin-top:10px">${DM.t('eng_tip')}</p></div>
  <div class="total"><div><div class="mu" style="font-size:.7rem">${DM.t('est')}</div><span class="price" style="font-size:1.7rem"><small>AED</small><span id="pv">${DM.num(shownPrice || price())}</span></span></div><button class="btn gold" type="button" id="req">${DM.t('at_go')}</button></div>
  <p class="mu" style="font-size:.78rem;margin-top:10px">${DM.t('est_note')}</p>`;
  $('#views').innerHTML = Object.keys(VIEWS).map(v => `<button type="button" class="chip" data-v="${v}">${DM.t('v_' + v)}</button>`).join('');
  $('#tools').innerHTML = ['night', 'sound', 'inside'].map(k => `<button type="button" class="tool ${(k === 'night' && lume) || (k === 'sound' && sound) || (k === 'inside' && exT) ? 'on' : ''}" data-tool="${k}" title="${DM.esc(DM.t('t_' + k))}" aria-label="${DM.esc(DM.t('t_' + k))}">${TOOL[k]}</button>`).join('');
  animPrice();
}
function animPrice() {
  const to = price(), from = shownPrice || to, el = $('#pv'), t0 = performance.now(); shownPrice = to;
  const f = n => { const k = Math.min(1, (n - t0) / 600), e = 1 - Math.pow(1 - k, 3); const p = $('#pv'); if (p) p.textContent = DM.num(Math.round((from + (to - from) * e) / 100) * 100); if (k < 1) requestAnimationFrame(f); }; if (el) requestAnimationFrame(f);
}
function turn(v) { if (!st) return; const o = VIEWS[v], base = Math.round((st.tg.yaw - o.yaw) / (Math.PI * 2)) * Math.PI * 2; st.to({ yaw: base + o.yaw, pitch: o.pitch }); st.vel = 0; st.idle = 0; }
let late = false; // a choice made before the 3D was there
function rebuild() { if (!wm) late = true; else { wm.set(Object.assign({}, S, { engraving: eng })); st.vel = .02; } }

$('#opts').addEventListener('click', e => {
  const b = e.target.closest('[data-k]');
  if (b) {
    const k = b.dataset.k, v = b.dataset.v; S[k] = k === 'dial' ? DIALS[v] : k === 'strapColor' ? STRAPS[v] : v;
    const sc = scrollY; panel(); scrollTo(0, sc); rebuild(); if (k === 'strap' || k === 'strapColor') turn('angle'); else if (exT === 0 && Math.cos(st ? st.tg.yaw : 0) < 0) turn('angle'); return;
  }
  const f = e.target.closest('[data-font]'); if (f) { eng.font = f.dataset.font; $$('[data-font]').forEach(x => x.classList.toggle('on', x === f)); if (wm) wm.setEngraving(eng.text, eng.font); turn('back'); return; }
  if (e.target.closest('#req')) request();
});
$('#opts').addEventListener('input', e => {
  if (e.target.id === 'size') { S.size = +e.target.value; e.target.style.setProperty('--p', (S.size - 36) / 8 * 100 + '%'); e.target.closest('.opt').querySelector('.lb b').textContent = S.size + ' mm'; clearTimeout(panel.t); panel.t = setTimeout(() => { rebuild(); animPrice(); }, 120); }
  if (e.target.id === 'engT') { let v = e.target.value.replace(/[<>]/g, ''); const ls = v.split('\n'); if (ls.length > 2) v = ls.slice(0, 2).join('\n'); if (v !== e.target.value) e.target.value = v; eng.text = v; if (wm) wm.setEngraving(eng.text, eng.font); exT = 0; $$('[data-tool=inside]').forEach(x => x.classList.remove('on')); turn('back'); }
});
$('#opts').addEventListener('focusin', e => { if (e.target.id === 'engT') { exT = 0; turn('back'); if (innerWidth <= 900) setTimeout(() => { const gap = e.target.getBoundingClientRect().top - $('.atl .left').getBoundingClientRect().bottom - 44; scrollBy({ top: gap, behavior: 'smooth' }); }, 320); } });
$('#views').addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) { exT = 0; $$('[data-tool=inside]').forEach(x => x.classList.remove('on')); if (st) st.to({ dist: 192 }); turn(c.dataset.v); } });
$('#tools').addEventListener('click', e => {
  const b = e.target.closest('[data-tool]'); if (!b || !st) return; const k = b.dataset.tool;
  if (k === 'night') { lume = !lume; st.setLume(lume); $('#viewer').classList.toggle('night', lume); b.classList.toggle('on', lume); }
  if (k === 'inside') { exT = exT ? 0 : 1; b.classList.toggle('on', !!exT); st.to(exT ? { yaw: Math.round(st.tg.yaw / (Math.PI * 2)) * Math.PI * 2 - 1.05, pitch: .14, dist: 275 } : { dist: 192, yaw: Math.round(st.tg.yaw / (Math.PI * 2)) * Math.PI * 2 + .55, pitch: .28 }); st.vel = 0; st.idle = 0; }
  if (k === 'sound') { sound = !sound; b.classList.toggle('on', sound); tickSound(sound); }
});
let ac = null, tk = null;
function tickSound(on) {
  clearInterval(tk); if (!on) return;
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) { return; }
  let i = 0; tk = setInterval(() => {
    if (document.hidden) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
    o.type = 'square'; o.frequency.value = i++ % 2 ? 2600 : 3300; f.type = 'bandpass'; f.frequency.value = 3800; f.Q.value = 4;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.06, t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + .03);
    o.connect(f); f.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .04);
  }, 1000 / 6);
}
function request() {
  const rows = [[DM.t('o_body'), DM.t('bd_' + S.body)], [DM.t('o_metal'), DM.t('m_' + S.metal)], [DM.t('o_dial'), nameOf(DIALS, S.dial, 'd_') + ', ' + DM.t('fi_' + S.finish)], [DM.t('o_idx'), DM.t('ix_' + S.idx)], [DM.t('o_strap'), DM.t('st_' + S.strap)], [DM.t('o_size'), S.size + ' mm']];
  if (eng.text.trim()) rows.push([DM.t('o_eng'), eng.text.trim().replace(/\n/g, ' / ')]);
  rows.push([DM.t('est'), 'AED ' + DM.num(price())]);
  const b = DM.modal(`<h3>${DM.t('at_rt')}</h3><p class="sub">${DM.t('at_rp')}</p><div class="sumline"><span>${DM.t('est')}</span><b>AED ${DM.num(price())}</b></div>
    <form class="form" style="margin-top:14px">${DM.fields(DM.person.concat([{ n: 'email', l: 'f_email', t: 'email', ph: 'ph_email' }, { n: 'notes', l: 'f_notes', t: 'textarea', ph: 'ph_notes' }]))}${DM.note()}<button class="btn gold block" type="submit">${DM.t('at_go')}</button></form>`);
  DM.bindForm(b.querySelector('form'), { host: b, okT: 'at_okT', okP: 'at_okP', extra: () => rows });
}
panel(); document.addEventListener('dm:lang', () => { const sc = scrollY; panel(); scrollTo(0, sc); });
const nogl = () => $('#viewer').insertAdjacentHTML('beforeend', `<div class="nogl">${DM.t('nogl')}</div>`);
if (!hasGL) nogl();
else (async () => {
  let E, m, gl = false; try { E = await engine; const s = new E.Stage($('#cv'), { auto: .22, onDrag: () => $('#vhint').classList.add('off') }); gl = true; m = await E.Watch.load(Object.assign({}, S, { engraving: eng })); await s.prep(m); st = s; } catch (e) { if (!gl) nogl(); return; }
  wm = m; st.setWatch(wm); st.snap({ yaw: .42, pitch: .2, dist: 200, x: 4 }); // exactly where the still picture is, then live
  st.o.onFrame = (t, dt) => { if (Math.abs(exT - ex) > .001) { ex += (exT - ex) * Math.min(1, dt * 3.2); wm.setExplode(ex); } };
  st.render(); st.to({ yaw: .55, pitch: .28, dist: 192, x: 0 }); st.start(); requestAnimationFrame(() => { $('#viewer').classList.add('ready'); E.mark('3d-ready'); st.extras(wm); });
  if (late) rebuild(); if (eng.text) { wm.setEngraving(eng.text, eng.font); turn('back'); } else if (location.hash === '#engrave') turn('back');
})();
if (location.hash === '#engrave') setTimeout(() => $('#engrave').scrollIntoView({ block: 'center' }), 600);
addEventListener('pagehide', () => tickSound(false));
