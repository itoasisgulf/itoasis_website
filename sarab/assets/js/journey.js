// 3D journey: satellite Dubai > area > building > floor > inside the home.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/OrbitControls.js';
import {buildTower, context, TIMES} from './tower3d.js';

const P = window.PROP;
if (P) init();

function init(){
const A = areaById(P.area);
const $ = id => document.getElementById(id);
const isTower = P.floors > 3;
const steps = [
  {k:'j1', p:'j1p'}, {k:'j2', p:'j2p'}, {k:'j3', p:'j3p'}, {k:isTower ? 'j4' : 'j4v', p:isTower ? 'j4p' : 'j4vp'}, {k:'j5', p:'j5p'}
];
$('steps').innerHTML = steps.map((s,i) => `<button data-s="${i}"><b>${i+1}</b><span>${t(s.k)}</span></button>`).join('');
let cur = -1, playing = true, timer = null, map = null, mapReady = null, orbitMap = false;
const DUR = [5200, 6200, 7500, 8000];

// ---------- map (MapLibre, free tiles, no key) ----------
function loadScript(src){ return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
function square(lng, lat, m){
  const dLat = m / 111320, dLng = m / (111320 * Math.cos(lat * Math.PI/180));
  return {type:'Polygon', coordinates:[[[lng-dLng,lat-dLat],[lng+dLng,lat-dLat],[lng+dLng,lat+dLat],[lng-dLng,lat+dLat],[lng-dLng,lat-dLat]]]};
}
function circle(lng, lat, m){
  const pts = []; for (let i = 0; i <= 24; i++){ const a = i/24*Math.PI*2;
    pts.push([lng + Math.cos(a)*m/(111320*Math.cos(lat*Math.PI/180)), lat + Math.sin(a)*m/111320]); }
  return {type:'Polygon', coordinates:[pts]};
}
const BASE = document.baseURI.replace(/[#?].*$/, '').replace(/[^/]*$/, '');
async function initMap(){
  if (mapReady) return mapReady;
  mapReady = (async () => {
    await loadScript('https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js');
    // vector tiles ship inside one JSON file per zoom (tiles/v{z}.json); served to MapLibre through a custom protocol
    const packs = {};
    const pack = k => packs[k] || (packs[k] = fetch(BASE + 'tiles/' + k + '.json').then(r => r.ok ? r.json() : {}).catch(() => ({})));
    maplibregl.addProtocol('pack', async params => {
      const [set, z, x, y] = params.url.replace('pack://', '').split('/');
      const b64 = (await pack(set + z))[x + '/' + y];
      // missing satellite tile: a 1x1 clear PNG, so the dark base shows through
      const blank = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
      if (!b64 && set !== 'sat') return {data: new ArrayBuffer(0)};
      const bin = atob(b64 || blank), u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      return {data: u8.buffer};
    });
    const half = isTower ? 18 : 14;
    const fh = P.h / P.floors;
    map = new maplibregl.Map({
      container:'jmap', center:[54.3, 24.6], zoom:5.2, pitch:0, attributionControl:{compact:true},
      cooperativeGestures: matchMedia('(pointer:coarse)').matches,
      maxPitch:75,
      style:{version:8,
        sources:{
          sat:{type:'raster', tiles:['pack://sat/{z}/{x}/{y}'], tileSize:256, minzoom:5, maxzoom:12, bounds:[51, 22.5, 57, 26.5],
            attribution:'Sentinel-2 cloudless 2016 by <a href="https://s2maps.eu" target="_blank">EOX</a> (CC BY 4.0, modified Copernicus Sentinel data)'},
          omt:{type:'vector', tiles:['pack://v/{z}/{x}/{y}'], minzoom:10, maxzoom:14, bounds:[54.95, 24.95, 55.45, 25.30],
            attribution:'© <a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/" target="_blank">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>'},
          target:{type:'geojson', data:{type:'Feature', properties:{}, geometry:square(P.lng, P.lat, half)}},
          band:{type:'geojson', data:{type:'Feature', properties:{}, geometry:square(P.lng, P.lat, half + 1.5)}}
        },
        layers:[
          {id:'bg', type:'background', paint:{'background-color':'#141a21'}},
          {id:'sat', type:'raster', source:'sat', paint:{'raster-saturation':-.1, 'raster-opacity':['interpolate',['linear'],['zoom'],11.5,1,14,.35]}},
          {id:'water', type:'fill', source:'omt', 'source-layer':'water', paint:{'fill-color':'#0f3d55', 'fill-opacity':['interpolate',['linear'],['zoom'],11,0,13,.9]}},
          {id:'park', type:'fill', source:'omt', 'source-layer':'park', paint:{'fill-color':'#29452f', 'fill-opacity':['interpolate',['linear'],['zoom'],11,0,13,.7]}},
          {id:'road', type:'line', source:'omt', 'source-layer':'transportation', minzoom:12, paint:{'line-color':'#4a5361', 'line-opacity':.85,
            'line-width':['interpolate',['exponential',1.6],['zoom'],12,['match',['get','class'],['motorway','trunk'],1.6,.4],17,['match',['get','class'],['motorway','trunk'],14,['primary','secondary'],8,3]]}},
          {id:'bld', type:'fill-extrusion', source:'omt', 'source-layer':'building', minzoom:13,
            filter:['!', ['within', circle(P.lng, P.lat, half * 2.6)]],
            paint:{'fill-extrusion-color':['interpolate',['linear'],['coalesce',['get','render_height'],8],0,'#d8d2c6',150,'#9fb0c2'], 'fill-extrusion-opacity':.55,
              'fill-extrusion-height':['coalesce', ['get','render_height'], 8], 'fill-extrusion-base':['coalesce', ['get','render_min_height'], 0]}},
          {id:'tgt', type:'fill-extrusion', source:'target', paint:{'fill-extrusion-color':'#d9b36c', 'fill-extrusion-opacity':.92, 'fill-extrusion-height':P.h, 'fill-extrusion-base':0}},
          {id:'band', type:'fill-extrusion', source:'band', layout:{visibility:'none'}, paint:{'fill-extrusion-color':'#fff3c9', 'fill-extrusion-opacity':1,
            'fill-extrusion-height':Math.min(P.h, P.floor * fh), 'fill-extrusion-base':Math.max(0, (P.floor - 1) * fh)}}
        ]}
    });
    const pin = document.createElement('div');
    pin.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;transform:translateY(-6px)"><span class="chip" style="background:rgba(10,10,12,.85);white-space:nowrap">${esc(tx(P.bld,P.bldAr))}</span><span style="width:2px;height:16px;background:#d9b36c"></span><span style="width:14px;height:14px;border-radius:50%;background:#d9b36c;box-shadow:0 0 0 6px rgba(217,179,108,.35)"></span></div>`;
    map.pinEl = pin;
    new maplibregl.Marker({element:pin, anchor:'bottom'}).setLngLat([P.lng, P.lat]).addTo(map);
    const al = document.createElement('div');
    al.innerHTML = `<span class="chip areaChip" style="background:rgba(10,10,12,.8);font-size:.9rem">${esc(tx(A.en,A.ar))}</span>`;
    map.areaEl = al;
    new maplibregl.Marker({element:al}).setLngLat([A.lng + .006, A.lat + .006]).addTo(map);
    const stopOrbit = () => { orbitMap = false; };
    map.on('mousedown', stopOrbit); map.on('touchstart', stopOrbit); map.on('wheel', stopOrbit);
    await new Promise(r => map.once('load', r));
  })();
  return mapReady;
}
function mapOrbit(){ if (!orbitMap || !map) return; map.setBearing(map.getBearing() + .12); requestAnimationFrame(mapOrbit); }

// ---------- three.js (floor + inside) ----------
const cv = $('j3d'), layer3 = $('l3d');
let R = null, scene, cam, ctl, tower, pano, mode = null, raf = 0, rooms, room = 0, texCache = {}, hotspots = [];
function init3d(){
  if (R) return;
  const small = innerWidth < 700;
  R = new THREE.WebGLRenderer({canvas:cv, antialias:true, alpha:true});
  R.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2)); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping;
  R.shadowMap.enabled = !small;
  scene = new THREE.Scene();
  cam = new THREE.PerspectiveCamera(45, 1, .1, 3000);
  ctl = new OrbitControls(cam, cv); ctl.enableDamping = true;
  ctl.addEventListener('start', () => { ctl.autoRotate = false; $('dragHint').style.opacity = 0; });
  // exterior
  const c = TIMES.morning;
  const ext = new THREE.Group(); ext.name = 'ext';
  const amb = new THREE.HemisphereLight(c.amb, 0x806a50, c.ambI * 1.2), sun = new THREE.DirectionalLight(c.sun, c.sunI);
  sun.position.set(...c.pos); sun.castShadow = true; sun.shadow.mapSize.set(1024,1024); Object.assign(sun.shadow.camera,{left:-80,right:80,top:120,bottom:-20,far:500});
  ext.add(amb, sun, context({near:isTower}));
  tower = isTower ? buildTower({floors:P.floors, floorH:1.25}) : buildTower({floors:P.floors, floorH:3.2, w:18, d:13, twist:0});
  tower.setProgress(1); tower.setLights(0); tower.highlight(P.floor - 1);
  if (!isTower) tower.group.children.forEach(o => { if (o.type === 'Group' && o.position.y > tower.top - .1) o.visible = false; });
  ext.add(tower.group);
  // inside: panorama sphere
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(200, 64, 40), new THREE.MeshBasicMaterial({color:0x111111}));
  sphere.geometry.scale(-1, 1, 1); pano = new THREE.Group(); pano.name = 'pano'; pano.add(sphere); pano.userData.sphere = sphere;
  scene.add(ext, pano);
  scene.userData = {ext, pano};
  addEventListener('resize', resize3d); resize3d();
  rooms = [
    {k:'r_living', f:'lebombo', hs:[{to:1, yaw:-14, pitch:-4}, {to:2, yaw:150, pitch:-4}]},
    {k:'r_bed', f:'small_empty_room_1', hs:[{to:0, yaw:14, pitch:-4}, {to:2, yaw:-140, pitch:-4}]},
    {k:'r_hall', f:'modern_bathroom', hs:[{to:0, yaw:-14, pitch:-4}, {to:1, yaw:160, pitch:-4}]}
  ];
  $('rooms').innerHTML = rooms.map((r,i) => `<button data-r="${i}">${t(r.k)}</button>`).join('');
  $('rooms').onclick = e => { const b = e.target.closest('button'); if (b) setRoom(+b.dataset.r); };
  loop();
}
function resize3d(){ if (!R) return; const w = cv.parentElement.clientWidth, h = cv.parentElement.clientHeight; R.setSize(w, h, false); cam.aspect = w/h; cam.updateProjectionMatrix(); }
function setMode(m){
  mode = m; const {ext, pano: pn} = scene.userData;
  ext.visible = m === 'floor'; pn.visible = m === 'inside';
  $('tags').innerHTML = ''; hotspots = [];
  if (m === 'floor'){
    layer3.style.background = TIMES.morning.sky;
    const fy = tower.hi.position.y, H = tower.top;
    cam.fov = 45; cam.near = .5; cam.updateProjectionMatrix();
    ctl.enableZoom = true; ctl.enablePan = false; ctl.rotateSpeed = 1; ctl.minDistance = 12; ctl.maxDistance = 220; ctl.maxPolarAngle = Math.PI * .49;
    ctl.target.set(0, fy, 0);
    const d = (isTower ? 46 : 48) * Math.min(1.7, Math.max(1, 1.1 / cam.aspect));
    cam.position.set(d * .75, fy + d * .35, d * .7);
    ctl.autoRotate = true; ctl.autoRotateSpeed = 1.2;
    const tag = document.createElement('div'); tag.className = 'floorTag glass';
    tag.innerHTML = `<span class="gold">${isTower ? t('p_floor') + ' ' + P.floor : tx(P.bld, P.bldAr)}</span> · ${t('p_unit')} ${P.unit}`;
    $('tags').appendChild(tag); hotspots.push({el:tag, v:new THREE.Vector3(tower.hi.geometry.parameters.width * .5, fy + 4, tower.hi.geometry.parameters.depth * .5), floor:true});
  } else {
    layer3.style.background = '#000';
    cam.fov = innerWidth < 700 ? 80 : 72; cam.near = .1; cam.updateProjectionMatrix();
    ctl.enableZoom = false; ctl.enablePan = false; ctl.rotateSpeed = -.35; ctl.minDistance = 0; ctl.maxDistance = 1; ctl.maxPolarAngle = Math.PI;
    ctl.target.set(0, 0, 0); cam.position.set(0, 0, .1);
    ctl.autoRotate = true; ctl.autoRotateSpeed = -.6;
    setRoom(room);
  }
  ctl.update();
}
function loadTex(f){
  if (!texCache[f]) texCache[f] = new Promise(res => new THREE.TextureLoader().load('assets/pano/' + f + '.jpg', tx => { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; res(tx); }));
  return texCache[f];
}
async function setRoom(i){
  room = i; const r = rooms[i]; const sp = pano.userData.sphere;
  cam.position.set(0, 0, .1); ctl.target.set(0, 0, 0); ctl.update();
  document.querySelectorAll('#rooms button').forEach((b,j) => b.classList.toggle('on', j === i));
  $('jfade').textContent = ''; $('jfade').classList.add('on');
  const tex = await loadTex(r.f);
  sp.material.map = tex; sp.material.color.set(0xffffff); sp.material.needsUpdate = true;
  setTimeout(() => $('jfade').classList.remove('on'), 120);
  rooms.forEach((rr, j) => { if (j !== i) loadTex(rr.f); }); // warm the cache
  $('tags').innerHTML = ''; hotspots = [];
  r.hs.forEach(h => {
    const b = document.createElement('button'); b.className = 'hotspot'; b.innerHTML = `<i></i><span>${t(rooms[h.to].k)}</span>`;
    b.onclick = () => setRoom(h.to);
    const y = h.yaw * Math.PI/180, pt = h.pitch * Math.PI/180;
    $('tags').appendChild(b); hotspots.push({el:b, v:new THREE.Vector3(Math.sin(y)*Math.cos(pt)*50, Math.sin(pt)*50, -Math.cos(y)*Math.cos(pt)*50)});
  });
}
const tmp = new THREE.Vector3();
function loop(){
  raf = requestAnimationFrame(loop);
  if (layer3.classList.contains('off')) return;
  ctl.update();
  if (mode === 'floor'){ const k = Math.sin(performance.now()/300); tower.hi.scale.set(1 + k*.04, 1, 1 + k*.04); tower.hi.userData.glow.material.opacity = .22 + k*.12; }
  R.render(scene, cam);
  const w = cv.clientWidth, h = cv.clientHeight;
  hotspots.forEach(hs => {
    tmp.copy(hs.v).project(cam);
    const vis = tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1;
    hs.el.style.display = vis ? '' : 'none';
    hs.el.style.left = ((tmp.x + 1) / 2 * w) + 'px'; hs.el.style.top = ((1 - tmp.y) / 2 * h) + 'px';
  });
}

// ---------- step control ----------
function info(i){ $('jT').textContent = (i+1) + '. ' + t(steps[i].k) + (i === 1 ? ' · ' + tx(A.en, A.ar) : i === 2 ? ' · ' + tx(P.bld, P.bldAr) : i === 3 && isTower ? ' · ' + P.floor : ''); $('jP').textContent = t(steps[i].p); }
async function fadeThrough(text, fn){
  const f = $('jfade'); f.textContent = text; f.classList.add('on');
  await new Promise(r => setTimeout(r, 650)); await fn(); await new Promise(r => setTimeout(r, 250)); f.classList.remove('on');
}
async function go(i){
  if (i < 0 || i > 4) return;
  const prev = cur; cur = i; info(i);
  document.querySelectorAll('#steps button').forEach((b,j) => { b.classList.toggle('on', j === i); b.classList.toggle('done', j < i); });
  $('steps').querySelector(`[data-s="${i}"]`).scrollIntoView({block:'nearest', inline:'center', behavior:'smooth'});
  $('rooms').style.display = i === 4 ? '' : 'none';
  $('dragHint').style.opacity = 0;
  orbitMap = false;
  if (i <= 2){
    const toMap = async () => { $('l3d').classList.add('off'); $('lmap').classList.remove('off'); await initMap(); map.resize(); };
    if (prev >= 3) await fadeThrough('', toMap); else await toMap();
    if (cur !== i) return;
    map.setLayoutProperty('band', 'visibility', i === 2 && isTower ? 'visible' : 'none');
    map.areaEl.firstChild.style.opacity = i === 1 ? 1 : 0;
    if (i === 0) map.flyTo({center:[55.22, 25.13], zoom:innerWidth < 700 ? 9.3 : 10.2, pitch:0, bearing:0, duration:prev < 0 ? 4200 : 2500, essential:true});
    if (i === 1) map.flyTo({center:[A.lng, A.lat], zoom:innerWidth < 700 ? 14.2 : 14.8, pitch:52, bearing:-25, duration:4200, essential:true});
    if (i === 2){
      map.flyTo({center:[P.lng, P.lat], zoom:isTower ? 16.2 : 17.2, pitch:58, bearing:20, duration:4000, essential:true});
      map.once('moveend', () => { if (cur === 2){ orbitMap = true; mapOrbit(); } });
    }
  } else {
    const enter = async () => { if (cur !== i) return; init3d(); $('lmap').classList.add('off'); $('l3d').classList.remove('off'); resize3d(); setMode(i === 3 ? 'floor' : 'inside'); };
    await fadeThrough(i === 3 ? t('entering') : t('stepping'), enter);
    if (i === 4) $('dragHint').style.opacity = 1;
  }
  schedule();
}
function schedule(){
  clearTimeout(timer);
  if (playing && cur < 4) timer = setTimeout(() => go(cur + 1), DUR[cur]);
  if (cur >= 4){ playing = false; }
  $('jPlay').textContent = playing ? t('pause') : (cur >= 4 ? t('replay') : t('auto'));
}
$('steps').onclick = e => { const b = e.target.closest('button'); if (!b) return; playing = false; go(+b.dataset.s); };
$('jNext').onclick = () => { playing = false; go(Math.min(cur + 1, 4)); };
$('jPrev').onclick = () => { playing = false; go(Math.max(cur - 1, 0)); };
$('jPlay').onclick = () => { if (cur >= 4 && !playing){ playing = true; go(0); return; } playing = !playing; schedule(); };
$('jGo').onclick = async () => {
  $('jstart').remove(); $('journey').style.background = '#05070a';
  $('jfade').textContent = '…'; $('jfade').classList.add('on');
  try { await initMap(); } catch(e){ $('jfade').textContent = tx('Map could not load. Check the internet connection.','تعذر تحميل الخريطة. تحقق من الاتصال بالإنترنت.'); return; }
  $('jfade').classList.remove('on');
  playing = true; go(0);
};
// keep the floating WhatsApp button off the journey controls on phones
const wf = document.getElementById('waFloat');
if (wf) new IntersectionObserver(es => es.forEach(e => { wf.style.opacity = e.isIntersecting ? 0 : 1; wf.style.pointerEvents = e.isIntersecting ? 'none' : ''; }), {threshold:.35}).observe($('journey'));
if (location.hash === '#journey') setTimeout(() => $('journey').scrollIntoView({behavior:'smooth', block:'center'}), 400);
}
