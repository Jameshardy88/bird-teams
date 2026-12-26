// Sculpted figures for the walking map: the bronze statue and the scarecrow. Rounded shapes with their colours painted on,
// each made once and drawn many times, like the trees and rocks in scenery.js.
import * as THREE from '../vendor/three.module.min.js';
import { noise, smooth, paint, step, PAINTED } from './scenery.js?v=288';

const V = (x, y, z) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c);
const reshape = (geo, f) => { const p = geo.attributes.position, a = V(); for (let i = 0; i < p.count; i++) { a.fromBufferAttribute(p, i); f(a); p.setXYZ(i, a.x, a.y, a.z); } return geo; };
const turned = (pts, n) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n);
// A rounded limb through some points, each [x, y, z, how thick], with rounded ends.
function limb(pts, sides = 8, n = 8) {
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => V(x, y, z))), geo = new THREE.TubeGeometry(curve, n, 1, sides), P = geo.attributes.position, a = V();
  for (let i = 0; i <= n; i++) {
    const t = i / n, q = t * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(q)), r = (pts[k][3] + (pts[k + 1][3] - pts[k][3]) * (q - k)) * (i === 0 || i === n ? 0.55 : 1), mid = curve.getPointAt(t);
    for (let j = 0; j <= sides; j++) { const at = i * (sides + 1) + j; a.fromBufferAttribute(P, at).sub(mid).multiplyScalar(r).add(mid); P.setXYZ(at, a.x, a.y, a.z); }
  }
  const cap = (x) => new THREE.SphereGeometry(x[3] * 0.75, sides, 4).translate(x[0], x[1], x[2]);
  return [geo, cap(pts[0]), cap(pts[pts.length - 1])];
}
const ball = (r, at, n = 12) => reshape(new THREE.SphereGeometry(1, n, Math.round(n * 0.7)), (p) => p.set(p.x * r[0] + at[0], p.y * r[1] + at[1], p.z * r[2] + at[2]));
// Paint a set of shapes the same way. Kept, so they're only ever made once.
const painted = (list, how) => list.flat().map((q) => paint(smooth(q.index ? q.toNonIndexed() : q), how));
const kept = (make) => { let made = null; return () => (made ||= make()); };
const show = (parent, list) => { for (const q of list) parent.add(new THREE.Mesh(q, PAINTED)); };

// ---- The statue: a birdkeeper in a long cloak, holding up a bird that's about to fly. ----
const statueShapes = kept(() => {
  // a cloak with deep folds that spread towards the hem, open a little at the front
  const cloak = reshape(turned([[0, 0.4], [8.6, 0], [8.9, 1.2], [7.6, 7], [6.5, 14], [6.1, 19], [6.9, 24], [6.9, 27], [5, 29.6], [2.4, 31], [0, 31.4]], 40), (p) => {
    const a = Math.atan2(p.x, p.z), low = step(27, 2, p.y), k = 1 + 0.1 * low * Math.cos(a * 9 + 0.6 * Math.sin(a * 2)) - 0.16 * low * Math.exp(-a * a * 9);
    p.x *= k * (1 + 0.12 * step(20, 27, p.y)); p.z *= k * (0.8 - 0.1 * step(16, 27, p.y));
    p.z -= 1.6 * low * step(0, -1, p.z / 6); // it trails a little behind
  });
  const collar = reshape(turned([[2.4, 28.6], [4.6, 29], [4.9, 30.6], [3.6, 31.6], [2.2, 31]], 20), (p) => { p.z *= 0.86; });
  const head = reshape(new THREE.SphereGeometry(1, 16, 12), (p) => { const jaw = 1 - 0.2 * step(0, -1, p.y); p.set(p.x * 3.5 * jaw, p.y * 4.3 + 35.6, p.z * 3.8 * jaw + 0.5); });
  const hair = reshape(new THREE.SphereGeometry(1, 16, 12), (p) => { const w = 1 + 0.08 * Math.sin(Math.atan2(p.x, p.z) * 8 + p.y * 5); p.set(p.x * 4 * w, p.y * 4.3 * w + 37, p.z * 4 * w - 0.9); });
  const list = [cloak, collar, limb([[0, 29.5, 0, 2.1], [0, 33.5, 0.3, 1.9]], 10, 3), head, hair,
    ball([0.65, 1, 0.9], [0, 35.4, 4.2], 8), // nose
    ball([2.3, 1.5, 3.4], [-2.5, 0.9, 6.2], 10), ball([2.3, 1.5, 3.4], [2.5, 0.9, 6.6], 10), // boots
    limb([[5.4, 27.4, 0, 2.9], [9.4, 31.4, 1.2, 2.5], [11.2, 37, 2, 2], [11.8, 41.4, 2.6, 1.5]], 10, 9), ball([1.8, 1.9, 1.7], [11.9, 43, 2.7], 10), // the raised arm and its hand
    limb([[-5.6, 27, 0, 2.9], [-8.4, 22.4, 0.6, 2.7], [-8, 18.6, 3.4, 2.1], [-6.9, 17.4, 5.6, 1.5]], 10, 9), ball([1.7, 1.7, 1.7], [-6.6, 17.6, 6.6], 10),
    limb([[-6.5, 0.4, 7.4, 0.62], [-6.6, 17, 6.9, 0.55], [-6.7, 31, 6.4, 0.6]], 7, 4), ball([1.5, 1.7, 1.5], [-6.7, 32, 6.4], 10), // a staff
    // the bird, wings just opening
    limb([[13, 45.2, -2.6, 0.5], [12.4, 46, 0.4, 1.7], [12, 47.6, 3.4, 1.75], [11.9, 49.4, 5, 1.1]], 9, 8), ball([1.35, 1.35, 1.4], [11.9, 49.9, 5.3], 9), limb([[11.9, 49.8, 6.2, 0.6], [11.9, 49.4, 7.9, 0.12]], 6, 3),
    ...[-1, 1].map((s) => reshape(new THREE.SphereGeometry(1, 12, 8), (p) => { const out = (p.x + 1) / 2; p.set(12.2 + s * (0.8 + out * 6.4), 47.6 + out * out * 4.6 + p.y * 0.6, 1.8 - out * 1.8 + p.z * 2.7 * (1 - 0.55 * out)); if (s < 0) p.y += 0.001; }))];
  // the wings are mirrored, so the left one's faces need turning round
  const left = list[list.length - 2], ix = left.index.array; for (let i = 0; i < ix.length; i += 3) { const q = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = q; }
  // weathered bronze: brown in the folds, pale green where the rain runs
  const deep = C('#47503f'), mid = C('#6c8f7c'), pale = C('#a3cdb5');
  return painted(list, (p, n, c) => {
    const a = Math.atan2(p.x, p.z), fold = p.y < 27 && Math.hypot(p.x, p.z) < 10.5 ? 0.5 - 0.5 * Math.cos(a * 9 + 0.6 * Math.sin(a * 2)) : 0, streak = noise(p.x * 0.9, p.y * 0.16, p.z * 0.9);
    c.copy(mid).lerp(deep, Math.min(0.85, 0.55 * fold * step(27, 6, p.y) + 0.5 * step(0.1, -0.8, n.y) + 0.35 * step(6, 0, p.y))).lerp(pale, 0.7 * step(0.15, 0.95, n.y) + 0.4 * step(0.5, 0.8, streak));
  });
});
export function statueFigure(parent, y) { const o = new THREE.Group(); o.position.y = y; parent.add(o); show(o, statueShapes()); return o; }

// ---- The scarecrow: a stuffed coat on a crooked pole, with a sack head and a floppy hat. ----
const straws = (at, dir, n, len, spread, seed) => Array.from({ length: n }, (_, i) => {
  const r = (k) => noise(i * 7.3 + seed, k * 5.1, seed * 1.7) * 2 - 1, d = V(dir[0] + r(1) * spread, dir[1] + r(2) * spread, dir[2] + r(3) * spread).normalize(), l = len * (0.75 + 0.35 * r(4));
  return new THREE.ConeGeometry(0.42, l, 4, 1).translate(0, l / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d)).translate(...at);
});
const scarecrowShapes = kept(() => {
  const speck = (p, k) => noise(p.x * k + 3, p.y * k, p.z * k + 7), two = (a, b, k = 1.2) => { const A = C(a), B = C(b); return (p, n, c) => c.copy(A).lerp(B, 0.65 * speck(p, k) + 0.35 * step(-0.6, 0.9, n.y)); };
  const wood = [limb([[0.5, -1.2, 0, 1.25], [-0.2, 9, 0.2, 1.05], [0, 18, 0, 1]], 7, 6)];
  // the coat: pulled in at a rope belt, with a ragged, flared hem
  const coat = reshape(turned([[0, 14.4], [5.8, 13], [6.5, 12.6], [5.6, 16], [4.5, 19.4], [5.2, 22.5], [5.8, 26], [5.2, 28.4], [2.6, 30], [0, 30.2]], 28), (p) => {
    const a = Math.atan2(p.x, p.z), low = step(19, 13, p.y), k = 1 + 0.13 * low * Math.cos(a * 7 + 1);
    if (Math.hypot(p.x, p.z) > 5.4 && p.y < 13.4) p.y += 1.3 * Math.sin(a * 11) + 0.8 * Math.sin(a * 5 + 2);
    p.x *= k * 1.06; p.z *= k * 0.78;
  });
  const sleeve = (s) => limb([[s * 3.6, 27, 0, 2.9], [s * 7.4, 27.2, 0.3, 2.5], [s * 11, 25.8, 0.8, 2.35], [s * 13.4, 24.4, 1.1, 2.75]], 10, 9);
  const red = C('#a8372b'), light = C('#d8604a'), dark = C('#6d221c');
  const cloth = painted([coat, sleeve(-1), sleeve(1)], (p, n, c) => { const a = Math.atan2(p.x, p.z), fold = p.y < 19 ? 0.5 - 0.5 * Math.cos(a * 7 + 1) : 0; c.copy(red).lerp(light, 0.55 * step(-0.1, 0.95, n.y) + 0.35 * speck(p, 0.7)).lerp(dark, Math.min(0.8, 0.5 * fold + 0.45 * step(0, -0.8, n.y))); });
  const patches = [[ball([1.9, 1.9, 0.5], [2.6, 23.6, 4.1], 8), '#3f6d9c', '#6f9cc4'], [ball([1.6, 1.8, 0.5], [-2.8, 16.6, 4], 8), '#c79a3c', '#ecc968'], [ball([1.6, 0.5, 1.5], [-8, 29.3, 0.4], 8), '#4d7a48', '#86ac6c']];
  const rope = new THREE.TorusGeometry(4.75, 0.6, 6, 20).rotateX(Math.PI / 2).scale(1.06, 1, 0.8).translate(0, 19.4, 0), tail = limb([[1.2, 19.2, 3.8, 0.5], [1.9, 16.8, 4.6, 0.45], [1.7, 14.8, 5, 0.6]], 5, 4);
  const straw = [...straws([14, 24.2, 1.2], [1, -0.3, 0.1], 9, 5, 0.55, 1), ...straws([-14, 24.2, 1.2], [-1, -0.3, 0.1], 9, 5, 0.55, 2),
    ...Array.from({ length: 14 }, (_, i) => { const a = i * 0.449; return straws([Math.sin(a) * 4.4, 14.6, Math.cos(a) * 3.2], [Math.sin(a) * 0.4, -1, Math.cos(a) * 0.4], 1, 4.4, 0.35, i); }).flat(),
    ...Array.from({ length: 11 }, (_, i) => { const a = i * 0.571; return straws([Math.sin(a) * 2, 29.4, Math.cos(a) * 1.8], [Math.sin(a), 0.1, Math.cos(a)], 1, 3.6, 0.3, i + 20); }).flat()];
  // the head: a tied sack, tipped to one side
  const sack = reshape(turned([[0, 29], [2.6, 28.8], [1.9, 30.2], [3.7, 31.8], [4.6, 34.4], [4.2, 37.2], [2.4, 39], [0, 39.4]], 18), (p) => { const k = 1 + 0.1 * (noise(p.x * 0.6 + 4, p.y * 0.5, p.z * 0.6) - 0.5); p.x *= k; p.z *= k; });
  const eyes = [-1.7, 1.7].map((x) => ball([0.95, 1.05, 0.5], [x, 35, 4.15], 8)), mouth = [-1.9, -0.95, 0, 0.95, 1.9].map((x) => ball([0.24, 0.75, 0.35], [x, 32.5 + 0.16 * x * x, 4.05 - 0.1 * x * x], 5)), nose = ball([0.75, 0.65, 0.75], [0, 33.9, 4.6], 7);
  // the hat: a wide, wavy brim and a dented crown that flops back
  const hat = reshape(turned([[0, 37], [4.4, 37], [8.6, 36.2], [8.8, 36.7], [4.7, 38.1], [4.3, 40.4], [3.7, 43], [2.3, 44.4], [0, 43.6]], 26), (p) => {
    const r = Math.hypot(p.x, p.z), a = Math.atan2(p.x, p.z), rim = step(4.8, 8.6, r), up = step(39, 45, p.y); p.y += rim * (0.9 * Math.sin(a * 2 + 0.7) + 0.45 * Math.sin(a * 5)); p.x += up * 1.7; p.z -= up * 1.3;
  });
  const band = new THREE.CylinderGeometry(4.55, 4.85, 1.7, 20, 1, true).translate(0.1, 39, -0.05);
  const strawy = two('#c18a2a', '#f3d37a', 0.9), headParts = [painted([sack], two('#b98f55', '#ecd09a')), painted([...eyes, ...mouth], (p, n, c) => c.set('#33241b')), painted([nose], two('#b5552a', '#e08a4a')),
    painted([hat], two('#4f3420', '#8f6638', 0.8)), painted([band], two('#8a2f25', '#c04c38')), painted(straws([4, 39.5, 1.6], [0.6, 1, 0.3], 3, 4.4, 0.3, 40), strawy)].flat();
  for (const q of headParts) q.translate(0, -29.5, 0).rotateZ(-0.1).rotateX(0.05).translate(0, 29.5, 0);
  return [painted(wood, two('#5d3b22', '#a87a4c')), cloth, ...patches.map(([q, a, b]) => painted([q], two(a, b))), painted([rope, tail], two('#a97f45', '#e6c78c')), painted(straw, strawy), headParts].flat();
});
export function scarecrowFigure(parent) { show(parent, scarecrowShapes()); }

// ---- Pieces for the defence tower and the gatherers' hut. Their walls are textured stone and wood (models.js); these are the shaped parts. ----
const keptBy = (make) => { const made = new Map(); return (k) => { if (!made.has(k)) made.set(k, make(k)); return made.get(k); }; };
// A pointed roof that kicks out at the eaves, with rows of rounded tiles in the team's colour, and a pennant on top.
const roofShapes = keptBy((color) => {
  const base = C(color), low = base.clone().multiplyScalar(0.55), high = base.clone().lerp(C('#fff1cf'), 0.4), rows = 7, pts = [[0, -0.6], [9.6, -0.6]];
  for (let i = 0; i < rows; i++) { const r = (t) => 10.4 * (1 - t) ** 1.18 + 0.35, t = i / rows, y = 15.5 * t; pts.push([r(t) + 0.35, y - 0.35], [r(t + 0.9 / rows) + 0.05, y + (15.5 * 0.92) / rows]); }
  pts.push([0, 15.9]);
  const roof = reshape(turned(pts, 40), (p) => { const r = Math.hypot(p.x, p.z), a = Math.atan2(p.x, p.z), row = Math.round((p.y + 0.35) / 2.214); if (r > 1.5 && Math.abs(p.y + 0.35 - row * 2.214) < 0.05) p.y -= 0.35 * Math.abs(Math.cos(a * 10 + row * 1.571)); });
  const pennant = new THREE.ConeGeometry(1.7, 7.4, 8, 5).rotateZ(-Math.PI / 2).scale(1, 1, 0.18).translate(4, 21, 0); reshape(pennant, (p) => { p.z += 0.7 * Math.sin(p.x * 0.9); p.y -= 0.05 * p.x; });
  return [painted([roof], (p, n, c) => { const a = Math.atan2(p.x, p.z), t = (((p.y + 0.35) / 2.214) % 1 + 1) % 1, row = Math.floor((p.y + 0.4) / 2.214); c.copy(base).lerp(low, 0.55 * t + 0.4 * step(0, -0.8, n.y)).lerp(high, 0.45 * (1 - t) * noise(Math.round(a * 6.4) * 1.7 + row * 3, row * 2.3, 1)); }),
    painted([pennant], (p, n, c) => c.copy(base).lerp(high, 0.35 * step(-0.5, 0.9, n.y))),
    painted([limb([[0, 14.5, 0, 0.55], [0, 23, 0, 0.4]], 7, 2), ball([1.15, 1.15, 1.15], [0, 16.2, 0], 10), ball([0.8, 0.8, 0.8], [0, 23.4, 0], 8)], (p, n, c) => c.set('#b98427').lerp(C('#ffe08a'), step(-0.5, 0.9, n.y)))].flat();
});
export function towerRoof(parent, color, y) { const o = new THREE.Group(); o.position.y = y; parent.add(o); show(o, roofShapes(color)); }
// A door with a rounded top, in planks, set in a stone surround. w, h: the opening. Faces +z.
const arch = (w, h, d) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, h - w); s.absarc(0, h - w, w, 0, Math.PI, false); s.lineTo(-w, 0); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 8 }); };
const crisp = (q, how) => { const x = q.index ? q.toNonIndexed() : q; x.computeVertexNormals(); return paint(x, how); }; // cut edges stay sharp
const doorShapes = keptBy((k) => {
  const [w, h, rim] = k.split(',').map(Number), out = [crisp(arch(w + rim, h + rim, 0.9), (p, n, c) => c.set('#a99b80').lerp(C('#e2d6bb'), 0.35 + 0.5 * noise(p.x * 1.1 + 5, p.y * 0.9, 2)))];
  for (let i = 0; i < 4; i++) { const x = -w + (w / 2) * (i + 0.5), top = h - w + Math.sqrt(Math.max(0, w * w - x * x)); out.push(crisp(new THREE.BoxGeometry(w / 2 - 0.12, top, 0.5).translate(x, top / 2, 1), (p, n, c) => c.set('#5a3a22').lerp(C('#8d5f38'), 0.3 + 0.35 * (i % 2) + 0.25 * step(0, top, p.y)))); }
  for (const y of [h * 0.25, h * 0.68]) out.push(crisp(new THREE.BoxGeometry(w * 1.7, 0.5, 0.3).translate(0, y, 1.35), (p, n, c) => c.set('#3a3632')));
  out.push(...painted([ball([0.42, 0.42, 0.35], [w * 0.55, h * 0.46, 1.5], 8)], (p, n, c) => c.set('#d9a53c')));
  return out;
});
export function archDoor(parent, w, h, rim, at) { const o = new THREE.Group(); o.position.set(...at); parent.add(o); show(o, doorShapes([w, h, rim].join())); }
// A thick thatched roof with soft, uneven eaves, tied down along the ridge. Runs along x, sits at y 0.
const thatchShapes = kept(() => {
  // one layer of straw over both slopes: how far down it reaches, how thick, how high it sits, how far along
  const layer = (reach, thick, up, long, seed, across) => {
    const along = 30, P = [], at = (i, j, under) => {
      const v = (j / across) * 2 - 1, x = ((i / along) * 2 - 1) * long, side = Math.abs(v), rag = noise(i * 3.7 + seed, v > 0 ? 1.5 : 6.5, seed) - 0.5, strand = noise(i * 5.3 + seed, 2, side * 1.2) - 0.5;
      const z = v * (reach + (side > 0.99 ? rag * 1.5 : 0)), y = up + 9.4 - 1.28 * Math.hypot(z, 1.4) + 0.018 * x * x + 0.42 * strand;
      return [x, y - (under ? thick * (1 - 0.35 * side) : 0), z * (under ? 0.96 : 1)];
    };
    const quad = (a, b, c, d) => P.push(...a, ...b, ...c, ...a, ...c, ...d);
    for (let i = 0; i < along; i++) {
      for (let j = 0; j < across; j++) quad(at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j));
      quad(at(i, 0, 1), at(i, 0), at(i + 1, 0), at(i + 1, 0, 1)); quad(at(i, across), at(i, across, 1), at(i + 1, across, 1), at(i + 1, across)); // the cut ends of the straw
    }
    for (let j = 0; j < across; j++) { quad(at(0, j, 1), at(0, j + 1, 1), at(0, j + 1), at(0, j)); quad(at(along, j), at(along, j + 1), at(along, j + 1, 1), at(along, j, 1)); quad(at(0, j + 1, 1), at(0, j, 1), at(along, j, 1), at(along, j + 1, 1)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return g;
  };
  const deep = C('#80592a'), mid = C('#bd9148'), sun = C('#f0d594');
  const straw = (reach, long) => (p, n, c) => { const i = Math.round((p.x / long + 1) * 15), q = noise(i * 7.7, 3, Math.sign(p.z) * 4), low = step(reach * 0.72, reach, Math.abs(p.z)); c.copy(mid).lerp(q > 0.5 ? sun : deep, Math.abs(q - 0.5) * 1.35).lerp(deep, Math.min(0.8, 0.3 * low + 0.6 * step(0.25, -0.5, n.y))); };
  const ridge = limb([[-9.6, 9.4, 0, 1], [-4, 8.5, 0, 1.15], [4, 8.5, 0, 1.15], [9.6, 9.4, 0, 1]], 7, 8), ties = [-6.6, -2.2, 2.2, 6.6].map((x) => new THREE.TorusGeometry(1.35, 0.26, 4, 9).rotateY(Math.PI / 2).translate(x, 8.6 + 0.012 * x * x, 0));
  return [painted([layer(8.7, 1.5, 0, 9.6, 1, 8)], straw(8.7, 9.6)), painted([layer(4.6, 0.8, 0.75, 9.9, 8, 6)], straw(4.6, 9.9)),
    painted(ridge, (p, n, c) => c.copy(deep).lerp(sun, 0.25 + 0.5 * noise(p.x * 2.5, p.y, p.z))), painted(ties, (p, n, c) => c.set('#5d3f20'))].flat();
});
export function thatchRoof(parent, y) { const o = new THREE.Group(); o.position.y = y; parent.add(o); show(o, thatchShapes()); }
// What this mine digs up, heaped so it shows over a barrel's rim or a barrow's side. About 1 across.
const heapShapes = keptBy((res) => {
  const spots = [[0, 0.1, 0, 0.62], [0.5, 0, 0.18, 0.42], [-0.46, 0, 0.22, 0.44], [0.08, 0, -0.5, 0.42], [-0.12, 0.05, 0.5, 0.4], [0.05, 0.42, 0.04, 0.4]];
  if (res === 'grain') return painted([ball([0.95, 0.5, 0.95], [0, 0, 0], 14), ...straws([0, 0.2, 0], [0, 1, 0], 6, 0.7, 0.9, 5).map((q) => q.scale(0.35, 1, 0.35))], (p, n, c) => c.set('#c98d1e').lerp(C('#ffdf85'), 0.35 + 0.6 * noise(p.x * 9, p.y * 9, p.z * 9)));
  if (res === 'wood') return painted([[-0.4, 0, 0.3], [0.3, 0, 0.35], [0, 0.45, 0.05], [-0.1, 0.05, -0.4], [0.5, 0.05, -0.3]].map(([x, y, z]) => new THREE.CylinderGeometry(0.27, 0.27, 1.7, 9, 3).rotateZ(Math.PI / 2).translate(x * 0.3, y, z)), (p, n, c) => (Math.abs(n.x) > 0.8 ? c.set('#efcd94') : c.set('#8f6239').lerp(C('#d2a36c'), noise(p.x * 5, p.y * 8, p.z * 8))));
  if (res === 'diamonds') return spots.map(([x, y, z, r], i) => crisp(new THREE.OctahedronGeometry(r).scale(0.75, 1.15, 0.75).rotateZ(x * 0.8).rotateX(-z * 0.8).translate(x, y + 0.15, z), (p, n, c) => c.set('#2b9fd0').lerp(C('#d6faff'), 0.5 + 0.45 * Math.sin(n.x * 5 + n.y * 3 + i))));
  return spots.slice(0, 5).map(([x, y, z, r], i) => paint(smooth(reshape(new THREE.IcosahedronGeometry(r, 1), (p) => { const k = 0.8 + 0.4 * noise(p.x * 3 + i, p.y * 3, p.z * 3); p.set(p.x * k + x, p.y * k + y, p.z * k + z); })), (p, n, c) => c.set('#7e7c7a').lerp(C('#cfcac0'), step(-0.6, 0.9, n.y))));
});
export function heap(parent, res, size, at) { const o = new THREE.Group(); o.position.set(...at); o.scale.set(...size); parent.add(o); show(o, heapShapes(res)); }
// A barrel with iron hoops, 1 high.
const barrelShapes = kept(() => [painted([turned([[0, 0], [0.4, 0], [0.5, 0.25], [0.53, 0.5], [0.5, 0.75], [0.42, 1], [0.35, 1], [0.35, 0.88], [0, 0.88]], 12)], (p, n, c) => { const a = Math.atan2(p.x, p.z); c.set('#6f4826').lerp(C('#b17c46'), 0.25 + 0.6 * noise(Math.round(a * 2.9) * 2.3, 1, 4)); if (Math.hypot(p.x, p.z) < 0.36) c.multiplyScalar(0.5); }),
  painted([0.2, 0.8].map((y) => new THREE.TorusGeometry(0.5, 0.035, 4, 12).rotateX(Math.PI / 2).translate(0, y, 0)), (p, n, c) => c.set('#4a4744'))].flat());
export function barrel(parent, r, h, at) { const o = new THREE.Group(); o.position.set(...at); o.scale.set(r * 2, h, r * 2); parent.add(o); show(o, barrelShapes()); }
// A wooden barrow on one wheel, pointing along +z.
const barrowShapes = kept(() => {
  const tub = reshape(new THREE.BoxGeometry(5.6, 3.4, 8, 1, 2, 1), (p) => { const k = 0.72 + 0.28 * step(-1.7, 1.7, p.y); p.x *= k; p.z *= k; p.y += 4.4; }), plank = (p, n, c) => c.set('#7a5230').lerp(C('#b5824d'), 0.2 + 0.6 * noise(1, Math.round(p.y * 0.9) * 2.1, p.z * 0.2) + 0.2 * step(0, 1, n.y));
  const wheel = [new THREE.TorusGeometry(1.75, 0.36, 5, 14).rotateY(Math.PI / 2).translate(0, 1.9, 6), new THREE.CylinderGeometry(0.4, 0.4, 1.6, 8).rotateZ(Math.PI / 2).translate(0, 1.9, 6), ...[0, 1.05, 2.1].map((a) => new THREE.CylinderGeometry(0.17, 0.17, 3.4, 5).rotateX(a).translate(0, 1.9, 6))];
  return [crisp(tub, plank), ...painted([-1, 1].flatMap((s) => [limb([[s * 0.9, 2, 6.2, 0.4], [s * 2.2, 3.1, 0, 0.45], [s * 2.8, 5, -8.6, 0.42]], 6, 6), limb([[s * 2.3, 3.2, -3, 0.42], [s * 2.5, 0, -3.8, 0.38]], 6, 2)]), plank), ...painted(wheel, (p, n, c) => c.set('#4b3422').lerp(C('#80593a'), step(-0.6, 0.9, n.y)))];
});
export function barrow(parent, at, turn) { const o = new THREE.Group(); o.position.set(...at); o.rotation.y = turn; parent.add(o); show(o, barrowShapes()); return o; }
