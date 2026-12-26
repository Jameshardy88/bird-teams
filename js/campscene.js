// The travel camp's 3D page: the big tent in the middle and its own buildings around it, drawn by the same scene as
// a nest (nestscene.js). The tent gains something new at every level; buildings change look as they level up.
import * as THREE from '../vendor/three.module.min.js';
import { GEOM as g, mat, part, prism, hung, win, shadow } from './models.js?v=300';

// What each level adds to the tent, for its card.
export const CAMP_LOOKS = ['', 'a tent of your own', 'a woven rug at the door', 'a porch to sit under', 'a side tent', 'lanterns by the door',
  'a second side tent', 'strings of flags', 'a second banner', 'a round top tent', 'golden poles and a golden bird'];
// Which look a building has at a level: 0 to 3, or -1 before it's built. The whistle has 6 levels, the rest have 10.
export const kitStage = (k, l) => (!l ? -1 : k === 'whistle' ? (l >= 6 ? 3 : l >= 4 ? 2 : l >= 2 ? 1 : 0) : l >= 10 ? 3 : l >= 7 ? 2 : l >= 4 ? 1 : 0);

const WOOD = '#9a6a3c', DARK = '#6b4423', CREAM = '#f6ead2', HOLE = '#4a3424', GOLD = '#e0a43a', ROCK = '#a8a298', BRASS = '#d9a441';
const wood = () => mat(WOOD), dark = () => mat(DARK);
const across = (o, m, r, len, pos) => { const c = part(g.cyl, m, [r, len, r], pos, o); c.rotation.z = Math.PI / 2; return c; };
const along = (o, m, r, len, pos) => { const c = part(g.cyl, m, [r, len, r], pos, o); c.rotation.x = Math.PI / 2; return c; };
// A pole between two points.
function rod(o, m, r, a, b) {
  const d = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), c = part(g.cyl6, m, [r, d.length(), r], a.map((v, i) => (v + b[i]) / 2), o);
  c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return c;
}
// A ridge tent with a cream doorway at the front (+z), standing at x, z.
function tent(o, cloth, trim, [w, h, l], x = 0, z = 0) {
  const front = z + l / 2;
  part(prism, cloth, [w, h, l], [x, 0.6, z], o);
  part(prism, trim, [w * 0.2, h * 0.2, l + 1.4], [x, 0.6 + h * 0.82, z], o);
  part(prism, trim, [w * 0.56, h * 0.76, 0.8], [x, 0.6, front], o);
  part(prism, mat(HOLE), [w * 0.46, h * 0.66, 1.2], [x, 0.6, front], o);
}
// A line of little flags between two points.
function flags(o, colors, a, b, n = 7) {
  let last = a;
  for (let i = 1; i <= n; i++) {
    const t = i / n, p = a.map((v, k) => v + (b[k] - v) * t - (k === 1 ? Math.sin(t * Math.PI) * 5 : 0));
    rod(o, mat(CREAM), 0.2, last, p);
    if (i < n) { const f = part(g.cone, mat(colors[i % colors.length]), [1.7, 3.6, 0.4], [p[0], p[1] - 2, p[2]], o); f.rotation.z = Math.PI; }
    last = p;
  }
}

// Looks for the tent from the King's shop (coins.js). The banners and flags stay in your team's colour.
export const TENTS = { bigtop: { cloth: '#6d28d9', trim: '#ffc61a', poles: GOLD }, starry: { cloth: '#2a45d8', trim: '#c9d6ff', poles: '#c3cbe0' } };
const star = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, r = i % 2 ? 0.42 : 1; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } return new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false }); })();
const moon = (() => { const s = new THREE.Shape(); s.absarc(0, 0, 1, 0.9, Math.PI * 2 - 0.9, false); s.absarc(0.62, 0, 0.78, Math.PI * 2 - 1.75, 1.75, true); return new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false }); })();
// Something flat on the slope of a ridge tent. s: which side. up: 0 at the ground, 1 at the ridge.
function onSlope(o, geo, m, size, [w, h], s, up, z) {
  const q = part(geo, m, [size, size, 1.6], [s * (w / 2) * (1 - up), 0.6 + h * up, z], o);
  q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(s * h, w / 2, 0).normalize()); return q;
}
// The tent in the middle. skin: one of TENTS, or none.
export function campTent({ team, color, level, lantern, skin }) {
  const k = TENTS[skin], o = new THREE.Group(), cloth = mat(k?.cloth || color), cream = mat(k?.trim || CREAM), pole = level >= 10 ? mat(GOLD) : k ? mat(k.poles) : dark(), spots = [], banners = [];
  const W = 42 + level, H = 38 + level, L = 46, F = L / 2 - 4;
  part(g.cyl, mat('#cdb684'), [44, 1, 44], [0, 0.4, 0], o);
  tent(o, cloth, cream, [W, H, L], 0, -4);
  if (skin === 'bigtop') { // gold stripes, a scalloped edge and a crown on top
    for (let z = -23; z <= 14; z += 9.2) part(prism, cream, [W + 0.9, H + 0.5, 3.6], [0, 0.6, z], o);
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const f = part(g.cone, mat(i % 2 ? k.cloth : k.trim), [2.7, 4.6, 0.7], [s * (W / 2 + 0.3), 3.4, -24 + i * 5], o); f.rotation.set(Math.PI, Math.PI / 2, 0); }
    const y = H + 3; part(g.cyl, cream, [4.6, 3.4, 4.6], [0, y, -4], o); part(g.ball, mat('#d5304a'), [3.6, 3, 3.6], [0, y + 1.6, -4], o);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; part(g.cone, cream, [1.4, 5, 1.4], [Math.sin(a) * 4, y + 3.6, -4 + Math.cos(a) * 4], o); part(g.ball, mat('#fff3d2'), [0.8, 0.8, 0.8], [Math.sin(a) * 4, y + 6.4, -4 + Math.cos(a) * 4], o); }
  } else if (skin === 'starry') { // stars and a moon on both sides
    const gold = mat('#ffd75e', { emissive: '#ffb820', emissiveIntensity: 0.45 });
    for (const s of [-1, 1]) {
      onSlope(o, moon, gold, 6.4, [W, H], s, 0.55, s * 9 - 4);
      for (const [u, z, r] of [[0.2, -20, 2.6], [0.36, -10, 1.7], [0.62, -19, 2], [0.18, 1, 1.8], [0.42, 12, 2.4], [0.72, 2, 1.6], [0.16, 14, 1.5], [0.8, -12, 1.4], [0.3, -2, 1.3]]) if (Math.hypot(z - (s * 9 - 4), (u - 0.55) * H) > 8) onSlope(o, star, gold, r, [W, H], s, u, z);
    }
  }
  for (const z of [F + 1.5, -L / 2 - 5.5]) { part(g.cyl, pole, [1.1, H + 5, 1.1], [0, (H + 5) / 2, z], o); if (level >= 10) part(g.ball, mat(GOLD), [2, 2, 2], [0, H + 5.5, z], o); }
  for (const s of [-1, 1]) for (const z of [-20, 0, 14]) { // guy ropes and pegs
    rod(o, cream, 0.25, [s * W * 0.27, H * 0.46, z], [s * (W / 2 + 7), 0.8, z]);
    part(g.cyl, dark(), [0.7, 3, 0.7], [s * (W / 2 + 7), 1.6, z], o);
  }
  // rails for birds to sit on, either side of the door
  for (const s of [-1, 1]) {
    for (const x of [15, 33]) part(g.cyl, wood(), [0.9, 13, 0.9], [s * x, 6.5, 33], o);
    across(o, dark(), 0.7, 21, [s * 24, 12.6, 33]);
    for (let i = 0; i < 4; i++) spots.push([s * (17 + i * 4.7), 13, 33]);
  }
  if (level >= 2) { part(g.box, mat('#b4573a'), [13, 0.5, 17], [0, 1.2, F + 11], o); for (const z of [F + 5, F + 11, F + 17]) part(g.box, cream, [13.2, 0.6, 1.4], [0, 1.25, z], o); }
  if (level >= 3) {
    for (const x of [-11, 11]) part(g.cyl, pole, [0.8, 21, 0.8], [x, 10.5, F + 15], o);
    const c = part(g.box, cloth, [25, 0.8, 17], [0, 23.5, F + 8], o); c.rotation.x = 0.28;
    part(g.box, cream, [25, 3, 0.6], [0, 19.9, F + 16.4], o);
  }
  const side = (s) => tent(o, cream, cloth, [22, 21, 26], s * (W / 2 + 4), -14);
  if (level >= 4) side(-1);
  if (level >= 6) side(1);
  if (level >= 5) for (const x of [-15, 15]) { part(g.cyl, pole, [0.8, 17, 0.8], [x, 8.5, F + 6], o); part(g.ball, lantern, [2, 2.5, 2], [x, 18.5, F + 6], o); }
  const bx = [-37, 37];
  for (const x of level >= 8 ? bx : bx.slice(1)) {
    part(g.cyl, pole, [1.3, 54, 1.3], [x, 27, 14], o); part(g.box, pole, [18, 1.8, 1.8], [x, 52, 14], o);
    const b = new THREE.Group(); b.position.set(0, 0, 14); o.add(b); banners.push(b); hung(b, team, color, 14, 20, x, 52, 1.8);
  }
  if (level >= 7) for (const x of bx) flags(o, [color, CREAM, GOLD], [0, H + 4, F + 1.5], [x, level >= 8 || x > 0 ? 50 : 16, 14]);
  if (level >= 9) { // a round tent rising behind
    part(g.cyl, cream, [17, 34, 17], [0, 17, -30], o); part(g.cyl, cloth, [17.4, 4, 17.4], [0, 33, -30], o);
    part(g.cone, cloth, [21, 22, 21], [0, 46, -30], o); part(g.ball, mat(GOLD), [2, 2, 2], [0, 58, -30], o);
  }
  if (level >= 10) { // the golden bird over the door
    const y = H + 9, gold = mat(GOLD);
    part(g.ball, gold, [3.6, 3.4, 5], [0, y, F + 1.5], o); part(g.ball, gold, [2.4, 2.4, 2.4], [0, y + 3.8, F + 5], o);
    part(g.cone, gold, [0.9, 2.4, 0.9], [0, y + 3.6, F + 8], o).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) part(g.ball, gold, [6, 0.8, 3], [s * 6, y + 2, F], o).rotation.z = s * 0.5;
  }
  return { o, spots, banners, top: Math.max(60, level >= 9 ? 64 : 0) };
}

// A plot waiting for its building: string between four pegs, and a sign.
function plot() {
  const o = new THREE.Group(), c = [[-14, -10], [14, -10], [14, 10], [-14, 10]];
  part(g.box, mat('#d9c48e'), [28, 0.8, 20], [0, 0.6, 0], o);
  c.forEach(([x, z], i) => { const [x2, z2] = c[(i + 1) % 4]; part(g.cyl, dark(), [0.8, 6, 0.8], [x, 3, z], o); rod(o, mat(CREAM), 0.3, [x, 4.8, z], [x2, 4.8, z2]); });
  part(g.box, wood(), [1.6, 13, 1.6], [0, 6.5, 0], o); part(g.box, mat('#c89a62'), [15, 8, 1.4], [0, 13, 0.8], o);
  for (const s of [[7, 1.6], [1.6, 5.6]]) part(g.box, mat(CREAM), [...s, 0.5], [0, 13, 1.7], o); // a plus: build here
  return { o, top: 22 };
}

const BUILD = {
  // Little tents for more birds, one more at each look.
  bunks(stage, color) {
    const o = new THREE.Group(), spots = [], n = stage + 1, at = [[0, 0]], two = [[-11, 0], [11, 0]], three = [[-17, 2], [0, -9], [17, 2]], four = [[-19, 6], [-9, -12], [11, -12], [19, 6]];
    part(g.cyl, mat('#cdb684'), [18 + stage * 5, 0.8, 16 + stage * 4], [0, 0.4, 0], o);
    [at, two, three, four][stage].forEach(([x, z], i) => {
      const h = 17 + (n === 1 ? 4 : 0);
      tent(o, mat(i % 2 ? CREAM : color), mat(i % 2 ? color : CREAM), [17, h, 20], x, z);
      for (let k = 0; k < 3; k++) spots.push([x, h + 0.8, z - 6 + k * 6]);
      if (stage === 3) part(g.ball, mat(GOLD), [1.3, 1.3, 1.3], [x, h + 1.4, z + 10], o);
    });
    return { o, spots, top: 32 };
  },
  // A fire with a cooking pot, and more seats round it as it grows.
  fire(stage, color, lantern) {
    const o = new THREE.Group(), k = 1 + stage * 0.16, iron = mat(stage === 3 ? GOLD : '#3d4046');
    part(g.cyl, mat(stage >= 2 ? '#bfb093' : '#c8a978'), [22, 1.2, 22], [0, 0.6, 0], o);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; part(g.rock, mat(ROCK), [2.6, 2.2, 2.6], [Math.cos(a) * 8 * k, 2, Math.sin(a) * 8 * k], o); }
    for (const r of [0.4, 1.5, 2.6]) { const l = part(g.cyl, dark(), [1.3, 13, 1.3], [0, 2.6, 0], o); l.rotation.set(0, r, Math.PI / 2); }
    const flame = new THREE.Group(); flame.position.y = 2; o.add(flame);
    part(g.cone, mat('#ff8a1e', { emissive: '#ff6a00', emissiveIntensity: 0.9 }), [4.6 * k, 12 * k, 4.6 * k], [0, 6 * k, 0], flame);
    part(g.cone, mat('#ffd36b', { emissive: '#ffb020', emissiveIntensity: 0.9 }), [2.8 * k, 7 * k, 2.8 * k], [0, 4 * k, 2.4], flame);
    for (const x of [-12, 12]) part(g.cyl, stage >= 2 ? iron : wood(), [1, 27, 1], [x, 13.5, 0], o);
    across(o, stage >= 2 ? iron : wood(), 0.8, 27, [0, 26, 0]);
    part(g.cyl, iron, [0.3, 4, 0.3], [0, 24, 0], o); part(g.ball, iron, [5.4, 4.4, 5.4], [0, 19.5, 0], o); part(g.cyl, mat('#c9793a'), [4.4, 0.6, 4.4], [0, 22.4, 0], o);
    for (let i = 0; i <= stage; i++) { // log seats, leaving the front open
      const a = [Math.PI, Math.PI / 2, -Math.PI / 2, Math.PI * 0.75][i], s = new THREE.Group(); s.position.set(Math.sin(a) * 19, 0, Math.cos(a) * 19); s.rotation.y = a; o.add(s);
      across(s, dark(), 2.4, 14, [0, 3, 0]); if (stage >= 2) part(g.box, mat(color), [9, 0.8, 5], [0, 5.4, 0], s);
    }
    if (stage >= 1) for (const x of [-20, 20]) { part(g.cyl, wood(), [0.8, 18, 0.8], [x, 9, 10], o); part(g.ball, lantern, [1.7, 2.1, 1.7], [x, 19, 10], o); }
    return { o, flame, top: 36 };
  },
  // A giant rucksack under a tarp, with crates and sacks piling up beside it.
  pack(stage, color) {
    const o = new THREE.Group(), k = 1 + stage * 0.1, bag = mat('#4f7a4a'), strap = mat(stage === 3 ? GOLD : '#b5793a');
    part(g.box, mat('#cdb684'), [40, 0.9, 28], [0, 0.5, 0], o);
    const b = new THREE.Group(); b.scale.setScalar(k); o.add(b);
    part(g.box, bag, [15, 20, 10], [0, 11, -1], b); part(g.box, mat('#416a3e'), [16, 5, 11.4], [0, 21, -0.6], b);
    part(g.box, mat('#5f8c58'), [10, 8, 3.4], [0, 7, 5], b); for (const x of [-9, 9]) part(g.box, mat('#5f8c58'), [3.4, 9, 7], [x, 7, -1], b);
    for (const x of [-4.4, 4.4]) { part(g.box, strap, [1.5, 11, 0.6], [x, 17, 5.2], b); part(g.box, mat(GOLD), [2.1, 1.8, 0.9], [x, 13, 5.4], b); }
    across(b, mat(color), 3.4, 21, [0, 27, -1]); for (const x of [-6, 6]) across(b, strap, 3.7, 1.4, [x, 27, -1]);
    for (let i = 0; i < 1 + stage * 2; i++) {
      const s = i % 2 ? -1 : 1, x = s * (15 + (i >> 2) * 3), z = [8, 8, -2, -2, 14, 14, 3][i];
      if (i % 3 === 1) part(g.ball, mat('#e6d3a3'), [3, 3.4, 2.8], [x, 3.6, z], o); else part(g.box, mat('#b07a44'), [6, 6, 6], [x, 3.8, z], o).rotation.y = i * 0.4;
    }
    if (stage >= 1) { // a tarp overhead
      for (const x of [-20, 20]) { part(g.cyl, wood(), [0.9, 42, 0.9], [x, 21, -12], o); part(g.cyl, wood(), [0.9, 35, 0.9], [x, 17.5, 13], o); }
      part(g.box, mat(stage >= 2 ? color : CREAM), [44, 0.9, 30], [0, 39, 0.5], o).rotation.x = 0.27;
    }
    return { o, top: stage ? 52 : 40 };
  },
  // A brass telescope, on a taller wooden stand each time.
  glass(stage, color, lantern) {
    const o = new THREE.Group(), h = [1, 11, 20, 28][stage], w = 24, brass = mat(stage === 3 ? '#ffc61a' : BRASS);
    if (stage) {
      for (const x of [-w / 2 + 1, w / 2 - 1]) for (const z of [-w / 2 + 1, w / 2 - 1]) part(g.box, wood(), [2, h, 2], [x, h / 2, z], o);
      for (const s of [-1, 1]) rod(o, dark(), 0.7, [-w / 2 + 1, 1, s * (w / 2 - 1)], [w / 2 - 1, h - 1, s * (w / 2 - 1)]);
      for (let y = 3; y < h; y += 4) across(o, dark(), 0.6, 7, [0, y, w / 2 + 1]);
      for (const x of [-3.5, 3.5]) part(g.box, wood(), [1, h, 1], [x, h / 2, w / 2 + 1], o);
    }
    part(g.box, mat(stage ? '#b07a44' : '#cdb684'), [w + 2, 1.6, w + 2], [0, h, 0], o);
    if (stage >= 2) for (const x of [-w / 2, w / 2]) { part(g.box, mat(color), [0.8, 5, w], [x, h + 4, 0], o); for (const z of [-w / 2, w / 2]) part(g.cyl, wood(), [0.8, 8, 0.8], [x, h + 4, z], o); }
    const y = h + 16;
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.5; rod(o, dark(), 0.8, [0, y, 0], [Math.cos(a) * 8, h + 0.8, Math.sin(a) * 8]); }
    part(g.ball, brass, [2, 2, 2], [0, y, 0], o);
    const t = new THREE.Group(); t.position.set(0, y + 2, 0); t.rotation.set(-0.4, Math.PI - 0.45, 0, 'YXZ'); o.add(t); // looking outwards
    along(t, brass, 3.2, 13, [0, 0, 7]); along(t, mat('#7a4f2b'), 2.5, 12, [0, 0, -4]); along(t, brass, 1.7, 6, [0, 0, -12]); along(t, brass, 3.8, 1.8, [0, 0, 13.5]); along(t, mat('#9fd6e8'), 3, 0.5, [0, 0, 14.5]);
    if (stage === 3) part(g.ball, lantern, [2, 2.5, 2], [w / 2, h + 10, w / 2], o);
    return { o, top: h + 34 };
  },
  // A brass horn on a post that birds can hear from far away; bigger, then with a stone base and banners.
  whistle(stage, color) {
    const o = new THREE.Group(), k = 1 + stage * 0.22, brass = mat(stage === 3 ? '#ffc61a' : BRASS), y = 24 + stage * 4;
    part(g.cyl, mat(stage >= 2 ? '#d8ccb0' : '#cdb684'), [16, stage >= 2 ? 4 : 1, 16], [0, stage >= 2 ? 2 : 0.5, 0], o);
    if (stage >= 2) part(g.cyl, mat('#bfb093'), [11, 4, 11], [0, 5.6, 0], o);
    part(g.cyl, wood(), [1.8, y, 1.8], [0, y / 2, 0], o);
    for (const s of [-1, 1]) rod(o, dark(), 0.9, [s * 8, 1, 0], [0, y * 0.55, 0]);
    const h = new THREE.Group(); h.position.set(0, y + 2, 0); h.rotation.x = -0.25; h.scale.setScalar(k); o.add(h);
    along(h, brass, 1.5, 14, [0, 0, -4]); along(h, mat(DARK), 2, 2, [0, 0, -11]);
    const bell = part(g.cone, brass, [7, 15, 7], [0, 0, 8], h); bell.rotation.x = -Math.PI / 2;
    along(h, mat('#8a5a1c'), 5.6, 0.5, [0, 0, 15.6]);
    for (let i = 0; i < 2 + stage; i++) { const a = (i / (2 + stage)) * Math.PI * 2; rod(o, mat(CREAM), 0.25, [0, y - 2, 0], [Math.cos(a) * 14, y * 0.45, Math.sin(a) * 14]); part(g.cone, mat(i % 2 ? CREAM : color), [1.8, 5, 0.6], [Math.cos(a) * 14, y * 0.45 - 2.5, Math.sin(a) * 14], o).rotation.z = Math.PI; }
    return { o, top: y + 18 };
  },
};
export const campBuilding = (k, stage, color, lantern) => (stage < 0 ? plot() : BUILD[k](stage, color, lantern));

// The camp on the main map: the same tent at the same level, with small versions of the buildings you've built round it.
const MAP_SPOTS = { bunks: -52, fire: 52, pack: 118, glass: -122, whistle: 180 };
export function campMapModel({ team, color, level = 1, kit = {}, skin }) {
  const o = new THREE.Group(), s = new THREE.Group(), lantern = win('#ffd36b'); o.add(s);
  shadow(o, Object.values(kit).some(Boolean) ? 45 : 34); // the floodlights stand just outside this, clear of the buildings
  const t = campTent({ team, color, level, lantern, skin }); t.o.scale.setScalar(0.72); s.add(t.o);
  for (const [k, deg] of Object.entries(MAP_SPOTS)) {
    if (!kit[k]) continue;
    const a = (deg * Math.PI) / 180, b = campBuilding(k, kitStage(k, kit[k]), color, lantern).o;
    b.scale.setScalar(0.46); b.position.set(Math.sin(a) * 43, 0, Math.cos(a) * 43); b.rotation.y = a + Math.PI; s.add(b);
  }
  return { group: o, spin: null, sway: null };
}

// Just the tent, for its picture in the shop.
export const tentPic = (team, color, skin) => campTent({ team, color, level: 5, lantern: win('#ffd36b'), skin }).o;

// Round the clearing: pegs and rope instead of a wall, with flags, then lanterns, then golden tops.
export function campRope(o, R, stage, color, lantern) {
  const n = 40, at = (a, y) => [Math.sin(a) * R, y, Math.cos(a) * R];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2;
    if (Math.abs(Math.atan2(Math.sin(a + 0.08), Math.cos(a + 0.08))) < 0.17) continue; // the way in
    part(g.cyl, wood(), [1.1, 10, 1.1], at(a, 5), o);
    for (const y of [8.5, 4.5]) rod(o, mat(CREAM), 0.35, at(a, y), at(b, y));
    if (stage >= 1) { const f = part(g.cone, mat(i % 2 ? color : CREAM), [2.2, 5, 0.6], at((a + b) / 2, 6), o); f.rotation.set(0, (a + b) / 2, Math.PI); }
    if (stage >= 2 && i % 5 === 0) part(g.ball, lantern, [1.8, 2.2, 1.8], at(a, 12), o);
    else if (stage === 3) part(g.ball, mat(GOLD), [1.6, 1.6, 1.6], at(a, 11), o);
  }
}
