// Your own bird: tap your character and the bird on your glove (or the flamingo at your side) flies off, circles, picks up
// what's lying about, circles again and comes back. This file only works out its path; app.js does the rest.
export const PET = {
  everyMins: 3,   // how often it can go, counted from when it sets off
  see: 200,       // metres: while it's up, feathers and things to gather show from this far (it only picks up what already showed)
  spy: 500,       // metres: enemy outposts this close are scouted, so you see who's there and how many birds
};

const TURNS = 1.5, POINTS = 8; // laps before and after collecting, and points along each lap
const LOW = { r: 30, h: 32, secs: 6 }, HIGH = { r: 48, h: 42, secs: 8 }; // the two sets of laps: metres out, metres up, seconds
const LAND = 2.6, SWOOP = 3;   // seconds to come down at the end, and how low it swoops to pick something up
const SPEED = 40, LONGEST = 18; // metres a second between things, and the most seconds spent collecting

// Everything is in metres from where you stood when it left: x east, z south, h up.
// from: where the bird was sitting { x, z, h }. items: [{ x, z, ... }], in any order.
// Returns { pts, picks: [{ item, t }], secs }. Each point has w: 1 if it should move along with you as you walk, 0 if it stays put.
export function petPath(from, items) {
  const pts = [{ t: 0, x: from.x, z: from.z, h: from.h, w: 1 }], picks = [];
  const last = () => pts[pts.length - 1];
  const laps = ({ r, h, secs }) => {
    const p = last(), t0 = p.t, h0 = p.h, r0 = Math.hypot(p.x, p.z), a0 = Math.atan2(p.z, p.x), n = Math.round(TURNS * POINTS);
    for (let i = 1; i <= n; i++) {
      const k = i / n, out = Math.min(1, k * 2.5), a = a0 + k * TURNS * 2 * Math.PI, rr = r0 + (r - r0) * out;
      pts.push({ t: t0 + secs * k, x: Math.cos(a) * rr, z: Math.sin(a) * rr, h: h0 + (h - h0) * out, w: 1 });
    }
  };
  laps(LOW);
  // Nearest first, each time from the last one.
  const left = [...items], order = []; let at = last();
  while (left.length) {
    const i = left.reduce((b, q, j) => (Math.hypot(q.x - at.x, q.z - at.z) < Math.hypot(left[b].x - at.x, left[b].z - at.z) ? j : b), 0);
    [at] = left.splice(i, 1); order.push(at);
  }
  let p = last(); const hops = order.map((q) => { const s = Math.max(1.1, Math.hypot(q.x - p.x, q.z - p.z) / SPEED); p = q; return s; });
  const squeeze = Math.min(1, LONGEST / hops.reduce((a, b) => a + b, 0));
  order.forEach((q, i) => {
    const b = last(), secs = hops[i] * squeeze;
    if (i) pts.push({ t: b.t + secs / 2, x: (b.x + q.x) / 2, z: (b.z + q.z) / 2, h: 14, w: 0 }); // up again between two swoops
    pts.push({ t: b.t + secs, x: q.x, z: q.z, h: SWOOP, w: 0 });
    picks.push({ item: q, t: b.t + secs });
  });
  laps(HIGH);
  const e = last(); pts.push({ t: e.t + LAND, x: from.x, z: from.z, h: from.h, w: 1 });
  return { pts, picks, secs: e.t + LAND, land: LAND };
}

// Where it is t seconds in: { x, z, h, w }, on a smooth curve through the points.
export function petSpot({ pts }, t) {
  const last = pts.length - 1; if (t <= 0) return pts[0]; if (t >= pts[last].t) return pts[last];
  let i = 0; while (pts[i + 1].t < t) i++;
  const a = pts[i], b = pts[i + 1], T = b.t - a.t, k = (t - a.t) / T, k2 = k * k, k3 = k2 * k;
  const slope = (j, c) => { const p = pts[Math.max(0, j - 1)], q = pts[Math.min(last, j + 1)]; return (q[c] - p[c]) / (q.t - p.t); };
  const on = (c) => (2 * k3 - 3 * k2 + 1) * a[c] + (k3 - 2 * k2 + k) * T * slope(i, c) + (3 * k2 - 2 * k3) * b[c] + (k3 - k2) * T * slope(i + 1, c);
  return { x: on('x'), z: on('z'), h: Math.max(1, on('h')), w: a.w + (b.w - a.w) * k };
}
