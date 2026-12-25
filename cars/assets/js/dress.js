// Gives every licensed car model the same showroom finish: real paint with a
// clear coat, dark glass, rubber tyres and lamps that can be switched on.
// Shared by the live viewer (car3d.js) and the film renderer (tools/film/).
export const PAINTS = [
  { id: 'ember', hex: '#c8210c', metal: 0.35, rough: 0.34 }, { id: 'obsidian', hex: '#060608', metal: 0.4, rough: 0.28 },
  { id: 'pearl', hex: '#e6e3dc', metal: 0.05, rough: 0.35 }, { id: 'liquid', hex: '#8d9298', metal: 0.9, rough: 0.3 },
  { id: 'gulf', hex: '#0b2a5e', metal: 0.5, rough: 0.32 }, { id: 'racing', hex: '#0c4229', metal: 0.5, rough: 0.32 },
  { id: 'dune', hex: '#a07c48', metal: 0.8, rough: 0.34 }, { id: 'saffron', hex: '#e89a00', metal: 0.2, rough: 0.35 },
  { id: 'amethyst', hex: '#2c1048', metal: 0.7, rough: 0.34 }, { id: 'storm', hex: '#33393f', metal: 0.3, rough: 0.55, satin: 1 },
  { id: 'amber', hex: '#e2560a', metal: 0.35, rough: 0.32 }
];
export const RIMS = { silver: '#c9ccd1', shadow: '#35363b', bronze: '#7d5a30' };
// Material names inside each model file.
export const CARS3D = {
  aventador: { tyre: ['Pneu'], rim: ['jante'], own: 'shadow', cal: ['etrier'] },
  veneno: { tyre: ['TYRE'], rim: ['rims'], own: 'shadow', cal: ['brake_disc_plastic'], fix: { diffuse_black: { r: 0.6 } } },
  huracan: { tyre: ['lambert14SG'], rim: [], own: '', cal: [], glass: ['GLASS'], fix: { lambert11SG: { c: '#0b0b0d', m: 0.6, r: 0.4 } } },
  urus: { tyre: ['Material.004', 'Material.001'], rim: ['Material.003', 'Material.025'], own: 'silver', cal: ['BreaksRedPaint'], glass: ['Vitres'], fix: { Fond: { c: '#050506', m: 0.2, r: 0.6 } } },
  ghost: { tyre: ['wheel_rubber_shad'], rim: ['rim_shad'], own: 'silver', cal: [], fix: { ext_chrome_shad: { c: '#c5c9ce', m: 1, r: 0.08 }, headlight_beam_shad: { e: '#dfe9ff' } } },
  db4: { tyre: ['Black_Rubber'], rim: ['Metal_For_Wheels'], own: 'silver', cal: [] },
  turbos: { tyre: ['Material.036'], rim: ['Material.029'], own: 'silver', cal: ['Material.030'] },
  p930: { tyre: ['930_tire'], rim: [], own: '', cal: [], fix: { '930_plastics': { o: 1 } } },
  amggt: { tyre: ['Material.023'], rim: ['Material.009'], own: 'silver', cal: ['Material.012'], glass: ['Material'], fix: { 'Material.004': { c: '#101013', m: 0, r: 0.6 }, 'Material.006': { c: '#0c0c0e', m: 0.6, r: 0.35 } } },
  slr: { tyre: ['TYRE'], rim: ['tyre_rin'], own: 'silver', cal: [] },
  r8: { tyre: ['Material.002'], rim: ['tyre_rin'], own: 'silver', cal: [], fix: { 'Material.008': { c: '#0a0a0c', m: 0.5, r: 0.3 } } },
  roadster: { tyre: ['Thread', 'Sidewall'], rim: ['Rims'], own: 'shadow', cal: ['calipers'], fix: { interior: { c: '#1a1a1c', m: 0, r: 0.7 }, seats: { c: '#d9d5cc', m: 0, r: 0.7 }, 'Metal_-_Black_rough': { c: '#08080a', m: 0.6, r: 0.4 } } }
};
const base = (n) => n.replace(/_\d+$/, '');
export function paintOf(id) { return PAINTS.find((p) => p.id === id) || PAINTS[0]; }
export function dress(THREE, root, id) {
  const C = CARS3D[id] || {}, seen = new Map(), out = { paint: null, accent: null, rims: [], cals: [], lamps: [], wheels: [], meshes: [] };
  const has = (l, n) => l && l.includes(n);
  root.traverse((o) => {
    if (/^wheel_/.test(o.name) && !o.userData.w) { o.userData.w = 1; out.wheels.push(o); }
    if (!o.isMesh) return; out.meshes.push(o);
    const s = o.material; if (seen.has(s)) { o.material = seen.get(s); return; }
    const n = s.name; let m = s;
    if (n === 'PAINT' || n === 'ACCENT') {
      m = new THREE.MeshPhysicalMaterial({ color: s.color, metalness: 0.4, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.03, side: THREE.DoubleSide });
      if (n === 'PAINT') out.paint = m; else { out.accent = m; m.color.set('#8d9298'); m.metalness = 0.9; }
    } else if (has(C.tyre, n)) {
      m = new THREE.MeshStandardMaterial({ color: '#0c0c0d', metalness: 0, roughness: 0.88, normalMap: s.normalMap || null });
    } else if (has(C.rim, n)) { m = new THREE.MeshStandardMaterial({ color: s.color, map: s.map, metalness: 1, roughness: 0.24 }); out.rims.push(m); if (C.own) m.color.set(RIMS[C.own]); m.map = null; }
    else if (has(C.cal, n)) { m = new THREE.MeshPhysicalMaterial({ color: s.color, metalness: 0.2, roughness: 0.4, clearcoat: 1 }); out.cals.push(m); }
    else if (has(C.glass, n) || (s.transparent && !s.map && /glass|vitre|windshield|^Material\.0(26|19|22|11)$/i.test(n) && !/red|tail|brake|back|light|phare|bump/i.test(n))) {
      m = new THREE.MeshPhysicalMaterial({ color: '#06070a', metalness: 0, roughness: 0.02, transparent: true, opacity: 0.62, clearcoat: 1, clearcoatRoughness: 0, ior: 1.5, side: THREE.FrontSide });
    } else {
      const f = C.fix && C.fix[n];
      if (f) { if (f.c) { s.color.set(f.c); s.map = null; s.metalnessMap = s.roughnessMap = null; } if (f.m != null) s.metalness = f.m; if (f.r != null) s.roughness = f.r; if (f.e) s.emissive.set(f.e); if (f.o) { s.polygonOffset = true; s.polygonOffsetFactor = -6; s.polygonOffsetUnits = -40; } }
      if (s.roughness < 0.04) s.roughness = 0.04;
      if (s.emissive && s.emissive.r + s.emissive.g + s.emissive.b > 0.05) { s.userData.e = s.emissive.clone(); if (/etat|yellow/.test(n)) s.userData.e.set('#fff'); if (s.color.r + s.color.g + s.color.b > 2.5) s.color.set('#333'); out.lamps.push(s); }
    }
    m.name = n; seen.set(s, m); o.material = m;
  });
  return out;
}
export function applyPaint(m, p) { m.color.set(p.hex); m.metalness = p.metal; m.roughness = p.rough; m.clearcoat = p.satin ? 0.15 : 1; }
export function applyLamps(list, v) { list.forEach((m) => { m.emissive.copy(m.userData.e); m.emissiveIntensity = 0.12 + v * (m.userData.e.g > 0.5 ? 5 : 2.6); }); }
