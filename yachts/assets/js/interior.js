// Rooms inside each deck. The hull shape comes from slicing the real yacht model, the furniture from the Poly Haven library (CC0).
import { THREE, tex, glbScene } from './ocean.js';
const V3 = THREE.Vector3;

// Deck heights measured on each model, in metres above the water, in the order of LZ.deckPlan.
// f: floor, c: where the yacht is cut open, inn: [from, to, half width] of the rooms, out: rooms outside or already modelled, r: that part of the real model is already furnished
export const DECKS = {
  'najma-52': [{ f: 0, c: 1.5, inn: [-0.9, 5.6, 9], out: { engine: [-5.6, 0, 0.8, 1] } }, { f: 0.3, c: 2.33, out: { aft: [-5.9, 0, 1.3, 1], salon: [-3.6, 0, 1, 1], helm: [-1.7, 0.7, 1.3, 1], sunpad: [3.4, 0, 2.28] } }],
  'dana-55': [{ f: -0.35, c: 1.15, inn: [-1.9, 6.6, 9], out: { engine: [-4.4, 0] } }, { f: 1.17, c: 2.6, inn: [-2, 2.3, 1.55], out: { aft: [-3.4, 0, 0.6, 1], sunpad: [4, 0, 2.42] } }],
  'zephyra-58': [{ f: -0.2, c: 0.95, inn: [-6.9, 0.4, 9], out: { vip: [4.4, 0, 0.6, 1] } }, { f: 1, c: 2.75, out: { aft: [-6.3, 0.6, 1.1], salon: [-3.4, 1.5, 1.6, 1], dining: [-3.4, -0.9, 1.7, 1], galley: [-0.6, -1.4, 1.9, 1], sunpad: [3.6, 0, 2.62] } }, { f: 3.52, c: 5.3, out: { lounge: [-3.7, 1.4, 4, 1], bar: [-3, -1.2, 3.52], helm: [0.3, 0.8, 4.4, 1] } }],
  'mahara-60': [{ f: -0.45, c: 0.95, inn: [-2.4, 6.4, 9], out: { engine: [-5, 0] } }, { f: 1.13, c: 2.5, inn: [-1.6, 2.4, 1.6], out: { aft: [-4.7, 0, 1.6, 1], sunpad: [4.4, 0, 2.05] } }],
  'sirocco-62': [{ f: -0.55, c: 1.3, inn: [1.2, 7.2, 9], out: { engine: [-4, 0, 0.9, 1] } }, { f: 0.42, c: 2.62, out: { aft: [-5.2, 0, 1, 1], salon: [-2.5, 0, 1, 1], helm: [0.2, 0.6, 1.6, 1], sunpad: [4.8, 0, 2.4, 1] } }],
  'layali-75': [{ f: -0.4, c: 1.35, inn: [-4.2, 8, 9], out: { engine: [-6.4, 0] } }, { f: 2.45, c: 3.95, inn: [-4.7, 3.2, 1.75], out: { aft: [-7, 0, 0.62], sunpad: [6.4, 0, 3.05] } }, { f: 5.0, c: 6.3, out: { lounge: [-5, 0, 5.4, 1], bar: [-3.7, 0.9, 5.4, 1], helm: [-1.9, 0, 5.6, 1] } }],
  'rimal-85': [{ f: -0.2, c: 1.4, inn: [-5.5, 8.4, 9], out: { engine: [-7.6, 0] } }, { f: 2.05, c: 3.45, inn: [-6, 4.4, 1.7], out: { aft: [-8, 0], sunpad: [6.8, 0, 2.9] } }, { f: 4.25, c: 5.25, out: { lounge: [-4.4, 0], bar: [-2.2, -1], jacuzzi: [-1.4, 0.9], helm: [1.1, 0] } }],
  'falak-95': [{ f: -0.6, c: 0.95, inn: [-6.5, 9.4, 9], out: { engine: [-8.6, 0] } }, { f: 1.2, c: 2.9, inn: [-8.4, 9, 2.8], out: { aft: [-11.4, 0.4] } }, { f: 3.15, c: 4.55, inn: [-6, 5, 1.6], out: { sunpad: [8, 0], jacuzzi: [10.7, 0] } }],
  'aurelia-130': [{ f: -1.15, c: 0.4, inn: [-13.4, 12, 9], out: { beach: [-16, 0] } }, { f: 1.38, c: 2.95, inn: [-11.6, 11, 2.85], out: { aft: [-14.4, 0] } }, { f: 3.95, c: 5.35, inn: [-7.6, 5.2, 2.7], out: { lounge: [-12.4, 0], sunpad: [7.6, 0, 4.1, 1], jacuzzi: [12.8, 0, 4.4, 1] } }, { f: 5.96, c: 8.2, out: { sunbeds: [-11.6, 0], bar: [-7, 0], dj: [-2.6, 0] } }],
  'sultana-164': [{ f: 0.2, c: 1.75, inn: [-17.5, 17, 9], out: { beach: [-20.8, 0] } }, { f: 3.36, c: 4.75, inn: [-16.5, 12.5, 4.1], out: { aft: [-20, 0], sunpad: [16, 0] } }, { f: 5.66, c: 7.05, inn: [-13.6, 9.6, 3.5], out: { lounge: [-16.4, 0] } }, { f: 7.86, c: 9.25, inn: [-10.4, 2.8, 3.1], out: { dining: [-13, 0] } }, { f: 9.96, c: 11.5, out: { sunbeds: [-10.4, 0], bar: [-6.6, 0], jacuzzi: [2.6, 0], dj: [-1.2, 0] } }],
};

// half width of the hull along the yacht at height y
export function outline(root, y, x0, x1, n = 56) {
  const w = new Float32Array(n), a = [new V3(), new V3(), new V3()], dx = (x1 - x0) / (n - 1); root.updateMatrixWorld(true);
  const put = (x, z) => { const i = Math.round((x - x0) / dx); if (i >= 0 && i < n) w[i] = Math.max(w[i], Math.abs(z)); };
  root.traverse((o) => {
    if (!o.isMesh) return; const p = o.geometry.attributes.position, ix = o.geometry.index, N = ix ? ix.count : p.count;
    for (let i = 0; i < N; i += 3) {
      let up = 0; for (let k = 0; k < 3; k++) { a[k].fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k).applyMatrix4(o.matrixWorld); if (a[k].y > y) up++; }
      if (up === 0 || up === 3) continue; const q = [];
      for (let k = 0; k < 3; k++) { const s = a[k], e = a[(k + 1) % 3]; if ((s.y > y) !== (e.y > y)) { const t = (y - s.y) / (e.y - s.y); q.push([s.x + (e.x - s.x) * t, s.z + (e.z - s.z) * t]); } }
      if (q.length < 2) continue; const m = Math.max(1, Math.ceil(Math.abs(q[1][0] - q[0][0]) / dx * 1.5)); for (let k = 0; k <= m; k++) put(q[0][0] + (q[1][0] - q[0][0]) * k / m, q[0][1] + (q[1][1] - q[0][1]) * k / m);
    }
  });
  const s = Array.from(w, (v, i) => { const l = [w[Math.max(0, i - 1)], v, w[Math.min(n - 1, i + 1)]].sort((p, q) => p - q); return l[1]; });
  return (x) => { const f = Math.min(n - 1.001, Math.max(0, (x - x0) / dx)), i = f | 0; return s[i] + (s[i + 1] - s[i]) * (f - i); };
}

let kit = null;
async function getKit() {
  if (kit) return kit;
  const [f, wd, wr, tk] = await Promise.all([glbScene('furniture'), tex('tex/american_walnut_veneer_diffuse.webp', { srgb: true }), tex('tex/american_walnut_veneer_rough.webp'), tex('tex/wood_floor_deck_diffuse.webp', { srgb: true })]);
  const std = (c, r = 0.7, m = 0, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, o));
  const M = { floor: std('#ffdcae', 0.5, 0, { map: wd, roughnessMap: wr }), teak: std('#ffffff', 0.7, 0, { map: tk }), wall: std('#efe8dc', 0.6), cap: std('#c9a45c', 0.25, 1), linen: std('#f6f1e8', 0.9), navy: std('#1b3a63', 0.85), sand: std('#d9c6a5', 0.9), rug: std('#e4dbcb', 1), head: std('#d9a876', 0.5, 0, { map: wd }), stone: std('#e9e6e0', 0.18), dark: std('#161c26', 0.3, 0.3), steel: std('#aeb6bf', 0.3, 0.9), pool: std('#2fb4c9', 0.05, 0, { emissive: '#0c5a68', emissiveIntensity: 0.6 }), screen: std('#0a1220', 0.1, 0.2, { emissive: '#2b6cd0', emissiveIntensity: 0.7 }), gold: std('#d8b46a', 0.22, 1) };
  const items = {}; f.updateMatrixWorld(true);
  f.traverse((o) => { if (o.name && !items[o.name] && (o.isMesh || o.children.length)) items[o.name] = o; });
  kit = { M, items, names: Object.keys(items) }; return kit;
}

// builds the rooms of one deck; every room gets a point used for its label
export async function buildDeck(root, deck, rooms, L) {
  const { M, items } = await getKit(), g = new THREE.Group(), spots = {}, H = Math.min(1.25, deck.c - deck.f - 0.12);
  const box = (p, m, w, h, d, x, y, z, ry = 0) => { const e = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); e.position.set(x, y + h / 2, z); e.rotation.y = ry; e.castShadow = e.receiveShadow = true; p.add(e); return e; };
  const put = (p, n, x, z, ry = 0, k = 1) => { const s = items[n]; if (!s) return; const h = new THREE.Group(), c = s.clone(true); c.position.set(0, 0, 0); h.add(c); const b = new THREE.Box3().setFromObject(h), v = b.getCenter(new V3()); c.position.set(-v.x, -b.min.y, -v.z); h.position.set(x, 0, z); h.rotation.y = ry; h.scale.setScalar(k); h.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); p.add(h); };
  const soft = (p, m, w, h, d, x, y, z) => { const s = new THREE.Shape(), r = Math.min(0.12, w / 4, d / 4), a = w / 2 - r, b = d / 2 - r; s.moveTo(-a, -b - r); s.lineTo(a, -b - r); s.absarc(a, -b, r, -Math.PI / 2, 0); s.lineTo(a + r, b); s.absarc(a, b, r, 0, Math.PI / 2); s.lineTo(-a, b + r); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.lineTo(-a - r, -b); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); const e = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: Math.max(0.02, h - 0.08), bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 6 }), m); e.rotation.x = -Math.PI / 2; e.position.set(x, y + 0.04, z); e.castShadow = e.receiveShadow = true; p.add(e); return e; };
  const bed = (p, x, z, w, l, cover) => { box(p, M.head, l + 0.1, 0.28, w + 0.12, x, 0, z); soft(p, M.linen, l, 0.26, w, x + 0.02, 0.27, z); box(p, M.head, 0.09, 1.0, w + 0.5, x - l / 2 - 0.08, 0, z); soft(p, cover, l * 0.36, 0.05, w + 0.05, x + l * 0.28, 0.52, z); const n = w > 1.3 ? 2 : 1; for (let i = 0; i < n; i++) soft(p, M.linen, 0.42, 0.17, w / n - 0.14, x - l / 2 + 0.3, 0.52, z + (n > 1 ? (i - 0.5) * w / 2 : 0)); };
  const lounger = (p, x, z) => { box(p, M.head, 1.9, 0.2, 0.7, x, 0.06, z); soft(p, M.linen, 1.3, 0.14, 0.66, x + 0.28, 0.25, z); const b = soft(p, M.linen, 0.68, 0.14, 0.66, x - 0.62, 0.36, z); b.rotation.set(-Math.PI / 2, -0.5, 0); soft(p, M.navy, 0.2, 0.12, 0.5, x - 0.7, 0.56, z); };
  const rugm = (p, w, d) => soft(p, M.rug, w, 0.05, d, 0, -0.015, 0);
  // each kind of room, drawn for a space of lx by lz metres
  const KIND = {
    cabin(p, lx, lz, big) { const w = big ? 1.9 : 1.6, k = Math.min(1, (lx - 0.25) / 2.3, (lz - 0.2) / (w + 0.3)); const q = new THREE.Group(); q.scale.setScalar(k); p.add(q); bed(q, 0.02, 0, w, 2, M.navy); if (lz / k > w + 1.5) { for (const s of [-1, 1]) { box(q, M.head, 0.42, 0.42, 0.42, -0.8, 0, s * (w / 2 + 0.42)); const l = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), new THREE.MeshStandardMaterial({ color: '#fff0d0', emissive: '#ffca80', emissiveIntensity: 1.1 })); l.position.set(-0.8, 0.56, s * (w / 2 + 0.42)); q.add(l); } } if (lx > 4) { put(p, 'modern_arm_chair_01', lx / 2 - 0.7, -lz / 2 + 0.9, -2.3); put(p, 'mid_century_lounge_chair', lx / 2 - 0.7, lz / 2 - 0.9, -0.9); } },
    twin(p, lx, lz) { const k = Math.min(1, (lx - 0.25) / 2.3, (lz - 0.1) / 2.2), q = new THREE.Group(); q.scale.setScalar(k); p.add(q); bed(q, 0, -0.6, 0.85, 1.95, M.sand); bed(q, 0, 0.6, 0.85, 1.95, M.sand); },
    crew(p, lx, lz) { const k = Math.min(1, (lx - 0.2) / 2.1); for (const s of [-1, 1]) { const q = new THREE.Group(); q.scale.setScalar(k); q.position.z = s * (lz / 2 - 0.5 * k); p.add(q); bed(q, 0, 0, 0.75, 1.9, M.steel); } if (lz > 3) box(p, M.head, 0.7, 0.72, 0.9, 0, 0, 0); },
    salon(p, lx, lz) { const k = Math.min(1, lz / 3.6, lx / 3); const q = new THREE.Group(); q.scale.setScalar(k); p.add(q); rugm(q, Math.min(lx / k - 0.5, 4.4), Math.min(lz / k - 0.4, 3.2)); const n = lx / k > 6.4 ? 2 : 1; for (let i = 0; i < n; i++) { const x = n > 1 ? (i - 0.5) * 3.4 : 0; put(q, 'sofa_02', x, -Math.min(lz / k / 2 - 0.6, 1.9), 0); put(q, 'modern_coffee_table_01', x, -0.1, 0); put(q, 'modern_arm_chair_01', x - 0.75, Math.min(lz / k / 2 - 0.7, 1.4), Math.PI); put(q, 'modern_arm_chair_01', x + 0.75, Math.min(lz / k / 2 - 0.7, 1.4), Math.PI); } if (lx / k > 4) put(q, 'potted_plant_04', lx / k / 2 - 0.4, -lz / k / 2 + 0.45); },
    dining(p, lx, lz) { const l = Math.min(lx - 1, 5.4), w = Math.min(1.2, lz * 0.36); soft(p, M.stone, l, 0.07, w, 0, 0.7, 0); box(p, M.gold, l * 0.5, 0.7, 0.18, 0, 0, 0); const n = Math.max(2, Math.floor(l / 0.72)); for (let i = 0; i < n; i++) for (const s of [-1, 1]) put(p, 'dining_chair_02', (i - (n - 1) / 2) * l / n, s * (w / 2 + 0.34), s > 0 ? Math.PI : 0, 0.92); },
    galley(p, lx, lz) { box(p, M.head, lx - 0.3, 0.86, 0.6, 0, 0, -lz / 2 + 0.36); box(p, M.stone, lx - 0.26, 0.05, 0.64, 0, 0.86, -lz / 2 + 0.36); box(p, M.dark, 0.6, 0.02, 0.5, 0, 0.91, -lz / 2 + 0.36); box(p, M.steel, 0.5, 0.02, 0.4, -lx / 4, 0.91, -lz / 2 + 0.36); if (lz > 3) { box(p, M.head, Math.min(lx - 1, 2.4), 0.86, 0.8, 0, 0, 0.5); box(p, M.stone, Math.min(lx - 0.9, 2.5), 0.05, 0.9, 0, 0.86, 0.5); } },
    helm(p, lx, lz) { const z = Math.min(lz - 0.4, 3); box(p, M.dark, 0.7, 0.85, z, lx / 2 - 0.5, 0, 0); for (let i = 0; i < 3; i++) { const s = box(p, M.screen, 0.05, 0.3, z / 3 - 0.1, lx / 2 - 0.62, 0.88, (i - 1) * z / 3); s.rotation.z = 0.35; } for (const s of z > 1.6 ? [-1, 1] : [0]) { soft(p, M.linen, 0.6, 0.5, 0.6, lx / 2 - 1.45, 0.1, s * z / 4); soft(p, M.linen, 0.14, 0.95, 0.6, lx / 2 - 1.75, 0.1, s * z / 4); } },
    lounge(p, lx, lz) { KIND.salon(p, lx, lz); },
    aft(p, lx, lz) { const k = Math.min(1, lz / 3.4); const q = new THREE.Group(); q.scale.setScalar(k); p.add(q); put(q, 'sofa_02', -Math.min(1.2, lx / 2 / k - 0.4), 0, Math.PI / 2); put(q, 'coffee_table_round_01', 0, 0); put(q, 'mid_century_lounge_chair', 0.95, 0.8, -1.9); put(q, 'mid_century_lounge_chair', 0.95, -0.8, -1.2); },
    bar(p, lx, lz) { const z = Math.min(lz - 0.4, 3.4); box(p, M.head, 0.6, 1, z, 0.35, 0, 0); box(p, M.stone, 0.8, 0.05, z + 0.12, 0.3, 1, 0); const n = Math.max(2, Math.floor(z / 0.75)); for (let i = 0; i < n; i++) put(p, 'bar_chair_round_01', -0.5, (i - (n - 1) / 2) * z / n, Math.PI / 2); },
    cinema(p, lx, lz) { box(p, M.screen, 0.08, 1, Math.min(lz - 0.6, 4), lx / 2 - 0.2, 0.15, 0); for (const x of [-0.2, -1.7]) for (const s of lz > 4.4 ? [-1, 1] : [0]) put(p, 'sofa_02', x, s * 1.2, Math.PI / 2, 0.95); },
    beach(p, lx, lz) { for (const s of [-1.6, -0.5, 0.5, 1.6]) if (Math.abs(s) < lz / 2 - 0.3) lounger(p, 0, s); },
    sunpad(p, lx, lz) { for (const s of lz > 3.4 ? [-1.25, -0.42, 0.42, 1.25] : [-0.42, 0.42]) lounger(p, 0, s); },
    sunbeds(p, lx, lz) { for (const x of [-1.2, 1.2]) for (const s of [-2, -0.7, 0.7, 2]) if (Math.abs(s) < lz / 2 - 0.3) lounger(p, x, s); },
    jacuzzi(p, lx, lz) { const r = Math.min(1.35, lz / 2 - 0.2), t = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.04, 0.62, 48, 1, true), M.wall), rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.09, 10, 48).rotateX(Math.PI / 2), M.wall), w = new THREE.Mesh(new THREE.CircleGeometry(r, 48).rotateX(-Math.PI / 2), M.pool); t.position.y = 0.31; rim.position.y = 0.62; w.position.y = 0.54; t.castShadow = true; p.add(t, rim, w); },
    dj(p) { box(p, M.dark, 0.7, 1, 1.7, 0, 0, 0); box(p, M.gold, 0.74, 0.04, 1.74, 0, 1, 0); for (const s of [-1, 1]) { box(p, M.dark, 0.5, 1.15, 0.5, 0.1, 0, s * 1.4); const d = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 28), M.steel); d.position.set(-0.05, 1.06, s * 0.45); p.add(d); } },
    engine(p) { for (const s of [-0.75, 0.75]) { box(p, M.wall, 1.7, 0.6, 0.75, 0, 0.05, s); box(p, M.steel, 1.3, 0.2, 0.5, 0, 0.65, s); for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.22, 10), M.gold); c.position.set(-0.45 + i * 0.3, 0.92, s); p.add(c); } } },
  };
  Object.assign(KIND, { master: (p, x, z) => KIND.cabin(p, x, z, true), owner: (p, x, z) => KIND.cabin(p, x, z, true), vip: (p, x, z) => KIND.cabin(p, x, z, true), double: (p, x, z) => KIND.cabin(p, x, z, false), sky: (p, x, z) => KIND.salon(p, x, z) });
  const add = (k, x, y, z, lx, lz) => { const p = new THREE.Group(); p.position.set(x, y, z); g.add(p); KIND[k](p, lx, lz); };

  const outK = deck.out || {}, inside = rooms.filter((r) => !outK[r.k]);
  for (const r of rooms) { const o = outK[r.k]; if (!o) continue; const y = o[2] ?? deck.f; spots[r.k] = new V3(o[0], y + 0.9, o[1]); if (!o[3]) { const hw = outline(root, Math.max(y + 0.15, deck.f + 0.15), o[0] - 1, o[0] + 1, 5)(o[0]) || L * 0.1; add(r.k, o[0], y + 0.02, o[1], 3.2, Math.max(1.8, Math.min(6, hw * 1.7))); } }
  if (deck.inn && inside.length) {
    const [x0, x1, cap] = deck.inn, h1 = outline(root, deck.f + 0.55, x0 - 1, x1 + 1), h0 = outline(root, deck.f + 0.06, x0 - 1, x1 + 1), hull = (x) => { const b = h0(x); return b > 0.6 ? Math.min(h1(x), b + 0.05) : h1(x); }, W = (x) => Math.max(0.5, Math.min(cap, hull(x) - 0.14));
    const n = 40, top = [], bot = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, w = W(x); top.push([x, w]); bot.unshift([x, -w]); }
    const ring = top.concat(bot), s = new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, z)));
    const fl = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }).rotateX(Math.PI / 2), M.floor); { const uv = fl.geometry.attributes.uv, p = fl.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 2.2, p.getZ(i) / 2.2); } fl.position.y = deck.f + 0.03; fl.receiveShadow = true; g.add(fl);
    const wall = (ax, az, bx, bz, h = H) => { const l = Math.hypot(bx - ax, bz - az); if (l < 0.05) return; const a = -Math.atan2(bz - az, bx - ax); box(g, M.wall, l, h, 0.07, (ax + bx) / 2, deck.f, (az + bz) / 2, a); box(g, M.cap, l, 0.025, 0.085, (ax + bx) / 2, deck.f + h, (az + bz) / 2, a); };
    ring.forEach(([x, z], i) => { const [u, v] = ring[(i + 1) % ring.length]; wall(x, z, u, v); });
    // rooms run from the stern to the bow; when space is tight two rooms share one stretch, left and right
    const span = x1 - x0, cells = []; const need = { crew: 0.7, helm: 0.6, bar: 0.7, galley: 0.75, dining: 1.1, salon: 1.25, lounge: 1.2, sky: 1.2, master: 1.15, owner: 1.3, cinema: 1 };
    const pairs = span / inside.length < 2.75 && inside.length > 2; if (pairs) { const q = inside.slice(); if (q.length % 2) { const last = q.pop(); while (q.length) cells.push(q.splice(0, 2)); cells.push([last]); } else while (q.length) cells.push(q.splice(0, 2)); } else inside.forEach((r) => cells.push([r]));
    const wt = cells.map((c) => (c.length > 1 ? 1 : need[c[0].k] || 1)), sum = wt.reduce((a, b) => a + b, 0); let x = x0;
    cells.forEach((c, i) => {
      const lx = span * wt[i] / sum, cx = x + lx / 2, w = Math.min(W(x + 0.2), W(x + lx - 0.2), W(cx));
      if (i) { const ww = W(x), door = 0.45; wall(x, -ww, x, -door); wall(x, door, x, ww); }
      if (c.length > 1) { wall(x + 0.05, 0, x + lx - 0.05, 0); c.forEach((r, j) => { const z = (j ? 1 : -1) * w / 2; add(r.k, cx, deck.f + 0.03, z, lx - 0.1, w - 0.1); spots[r.k + (spots[r.k] ? '2' : '')] = new V3(cx, deck.f + 0.9, z); r._p = new V3(cx, deck.f + 0.9, z); }); }
      else { add(c[0].k, cx, deck.f + 0.03, 0, lx - 0.1, w * 2 - 0.1); c[0]._p = new V3(cx, deck.f + 0.9, 0); }
      x += lx;
    });
  }
  g.userData.pos = rooms.map((r) => r._p || spots[r.k] || new V3(0, deck.f + 1, 0)); return g;
}
