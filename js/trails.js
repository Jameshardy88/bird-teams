// Scout trails: the strip of ground a scout has flown over, kept for as long as what it saw stays known.
// The Lookout Tower's view and the town map both open up along them.
import { distance, SCOUTS } from './rules.js?v=163';
import { cellOf } from './store.js?v=163';

// While circling, a scout flies a ring circleR out and sees circleR either side of it, so it sees twice that far from the spot.
export const SPOT_R = SCOUTS.circleR * 2;
const kxAt = (lat) => 111320 * Math.cos((lat * Math.PI) / 180), KY = 110540;
const between = (a, b, k) => ({ lat: a.lat + (b.lat - a.lat) * k, lng: a.lng + (b.lng - a.lng) * k });

// A new trail for a flight. pts is the way out, from the nest to where it starts circling. d is how far along it has got.
export function newTrail(id, f) {
  const pts = [f.from, ...(f.stops || []).filter((x) => x.arr <= f.scout.cFrom)].map((x) => ({ lat: x.lat, lng: x.lng }));
  const spot = { lat: f.scout.lat, lng: f.scout.lng };
  return { id, t: f.depart, pts, spot, name: f.scout.name, d: 0, full: false, cells: cellsFor(pts, spot) };
}
export const trailLength = (pts) => pts.slice(1).reduce((a, b, i) => a + distance(pts[i], b), 0);
// Move the trail on to where the scout is at time t. Once it's called home it only retraces its steps, so just the time moves.
export function growTrail(tr, f, t) {
  tr.t = Math.max(tr.t, t);
  if (tr.back) return;
  if (t >= f.scout.cFrom) tr.full = true;
  const k = tr.full ? 1 : Math.max(0, (t - f.depart) / Math.max(1, f.scout.cFrom - f.depart));
  tr.d = Math.max(tr.d, trailLength(tr.pts) * k);
}
export const trailKnown = (tr, t) => t - tr.t < SCOUTS.keepHours * 3600e3;

// The part of the way out flown so far.
export function trailLine(tr) {
  const out = [tr.pts[0]]; let left = tr.d;
  for (let i = 1; i < tr.pts.length && left > 0; i++) {
    const L = distance(tr.pts[i - 1], tr.pts[i]);
    out.push(L <= left || !L ? tr.pts[i] : between(tr.pts[i - 1], tr.pts[i], left / L));
    left -= L;
  }
  return out;
}
// The best place to look at a trail from: the spot it circled, or as far as it got.
export const trailEnd = (tr) => (tr.full ? tr.spot : trailLine(tr).pop());

// How far pos is outside the ground this trail shows (0 or less is inside), and the nearest spot that's inside.
export function trailGap(tr, pos) {
  let best = null;
  const near = (at, r) => {
    const d = distance(at, pos), gap = d - r;
    if (!best || gap < best.gap) best = { gap, at: gap <= 0 ? pos : between(at, pos, r / d) };
  };
  const line = trailLine(tr), kx = kxAt(pos.lat);
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], dx = (b.lng - a.lng) * kx, dy = (b.lat - a.lat) * KY, L = dx * dx + dy * dy;
    const k = L ? Math.max(0, Math.min(1, ((pos.lng - a.lng) * kx * dx + (pos.lat - a.lat) * KY * dy) / L)) : 0;
    near(between(a, b, k), SCOUTS.pathR);
  }
  if (tr.full) near(tr.spot, SPOT_R);
  return best || { gap: Infinity, at: pos };
}

// The shared world's squares a scout passes over, so everything it flies past is loaded and not just what's at the end.
function cellsFor(pts, spot) {
  const out = new Set(), R = SCOUTS.pathR;
  const add = (p, r) => { for (const [x, y] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) out.add(cellOf(p.lat + (y * r) / KY, p.lng + (x * r) / kxAt(p.lat))); };
  for (let i = 1; i < pts.length; i++) {
    const n = Math.max(1, Math.ceil(distance(pts[i - 1], pts[i]) / R));
    for (let j = 0; j <= n; j++) add(between(pts[i - 1], pts[i], j / n), R);
  }
  add(spot, SPOT_R);
  return [...out];
}

// ---- drawing: a see-through strip in real metres, plus a disc where it circled ----
export function trailFeatures(trails) {
  const features = [];
  for (const tr of trails) {
    let line = trailLine(tr);
    const kx = kxAt(tr.spot.lat);
    if (tr.full) {
      // stop the strip at the edge of the disc, so they don't show double where they meet
      const R = SPOT_R * 0.98, i = line.findIndex((p) => distance(p, tr.spot) < R);
      if (i === 0) line = [];
      else if (i > 0) {
        let lo = 0, hi = 1;
        for (let n = 0; n < 20; n++) { const m = (lo + hi) / 2; if (distance(between(line[i - 1], line[i], m), tr.spot) < R) hi = m; else lo = m; }
        line = [...line.slice(0, i), between(line[i - 1], line[i], lo)];
      }
      const ring = [];
      for (let n = 0; n <= 64; n++) { const a = (n / 64) * Math.PI * 2; ring.push([tr.spot.lng + (Math.cos(a) * SPOT_R) / kx, tr.spot.lat + (Math.sin(a) * SPOT_R) / KY]); }
      features.push({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [ring] } });
    }
    // w: how many pixels wide the strip is at zoom 10. It doubles with each zoom level, like the ground does.
    const w = (2 * SCOUTS.pathR * 512 * 2 ** 10) / (40075016 * Math.cos((tr.spot.lat * Math.PI) / 180));
    if (line.length > 1) features.push({ type: 'Feature', properties: { w }, geometry: { type: 'LineString', coordinates: line.map((p) => [p.lng, p.lat]) } });
  }
  return { type: 'FeatureCollection', features };
}
const WIDE = ['interpolate', ['exponential', 2], ['zoom'], 10, ['get', 'w'], 20, ['*', 1024, ['get', 'w']]];
const COLOR = '#ffb81f', isLine = ['==', ['geometry-type'], 'LineString'], isDisc = ['==', ['geometry-type'], 'Polygon'];
export const trailLayers = (source) => [
  { id: 'trail-disc', type: 'fill', source, filter: isDisc, paint: { 'fill-color': COLOR, 'fill-opacity': 0.2 } },
  { id: 'trail-strip', type: 'line', source, filter: isLine, paint: { 'line-color': COLOR, 'line-width': WIDE, 'line-opacity': 0.2 } },
  { id: 'trail-disc-edge', type: 'line', source, filter: isDisc, paint: { 'line-color': '#c77f0a', 'line-width': 2, 'line-opacity': 0.7 } },
  { id: 'trail-strip-edge', type: 'line', source, filter: isLine, paint: { 'line-color': '#c77f0a', 'line-width': 2, 'line-gap-width': WIDE, 'line-opacity': 0.7 } },
];
