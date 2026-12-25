// Watch detail: 3D viewer, specs, actions, wrist preview.
import { card, thumbs, still, hasGL, seen } from './cards.js';
const engine = hasGL ? import('./watch3d.js') : null; if (engine) engine.catch(() => {});
const DM = window.DM, $ = DM.$, $$ = DM.$$, qs = new URLSearchParams(location.search);
const w = DM.byId(qs.get('id') || '') || null;
const VIEWS = { front: { yaw: 0, pitch: 0 }, angle: { yaw: .55, pitch: .28 }, side: { yaw: 1.42, pitch: .08 }, back: { yaw: Math.PI, pitch: .12 }, inside: { yaw: -1.05, pitch: .14, dist: 275, ex: 1 }, night: { yaw: .25, pitch: .15, lume: 1 } };
let st = null, wm = null, exT = 0, ex = 0, view = 'angle', wristCm = 17, skin = 1;
const SKIN = [['#f3d3bd', '#d9a98c'], ['#dcae8b', '#b98661'], ['#a8744f', '#83553a'], ['#6b452e', '#4a2e1f']];

if (!w) {
  $('#pdp').innerHTML = `<div class="empty" style="margin:40px 0"><h3 data-i="nf_t"></h3><p data-i="nf_p"></p><a class="btn gold" style="margin-top:18px" href="collection" data-i="nav_col"></a></div>`; DM.apply($('#pdp'));
  $('#wrist').remove(); similar();
} else {
  DM.current = w; shell(); info(); if (w.v.body === 'pocket') $('#wrist').remove(); wrist(); similar(); setTitle();
  document.addEventListener('dm:lang', () => { info(); views(); wrist(); similar(); setTitle(); });
  seen($('#viewer .poster')); if (hasGL) boot(); else nogl();
  if (location.hash === '#wrist' && $('#wrist')) setTimeout(() => $('#wrist').scrollIntoView(), 500);
}
function setTitle() { if (w) document.title = DM.name(w) + ' | Dar Miqat (' + DM.t('demo') + ')'; }
function shell() {
  $('#pdp').innerHTML = `<div class="left"><div class="viewer" id="viewer"><img class="poster" src="${still(w)}" alt=""><canvas id="cv" role="img" aria-label="${DM.esc(DM.name(w))}"></canvas><div class="hint" id="vhint"></div></div><div class="views" id="views"></div></div><div class="right" id="info"></div>`;
  views();
  $('#views').addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) go(c.dataset.v); });
}
function views() { $('#views').innerHTML = Object.keys(VIEWS).map(v => `<button type="button" class="chip ${v === view ? 'on' : ''}" data-v="${v}">${DM.t('v_' + v)}</button>`).join(''); $('#vhint').textContent = DM.t('drag'); }
function go(v) {
  view = v; const o = VIEWS[v]; if (!st || !wm) { $$('#views .chip').forEach(c => c.classList.toggle('on', c.dataset.v === v)); return; }
  const cur = st.tg.yaw, base = Math.round((cur - o.yaw) / (Math.PI * 2)) * Math.PI * 2;
  st.to({ yaw: base + o.yaw, pitch: o.pitch, dist: o.dist || 192 }); st.vel = 0; st.idle = 0; exT = o.ex || 0; st.setLume(!!o.lume); $('#viewer').classList.toggle('night', !!o.lume);
  $$('#views .chip').forEach(c => c.classList.toggle('on', c.dataset.v === v));
}
const nogl = () => { if (!$('.nogl')) $('#viewer').insertAdjacentHTML('beforeend', `<div class="nogl">${DM.t('nogl')}</div>`); };
async function boot() {
  let E, m, gl = false; try { E = await engine; const s = new E.Stage($('#cv'), { auto: .26, onDrag: () => $('#vhint').classList.add('off') }); gl = true; m = await E.Watch.load(w.v); await s.prep(m); st = s; } catch (e) { $('#vhint').textContent = ''; if (!gl) nogl(); return; }
  wm = m; st.setWatch(wm); const po = w.v.body === 'pocket'; st.snap({ yaw: .42, pitch: .2, dist: po ? 196 : 200, x: po ? 2 : 4 }); // exactly where the still picture is, then live
  st.o.onFrame = (t, dt) => { if (Math.abs(exT - ex) > .001) { ex += (exT - ex) * Math.min(1, dt * 3.2); wm.setExplode(ex); } };
  st.render(); st.to({ x: 0 }); go(view); st.start(); requestAnimationFrame(() => { $('#viewer').classList.add('ready'); E.mark('3d-ready'); st.extras(wm); });
}
function info() {
  const c = w.cond === 'new';
  $('#info').innerHTML = `
  <nav class="crumb"><a href="./">${DM.t('home')}</a><span>/</span><a href="collection">${DM.t('nav_col')}</a><span>/</span><span>${DM.esc(w.model)}</span></nav>
  <span class="card" style="display:none"></span>
  <div class="eyebrow">${DM.esc(w.brand)}</div>
  <h1>${DM.esc(w.model)}</h1>
  <p class="ref">${DM.t('ref')} ${w.id} · ${c ? DM.t('c_new') : DM.t('c_pre') + ' ' + w.year}</p>
  <div class="bigprice">${DM.money(w.price)}<span class="pill g">● ${DM.t('instock')}</span></div>
  <p class="mu" style="font-size:.82rem">${DM.t('vat')}</p>
  <p style="margin-top:18px;font-size:1.05rem">${DM.esc(w.d[DM.lang] || w.d.en)}</p>
  <div class="acts">
    <button class="btn gold" type="button" id="aRes">${DM.t('rs_btn')}</button>
    <button class="btn" type="button" id="aView">${DM.t('vw_go')}</button>
    ${/pocket|zodiac/.test(w.v.body) ? `<a class="btn" href="concierge">${DM.t('nav_con')}</a>` : `<a class="btn" href="atelier?id=${w.id}">${DM.t('customise')}</a>`}
    <button class="btn wa" type="button" data-chat>${DM.ic.wa}${DM.t('ft_wa')}</button>
  </div>
  <div class="box auth"><h3>${DM.ic.shield}<span>${DM.t('au_t')}</span></h3><ul class="ticks"><li>${DM.t('au_1')}</li><li>${DM.t(c ? 'au_2n' : 'au_2p')}</li><li>${DM.t(c ? 'au_3n' : 'au_3p')}</li><li>${DM.t('au_4')}</li></ul></div>
  <div class="box"><h3>${DM.t('sp_t')}</h3><table class="specs"><tbody>
    ${[['sp_case', `${w.v.size} mm · ${DM.t('m_' + w.v.metal)}`], ['sp_thick', w.thick + ' mm'], ['sp_dial', DM.t('fi_' + w.v.finish)], ['sp_cal', `${DM.t(w.v.body === 'pocket' ? 'man' : 'auto')} ${w.cal}`], ['sp_res', `${w.reserve} ${DM.t('hours_u')}`], ['sp_water', w.water ? `${w.water * 10} m` : DM.t('nowater')], ['sp_crystal', DM.t('sapphire')], ['sp_strap', DM.t('st_' + w.v.strap)], ['sp_year', w.year], ['sp_set', DM.t(c ? 'set_new' : 'set_pre')]].map(r => `<tr><td>${DM.t(r[0])}</td><td>${r[1]}</td></tr>`).join('')}
  </tbody></table></div>`;
  $('#aRes').addEventListener('click', () => DM.openReserve(w)); $('#aView').addEventListener('click', () => DM.openViewing(w));
}
function wrist() {
  const box = $('#wristBox'); if (!box) return;
  box.innerHTML = `<div class="pic" id="wpic"></div><div><div class="mu" style="font-size:.8rem">${DM.t('wr_your')}</div><span class="bigval" id="wval"></span>
    <input class="rng" id="wrng" type="range" min="13" max="22" step="0.5" value="${wristCm}" aria-label="${DM.esc(DM.t('wr_your'))}">
    <div style="display:flex;justify-content:space-between;font-size:.75rem" class="mu"><span class="ltr">13 cm</span><span>${DM.t('wr_tip')}</span><span class="ltr">22 cm</span></div>
    <div class="verdict" id="wver"></div>
    <div class="skins"><span>${DM.t('wr_skin')}</span>${SKIN.map((s, i) => `<button type="button" data-s="${i}" class="${i === skin ? 'on' : ''}" style="background:${s[0]}" aria-label="${DM.t('wr_skin')} ${i + 1}"></button>`).join('')}</div></div>`;
  $('#wrng').addEventListener('input', e => { wristCm = +e.target.value; draw(); });
  box.querySelector('.skins').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; skin = +b.dataset.s; $$('.skins button', box).forEach(x => x.classList.toggle('on', x === b)); draw(); });
  draw();
}
function draw() {
  const pic = $('#wpic'); if (!pic) return;
  const S = 4.3, ww = wristCm * 10 * .36, hw = ww * S / 2, cx = 320, cy = 220, sk = SKIN[skin], size = w.v.size, l2l = size + 9.6;
  const im = size * S / (w.cw || .6), sw = Math.round(size * .5) * S, bracelet = w.v.strap === 'bracelet';
  const mcol = { steel: '#c9cdd2', gold: '#e2b458', rose: '#e0a082', platinum: '#eceef0', dlc: '#232327', titanium: '#8c8f95' }[w.v.metal], scol = bracelet ? mcol : (w.v.strapColor || '#2a1a12');
  const arm = `M-20 ${cy - hw * 1.34} C 120 ${cy - hw * 1.3}, 220 ${cy - hw * 1.02}, ${cx} ${cy - hw} C 400 ${cy - hw * .98}, 470 ${cy - hw * 1.12}, 560 ${cy - hw * 1.5} L 660 ${cy - hw * 1.75} L 660 ${cy + hw * 1.6} L 560 ${cy + hw * 1.42} C 470 ${cy + hw * 1.1}, 400 ${cy + hw * .98}, ${cx} ${cy + hw} C 220 ${cy + hw * 1.02}, 120 ${cy + hw * 1.3}, -20 ${cy + hw * 1.34} Z`;
  pic.innerHTML = `<svg viewBox="${innerWidth < 620 ? '110 0 430 440' : '0 0 640 440'}" role="img" aria-label="${DM.esc(DM.t('wr_t'))}">
    <defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sk[1]}"/><stop offset=".3" stop-color="${sk[0]}"/><stop offset=".7" stop-color="${sk[0]}"/><stop offset="1" stop-color="${sk[1]}"/></linearGradient>
    <linearGradient id="sb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".65"/><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".65"/></linearGradient>
    <clipPath id="ac"><path d="${arm}"/></clipPath><filter id="bl"><feGaussianBlur stdDeviation="9"/></filter>
    <pattern id="lk" width="${sw}" height="19" patternUnits="userSpaceOnUse" x="${cx - sw / 2}"><rect width="${sw}" height="19" fill="${scol}"/><rect y="17.500" width="${sw}" height="1.500" fill="#000" opacity=".4"/><rect x="${sw * .3}" width="1.500" height="19" fill="#000" opacity=".35"/><rect x="${sw * .7}" width="1.500" height="19" fill="#000" opacity=".35"/><rect x="${sw * .3}" width="${sw * .4}" height="17" fill="#fff" opacity=".18"/></pattern></defs>
    <path d="${arm}" fill="url(#sk)"/>
    <g clip-path="url(#ac)"><ellipse cx="${cx + 6}" cy="${cy + 8}" rx="${size * S * .62}" ry="${size * S * .6}" fill="#000" opacity=".4" filter="url(#bl)"/>
      <rect x="${cx - sw / 2}" y="0" width="${sw}" height="440" fill="${bracelet ? 'url(#lk)' : scol}"/><rect x="${cx - sw / 2}" y="${cy - hw}" width="${sw}" height="${hw * 2}" fill="url(#sb)"/>
      <image href="${still(w, '_front')}" x="${cx - im / 2}" y="${cy - im / 2}" width="${im}" height="${im}"/>
    </g>
    <g stroke="#d6b26c" stroke-width="1.5" fill="none"><path d="M${cx - size * S / 2} 30v14M${cx + size * S / 2} 30v14M${cx - size * S / 2} 37H${cx + size * S / 2}"/><path d="M70 ${cy - hw * 1.3}v${hw * 2.6}" stroke-dasharray="4 5" opacity=".0"/></g>
    <text x="${cx}" y="22" fill="#f4dfae" font-size="21" font-weight="700" text-anchor="middle" font-family="Manrope,sans-serif">${size} mm</text>
    <g stroke="#a09a8c" stroke-width="1.2"><path d="M${cx + size * S / 2 + 46} ${cy - hw}v${hw * 2}M${cx + size * S / 2 + 40} ${cy - hw}h12M${cx + size * S / 2 + 40} ${cy + hw}h12"/></g>
    <text x="${cx + size * S / 2 + 56}" y="${cy + 5}" fill="#fff" font-size="20" font-weight="700" font-family="Manrope,sans-serif" style="paint-order:stroke" stroke="rgba(0,0,0,.55)" stroke-width="3">${Math.round(ww)} mm</text></svg>`;
  const r = l2l / ww, k = r < .74 ? 1 : r < .87 ? 2 : r < .98 ? 3 : 4;
  $('#wval').textContent = wristCm.toFixed(1) + ' cm';
  $('#wrng').style.setProperty('--p', ((wristCm - 13) / 9 * 100) + '%');
  $('#wver').innerHTML = `<b>${DM.t('fit' + k)}</b><span class="mu" style="font-size:.9rem">${DM.t('fit' + k + 'p', { s: size, c: Math.round(r * 100) })}</span>`;
}
function similar() {
  const g = $('#similar'); if (!g) return;
  const list = DM.W.filter(x => !w || x.id !== w.id).sort((a, b) => w ? ((a.style === w.style ? 0 : 1) - (b.style === w.style ? 0 : 1)) || Math.abs(a.price - w.price) - Math.abs(b.price - w.price) : 0).slice(0, 4);
  g.innerHTML = list.map(card).join(''); DM.reveal(g); thumbs(g);
}
