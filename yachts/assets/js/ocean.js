// The stage every 3D scene uses: photographed HDRI skies, water with true mirror reflections, the Dubai skyline and the lights.
import * as THREE from '../vendor/three.module.min.js';
import { GLTFLoader } from '../vendor/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../vendor/libs/meshopt_decoder.module.js';
export { THREE };

const BASE = new URL('../', import.meta.url).href;
const V3 = THREE.Vector3;
// u,v = where the sun or moon sits in the photo. env = light level, sun = direct light, gain/tint = picture grading.
const SKY = {
  day: { u: 0.5947, v: 0.465, env: 1.15, sun: 3.1, sunC: [1, 0.96, 0.9], gain: 1.08, tint: [0.86, 0.98, 1.14], deep: [0.004, 0.055, 0.075], hor: [0.32, 0.35, 0.42], night: 0 },
  gold: { u: 0.6006, v: 0.93, env: 0.5, sun: 2.9, sunC: [1, 0.68, 0.4], gain: 1.02, tint: [1.08, 0.98, 0.9], deep: [0.012, 0.035, 0.05], hor: [0.42, 0.29, 0.2], night: 0.25 },
  dusk: { u: 0.6064, v: 0.88, env: 0.62, sun: 0.9, sunC: [1, 0.62, 0.55], gain: 0.8, tint: [1.02, 0.86, 1.02], deep: [0.006, 0.016, 0.034], hor: [0.17, 0.12, 0.17], night: 0.8 },
  night: { u: 0.6006, v: 0.85, env: 0.17, sun: 0.5, sunC: [0.6, 0.74, 1], gain: 0.2, tint: [0.55, 0.78, 1.25], deep: [0.002, 0.007, 0.018], hor: [0.012, 0.022, 0.045], night: 1 },
};
export const small = () => window.innerWidth < 760;
export function hasWebGL() { try { const c = document.createElement('canvas'); return !!(window.WebGL2RenderingContext && window.DecompressionStream && c.getContext('webgl2')); } catch (e) { return false; } }

// ---------- files, each loaded once and only when needed
const texLoader = new THREE.TextureLoader();
const cache = new Map();
const grab = (url, priority = 'auto') => fetch(url, { priority }).then((r) => { if (!r.ok) throw new Error(url); return r; });
const unpack = async (url, priority) => new Response((await grab(url, priority)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
export const mark = (n) => { if (!performance.getEntriesByName(n).length) performance.mark(n); };
// picture decoded away from the main thread, so the page does not freeze
async function picture(url) {
  try {
    const b = await createImageBitmap(await (await grab(url)).blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const t = new THREE.Texture(b); t.flipY = false; t.needsUpdate = true; return t;
  } catch (e) { return texLoader.loadAsync(url); }
}
const once = (k, f) => { if (!cache.has(k)) cache.set(k, f().catch((e) => { cache.delete(k); throw e; })); return cache.get(k); };
export function tex(file, { srgb = false, repeat = true } = {}) {
  return once('t:' + file, () => picture(BASE + file).then((t) => { if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }));
}
const gltf = new GLTFLoader(); gltf.setMeshoptDecoder(MeshoptDecoder);
// .glbz = a packed .glb
export const glbScene = (name, priority) => once('m:' + name, () => unpack(`${BASE}models/${name}.glbz`, priority).then((b) => gltf.parseAsync(b, BASE + 'models/')).then((g) => g.scene));
function skyFiles(k) {
  return once('s:' + k, async () => {
    const [img, buf] = await Promise.all([picture(`${BASE}sky/${k}.webp`), unpack(`${BASE}sky/${k}.sky`)]);
    img.wrapS = THREE.RepeatWrapping; img.wrapT = THREE.ClampToEdgeWrapping; img.minFilter = THREE.LinearFilter; img.generateMipmaps = false;
    // stored colour by colour, each value as the difference to the pixel before (see tools/pack_skies.py)
    const s = new Uint8Array(buf), n = s.length / 4, d = new Uint16Array(n * 4), h = THREE.DataUtils.toHalfFloat;
    for (let i = 0; i < s.length; i++) if (i % 512) s[i] += s[i - 1];
    for (let i = 0; i < n; i++) { const e = s[i + n * 3], f = e ? Math.pow(2, e - 128) / 255 : 0; for (let c = 0; c < 3; c++) d[i * 4 + c] = h(Math.min(90, s[i + n * c] * f)); d[i * 4 + 3] = 15360; }
    const env = new THREE.DataTexture(d, 512, 128, THREE.RGBAFormat, THREE.HalfFloatType); env.magFilter = env.minFilter = THREE.LinearFilter; env.wrapS = THREE.RepeatWrapping; env.needsUpdate = true;
    return { img, env };
  });
}

// ---------- shared shader pieces
const SKYFN = `
  uniform sampler2D uA; uniform sampler2D uB; uniform float uMix; uniform float uRot; uniform vec3 uTintA; uniform vec3 uTintB;
  uniform float uStudio; uniform vec3 uGlow; uniform float uGlowAz;
  vec3 lin(vec3 c){ return pow(max(c,0.), vec3(2.2)); }
  vec3 skyCol(vec3 d){
    float el = asin(clamp(d.y,-1.,1.))/1.5707963;
    float u = atan(d.z,d.x)/6.2831853+.5+uRot;
    vec2 uv = vec2(u, clamp(el,.004,.998));
    vec3 c = mix(lin(textureLod(uA,uv,0.).rgb)*uTintA, lin(textureLod(uB,uv,0.).rgb)*uTintB, uMix);
    if(uStudio>.001){
      float az = atan(d.z,d.x)-uGlowAz; az = atan(sin(az),cos(az));
      float g = exp(-(az*az)*1.5-pow(max(el,0.)-.02,2.)*9.);
      float g2 = exp(-(az*az)*7.-pow(max(el,0.)-.01,2.)*70.);
      vec3 s = uGlow*(.012+.42*g+.75*g2)+vec3(.0015,.002,.004);
      c = mix(c,s,uStudio);
    }
    return c;
  }`;
const WATER_V = `
  uniform mat4 uTexM; varying vec3 vW; varying vec4 vR;
  void main(){ vec4 w = modelMatrix*vec4(position,1.); vW=w.xyz; vR=uTexM*w; gl_Position=projectionMatrix*viewMatrix*w; }`;
const WATER_F = `
  uniform sampler2D uN; uniform sampler2D uRefl; uniform float uT; uniform float uCalm; uniform float uUseRefl; uniform float uAlpha;
  uniform vec3 uSun; uniform vec3 uSunC; uniform vec3 uDeep; uniform vec4 uBoat; uniform vec2 uBoatSize; uniform float uWake; uniform vec3 uUnder; uniform vec2 uOff;
  varying vec3 vW; varying vec4 vR;
  ${SKYFN}
  uniform float uExp;
  vec3 unS(vec3 c){ c=max(c,0.); return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,step(c,vec3(.04045))); }
  // the film look (ACES) backwards
  vec3 unTone(vec3 c){ c=inverse(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602))*min(c,vec3(.985)); c=clamp(c,0.,.985);
    vec3 A=1.-.983729*c, B=.0245786-.432951*c, C=-.000090537-.238081*c; c=(-B+sqrt(max(B*B-4.*A*C,0.)))/(2.*A);
    return max(inverse(mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777))*c,0.)/uExp; }
  vec4 noise(vec2 q0, float k){ vec2 p=(q0+uOff)*k;
    vec2 a=p/103.+vec2(uT/17.,uT/29.), b=p/107.-vec2(uT/-19.,uT/31.), c=p/vec2(8907.,9803.)+vec2(uT/101.,uT/97.), d=p/vec2(1091.,1027.)-vec2(uT/109.,uT/-113.);
    return (texture2D(uN,a)+texture2D(uN,b)+texture2D(uN,c)+texture2D(uN,d))*.5-1.;
  }
  void main(){
    vec2 rel=vW.xz-uBoat.xy; vec2 f=uBoat.zw; float lx=dot(rel,f), lz=dot(rel,vec2(-f.y,f.x));
    float hl=uBoatSize.x*.5, hb=uBoatSize.y*.5;
    vec3 toC=cameraPosition-vW; float dist=length(toC); vec3 V=toC/dist;
    vec4 n1=noise(vW.xz,9.), n2=noise(vW.xz+31.,2.3);
    vec2 slope=(n1.xy*.75+n2.xy*.85)*uCalm;
    slope*=1./(1.+dist*.0011);
    // waves thrown by the moving yacht
    float back=max(0.,-(lx-hl*.55)), arm=abs(lz)-(hb*.82+back*.24);
    float wk=0.;
    if(uWake>.01){
      float w=smoothstep(0.,hl*.35,back)*exp(-back/(uBoatSize.x*2.6));
      slope+=vec2(-f.y,f.x)*sign(lz)*exp(-arm*arm/(1.4+back*.12))*w*.5*uWake;
      wk=w;
    }
    vec3 N=normalize(vec3(slope.x,1.,slope.y));
    float nv=max(dot(N,V),0.); float F=.022+.978*pow(1.-nv,5.);
    vec3 R=reflect(-V,N); R.y=abs(R.y);
    vec3 refl;
    if(uUseRefl>.5){ vec2 uv=vR.xy/vR.w+slope*vec2(.09,.13)*(.35+.65/(1.+dist*.004)); vec4 rc=texture2D(uRefl,clamp(uv,.002,.998)); refl=unS(rc.rgb); refl=mix(refl,unTone(refl),clamp(rc.a,0.,1.)); refl=min(refl,vec3(2.2)); }
    else refl=skyCol(R);
    vec3 dp=mix(uDeep,uGlow*.02,uStudio); vec3 body=dp*(.75+.8*max(dot(N,uSun),0.))+dp*vec3(.5,1.5,1.4)*pow(max(0.,dot(V,-uSun)*.5+.5),3.)*max(slope.x+slope.y,0.);
    vec3 col=mix(body,refl,F*(1.-.12*uStudio));
    vec3 H=normalize(uSun+V); float sp=pow(max(dot(N,H),0.),420.)*2.2+pow(max(dot(N,H),0.),60.)*.05;
    col+=uSunC*sp*(1.-uStudio);
    // foam
    float fn=texture2D(uN,(vW.xz+uOff)*.045+uT*.008).r*.55+texture2D(uN,(vW.xz+uOff)*.17-uT*.015).g*.65; float ff=texture2D(uN,(vW.xz+uOff)*.021).b;
    float foam=0.;
    if(uWake>.01){
      float sternD=-(lx+hl*.9);
      float sd=max(sternD,0.); float tw=hb*.62+sd*.085; float tail=smoothstep(-1.,2.,sternD)*exp(-sd/(uBoatSize.x*.85))*exp(-pow((lz+(ff-.5)*sd*.1)/tw,2.)*1.5)*(.72+.45*smoothstep(.25,.8,abs(lz)/tw));
      float arms=exp(-pow(arm+(fn-.6)*back*.09,2.)/(.25+back*.09))*wk*.72*exp(-back/(uBoatSize.x*.9));
      float t=clamp((lx+hl)/(2.*hl),0.,1.); float prof=hb*.93*(1.-pow(t,3.2)); float side=exp(-pow((abs(lz)-prof)/.55,2.))*step(-hl,lx)*step(lx,hl*.94)*.65;
      foam=(tail*1.1+arms+side)*uWake; foam=smoothstep(.4,1.,foam*(.2+fn*1.35));
    }
    vec3 up=skyCol(vec3(0.,1.,0.)); vec3 fc=vec3(.93,.97,1.)*(.22*uSunC+vec3(.03)+mix(vec3(dot(up,vec3(.33))),up,.35)*.85);
    col=mix(col,fc,foam*.88);
    // underwater hull lights
    float t2=clamp((lx+hl)/(2.*hl),0.,1.); float ed=abs(lz)-hb*.9*(1.-pow(t2,3.2)); float ends=max(abs(lx)-hl,0.);
    float halo=exp(-(max(ed,0.)+ends)*.42)*(.7+.5*fn); col+=uUnder*halo*(1.-foam*.4);
    // fade into the photographed horizon
    float fog=1.-exp(-pow(dist/3600.,1.6));
    col=mix(col,skyCol(normalize(vec3(-V.x,.012,-V.z))),fog);
    gl_FragColor=vec4(col,uAlpha);
    #include <colorspace_fragment>
  }`;

function skyUniforms() {
  return { uA: { value: null }, uB: { value: null }, uMix: { value: 0 }, uRot: { value: 0 }, uTintA: { value: new V3(1, 1, 1) }, uTintB: { value: new V3(1, 1, 1) }, uStudio: { value: 0 }, uGlow: { value: new THREE.Color(0.2, 0.3, 0.6) }, uGlowAz: { value: -Math.PI / 2 } };
}

export function makeRenderer(canvas, { keep = false, maxDpr, clip = false } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: keep });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr || (small() ? 1.6 : 1.75)));
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.localClippingEnabled = clip;
  r.debug.checkShaderErrors = !!window.LZ_DEBUG; // asking for errors makes the page wait
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  return r;
}

export async function createStage(renderer, { reflect = true, reflScale, prepare = [], lamps = null } = {}) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, 1, 0.3, 14000);
  const S = skyUniforms();
  const skyA = { value: 1 };
  const domeMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, toneMapped: false, uniforms: Object.assign({ uSkyA: skyA }, S), vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }', blending: THREE.NoBlending, fragmentShader: `varying vec3 vD; uniform float uSkyA; ${SKYFN} void main(){ vec3 d=normalize(vD); d.y=max(d.y,.0); gl_FragColor=vec4(skyCol(d),uSkyA);
  #include <colorspace_fragment>
  }` });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), domeMat); dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome);

  // light box used to build reflections on paint and glass
  const envS = { eA: { value: null }, eB: { value: null }, uMix: S.uMix, uRot: S.uRot, uGA: { value: new V3() }, uGB: { value: new V3() }, uDeep: { value: new V3() }, uStudio: S.uStudio, uGlow: S.uGlow };
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(5, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, toneMapped: false, uniforms: envS, vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `
    varying vec3 vD; uniform sampler2D eA; uniform sampler2D eB; uniform float uMix; uniform float uRot; uniform vec3 uGA; uniform vec3 uGB; uniform vec3 uDeep; uniform float uStudio; uniform vec3 uGlow;
    float box(vec2 p, vec2 c, vec2 h, float s){ vec2 q=abs(p-c)-h; return smoothstep(s,0.,max(q.x,q.y)); }
    void main(){ vec3 d=normalize(vD); float el=asin(clamp(d.y,-1.,1.))/1.5707963; float u=atan(d.z,d.x)/6.2831853+.5+uRot; vec2 uv=vec2(u,1.-clamp(abs(el),.004,.996));
      vec3 c=mix(texture2D(eA,uv).rgb*uGA,texture2D(eB,uv).rgb*uGB,uMix); if(el<0.) c=mix(c*.3,uDeep*1.4,smoothstep(0.,-.35,el));
      if(uStudio>.001){ float az=atan(d.z,d.x); vec3 s=vec3(.012)+uGlow*.12*smoothstep(-.4,.6,el);
        s+=vec3(5.2,5.,4.7)*box(vec2(d.x,d.z),vec2(0.,.1),vec2(.72,.1),.05)*step(.2,d.y);
        s+=vec3(3.2,3.2,3.4)*box(vec2(az,el),vec2(2.35,.26),vec2(.16,.2),.07); s+=vec3(2.6,2.6,2.8)*box(vec2(az,el),vec2(.75,.24),vec2(.12,.2),.07);
        s+=uGlow*5.*box(vec2(az,el),vec2(-1.57,.12),vec2(1.3,.09),.12); if(el<0.) s*=.35; c=mix(c,s,uStudio); }
      gl_FragColor=vec4(c,1.); }` })));
  const pmrem = new THREE.PMREMGenerator(renderer); let envRT = null;
  function bakeEnv() { const n = pmrem.fromScene(envScene, 0, 0.1, 20); if (envRT) envRT.dispose(); envRT = n; scene.environment = n.texture; }

  const sun = new THREE.DirectionalLight('#fff', 1); sun.castShadow = true; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; sun.shadow.mapSize.set(small() ? 1024 : 2048, small() ? 1024 : 2048);
  scene.add(sun, sun.target); scene.fog = new THREE.Fog('#8899aa', 60, 9000);

  // water
  const useRefl = reflect;
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 0 });
  // The mirror picture is drawn with the same finished colours as the screen, so every shader is built once and not twice (a first visit waits for
  // each of them). The water turns those colours back into light, see unTone. The sky is not graded, it marks itself with alpha 0.
  rt.isXRRenderTarget = true; rt.texture.colorSpace = THREE.SRGBColorSpace;
  const texM = new THREE.Matrix4();
  const W = Object.assign({ uN: { value: null }, uRefl: { value: rt.texture }, uTexM: { value: texM }, uT: { value: 0 }, uCalm: { value: 0.16 }, uUseRefl: { value: useRefl ? 1 : 0 }, uAlpha: { value: 1 }, uSun: { value: new V3(0, 1, 0) }, uSunC: { value: new V3() }, uDeep: envS.uDeep, uBoat: { value: new THREE.Vector4(0, 0, 1, 0) }, uBoatSize: { value: new THREE.Vector2(30, 7) }, uWake: { value: 0 }, uUnder: { value: new V3() }, uOff: { value: new THREE.Vector2() }, uExp: { value: 1 } }, S);
  const water = new THREE.Mesh(new THREE.CircleGeometry(12000, 64).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: W, vertexShader: WATER_V, fragmentShader: WATER_F, toneMapped: false, transparent: true }));
  water.frustumCulled = false; scene.add(water);

  const mirror = new THREE.PerspectiveCamera(), plane = new THREE.Plane(), nrm = new V3(0, 1, 0), clipP = new THREE.Vector4(), q4 = new THREE.Vector4(), tgt = new V3(), look = new V3();
  function reflectPass() {
    const y = water.position.y;
    camera.updateMatrixWorld(); mirror.near = camera.near; mirror.far = camera.far;
    mirror.position.copy(camera.position); mirror.position.y = 2 * y - mirror.position.y;
    look.set(0, 0, -1).transformDirection(camera.matrixWorld).add(camera.position); tgt.copy(look); tgt.y = 2 * y - tgt.y;
    mirror.up.set(0, 1, 0).applyQuaternion(camera.quaternion); mirror.up.y *= -1; mirror.up.multiplyScalar(-1); mirror.lookAt(tgt); mirror.updateMatrixWorld();
    mirror.projectionMatrix.copy(camera.projectionMatrix); mirror.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    texM.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse);
    plane.setFromNormalAndCoplanarPoint(nrm, tgt.set(0, y - 0.05, 0)).applyMatrix4(mirror.matrixWorldInverse);
    clipP.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const m = mirror.projectionMatrix, e = m.elements;
    q4.set((Math.sign(clipP.x) + e[8]) / e[0], (Math.sign(clipP.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); clipP.multiplyScalar(2 / clipP.dot(q4));
    e[2] = clipP.x; e[6] = clipP.y; e[10] = clipP.z + 1; e[14] = clipP.w;
    const old = renderer.getRenderTarget(); water.visible = false; skyA.value = 0; W.uExp.value = renderer.toneMappingExposure / 0.6; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, mirror); renderer.setRenderTarget(old); water.visible = true; skyA.value = 1;
  }

  const st = { a: 'day', b: 'day', mix: 0, rot: 0, studio: 0, night: 0, sunDir: new V3(0, 1, 0), key: '' };
  const dirOf = (k, rot) => { const s = SKY[k], az = (s.u - 0.5 - rot) * Math.PI * 2, el = Math.max(0.05, (1 - s.v) * Math.PI / 2); return new V3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)); };
  const L3 = (o, a, b, m) => o.set(a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m, a[2] + (b[2] - a[2]) * m);
  const nightHooks = []; let bakedMix = -9;
  const api = {
    scene, camera, renderer, S, W, water, sun, st, small: small(),
    async preload(...ks) { await Promise.all(ks.map(skyFiles)); },
    // time: 0 day, 1 golden hour, 2 dusk, 3 night. sunAz puts the sun at a chosen compass angle.
    async setSky(a, b = a, mix = 0, sunAz = null) {
      const [fa, fb] = await Promise.all([skyFiles(a), skyFiles(b)]); api.applySky(a, b, mix, sunAz, fa, fb);
    },
    applySky(a, b, mix, sunAz, fa, fb) {
      const A = SKY[a], B = SKY[b], rot = sunAz == null ? 0 : (A.u + (B.u - A.u) * mix) - 0.5 - sunAz / (Math.PI * 2);
      Object.assign(st, { a, b, mix, rot }); S.uA.value = fa.img; S.uB.value = fb.img; envS.eA.value = fa.env; envS.eB.value = fb.env; S.uMix.value = mix; S.uRot.value = rot;
      S.uTintA.value.fromArray(A.tint).multiplyScalar(A.gain); S.uTintB.value.fromArray(B.tint).multiplyScalar(B.gain);
      envS.uGA.value.setScalar(A.env); envS.uGB.value.setScalar(B.env); L3(envS.uDeep.value, A.deep, B.deep, mix);
      st.sunDir.copy(dirOf(a, rot)).lerp(dirOf(b, rot), mix).normalize(); const c = L3(new V3(), A.sunC, B.sunC, mix), i = A.sun + (B.sun - A.sun) * mix;
      sun.color.setRGB(c.x, c.y, c.z); sun.intensity = st.sunI = i; W.uSun.value.copy(st.sunDir); W.uSunC.value.copy(c).multiplyScalar(i * 0.55);
      const h = L3(new V3(), A.hor, B.hor, mix); scene.fog.color.setRGB(h.x * (1 - st.studio), h.y * (1 - st.studio), h.z * (1 - st.studio));
      api.setNight(A.night + (B.night - A.night) * mix);
      const key = [a, b, rot.toFixed(1), st.studio.toFixed(1), S.uGlow.value.getHexString()].join(); if (key !== st.key || Math.abs(mix - bakedMix) > 0.09 || ((mix === 0 || mix === 1) && mix !== bakedMix)) { st.key = key; bakedMix = mix; bakeEnv(); }
    },
    ready: (k) => cache.has('s:' + k),
    setNight(n) { st.night = n; nightHooks.forEach((f) => f(n)); },
    onNight(f) { nightHooks.push(f); f(st.night); },
    studio(on, glow, az) { st.studio = on; S.uStudio.value = on; if (glow) S.uGlow.value.set(glow); if (az != null) S.uGlowAz.value = az; },
    // shadows for one object that stands still relative to the light
    shadow(target, size) { const c = sun.shadow.camera; c.left = c.bottom = -size * 0.62; c.right = c.top = size * 0.62; c.near = 1; c.far = size * 4; c.updateProjectionMatrix(); sun.target.position.copy(target); sun.position.copy(target).addScaledVector(st.sunDir, size * 2); sun.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; },
    resize(w, h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); const s = (reflScale || (small() ? 0.4 : 0.5)) * renderer.getPixelRatio(); rt.setSize(Math.max(2, w * s | 0), Math.max(2, h * s | 0)); },
    // get everything about an object ready before it is shown: shaders built in the background, pictures sent to the graphics chip one per frame
    async warm(o) {
      const list = new Set(); o.traverse((m) => { if (m.material) for (const v of Object.values(m.material)) if (v && v.isTexture && v.image) list.add(v); });
      const job = renderer.compileAsync(o, camera, scene);
      for (const x of list) { renderer.initTexture(x); if (list.size > 2) await new Promise((r) => setTimeout(r)); }
      await job; return o;
    },
    render(t) { api.t = W.uT.value = t; water.position.x = camera.position.x; water.position.z = camera.position.z; if (W.uUseRefl.value > 0.5 && camera.position.y > water.position.y) reflectPass(); renderer.render(scene, camera); },
  };
  // shaders do not need the files: build the ones we know now, while the files are still on their way
  const seed = new THREE.Group(), tiny = new THREE.PlaneGeometry(0.01, 0.01), old = renderer.getRenderTarget(), plain = new THREE.WebGLRenderTarget(1, 1);
  // every light bake makes this small shader and throws it away. Holding a twin keeps it built, or each bake while scrolling would pause the page.
  const twin = new THREE.Mesh(tiny, new THREE.MeshBasicMaterial({ name: 'PMREM.Background', side: THREE.BackSide, depthWrite: false, depthTest: false }));
  renderer.setRenderTarget(plain); renderer.compile(twin, camera); renderer.setRenderTarget(old); api.twin = twin;
  bakeEnv();
  // the same number layout as the packed models (whole numbers, not floats), or the graphics chip prepares them again when a real one arrives
  const like = (n, uv) => { const g = new THREE.BufferGeometry(), at = (A, size, step, v) => new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new A(v), step), size, 0, true); g.setAttribute('position', at(Int16Array, 3, 4, [0, 0, 0, 0, 99, 0, 0, 0, 0, 99, 0, 0])); if (n) g.setAttribute('normal', at(Int8Array, 3, 4, [0, 0, 127, 0, 0, 0, 127, 0, 0, 0, 127, 0])); if (uv) g.setAttribute('uv', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Float32Array(6), 2), 2, 0)); g.setIndex(new THREE.BufferAttribute(new Uint16Array([0, 1, 2]), 1)); return g; };
  for (const m of prepare) seed.add(new THREE.Mesh(like(!m.flatShading, !!m.map), m)); if (lamps) scene.add(...lamps);
  api.early = Promise.all([api.warm(scene), api.warm(seed)]);
  // the shadow shader, built the way the shadow pass asks for it (no fog)
  const fog = scene.fog; scene.fog = null; renderer.setRenderTarget(plain); renderer.compile(new THREE.Mesh(tiny, new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide })), camera, scene); renderer.setRenderTarget(old); scene.fog = fog;
  // draw each of them once, too small to see, while the still picture is on top: the graphics chip finishes its part at the first draw
  // resolves when the graphics chip has finished everything it was given
  api.settled = async () => { const gl = renderer.getContext(), f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); for (let i = 0; i < 250 && gl.clientWaitSync(f, 0, 0) === gl.TIMEOUT_EXPIRED; i++) await new Promise((r) => setTimeout(r, 12)); gl.deleteSync(f); };
  // for an object that joins a running scene: draw its parts one by one, too small to see, so its first real view costs nothing
  api.ease = async (o) => {
    const all = []; o.traverse((m) => { if (m.isMesh) all.push(m); }); if (!all.length) return o;
    const rest = async () => { await api.settled(); await new Promise((r) => requestAnimationFrame(r)); };
    const g = new THREE.Group(), keep = all.map((m) => m.frustumCulled); g.scale.setScalar(1e-5); all.forEach((m) => { m.visible = m.frustumCulled = false; }); g.add(o); scene.add(g);
    for (const m of all) { await api.warm(m); await rest();
      // the mirror and the screen each need their own preparation: one per frame
      for (const pass of [reflectPass, () => renderer.render(scene, camera)]) { m.visible = true; g.position.copy(camera.position); pass(); m.visible = false; await rest(); } }
    all.forEach((m, i) => { m.visible = true; m.frustumCulled = keep[i]; }); g.remove(o); scene.remove(g); return o;
  };
  const touch = () => { seed.children.forEach((m) => { m.frustumCulled = false; m.castShadow = m.receiveShadow = true; }); seed.position.copy(camera.position); seed.scale.setScalar(1e-4); scene.add(seed); renderer.shadowMap.needsUpdate = true; api.render(0); scene.remove(seed); renderer.shadowMap.needsUpdate = true; };
  api.early = api.early.then(touch).then(api.settled); api.early.catch(() => 0);
  W.uN.value = await tex('tex/waternormals.webp');
  return api;
}

// ---------- yachts
// g: names of the glass parts that light up at night. px: use dark pixels of the paint texture instead.
const ROOMS = `float rs=vLp.x+vLp.z; float rid=floor(rs/2.6); float rr=fract(sin(rid*12.9898+floor(vLp.y/2.7)*78.233)*43758.5453); float rf=fract(rs/2.6);
  float rooms=(.12+.75*rr)*smoothstep(0.,.035,rf)*smoothstep(1.,.965,rf)*(.55+.6*fract(vLp.y/2.7)); rooms*=.8+.2*sin(rs*7.+rr*9.);
`;
const litGlass = (m, u) => {
  m.onBeforeCompile = (s) => { s.uniforms.uNightL = u; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp=(modelMatrix*vec4(position,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp; uniform float uNightL;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + ROOMS + 'totalEmissiveRadiance+=vec3(1.,.6,.29)*rooms*uNightL;'); };
};
const GLASS = { 'sultana-164': /Glass_Black/, 'falak-95': /windows/, 'aurelia-130': 'px', 'rimal-85': /Material_29|Custom_1/, 'mahara-60': /none/, 'dana-55': /vetri/, 'layali-75': /BlackGlass/ };
const RAISE = { 'najma-52': 0.38 };
export async function loadYacht(id) {
  const src = await glbScene(id);
  const g = src.clone(true), mats = new Map(), lit = [];
  g.traverse((o) => {
    if (!o.isMesh) return; o.castShadow = o.receiveShadow = true;
    if (!mats.has(o.material)) {
      const m = o.material.clone(), n = m.name || ''; mats.set(o.material, m); m.envMapIntensity = 1; m.side = THREE.DoubleSide; m.shadowSide = THREE.DoubleSide;
      if (m.transparent) { m.depthWrite = false; m.forceSinglePass = true; }
      if (id === 'sirocco-62' && n === 'lambert1') { m.color.set('#06141f'); m.emissive.set('#1d6fa8'); m.emissiveIntensity = 0.35; m.roughness = 0.1; }
      const glass = GLASS[id];
      if (glass === 'px') {
        m.userData.uN = { value: 0 }; const u = m.userData.uN; lit.push((k) => { u.value = k; });
        m.onBeforeCompile = (s) => { s.uniforms.uNightL = u; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp=(modelMatrix*vec4(position,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp; uniform float uNightL;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + ROOMS + 'totalEmissiveRadiance+=vec3(1.,.6,.29)*dk*rooms*uNightL*1.3; roughnessFactor=mix(roughnessFactor,.07,dk);').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nfloat gl=dot(diffuseColor.rgb,vec3(.3333)); float gs=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)); float dk=step(gs,.02)*smoothstep(.04,.05,gl)*(1.-smoothstep(.16,.19,gl))*mix(.25,1.,smoothstep(.085,.105,gl)); diffuseColor.rgb*=mix(1.,.16,step(.05,dk));'); };
      } else if (glass && glass.test(n)) { m.roughness = 0.06; m.metalness = 0.2; const u = { value: 0 }; lit.push((k) => { u.value = k; }); litGlass(m, u); }
    }
    o.material = mats.get(o.material);
  });
  const out = new THREE.Group(); g.position.y = RAISE[id] || 0; out.add(g);
  out.userData.setNight = (k) => lit.forEach((f) => f(k * k)); out.userData.mats = [...mats.values()];
  return out;
}

// ---------- Dubai skyline: real towers, windows lit by the shader
const cityMats = [];
export function cityMaterial(fade) {
  if (cityMats[+!!fade]) return cityMats[+!!fade];
  const u = { value: 0 };
  const m = new THREE.MeshStandardMaterial({ color: '#7d8996', roughness: 0.28, metalness: 0.45, flatShading: true, transparent: !!fade });
  m.onBeforeCompile = (s) => {
    s.uniforms.uNightC = u;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCp=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vCp; uniform float uNightC; float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 cn=normalize(cross(dFdx(vCp),dFdy(vCp))); if(dot(cn,cameraPosition-vCp)<0.) cn=-cn; float wall=1.-smoothstep(.3,.6,abs(cn.y)); float su=dot(vCp,normalize(vec3(-cn.z,0.,cn.x)+1e-4)); vec2 cell=vec2(su/6.,vCp.y/7.); vec2 fw=fwidth(cell)+1e-4; vec2 fr=fract(cell);
      float win=smoothstep(.1,.1+fw.x,fr.x)*smoothstep(.92,.92-fw.x,fr.x)*smoothstep(.24,.24+fw.y,fr.y)*smoothstep(.9,.9-fw.y,fr.y); win=mix(win,.5,clamp(max(fw.x,fw.y)*1.1-.2,0.,1.))*wall;
      diffuseColor.rgb*=mix(1.,.42,win);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      vec2 id=floor(cell); float r=h21(id+floor(cn.xz*7.)); float lit=step(1.-.34*uNightC*uNightC,r); vec3 lc=mix(vec3(1.,.7,.4),vec3(.75,.88,1.),step(.62,h21(id+9.))); totalEmissiveRadiance+=lc*win*lit*uNightC*(.25+.8*h21(id+3.));
      totalEmissiveRadiance+=vec3(1.,.72,.42)*uNightC*.05*exp(-vCp.y/90.)*wall; totalEmissiveRadiance+=vec3(.8,.9,1.)*uNightC*smoothstep(560.,840.,vCp.y)*.5;`);
  };
  m.userData.u = u; return (cityMats[+!!fade] = m);
}
export async function loadCity(fade) {
  const src = await glbScene('city', 'low'), g = src.clone(true), m = cityMaterial(fade), u = m.userData.u;
  g.traverse((o) => { if (o.isMesh) { o.material = m; o.castShadow = o.receiveShadow = false; } });
  const grp = new THREE.Group(); g.position.y = -14; grp.add(g);
  const land = new THREE.Mesh(new THREE.BoxGeometry(9000, 7, 2600), new THREE.MeshStandardMaterial({ color: '#4d463b', roughness: 1, transparent: !!fade })); land.position.set(0, 1, 0); grp.add(land);
  grp.userData.setNight = (k) => { u.value = k; }; grp.userData.fade = (k) => { m.opacity = land.material.opacity = k; };
  return grp;
}
// gentle sea motion for a yacht: height, pitch, roll
export function bob(t, k = 1, L = 30) { const s = 1 / Math.sqrt(L / 18); return { y: (Math.sin(t * 0.9 * s) * 0.11 + Math.sin(t * 0.53 * s + 1.7) * 0.09) * k, p: (Math.sin(t * 0.7 * s + 0.6) * 0.008 + Math.sin(t * 0.41 * s) * 0.005) * k, r: (Math.sin(t * 0.83 * s + 2.1) * 0.012 + Math.sin(t * 0.37 * s) * 0.008) * k }; }
