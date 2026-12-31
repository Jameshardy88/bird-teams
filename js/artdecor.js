// Decorations for your nests, earned by finishing collections and themed sets of artifacts (artifacts.js). Used by nestscene.js.
import * as THREE from '../vendor/three.module.min.js';
import { GEOM as g, mat, part } from './models.js?v=332';

const WOOD = '#9a6a3c', DARK = '#6b4423', STONE = '#d8ccb0', STONE2 = '#bfb093', GOLD = '#e0a43a', IRON = '#3a3f47', RED = '#c8322b';
const glows = {}, glow = (c, k = 0.7) => (glows[c + k] ||= new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: k }));
const RINGS = {}, hoop = (r, t) => (RINGS[r + ':' + t] ||= new THREE.TorusGeometry(r, t, 8, 28));
const round = (n, f) => { for (let i = 0; i < n; i++) f((i / n) * Math.PI * 2, i); };
const plinth = (o, r = 7) => { part(g.cyl, mat(STONE2), [r, 2, r], [0, 1, 0], o); part(g.cyl, mat(STONE), [r * 0.82, 4, r * 0.82], [0, 4, 0], o); part(g.cyl, mat(STONE2), [r * 0.95, 1.2, r * 0.95], [0, 6.5, 0], o); }; // its top is at 7.1

export const ART_DECOR = {
  // Sacred Places
  glasslamp(o) {
    part(g.cyl, mat(STONE2), [8, 2, 8], [0, 1, 0], o); part(g.cyl, mat(STONE), [5, 3, 5], [0, 3, 0], o); part(g.cyl, mat(IRON), [1, 14, 1], [0, 11, 0], o); part(g.ball, mat(GOLD), [1.7, 1.7, 1.7], [0, 11, 0], o);
    part(g.cyl, mat(IRON), [6.6, 1.4, 6.6], [0, 18.5, 0], o); part(g.cyl, mat(IRON), [6.6, 1.2, 6.6], [0, 32, 0], o);
    const pane = ['#3f7fe0', '#e8902c', '#d9453c', '#38b06a', '#8a4fd0', '#ffd34d'];
    round(6, (a, i) => {
      const x = Math.sin(a), z = Math.cos(a), b = a + Math.PI / 6;
      for (const [y, h, k] of [[22.4, 6, 0], [28.6, 5.6, 2]]) { const w = part(g.box, glow(pane[(i + k) % 6], 0.55), [5.4, h, 0.5], [x * 5, y, z * 5], o); w.rotation.y = a; }
      const lead = part(g.box, mat(IRON), [5.6, 0.7, 0.8], [x * 5, 25.6, z * 5], o); lead.rotation.y = a;
      part(g.cyl, mat(IRON), [0.45, 13, 0.45], [Math.sin(b) * 5.7, 25.2, Math.cos(b) * 5.7], o);
    });
    part(g.cone, mat('#7a5a2a'), [7.4, 6, 7.4], [0, 35.6, 0], o); part(g.ball, mat(GOLD), [1.5, 1.5, 1.5], [0, 39.4, 0], o);
  },
  // Taverns
  innsign(o) {
    part(g.cyl, mat(STONE2), [5, 2, 5], [-8, 1, 0], o); part(g.cyl, mat(DARK), [1.4, 38, 1.4], [-8, 19, 0], o); part(g.ball, mat(GOLD), [1.9, 1.9, 1.9], [-8, 38.8, 0], o);
    part(g.box, mat(DARK), [21, 1.8, 1.8], [2, 34, 0], o); const brace = part(g.box, mat(DARK), [10, 1.3, 1.3], [-4.5, 30.5, 0], o); brace.rotation.z = Math.PI / 4;
    for (const x of [-1.5, 9.5]) part(g.cyl, mat(IRON), [0.35, 4, 0.35], [x, 31.4, 0], o);
    part(g.box, mat(GOLD), [16.5, 16.5, 1.6], [4, 21.3, 0], o); part(g.box, mat('#1f5a46'), [14, 14, 2.2], [4, 21.3, 0], o);
    for (const s of [-1, 1]) { // a golden tankard on each side
      part(g.cyl, mat('#f2b92c'), [3.4, 7.5, 0.7], [3.5, 20.3, s * 1.1], o); const f = part(g.ball, mat('#fffaf0'), [4, 2, 0.9], [3.5, 24.6, s * 1.2], o); f.renderOrder = 0;
      const h = part(hoop(2.2, 0.6), mat('#f2b92c'), [1, 1, 0.8], [7.4, 20.6, s * 1.2], o); h.rotation.z = 0;
    }
    const barrel = part(g.cyl, mat(WOOD), [5, 10, 5], [9, 5, 5], o); barrel.rotation.y = 0.2; for (const y of [2, 8]) part(g.cyl, mat(IRON), [5.2, 0.9, 5.2], [9, y, 5], o); part(g.cyl, mat('#c98a4a'), [4.4, 0.4, 4.4], [9, 10.1, 5], o);
  },
  // Remembrance: poppies on a green wreath, against a plain stone
  wreath(o) {
    part(g.box, mat(STONE2), [22, 2.4, 13], [0, 1.2, 0], o); part(g.box, mat(STONE), [18, 2.4, 10], [0, 3.6, 0], o); part(g.box, mat('#cfc6b2'), [14.5, 24, 4.5], [0, 16.6, -2], o); part(g.box, mat(STONE2), [16.5, 2.2, 6], [0, 29.4, -2], o);
    const leaf = [mat('#3f6f32'), mat('#578a41')]; round(22, (a, i) => { const l = part(g.ball, leaf[i % 2], [2.9, 1.3, 1.2], [Math.sin(a) * 6.3, 16 + Math.cos(a) * 6.3, 1.5], o); l.rotation.z = -a + 0.5; });
    round(9, (a, i) => { const x = Math.sin(a) * 6.3, y = 16 + Math.cos(a) * 6.3; for (const [dx, dy] of [[-0.9, 0.5], [0.9, 0.5], [0, -0.9]]) part(g.ball, mat(i % 2 ? '#c4261f' : '#dc3a2f'), [1.5, 1.4, 0.8], [x + dx, y + dy, 2.7], o); part(g.ball, mat('#1d2025'), [0.75, 0.75, 0.6], [x, y, 3.4], o); });
  },
  // Around Town
  redbox(o) {
    const red = mat(RED), dark = mat('#98211f'), black = mat('#1d2025');
    part(g.cyl, black, [6.6, 3, 6.6], [0, 1.5, 0], o); part(g.cyl, red, [6, 23, 6], [0, 14, 0], o); part(g.cyl, dark, [6.3, 1, 6.3], [0, 4, 0], o); part(g.cyl, dark, [6.3, 1, 6.3], [0, 24.6, 0], o);
    part(g.cyl, red, [7, 2, 7], [0, 26.4, 0], o); part(g.ball, red, [6.4, 3.4, 6.4], [0, 27.2, 0], o); part(g.cyl, dark, [7.1, 0.6, 7.1], [0, 25.4, 0], o);
    part(g.box, black, [6.4, 1.3, 1], [0, 21.6, 5.7], o); part(g.box, dark, [7.4, 0.8, 1.6], [0, 22.8, 5.8], o); part(g.box, mat('#fffaf0'), [3.4, 4.6, 0.6], [0, 17.2, 5.9], o); part(g.box, dark, [6, 0.5, 0.8], [0, 12.6, 5.9], o);
    for (const x of [-3.4, 3.4]) part(g.box, dark, [0.5, 14, 0.8], [x, 12, 5.2], o); part(g.ball, mat(GOLD), [0.6, 0.6, 0.6], [2.2, 10, 6], o);
  },
  // Finishing all ten: a golden case of treasures, with the crown in the middle
  cabinet(o) {
    const gold = mat(GOLD), glass = new THREE.MeshLambertMaterial({ color: '#dff4fb', transparent: true, opacity: 0.22, depthWrite: false });
    part(g.box, mat('#5a1f2a'), [30, 3, 15], [0, 1.5, 0], o); part(g.box, mat(DARK), [27, 9, 12.5], [0, 7.5, 0], o); for (const x of [-7, 7]) { part(g.box, mat(WOOD), [11.5, 6.4, 0.8], [x, 7.6, 6.3], o); part(g.ball, gold, [0.8, 0.8, 0.8], [x - Math.sign(x) * 4, 7.6, 7], o); }
    part(g.box, gold, [28.6, 1.4, 14], [0, 12.6, 0], o); part(g.box, mat('#7a1f3a'), [25.5, 23, 0.8], [0, 24.6, -5.5], o); part(g.box, gold, [28.6, 1.6, 14], [0, 36.8, 0], o); part(g.box, mat(WOOD), [25.5, 0.8, 10.5], [0, 24.4, -0.4], o);
    for (const x of [-13.3, 13.3]) for (const z of [-5.7, 5.7]) part(g.cyl, gold, [0.75, 24, 0.75], [x, 24.8, z], o);
    part(g.box, gold, [18, 3.4, 9], [0, 39, 0], o); part(g.ball, gold, [2.6, 2.6, 2.6], [0, 42.4, 0], o); for (const x of [-13, 13]) part(g.ball, gold, [1.6, 1.6, 1.6], [x, 38.8, 5], o);
    // upstairs: the crown, a star and a pearl
    part(g.box, mat('#8f1530'), [7, 2, 6], [0, 25.8, 0], o); part(g.cyl, gold, [3, 1.8, 3], [0, 27.8, 0], o); round(6, (a) => { part(g.cone, gold, [0.8, 2.8, 0.8], [Math.sin(a) * 2.6, 29.8, Math.cos(a) * 2.6], o); part(g.ball, mat(RED), [0.5, 0.5, 0.5], [Math.sin(a) * 2.6, 31.4, Math.cos(a) * 2.6], o); });
    round(5, (a) => { const s = part(g.cone, glow('#ffd34d', 0.5), [1.1, 3.4, 0.7], [-8.4 + Math.sin(a) * 1.5, 29.2 + Math.cos(a) * 1.5, 0], o); s.rotation.z = -a; }); part(g.cyl, gold, [1.4, 1.4, 1.4], [-8.4, 25.6, 0], o);
    part(g.ball, mat('#e88fae'), [3.2, 1.2, 2.6], [8.4, 25.8, 0], o); part(g.ball, glow('#f4f0fb', 0.35), [1.7, 1.7, 1.7], [8.4, 27.9, 0.3], o);
    // downstairs: the amber, a medal and the golden ticket
    part(g.rock, glow('#f6a52a', 0.4), [2.2, 3.1, 2], [-8.4, 16.4, 0], o); part(g.box, mat('#7a1f3a'), [2, 4, 0.5], [0, 20.4, 0], o); part(g.cyl, gold, [2.3, 0.7, 2.3], [0, 17, 0.3], o).rotation.x = Math.PI / 2; part(g.ball, mat(RED), [0.9, 0.9, 0.5], [0, 17, 0.8], o);
    const t = part(g.box, glow('#f2b92c', 0.25), [6, 3.4, 0.5], [8.4, 16, 0], o); t.rotation.x = -0.3; part(g.box, mat(RED), [2, 1.4, 0.7], [8.4, 16, 0.1], o).rotation.x = -0.3;
    part(g.box, glass, [26, 23, 0.4], [0, 24.6, 5.9], o);
  },
  // Themed sets: smaller things, each on its own little stone
  tinbox(o) {
    plinth(o); const tin = mat('#3f7f9c'); part(g.box, tin, [10, 5, 7], [0, 9.8, 0], o); part(g.box, mat(GOLD), [10.3, 0.7, 7.3], [0, 12.2, 0], o);
    const lid = part(g.box, tin, [10.3, 0.8, 7.3], [0, 15.4, -4.7], o); lid.rotation.x = -1.15; part(g.box, mat('#e8c15a'), [6, 0.4, 4], [0, 15.6, -4.2], o).rotation.x = -1.15;
    part(g.ball, mat('#e8543c'), [1.6, 1.6, 1.6], [-2.8, 13, 1], o); part(g.ball, mat('#4aa3c9'), [1.4, 1.4, 1.4], [0.2, 13, 1.7], o); part(g.ball, mat('#8a5a2c'), [1.5, 2, 1.5], [3, 13.2, 0.5], o); part(g.ball, mat('#6b4a24'), [1.7, 1, 1.7], [3, 14.6, 0.5], o);
    part(hoop(1.5, 0.45), mat('#aeb8c2'), [1, 1, 1], [-1, 14.6, -1.4], o); part(g.box, mat('#aeb8c2'), [0.8, 4, 0.8], [-1, 12.6, -1.4], o);
  },
  letterstack(o) {
    plinth(o); const pap = ['#f6ead0', '#e9d9b4', '#fbf3e0', '#efe0bd'];
    for (let i = 0; i < 6; i++) part(g.box, mat(pap[i % 4]), [10, 1, 7], [Math.sin(i * 2.4) * 0.5, 7.7 + i * 1.1, Math.cos(i * 1.7) * 0.4], o).rotation.y = Math.sin(i * 3) * 0.12;
    part(g.box, mat(RED), [1.2, 7, 7.9], [0, 10.5, 0], o); part(g.box, mat(RED), [10.9, 7, 1.2], [0, 10.5, 0], o);
    for (const s of [-1, 1]) { const w = part(g.ball, mat('#d9453c'), [2.3, 1, 1.2], [s * 2, 14.9, 0], o); w.rotation.z = s * 0.4; } part(g.ball, mat('#98211f'), [0.9, 0.9, 0.9], [0, 14.6, 0], o);
    const up = part(g.box, mat('#fbf3e0'), [8, 5.5, 0.5], [0, 10, 5.5], o); up.rotation.x = -0.35; part(g.box, mat('#4aa3c9'), [1.6, 2, 0.6], [2.6, 11.2, 5.4], o).rotation.x = -0.35;
  },
  bunting(o) {
    const cols = ['#d9453c', '#ffd34d', '#3f7fcb', '#5fae4a', '#fffaf0', '#e0498a', '#38a9b8'];
    for (const x of [-12, 12]) { part(g.cyl, mat(STONE2), [2.6, 1.6, 2.6], [x, 0.8, 0], o); part(g.cyl, mat('#fffaf0'), [0.8, 24, 0.8], [x, 12, 0], o); for (const y of [5, 10, 15, 20]) part(g.cyl, mat(RED), [0.86, 2, 0.86], [x, y, 0], o); part(g.ball, mat(GOLD), [1.4, 1.4, 1.4], [x, 24.6, 0], o); }
    const flag = (x, y, c, s = 1) => { const f = part(g.cone, mat(c), [1.9 * s, 4.2 * s, 0.35], [x, y - 2.2 * s, 0], o); f.rotation.x = Math.PI; };
    for (const [top, dip, k] of [[23.4, 4.5, 0], [16, 3, 3]]) for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7, x = -12 + u * 24, y = top - dip * 4 * u * (1 - u); flag(x, y, cols[(i + k) % 7]); const w = part(g.box, mat('#efe0bd'), [3.7, 0.3, 0.3], [x, y, 0], o); w.rotation.z = (dip * 4 * (2 * u - 1)) / 24; }
    part(g.cyl, mat(WOOD), [3.4, 4, 3.4], [0, 2, 0], o); for (const [x, z] of [[-1.3, 0.6], [1.2, 0.8], [0, -1.2]]) part(g.ball, mat('#d9453c'), [1.4, 1.4, 1.4], [x, 4.6, z], o);
  },
  gramophone(o) {
    plinth(o); part(g.box, mat(DARK), [9, 4.6, 9], [0, 9.4, 0], o); part(g.box, mat(WOOD), [10, 1, 10], [0, 12, 0], o); part(g.cyl, mat('#1d2025'), [4.2, 0.6, 4.2], [0, 12.8, 0.4], o); part(g.cyl, mat(RED), [1.4, 0.7, 1.4], [0, 12.9, 0.4], o);
    const gold = mat(GOLD), horn = new THREE.Group(); horn.position.set(0, 14.5, -3); horn.rotation.x = 0.75; o.add(horn);
    part(g.cyl, gold, [0.8, 3.4, 0.8], [0, 13, -3.4], o); const bell = part(HORN, new THREE.MeshLambertMaterial({ color: '#f0b429', side: THREE.DoubleSide }), [1, 1, 1], [0, 0, 0], horn); bell.name = 'horn'; part(hoop(6.4, 0.45), gold, [1, 1, 1], [0, 13, 0], horn).rotation.x = Math.PI / 2;
    const arm = part(g.cyl, gold, [0.4, 5, 0.4], [2, 13.7, -1], o); arm.rotation.x = Math.PI / 2; const crank = part(g.cyl, mat(IRON), [0.4, 3.4, 0.4], [6, 9.4, 0], o); crank.rotation.z = Math.PI / 2; part(g.ball, mat(WOOD), [0.9, 0.9, 0.9], [7.7, 9.4, 0], o);
  },
  bigfossil(o) {
    plinth(o, 8); part(g.rock, mat('#8c8577'), [9, 8.5, 3.4], [0, 14.5, -0.6], o);
    for (let i = 0; i < 38; i++) { const a = i * 0.36 + 0.4, r = 6.8 * Math.pow(1 - i / 40, 0.95), s = 0.45 + r * 0.235; part(g.ball, mat(i % 2 ? '#c98a45' : '#e6b673'), [s, s, s * 0.9], [Math.cos(a) * r * 0.9, 14.5 + Math.sin(a) * r * 0.9, 2.2], o); }
  },
  // The Long Frost
  icelantern(o) {
    part(g.ball, mat('#f4faff'), [9, 2.6, 9], [0, 0.8, 0], o); const ice = new THREE.MeshLambertMaterial({ color: '#a9dcf5', transparent: true, opacity: 0.62, depthWrite: false });
    part(g.ball, glow('#ffb640', 1), [1.5, 3, 1.5], [0, 8.4, 0], o); part(g.ball, glow('#fff0b0', 1), [0.8, 1.7, 0.8], [0, 7.9, 1.1], o); part(g.cyl, mat('#fffaf0'), [2, 4.2, 2], [0, 4.4, 0], o);
    round(7, (a, i) => { const h = 11 + (i % 3) * 2.2, b = part(g.box, ice, [5.2, h, 2], [Math.sin(a) * 6, 2 + h / 2, Math.cos(a) * 6], o); b.rotation.y = a; const t = part(g.cone, mat('#eaf7ff'), [0.9, 3 + (i % 2) * 1.6, 0.9], [Math.sin(a + 0.45) * 6.4, 3 + h, Math.cos(a + 0.45) * 6.4], o); t.rotation.z = -Math.sin(a) * 0.12; });
    for (const [x, z, s] of [[-7, 5, 2.6], [6.6, 5.6, 2.1], [0, 8.6, 1.7]]) part(g.ball, mat('#ffffff'), [s, s * 0.8, s], [x, 1.8, z], o);
  },
  snowowl(o) {
    const snow = mat('#f7fbff'), shade = mat('#dfeaf5'), fleck = mat('#8fa3b8'), dark = mat('#20252d'); plinth(o, 8.5);
    part(g.ball, shade, [7, 8.8, 6.4], [0, 14.6, 0], o); part(g.ball, snow, [5.6, 7.4, 4.6], [0, 14.2, 2.6], o); part(g.ball, snow, [6, 5.4, 5.4], [0, 25, 0.3], o);
    for (const s of [-1, 1]) {
      const w = part(g.ball, snow, [2.3, 7.4, 4.8], [s * 6.3, 14.4, -0.6], o); w.rotation.z = s * 0.14; for (const [y, z] of [[18, 1.6], [15.4, 2.8], [12.8, 1.2], [15.8, -1.4]]) { const f = part(g.ball, fleck, [0.5, 0.55, 1.2], [s * (8.4 - (18 - y) * 0.04), y, z], o); f.rotation.x = 0.7; }
      part(g.ball, shade, [2.9, 2.9, 1.2], [s * 2.35, 25.4, 4.7], o); part(g.ball, mat('#ffc62e'), [1.55, 1.55, 0.9], [s * 2.3, 25.5, 5.5], o); part(g.ball, dark, [0.85, 0.95, 0.6], [s * 2.2, 25.5, 6.2], o); part(g.ball, glow('#ffffff', 1), [0.3, 0.3, 0.3], [s * 2.2 + 0.4, 26, 6.7], o);
      for (const d of [-0.9, 0, 0.9]) part(g.ball, dark, [0.45, 0.5, 1.1], [s * 2.5 + d, 7.5, 5.4], o);
    }
    const beak = part(g.cone, dark, [0.9, 2.4, 0.9], [0, 23.6, 6], o); beak.rotation.x = Math.PI - 0.35;
    for (const [x, y] of [[-2.2, 17.5], [0, 18.2], [2.2, 17.5], [-1.1, 15.4], [1.1, 15.4], [-2.6, 13], [0, 13], [2.6, 13]]) part(g.ball, fleck, [0.75, 0.35, 0.4], [x, y, 2.6 + 4.5 * Math.sqrt(Math.max(0, 1 - (x / 5.6) ** 2 - ((y - 14.2) / 7.4) ** 2))], o);
    for (const [x, z, s] of [[-6.4, 4.8, 2.2], [6.6, 4.2, 1.9], [5, -5, 2.4]]) part(g.ball, snow, [s, s * 0.55, s], [x, 7.5, z], o);
  },
  globe(o) {
    plinth(o); part(g.cyl, mat(DARK), [4, 1.2, 4], [0, 7.7, 0], o); part(g.cyl, mat(GOLD), [0.9, 3, 0.9], [0, 9.5, 0], o);
    const w = new THREE.Group(); w.position.set(0, 16.5, 0); w.rotation.z = 0.41; o.add(w); part(g.ball, mat('#4a93b5'), [5.5, 5.5, 5.5], [0, 0, 0], w);
    const land = [mat('#8fae4f'), mat('#c9a35e')]; [[0.3, 0.5, 2.6], [0.9, 0.1, 2], [0.1, -0.5, 2.1], [2.2, 0.6, 2.8], [2.9, 0, 2.2], [3.7, 0.5, 2.4], [4.2, -0.4, 2], [5.3, 0.3, 2.3], [5.1, -0.6, 1.7]].forEach(([a, b, s], i) => { const m = part(g.ball, land[i % 2], [s, s * 0.8, 0.8], [Math.sin(a) * Math.cos(b) * 5, Math.sin(b) * 5, Math.cos(a) * Math.cos(b) * 5], w); m.rotation.set(-b, a, 0, 'YXZ'); });
    part(hoop(6.4, 0.45), mat(GOLD), [1, 1, 1], [0, 0, 0], w); for (const y of [-6.4, 6.4]) part(g.ball, mat(GOLD), [0.8, 0.8, 0.8], [0, y, 0], w);
  },
  crowncushion(o) {
    plinth(o); part(g.box, mat('#8f1530'), [10.5, 3, 10.5], [0, 8.6, 0], o); part(g.ball, mat('#a81c3c'), [5.3, 2, 5.3], [0, 9.8, 0], o); for (const x of [-5.2, 5.2]) for (const z of [-5.2, 5.2]) { part(g.ball, mat(GOLD), [1, 1, 1], [x, 8.6, z], o); part(g.cone, mat(GOLD), [0.8, 2.4, 0.8], [x * 1.1, 6.8, z * 1.1], o); }
    const gold = mat('#f2b92c'); part(g.cyl, gold, [4.2, 2.4, 4.2], [0, 12.6, 0], o); part(g.cyl, mat('#7a1f3a'), [3.7, 2.6, 3.7], [0, 12.8, 0], o);
    round(8, (a, i) => { const x = Math.sin(a), z = Math.cos(a); part(g.cone, gold, [1.2, i % 2 ? 3 : 4.6, 1.2], [x * 3.9, i % 2 ? 15 : 15.8, z * 3.9], o); part(g.ball, mat(i % 2 ? '#3f7fe0' : RED), [0.75, 0.75, 0.75], [x * 3.9, i % 2 ? 16.7 : 18.3, z * 3.9], o); part(g.ball, mat(['#3f7fe0', RED, '#2fae7a'][i % 3]), [0.6, 0.6, 0.6], [x * 4.3, 12.6, z * 4.3], o); });
  },
  standingstones(o) {
    part(g.cyl, mat('#7fa355'), [12, 1, 12], [0, 0.5, 0], o); const rune = glow('#7fe8d0', 1.1);
    [[-7.5, 0, 17, 0.1], [7.5, 0, 16, -0.12], [0, -7, 21, 0.03]].forEach(([x, z, h, tilt], i) => {
      const s = part(g.box, mat(i % 2 ? '#98a09c' : '#868f8d'), [5.2, h, 3.7], [x, h / 2, z], o); s.rotation.z = tilt; part(g.rock, mat(i % 2 ? '#98a09c' : '#868f8d'), [3, 2, 2.3], [x - tilt * h * 0.5, h, z], o);
      for (const [y, w, r] of [[h * 0.75, 2.4, 0.7], [h * 0.58, 2.4, -0.7], [h * 0.38, 0.6, 0]]) { const m = part(g.box, rune, [w, r ? 0.6 : 2.6, 0.5], [x - tilt * (y - h / 2), y, z + 1.9], o); m.rotation.z = r + tilt; }
    });
    part(g.rock, mat('#aab2ae'), [3, 1.6, 2.4], [0, 1.8, 4], o); part(g.ball, rune, [1.2, 1.2, 1.2], [0, 4.4, 4], o); for (const [x, z] of [[-4, 6], [5, 6.5], [9, 5]]) part(g.rock, mat('#868f8d'), [1.2, 0.9, 1.1], [x, 1.2, z], o);
  },
};
const HORN = new THREE.LatheGeometry([[0.7, 0], [0.9, 3], [1.4, 6], [2.5, 9], [4.4, 11.6], [6.4, 13]].map(([x, y]) => new THREE.Vector2(x, y)), 24);
// Where each stands until you move it: [angle from the front, distance from the middle]. The big ones are inside the fence, and the themed
// ones line the front of it on the outside, facing you. They're all chosen so everything can be out at once with nothing touching (nestlayout.js).
export const ART_SPOTS = {
  snowowl: [107.8, 117.5], icelantern: [75.1, 147.2], // from the first season
  cabinet: [52, 120.5], glasslamp: [-41, 114.1], redbox: [68.2, 109.9], innsign: [-69.1, 110.1], wreath: [-104, 108],
  tinbox: [27, 147], letterstack: [-27, 146.9], bunting: [38.9, 147.7], gramophone: [-39, 148.3], bigfossil: [51, 148], globe: [-51, 148], crowncushion: [63, 148.1], standingstones: [-63.1, 148],
};
