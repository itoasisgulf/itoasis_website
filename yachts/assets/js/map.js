// Hand-drawn, stylised map of the Dubai coast with animated cruise routes. Not to scale, no map service.
const NS = 'http://www.w3.org/2000/svg';
const PATHS = {
  marina: { d: 'M168,446 C150,418 146,392 122,380 C92,366 66,392 80,424 C94,452 140,458 168,446', stops: [[168, 446, 'p_marina'], [92, 384, 'p_ain']] },
  palm: { d: 'M168,446 C196,372 236,244 326,188 C398,146 472,146 540,192 C596,234 618,318 604,392', stops: [[168, 446, 'p_marina'], [430, 150, 'p_atlantis'], [604, 392, 'p_palm_e']] },
  burj: { d: 'M168,446 C190,356 232,222 330,170 C420,124 520,140 584,214 C626,270 644,336 658,392', stops: [[168, 446, 'p_marina'], [430, 138, 'p_atlantis'], [658, 392, 'p_burj']] },
  world: { d: 'M168,446 C204,326 290,168 424,116 C556,70 668,98 742,150', stops: [[168, 446, 'p_marina'], [424, 116, 'p_atlantis'], [742, 150, 'p_world']] },
};
function el(tag, attrs, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }

export function mountMap(host, opts = {}) {
  const T = window.T;
  host.classList.add('cmap');
  host.innerHTML = '';
  const svg = el('svg', { viewBox: '0 0 1000 620', role: 'img', 'aria-label': T('map_aria') }, host);
  const defs = el('defs', {}, svg);
  defs.innerHTML = `<radialGradient id="sea" cx="35%" cy="25%" r="90%"><stop offset="0" stop-color="#0e4a86"/><stop offset=".55" stop-color="#08305f"/><stop offset="1" stop-color="#041a38"/></radialGradient>
    <linearGradient id="land" x2="0" y2="1"><stop offset="0" stop-color="#e8d6ad"/><stop offset="1" stop-color="#b79a66"/></linearGradient>
    <filter id="glowf"><feGaussianBlur stdDeviation="5"/></filter>`;
  el('rect', { width: 1000, height: 620, fill: 'url(#sea)' }, svg);
  // drifting swell lines
  const wg = el('g', {}, svg);
  for (let i = 0; i < 9; i++) { let d = `M-80,${40 + i * 46}`; for (let x = -80; x < 1100; x += 80) d += ` q20,-9 40,0 t40,0`; const p = el('path', { d, class: 'wave' }, wg); p.style.animationDelay = (-i * 1.3) + 's'; p.style.animationDuration = (8 + i % 3 * 2) + 's'; }
  // shallow water glow around the coast
  const g = el('g', {}, svg);
  const coast = 'M0,476 C90,462 150,452 212,452 C300,452 360,446 430,446 C520,446 600,436 660,430 C770,418 880,392 1000,352 L1000,620 L0,620 Z';
  el('path', { d: coast, fill: '#2f86c6', opacity: 0.28, filter: 'url(#glowf)', transform: 'translate(0,-8)' }, g);
  el('path', { d: coast, fill: 'url(#land)' }, g);
  // marina canal and city blocks
  el('path', { d: 'M196,454 C210,486 262,506 320,492 C352,484 356,462 350,450', fill: 'none', stroke: '#1c5c9c', 'stroke-width': 9, 'stroke-linecap': 'round' }, g);
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 130; i++) { const x = rnd() * 1000, y0 = 470 - x * 0.1 + 18 + rnd() * 130; if (y0 > 612) continue; const s = 5 + rnd() * 9; el('rect', { x, y: y0, width: s, height: s * (0.6 + rnd()), fill: '#8f7748', opacity: 0.35 + rnd() * 0.3 }, g); }
  for (let i = 0; i < 14; i++) { const x = 760 + rnd() * 110, y0 = 470 + rnd() * 60; el('rect', { x, y: y0, width: 7, height: 7, fill: '#6f5a34', opacity: 0.8 }, g); }
  // Bluewaters island with the wheel
  el('ellipse', { cx: 118, cy: 420, rx: 30, ry: 19, fill: 'url(#land)' }, g);
  el('path', { d: 'M140,432 L176,452', stroke: '#d9c497', 'stroke-width': 4 }, g);
  const wheel = el('g', { transform: 'translate(112,414)' }, g);
  el('circle', { r: 10, fill: 'none', stroke: '#fff', 'stroke-width': 1.6 }, wheel);
  const spokes = el('g', {}, wheel); for (let i = 0; i < 6; i++) el('line', { x1: 0, y1: 0, x2: 10 * Math.cos(i * Math.PI / 3), y2: 10 * Math.sin(i * Math.PI / 3), stroke: '#fff', 'stroke-width': 0.8 }, spokes);
  spokes.innerHTML += '<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="24s" repeatCount="indefinite"/>';
  // Palm: trunk, fronds, crescent
  const palm = el('g', { fill: 'none', stroke: 'url(#land)', 'stroke-linecap': 'round' }, g);
  const px = 430, py = 446, top = 300;
  el('path', { d: `M${px},${py} L${px},${top}`, 'stroke-width': 24, stroke: '#dcc898' }, palm);
  for (let i = 0; i < 8; i++) {
    const y = 404 - i * 14, len = 46 + Math.sin((i + 0.6) / 8.4 * Math.PI) * 62;
    for (const s of [-1, 1]) el('path', { d: `M${px},${y} Q${px + s * len * 0.6},${y - 6} ${px + s * len},${y - 26}`, 'stroke-width': 8.5, stroke: '#dcc898' }, palm);
  }
  el('path', { d: `M${px},${top} L${px},${top - 34}`, 'stroke-width': 9, stroke: '#dcc898' }, palm);
  const arc = (a0, a1) => { const r = 152, cx = px, cy = 356; const p = (a) => [cx + r * Math.cos(a), cy + r * Math.sin(a) * 0.98]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r * 0.98} 0 0 1 ${x1.toFixed(1)},${y1.toFixed(1)}`; };
  const D = Math.PI / 180;
  [[-192, -128], [-122, -94], [-86, -58], [-52, 12]].forEach(([a, b]) => el('path', { d: arc(a * D, b * D), 'stroke-width': 11, stroke: '#dcc898' }, palm));
  // Burj Al Arab islet
  el('path', { d: 'M650,432 L654,414', stroke: '#d9c497', 'stroke-width': 3 }, g);
  el('circle', { cx: 656, cy: 410, r: 9, fill: 'url(#land)' }, g);
  el('path', { d: 'M652,412 C650,398 656,388 664,384 C664,396 662,406 660,412 Z', fill: '#fff' }, g);
  // World islands
  const wg2 = el('g', {}, g);
  el('ellipse', { cx: 820, cy: 176, rx: 132, ry: 96, fill: 'none', stroke: '#d9c497', 'stroke-width': 3, 'stroke-dasharray': '26 9', opacity: 0.8 }, wg2);
  for (let i = 0; i < 70; i++) {
    const a = rnd() * 6.283, r = Math.sqrt(rnd()), x = 820 + Math.cos(a) * r * 112, y = 176 + Math.sin(a) * r * 78;
    el('ellipse', { cx: x.toFixed(1), cy: y.toFixed(1), rx: (4 + rnd() * 7).toFixed(1), ry: (3 + rnd() * 5).toFixed(1), fill: '#dcc898', transform: `rotate(${(rnd() * 180).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})` }, wg2);
  }
  // compass
  const cp = el('g', { transform: 'translate(64,70)' }, svg);
  el('circle', { r: 30, fill: 'rgba(4,11,27,.55)', stroke: '#c9a45c' }, cp);
  el('path', { d: 'M0,-23 L6,0 L0,23 L-6,0 Z', fill: '#ecd7a4', transform: 'rotate(-40)' }, cp);
  const nt = el('text', { x: -17, y: -30, 'text-anchor': 'middle' }, cp); nt.textContent = 'N'; nt.style.fontSize = '13px';
  // place labels
  const labs = [[226, 548, 'm_marina'], [430, 520, 'm_palm'], [700, 470, 'm_burj'], [820, 300, 'm_world'], [96, 352, 'm_ain'], [840, 560, 'm_downtown']];
  const lg = el('g', {}, svg);
  const labEls = labs.map(([x, y, k]) => { const t = el('text', { x, y, 'text-anchor': 'middle' }, lg); t.textContent = T(k); return [t, k]; });

  // routes
  const rg = el('g', {}, svg), routes = {};
  for (const id in PATHS) {
    const p = el('path', { d: PATHS[id].d, class: 'rt' }, rg), hit = el('path', { d: PATHS[id].d, class: 'rt-hit' }, rg);
    hit.addEventListener('click', () => pick(id, true));
    routes[id] = { p, len: p.getTotalLength() };
  }
  const sg = el('g', {}, svg);
  const boat = el('g', {}, svg);
  el('circle', { r: 15, fill: 'rgba(236,215,164,.25)' }, boat);
  el('path', { d: 'M13,0 L-8,-6.500 L-5,0 L-8,6.500 Z', fill: '#fff', stroke: '#c9a45c', 'stroke-width': 1.2 }, boat);
  let cur = null, t0 = 0, raf = 0, vis = true;
  function pick(id, user) {
    if (!PATHS[id]) return;
    cur = id; t0 = performance.now();
    for (const k in routes) { const r = routes[k]; r.p.classList.toggle('on', k === id); r.p.style.strokeDasharray = k === id ? r.len : ''; r.p.style.strokeDashoffset = k === id ? r.len : ''; r.p.style.transition = 'none'; }
    const r = routes[id]; void r.p.getBoundingClientRect(); r.p.style.transition = 'stroke-dashoffset 1.6s cubic-bezier(.4,0,.2,1)'; r.p.style.strokeDashoffset = 0;
    sg.innerHTML = '';
    PATHS[id].stops.forEach(([x, y, k], i) => {
      const s = el('g', { class: 'stop', transform: `translate(${x},${y})` }, sg);
      const c = el('circle', { r: 9, class: 'p' }, s); c.style.animationDelay = (i * 0.5) + 's';
      el('circle', { r: 5, fill: '#ecd7a4', stroke: '#06203f', 'stroke-width': 2 }, s);
      const tx = el('text', { x: 0, y: -15, 'text-anchor': 'middle' }, s); tx.textContent = T(k); tx.style.fontSize = '13px'; tx.style.fill = '#ecd7a4';
    });
    if (user && opts.onPick) opts.onPick(id);
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick(now) {
    raf = 0; if (!vis || !cur) return; raf = requestAnimationFrame(tick);
    const r = routes[cur], dur = 5000 + r.len * 9, u = ((now - t0) % (dur * 2)) / dur, k = u < 1 ? u : 2 - u;
    const e = k * k * (3 - 2 * k), l = e * r.len;
    const a = r.p.getPointAtLength(l), b = r.p.getPointAtLength(Math.min(r.len, l + (u < 1 ? 2 : -2)));
    let ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI; if (Math.abs(b.x - a.x) + Math.abs(b.y - a.y) < 0.01) ang = boat._a || 0; boat._a = ang;
    boat.setAttribute('transform', `translate(${a.x.toFixed(1)},${a.y.toFixed(1)}) rotate(${ang.toFixed(1)})`);
  }
  if ('IntersectionObserver' in window) new IntersectionObserver((en) => { vis = en[0].isIntersecting; if (vis && !raf && cur) raf = requestAnimationFrame(tick); }).observe(host);
  document.addEventListener('lz:lang', () => { labEls.forEach(([t, k]) => { t.textContent = window.T(k); }); if (cur) pick(cur); svg.setAttribute('aria-label', window.T('map_aria')); });
  pick(opts.selected || 'palm');
  return { pick: (id) => pick(id), get current() { return cur; } };
}
// Route cards under the map. Shared by the home page and the booking flow.
export function routeCards(host, map, opts = {}) {
  const draw = () => {
    host.innerHTML = window.LZ.ROUTES.map((r) => `<button type="button" data-r="${r.id}" class="${map.current === r.id ? 'on' : ''}"><b>${window.T('r_' + r.id)}</b><span>${window.T('r_' + r.id + '_d')}</span><span class="gold">${window.T('r_min', { n: r.minH })}${r.fee ? ' · + ' + window.money(r.fee) : ''}</span></button>`).join('');
  };
  draw();
  host.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; map.pick(b.dataset.r); draw(); if (opts.onPick) opts.onPick(b.dataset.r); });
  document.addEventListener('lz:lang', draw);
  return { draw };
}
