// The extra kinds of landmark that only our own copy of the map has (tools/places.py): what they're called, what they give, how much
// ground they take up in metres, and their 3D models. Built from simple shapes, like the rest in models.js.
import * as THREE from '../vendor/three.module.min.js';

// look: [name when the map has none, resource, metres]
export const KINDS = {
  castle: ['Castle', 'stone', 18], ruin: ['Old ruins', 'stone', 16], ancient: ['Ancient stones', 'stone', 15], milestone: ['Old milestone', 'stone', 9],
  lighthouse: ['Lighthouse', 'stone', 13], tower: ['Tower', 'stone', 12], cave: ['Cave', 'stone', 15], hill: ['Hilltop', 'stone', 15], trig: ['Trig point', 'stone', 10],
  mill: ['Watermill', 'grain', 17], theatre: ['Theatre', 'grain', 18], townhall: ['Town hall', 'grain', 18], station: ['Railway station', 'grain', 18],
  green: ['Village green', 'grain', 15], picnic: ['Picnic spot', 'grain', 13], spring: ['Spring', 'grain', 12], beach: ['Beach', 'grain', 15],
  ford: ['Ford', 'grain', 14], waterfall: ['Waterfall', 'stone', 15], weir: ['Weir', 'grain', 15], lock: ['Canal lock', 'wood', 15], marina: ['Marina', 'wood', 16],
  hide: ['Bird hide', 'wood', 13], reserve: ['Nature reserve', 'wood', 15], books: ['Book swap', 'wood', 9], wood: ['Little wood', 'wood', 15],
  orchard: ['Orchard', 'grain', 15], sign: ['Signpost', 'wood', 9], stile: ['Stile', 'grain', 11], gate: ['Kissing gate', 'grain', 11],
  bench: ['Bench', 'wood', 10], windmill: ['Windmill', 'grain', 12], monument: ['Obelisk', 'stone', 10],
};

// k: models.js's own bits and pieces. Puts the landmark in o, and returns how high its spinning token goes.
export function landmark(look, o, { g, g4, prism, part, mat, patchMat, win, shadow }) {
  const stone = mat('#cfc4ad'), pale = mat('#e6dccb'), dark = mat('#b9ad98'), wood = mat('#8a5a2b'), plank = mat('#a67c48'), oak = mat('#6b4423'), white = mat('#f3ecdf');
  const red = mat('#c8312a'), black = mat('#2b2b2b'), gold = mat('#e0a43a'), slate = mat('#6f7f91'), brick = mat('#b5653f'), leaf = mat('#4f9a3a'), leaf2 = mat('#3f8530'), glass = win('#4b6a8a');
  const water = mat('#5fb4e0', { emissive: '#2a7fb0', emissiveIntensity: 0.25 }), foam = mat('#eef8fc'), rock = mat('#9c9484'), moss = mat('#7fae4c');
  const box = (m, s, p, r) => { const x = part(g.box, m, s, p, o); if (r) x.rotation.set(...r); return x; };
  const cyl = (m, s, p, r) => { const x = part(g.cyl, m, s, p, o); if (r) x.rotation.set(...r); return x; };
  const ball = (m, s, p) => part(g.ball, m, s, p, o), cone = (m, s, p) => part(g.cone, m, s, p, o);
  const stoneAt = (m, s, p, r = 0) => { const x = part(g.rock, m, s, p, o); x.rotation.y = r; return x; };
  const roof = (m, s, p) => part(prism, m, s, p, o);
  const ground = (c, r, y = 0.5) => { const d = part(g.disc, patchMat(c), [r * 1.12, r * 1.12, 1], [0, y, 0], o); d.rotation.x = -Math.PI / 2; };
  const pool = (w, d, x, z, y = 0.9) => { const p = part(g.disc, water, [w, d, 1], [x, y, z], o); p.rotation.x = -Math.PI / 2; };
  const tree = (x, z, k = 1, m = leaf) => { part(g.cyl6, wood, [2 * k, 16 * k, 2 * k], [x, 8 * k, z], o); ball(m, [9 * k, 8.5 * k, 9 * k], [x, 20 * k, z]); ball(leaf2, [6 * k, 6 * k, 6 * k], [x + 4.5 * k, 17 * k, z + 3 * k]); };
  const fir = (x, z, k = 1) => { part(g.cyl6, wood, [1.6 * k, 8 * k, 1.6 * k], [x, 4 * k, z], o); for (const [y, r] of [[12, 8], [19, 6.4], [26, 4.6]]) cone(leaf2, [r * k, 11 * k, r * k], [x, y * k, z]); };
  const reeds = (x, z, n = 6) => { for (let i = 0; i < n; i++) cyl(mat('#6f8f3a'), [0.4, 8 + (i % 3) * 2, 0.4], [x + i * 1.3, 4, z - (i % 2) * 2]); };
  const flowers = (l) => l.forEach(([x, z], i) => ball(mat(['#f9a8d4', '#fde047', '#ffffff', '#f87171'][i % 4]), [1.2, 1.2, 1.2], [x, 1.4, z]));
  const teeth = (m, cx, cz, r, y, n = 8, s = 2.4) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; box(m, [s, 3.4, s], [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r], [0, -a, 0]); } };
  const fence = (x0, x1, z) => { for (let x = x0; x <= x1; x += 7) box(wood, [1.4, 9, 1.4], [x, 4.5, z]); for (const y of [4, 7.6]) box(plank, [x1 - x0, 1.2, 0.8], [(x0 + x1) / 2, y, z]); };
  shadow(o, 30);
  switch (look) {
    case 'castle':
      shadow(o, 38); ground('#9fcf68', 28);
      box(stone, [30, 17, 24], [0, 8.5, -5]);
      for (const x of [-15, 15]) for (const z of [-17, 7]) { cyl(pale, [5.4, 28, 5.4], [x, 14, z]); cyl(dark, [6.2, 2, 6.2], [x, 27, z]); teeth(pale, x, z, 5, 29.6); }
      for (const x of [-7, -2.4, 2.4, 7]) for (const z of [-17, 7]) box(pale, [2.6, 3.4, 2], [x, 18.6, z - Math.sign(z) * 1]);
      box(pale, [14, 32, 12], [0, 16, -8]); for (const x of [-5.5, 0, 5.5]) for (const z of [-13, -3]) box(pale, [2.8, 3.4, 2], [x, 33.6, z]);
      box(oak, [7, 10, 1], [0, 5, 7.2]); cyl(oak, [3.5, 1, 3.5], [0, 10, 7.2], [Math.PI / 2, 0, 0]);
      for (const x of [-10, 10]) box(black, [1, 5, 0.6], [x, 10, 7.2]);
      for (const x of [-15, 15]) box(black, [1, 5, 0.6], [x, 17, 12.4]);
      box(glass, [2.4, 5, 0.6], [0, 25, -1.8]);
      return 56;
    case 'ruin':
      ground('#9fcf68', 26);
      for (const x of [-11, 11]) box(stone, [6, 32, 6], [x, 16, -7]);
      for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI; box(stone, [5.4, 5, 6], [Math.cos(a) * 10.4, 31 + Math.sin(a) * 9, -7], [0, 0, a]); }
      box(stone, [4, 17, 6], [-17, 8.5, -7]); box(stone, [5, 9, 6], [18, 4.5, -7]); box(dark, [6, 13, 16], [-19, 6.5, 4]); box(dark, [6, 6, 7], [-19, 3, 14]);
      for (const [x, z, k] of [[7, 7, 3], [13, 3, 2.2], [1, 12, 2]]) stoneAt(pale, [k * 1.3, k, k], [x, k * 0.6, z], x);
      for (const [x, y] of [[-11, 26], [13, 12], [-17, 15]]) ball(leaf2, [3, 4, 1.6], [x, y, -3.6]);
      return 60;
    case 'ancient':
      ground('#9fcf68', 28);
      for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + 0.9, h = 15 + (i * 5) % 9; box(i % 2 ? rock : dark, [5.4, h, 3.6], [Math.cos(a) * 17, h / 2, Math.sin(a) * 15 - 3], [0.05 * (i % 3 - 1), -a + 1.57, 0.06 * (i % 2 ? 1 : -1)]); }
      box(rock, [5, 23, 4], [-6, 11.5, -5]); box(rock, [5, 23, 4], [6, 11.5, -5]); box(dark, [20, 4.6, 5], [0, 25, -5], [0, 0, 0.03]);
      ball(moss, [4, 1, 2.4], [-3, 27.6, -5]);
      return 50;
    case 'milestone':
      ground('#9fcf68', 18);
      box(pale, [11, 15, 4.5], [0, 7.5, 0]); cyl(pale, [5.5, 4.5, 5.5], [0, 15, 0], [Math.PI / 2, 0, 0]);
      for (const [y, w] of [[15.5, 5], [12, 7], [8.6, 6]]) box(black, [w, 1.3, 0.4], [0, y, 2.4]);
      ball(moss, [3.4, 2, 2], [-5, 1, 2]); ball(moss, [2.4, 1.6, 2], [5, 1, 2]); flowers([[-9, 5], [9, 6], [7, 9]]);
      return 38;
    case 'lighthouse':
      ground('#cfe0a0', 24);
      for (const [x, z, k] of [[-12, 4, 5], [11, 7, 4], [13, -5, 6], [-10, -9, 5]]) stoneAt(rock, [k, k * 0.7, k], [x, k * 0.3, z], x);
      for (let i = 0; i < 5; i++) part(new THREE.CylinderGeometry(8.4 - i * 0.9, 9.3 - i * 0.9, 10, 14), i % 2 ? red : white, [1, 1, 1], [0, 5 + i * 10, 0], o);
      cyl(black, [7.4, 1.6, 7.4], [0, 50.6, 0]); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; box(black, [0.5, 4, 0.5], [Math.cos(a) * 6.8, 53, Math.sin(a) * 6.8]); }
      cyl(win('#ffe9a0'), [4, 8, 4], [0, 55, 0]); cone(red, [5.6, 6, 5.6], [0, 62, 0]); ball(gold, [1.2, 1.2, 1.2], [0, 65.6, 0]);
      box(oak, [4, 7, 1], [0, 3.5, 9]); for (const y of [24, 40]) box(glass, [2, 3.4, 0.8], [0, y, 8.6 - y / 14]);
      return 82;
    case 'tower':
      ground('#9fcf68', 22);
      box(dark, [17, 4, 17], [0, 2, 0]); box(stone, [14, 44, 14], [0, 24, 0]); box(dark, [16, 2, 16], [0, 45, 0]);
      for (const x of [-6.4, 0, 6.4]) for (const z of [-6.4, 0, 6.4]) if (x || z) box(stone, [3, 4, 3], [x, 48, z]);
      box(oak, [5, 9, 1], [0, 6.5, 7]); for (const y of [20, 34]) for (const [x, z, r] of [[0, 7.1, 0], [7.1, 0, 1.571], [-7.1, 0, 1.571], [0, -7.1, 0]]) box(glass, [2.4, 6, 0.6], [x, y, z], [0, r, 0]);
      return 68;
    case 'cave':
      ground('#9fcf68', 26);
      for (const [x, y, z, k] of [[-12, 6, -6, 12], [12, 6, -7, 12], [0, 15, -9, 14], [-9, 3, 4, 6], [10, 3, 3, 6]]) stoneAt(rock, [k, k * 0.95, k * 0.8], [x, y, z], x + y);
      ball(mat('#15161c'), [8, 11, 3.4], [0, 6, 2.4]); ball(moss, [10, 3, 7], [0, 27, -9]); ball(moss, [5, 2, 4], [-13, 16.6, -6]);
      for (const x of [-3, 2, 4.6]) { const c = cone(rock, [1, 4, 1], [x, 14.6, 5]); c.rotation.x = Math.PI; }
      return 52;
    case 'hill':
      ground('#8fcf5a', 28);
      part(g4.dome, leaf, [25, 13, 21], [0, 0, -3], o); part(g4.dome, moss, [15, 18, 13], [2, 0, -5], o);
      for (const [y, r] of [[18.6, 5], [21.4, 3.8], [24, 2.7], [26.2, 1.7]]) stoneAt(rock, [r, r * 0.62, r], [2, y, -5], y);
      for (const [x, z, k] of [[-14, 7, 2.4], [13, 9, 2]]) stoneAt(rock, [k, k, k], [x, 6, z], x);
      return 48;
    case 'trig':
      ground('#8fcf5a', 22); part(g4.dome, moss, [18, 4, 18], [0, 0, 0], o);
      part(new THREE.CylinderGeometry(0.62, 1, 1, 4).rotateY(Math.PI / 4), white, [7.4, 24, 7.4], [0, 15, 0], o); cyl(black, [2, 0.8, 2], [0, 27.3, 0]);
      box(dark, [3, 2, 0.6], [0, 9, 5]); for (const [x, z, k] of [[-10, 5, 2], [9, 8, 1.6]]) stoneAt(rock, [k, k, k], [x, 3, z], x);
      return 46;
    case 'mill': {
      shadow(o, 36); ground('#9fcf68', 28);
      box(brick, [24, 22, 18], [-3, 11, -5]); roof(oak, [27, 11, 20], [-3, 22, -5]);
      for (const x of [-10, 4]) for (const y of [8, 17]) box(glass, [3.6, 4.4, 0.6], [x, y, 4.2]); box(oak, [5, 9, 1], [-3, 4.5, 4.2]);
      box(water, [9, 0.8, 34], [17, 0.9, -2]); // the stream
      const wheel = new THREE.Group(); wheel.position.set(13, 9, -3); wheel.rotation.y = Math.PI / 2; o.add(wheel);
      for (const z of [-2, 2]) part(new THREE.TorusGeometry(9, 0.8, 4, 20), oak, [1, 1, 1], [0, 0, z], wheel);
      for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283, p = part(g.box, plank, [0.8, 3.4, 5], [Math.cos(a) * 9, Math.sin(a) * 9, 0], wheel); p.rotation.z = a - Math.PI / 2; if (i < 5) part(g.box, oak, [18, 0.7, 0.7], [0, 0, 0], wheel).rotation.z = a; }
      return 54;
    }
    case 'theatre':
      shadow(o, 38);
      box(mat('#a83a34'), [34, 26, 22], [0, 13, -5]); box(pale, [36, 3, 24], [0, 27, -5]); roof(pale, [30, 8, 4], [0, 28.5, 5]);
      for (const x of [-14, -7, 7, 14]) cyl(white, [1.5, 22, 1.5], [x, 13, 7.4]); box(gold, [24, 3, 6], [0, 13, 9]);
      for (let i = 0; i < 6; i++) ball(win('#ffe9a0'), [0.9, 0.9, 0.9], [-10 + i * 4, 13, 12.2]); for (const x of [-3.4, 3.4]) box(oak, [5, 10, 1], [x, 5, 6.4]);
      for (const [x, c, r] of [[-3, gold, 0.2], [3, white, -0.2]]) { ball(c, [2.8, 3.4, 1], [x, 20, 6.4]).rotation.z = r; for (const e of [-1, 1]) box(black, [0.8, 0.8, 0.4], [x + e, 21, 7.4]); }
      return 56;
    case 'townhall':
      shadow(o, 38); box(dark, [38, 2, 26], [0, 1, -3]);
      box(brick, [36, 20, 18], [0, 12, -5]); roof(slate, [38, 9, 20], [0, 22, -5]);
      for (const x of [-14, -8, 8, 14]) for (const y of [8, 17]) box(glass, [3.4, 5, 0.6], [x, y, 4.2]);
      box(pale, [11, 30, 11], [0, 17, 2]); box(dark, [12.6, 2, 12.6], [0, 32, 2]); cyl(white, [3.6, 0.6, 3.6], [0, 26, 7.7], [Math.PI / 2, 0, 0]); box(black, [0.5, 2.8, 0.4], [0, 27, 8.2]); box(black, [2.2, 0.5, 0.4], [0.9, 26, 8.2]);
      part(g4.dome, mat('#7fb7a8'), [5.6, 7, 5.6], [0, 33, 2], o); ball(gold, [1.2, 1.2, 1.2], [0, 41, 2]); box(oak, [5, 9, 1], [0, 6.5, 7.8]);
      return 60;
    case 'station':
      shadow(o, 38); box(dark, [40, 3, 20], [0, 1.5, -6]); box(brick, [28, 14, 11], [0, 10, -9]); roof(slate, [31, 8, 13], [0, 17, -9]);
      for (const x of [-10, -4, 10]) box(glass, [3.6, 6, 0.6], [x, 11, -3.3]); box(oak, [4, 9, 0.8], [4, 7.5, -3.3]);
      box(white, [34, 1.4, 6], [0, 16, 0]); for (const x of [-15, -5, 5, 15]) cyl(mat('#2f6b4a'), [0.7, 13, 0.7], [x, 9.5, 2]); for (let i = 0; i < 9; i++) box(i % 2 ? red : white, [3.8, 2.2, 0.5], [-15.2 + i * 3.8, 14.6, 3.1]);
      for (let x = -18; x <= 18; x += 4.5) box(oak, [2, 0.8, 10], [x, 0.7, 9.5]); for (const z of [6.6, 12.4]) box(mat('#8b95a1'), [40, 1, 0.9], [0, 1.5, z]);
      box(brick, [3, 8, 3], [-9, 24, -9]);
      return 48;
    case 'green':
      ground('#8fcf5a', 30); tree(-10, -10, 1.35); cyl(white, [0.9, 34, 0.9], [9, 17, -5]);
      for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283, c = ['#e2452f', '#f5c400', '#3b82c4'][i % 3], r = cyl(mat(c), [0.35, 31, 0.35], [9 + Math.cos(a) * 5, 18, -5 + Math.sin(a) * 5]); r.rotation.set(-Math.sin(a) * 0.33, 0, Math.cos(a) * 0.33); }
      ball(gold, [1.6, 1.6, 1.6], [9, 35, -5]); box(wood, [12, 1.2, 4], [-7, 5, 10]); box(wood, [12, 4, 1], [-7, 8.4, 8.2]); for (const x of [-12, -2]) box(black, [1, 5, 4], [x, 2.5, 10]);
      flowers([[2, 9], [6, 12], [-18, 6], [4, 14], [-16, 10]]);
      return 56;
    case 'picnic':
      ground('#8fcf5a', 24); tree(-12, -11, 1.1);
      box(plank, [20, 1.4, 8], [1, 9, 2]); for (const z of [-6, 10]) box(plank, [20, 1.2, 3.4], [1, 5, z]);
      for (const x of [-6, 8]) { box(wood, [1.4, 11, 1.4], [x, 4.6, -1], [0.55, 0, 0]); box(wood, [1.4, 11, 1.4], [x, 4.6, 5], [-0.55, 0, 0]); }
      box(red, [8, 0.3, 8.2], [0, 9.8, 2]); box(mat('#c79a62'), [4.4, 3, 3], [-3, 11.4, 2]); ball(red, [1.2, 1.2, 1.2], [3, 10.8, 3]); ball(leaf, [1.2, 1.2, 1.2], [4.8, 10.8, 1]);
      return 44;
    case 'spring':
      ground('#9fcf68', 24);
      for (const [x, y, z, k] of [[-8, 5, -8, 8], [6, 6, -9, 9], [-1, 11, -10, 7], [13, 2, -3, 4], [-14, 2, -1, 4]]) stoneAt(rock, [k, k * 0.8, k * 0.8], [x, y, z], x);
      pool(13, 8, 0, 6); box(water, [3, 9, 1.2], [-1, 5, -1.4], [0.2, 0, 0]); ball(foam, [3, 0.9, 2], [-1, 1.2, 1]); ball(moss, [5, 1.6, 4], [-1, 16, -10]); reeds(9, 9, 4); flowers([[-13, 8], [-10, 12]]);
      return 38;
    case 'beach':
      ground('#f0dca4', 28); { const s = part(g.disc, water, [24, 8, 1], [0, 0.95, -16], o); s.rotation.x = -Math.PI / 2; const f = part(g.disc, foam, [24, 9, 1], [0, 0.8, -15], o); f.rotation.x = -Math.PI / 2; }
      cyl(white, [0.7, 22, 0.7], [-7, 11, 1], [0, 0, 0.12]); for (let i = 0; i < 8; i++) { const c = part(new THREE.ConeGeometry(12, 6, 3, 1, false, (i / 8) * 6.283, 6.283 / 8), i % 2 ? white : red, [1, 1, 1], [-8.4, 23, 1], o); c.rotation.z = 0.12; }
      box(mat('#3b82c4'), [7, 0.6, 14], [6, 1, 5], [0, 0.3, 0]); ball(mat('#f5c400'), [2.4, 2.4, 2.4], [-2, 2.6, 13]);
      part(new THREE.CylinderGeometry(0.75, 1, 1, 8), mat('#dfbe78'), [4, 5, 4], [-14, 2.5, 11], o); cyl(red, [1.6, 3, 1.6], [-9, 1.6, 13]);
      return 46;
    case 'ford':
      ground('#9fcf68', 26); box(mat('#d9c08c'), [11, 0.7, 48], [0, 0.6, 0]); box(water, [48, 0.8, 15], [0, 0.95, 0]); for (const z of [-7.8, 7.8]) box(foam, [11, 0.5, 0.7], [0, 1.2, z]);
      for (let i = 0; i < 4; i++) stoneAt(rock, [2.8, 1.6, 2.4], [9, 1.4, -6 + i * 4], i); box(white, [1.8, 19, 1.8], [-11, 9.5, -11]); for (const y of [4, 8, 12, 16]) box(black, [2, 0.7, 0.6], [-11, y, -10]); reeds(14, 12, 5);
      return 38;
    case 'waterfall':
      ground('#9fcf68', 26);
      for (const [x, y, z, k] of [[-13, 8, -8, 12], [13, 8, -8, 12], [0, 12, -15, 14], [-12, 22, -10, 9], [12, 23, -11, 9]]) stoneAt(rock, [k, k, k * 0.8], [x, y, z], x + y);
      box(water, [11, 28, 2], [0, 15, -3.4]); for (const x of [-3.4, 0.4, 3.6]) box(foam, [1, 27, 0.6], [x, 15, -2.2]); box(water, [11, 2, 9], [0, 29, -7.4]);
      pool(17, 10, 0, 7); for (const [x, k] of [[-4, 3], [0, 3.6], [4, 3]]) ball(foam, [k, 2, 2.4], [x, 1.6, -1]); fir(-16, 3, 0.7); ball(moss, [6, 2, 5], [12, 32, -11]);
      return 54;
    case 'weir':
      ground('#9fcf68', 28); box(water, [34, 5, 14], [0, 2.5, -12]); box(water, [34, 0.8, 19], [0, 0.9, 7]); box(foam, [34, 1.2, 7], [0, 3, -2.4], [0.72, 0, 0]);
      for (let i = 0; i < 8; i++) ball(foam, [2.4, 1.3, 1.8], [-14.5 + i * 4.2, 1.2, 1.4 + (i % 2)]); for (const x of [-18.5, 18.5]) box(stone, [4, 8, 27], [x, 4, -4]);
      box(plank, [42, 1.2, 4], [0, 10, -9]); for (const x of [-18, -6, 6, 18]) box(wood, [1.2, 15, 1.2], [x, 7.5, -11]); box(wood, [40, 1, 1], [0, 15, -11]);
      return 40;
    case 'lock':
      ground('#9fcf68', 28); box(water, [15, 0.8, 42], [0, 1, 0]); for (const x of [-10, 10]) box(stone, [5, 5, 42], [x, 2.5, 0]);
      for (const z of [-9, 11]) for (const s of [-1, 1]) { box(oak, [8.4, 9, 1.4], [s * 3.8, 5.5, z - 1.4], [0, s * 0.35, 0]); box(white, [17, 1.6, 1.6], [s * 13, 10.6, z + 2.2], [0, s * 0.35, 0]); }
      for (const [x, z] of [[-10, 2], [10, 2]]) cyl(black, [0.9, 4, 0.9], [x, 7, z]);
      return 38;
    case 'marina':
      ground('#5fb4e0', 30); box(plank, [5, 1.4, 38], [0, 2.6, 0]); for (const z of [-16, -5, 6, 17]) for (const x of [-3, 3]) cyl(oak, [0.8, 8, 0.8], [x, 3.4, z]);
      for (const [x, z, c, k] of [[-12, -5, white, 1], [12, 0, mat('#3b82c4'), 0.85]]) {
        box(c, [7 * k, 4 * k, 15 * k], [x, 2.8, z]); const bow = part(prism, c, [7 * k, 5.6 * k, 4 * k], [x, 2.8, z + 7.4 * k], o); bow.rotation.x = Math.PI / 2; box(plank, [5.4 * k, 0.5, 13 * k], [x, 2.9 + 2 * k, z]);
        cyl(wood, [0.6, 34 * k, 0.6], [x, 20 * k, z + 1]); const sail = new THREE.Shape(); sail.moveTo(0, 0); sail.lineTo(-11 * k, 0); sail.lineTo(0, 26 * k);
        const s = part(new THREE.ExtrudeGeometry(sail, { depth: 0.4, bevelEnabled: false }), foam, [1, 1, 1], [x, 8 * k, z], o); s.rotation.y = 0.6;
      }
      return 52;
    case 'hide':
      ground('#9fcf68', 24); for (const x of [-9, 9]) for (const z of [-9, 3]) box(oak, [1.8, 9, 1.8], [x, 4.5, z]);
      box(plank, [22, 13, 15], [0, 14, -3]); for (const y of [10, 13.4]) box(wood, [22.3, 0.5, 15.3], [0, y, -3]); box(mat('#1d1a16'), [16, 2.6, 0.6], [0, 17, 4.6]); roof(oak, [26, 6, 19], [0, 20.5, -3]);
      box(wood, [5, 0.8, 14], [14, 5, 2], [0, 0, 0]); for (let i = 0; i < 4; i++) box(wood, [5, 0.8, 2.4], [14, 1.6 + i * 2.2, 12 - i * 2.6]);
      reeds(-16, 9, 7); ball(white, [1.5, 1.4, 2], [2, 1.6, 12]); ball(white, [1, 1, 1], [2, 3.2, 13.4]);
      return 44;
    case 'reserve':
      ground('#8fcf5a', 28); fir(-14, -9, 0.95); tree(9, -12, 1.15); pool(11, 6, 4, 6); reeds(9, 4, 5);
      for (const x of [-15, -7]) box(wood, [1.4, 13, 1.4], [x, 6.5, 8]); box(mat('#2f6b4a'), [11, 7, 1], [-11, 10, 8]); ball(white, [2, 1.5, 0.5], [-11.6, 10, 8.7]); ball(white, [1, 1, 0.5], [-9.4, 11.2, 8.7]); // a bird on its sign
      flowers([[-3, 13], [1, 15], [14, 12], [-18, 13]]);
      return 50;
    case 'books':
      ground('#d9cdb6', 18); box(wood, [2.4, 13, 2.4], [0, 6.5, 0]); box(mat('#3b82c4'), [15, 14, 9], [0, 19.5, 0]); box(mat('#fdf6e3'), [12.6, 11.4, 0.5], [0, 19.5, 4.5]); roof(red, [18, 6, 12], [0, 26.5, 0]);
      ['#c8312a', '#f5c400', '#4f9a3a', '#a855f7', '#f97316', '#2f6db0', '#e2452f'].forEach((c, i) => box(mat(c), [1.4, 3.4 + (i % 3) * 0.7, 0.9], [-4.8 + i * 1.6, 16 + (i % 3) * 0.35, 5], [0, 0, i === 6 ? 0.25 : 0])); box(wood, [12.6, 0.6, 1], [0, 19.6, 5]);
      ['#4f9a3a', '#c8312a', '#2f6db0', '#f5c400'].forEach((c, i) => box(mat(c), [1.6, 3.6, 0.9], [-4 + i * 1.8, 21.8, 5]));
      return 46;
    case 'wood': ground('#7cb850', 28); tree(-11, -7, 1.15); tree(8, -11, 1.3, moss); fir(0, 4, 0.75); fir(14, 1, 0.7); tree(-16, 7, 0.75, moss); cyl(wood, [2, 11, 2], [2, 2, 14], [0, 0, 1.571]); return 52;
    case 'orchard':
      ground('#9fcf68', 28); for (const [x, z] of [[-12, -11], [5, -13], [-13, 5], [6, 2]]) { tree(x, z, 0.85); for (const [a, b, c] of [[-5, 17, 5], [2, 20, 7], [6, 14, 6], [0, 13, 7]]) ball(red, [1.2, 1.2, 1.2], [x + a, b, z + c]); }
      box(plank, [8, 4, 6], [-3, 2, 14]); for (const x of [-5, -3, -1]) ball(red, [1.4, 1.4, 1.4], [x, 4.4, 14]);
      return 44;
    case 'sign':
      ground('#9fcf68', 18); box(wood, [2.4, 32, 2.4], [0, 16, 0]); part(g4.spire, wood, [2.2, 3, 2.2], [0, 33.5, 0], o);
      for (const [y, r, s] of [[28, 0.25, 1], [23, -0.5, -1], [18, 1.1, 1]]) { const a = new THREE.Group(); a.position.y = y; a.rotation.y = r; o.add(a); part(g.box, white, [13, 3.6, 1.2], [s * 7, 0, 0], a); part(g.box, black, [8, 0.8, 0.4], [s * 7, 0, 0.7], a); part(g.box, white, [2.6, 2.6, 1.2], [s * 13.5, 0, 0], a).rotation.z = Math.PI / 4; }
      stoneAt(rock, [3, 2, 3], [-3, 1, 2]); flowers([[6, 6], [-7, 7], [9, 3]]);
      return 48;
    case 'stile':
      ground('#9fcf68', 24); fence(-21, -7, 0); fence(7, 21, 0); for (const x of [-6, 6]) box(oak, [2, 15, 2], [x, 7.5, 0]); for (const y of [4.6, 9]) box(plank, [12, 1.4, 1], [0, y, 0]);
      box(plank, [4, 1.2, 15], [0, 4.4, 0]); for (const z of [-5.6, 5.6]) box(wood, [3, 4, 1.6], [0, 2, z]); box(mat('#e8d6a8'), [5, 0.4, 16], [0, 0.8, 16]);
      cyl(mat('#f5c400'), [1.5, 0.5, 1.5], [6, 12, 1.2], [Math.PI / 2, 0, 0]); flowers([[-15, 6], [13, 8], [-11, 9]]);
      return 36;
    case 'gate':
      ground('#9fcf68', 24); fence(-21, -8, 0); fence(8, 21, 0);
      for (let i = 0; i <= 5; i++) { const a = (i / 5) * Math.PI; box(oak, [1.4, 11, 1.4], [Math.cos(a) * 8, 5.5, -Math.sin(a) * 9]); }
      for (const y of [4, 9.6]) { const r = part(new THREE.TorusGeometry(8.4, 0.6, 4, 14, Math.PI), plank, [1, 1.05, 1], [0, y, 0], o); r.rotation.x = -Math.PI / 2; }
      { const w = new THREE.Group(); w.position.set(-8, 0, 0); w.rotation.y = 0.5; o.add(w); for (const y of [2.6, 5.6, 8.6]) part(g.box, white, [13, 1.1, 0.8], [6.5, y, 0], w); for (const x of [0.6, 12.6]) part(g.box, white, [1.2, 9.4, 1], [x, 5.4, 0], w); part(g.box, white, [13.6, 1, 0.7], [6.5, 5.6, 0], w).rotation.z = 0.44; }
      box(mat('#e8d6a8'), [5, 0.4, 16], [0, 0.8, 14]); flowers([[-14, 7], [14, 9], [11, 6]]);
      return 36;
  }
  return null;
}
