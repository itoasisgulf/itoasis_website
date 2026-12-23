// Floor plans: every unit type of the building as a 2D plan and a 3D Live model you can turn.
// Plans are drawn from the listing's beds, baths and size, so they are illustrative.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/OrbitControls.js';

const p = window.PROP, sec = document.getElementById('fplanSec');

/* ---------- names and units ---------- */
const NAMES = {
  living:['Living','المعيشة'], kitchen:['Kitchen','المطبخ'], kdining:['Kitchen and dining','المطبخ والطعام'], dining:['Dining','الطعام'],
  bed:['Bedroom','غرفة نوم'], master:['Master bedroom','غرفة النوم الرئيسية'], bath:['Bath','حمام'], mbath:['Master bath','حمام رئيسي'],
  powder:['Guest WC','حمام ضيوف'], hall:['Hall','الممر'], entry:['Entry','المدخل'], landing:['Landing','البهو العلوي'], maid:["Maid's room",'غرفة الخادمة'],
  laundry:['Laundry','الغسيل'], study:['Study','المكتب'], dress:['Dressing','غرفة الملابس'], studio:['Living and sleeping','المعيشة والنوم'],
  balcony:['Balcony','الشرفة'], terrace:['Terrace','التراس'], garden:['Garden','الحديقة'], lounge:['Family lounge','صالة العائلة'], guest:['Guest bedroom','غرفة الضيوف']
};
const nm = k => tx(...NAMES[k]);
const HALLS = {hall:1, landing:1, entry:1};
const WET = {kitchen:1, kdining:1, bath:1, mbath:1, powder:1, laundry:1, maid:1};
let unit = localStorage.getItem('sarab_unit') === 'm' ? 'm' : 'ft';
const ftin = m => { const i = Math.round(m * 39.3701); return Math.floor(i / 12) + "'" + (i % 12) + '"'; };
const dims = r => unit === 'm' ? r.w.toFixed(1) + ' × ' + r.h.toFixed(1) + ' m' : ftin(r.w) + ' × ' + ftin(r.h);
const area = m2 => unit === 'm' ? Math.round(m2) + ' m²' : Math.round(m2 * 10.7639).toLocaleString() + ' ' + t('sqft');

/* ---------- unit types of this building ---------- */
function typesFor(p){
  const house = p.type === 'villa' || p.type === 'townhouse';
  const lo = house ? 2 : 0, hi = house ? 6 : (p.type === 'penthouse' ? 5 : 4);
  const beds = [p.beds - 1, p.beds, p.beds + 1].filter(b => b >= lo && b <= hi);
  const f = b => house ? 0.7 + 0.32 * b : 0.5 + 0.3 * b;
  const out = [];
  beds.forEach(b => {
    const sq = Math.round(p.sqft * f(b) / f(p.beds) / 5) * 5;
    out.push({beds:b, baths: b === p.beds ? p.baths : Math.max(1, b + (house ? 1 : (b > 1 ? 1 : 0))), sqft: b === p.beds ? p.sqft : sq, mine: b === p.beds, kind:p.type});
    if (b === p.beds && !house) out.push({beds:b, baths:p.baths, sqft: Math.round(p.sqft * 1.12 / 5) * 5, kind:p.type, alt:1});
  });
  let li = -1; return out.map(u => { if (!u.alt) li++; return Object.assign(u, {code: String.fromCharCode(65 + li) + (u.alt ? '2' : ''), plan: layout(u)}); });
}

/* ---------- layout: rows of rooms, front (windows) at y = 0 ---------- */
function rowsToFloor(W, rows, extras){
  const rooms = []; let y = 0;
  rows.forEach((row, ri) => {
    const sum = row.rooms.reduce((s, r) => s + r.w, 0); let x = 0;
    row.rooms.forEach(r => { const w = r.w / sum * W; rooms.push({k:r.k, x, y, w, h:row.d, row:ri, open:r.open, far: ri === 0 ? 'front' : 'back'}); x += w; });
    y += row.d;
  });
  const D = y, walls = [], doors = [];
  const sub = (a, b, gaps) => { let segs = [[a, b]]; gaps.forEach(g => { segs = segs.flatMap(([s, e]) => g[1] <= s || g[0] >= e ? [[s, e]] : [[s, g[0]], [g[1], e]].filter(q => q[1] - q[0] > .05)); }); return segs; };
  // walls between rows, with a door into each room from the hall
  for (let ri = 0; ri < rows.length - 1; ri++){
    const yb = rooms.find(r => r.row === ri).y + rows[ri].d, gaps = [];
    const A = rooms.filter(r => r.row === ri), B = rooms.filter(r => r.row === ri + 1);
    const door = (room, other) => {
      let best = null; other.filter(o => HALLS[o.k]).forEach(o => { const s = Math.max(room.x, o.x), e = Math.min(room.x + room.w, o.x + o.w); if (e - s > 1 && (!best || e - s > best[1] - best[0])) best = [s, e]; });
      if (!best) return;
      const wide = room.k === 'living' || room.k === 'studio', c = (best[0] + best[1]) / 2, gw = wide ? Math.min(best[1] - best[0] - .4, 2.4) : .9;
      gaps.push([c - gw / 2, c + gw / 2]); if (!wide) doors.push({x:c - gw / 2, y:yb, w:gw, dir: room.row < ri + 1 ? -1 : 1, axis:'x'});
    };
    A.forEach(r => door(r, B)); B.forEach(r => door(r, A));
    sub(0, W, gaps).forEach(([s, e]) => walls.push({x1:s, y1:yb, x2:e, y2:yb, t:.12}));
  }
  // walls inside each row
  rooms.forEach((r, i) => {
    const n = rooms[i + 1]; if (!n || n.row !== r.row || n.open) return;
    const xb = n.x, oneHall = !!HALLS[r.k] !== !!HALLS[n.k];
    const gaps = oneHall ? [[r.y + r.h / 2 - .45, r.y + r.h / 2 + .45]] : [];
    if (oneHall) doors.push({x:xb, y:r.y + r.h / 2 - .45, w:.9, dir: HALLS[r.k] ? 1 : -1, axis:'y'});
    sub(r.y, r.y + r.h, gaps).forEach(([s, e]) => walls.push({x1:xb, y1:s, x2:xb, y2:e, t:.12}));
  });
  // outer walls: glass at the front, entry door on the side of the hall row
  const hallRow = rooms.find(r => HALLS[r.k]); const ey = hallRow ? hallRow.y + hallRow.h / 2 : D / 2;
  walls.push({x1:0, y1:0, x2:W, y2:0, t:.2, glass: extras.glass});
  walls.push({x1:0, y1:D, x2:W, y2:D, t:.2});
  const ex = hallRow && hallRow.x > .05 && hallRow.x + hallRow.w > W - .05 ? W : 0, eg = extras.upper ? [] : [[ey - .5, ey + .5]];
  sub(0, D, ex === 0 ? eg : []).forEach(([s, e]) => walls.push({x1:0, y1:s, x2:0, y2:e, t:.2}));
  sub(0, D, ex === W ? eg : []).forEach(([s, e]) => walls.push({x1:W, y1:s, x2:W, y2:e, t:.2}));
  if (!extras.upper) doors.push({x:ex, y:ey - .5, w:1, dir: ex ? -1 : 1, axis:'y', main:1});
  rooms.forEach(r => { r.items = furnish(r, extras); if (extras.stairs && HALLS[r.k] && r.w > 4) r.items.push({x:r.x + r.w - 3, y:r.y + .1, w:2.6, d:r.h - .2, ht: extras.upper ? .05 : .9, c:'#cdbfa8', stairs:1}); });
  const out = [];
  if (extras.balcony){ const lv = rooms.find(r => r.k === 'living' || r.k === 'studio') || rooms.find(r => r.k === 'master') || rooms[0]; const bw = extras.balcony === 'terrace' ? W : Math.max(2.5, lv.w * .9);
    out.push({k: extras.balcony, x: extras.balcony === 'terrace' ? 0 : lv.x + (lv.w - bw) / 2, y: extras.balcony === 'terrace' ? -3.2 : -1.9, w:bw, h: extras.balcony === 'terrace' ? 3.2 : 1.9, out:1}); }
  if (extras.garden){ const gh = extras.pool ? 7 : 4.5; out.push({k:'garden', x:-1, y:D, w:W + 2, h:gh, out:1, pool: extras.pool}); }
  out.forEach(r => r.items = furnish(r, extras));
  return {W, D, rooms: rooms.concat(out), walls, doors};
}

function layout(u){
  const house = u.kind === 'villa' || u.kind === 'townhouse';
  const A = u.sqft * 0.0929;
  if (!house){
    const r = u.beds <= 1 ? 1.25 : u.beds === 2 ? 1.5 : 1.6;
    const W = Math.sqrt(A * r), D = A / W, hall = 1.3;
    if (u.beds === 0) return {floors:[{key:'f', name:'', ...rowsToFloor(W, [
      {d:D * .64, rooms:[{k:'studio', w:.72}, {k:'kitchen', w:.28, open:1}]},
      {d:D * .36, rooms:[{k:'bath', w:.42}, {k:'entry', w:.58}]}], {glass:1, balcony:'balcony'})}]};
    const back = [], bathsBack = Math.min(u.baths, u.beds); let bl = bathsBack;
    for (let i = 0; i < u.beds; i++){ back.push({k: i ? 'bed' : 'master', w: i ? 3.4 : 4}); if (bl > 0){ back.push({k:'bath', w:1.8}); bl--; } }
    if (u.sqft > 2100) back.push({k:'maid', w:2.2});
    const hallRow = u.baths > bathsBack ? [{k:'hall', w: W - 1.8}, {k:'powder', w:1.8}] : [{k:'hall', w:1}];
    const fd = (D - hall) * .48;
    return {floors:[{key:'f', name:'', ...rowsToFloor(W, [
      {d:fd, rooms: u.beds >= 3 ? [{k:'living', w:.45}, {k:'dining', w:.22, open:1}, {k:'kitchen', w:.33}] : [{k:'living', w:.6}, {k: u.beds >= 2 ? 'kdining' : 'kitchen', w:.4, open:1}]},
      {d:hall, rooms:hallRow},
      {d:D - hall - fd, rooms:back}], {glass:1, balcony: u.kind === 'penthouse' ? 'terrace' : 'balcony'})}]};
  }
  const F = A / 2, W = Math.sqrt(F * 1.45), D = F / W, hall = 1.4, fd = (D - hall) * .52;
  const guest = u.beds >= 4; let baths = u.baths - 1 - (guest ? 1 : 0);
  const powder = baths > u.beds - 1 - (guest ? 1 : 0); if (powder) baths--;
  const g = rowsToFloor(W, [
    {d:fd, rooms:[{k:'living', w:.45}, {k:'dining', w:.25, open:1}, {k:'kitchen', w:.3}]},
    {d:hall, rooms: powder ? [{k:'hall', w:.78}, {k:'powder', w:.22}] : [{k:'hall', w:1}]},
    {d:D - hall - fd, rooms: guest ? [{k:'guest', w:3.6}, {k:'bath', w:1.8}, {k:'maid', w:2.4}, {k:'laundry', w:2}] : [{k:'study', w:3}, {k:'maid', w:2.4}, {k:'laundry', w:2}]}
  ], {garden:1, stairs:1, pool: u.kind === 'villa' && u.beds >= 4});
  const back = []; let left = u.beds - 1 - (guest ? 1 : 0);
  for (let i = 0; i < left; i++){ back.push({k:'bed', w:3.5}); if (baths > 0){ back.push({k:'bath', w:1.8}); baths--; } }
  if (!back.length) back.push({k:'lounge', w:1});
  const f = rowsToFloor(W, [
    {d:fd, rooms:[{k:'master', w:.5}, {k:'mbath', w:.22}, {k:'dress', w:.28}]},
    {d:hall, rooms:[{k:'landing', w:1}]},
    {d:D - hall - fd, rooms:back}
  ], {balcony:'balcony', stairs:1, upper:1});
  f.rooms.forEach(r => { if (r.k === 'balcony'){ const m = f.rooms.find(x => x.k === 'master'); r.x = m.x + (m.w - r.w) / 2; r.items = furnish(r, {}); } });
  return {floors:[{key:'g', name:tx('Ground floor','الطابق الأرضي'), ...g}, {key:'1', name:tx('First floor','الطابق الأول'), ...f}]};
}

/* ---------- furniture, placed against the wall away from the door ---------- */
const C = {wood:'#8a6a4a', fab:'#d9cfc0', dark:'#3b3a38', white:'#f2f0ea', green:'#4f7a43', glass:'#9fd3ff'};
function furnish(r){
  const it = [], put = (u, v, w, d, ht, c) => it.push({u, v, w, d, ht, c});
  const W = r.w, H = r.h;
  if (r.k === 'bed' || r.k === 'master' || r.k === 'guest'){ const bw = r.k === 'master' ? 1.8 : 1.5; if (W > 2.4 && H > 2.6){ put((W - bw) / 2, .1, bw, 2.05, .55, C.fab); put((W - bw) / 2 - .5, .1, .42, .42, .5, C.wood); put((W + bw) / 2 + .08, .1, .42, .42, .5, C.wood); } }
  if (r.k === 'studio'){ put(W - 2.4, .9, 2, .85, .8, C.dark); put(W - 1.9, .2, 1, .5, .4, C.wood); if (W > 4.4) put(.2, H - 2.15, 1.5, 2.05, .55, C.fab); }
  if (r.k === 'living' || r.k === 'lounge'){ const sw = Math.min(2.6, W * .55); put((W - sw) / 2, H * .55, sw, .9, .8, C.dark); put((W - 1.1) / 2, H * .55 - 1, 1.1, .6, .4, C.wood); put((W - 1.8) / 2, .25, 1.8, .4, .55, C.dark); }
  if (r.k === 'kitchen' || r.k === 'kdining'){ put(.1, .1, W - .2, .62, .9, C.white); if (r.k === 'kdining' && H > 3) put((W - 1.6) / 2, H * .55, 1.6, .9, .75, C.wood); else if (W > 3.2 && H > 2.8) put((W - 1.8) / 2, 1.5, 1.8, .8, .9, C.white); }
  if (r.k === 'dining' && H > 2.4) put((W - Math.min(2, W * .7)) / 2, (H - .95) / 2, Math.min(2, W * .7), .95, .75, C.wood);
  if (r.k === 'bath' || r.k === 'mbath'){ if (H > 2.2) put(.08, .08, Math.min(W - .16, 1.7), .75, .55, C.white); put(W - .55, H - .7, .4, .55, .4, C.white); }
  if (r.k === 'powder') put(.15, .1, .4, .55, .4, C.white);
  if (r.k === 'maid' && H > 2) put(.1, .1, .9, 1.9, .5, C.fab);
  if (r.k === 'laundry') put(.1, .1, Math.min(1.3, W - .2), .62, .9, C.white);
  if (r.k === 'study' && W > 2) put((W - 1.4) / 2, .2, 1.4, .7, .75, C.wood);
  if (r.k === 'dress') put(.1, .1, W - .2, .6, 2.1, C.wood);
  if (r.k === 'balcony' || r.k === 'terrace'){ put(W * .3, .4, .6, .6, .45, C.white); put(W * .3 + .9, .4, .6, .6, .45, C.white); if (r.k === 'terrace') put(W * .65, .6, 2, .8, .4, C.fab); }
  if (r.k === 'garden'){ if (r.pool) it.push({u:W * .45, v:1.2, w:Math.min(7, W * .45), d:3.4, ht:.02, c:'#3aa6d8', pool:1}); put(1.4, 1.2, .7, 1.9, .3, C.white); put(2.4, 1.2, .7, 1.9, .3, C.white); }
  // to plan coordinates: v is measured from the far wall
  const front = r.far === 'front' || r.out;
  return it.map(f => Object.assign(f, {x: r.x + f.u, y: front ? r.y + f.v : r.y + r.h - f.v - f.d}));
}

/* ---------- 2D plan as SVG ---------- */
const FILL = k => k === 'garden' ? '#cfe0c0' : k === 'balcony' || k === 'terrace' ? '#e6e0d6' : WET[k] ? '#e9e7e2' : HALLS[k] ? '#f3ede2' : '#efe4d2';
function svgPlan(fl, opts = {}){
  const minY = Math.min(0, ...fl.rooms.map(r => r.y)), maxY = Math.max(fl.D, ...fl.rooms.map(r => r.y + r.h));
  const minX = Math.min(0, ...fl.rooms.map(r => r.x)), maxX = Math.max(fl.W, ...fl.rooms.map(r => r.x + r.w));
  const pad = opts.thumb ? .4 : 1.3, vb = [minX - pad, minY - pad - (opts.thumb ? 0 : .6), maxX - minX + pad * 2, maxY - minY + pad * 2 + (opts.thumb ? 0 : .6)];
  let s = `<svg viewBox="${vb.map(v => v.toFixed(2)).join(' ')}" xmlns="http://www.w3.org/2000/svg" class="${opts.thumb ? 'fpth' : 'fpsvg'}" role="img" aria-label="${tx('Floor plan','مخطط الطابق')}">`;
  s += `<rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="#f7f3ec"/>`;
  fl.rooms.forEach((r, i) => {
    s += `<rect data-r="${i}" class="fpr${opts.sel === i ? ' sel' : ''}" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${FILL(r.k)}" ${r.out ? 'stroke="#b8ae9f" stroke-width=".05" stroke-dasharray=".2 .12"' : ''}/>`;
    r.items.forEach(f => { if (f.stairs) for (let k = 1; k < 10; k++) s += `<line x1="${f.x + f.w * k / 10}" y1="${f.y}" x2="${f.x + f.w * k / 10}" y2="${f.y + f.d}" stroke="#9c9285" stroke-width=".025"/>`; s += `<rect x="${f.x}" y="${f.y}" width="${f.w}" height="${f.d}" rx=".06" fill="${f.pool ? '#8fcbe6' : 'none'}" stroke="#9c9285" stroke-width=".035"/>`; });
  });
  fl.walls.forEach(w => { s += w.glass ? `<line x1="${w.x1}" y1="${w.y1}" x2="${w.x2}" y2="${w.y2}" stroke="#7fb6d8" stroke-width=".14"/><line x1="${w.x1}" y1="${w.y1}" x2="${w.x2}" y2="${w.y2}" stroke="#f7f3ec" stroke-width=".05"/>`
    : `<line x1="${w.x1}" y1="${w.y1}" x2="${w.x2}" y2="${w.y2}" stroke="#23201c" stroke-width="${w.t}" stroke-linecap="square"/>`; });
  if (!opts.thumb){
    fl.doors.forEach(d => { const r = d.w; if (d.axis === 'x'){ const y2 = d.y + d.dir * r; s += `<path d="M${d.x} ${d.y} L${d.x} ${y2} A${r} ${r} 0 0 ${d.dir > 0 ? 0 : 1} ${d.x + r} ${d.y}" fill="none" stroke="#9c9285" stroke-width=".03"/>`; }
      else { const x2 = d.x + d.dir * r; s += `<path d="M${d.x} ${d.y} L${x2} ${d.y} A${r} ${r} 0 0 ${d.dir > 0 ? 1 : 0} ${d.x} ${d.y + r}" fill="none" stroke="${d.main ? '#b8862f' : '#9c9285'}" stroke-width="${d.main ? .05 : .03}"/>`; } });
    fl.rooms.forEach(r => { if (r.w < 1.3 || r.h < 1.1) return; const fs = Math.min(.34, r.w / 7.5), cx = r.x + r.w / 2, cy = r.y + r.h / 2;
      s += `<text x="${cx}" y="${cy - fs * .2}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="#2b2722" font-family="Manrope,Tajawal,sans-serif">${esc(nm(r.k))}</text>`;
      s += `<text x="${cx}" y="${cy + fs * 1.05}" text-anchor="middle" font-size="${fs * .8}" fill="#6f665b" font-family="Manrope,sans-serif" direction="ltr">${dims(r)}</text>`; });
    const wl = unit === 'm' ? fl.W.toFixed(1) + ' m' : ftin(fl.W), y0 = minY - .75;
    s += `<line x1="0" y1="${y0}" x2="${fl.W}" y2="${y0}" stroke="#8c8172" stroke-width=".03"/><line x1="0" y1="${y0 - .15}" x2="0" y2="${y0 + .15}" stroke="#8c8172" stroke-width=".03"/><line x1="${fl.W}" y1="${y0 - .15}" x2="${fl.W}" y2="${y0 + .15}" stroke="#8c8172" stroke-width=".03"/>`;
    s += `<text x="${fl.W / 2}" y="${y0 - .14}" text-anchor="middle" font-size=".28" fill="#6f665b" font-family="Manrope,sans-serif" direction="ltr">${wl}</text>`;
    const nx = maxX + pad * .55, ny = minY - pad * .1;
    s += `<g transform="translate(${nx} ${ny + .3})"><path d="M0 -.38 L.2 .22 L0 .1 L-.2 .22 Z" fill="#b8862f"/><text y=".62" text-anchor="middle" font-size=".26" font-weight="700" fill="#6f665b" font-family="Manrope,sans-serif">N</text></g>`;
  }
  return s + '</svg>';
}

/* ---------- 3D Live ---------- */
let R, scene, cam, ctl, root, tagsEl, cv, live = false, visible = false, needs = true, low = false, furn = true;
let rooms3 = [], wallMeshes = [], furnMeshes = [], sel = -1;
function init3d(){
  cv = document.getElementById('fp3d'); tagsEl = document.getElementById('fpTags');
  const small = matchMedia('(max-width:700px)').matches;
  R = new THREE.WebGLRenderer({canvas:cv, antialias:true, alpha:true});
  R.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2)); R.outputColorSpace = THREE.SRGBColorSpace; R.shadowMap.enabled = !small;
  scene = new THREE.Scene();
  cam = new THREE.PerspectiveCamera(38, 1, .1, 200);
  scene.add(new THREE.HemisphereLight(0xfffaf0, 0x8a8070, 2.2)); scene.add(new THREE.AmbientLight(0xffffff, .6));
  const sun = new THREE.DirectionalLight(0xfff3df, 2.2); sun.position.set(-7, 18, -9); sun.castShadow = !small;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, {left:-14, right:14, top:14, bottom:-14}); scene.add(sun);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(40, 48), new THREE.MeshStandardMaterial({color:0x17171c, roughness:1}));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -.02; ground.receiveShadow = true; scene.add(ground);
  ctl = new OrbitControls(cam, cv); ctl.enableDamping = true; ctl.enablePan = false; ctl.minPolarAngle = .15; ctl.maxPolarAngle = 1.3; ctl.autoRotate = true; ctl.autoRotateSpeed = .7;
  ctl.addEventListener('change', () => needs = true);
  cv.addEventListener('pointerdown', () => { ctl.autoRotate = false; }, {passive:true});
  let down = null;
  cv.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
  cv.addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; pick(e); });
  new ResizeObserver(size).observe(cv);
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }, {threshold:.05}).observe(cv);
  live = true; size(); loop();
}
let span0 = 10;
function fitCam(){ const k = Math.max(1, 1.25 / cam.aspect), d = span0 * 1.6 * k; cam.position.setLength(d); ctl.minDistance = d * .45; ctl.maxDistance = d * 2; ctl.update(); needs = true; }
function size(){ const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (root) fitCam(); needs = true; }
const mat = c => new THREE.MeshStandardMaterial({color:c, roughness:.85});
function build3d(fl){
  if (!live) return;
  if (root) { scene.remove(root); root.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
  root = new THREE.Group(); rooms3 = []; wallMeshes = []; furnMeshes = []; tagsEl.innerHTML = '';
  const cx = fl.W / 2, cz = fl.D / 2;
  fl.rooms.forEach((r, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r.w - .02, r.h - .02), new THREE.MeshStandardMaterial({color: r.k === 'garden' ? 0x5f8f4e : r.out ? 0xb9b2a6 : WET[r.k] ? 0xe4e1da : HALLS[r.k] ? 0xe3d3b8 : 0xd2ad7e, roughness:.9}));
    m.rotation.x = -Math.PI / 2; m.position.set(r.x + r.w / 2 - cx, .01, r.y + r.h / 2 - cz); m.receiveShadow = true; m.userData.i = i; root.add(m); rooms3.push(m);
    r.items.forEach(f => { const b = new THREE.Mesh(new THREE.BoxGeometry(f.w, f.ht, f.d), f.pool ? new THREE.MeshStandardMaterial({color:0x3aa6d8, roughness:.2, metalness:.1}) : mat(f.c));
      b.position.set(f.x + f.w / 2 - cx, f.ht / 2 + .01, f.y + f.d / 2 - cz); b.castShadow = true; root.add(b); furnMeshes.push(b); });
    if (r.k === 'balcony' || r.k === 'terrace'){ // glass rail on the open sides
      const g = new THREE.MeshStandardMaterial({color:0x9fd3ff, transparent:true, opacity:.28}), h = 1.05;
      [[r.x, r.y, r.x + r.w, r.y], [r.x, r.y, r.x, r.y + r.h], [r.x + r.w, r.y, r.x + r.w, r.y + r.h]].forEach(s => addWall(s[0], s[1], s[2], s[3], .05, h, g, cx, cz, true)); }
    if (r.w >= 1.3 && r.h >= 1.1){ const d = document.createElement('div'); d.className = 'fptag'; d.dataset.i = i; d.innerHTML = `<b>${esc(nm(r.k))}</b><span dir="ltr">${dims(r)}</span>`; if (r.w * r.h < 9) d.classList.add('sm'); tagsEl.appendChild(d); }
  });
  const wm = mat(0xfbf8f2), gm = new THREE.MeshStandardMaterial({color:0x9fd3ff, transparent:true, opacity:.3, roughness:.1});
  fl.walls.forEach(w => addWall(w.x1, w.y1, w.x2, w.y2, w.t, 2.5, w.glass ? gm : wm, cx, cz));
  scene.add(root); applyLow(); applyFurn();
  const span = Math.max(fl.W, fl.D + 3);
  span0 = span; cam.position.set(span * .35, span * 1.25, -span * .95); ctl.target.set(0, 0, 0); fitCam();
}
function addWall(x1, y1, x2, y2, t, h, m, cx, cz, rail){
  const len = Math.hypot(x2 - x1, y2 - y1) + (rail ? 0 : t); if (len < .06) return;
  const b = new THREE.Mesh(new THREE.BoxGeometry(x1 === x2 ? t : len, h, x1 === x2 ? len : t), m);
  b.position.set((x1 + x2) / 2 - cx, h / 2, (y1 + y2) / 2 - cz); b.castShadow = !rail; b.receiveShadow = true; b.userData.h = h; b.userData.rail = rail;
  root.add(b); if (!rail) wallMeshes.push(b);
}
function applyLow(){ wallMeshes.forEach(b => { const h = low ? 1.1 : b.userData.h; b.scale.y = h / b.userData.h; b.position.y = h / 2; }); needs = true; }
function applyFurn(){ furnMeshes.forEach(b => b.visible = furn); needs = true; }
const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), v3 = new THREE.Vector3();
function pick(e){ const r = cv.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(v2, cam); const hit = ray.intersectObjects(rooms3)[0]; select(hit ? hit.object.userData.i : -1); }
function loop(){
  requestAnimationFrame(loop);
  if (!visible || mode !== '3d') return;
  ctl.update(); if (!needs && !ctl.autoRotate) return; needs = false;
  R.render(scene, cam);
  const w = cv.clientWidth, h = cv.clientHeight;
  tagsEl.querySelectorAll('.fptag').forEach(d => { const m = rooms3[+d.dataset.i]; v3.copy(m.position); v3.y = low ? 1.3 : .9; v3.project(cam);
    d.style.transform = `translate(-50%,-50%) translate(${(v3.x + 1) / 2 * w}px,${(1 - v3.y) / 2 * h}px)`; d.style.opacity = v3.z < 1 ? 1 : 0; });
}

/* ---------- page ---------- */
let types, cur, fi = 0, mode = '3d';
function init(){
  types = typesFor(p); cur = types.find(u => u.mine) || types[0];
  const msgOf = u => tx(`Hi Sarab, please send me the floor plan for ${p.en} (ref ${p.id}), Type ${u.code}, ${u.beds || 'studio'} bed, ${u.sqft.toLocaleString()} sq ft.`, `مرحباً سراب، أرجو إرسال مخطط ${p.ar} (المرجع ${p.id})، النوع ${u.code}، ${u.beds || 'استوديو'} غرف، ${u.sqft.toLocaleString()} قدم².`);
  sec.innerHTML = `<div class="eyebrow">${tx('Floor plans','المخططات')}</div><h2>${tx('Every layout in ' + p.bld + ', in 3D', 'كل المخططات في ' + p.bldAr + '، بالأبعاد الثلاثية')}</h2>
  <p class="muted">${tx('Pick a unit type. Turn it in 3D, tap a room for its size, or switch to the 2D plan.', 'اختر نوع الوحدة. أدرها بالأبعاد الثلاثية، اضغط على غرفة لترى مساحتها، أو انتقل إلى المخطط.')}</p>
  <div class="fpcards" id="fpCards" role="tablist">${types.map((u, i) => `<button class="fpcard" role="tab" data-t="${i}">
    <div class="fpimg">${svgPlan(u.plan.floors[0], {thumb:1})}<span class="fp3l">◆ 3D Live</span>${u.mine ? `<span class="fpmine">${tx('This home','هذا العقار')}</span>` : ''}</div>
    <b>${tx('Type','النوع')} ${u.code}</b><span>${bb(u)} · <span class="fpsq">${u.sqft.toLocaleString()} ${t('sqft')}</span></span></button>`).join('')}</div>
  <div class="fpbox glass">
    <div class="fpbar">
      <div class="seg" id="fpMode"><button data-m="3d" class="on">◆ 3D Live</button><button data-m="2d">${tx('2D plan','المخطط')}</button></div>
      <div class="seg" id="fpFloor"></div>
      <div class="seg" id="fpUnit"><button data-u="ft">ft</button><button data-u="m">m</button></div>
      <div class="fpopts" id="fpOpts"><label><input type="checkbox" id="fpLow"> ${tx('Low walls','جدران منخفضة')}</label><label><input type="checkbox" id="fpFurn" checked> ${tx('Furniture','الأثاث')}</label></div>
    </div>
    <div class="fpview">
      <div class="fp3dw" id="fp3dw"><canvas id="fp3d"></canvas><div id="fpTags"></div><div class="fphint glass">${tx('Drag to turn · pinch to zoom · tap a room', 'اسحب للتدوير · قرّب بإصبعين · اضغط على غرفة')}</div><div class="fpload" id="fpLoad">${tx('Loading 3D','تحميل 3D')}</div></div>
      <div class="fp2dw" id="fp2dw" hidden></div>
    </div>
    <div class="fpfoot">
      <div><div class="fpsum" id="fpSum"></div><div class="fprooms" id="fpRooms"></div></div>
      <div class="fpacts"><button class="btn gold" id="fpReq">${tx('Request this floor plan','اطلب هذا المخطط')}</button><button class="btn" id="fpPrint">⎙ ${tx('Print or save PDF','اطبع أو احفظ PDF')}</button>
        <p class="muted small">${tx('Plans are illustrative for this demo, sizes are approximate. The developer\'s plan is final.', 'المخططات توضيحية لهذا العرض والمساحات تقريبية. مخطط المطور هو المعتمد.')}</p></div>
    </div>
  </div>`;
  const $ = id => document.getElementById(id);
  $('fpCards').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; cur = types[+b.dataset.t]; fi = 0; sel = -1; show(); };
  $('fpMode').onclick = e => { const b = e.target.closest('button'); if (!b) return; mode = b.dataset.m; show(); };
  $('fpFloor').onclick = e => { const b = e.target.closest('button'); if (!b) return; fi = +b.dataset.f; sel = -1; show(); };
  $('fpUnit').onclick = e => { const b = e.target.closest('button'); if (!b) return; unit = b.dataset.u; localStorage.setItem('sarab_unit', unit); show(); };
  $('fpLow').onchange = e => { low = e.target.checked; if (live) applyLow(); };
  $('fpFurn').onchange = e => { furn = e.target.checked; if (live) applyFurn(); };
  $('fpRooms').onclick = e => { const b = e.target.closest('[data-r]'); if (b) select(+b.dataset.r === sel ? -1 : +b.dataset.r); };
  $('fp2dw').onclick = e => { const r = e.target.closest('[data-r]'); select(r ? +r.dataset.r : -1); };
  $('fpReq').onclick = () => Oasis.ask({kind:'plan', title: tx('Get this floor plan', 'احصل على هذا المخطط'), sub: tx(p.en, p.ar) + ' · ' + tx('Type', 'النوع') + ' ' + cur.code,
    wa: waLink(msgOf(cur)), interest: `Floor plan ${p.id} ${p.en} · Type ${cur.code} · ${cur.beds || 'studio'} bed · ${cur.sqft} sq ft`, message: msgOf(cur), value: p.price, event:{id:p.id, code:cur.code}})
    .then(r => { if (r && r.state === 'sent') toast(tx('Sent. The team will send the plan shortly.', 'تم الإرسال. سيرسل الفريق المخطط قريباً.')); });
  $('fpPrint').onclick = () => { const was = mode; mode = '2d'; show(); document.body.classList.add('pplan'); setTimeout(() => { print(); document.body.classList.remove('pplan'); mode = was; show(); }, 60); };
  show();
  // load 3D only when the section comes near the screen
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting && !live){ io.disconnect(); try { init3d(); build3d(cur.plan.floors[fi]); } catch (err) { mode = '2d'; $('fpMode').hidden = true; show(); } $('fpLoad').remove(); } }, {rootMargin:'300px'});
  io.observe(sec);
}
let lastKey = '';
function show(){
  const $ = id => document.getElementById(id), fl = cur.plan.floors[fi];
  document.querySelectorAll('#fpCards [data-t]').forEach(b => { const on = types[+b.dataset.t] === cur; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
  document.querySelectorAll('#fpMode button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
  document.querySelectorAll('#fpUnit button').forEach(b => b.classList.toggle('on', b.dataset.u === unit));
  $('fpFloor').innerHTML = cur.plan.floors.length > 1 ? cur.plan.floors.map((f, i) => `<button data-f="${i}" class="${i === fi ? 'on' : ''}">${f.name}</button>`).join('') : ''; $('fpFloor').hidden = cur.plan.floors.length < 2;
  $('fpOpts').hidden = mode !== '3d';
  $('fp3dw').hidden = mode !== '3d'; $('fp2dw').hidden = mode !== '2d';
  $('fp2dw').innerHTML = svgPlan(fl, {sel});
  const inside = cur.plan.floors.reduce((s, f) => s + f.rooms.filter(r => !r.out).reduce((a, r) => a + r.w * r.h, 0), 0), outA = fl.rooms.filter(r => r.out);
  $('fpSum').innerHTML = `<b>${tx('Type','النوع')} ${cur.code}</b> · ${bb(cur)} · ${tx('about','حوالي')} ${area(cur.sqft * .0929)}${outA.length ? ' · ' + outA.map(r => nm(r.k) + ' ' + area(r.w * r.h)).join(' · ') : ''}`;
  $('fpRooms').innerHTML = fl.rooms.map((r, i) => (r.w < 1.3 || r.h < 1.1) && !r.out ? '' : `<button data-r="${i}" class="${i === sel ? 'on' : ''}"><b>${esc(nm(r.k))}</b><span dir="ltr">${dims(r)}</span></button>`).join('');
  const key = types.indexOf(cur) + ':' + fi;
  if (live && (key !== lastKey || mode === '3d')) { if (key !== lastKey) { build3d(fl); ctl.autoRotate = true; } else retag(); }
  lastKey = key; needs = true;
  if (mode === '3d' && live) requestAnimationFrame(size);
}
function retag(){ const fl = cur.plan.floors[fi]; tagsEl.querySelectorAll('.fptag').forEach(d => { const r = fl.rooms[+d.dataset.i]; d.querySelector('span').textContent = dims(r); d.classList.toggle('on', +d.dataset.i === sel); }); }
function select(i){
  sel = i; const fl = cur.plan.floors[fi];
  document.querySelectorAll('#fpRooms [data-r]').forEach(b => b.classList.toggle('on', +b.dataset.r === i));
  document.querySelectorAll('#fp2dw .fpr').forEach(r => r.classList.toggle('sel', +r.dataset.r === i));
  if (live){ rooms3.forEach((m, k) => m.material.emissive.setHex(k === i ? 0x5a4520 : 0)); retag(); needs = true; }
  if (i >= 0 && fl.rooms[i]) toast(nm(fl.rooms[i].k) + ' · ' + dims(fl.rooms[i]) + ' · ' + area(fl.rooms[i].w * fl.rooms[i].h));
}

if (!p || !sec) { if (sec) sec.remove(); }
else init();

function bb(u){ return (u.beds ? u.beds + ' ' + (u.beds === 1 ? tx('bed','غرفة') : tx('beds','غرف')) : t('studio')) + ', ' + u.baths + ' ' + (u.baths === 1 ? tx('bath','حمام') : tx('baths','حمامات')); }
