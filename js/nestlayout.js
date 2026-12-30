// Which ground in a nest is free for a decoration, and where each one goes. Only sums, no 3D, so it can be checked on its own.
// The ground kept clear is what buildings, the tree, the fence and the Royal Perches take up at their very biggest, so nothing
// you've placed is ever in the way after an upgrade, and the same layout works at all your nests.
// A shape is { x, z, r, pts, n }: its middle, how far it reaches, its corners in order, and the way each side faces. Angles are from the front.
export const rad = (deg) => (deg * Math.PI) / 180;
export const RING = 88, SPOTS = { roost: -52, perch: 52, storehouse: 118, lookout: -122, signal: 180 };
export const ROYAL_SPOTS = [[-15, 140], [15, 140], [0, 146]]; // where each Royal Perch stands (angle, distance)
const SCAFFOLD = 2;
export const FENCE = 132, TREE = 62;
export const LAND = 182; // as far out as anything can stand, in the gaps between the trees
// Shapes are measured as eight numbers, from its own middle: how far it goes left, right, back and front, then the same along both diagonals.
// The most ground each building covers at any level, as measured from the models. Measure again if a building's model grows.
const BIG = { roost: [23.3, 23.3, 13.8, 13.8, 26.2, 26.2, 26.2, 26.2], perch: [21.9, 26.2, 23, 23, 26, 22.7, 22.7, 30], storehouse: [22.3, 22.3, 17, 25.8, 27.7, 27.7, 30.4, 27.7], lookout: [10.6, 10.6, 10.6, 10.6, 15, 15, 15, 15], signal: [31.7, 33, 27.8, 23.8, 28, 25.7, 29.7, 29.9] };
const D = Math.SQRT1_2, WAYS = [[-1, 0], [1, 0], [0, -1], [0, 1], [-D, -D], [D, D], [-D, D], [D, -D]];
export const outline = (points) => WAYS.map(([a, b]) => points.reduce((m, [x, z]) => Math.max(m, x * a + z * b), -Infinity)); // points: every corner of the model, seen from above
// Turns those into the corners of a shape with up to eight sides.
const cornersOf = (size) => {
  let p = [[-999, -999], [999, -999], [999, 999], [-999, 999]];
  WAYS.forEach(([a, b], i) => {
    const out = [], side = ([x, z]) => x * a + z * b - size[i];
    p.forEach((q, k) => { const w = p[(k + 1) % p.length], s = side(q), t = side(w); if (s <= 0) out.push(q); if ((s < 0 && t > 0) || (s > 0 && t < 0)) { const u = s / (s - t); out.push([q[0] + (w[0] - q[0]) * u, q[1] + (w[1] - q[1]) * u]); } });
    p = out;
  });
  return p;
};
const kept = new WeakMap();
// The ground a model covers once it's stood at x, z and turned by a.
export function shapeAt(size, x, z, a) {
  if (!kept.has(size)) kept.set(size, cornersOf(size));
  const s = Math.sin(a), c = Math.cos(a), pts = kept.get(size).map(([px, pz]) => [x + px * c + pz * s, z - px * s + pz * c]), n = [];
  pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz); if (l > 0.01) n.push([dz / l, -dx / l]); });
  return { x, z, pts, n, r: Math.max(...pts.map((p) => Math.hypot(p[0] - x, p[1] - z))) };
}
const rect = (x, z, hx, hz) => shapeAt([hx, hx, hz, hz, 999, 999, 999, 999], x, z, 0);
export function hits(p, q, gap = 0) {
  if (Math.hypot(p.x - q.x, p.z - q.z) >= p.r + q.r + gap) return false;
  for (const [a, b] of [...p.n, ...q.n]) {
    let p0 = Infinity, p1 = -Infinity, q0 = Infinity, q1 = -Infinity;
    for (const [x, z] of p.pts) { const v = x * a + z * b; if (v < p0) p0 = v; if (v > p1) p1 = v; }
    for (const [x, z] of q.pts) { const v = x * a + z * b; if (v < q0) q0 = v; if (v > q1) q1 = v; }
    if (p1 + gap <= q0 || q1 + gap <= p0) return false;
  }
  return true;
}
// How near a shape comes to a point: 0 if it covers it.
export function nearest(s, x, z) {
  let best = Infinity, inside = true;
  s.pts.forEach(([ax, az], i) => {
    const [bx, bz] = s.pts[(i + 1) % s.pts.length], dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz; if (l < 1e-4) return;
    if (dx * (z - az) - dz * (x - ax) < 0) inside = false;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l)); best = Math.min(best, Math.hypot(ax + dx * t - x, az + dz * t - z));
  });
  return inside ? 0 : best;
}

const at = (deg, r) => [Math.sin(rad(deg)) * r, Math.cos(rad(deg)) * r];
// Room for the scaffolding while a building's upgraded: just outside it, with its corners cut in. [middle across, middle deep, half width, half depth].
// The Training Perch's last piece only comes at the top level, when there's nothing left to upgrade.
export const scaffoldOf = (k) => { const [l, r0, b, f] = BIG[k], r = k === 'perch' ? l : r0; return [(r - l) / 2, (f - b) / 2, (l + r) / 2, (b + f) / 2]; };
const worksOf = (k) => { const [cx, cz, hx, hz] = scaffoldOf(k), e = outline([[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([i, j]) => [cx + i * (hx + SCAFFOLD), cz + j * (hz + SCAFFOLD)])); return BIG[k].map((v, i) => Math.max(v, i < 4 ? e[i] : e[i] - 7)); }; // the poles stand in from the corners
const STILL = [
  ...Object.entries(SPOTS).map(([k, d]) => shapeAt(worksOf(k), ...at(d, RING), rad(d) + Math.PI)),
  ...ROYAL_SPOTS.map(([d, r]) => shapeAt([16.8, 16.8, 10.5, 10.5, 999, 999, 999, 999], ...at(d, r), rad(d) * 0.5)),
];
const POSTS = [72, 144, 216, 288].map((d) => [...at(d, FENCE), 7.5]); // the little towers on the grandest wall
const PATH = [rect(0, 80, 4.5, 30), rect(0, FENCE, 18, 16)]; // the front path and the gateway. Only the statue stands there
// The trees round the edge of the clearing, which nestscene.js draws from this same list. k: how big.
export const TREES = Array.from({ length: 46 }, (_, i) => {
  const a = (i / 46) * Math.PI * 2 + Math.sin(i * 7.3) * 0.05, r = 165 + ((i * 37) % 50);
  return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.32 && r < 200 ? null : { x: Math.sin(a) * r, z: Math.cos(a) * r, k: 0.8 + ((i * 13) % 7) / 10, i }; // the view's left open at the front
}).filter(Boolean);

const SLACK = 0.4; // touching is fine, and so is rounding
// Is this shape on free ground? others: the shapes of the other decorations. path: whether it may stand on the path.
export function free(b, others, path) {
  const far = Math.max(...b.pts.map(([x, z]) => Math.hypot(x, z))), near = nearest(b, 0, 0);
  if (near < TREE - SLACK || far > LAND + SLACK || (far > FENCE - 2.5 && near < FENCE + 2.5 && !(path && b.pts.every(([x, z]) => Math.abs(x) < 20 && z > 0)))) return false;
  if (POSTS.some(([x, z, r]) => nearest(b, x, z) < r)) return false;
  if (TREES.some((t) => nearest(b, t.x, t.z) < 9 * t.k)) return false;
  return !STILL.some((s) => hits(b, s, -SLACK)) && !(!path && PATH.some((s) => hits(b, s))) && !others.some((o) => hits(b, o, -SLACK));
}
// The closest free spot to x, z for something, or null if there's none. shape(x, z): what it would cover there.
export function closest(x, z, shape, others, path) {
  const ok = (px, pz) => free(shape(px, pz), others, path); if (ok(x, z)) return [x, z];
  let best = null, far = Infinity;
  for (let px = -LAND; px <= LAND; px += 3) for (let pz = -LAND; pz <= LAND; pz += 3) { const d = (px - x) ** 2 + (pz - z) ** 2; if (d < far && ok(px, pz)) { best = [px, pz]; far = d; } }
  return best;
}
// Where everything stands: { id: [x, z] }. want(id): where it would like to be. Whatever comes first in the list keeps its spot, and the rest
// make way. If there's truly no room, it's left out of the answer.
export function arrange(ids, want, shapeOf, onPath) {
  const out = {}, taken = [];
  for (const id of ids) {
    const spot = closest(...want(id), (x, z) => shapeOf(id, x, z), taken, onPath(id)); if (!spot) continue;
    out[id] = spot; taken.push(shapeOf(id, ...spot));
  }
  return out;
}
