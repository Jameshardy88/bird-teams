// Your nest as its own little place: a 3D clearing with the nest in the middle and each building
// around it. Buildings change look as they level up (levels 1, 4, 7 and 10), and your birds sit on the roost.
import * as THREE from '../vendor/three.module.min.js';
import { DAY, GEOM as g, mat, part, birdModel, leafy, kingFigure } from './models.js?v=327';
import { crown, trunk as trunkShape, joinUp } from './scenery.js?v=327';
import { groundTile } from './ground.js?v=327';
import { nestTreeModel } from './nesttree.js?v=327';
import { royalModel, ROYAL_FEET } from './royalshapes.js?v=327';
import { campTent, campBuilding, campRope, kitStage } from './campscene.js?v=327';
import { ART_DECOR, ART_SPOTS } from './artdecor.js?v=327';
import { RING, SPOTS, ROYAL_SPOTS, TREES, LAND, rad, outline, shapeAt, nearest, closest, free, arrange, scaffoldOf } from './nestlayout.js?v=327';

// Which look a level gets: 0 for levels 1 to 3, 1 for 4 to 6, 2 for 7 to 9, 3 for level 10.
export const stageOf = (lvl) => (lvl >= 10 ? 3 : lvl >= 7 ? 2 : lvl >= 4 ? 1 : 0);

const WOOD = '#9a6a3c', DARKWOOD = '#6b4423', STONE = '#d8ccb0', STONE2 = '#bfb093', GOLD = '#e0a43a', THATCH = '#d9b25a', TERRA = '#b4573a';
const glow = (c, k = 1.2) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: k });
const LANTERN = glow('#ffd36b', 0.9);

// Poles, planks and a ladder round something that's being upgraded. r: how far out from its middle, h: how tall.
// Round a building, only as wide as the ground kept clear for it (nestlayout.js), so it never pokes into a decoration.
function scaffoldBox([cx, cz, hx, hz], h) {
  const o = new THREE.Group(), pole = mat('#c9a063'), plank = mat('#e0bd84'), px = hx - 6;
  for (const x of [cx - px, cx + px]) for (const z of [cz - hz, cz + hz]) part(g.cyl, pole, [0.9, h, 0.9], [x, h / 2, z], o);
  for (let y = 11; y < h; y += 13) for (const z of [cz - hz, cz + hz]) part(g.box, plank, [px * 2 + 5, 0.9, 3.6], [cx, y, z], o);
  for (const x of [-2.4, 2.4]) part(g.box, mat(DARKWOOD), [0.8, h, 0.8], [cx + px / 2 + x, h / 2, cz + hz + 1.4], o);
  for (let y = 4; y < h; y += 5) part(g.box, mat(DARKWOOD), [5, 0.7, 0.7], [cx + px / 2, y, cz + hz + 1.4], o);
  o.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return o;
}
function scaffold(r, h) {
  const o = new THREE.Group(), pole = mat('#c9a063'), plank = mat('#e0bd84'), c = [-r, r];
  for (const x of c) for (const z of c) part(g.cyl, pole, [0.9, h, 0.9], [x, h / 2, z], o);
  for (let y = 11; y < h; y += 13) for (const s of c) {
    part(g.box, plank, [r * 2 + 5, 0.9, 3.6], [0, y, s], o);
    part(g.box, plank, [3.6, 0.9, r * 2 + 5], [s, y, 0], o);
  }
  for (const x of [-2.4, 2.4]) part(g.box, mat(DARKWOOD), [0.8, h, 0.8], [x + r / 2, h / 2, r + 3], o);
  for (let y = 4; y < h; y += 5) part(g.box, mat(DARKWOOD), [5, 0.7, 0.7], [r / 2, y, r + 3], o);
  o.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return o;
}

// A pitched roof: a box rotated 45 degrees and squashed, sitting on top of walls.
const ROOF = new THREE.CylinderGeometry(0, 1, 1, 4, 1).rotateY(Math.PI / 4);
function roof(o, w, d, h, y, color) { return part(ROOF, mat(color), [w * 0.75, h, d * 0.75], [0, y + h / 2, 0], o); }

const BUILD = {
  // Rows of perches for birds to sit on, under a roof. More rows and better materials as it grows.
  roost(stage, color) {
    const o = new THREE.Group(), spots = [];
    const post = stage >= 2 ? mat(STONE) : mat(WOOD), bar = mat(DARKWOOD);
    const rows = 2 + stage, W = 34, H = 12 + rows * 7;
    part(g.box, mat(stage >= 2 ? STONE2 : '#b89a6a'), [W + 8, 2, 20], [0, 1, 0], o);
    for (const x of [-W / 2, W / 2]) for (const z of [-7, 7]) part(stage >= 2 ? g.cyl6 : g.box, post, stage >= 2 ? [1.8, H, 1.8] : [2.4, H, 2.4], [x, H / 2 + 2, z], o);
    for (let r = 0; r < rows; r++) {
      const y = 9 + r * 7;
      for (const z of [-4, 4]) {
        part(g.cyl, bar, [0.7, W, 0.7], [0, y, z], o).rotation.z = Math.PI / 2;
        for (let i = 0; i < 5; i++) spots.push([-W / 2 + 4 + i * ((W - 8) / 4), y + 0.8, z]);
      }
    }
    const roofCol = stage === 0 ? THATCH : stage === 1 ? '#8a5a35' : stage === 2 ? TERRA : color;
    part(g.box, mat(DARKWOOD), [W + 6, 1.5, 22], [0, H + 2.5, 0], o);
    roof(o, W + 10, 26, 10 + stage * 2, H + 3, roofCol);
    if (stage === 3) part(g.ball, mat(GOLD), [2.2, 2.2, 2.2], [0, H + 15 + stage * 2, 0], o);
    if (stage >= 1) for (const x of [-W / 2 - 3, W / 2 + 3]) part(g.ball, LANTERN, [1.3, 1.6, 1.3], [x, H - 2, 9], o);
    return { o, spots, top: H + 16 };
  },
  // A training yard: targets to fly at and a tall practice pole.
  perch(stage, color) {
    const o = new THREE.Group();
    part(g.cyl, mat(stage >= 2 ? STONE2 : '#c8a978'), [22, 2, 22], [0, 1, 0], o);
    if (stage >= 2) part(g.cyl, mat(STONE), [23, 1, 23], [0, 2.2, 0], o);
    const pole = stage >= 2 ? mat(STONE) : mat(WOOD);
    part(g.cyl, pole, [1.4, 36, 1.4], [0, 20, 0], o);
    for (let i = 0; i < 2 + stage; i++) {
      const y = 12 + i * 7, c = part(g.cyl, mat(DARKWOOD), [0.6, 16, 0.6], [0, y, 0], o);
      c.rotation.z = Math.PI / 2; c.rotation.y = i * 0.9;
    }
    part(g.ball, mat(stage === 3 ? GOLD : DARKWOOD), [2, 2, 2], [0, 39, 0], o);
    // targets: rings of red and cream on a stand
    const n = 1 + stage;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.6, x = Math.cos(a) * 14, z = Math.sin(a) * 14;
      const t = new THREE.Group(); t.position.set(x, 0, z); t.rotation.y = -a + Math.PI / 2; o.add(t);
      part(g.box, mat(DARKWOOD), [1, 10, 1], [0, 5, -1], t);
      [[5, '#f6eedb'], [3.8, '#c0392b'], [2.5, '#f6eedb'], [1.2, '#c0392b']].forEach(([r, c], j) => {
        const d = part(g.cyl, mat(c), [r, 0.6 + j * 0.15, r], [0, 11, j * 0.15], t); d.rotation.x = Math.PI / 2;
      });
    }
    if (stage === 3) for (const x of [-20, 20]) { part(g.cyl, mat(GOLD), [0.6, 16, 0.6], [x, 8, -16], o); part(g.box, mat(color), [6, 8, 0.4], [x + 3.2, 12, -16], o); }
    return { o, top: 46 };
  },
  // Where resources are kept safe: a barn that grows into a stone hall, with crates and sacks outside.
  storehouse(stage, color) {
    const o = new THREE.Group();
    const W = 26 + stage * 4, D = 20 + stage * 2, H = 13 + stage * 3;
    const wall = mat(stage === 0 ? '#a8784a' : stage === 1 ? '#efe2c4' : STONE);
    part(g.box, mat(STONE2), [W + 2, 2, D + 2], [0, 1, 0], o);
    part(g.box, wall, [W, H, D], [0, H / 2 + 2, 0], o);
    if (stage === 1) {
      for (const x of [-W / 2, -W / 6, W / 6, W / 2]) part(g.box, mat(DARKWOOD), [1.2, H, D + 0.4], [x, H / 2 + 2, 0], o);
      part(g.box, mat(DARKWOOD), [W + 0.4, 1.2, D + 0.4], [0, H / 2 + 2, 0], o);
    }
    part(g.box, mat(DARKWOOD), [9, 10, 0.8], [0, 7, D / 2 + 0.3], o);
    part(g.box, mat(GOLD), [1, 1, 0.6], [3, 7, D / 2 + 0.8], o);
    roof(o, W + 4, D + 6, 10 + stage, H + 2, stage === 0 ? THATCH : stage === 3 ? color : TERRA);
    const crate = mat('#b07a44'), sack = mat('#e6d3a3');
    for (let i = 0; i < 2 + stage * 2; i++) {
      const x = -W / 2 + 3 + (i % 4) * 5.5, z = D / 2 + 5 + Math.floor(i / 4) * 5;
      if (i % 2) part(g.ball, sack, [2.4, 2.6, 2.2], [x, 2.6, z], o); else part(g.box, crate, [4, 4, 4], [x, 2, z], o).rotation.y = i * 0.4;
    }
    if (stage === 3) for (let i = 0; i < 4; i++) part(g.cyl, mat(GOLD), [1.6, 0.6, 1.6], [W / 2 - 4, 0.6 + i * 0.7, D / 2 + 6], o);
    return { o, top: H + 16 + stage };
  },
  // A lookout: a wooden scaffold that becomes a tall stone tower with a lamp on top.
  lookout(stage, color) {
    const o = new THREE.Group();
    const H = 40 + stage * 10;
    if (stage <= 1) {
      const w = stage ? 12 : 10, post = mat(WOOD);
      for (const x of [-w / 2, w / 2]) for (const z of [-w / 2, w / 2]) part(g.box, post, [1.8, H, 1.8], [x, H / 2, z], o);
      for (let y = 8; y < H; y += 10) for (const s of [-1, 1]) { const b = part(g.box, mat(DARKWOOD), [w, 0.8, 0.8], [0, y, s * w / 2], o); b.rotation.z = s * 0.5; }
      if (stage) part(g.box, mat('#a8784a'), [w, H * 0.4, w], [0, H * 0.8, 0], o);
      part(g.box, mat(DARKWOOD), [w + 6, 1.4, w + 6], [0, H, 0], o);
      roof(o, w + 8, w + 8, 8, H + 7, stage ? '#8a5a35' : THATCH);
      for (const x of [-(w + 5) / 2, (w + 5) / 2]) part(g.box, post, [1, 6, 1], [x, H + 3.5, 0], o);
    } else {
      part(g.cyl, mat(STONE), [8, H, 8], [0, H / 2, 0], o);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; part(g.box, mat(STONE), [3, 4, 3], [Math.cos(a) * 8, H + 2, Math.sin(a) * 8], o); }
      for (const y of [H * 0.35, H * 0.65]) part(g.box, mat('#4a3424'), [2.4, 4, 0.6], [0, y, 8], o);
      part(g.cone, mat(stage === 3 ? color : TERRA), [9, 14, 9], [0, H + 11, 0], o);
      if (stage === 3) part(g.ball, mat(GOLD), [1.8, 1.8, 1.8], [0, H + 19, 0], o);
    }
    part(g.ball, LANTERN, [2, 2.4, 2], [0, H + 3, 0], o);
    return { o, top: H + 24 };
  },
  // The migration tree: a big tree hung with lanterns, crowned with a beacon at the top level.
  signal(stage) {
    const o = new THREE.Group();
    const s = 1 + stage * 0.18;
    part(g.cyl, mat('#7a4f2b'), [3 * s, 28 * s, 3 * s], [0, 14 * s, 0], o);
    const leaf = [leafy('#a3cb70', true), leafy('#92b963', true)];
    [[0, 34, 0, 15], [-10, 28, 3, 10], [10, 29, -2, 11], [2, 42, -4, 10], [-4, 30, -9, 9]].forEach(([x, y, z, r], i) => part(crown('puff'), leaf[i % 2], [r * s, r * s * 0.85, r * s], [x * s, y * s, z * s], o));
    const n = 2 + stage * 2;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, x = Math.cos(a) * 12 * s, z = Math.sin(a) * 12 * s, y = (22 + (i % 3) * 5) * s;
      part(g.cyl, mat('#3b2a1a'), [0.15, 4, 0.15], [x, y + 2, z], o);
      part(g.ball, LANTERN, [1.4, 1.8, 1.4], [x, y, z], o);
    }
    if (stage === 3) { part(g.cyl, mat(GOLD), [3, 3, 3], [0, 52 * s, 0], o); part(g.cone, glow('#ff9f3a', 1.4), [2.4, 5, 2.4], [0, 55.5 * s, 0], o); }
    return { o, top: 62 * s };
  },
};

// Decorations bought with trade goods from expeditions (see goods.js), and where they stand: in the gaps between the buildings.
const DECOR = {
  fountain(o) {
    part(g.cyl, mat(STONE2), [13, 4, 13], [0, 2, 0], o); part(g.cyl, mat('#7cc7dd'), [11, 0.8, 11], [0, 4, 0], o);
    part(g.cyl, mat(STONE), [2.4, 12, 2.4], [0, 8, 0], o); part(g.cyl, mat(STONE2), [6.5, 1.8, 6.5], [0, 13, 0], o); part(g.cyl, mat('#7cc7dd'), [5.6, 0.6, 5.6], [0, 14, 0], o);
    part(g.ball, mat('#c8edf6'), [1.8, 3.4, 1.8], [0, 16.5, 0], o);
  },
  pyramid(o) {
    for (let i = 0; i < 6; i++) part(g.box, mat(i % 2 ? '#e3c27c' : '#d9b46a'), [27 - i * 4.4, 3.4, 27 - i * 4.4], [0, 1.7 + i * 3.4, 0], o);
    part(ROOF, mat('#ffc61a'), [2.6, 3.6, 2.6], [0, 22.2, 0], o);
  },
  lanterns(o) {
    for (const x of [-11, 11]) { part(g.cyl, mat(DARKWOOD), [1.1, 24, 1.1], [x, 12, 0], o); part(g.ball, mat(GOLD), [1.6, 1.6, 1.6], [x, 24.6, 0], o); }
    part(g.box, mat(DARKWOOD), [24, 1, 1], [0, 22.5, 0], o);
    const red = glow('#e8402f', 0.35);
    for (const [x, y] of [[-7, 17], [0, 16], [7, 17]]) { part(g.cyl, mat('#3b2a1a'), [0.2, 5, 0.2], [x, y + 3.5, 0], o); part(g.ball, red, [2.9, 3.3, 2.9], [x, y, 0], o); for (const s of [-1, 1]) part(g.cyl, mat(GOLD), [1.5, 0.8, 1.5], [x, y + s * 3.1, 0], o); }
  },
  cactus(o) {
    part(g.cyl, mat('#dcb377'), [13, 1.6, 13], [0, 0.8, 0], o);
    const green = mat('#5f9a4a'), arm = (x, y, z, h, r) => { part(g.cyl, green, [r, h, r], [x, y + h / 2, z], o); part(g.ball, green, [r, r, r], [x, y + h, z], o); };
    arm(0, 1, 0, 20, 3); arm(7, 9, 0, 7, 1.9); arm(-6.6, 6, 0, 8, 1.9); arm(6, 1, 7, 5, 2.4); arm(-6, 1, 6, 3.4, 2.8);
    part(g.box, green, [6, 2.6, 2.6], [4.6, 9.4, 0], o); part(g.box, green, [6, 2.6, 2.6], [-4.4, 6.6, 0], o);
    for (const [x, y, z] of [[0, 24.4, 0], [7, 18, 0], [-6, 7.4, 6]]) part(g.ball, mat('#f48fb1'), [1.5, 1.2, 1.5], [x, y, z], o);
    for (const [x, z] of [[9, -5], [-9, -3], [0, 10]]) part(g.rock, mat('#c98f5e'), [2.2, 1.6, 2], [x, 2, z], o);
  },
  palm(o) {
    part(g.cyl, mat('#efdba6'), [12, 1.4, 12], [0, 0.7, 0], o);
    for (let i = 0; i < 6; i++) part(g.cyl, mat(i % 2 ? '#a87b4c' : '#96693d'), [1.9 - i * 0.12, 5, 1.9 - i * 0.12], [i * i * 0.18, 3.2 + i * 4.6, 0], o);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2, m = mat(i % 2 ? '#6fae4c' : '#5c9c40');
      for (const [d, y, l] of [[4.5, 29.4, 9], [11, 27.2, 7]]) { const f = part(g.box, m, [l, 0.8, 3.4], [4.6 + Math.cos(a) * d, y, Math.sin(a) * d], o); f.rotation.order = 'YZX'; f.rotation.y = -a; f.rotation.z = d > 5 ? -0.6 : -0.08; }
    }
    for (const [x, z] of [[2.6, 1.6], [6.4, 1.2], [4.4, -2]]) part(g.ball, mat('#7a4f2b'), [1.6, 1.6, 1.6], [x, 27.4, z], o);
  },
  // From the King's Coins shop (coins.js).
  chest(o) {
    for (const z of [-5.2, 0, 5.2]) part(g.box, mat(z ? '#8a5530' : '#9c6338'), [22, 9, 5], [0, 5, z], o);
    const lid = new THREE.Group(); lid.position.set(0, 9.6, -7.6); lid.rotation.x = -1.05; o.add(lid);
    for (const [z, y, h] of [[2.6, 1.2, 3], [7.8, 2, 4.4], [13, 1.2, 3]]) part(g.box, mat('#8a5530'), [22, h, 5.3], [0, y, z], lid);
    for (const x of [-8, 8]) { part(g.box, mat(GOLD), [2, 9.6, 16.2], [x, 5, 0], o); part(g.box, mat(GOLD), [2.1, 5.2, 16.2], [x, 2, 7.8], lid); }
    part(g.box, mat(GOLD), [4, 4, 1.2], [0, 7, 8.2], o); part(g.box, mat('#4a2c0a'), [1, 1.8, 1.4], [0, 6.8, 8.3], o);
    const coin = mat('#ffcf3f'), more = mat('#f0ad1c'); part(g.ball, coin, [9.6, 4, 6.4], [0, 9.2, 0], o);
    for (let i = 0; i < 16; i++) { const a = i * 2.4, d = 2 + (i % 5) * 1.5; const c = part(g.cyl, i % 2 ? coin : more, [1.7, 0.5, 1.7], [Math.cos(a) * d * 1.15, 13 - d * 0.42, Math.sin(a) * d * 0.7], o); c.rotation.set(0.5 * Math.sin(a), 0, 0.5 * Math.cos(a)); }
    for (const [x, y, z, c] of [[-4, 13, 2, '#e5344f'], [4.500, 12.6, 1, '#7c3aed'], [0.5, 13.6, -2, '#38bdf8']]) part(g.rock, mat(c), [1.7, 1.7, 1.7], [x, y, z], o);
    for (const [x, z] of [[-7, 12], [3, 13.5], [9, 11.5]]) part(g.cyl, coin, [1.8, 0.5, 1.8], [x, 0.4, z], o);
  },
  throne(o) {
    const red = mat('#a3172a'), gold = mat(GOLD);
    part(g.cyl, mat(STONE2), [15, 2, 15], [0, 1, 0], o); part(g.cyl, mat(STONE), [12.5, 2, 12.5], [0, 3, 0], o);
    part(g.box, mat(DARKWOOD), [15, 7, 13], [0, 7.5, 0], o); part(g.box, red, [12.6, 2.2, 11.6], [0, 11.8, 0.6], o);
    part(g.box, mat(DARKWOOD), [15, 25, 2.6], [0, 19, -6], o); part(g.box, red, [11, 17, 1], [0, 20.5, -4.500], o);
    for (const x of [-7.6, 7.6]) {
      part(g.cyl, gold, [1.1, 28, 1.1], [x, 18, -6], o); part(g.ball, gold, [1.9, 1.9, 1.9], [x, 33, -6], o);
      part(g.box, gold, [2.2, 1.6, 12], [x, 16, 0.6], o); part(g.box, mat(DARKWOOD), [1.8, 5, 1.8], [x, 13, 5.4], o); part(g.ball, gold, [1.7, 1.7, 1.7], [x, 16.4, 6.8], o);
    }
    part(g.box, gold, [15, 1.6, 3], [0, 31.6, -6], o);
    for (const [x, h] of [[-4.4, 4.4], [0, 6.6], [4.4, 4.4]]) { part(g.cone, gold, [1.8, h, 1.8], [x, 32 + h / 2, -6], o); part(g.ball, mat(x ? '#7c3aed' : '#e5344f'), [1.1, 1.1, 1.1], [x, 32.8 + h, -6], o); }
    for (const y of [16, 20.5, 25]) for (const x of [-3, 3]) part(g.ball, gold, [0.6, 0.6, 0.6], [x, y, -3.9], o);
    part(g.box, red, [8, 0.4, 9], [0, 4.300, 10], o);
  },
  topiary(o) {
    const leaf = mat('#4f8f3a'), light = mat('#6aa84a'), dark = mat('#3d7530');
    part(g.box, mat(TERRA), [17, 7, 17], [0, 3.5, 0], o); part(g.box, mat('#c96a4a'), [19, 1.8, 19], [0, 7.4, 0], o); part(g.cyl, mat('#6b4a2c'), [1.7, 6, 1.7], [0, 10.5, 0], o);
    part(g.ball, leaf, [8.6, 8.4, 10.5], [0, 19, -0.5], o); part(g.ball, light, [6.6, 6.6, 5.6], [0, 19.5, 5.4], o); // body and puffed out chest
    part(g.ball, leaf, [4.6, 6, 4.6], [0, 26.5, 5], o); part(g.ball, light, [5, 4.800, 5], [0, 31, 5.8], o); // neck and head
    for (const s of [-1, 1]) { const w = part(g.ball, dark, [2.4, 5.6, 9], [s * 8, 19.6, -2], o); w.rotation.x = -0.35; part(g.ball, mat('#1d2a18'), [0.9, 1.1, 0.7], [s * 3, 32, 9.6], o); }
    const tail = part(g.box, dark, [8, 2.4, 11], [0, 18.5, -12], o); tail.rotation.x = -0.4;
    const beak = part(g.cone, mat('#e0a43a'), [1.5, 4.2, 1.5], [0, 30.4, 11.8], o); beak.rotation.x = Math.PI / 2;
    part(g.cyl, mat(GOLD), [3.4, 2, 3.4], [0, 36, 5.6], o); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; part(g.cone, mat(GOLD), [1, 3, 1], [Math.cos(a) * 2.8, 38, 5.6 + Math.sin(a) * 2.8], o); }
  },
  cage(o) { // the one the King kept a Royal Bird in, with its door left open
    const gold = mat(GOLD), R = 8.5;
    part(g.cyl, mat(STONE2), [11, 3, 11], [0, 1.5, 0], o); part(g.cyl, mat(STONE), [5, 7, 5], [0, 6, 0], o); part(g.cyl, gold, [10, 2, 10], [0, 10.5, 0], o);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2, x = Math.sin(a), z = Math.cos(a); if (z > 0.85) continue; // the way out
      part(g.cyl, gold, [0.45, 16, 0.45], [x * R, 19, z * R], o);
    }
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, x = Math.sin(a), z = Math.cos(a); for (const [r, y, l, t] of [[7.4, 29.6, 6, 0.4], [3.800, 33.4, 7, 1.1]]) { const b = part(g.cyl, gold, [0.45, l, 0.45], [x * r, y, z * r], o); b.rotation.order = 'YXZ'; b.rotation.y = a; b.rotation.x = -t; } }
    for (const y of [15, 27]) for (let i = 0; i < 14; i++) { const a = ((i + 0.5) / 14) * Math.PI * 2; if (y < 20 && Math.cos(a) > 0.8) continue; const b = part(g.box, gold, [4.1, 0.9, 0.9], [Math.sin(a) * R, y, Math.cos(a) * R], o); b.rotation.y = a; }
    part(g.ball, gold, [2, 2, 2], [0, 35.6, 0], o); part(g.cone, gold, [1, 4, 1], [0, 38.5, 0], o);
    const door = new THREE.Group(); door.position.set(-3.800, 0, R - 0.4); door.rotation.y = -1.9; o.add(door);
    for (const x of [0.4, 2.7, 5]) part(g.cyl, gold, [0.45, 14, 0.45], [x, 19, 0], door); for (const y of [12.4, 26]) part(g.box, gold, [5.6, 0.9, 0.9], [2.7, y, 0], door);
    part(g.cyl, mat(WOOD), [0.6, 12, 0.6], [0, 19, 0], o).rotation.z = Math.PI / 2; part(g.ball, mat('#a3172a'), [6, 1.4, 6], [0, 12.2, 0], o);
  },
};
export const decorModel = (id) => { const o = new THREE.Group(); DECOR[id](o); return o; }; // on its own, for its picture
// Where each stands until you move it, as [angle from the front, distance from the middle]. After adding one, check they can still all be out at once (nestlayout.js).
const HOME = { chest: [-152.6, 106.6], throne: [22.3, 77], topiary: [-25.3, 79.6], cage: [97.9, 108.4], fountain: [22.3, 105.9], palm: [-25.7, 108.4], pyramid: [84.3, 106], cactus: [-87, 106], lanterns: [150, 106.2], ...ART_SPOTS };
const FACE_IN = ['chest', 'cage', 'fountain', 'palm', 'pyramid', 'cactus', 'lanterns']; // these face the tree, and the rest face out towards you
// The Pigeon King's statue (king.js), in stone, bronze, silver, gold and diamond. Its plinth gets grander too.
const shine = (color, emissive, specular, shininess, more) => new THREE.MeshPhongMaterial({ color, emissive, emissiveIntensity: 0.35, specular, shininess, side: THREE.DoubleSide, ...more });
const METALS = [new THREE.MeshLambertMaterial({ color: '#b9b3a6', side: THREE.DoubleSide, name: 'statue' }), shine('#a8652c', '#4a2208', '#ffcf9a', 45), shine('#c3ccd6', '#4a5564', '#ffffff', 80), shine('#ffc21a', '#a86a00', '#fff2b0', 75), shine('#8fe6ff', '#1a7fb8', '#ffffff', 120, { flatShading: true })];
METALS.forEach((metal, i) => {
  DECOR['statue' + (i + 1)] = (o) => {
    const trim = i ? metal : mat(STONE2), w = 10 + i * 0.5;
    part(g.box, mat(STONE2), [w * 2 + 5, 2.4, w * 2 + 5], [0, 1.2, 0], o); part(g.box, mat(STONE), [w * 1.8, 9, w * 1.8], [0, 6.9, 0], o); part(g.box, mat(STONE2), [w * 2 + 2.4, 1.8, w * 2 + 2.4], [0, 12.2, 0], o);
    part(g.box, trim, [11, 4.6, 0.8], [0, 6.9, w * 0.9 + 0.3], o); // the name plate
    if (i > 0) for (const x of [-1, 1]) for (const z of [-1, 1]) part(g.ball, trim, [1.7, 1.7, 1.7], [x * w, 14.4, z * w], o);
    if (i > 1) part(g.box, mat(STONE), [w * 2 + 7.5, 1.2, w * 2 + 7.5], [0, 0.6, 0], o);
    if (i > 2) for (const x of [-1, 1]) { part(g.cyl, mat(DARKWOOD), [0.6, 17, 0.6], [x * (w + 3), 9, w + 2.5], o); part(g.box, mat(i > 3 ? '#1f6fb0' : '#a3172a'), [5, 9, 0.5], [x * (w + 3), 12, w + 2.9], o); part(g.ball, trim, [1.2, 1.2, 1.2], [x * (w + 3), 18, w + 2.5], o); }
    const him = kingFigure(metal); him.scale.setScalar(0.52); him.position.set(0, 13.1, 0); o.add(him);
  };
  HOME['statue' + (i + 1)] = [0, 96]; // in the middle of the path, just inside the gate
});

// And the ones for finishing collections of artifacts.
Object.assign(DECOR, ART_DECOR);
// How much ground each covers, measured from its model the first time. The statue counts as its grandest from the start, so it never outgrows its spot.
const sizes = {}, isStatue = (k) => k.startsWith('statue');
function sizeOf(k) {
  if (isStatue(k)) k = 'statue5'; if (sizes[k]) return sizes[k];
  const o = decorModel(k), v = new THREE.Vector3(), pts = []; o.updateMatrixWorld(true);
  o.traverse((m) => { const p = m.geometry?.attributes.position; if (p) for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); pts.push([v.x, v.z]); } });
  return (sizes[k] = outline(pts));
}
const facing = (k, x, z) => Math.atan2(x, z) + (FACE_IN.includes(k) ? Math.PI : 0), decorShape = (k, x, z) => shapeAt(sizeOf(k), x, z, facing(k, x, z));
const homeOf = (k) => [Math.sin(rad(HOME[k][0])) * HOME[k][1], Math.cos(rad(HOME[k][0])) * HOME[k][1]];
const tenth = (v) => Math.round(v * 10) / 10;
// Where everything that's out stands: { id: [x, z] }. at: the spots you've chosen, by id ('statue' for whichever statue you have). Chosen spots come
// first and last (an id) makes way for all the others. Anything that isn't in the answer has no room.
let laid = { sig: '' };
export function layOut(ids, at = {}, last) {
  const sig = JSON.stringify([ids, at, last]); if (laid.sig === sig) return laid.out;
  const mine = (k) => { const q = at?.[isStatue(k) ? 'statue' : k]; return Array.isArray(q) && q.length === 2 && q.every(Number.isFinite) ? q : null; }, rank = (k) => (k === last ? 2 : mine(k) ? 0 : 1);
  const list = ids.filter((k) => DECOR[k]).sort((a, b) => rank(a) - rank(b));
  laid = { sig, out: arrange(list, (k) => mine(k) || homeOf(k), decorShape, isStatue) }; return laid.out;
}
export const atHome = (k, [x, z]) => { const h = homeOf(k); return Math.hypot(h[0] - x, h[1] - z) < 0.2; };

// Where each building stands around the nest (angle from the front, in degrees).
// The keepsake shelf: a wooden dresser with a shelf for each region of the world.
// Keepsakes you've found sit on it; empty spots wait for the rest.
const emojiTex = new Map();
function emojiMat(ch) {
  if (!emojiTex.has(ch)) {
    const c = document.createElement('canvas'); c.width = c.height = 96;
    const x = c.getContext('2d'); x.font = '72px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(ch, 48, 54);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    emojiTex.set(ch, new THREE.SpriteMaterial({ map: t, transparent: true }));
  }
  return emojiTex.get(ch);
}
function keepsakeShelf(rows) {
  const o = new THREE.Group(), wood = mat(WOOD), dark = mat(DARKWOOD);
  const W = 40, D = 9, rowH = 9, H = 6 + rows.length * rowH;
  part(g.box, mat('#b89a6a'), [W + 8, 1.6, D + 8], [0, 0.8, 0], o);
  part(g.box, dark, [W + 2, H, 1.4], [0, H / 2 + 1.6, -D / 2], o);
  for (const x of [-W / 2, W / 2]) part(g.box, wood, [1.8, H, D], [x, H / 2 + 1.6, 0], o);
  rows.forEach((r, i) => {
    const y = 3 + i * rowH;
    part(g.box, wood, [W, 1.2, D], [0, y, 0], o);
    part(g.box, mat(r.color), [W, 1.4, 0.6], [0, y, D / 2], o); // a coloured edge for each region
    r.items.forEach((ch, j) => {
      const x = -W / 2 + 4 + j * ((W - 8) / Math.max(1, r.items.length - 1));
      if (ch) { const sp = new THREE.Sprite(emojiMat(ch)); sp.scale.set(6.5, 6.5, 1); sp.position.set(x, y + 4, 0.5); o.add(sp); }
      else part(g.cyl, mat('#d8c39a'), [1.6, 0.4, 1.6], [x, y + 0.8, 0.5], o); // an empty stand
    });
  });
  part(g.box, dark, [W + 4, 1.6, D + 3], [0, H + 2.4, 0], o);
  roof(o, W + 8, D + 8, 7, H + 3.2, '#8a5a35');
  return { o, top: H - 4 };
}
const SHELF_AT = 150, SHELF_R = 100; // at the back, between the Storehouse and the Migration Tree, facing the front
// Your travel camp's buildings stand in the same places round its tent.
const CAMP_SPOTS = { bunks: SPOTS.roost, fire: SPOTS.perch, pack: SPOTS.storehouse, glass: SPOTS.lookout, whistle: SPOTS.signal };

export class NestScene {
  constructor(el) {
    this.el = el;
    this.canvas = el.querySelector('canvas');
    this.labels = el.querySelector('.nv-labels');
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#bcd9df');
    this.scene.fog = new THREE.Fog('#d9e6dc', 380, 700);
    this.camera = new THREE.PerspectiveCamera(50, 1, 1, 2000);
    this.hemi = new THREE.HemisphereLight(DAY.sky, DAY.grass, DAY.fill); this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(DAY.sun, DAY.power); this.sun.position.set(-160, 240, 140);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(1024, 1024); this.sun.shadow.bias = -0.0008; this.sun.shadow.normalBias = 0.5; this.sun.shadow.radius = 2.2;
    Object.assign(this.sun.shadow.camera, { left: -200, right: 200, top: 200, bottom: -200, near: 10, far: 700 });
    this.scene.add(this.sun);
    this.view = { az: 0, el: 0.92, r: 0 }; // r 0: picked to fit the screen on first draw
    this.parts = {}; this.birds = []; this.fx = [];
    this.buildGround();
    this.clock = new THREE.Clock();
    this.bindInput();
    this.onPick = () => {};
    this.running = false;
  }
  buildGround() {
    const s = this.scene;
    // the same grass as the main map, a little darker outside the fence
    const pic = groundTile('grass'), cv = document.createElement('canvas'); cv.width = pic.width; cv.height = pic.height; cv.getContext('2d').putImageData(pic, 0, 0);
    const lawn = (r, y, color) => {
      const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.repeat.set(r / 45, r / 45);
      const m = new THREE.Mesh(new THREE.CircleGeometry(r, 64).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: t, color })); m.position.y = y; m.receiveShadow = true; s.add(m);
    };
    lawn(230, 0, '#d6dcc0'); lawn(136, 0.7, '#f4f2e4');
    const ring = new THREE.Mesh(new THREE.RingGeometry(46, 56, 48).rotateX(-Math.PI / 2), mat('#e9cf92')); ring.position.y = 0.9; ring.receiveShadow = true; s.add(ring);
    // sandy paths out to each building and to the front
    for (const a of [...Object.values(SPOTS), 0]) {
      const r = (a * Math.PI) / 180, p = part(g.box, mat('#e9cf92'), [9, 0.4, 60], [Math.sin(r) * 80, 0.85, Math.cos(r) * 80], s);
      p.rotation.y = r; p.receiveShadow = true;
    }
    // trees round the edge of the clearing
    const spots = { round: [], wide: [], pine: [] }, all = TREES;
    for (const p of all) spots[p.i % 3 === 0 ? 'pine' : p.i % 3 === 1 ? 'round' : 'wide'].push(p);
    // each shape is drawn once for all its trees
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), sc = new THREE.Vector3();
    const many = (geom, m, list, size, tints) => {
      const o = new THREE.InstancedMesh(geom, m, list.length); o.castShadow = true; o.frustumCulled = false; s.add(o);
      list.forEach((p, n) => { const [w, h, y] = size(p.k); o.setMatrixAt(n, M.compose(v.set(p.x, y, p.z), q.setFromAxisAngle(up, p.i * 1.7), sc.set(w, h, w))); o.setColorAt(n, new THREE.Color(tints[p.i % tints.length])); });
    };
    many(trunkShape(), leafy('#ffffff'), all, (k) => [4.4 * k, 16 * k, 0], ['#8a5c36']);
    for (const kind of ['round', 'wide']) many(crown(kind), leafy('#ffffff', true), spots[kind], (k) => [13 * k, 12 * k, 22 * k], ['#a9cf70', '#97bf66', '#bbd882', '#88b162']);
    many(crown('pine'), leafy('#ffffff', true), spots.pine, (k) => [10.5 * k, 14 * k, 23 * k], ['#86b577', '#78a76c', '#93be7c']);
    // a few flowers and rocks
    this.blooms = []; // hidden while a decoration's on top of them
    const bloom = ['#f9a8d4', '#fde047', '#ffffff', '#fb923c'].map((c) => mat(c));
    for (let i = 0; i < 60; i++) {
      const a = i * 2.39, r = 62 + ((i * 53) % 80), x = Math.sin(a) * r, z = Math.cos(a) * r;
      if (Object.values(SPOTS).some((d) => Math.hypot(x - Math.sin((d * Math.PI) / 180) * RING, z - Math.cos((d * Math.PI) / 180) * RING) < 30)) continue;
      this.blooms.push(i % 9 === 0 ? part(g.rock, mat('#b9b2a4'), [2.5, 1.8, 2.2], [x, 1, z], s) : part(g.ball, bloom[i % 4], [1, 1, 1], [x, 1.4, z], s));
    }
  }
  // Fences round the clearing that get grander with the nest's level.
  wall(stage, color, camp) {
    if (this.fence) { this.scene.remove(this.fence); this.unfence?.(); }
    const o = new THREE.Group(); this.fence = o; this.scene.add(o);
    const R = 132, n = 40;
    if (camp) campRope(o, R, stage, color, LANTERN);
    else for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2;
      if (Math.abs(Math.atan2(Math.sin(a + 0.08), Math.cos(a + 0.08))) < 0.17) continue; // a gap for the gate
      const x = Math.sin(a) * R, z = Math.cos(a) * R, mx = Math.sin((a + b) / 2) * R, mz = Math.cos((a + b) / 2) * R, len = 2 * R * Math.sin(Math.PI / n);
      if (stage === 0) {
        part(g.box, mat(WOOD), [1.4, 7, 1.4], [x, 3.5, z], o);
        const rail = part(g.box, mat(DARKWOOD), [0.8, 0.8, len], [mx, 5, mz], o); rail.rotation.y = (a + b) / 2 + Math.PI / 2;
      } else if (stage === 1) {
        for (let k = -2; k <= 2; k++) {
          const t = (a + b) / 2 + (k / 5) * (b - a);
          part(g.cyl, mat(WOOD), [1.3, 11, 1.3], [Math.sin(t) * R, 5.5, Math.cos(t) * R], o);
          part(g.cone, mat(WOOD), [1.3, 2.5, 1.3], [Math.sin(t) * R, 12.2, Math.cos(t) * R], o);
        }
      } else {
        const w = part(g.box, mat(STONE), [3.5, 12, len + 0.5], [mx, 6, mz], o); w.rotation.y = (a + b) / 2 + Math.PI / 2;
        if (i % 2) { const c = part(g.box, mat(STONE), [4, 3, 3], [mx, 13.5, mz], o); c.rotation.y = (a + b) / 2; }
        if (stage === 3 && i % 8 === 0) {
          part(g.cyl, mat(STONE2), [6, 22, 6], [x, 11, z], o);
          part(g.cone, mat(color), [7.5, 11, 7.5], [x, 27.5, z], o);
          part(g.ball, mat(GOLD), [1.3, 1.3, 1.3], [x, 34, z], o);
        }
      }
    }
    this.unfence = joinUp(o, `fence${stage}${color}${!!camp}`, (m) => m.material.transparent);
    o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  }
  // Show a nest, or your travel camp: n has level, birds, buildings (kit for a camp). Only parts whose look changed are rebuilt.
  show(n, { team, color, shelf, decor = [], decorAt, decorLast, royals = [], tent }) {
    this.royalPerches(royals);
    this.decorate(n.camp ? {} : layOut(decor, decorAt, decorLast));
    const camp = !!n.camp;
    if (this.camp !== camp) { // swapping between a nest and the camp: clear the old buildings away
      for (const p of Object.values(this.parts)) { this.scene.remove(p.o); p.unjoin?.(); }
      this.parts = {}; this.birdSig = null; this.camp = camp;
    }
    const looks = (k, lvl) => (camp ? kitStage(k, lvl) : stageOf(lvl)), key = (k, lvl) => `${k}:${looks(k, lvl)}:${team}`;
    const place = (k, built, pos, rot) => {
      const old = this.parts[k];
      if (old) { this.scene.remove(old.o); old.unjoin?.(); }
      if (built.flame) built.flame.userData.move = true;
      built.unjoin = joinUp(built.o, 'page' + k + built.key + color, (m) => (m.material.map && !m.material.userData.join) || m.material.transparent); // far less to draw, and real wood
      built.o.position.set(...pos); built.o.rotation.y = rot;
      built.o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
      this.scene.add(built.o);
      this.parts[k] = { ...built, key: built.key };
      if (built.spots || old?.spots) this.birdSig = null; // its birds sat on the old one
      return built;
    };
    // the nest itself grows with each level, and gains something new
    const nk = `nest:${n.level}:${team}${camp && tent ? ':' + tent : ''}`;
    if (this.parts.nest?.key !== nk) {
      const c = camp ? campTent({ team, color, level: n.level, lantern: LANTERN, skin: tent }) : nestTreeModel({ team, color, level: n.level });
      if (camp) c.group = c.o;
      c.group.traverse((m) => { if (m.material?.name === 'window') m.material = LANTERN; }); // windows and lamps glow at night, like the other buildings
      const grew = !!this.parts.nest && this.parts.nest.lvl < n.level;
      place('nest', { o: c.group, top: c.top, spots: c.spots, key: nk, lvl: n.level }, [0, 0, 0], 0);
      this.parts.nest.key = nk;
      if (grew) this.celebrate('nest');
      this.wall(stageOf(n.level), color, camp);
    }
    const spots = camp ? CAMP_SPOTS : SPOTS;
    for (const k of Object.keys(spots)) {
      const lvl = camp ? n.kit?.[k] || 0 : n.buildings[k] || 1, kk = key(k, lvl);
      const a = (spots[k] * Math.PI) / 180, pos = [Math.sin(a) * RING, 0, Math.cos(a) * RING];
      const prev = this.parts[k];
      if (prev?.key !== kk) {
        const b = camp ? campBuilding(k, looks(k, lvl), color, LANTERN) : BUILD[k](stageOf(lvl), color);
        place(k, { ...b, key: kk }, pos, a + Math.PI);
        this.parts[k].key = kk;
        if (prev && prev.lvl < lvl) this.celebrate(k);
      } else if (prev && prev.lvl < lvl) this.celebrate(k);
      this.parts[k].lvl = lvl;
    }
    // scaffolding round whatever is being upgraded. It isn't one of the parts, so taps go to what's behind it.
    const busy = Object.values(n.work || {}).map((w) => w.k), ssig = busy.map((k) => `${n.id}:${this.parts[k]?.key}`).join();
    if ((this.scafSig || '') !== ssig) {
      this.scafSig = ssig;
      if (this.scaf) this.scene.remove(this.scaf);
      this.scaf = new THREE.Group(); this.scene.add(this.scaf);
      for (const k of busy) {
        const p = this.parts[k]; if (!p) continue;
        const s = k === 'nest' ? scaffold(30, 64) : camp ? scaffold(25, Math.min(50, (p.top || 40) * 0.85)) : scaffoldBox(scaffoldOf(k), Math.min(50, (p.top || 40) * 0.85));
        s.position.copy(p.o.position); s.rotation.y = p.o.rotation.y; this.scaf.add(s);
      }
    }
    // the keepsake shelf, rebuilt only when a new keepsake arrives
    if (shelf) {
      const sk = 'shelf:' + JSON.stringify(shelf);
      if (this.parts.shelf?.key !== sk) {
        const grew = !!this.parts.shelf;
        const a = (SHELF_AT * Math.PI) / 180;
        place('shelf', { ...keepsakeShelf(shelf), key: sk }, [Math.sin(a) * SHELF_R, 0, Math.cos(a) * SHELF_R], a + Math.PI);
        this.parts.shelf.key = sk;
        if (grew) this.celebrate('shelf');
      }
    }
    this.perchBirds(n.birds, team, color);
    this.team = team;
  }
  // Put out the decorations you own, each at its spot: { id: [x, z] }. They're only for show, apart from the Pigeon King's statue, which you can tap (tap).
  decorate(spots) {
    this.decor ||= {}; this.spots = spots;
    for (const [k, d] of Object.entries(this.decor)) if (!spots[k]) { this.scene.remove(d.o); d.unjoin?.(); delete this.decor[k]; }
    for (const [k, [x, z]] of Object.entries(spots)) {
      if (!this.decor[k]) {
        const o = new THREE.Group(); DECOR[k](o);
        const unjoin = joinUp(o, 'decor' + k, (m) => m.material.map && !m.material.userData.join || m.material.transparent);
        o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
        this.scene.add(o); this.decor[k] = { o, unjoin };
      }
      if (this.held !== k) this.stand(k, x, z);
    }
    const sig = JSON.stringify(spots); if (this.bloomSig === sig) return; this.bloomSig = sig;
    const on = Object.entries(spots).map(([k, [x, z]]) => decorShape(k, x, z));
    for (const m of this.blooms) m.visible = !on.some((q) => nearest(q, m.position.x, m.position.z) < 2);
  }
  stand(k, x, z) { const { o } = this.decor[k]; o.position.set(x, 0.7, z); o.rotation.y = facing(k, x, z); }
  // ---- moving one. Drag it, or tap the ground. onMoved(x, z, near): where it ended up, and near if it had to go beside where you put it ----
  setMove(k) {
    k = k && this.decor?.[k] ? k : null;
    const sig = k && k + JSON.stringify(Object.entries(this.spots).filter(([q]) => q !== k)); if ((this.moveSig || null) === sig) return;
    this.moveSig = sig; if (k !== this.move) this.held = null;
    if (k && !this.move) { this.was = this.view.el; this.view.el = Math.max(this.view.el, 1.1); } else if (!k && this.move) this.view.el = this.was;
    this.move = k; if (this.glow) { this.scene.remove(this.glow); this.glow.material.map.dispose(); this.glow.material.dispose(); this.glow.geometry.dispose(); this.glow = null; }
    if (!k) return;
    this.others = Object.entries(this.spots).filter(([q]) => q !== k).map(([q, p]) => decorShape(q, ...p));
    // the ground it fits on, in green
    const N = 84, cell = (LAND * 2) / N, cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = cv.height = N; c.fillStyle = '#5be03c';
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = (i + 0.5) * cell - LAND, z = (j + 0.5) * cell - LAND; if (this.fits(x, z)) c.fillRect(i, j, 1, 1); }
    const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace;
    this.glow = new THREE.Mesh(new THREE.PlaneGeometry(LAND * 2, LAND * 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0.5, depthWrite: false, fog: false })); this.glow.position.y = 1.2; this.scene.add(this.glow);
  }
  fits(x, z) { const h = Math.hypot(x, z); return h > 55 && h < LAND && free(decorShape(this.move, x, z), this.others, isStatue(this.move)); }
  ground(x, y) { // the spot on the lawn under a point on the screen
    const r = this.canvas.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), this.camera);
    return { ray, at: ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.7), new THREE.Vector3()) };
  }
  grab(x, y) { // is this finger on the one that's moving?
    if (!this.move) return false; const { ray, at } = this.ground(x, y), o = this.decor[this.move].o;
    if (!ray.intersectObject(o, true).length && !(at && Math.hypot(at.x - o.position.x, at.z - o.position.z) < 18)) return false;
    this.held = this.move; this.off = at ? [o.position.x - at.x, o.position.z - at.z] : [0, 0]; return true;
  }
  drag(x, y) {
    const { at } = this.ground(x, y); if (!at) return; let px = at.x + this.off[0], pz = at.z + this.off[1]; const h = Math.hypot(px, pz); if (h > LAND) { px *= LAND / h; pz *= LAND / h; }
    this.stand(this.held, px, pz); this.ringAt(this.held, this.fits(px, pz) ? '#5be03c' : '#ff5a3c');
  }
  drop(x, z) {
    const k = this.move; this.held = null; x = tenth(x); z = tenth(z);
    const to = closest(x, z, (a, b) => decorShape(k, a, b), this.others, isStatue(k)) || this.spots[k]; this.stand(k, ...to); this.ringAt(k); this.onMoved?.(to[0], to[1], Math.hypot(to[0] - x, to[1] - z) > 6);
  }
  // Royal Birds (royal.js) out on the front lawn, each on its own perch. list: one for each perch here, { sp, gold }, or null while it's empty.
  royalPerches(list) {
    const sig = JSON.stringify(list); if (this.royalSig === sig) return;
    this.royalSig = sig; for (const r of this.royals || []) { this.scene.remove(r.o); r.unjoin(); }
    this.royals = list.map((who, i) => {
      const o = new THREE.Group(), stand = new THREE.Group(), [deg, r] = ROYAL_SPOTS[i], a = (deg * Math.PI) / 180, gold = mat(GOLD); o.add(stand);
      part(g.cyl, mat(STONE2), [6, 1.6, 6], [0, 0.8, 0], stand); part(g.cyl, mat(STONE), [4.6, 1.6, 4.6], [0, 2.4, 0], stand); part(g.cyl, mat(DARKWOOD), [1, 14, 1], [0, 10, 0], stand); part(g.cyl, gold, [1.7, 1.2, 1.7], [0, 4, 0], stand); part(g.cyl, gold, [1.5, 1, 1.5], [0, 15.4, 0], stand);
      part(g.cyl, mat(WOOD), [1, 15, 1], [0, 17, 0], stand).rotation.z = Math.PI / 2; for (const s of [-1, 1]) part(g.ball, gold, [1.6, 1.6, 1.6], [s * 8, 17, 0], stand);
      part(g.box, mat('#7c3aed'), [6.4, 6, 0.4], [0, 12.6, 1.3], stand); part(g.box, gold, [6.8, 0.7, 0.5], [0, 9.500, 1.3], stand);
      const unjoin = joinUp(stand, 'royalperch', (m) => m.material.transparent); let b = null; const stars = [];
      if (who) {
        b = royalModel(who.sp, !!who.gold, true); b.group.scale.setScalar(0.62); const box = new THREE.Box3().setFromObject(b.group); b.group.position.y = 18 + 0.62 * ROYAL_FEET[who.sp]; b.top = box.max.y; o.add(b.group);
        if (who.gold) for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(g.ball, new THREE.MeshBasicMaterial({ color: '#fffbe0' })); m.position.set(Math.sin(k * 2.5) * 7, 20 + k * 3.2, Math.cos(k * 2.5) * 4 + 3); m.userData.move = true; o.add(m); stars.push(m); }
      }
      o.scale.setScalar(1.75); o.position.set(Math.sin(a) * r, 0.7, Math.cos(a) * r); o.rotation.y = a * 0.5; if (b) b.group.rotation.x = -0.3; o.traverse((m) => { if (m.isMesh && !stars.includes(m)) { m.castShadow = true; m.receiveShadow = true; } });
      this.scene.add(o); return { o, b, stars, unjoin };
    });
  }
  // Birds at home sit on the roost (or, at a camp, on the rails and the bunk tents); a couple more circle above when there are lots.
  perchBirds(count, team, color) {
    const sig = `${count}:${team}`;
    if (this.birdSig === sig) return;
    this.birdSig = sig;
    for (const b of this.birds) b.group.parent?.remove(b.group);
    this.birds = [];
    const spots = Object.values(this.parts).flatMap((p) => (p.spots || []).map((at) => ({ at, o: p.o })));
    if (!spots.length) return;
    const sit = Math.min(count, spots.length), fly = Math.min(4, Math.max(0, count - sit));
    for (let i = 0; i < sit; i++) {
      const b = birdModel(team, color, true);
      b.group.scale.setScalar(0.24); b.group.position.set(...spots[i].at); b.group.position.y += 1.5;
      b.group.rotation.y = i % 2 ? 0.25 : -0.2;
      spots[i].o.add(b.group); b.perched = true; b.ph = i * 1.3; this.birds.push(b);
    }
    for (let i = 0; i < fly; i++) {
      const b = birdModel(team, color); b.group.scale.setScalar(0.4); this.scene.add(b.group);
      b.perched = false; b.ph = (i / Math.max(1, fly)) * Math.PI * 2; this.birds.push(b);
    }
  }
  // A puff of dust and a little bounce when something levels up.
  celebrate(k) {
    const p = this.parts[k]; if (!p) return;
    p.pop = 0;
    const at = p.o.position;
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(g.ball, new THREE.MeshBasicMaterial({ color: i % 4 ? '#f1e4c8' : '#ffd36b', transparent: true }));
      const a = (i / 16) * Math.PI * 2;
      m.position.set(at.x + Math.cos(a) * 10, 4, at.z + Math.sin(a) * 10); m.scale.setScalar(3);
      this.scene.add(m); this.fx.push({ m, v: new THREE.Vector3(Math.cos(a) * 18, 14 + (i % 3) * 8, Math.sin(a) * 18), t: 0 });
    }
  }
  setLighting({ light = 1, warm = 0, night = 0 }) {
    this.hemi.intensity = (DAY.fill + 0.15 * night) * light; this.sun.intensity = DAY.power * light * (1 - night * 0.5);
    this.hemi.color.set(DAY.sky).lerp(new THREE.Color('#ffc890'), warm * 0.6).lerp(new THREE.Color('#9fb0ff'), night * 0.6);
    this.sun.color.set(DAY.sun).lerp(new THREE.Color('#ffb36b'), warm * 0.7);
    const day = new THREE.Color('#bcd9df').lerp(new THREE.Color('#f0b98a'), warm * 0.6).lerp(new THREE.Color('#1c2740'), night * 0.85);
    this.scene.background = day; this.scene.fog.color.copy(day);
    LANTERN.emissiveIntensity = 0.6 + night * 2;
  }
  setShadows(on) { this.renderer.shadowMap.enabled = !!on; this.sun.castShadow = !!on; this.scene.traverse((m) => { if (m.material) m.material.needsUpdate = true; }); }
  select(k) { this.sel = k; }
  // Decorating: taps go to the decorations, and a gold ring shows which is picked.
  setDeco(on, pick) {
    if (!on || !pick) this.aim = null;
    this.deco = on; const d = on && pick && this.decor?.[pick];
    if (!this.ring) { this.ring = new THREE.Mesh(new THREE.RingGeometry(15, 18, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd43b', transparent: true, opacity: 0.9, depthWrite: false })); this.scene.add(this.ring); }
    this.ring.visible = !!d; if (d && !this.held) this.ringAt(pick);
  }
  ringAt(k, color = '#ffd43b') { const p = this.decor[k].o.position, size = Math.max(...sizeOf(k)) / 15; this.ring.position.set(p.x, 1.4, p.z); this.ring.scale.set(size, 1, size); this.ring.material.color.set(color); }
  // Turns the view round to a decoration, the short way, and slides the picture so it's in the middle of the gap between the top bars and the card (cardTop).
  lookAt(k, cardTop) {
    const p = this.decor?.[k]?.o.position; if (!p) return; const a = Math.atan2(p.x, p.z), tau = Math.PI * 2; this.turn = this.view.az + ((((a - this.view.az) % tau) + tau * 1.5) % tau) - Math.PI;
    const h = this.canvas.clientHeight, top = parseFloat(document.body.style.getPropertyValue('--hud-h')) || 0; if (!cardTop || !h || !this.view.r) return;
    this.camera.clearViewOffset(); this.standBack(a); this.camera.updateMatrixWorld();
    const y = (1 - new THREE.Vector3(p.x, 12, p.z).project(this.camera).y) * h / 2; this.aim = Math.max(-h * 0.1, Math.min(h * 0.6, y - (top + (cardTop - top) * 0.6)));
  }
  standBack(az) { const { el, r } = this.view; this.camera.position.set(Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r + 10, Math.cos(az) * Math.cos(el) * r); this.camera.lookAt(0, 22, 0); }
  bindInput() {
    const c = this.canvas, pts = new Map();
    let moved = 0, pinch = 0;
    c.addEventListener('pointerdown', (e) => { this.turn = null; c.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (pts.size === 1) this.grab(e.clientX, e.clientY); else if (this.held) { this.stand(this.held, ...this.spots[this.held]); this.ringAt(this.held); this.held = null; } if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
    c.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) return;
      const [px, py] = pts.get(e.pointerId), dx = e.clientX - px, dy = e.clientY - py;
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (this.held) { moved += Math.abs(dx) + Math.abs(dy); if (moved >= 8) this.drag(e.clientX, e.clientY); return; }
      if (pts.size === 1) { moved += Math.abs(dx) + Math.abs(dy); this.view.az -= dx * 0.008; this.view.el = Math.min(1.3, Math.max(0.28, this.view.el + dy * 0.005)); }
      else if (pts.size === 2) { moved = 99; const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) this.view.r = Math.min(this.maxR(), Math.max(150, this.view.r * (pinch / d))); pinch = d; }
    });
    const up = (e) => { if (this.held) { const q = this.decor[this.held].o.position; if (moved >= 8) this.drop(q.x, q.z); else this.held = null; pts.delete(e.pointerId); return; } if (pts.size === 1 && moved < 8) this.tap(e.clientX, e.clientY); pts.delete(e.pointerId); pinch = 0; };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', (e) => { pts.delete(e.pointerId); if (this.held) { this.stand(this.held, ...this.spots[this.held]); this.ringAt(this.held); this.held = null; } });
    c.addEventListener('wheel', (e) => { e.preventDefault(); this.view.r = Math.min(this.maxR(), Math.max(150, this.view.r * (1 + e.deltaY * 0.001))); }, { passive: false });
  }
  tap(x, y) {
    if (this.move) { const { at } = this.ground(x, y); if (at && Math.hypot(at.x, at.z) < LAND + 12) this.drop(at.x, at.z); return; }
    const r = this.canvas.getBoundingClientRect(), ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), this.camera);
    let best = null, bestD = Infinity;
    if (this.deco) { for (const [k, d] of Object.entries(this.decor || {})) { const hit = ray.intersectObject(d.o, true)[0]; if (hit && hit.distance < bestD) { best = k; bestD = hit.distance; } } return this.onPick(best); }
    for (const [k, p] of Object.entries(this.parts)) {
      const hit = ray.intersectObject(p.o, true)[0];
      if (hit && hit.distance < bestD) { best = k; bestD = hit.distance; }
    }
    // A Royal Perch opens the Aviary, and the Pigeon King's statue his shop.
    const extra = [...(this.royals || []).map((q) => ['aviary', q.o]), ...Object.entries(this.decor || {}).filter(([k]) => k.startsWith('statue')).map(([, d]) => ['kshop', d.o])];
    for (const [k, o] of extra) { const hit = ray.intersectObject(o, true)[0]; if (hit && hit.distance < bestD) { best = k; bestD = hit.distance; } }
    this.onPick(best || null); // tapping open ground closes the card
  }
  start() {
    if (this.running) return;
    this.running = true; this.clock.getDelta();
    const loop = () => { if (!this.running) return; this.frame(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  stop() { this.running = false; }
  // Free its graphics memory (phones only have room for so much), and swap in a fresh canvas for next time.
  destroy() {
    this.running = false;
    this.scene.traverse((o) => { o.geometry?.dispose?.(); });
    this.renderer.dispose(); this.renderer.forceContextLoss();
    const fresh = this.canvas.cloneNode(false); this.canvas.replaceWith(fresh);
    fresh.width = 300; fresh.height = 150; // not the old size, or the next scene thinks it's already set up and draws nothing
    if (this.labels) this.labels.innerHTML = '';
  }
  // Far enough back to see every building, on a tall phone screen as well as a wide one.
  fitR() { const a = this.camera.aspect || 0.5; return Math.min(this.maxR(), Math.max(280, 290 / Math.min(1, Math.pow(a, 0.8)))); }
  maxR() { return 620; }
  frame() {
    const dt = Math.min(0.05, this.clock.getDelta()), t = this.clock.elapsedTime;
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (this.canvas.width !== Math.round(w * this.renderer.getPixelRatio()) || this.canvas.height !== Math.round(h * this.renderer.getPixelRatio())) {
      this.renderer.setSize(w, h, false); this.camera.aspect = w / Math.max(1, h);
      this.camera.updateProjectionMatrix();
      if (!this.view.r) this.view.r = this.fitR();
    }
    // Slide the picture so the clearing sits between the bars at the top and bottom, or a little higher when a card is open.
    const top = parseFloat(document.body.style.getPropertyValue('--hud-h')) || 0;
    if (this.turn != null) { this.view.az += (this.turn - this.view.az) * Math.min(1, dt * 6); if (Math.abs(this.turn - this.view.az) < 0.002) this.turn = null; }
    const want = this.deco ? this.aim ?? h * 0.22 : this.sel ? (h < 720 ? 0 : h * 0.06) : Math.max(-h * 0.12, Math.min(h * 0.06, (90 - top) / 2));
    this.lift = this.lift == null ? want : this.lift + (want - this.lift) * Math.min(1, dt * 7);
    this.camera.setViewOffset(w, h, 0, this.lift, w, h);
    const { r } = this.view; this.standBack(this.view.az);
    this.scene.fog.near = r + 140; this.scene.fog.far = r + 650; // haze only on the trees far behind
    // level-up bounce and dust
    for (const p of Object.values(this.parts)) {
      if (p.pop == null) continue;
      p.pop += dt / 0.7; const k = Math.min(1, p.pop), s = 1 + Math.sin(k * Math.PI) * 0.18 * (1 - k);
      const base = p === this.parts.nest ? p.o.userData.base ?? (p.o.userData.base = p.o.scale.x) : 1;
      p.o.scale.setScalar(base * (k < 0.15 ? 0.7 + k * 2 : s));
      if (k >= 1) { p.pop = null; p.o.scale.setScalar(base); }
    }
    this.fx = this.fx.filter((f) => {
      f.t += dt; f.m.position.addScaledVector(f.v, dt); f.v.y -= 30 * dt; f.m.scale.setScalar(3 + f.t * 6); f.m.material.opacity = Math.max(0, 1 - f.t / 1.1);
      if (f.t > 1.1) { this.scene.remove(f.m); return false; }
      return true;
    });
    // birds: perched ones bob and look about; flying ones circle above
    for (const b of this.birds) {
      if (b.perched) { b.body.rotation.y = Math.sin(t * 0.8 + b.ph) * 0.4; b.body.position.y = Math.max(0, Math.sin(t * 3 + b.ph * 3)) * 0.6; continue; }
      const a = t * 0.35 + b.ph, R = 70 + Math.sin(b.ph * 3) * 15;
      b.group.position.set(Math.cos(a) * R, 95 + Math.sin(t + b.ph) * 6, Math.sin(a) * R);
      b.group.rotation.y = -a;
      for (const wg of b.wings) wg.rotation.z = wg.userData.side * Math.sin(t * b.flap + b.ph) * b.amp;
    }
    (this.royals || []).forEach(({ b, stars }, i) => {
      if (!b) return;
      b.body.rotation.y = Math.sin(t * 0.55 + i * 2) * 0.45; b.body.position.y = Math.max(0, Math.sin(t * 2.1 + i * 3)) * 0.35;
      stars.forEach((m, k) => m.scale.setScalar(Math.max(0.001, Math.sin(t * 2.6 + k * 1.9)) ** 4 * 0.75));
    });
    const flame = this.parts.fire?.flame; if (flame) flame.scale.set(1, 1 + Math.sin(t * 9) * 0.07 + Math.sin(t * 5.3) * 0.06, 1);
    this.renderer.render(this.scene, this.camera);
    this.placeLabels();
  }
  // Name tags above each building, kept in step with the 3D view.
  placeLabels() {
    const r = this.canvas.getBoundingClientRect(), v = new THREE.Vector3(), tags = [];
    for (const [k, p] of Object.entries(this.parts)) {
      const el = this.labels.querySelector(`[data-k="${k}"]`); if (!el) continue;
      v.set(p.o.position.x, (p.top || 40) * (p === this.parts.nest ? 1 : 1), p.o.position.z).project(this.camera);
      const behind = v.z > 1;
      el.style.visibility = behind ? 'hidden' : 'visible';
      el.classList.toggle('on', this.sel === k);
      if (behind) continue;
      if (el._for !== el.textContent) { el._for = el.textContent; el._w = el.offsetWidth; el._h = el.offsetHeight; }
      tags.push({ el, w: el._w, h: el._h, x: ((v.x + 1) / 2) * r.width, y: ((1 - v.y) / 2) * r.height });
    }
    // Where two tags would touch, the one further back moves up out of the way. They glide, so turning the view doesn't make them jump.
    tags.sort((a, b) => b.y - a.y);
    const placed = [];
    for (const t of tags) {
      if (t.x > 0 && t.x < r.width) t.x = Math.max(t.w / 2 + 4, Math.min(r.width - t.w / 2 - 4, t.x)); // keep the whole name on the screen
      let y = t.y;
      for (const o of placed) if (Math.abs(o.x - t.x) < (o.w + t.w) / 2 + 4 && y > o.at - o.h - 4 && y - t.h < o.at + 4) y = o.at - o.h - 4;
      t.at = y; placed.push(t);
      const up = y - t.y; t.el._up = t.el._up == null ? up : t.el._up + (up - t.el._up) * 0.2;
      t.el.style.transform = `translate(${t.x}px, ${t.y + t.el._up}px) translate(-50%, -100%)`;
    }
  }
}
