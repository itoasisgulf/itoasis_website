// Procedural tower model shared by the home page build and the property 3D journey.
import * as THREE from 'three';

export const TIMES = {
  morning:{sky:'linear-gradient(#7fb4e6 0%,#cfe3f2 55%,#f3e6cf 100%)', sun:0xfff3dc, sunI:2.4, amb:0xbcd4ee, ambI:1.5, fog:0xd5e3ee, win:.05, pos:[60,120,80]},
  golden:{sky:'linear-gradient(#2b2f55 0%,#b5607a 45%,#f1a65c 75%,#f7d48d 100%)', sun:0xffb36b, sunI:2.6, amb:0xd8a890, ambI:1.5, fog:0xc58a78, win:.45, pos:[-120,40,60]},
  night:{sky:'linear-gradient(#05070f 0%,#141b38 55%,#3a2a4a 100%)', sun:0x8fa3ff, sunI:.5, amb:0x4a5888, ambI:1.0, fog:0x151a30, win:1.25, pos:[-60,90,-80]}
};

function windowTexture(seed){
  const c = document.createElement('canvas'); c.width = 256; c.height = 32; const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0,0,256,32);
  let s = seed;
  for (let i = 0; i < 16; i++){ s = (s * 9301 + 49297) % 233280; const on = s / 233280;
    if (on > .45){ g.fillStyle = on > .85 ? '#ffe2a8' : '#ffc977'; g.fillRect(i*16+3, 6, 10, 20); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function buildTower({floors = 40, floorH = 1, w = 10, d = 8, twist = 0.012} = {}){
  const group = new THREE.Group();
  const slabMat = new THREE.MeshStandardMaterial({color:0xd9d4cc, roughness:.8});
  const coreMat = new THREE.MeshStandardMaterial({color:0x9a958d, roughness:.9});
  const podMat = new THREE.MeshStandardMaterial({color:0x6d6a66, roughness:.6, metalness:.2});
  const goldMat = new THREE.MeshStandardMaterial({color:0xd9b36c, roughness:.35, metalness:.8, emissive:0x6b4a12, emissiveIntensity:.3});
  // podium
  const pod = new THREE.Mesh(new THREE.BoxGeometry(w*1.9, 3, d*1.9), podMat); pod.position.y = 1.5; pod.castShadow = pod.receiveShadow = true; group.add(pod);
  const floorObjs = [];
  const glassGeo = new THREE.BoxGeometry(w, floorH*.82, d), slabGeo = new THREE.BoxGeometry(w*1.06, floorH*.18, d*1.06);
  const colGeo = new THREE.BoxGeometry(.35, floorH, .35);
  const core = new THREE.Mesh(new THREE.BoxGeometry(w*.32, 1, d*.32), coreMat); core.position.y = 3; group.add(core);
  for (let i = 0; i < floors; i++){
    const f = new THREE.Group(); f.position.y = 3 + i*floorH; f.rotation.y = i * twist;
    const slab = new THREE.Mesh(slabGeo, slabMat); slab.position.y = floorH*.09; slab.castShadow = true; f.add(slab);
    const cols = new THREE.Group();
    for (const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,1]]){ const c = new THREE.Mesh(colGeo, coreMat); c.position.set(x*w*.46, floorH*.5, z*d*.46); cols.add(c); }
    f.add(cols);
    const tex = windowTexture(i*7 + 3);
    const glassMat = new THREE.MeshStandardMaterial({color:0x9fb8cc, roughness:.12, metalness:.25, transparent:true, opacity:.92, emissive:0xffffff, emissiveMap:tex, emissiveIntensity:0});
    const glass = new THREE.Mesh(glassGeo, glassMat); glass.position.y = floorH*.18 + floorH*.41; glass.castShadow = true; f.add(glass);
    f.userData = {slab, cols, glass, glassMat};
    group.add(f); floorObjs.push(f);
  }
  const top = 3 + floors*floorH;
  const crown = new THREE.Group();
  const fin = new THREE.Mesh(new THREE.BoxGeometry(w*.9, floorH*3, .3), goldMat); fin.position.set(0, floorH*1.5, d*.48); crown.add(fin);
  const fin2 = fin.clone(); fin2.position.z = -d*.48; crown.add(fin2);
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(.08, .3, floorH*6, 8), goldMat); spire.position.y = floorH*4; crown.add(spire);
  crown.position.y = top; crown.rotation.y = floors*twist; group.add(crown);
  // highlight band for "your floor"
  const hiMat = new THREE.MeshStandardMaterial({color:0xffd27a, emissive:0xe0a640, emissiveIntensity:2.2, transparent:true, opacity:.97});
  const hi = new THREE.Mesh(new THREE.BoxGeometry(w*1.22, floorH*1.1, d*1.22), hiMat); hi.visible = false; group.add(hi);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(hi.geometry), new THREE.LineBasicMaterial({color:0xffffff}));
  hi.add(edges);
  const glow = new THREE.Mesh(new THREE.BoxGeometry(w*1.6, floorH*2.6, d*1.6), new THREE.MeshBasicMaterial({color:0xffc15a, transparent:true, opacity:.28, blending:THREE.AdditiveBlending, depthWrite:false}));
  hi.add(glow); hi.userData.glow = glow;

  function setProgress(p){
    // 0-.2 foundation, .2-.55 structure, .55-.8 facade, .8-1 lights + crown
    pod.scale.y = Math.max(.01, Math.min(p/.2, 1)); pod.position.y = 1.5 * pod.scale.y;
    const sp = Math.min(Math.max((p-.15)/.4, 0), 1), shown = sp * floors;
    const fp = Math.min(Math.max((p-.5)/.3, 0), 1), glassN = fp * floors;
    floorObjs.forEach((f, i) => {
      const k = Math.min(Math.max(shown - i, 0), 1); f.visible = k > 0; f.scale.set(1, Math.max(k,.001), 1);
      const gk = Math.min(Math.max(glassN - i, 0), 1); f.userData.glass.visible = gk > 0; f.userData.glass.scale.set(1, Math.max(gk,.001), 1);
      f.userData.cols.visible = gk < 1;
    });
    core.scale.y = Math.max(.01, shown*floorH + (sp > 0 ? 2 : 0)); core.position.y = 3 + core.scale.y/2;
    core.visible = sp > 0 && fp < 1;
    const cp = Math.min(Math.max((p-.8)/.15, 0), 1); crown.visible = cp > 0; crown.scale.setScalar(Math.max(cp,.001));
    return {floorsShown: Math.round(shown), height: Math.round((3 + shown*floorH) * 4.2 + cp*20)};
  }
  function setLights(v){ floorObjs.forEach(f => { f.userData.glassMat.emissiveIntensity = v; }); }
  function highlight(i){
    if (i == null){ hi.visible = false; return; }
    const f = floorObjs[Math.min(i, floors-1)]; hi.visible = true; hi.position.y = f.position.y + floorH*.55; hi.rotation.y = f.rotation.y;
  }
  return {group, floorObjs, setProgress, setLights, highlight, hi, top, floorH};
}

export function context({near: withNear = true} = {}){
  const g = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({color:0xd9cdb6, roughness:1}));
  ground.rotation.x = -Math.PI/2; ground.receiveShadow = true; g.add(ground);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(900, 300), new THREE.MeshStandardMaterial({color:0x1f5f7a, roughness:.15, metalness:.6}));
  water.rotation.x = -Math.PI/2; water.position.set(0, .05, -190); g.add(water);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(900, 14), new THREE.MeshStandardMaterial({color:0x2c2c30, roughness:.9}));
  road.rotation.x = -Math.PI/2; road.position.set(0, .06, 34); g.add(road);
  const bm = new THREE.MeshStandardMaterial({color:0xb8b2a8, roughness:.7});
  const bm2 = new THREE.MeshStandardMaterial({color:0x5d6f80, roughness:.2, metalness:.6});
  let s = 11;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 90; i++){
    const ang = rnd()*Math.PI*2, near = rnd() < .35; if (near && !withNear) continue; const dist = near ? 24 + rnd()*20 : 140 + rnd()*200;
    const x = Math.cos(ang)*dist, z = Math.sin(ang)*dist;
    if (z < -90) continue; if (Math.abs(z-34) < 10) continue;
    const h = near ? 4 + rnd()*14 : 10 + rnd()*rnd()*90, b = new THREE.Mesh(new THREE.BoxGeometry(8+rnd()*10, h, 8+rnd()*10), rnd() > .5 ? bm : bm2);
    b.position.set(x, h/2, z); b.castShadow = b.receiveShadow = true; g.add(b);
  }
  // palms
  const trunk = new THREE.MeshStandardMaterial({color:0x7a5a3a}), leaf = new THREE.MeshStandardMaterial({color:0x4f7a3a});
  for (let i = 0; i < 18; i++){ const p = new THREE.Group(); const t = new THREE.Mesh(new THREE.CylinderGeometry(.15,.25,5,5), trunk); t.position.y = 2.5; p.add(t);
    const l = new THREE.Mesh(new THREE.ConeGeometry(1.8, 1.2, 6), leaf); l.position.y = 5.2; p.add(l); p.position.set(-60 + i*7, 0, 26); g.add(p); }
  return g;
}

export function crane(){
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({color:0xf2b61d, roughness:.6});
  const mast = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), m); g.add(mast);
  const jib = new THREE.Mesh(new THREE.BoxGeometry(34, .7, .7), m); g.add(jib);
  const cw = new THREE.Mesh(new THREE.BoxGeometry(3, 1.6, 1.4), new THREE.MeshStandardMaterial({color:0x555555})); g.add(cw);
  const cable = new THREE.Mesh(new THREE.BoxGeometry(.06, 8, .06), new THREE.MeshBasicMaterial({color:0x222222})); g.add(cable);
  g.userData.setH = h => { mast.scale.y = h; mast.position.y = h/2; jib.position.set(8, h+.4, 0); cw.position.set(-7, h-.4, 0); cable.position.set(20, h-4, 0); };
  return g;
}
