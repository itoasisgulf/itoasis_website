// Yacht detail page: live rendered gallery, 3D tour, specs, crew and what is included.
import { paintAll, card } from './stills.js';
const LZ = window.LZ, T = window.T, app = document.getElementById('app');
const y = LZ.yacht(new URLSearchParams(location.search).get('id'));
const VIEWS = ['hero', 'decks', 'sunset', 'aerial', 'night', 'side', 'stern'];
let lb = null, li = 0;
function crewList() {
  const roles = ['captain', 'mate', 'host', 'chef', 'eng', 'deck', 'deck', 'host', 'deck', 'chef', 'deck'].slice(0, y.crew), yrs = [16, 9, 11, 14, 12, 5, 4, 7, 6, 8, 3];
  return roles.map((r, i) => `<div><i>${i + 1}</i><b>${T('cr_' + r)}</b><span>${T('cr_years', { n: yrs[i] })}</span></div>`).join('');
}
function draw() {
  if (!y) {
    app.innerHTML = `<section class="phero"><div class="wrap"><h1>${T('y_notfound')}</h1><p class="lead">${T('y_notfound_p')}</p></div></section><section class="sec" style="padding-top:30px"><div class="wrap"><div class="cards">${LZ.YACHTS.map(card).join('')}</div></div></section>`;
    paintAll(); window.reveal(); return;
  }
  const name = window.yname(y);
  document.title = name + ' | ' + LZ.BRAND.name + ' (demo)';
  const spec = [['sp_builder', y.builder], ['sp_year', y.year], ['sp_length', `${y.ft} ${T('ft')} / ${y.m} ${T('m')}`], ['sp_beam', `${y.beam} ${T('m')}`], ['sp_speed', `${y.knots} ${T('knots')}`], ['sp_guests', y.guests], ['sp_sleeps', y.sleeps], ['sp_cabins', y.cabins], ['sp_crew', y.crew], ['sp_minh', T('hours_n', { n: y.minH })]];
  app.innerHTML = `
  <section class="yhero"><img data-still="${y.id}|hero|${window.innerWidth < 700 ? 'tall' : ''}" alt="${window.esc(name)}">
    <div class="in"><div class="wrap"><a class="eyebrow" href="fleet">${T('y_back')}</a><h1>${name}</h1>
    <div class="kfacts"><div><b>${y.ft} ${T('ft')}</b><span>${T('sp_length')}</span></div><div><b>${y.guests}</b><span>${T('sp_guests')}</span></div><div><b>${y.cabins}</b><span>${T('sp_cabins')}</span></div><div><b>${window.money(y.rate)}</b><span>${T('per_hour')}</span></div></div></div></div></section>
  <section class="sec"><div class="wrap cols">
    <div>
      <div class="eyebrow">${T('type_' + y.type)}</div><h2 class="rv">${T('y_about', { name })}</h2>
      <p class="lead rv" style="margin-top:18px">${T('y_about_p', { name, ft: y.ft, type: T('type_' + y.type), builder: y.builder, year: y.year, guests: y.guests, sleeps: y.sleeps, cabins: y.cabins, crew: y.crew })}</p>
      <p class="lead rv">${T('y_about_' + y.type)}</p>
      <h3 style="margin:44px 0 18px" class="rv">${T('y_incl')}</h3>
      <ul class="ticks rv">${[1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<li>${T('inc_' + i)}</li>`).join('')}</ul>
    </div>
    <aside class="glass side rv"><div class="muted">${T('y_from')}</div><div class="price"><b>${window.money(y.rate)}</b> <span>${T('per_hour')}</span></div>
      <p class="hintline">${T('b_minh', { n: y.minH, name })}</p>
      <a class="btn gold wide" style="margin-top:16px" href="book?yacht=${y.id}">${T('y_book')}</a>
      <a class="btn wide" style="margin-top:10px" target="_blank" rel="noopener" href="${window.waLink(T('y_wa', { name }))}">${T('y_ask')}</a>
      <table class="spec" style="margin-top:18px">${spec.map(([k, v]) => `<tr><td>${T(k)}</td><td>${v}</td></tr>`).join('')}</table></aside>
  </div></section>
  <section class="sec" style="padding-top:0"><div class="wrap"><div class="head rv"><div><div class="eyebrow">${T('v_eyebrow')}</div><h2>${T('y_3d')}</h2><p class="lead">${T('y_3d_lead')}</p></div><a class="btn" href="view?id=${y.id}">${T('v_open')}</a></div><div id="viewer" class="rv"></div></div></section>
  <section class="sec" style="padding-top:0"><div class="wrap"><div class="head rv"><div><div class="eyebrow">${T('y_gallery')}</div><h2>${name}</h2><p class="lead">${T('y_gallery_note')}</p></div></div>
    <div class="gal rv">${VIEWS.map((v, i) => `<button type="button" data-g="${i}"><img data-still="${y.id}|${v}" alt="${T('g_' + v)}" loading="lazy"><span>${T('g_' + v)}</span></button>`).join('')}</div></div></section>
  <section class="sec" style="padding-top:0"><div class="wrap"><div class="head rv"><div><div class="eyebrow">${T('y_crew')}</div><h2>${T('sp_crew')}: ${y.crew}</h2></div></div><div class="crew rv">${crewList()}</div></div></section>
  <section class="sec" style="padding-top:0"><div class="wrap"><div class="head rv"><div><div class="eyebrow">${T('y_reviews')}</div></div></div><div class="revs">${[1, 2, 3].map((i) => `<div class="rev rv"><div class="stars">★★★★★</div><q>${T('rv_' + i)}</q><div class="who"><span>${T('rv_' + i + '_w')}</span><i>${T('sample')}</i></div></div>`).join('')}</div></div></section>
  <div class="bar"><div class="price"><b>${window.money(y.rate)}</b> <span>${T('per_hour')}</span></div><a class="btn gold" href="book?yacht=${y.id}">${T('y_book')}</a></div>
  <div class="lightbox" id="lb"><img alt=""><button type="button" class="x" aria-label="${T('close')}">×</button><button type="button" class="p" aria-label="‹">‹</button><button type="button" class="n" aria-label="›">›</button></div>`;
  document.body.classList.add('has-bar');
  paintAll(); window.reveal();
  const vEl = document.getElementById('viewer');
  // the 3D tour further down is made ready quietly as soon as the first picture is on screen
  const go = () => import('./viewer.js').then((m) => { if (vEl.isConnected) m.mountViewer(vEl, { spec: y, embed: true }); });
  const hero = app.querySelector('.yhero img'); (hero.decode ? hero.decode() : Promise.resolve()).catch(() => 0).then(() => window.picReady()).then(go);
  vEl.style.minHeight = '460px';
  lb = document.getElementById('lb');
}
function show(i) { const imgs = [...app.querySelectorAll('.gal img')]; li = (i + imgs.length) % imgs.length; lb.querySelector('img').src = imgs[li].src; lb.classList.add('on'); }
app.addEventListener('click', (e) => {
  const g = e.target.closest('[data-g]'); if (g) return show(+g.dataset.g);
  if (!lb || !lb.classList.contains('on')) return;
  if (e.target.closest('.p')) show(li - 1); else if (e.target.closest('.n')) show(li + 1); else if (e.target.closest('.x') || e.target === lb) lb.classList.remove('on');
});
document.addEventListener('keydown', (e) => { if (!lb || !lb.classList.contains('on')) return; if (e.key === 'Escape') lb.classList.remove('on'); if (e.key === 'ArrowRight') show(li + 1); if (e.key === 'ArrowLeft') show(li - 1); });
document.addEventListener('lz:lang', draw);
draw();
