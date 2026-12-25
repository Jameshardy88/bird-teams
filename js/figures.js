// Sculpted figures for the walking map: the bronze statue and the scarecrow. Rounded shapes with their colours painted on,
// each made once and drawn many times, like the trees and rocks in scenery.js.
import * as THREE from '../vendor/three.module.min.js';
import { noise, smooth, paint, step, PAINTED } from './scenery.js?v=262';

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
