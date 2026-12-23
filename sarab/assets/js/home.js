// Home page: letter portal hero, search, featured, x-ray, areas, counters.
(function(){
const svg = document.getElementById('portalSvg'), word = document.getElementById('word'), mg = document.getElementById('mg');
const dark = document.getElementById('dark'), bg = document.getElementById('heroBg'), copy = document.getElementById('heroCopy'), hint = document.getElementById('hint');
const portal = document.getElementById('portal');
let ox = 0, oy = 0;
function layout(){
  const w = innerWidth, h = innerHeight;
  word.setAttribute('font-size', Math.min(w * 0.27, h * 0.42));
  // zoom origin: inside the left stem of the "R" so the camera flies through the letter
  try { const e = word.getExtentOfChar(2); ox = e.x + e.width * 0.2; oy = e.y + e.height * 0.52; }
  catch(_) { ox = w/2; oy = h/2; }
  update();
}
const ease = x => x < .5 ? 4*x*x*x : 1 - Math.pow(-2*x+2, 3)/2;
function update(){
  const r = portal.getBoundingClientRect(), total = portal.offsetHeight - innerHeight;
  const p = Math.min(Math.max(-r.top / total, 0), 1);
  const z = ease(Math.min(p / .62, 1));
  const s = 1 + z * 90;
  mg.setAttribute('transform', `translate(${ox} ${oy}) scale(${s}) translate(${-ox} ${-oy})`);
  dark.style.opacity = p < .55 ? 1 : Math.max(0, 1 - (p - .55) / .1);
  bg.style.transform = `scale(${1.15 - z * .15})`;
  const c = Math.min(Math.max((p - .6) / .2, 0), 1);
  copy.style.opacity = c; copy.style.transform = `translateY(${(1-c)*30}px)`; copy.classList.toggle('show', c > .5);
  hint.style.opacity = 1 - Math.min(p * 6, 1);
}
addEventListener('scroll', update, {passive:true});
addEventListener('resize', layout);
(document.fonts ? document.fonts.ready : Promise.resolve()).then(layout);
layout();

// search selects
const opt = (v, l) => `<option value="${v}">${l}</option>`;
document.getElementById('sArea').innerHTML = opt('', t('any')) + AREAS.map(a => opt(a.id, tx(a.en,a.ar))).join('');
document.getElementById('sType').innerHTML = opt('', t('any')) + Object.keys(TYPES).map(k => opt(k, tx(...TYPES[k]))).join('');
document.getElementById('sBeds').innerHTML = opt('', t('any')) + opt('0', t('studio')) + [1,2,3,4,5].map(n => opt(n, n + '+')).join('');
document.getElementById('sMax').innerHTML = opt('', t('any')) + [1e6,2e6,3e6,5e6,10e6,20e6].map(n => opt(n, t('upto') + ' ' + fmtShort(n))).join('');
document.getElementById('search').addEventListener('submit', e => {
  e.preventDefault(); const q = new URLSearchParams();
  new FormData(e.target).forEach((v,k) => { if (v !== '') q.set(k, v); });
  location.href = 'listings.html' + (q.toString() ? '?' + q : '');
});

// featured
const fe = document.getElementById('featured');
fe.innerHTML = LISTINGS.filter(p => p.featured).slice(0,3).map(cardHTML).join('');
observeReveal(fe); bindTilt(fe);

// areas
const ar = document.getElementById('areas');
ar.innerHTML = AREAS.map(a => `<a class="area rv" href="listings.html?area=${a.id}"><img loading="lazy" src="assets/img/${a.img}" alt=""><div class="ov"><span class="chip" style="align-self:flex-start;margin-bottom:8px">${t('gy')} ${a.yield}</span><h3>${tx(a.en,a.ar)}</h3><span class="muted">${t('from')} ${fmtShort(a.from)}</span></div></a>`).join('');
observeReveal(ar);

// x-ray lens
const xr = document.getElementById('xray'), bp = document.getElementById('bp'), lens = document.getElementById('lens');
function lensAt(x, y, rad){
  const m = `radial-gradient(circle ${rad}px at ${x}px ${y}px,#000 97%,transparent 100%)`;
  bp.style.webkitMaskImage = m; bp.style.maskImage = m; lens.style.left = x + 'px'; lens.style.top = y + 'px';
  lens.style.width = lens.style.height = rad*2 + 'px';
}
xr.addEventListener('pointermove', e => { const r = xr.getBoundingClientRect(); lens.style.opacity = 1; lensAt(e.clientX - r.left, e.clientY - r.top, r.width < 600 ? 85 : 110); });
xr.addEventListener('pointerleave', () => { lens.style.opacity = 0; lensAt(0,0,0); });
// idle demo sweep so phone users see the effect without touching
let sweepT = 0, touched = false;
xr.addEventListener('pointerdown', () => { touched = true; });
const xio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !touched) sweep(); }), {threshold:.6});
xio.observe(xr);
function sweep(){
  const r = xr.getBoundingClientRect(); let s = 0; lens.style.opacity = 1;
  const id = setInterval(() => { if (touched || s > 1){ clearInterval(id); if (!touched){ lens.style.opacity = 0; lensAt(0,0,0);} return; }
    lensAt(r.width * (.15 + .7*s), r.height * (.5 + .2*Math.sin(s*6)), r.width < 600 ? 85 : 110); s += .012; }, 16);
  xio.disconnect();
}

// counters
const cio = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const el = e.target, n = +el.dataset.count; let i = 0;
  const id = setInterval(() => { i++; el.textContent = Math.round(n * i / 30); if (i >= 30) clearInterval(id); }, 30); cio.unobserve(el); }), {threshold:.5});
document.querySelectorAll('[data-count]').forEach(el => cio.observe(el));

document.getElementById('ctaWa').href = waLink(tx('Hi Sarab, I am looking for a home in Dubai. Budget: ','مرحباً سراب، أبحث عن منزل في دبي. الميزانية: '));
})();
