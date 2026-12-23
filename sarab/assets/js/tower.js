// Home page: scroll-driven tower build with time of day.
import * as THREE from 'three';
import {buildTower, context, crane, TIMES} from './tower3d.js';

const sec = document.getElementById('build'), cv = document.getElementById('towerCv'), sky = document.getElementById('sky');
const small = innerWidth < 700;
const renderer = new THREE.WebGLRenderer({canvas:cv, antialias:!small, alpha:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
renderer.shadowMap.enabled = !small; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(42, 1, .5, 2000);
const amb = new THREE.HemisphereLight(0xffffff, 0x8a7a60, 1);
const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, {left:-80, right:80, top:120, bottom:-20, far:500});
scene.add(amb, sun);
scene.fog = new THREE.Fog(0xc58a78, 160, 600);
scene.add(context({near:false}));
const T = buildTower({floors:40, floorH:1.25}); scene.add(T.group);
const cr = crane(); cr.position.set(-11, 0, -2); scene.add(cr);

const stages = ['st0','st1','st2','st3'];
const stT = document.getElementById('stT'), stP = document.getElementById('stP'), stF = document.getElementById('stF'), stH = document.getElementById('stH');
const rail = [...document.querySelectorAll('#rail i')], pct = document.getElementById('pct');
let time = 'golden', p = 0, target = 0, curStage = -1, visible = false;

function setTime(k){
  time = k; const c = TIMES[k];
  sky.style.background = c.sky; sun.color.setHex(c.sun); sun.intensity = c.sunI; amb.color.setHex(c.amb); amb.intensity = c.ambI;
  scene.fog.color.setHex(c.fog); sun.position.set(...c.pos);
  document.querySelectorAll('#tod button').forEach(b => b.classList.toggle('on', b.dataset.t === k));
}
document.getElementById('tod').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTime(b.dataset.t); });
setTime('golden');

function resize(){ const w = cv.clientWidth, h = cv.clientHeight; renderer.setSize(w, h, false); cam.aspect = w/h; cam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

function readScroll(){
  const r = sec.getBoundingClientRect(), total = sec.offsetHeight - innerHeight;
  target = Math.min(Math.max(-r.top / total, 0), 1);
  visible = r.top < innerHeight && r.bottom > 0;
  pct.classList.toggle('on', r.top <= 0 && r.bottom >= innerHeight);
}
addEventListener('scroll', readScroll, {passive:true}); readScroll();

let mx = 0;
addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; }, {passive:true});

function frame(){
  requestAnimationFrame(frame);
  if (!visible) return;
  p += (target - p) * .08;
  const info = T.setProgress(p);
  const st = p < .2 ? 0 : p < .55 ? 1 : p < .8 ? 2 : 3;
  if (st !== curStage){ curStage = st; stT.textContent = t(stages[st]+'_t'); stP.textContent = t(stages[st]+'_p'); rail.forEach((r,i) => r.classList.toggle('on', i <= st)); }
  stF.textContent = info.floorsShown; stH.textContent = info.height + ' m';
  pct.textContent = 'SCROLL ↓ ' + Math.round(p*100) + '%';
  const lights = TIMES[time].win * Math.min(Math.max((p-.6)/.3, 0), 1) + (p > .8 ? .15 : 0);
  T.setLights(lights);
  cr.visible = p < .9; cr.userData.setH(Math.max(8, info.floorsShown*1.25 + 12));
  // camera orbits and rises with the build
  const a = -0.6 + p * 1.9 + mx * .25, rad = (small ? 135 : 110) - p * 12, y = 26 + p * 40;
  cam.position.set(Math.sin(a)*rad, y, Math.cos(a)*rad);
  cam.lookAt(0, 10 + p * 28, 0);
  renderer.render(scene, cam);
}
frame();
