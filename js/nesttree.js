// Your nest: a great old tree holding a huge nest of sticks. It grows with every level, and each level adds
// something you can point at (see NEST_LOOKS), so level 10 looks nothing like level 1.
import * as THREE from '../vendor/three.module.min.js';
import { GEOM as g, mat, part, win, shadow, hung, birdModel, leafy } from './models.js?v=236';
import { crown, crownReach } from './scenery.js?v=236';

// What each level adds to the tree, for the nest card.
export const NEST_LOOKS = ['', 'a young tree with a small nest', 'a bigger nest and a rope ladder', 'a wooden deck round the trunk', 'the first tree house',
  'lanterns and bird boxes', 'a staircase winding up the trunk', 'a second tree house and a rope bridge', 'a stone ring, a gate and a second banner', 'a lookout house high in the branches', 'a golden crown, golden fruit and golden eggs'];

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const rnd = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }; // the same every time
const UP = V(0, 1, 0);

// A branch or trunk: a tapering tube through some points.
function limb(pts, r0, r1, m, o, sides = 7) {
  const curve = new THREE.CatmullRomCurve3(pts), N = Math.max(4, pts.length * 3), geo = new THREE.TubeGeometry(curve, N, 1, sides, false);
  const p = geo.attributes.position, c = V(), v = V();
  for (let i = 0; i <= N; i++) {
    curve.getPointAt(i / N, c);
    const r = r0 + (r1 - r0) * (i / N);
    for (let j = 0; j <= sides; j++) { const q = i * (sides + 1) + j; v.fromBufferAttribute(p, q).sub(c).multiplyScalar(r).add(c); p.setXYZ(q, v.x, v.y, v.z); }
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, m); o.add(mesh); return mesh;
}
// A straight pole between two points.
function rod(a, b, r, m, o) {
  const d = b.clone().sub(a), mesh = part(g.cyl6, m, [r, d.length(), r], [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2], o);
  mesh.quaternion.setFromUnitVectors(UP, d.normalize()); return mesh;
}
// Join everything still that shares a material into one shape, so a tree with hundreds of sticks draws as fast as a few blocks.
export function bake(o, keep) {
  o.updateMatrixWorld(true);
  const by = new Map(), gone = [];
  o.traverse((m) => { if (m.isMesh && !keep.has(m)) { if (!by.has(m.material)) by.set(m.material, []); by.get(m.material).push(m); gone.push(m); } });
  const out = [];
  for (const [material, list] of by) {
    const geos = list.map((m) => { const q = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); return q.applyMatrix4(m.matrixWorld); });
    const n = geos.reduce((s, q) => s + q.attributes.position.count, 0), col = material.vertexColors ? new Float32Array(n * 3).fill(1) : null, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
    let at = 0;
    for (const q of geos) { pos.set(q.attributes.position.array, at * 3); nor.set(q.attributes.normal.array, at * 3); if (q.attributes.uv) uv.set(q.attributes.uv.array, at * 2); if (col && q.attributes.color) col.set(q.attributes.color.array, at * 3); at += q.attributes.position.count; }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    if (col) geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    out.push(new THREE.Mesh(geo, material));
  }
  for (const m of gone) m.removeFromParent();
  o.add(...out);
}

// The nest itself: a woven bowl of sticks with eggs inside.
function stickNest(o, at, R, level) {
  const n = new THREE.Group(); n.position.copy(at); o.add(n);
  const cols = [mat('#8a6238'), mat('#a67c48'), mat('#6f4c2a')], D = R * 0.62;
  part(new THREE.CylinderGeometry(1, 0.62, 1, 14, 1), cols[2], [R * 0.95, D, R * 0.95], [0, D / 2, 0], n);
  part(g.cyl, mat('#d9bf86'), [R * 0.72, 0.6, R * 0.72], [0, D + 0.1, 0], n); // soft lining
  const count = 34 + level * 5;
  for (let i = 0; i < count; i++) {
    const a = i * 2.399, row = i % 4, rr = R * [0.78, 0.92, 1.02, 0.94][row], y = D * [0.25, 0.55, 0.88, 1.12][row] + rnd(i) * 1.2;
    const s = part(g.cyl6, cols[i % 3], [R * 0.05 + 0.25, R * (0.85 + rnd(i, 1) * 0.35), R * 0.05 + 0.25], [Math.cos(a) * rr, y, Math.sin(a) * rr], n);
    s.rotation.set(Math.PI / 2 + (rnd(i, 2) - 0.5) * 0.5, 0, a + (rnd(i, 3) - 0.5) * 0.5, 'YXZ'); s.rotation.order = 'YXZ'; s.rotation.y = -a; s.rotation.z = 0; s.rotation.x = Math.PI / 2 + (rnd(i, 2) - 0.5) * 0.55;
  }
  const eggs = Math.min(5, 1 + Math.floor(level / 2)), er = R * (eggs > 3 ? 0.2 : 0.23), gold = level >= 10;
  const em = gold ? mat('#ffc61a', { emissive: '#a86a00', emissiveIntensity: 0.45 }) : mat('#f4efe0');
  for (let i = 0; i < eggs; i++) {
    const a = (i / eggs) * Math.PI * 2 + 0.5, d = eggs === 1 ? 0 : R * 0.36;
    part(g.ball, em, [er, er * 1.35, er], [Math.cos(a) * d, D + er * 0.9, Math.sin(a) * d], n);
  }
  return D;
}
// A round deck held up by struts, with a rail.
function deck(o, c, r, y, { gap = null, strut = 7 } = {}) {
  const plank = mat('#b98a54'), dark = mat('#6b4423');
  part(g.cyl, plank, [r, 1.2, r], [c.x, y, c.z], o); part(g.cyl, dark, [r * 1.04, 0.7, r * 1.04], [c.x, y - 0.8, c.z], o);
  const n = Math.max(7, Math.round(r * 0.75));
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2, p = V(c.x + Math.cos(a) * r * 0.95, y + 4, c.z + Math.sin(a) * r * 0.95);
    rod(V(p.x, y, p.z), p, 0.45, dark, o);
    if (gap == null || Math.abs(Math.atan2(Math.sin((a + b) / 2 - gap), Math.cos((a + b) / 2 - gap))) > 0.45) rod(p, V(c.x + Math.cos(b) * r * 0.95, y + 4, c.z + Math.sin(b) * r * 0.95), 0.35, plank, o);
  }
  if (strut) for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.4; rod(V(c.x + Math.cos(a) * r * 0.8, y - 1, c.z + Math.sin(a) * r * 0.8), V(c.x * 0.6, y - strut, c.z * 0.6), 0.7, dark, o); }
}
// A round tree house with a pointed roof in the team's colour. face: which way the door looks.
function house(o, c, y, r, face, color, gold) {
  const h = new THREE.Group(); h.position.set(c.x, y, c.z); h.rotation.y = face; o.add(h);
  const H = r * 1.5;
  part(g.cyl, mat('#e9d3a6'), [r, H, r], [0, H / 2, 0], h);
  for (const q of [0.04, 0.96]) part(g.cyl, mat('#8a5a2b'), [r * 1.05, 0.9, r * 1.05], [0, H * q, 0], h);
  part(g.cone, mat(color), [r * 1.5, r * 1.5, r * 1.5], [0, H + r * 0.72, 0], h);
  part(g.cyl, gold ? GOLD() : mat('#fff3d6'), [r * 1.5, gold ? 1.1 : 0.7, r * 1.5], [0, H + 0.2, 0], h);
  part(g.ball, mat(gold ? '#ffc61a' : '#e0a43a'), [r * 0.16, r * 0.2, r * 0.16], [0, H + r * 1.55, 0], h);
  part(g.box, mat('#6b4423'), [r * 0.62, H * 0.62, 1], [0, H * 0.33, r * 0.95], h);
  for (const a of [0.95, -0.95, 2.3, -2.3]) { const w = part(g.box, win('#5a4028'), [r * 0.42, r * 0.5, 0.8], [Math.sin(a) * r * 0.97, H * 0.58, Math.cos(a) * r * 0.97], h); w.rotation.y = a; }
}
function lamp(o, x, y, z, k = 1) {
  rod(V(x, y + 1.5 * k, z), V(x, y + 5 * k, z), 0.2, mat('#3b4048'), o);
  part(g.box, win('#ffd98a'), [2 * k, 2.6 * k, 2 * k], [x, y, z], o); part(g.cone, mat('#3b4048'), [2 * k, 1.6 * k, 2 * k], [x, y + 2 * k, z], o);
}

const GOLD = () => mat('#ffc61a', { emissive: '#a86a00', emissiveIntensity: 0.45 });

export function nestTreeModel({ team, color, level = 1 }) {
  const L = Math.max(1, Math.min(10, level)), t = (L - 1) / 9, o = new THREE.Group(), s = new THREE.Group(); o.add(s);
  const bark = mat('#7a5636'), barkD = mat('#5f4229'), gold = L >= 10, keep = new Set();
  const H = 30 + 46 * t, R = 4.2 + 6.8 * t, NR = 11 + 12 * t, ground = 24 + 14 * t, fork = H * 0.55;
  shadow(o, ground + 5);
  part(g.cyl, mat('#a6bd78'), [ground, 2, ground], [0, 1, 0], s);
  // trunk and roots
  const lean = 2 + 2 * t;
  limb([V(0, 0, 0), V(lean, fork * 0.45, 0), V(-lean * 0.4, fork, 0), V(0, H, 0)], R, R * 0.62, bark, s, 9);
  const roots = 5 + Math.round(3 * t);
  for (let i = 0; i < roots; i++) { const a = (i / roots) * Math.PI * 2 + 0.3, l = R * (2 + rnd(i) * 0.7); limb([V(Math.cos(a) * R * 0.3, R * 1.3, Math.sin(a) * R * 0.3), V(Math.cos(a) * R * 1.15, R * 0.6, Math.sin(a) * R * 1.15), V(Math.cos(a + 0.2) * l, 1, Math.sin(a + 0.2) * l)], R * 0.42, R * 0.1, i % 2 ? bark : barkD, s, 5); }
  // boughs that cradle the nest
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.2; limb([V(0, fork, 0), V(Math.cos(a) * NR * 0.6, fork + (H - fork) * 0.45, Math.sin(a) * NR * 0.6), V(Math.cos(a) * NR * 1.02, H + NR * 0.35, Math.sin(a) * NR * 1.02)], R * 0.45, R * 0.13, i % 2 ? barkD : bark, s, 5); }
  stickNest(s, V(0, H, 0), NR, L);
  // leafy boughs, thickest round the back so the nest and houses stay easy to see
  const leaf = [leafy('#92cc66', true), leafy('#abdb7a', true)];
  const boughs = 5 + Math.round(5 * t);
  for (let i = 0; i < boughs; i++) {
    const a = -Math.PI / 2 + (i / (boughs - 1) - 0.5) * (Math.PI * 1.22), front = Math.max(0, Math.sin(a)), rr = NR * 1.45 + rnd(i) * 4 + 3 * t, y = H * (0.86 + 0.16 * rnd(i, 1)) + front * 4;
    const end = V(Math.cos(a) * rr, y, Math.sin(a) * rr), q = (6.5 + 6 * t) * (0.85 + rnd(i, 2) * 0.35);
    limb([V(0, fork * 0.92, 0), V(end.x * 0.5, y * 0.78, end.z * 0.5), end], R * 0.4, R * 0.12, bark, s, 5);
    const kind = ['round', 'wide'][i % 2], w = q * 1.45, h = q * 1.15, turn = i * 1.9, mid = V(end.x, end.y + q * 0.35, end.z);
    part(crown(kind), leaf[(i + (i >> 1)) % 2], [w, h, w], [mid.x, mid.y, mid.z], s).rotation.y = turn;
    // level 10: golden fruit all over the leaves
    if (gold) for (let j = 0; j < 9; j++) {
      const b = j * 2.4 + i, v = 0.8 - j * 0.15, u = Math.sqrt(1 - v * v), d = V(Math.cos(b) * u, v, Math.sin(b) * u), r = crownReach(kind, d) * 1.02;
      const f = V(d.x * r * w, d.y * r * h, d.z * r * w).applyAxisAngle(UP, turn).add(mid); part(g.rock, GOLD(), [1.8, 2, 1.8], [f.x, f.y, f.z], s);
    }
  }
  // the team's banner, on a bough out to the front right
  const by = H * (L >= 7 ? 0.44 : 0.6), bw = 11 + 4 * t, bh = 15 + 6 * t, bx = R + bw * 0.8 + 3, bz = R * 0.9 + 6 + 12 * t;
  const bannerAt = (x) => {
    const f = new THREE.Group(); f.position.set(x, 0, bz); o.add(f);
    rod(V(x, 0, bz), V(x, by + 3, bz), 0.9, mat('#6b4423'), s); rod(V(x - bw * 0.62, by, bz), V(x + bw * 0.62, by, bz), 0.9, mat('#6b4423'), s);
    part(g.ball, mat(gold ? '#ffc61a' : '#e0a43a'), [1.8, 1.8, 1.8], [x, by + 4, bz], s);
    hung(f, team, color, bw, bh, 0, by, 1.6);
    f.traverse((m) => { if (m.isMesh) keep.add(m); });
  };
  bannerAt(L >= 3 ? bx + 6 : bx);
  if (L >= 8) bannerAt(-bx - 6);
  // level 2: a rope ladder (until the staircase replaces it)
  if (L >= 2 && L < 6) {
    const top = V(0, L >= 3 ? H * 0.42 : H * 0.8, R + (L >= 3 ? 7 : 1)), foot = V(0, 1, R + 9);
    for (const x of [-2, 2]) rod(top.clone().setX(x), foot.clone().setX(x), 0.35, mat('#d9bf86'), s);
    for (let i = 1; i < 9; i++) { const p = foot.clone().lerp(top, i / 9); rod(p.clone().setX(-2.2), p.clone().setX(2.2), 0.45, mat('#8a5a2b'), s); }
  }
  // level 3: a deck round the trunk
  const dy = H * 0.42, dr = R + 7 + 3 * t;
  if (L >= 3) deck(s, V(0, 0, 0), dr, dy, { gap: Math.PI / 2, strut: 8 });
  // level 4: the first tree house, front left; level 7: another, front right and higher, joined by a rope bridge
  const h1 = V(-NR * 1.35 - 5, 0, NR * 0.5), y1 = H * 0.48, h2 = V(NR * 1.35 + 6, 0, NR * 0.75), y2 = H * 0.62, hr = 5.5 + 2 * t;
  const perch = (c, y) => { limb([V(0, y * 0.62, 0), V(c.x * 0.55, y * 0.72, c.z * 0.55), V(c.x, y - 1, c.z)], R * 0.5, R * 0.28, bark, s, 6); deck(s, c, hr + 4, y, { strut: 0 }); };
  if (L >= 4) { perch(h1, y1); house(s, h1, y1 + 0.6, hr, Math.atan2(h1.x, h1.z) + 0.5, color, gold); }
  if (L >= 7) {
    perch(h2, y2); house(s, h2, y2 + 0.6, hr, Math.atan2(h2.x, h2.z) - 0.6, color, gold);
    const a = h1.clone().setY(y1 + 1).lerp(h2.clone().setY(y2 + 1), 0.24).setZ(h1.z + 4), b = h2.clone().setY(y2 + 1).lerp(h1.clone().setY(y1 + 1), 0.22).setZ(h2.z + 6), N = 16;
    const at = (k, up = 0) => { const p = a.clone().lerp(b, k); p.y += up - Math.sin(k * Math.PI) * 5; p.z += Math.sin(k * Math.PI) * (R + 4); return p; };
    for (let i = 0; i < N; i++) {
      const p = at((i + 0.5) / N), q = part(g.box, mat('#b98a54'), [2, 0.6, 5], p.toArray(), s); q.rotation.y = 0;
      for (const z of [-2.5, 2.5]) { rod(at(i / N, 4).add(V(0, 0, z)), at((i + 1) / N, 4).add(V(0, 0, z)), 0.25, mat('#d9bf86'), s); if (i % 3 === 0) rod(at(i / N).add(V(0, 0, z)), at(i / N, 4).add(V(0, 0, z)), 0.25, mat('#8a5a2b'), s); }
    }
  }
  // level 5: lanterns, and bird boxes on the trunk
  if (L >= 5) {
    for (let i = 0; i < 4 + (L - 5); i++) { const a = 0.35 + (i / (4 + L - 5)) * Math.PI * 2; lamp(s, Math.cos(a) * dr * 1.02, dy - 5, Math.sin(a) * dr * 1.02, 1.1); }
    for (const [a, y] of [[1.2, 0.2], [2.1, 0.28], [0.5, 0.3]]) {
      const b = new THREE.Group(); b.position.set(Math.cos(a) * (R + 1.8), H * y, Math.sin(a) * (R + 1.8)); b.rotation.y = Math.PI / 2 - a; s.add(b);
      part(g.box, mat('#e9d3a6'), [4.4, 5, 3.6], [0, 0, 0], b); part(g.cone, mat(color), [4, 3, 4], [0, 4, 0], b).rotation.y = Math.PI / 8; part(g.ball, mat('#3a2818'), [1, 1, 0.5], [0, 0.4, 1.8], b);
    }
  }
  // level 6: a staircase winding from the ground up to the deck
  if (L >= 6) {
    const N = 26, turns = 1.35, a0 = Math.PI / 2 - turns * Math.PI * 2 + 0.2, sr = dr + 3, pt = (i) => { const a = a0 + (i / N) * turns * Math.PI * 2, q = sr + (1 - i / N) * 3; return [a, V(Math.cos(a) * q, 1.5 + (i / N) * (dy - 1), Math.sin(a) * q)]; };
    for (let i = 0; i < N; i++) {
      const [a, p] = pt(i), st = part(g.box, mat('#c79a62'), [7, 1, 3.4], p.toArray(), s); st.rotation.y = -a;
      const out = V(Math.cos(a) * 3.2, 0, Math.sin(a) * 3.2), p2 = pt(i + 1), o2 = V(Math.cos(p2[0]) * 3.2, 4, Math.sin(p2[0]) * 3.2);
      if (i % 2 === 0) rod(p.clone().add(out), p.clone().add(out).setY(p.y + 4), 0.35, mat('#6b4423'), s);
      rod(p.clone().add(out).setY(p.y + 4), p2[1].clone().add(o2), 0.35, mat('#8a5a2b'), s);
    }
  }
  // level 8: a ring of stones with a gate at the front
  if (L >= 8) {
    const n = 30, stone = [mat('#cfc4ad'), mat('#b9ad94')];
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; if (Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))) < 0.24) continue; const b = part(g.box, stone[i % 2], [6.4, 5 + rnd(i) * 2, 4], [Math.cos(a) * (ground - 2), 4, Math.sin(a) * (ground - 2)], s); b.rotation.y = Math.PI / 2 - a; }
    for (const x of [-8.5, 8.5]) { part(g.cyl, stone[0], [2.8, 15, 2.8], [x, 8.5, ground - 2], s); part(g.cone, mat(color), [3.8, 5, 3.8], [x, 18.5, ground - 2], s); }
  }
  // level 9: a lookout house on the tallest bough, behind the nest
  let top = H + NR * 1.1 + 4;
  if (L >= 9) {
    const c = V(-NR * 0.95, 0, -NR * 1.2), y = H + NR * 0.95;
    limb([V(0, fork, 0), V(c.x * 0.9, H * 0.85, c.z * 0.95), V(c.x, y, c.z)], R * 0.55, R * 0.3, bark, s, 7);
    deck(s, c, hr + 3, y, { strut: 0 }); house(s, c, y + 0.6, hr * 0.85, 0.25, color, gold);
    top = y + hr * 2.6;
  }
  // level 10: a golden crown round the nest, with a jewel in the team's colour on every other point
  if (gold) {
    const cr = NR * 1.16, cy = H + NR * 0.3, n = 14;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, tall = i % 2 === 0, h = tall ? 13 : 8, x = Math.cos(a) * cr, z = Math.sin(a) * cr;
      const band = part(g.box, GOLD(), [2 * cr * Math.tan(Math.PI / n) + 0.4, 5, 1.6], [x, cy, z], s); band.rotation.y = Math.PI / 2 - a;
      const pt = part(g.cone, GOLD(), [3.4, h, 1.2], [x, cy + 2 + h / 2, z], s); pt.rotation.y = Math.PI / 2 - a;
      part(g.rock, GOLD(), [1.4, 1.4, 1.4], [x, cy + 2.6 + h, z], s);
      if (tall) part(g.octa, mat(color, { emissive: color, emissiveIntensity: 0.25 }), [1.7, 2.1, 1.7], [Math.cos(a) * (cr + 1), cy, Math.sin(a) * (cr + 1)], s);
    }
  }
  // the parent bird sits on the rim of the nest
  const b = birdModel(team, color); b.group.scale.setScalar(0.42 + 0.22 * t); b.group.position.set(NR * 0.72, H + NR * 0.62 + 4 + 2 * t, NR * 0.45); b.group.rotation.y = 0.5;
  for (const w of b.wings) { w.scale.set(0.3, 1, 0.8); w.rotation.z = w.userData.side * 0.6; }
  s.add(b.group);
  bake(s, keep);
  return { group: o, spin: null, sway: null, top };
}
