// Teammates' birds in the air. Each phone sends its player's team one short note listing all of their flights whenever one
// sets off, turns back or is caught, and the others draw them. Only the team can read it.
// Other teams get far less: see packRival.
// Left out: ambushes (a surprise), signal fire strikes before they set off, and where secret waystations are. A path never
// goes to a nest: it starts and ends at a pretend spot nearby (see veil), and the times are worked out to match.
import { distance, hash } from './rules.js?v=332';
import { ROYALS } from './royal.js?v=332';

const r5 = (x) => Math.round(x * 1e5) / 1e5, HOME = new Set(['return', 'migrate', 'scout']); // flights that end at a nest
const between = (a, b, k) => ({ lat: a.lat + (b.lat - a.lat) * k, lng: a.lng + (b.lng - a.lng) * k });
// Others never see a nest, or a path that points at one. Every flight to or from it is drawn to a pretend spot 300 to 600 metres off
// instead: always the same one for a nest, so putting many flights together only ever finds that spot. salt is a random word in the
// player's own save, so nobody else can work back from the spot to the nest.
const short = (key) => 300 + (hash('short' + key) % 300);
const pretend = (nest, salt) => { // every spot is moved its own way, so knowing one (a flight from somewhere public, say) says nothing about the others
  const key = `${salt}:${nest.lat.toFixed(5)},${nest.lng.toFixed(5)}`, a = ((hash('way' + key) % 3600) / 3600) * 2 * Math.PI, r = short('far' + key);
  return { lat: nest.lat + (r * Math.cos(a)) / 110540, lng: nest.lng + (r * Math.sin(a)) / (111320 * Math.cos((nest.lat * Math.PI) / 180)) };
};
const STARTS = new Set(['return']); // flights that don't set off from a nest; all the others do
// The points of a flight, with pretend spots for nests. The times at them change to match, or how long a flight took would give away how far it really was.
function veil(f, stops, salt) {
  const pts = [{ ...f.from, arr: f.depart, dep: f.depart }, ...stops, { ...f.toPos, arr: f.arrive, dep: f.arrive }], n = pts.length - 1, real = pts.map((x) => ({ lat: x.lat, lng: x.lng }));
  if (!STARTS.has(f.purpose)) Object.assign(pts[0], pretend(pts[0], salt));
  if (HOME.has(f.purpose)) Object.assign(pts[n], pretend(pts[n], salt));
  const took = (i, ms) => { const L = distance(real[i], real[i + 1]); return L > 1 ? (ms * distance(pts[i], pts[i + 1])) / L : ms; };
  const first = took(0, pts[1].arr - pts[0].dep), last = took(n - 1, pts[n].arr - pts[n - 1].dep);
  if (n === 1) { if (STARTS.has(f.purpose)) pts[1].arr = pts[1].dep = pts[0].dep + first; else pts[0].arr = pts[0].dep = pts[1].arr - first; } // keep the time at the end everyone can see
  else { if (!STARTS.has(f.purpose)) pts[0].arr = pts[0].dep = pts[1].arr - first; if (HOME.has(f.purpose)) pts[n].arr = pts[n].dep = pts[n - 1].dep + last; }
  return pts;
}

// A flight's own id has the time it set off in it, so others get a different one. Notes only say roughly when they were sent, for the same reason.
const mask = (id, salt) => hash(`${salt}:${id}`).toString(36);
export const roughly = (t) => Math.floor(t / 600e3) * 600e3;

// One flight as [id, purpose, count, loaded, points]. Points are [lat, lng, arrives, leaves], in shared time (t + off).
const led = (f) => (f.lead ? [[f.lead.sp, f.lead.gold ? 1 : 0]] : []); // the Royal Bird at the front, if there is one
export function packFlight(f, { secrets = [], off = 0, salt = '' } = {}) {
  const secret = (x) => secrets.some((s) => distance(s, x) < 5), pts = veil(f, (f.stops || []).filter((x) => !secret(x)), salt);
  return [mask(f.id, salt), f.purpose, f.count, !!f.load || f.purpose === 'haul', pts.map((x) => [r5(x.lat), r5(x.lng), Math.round(x.arr + off), Math.round((x.dep ?? x.arr) + off)]), ...led(f)];
}
export const sharable = (f, t) => f.purpose !== 'ambush' && f.purpose !== 'roost' && f.depart <= t && f.arrive > t;

// Back into something that can be drawn like any other flight. Null if it makes no sense.
export function unpackFlight(x, from, who, off = 0) {
  const pts = (Array.isArray(x?.[4]) ? x[4] : []).filter((q) => Array.isArray(q) && q.length === 4 && q.every(Number.isFinite)).map(([lat, lng, arr, dep]) => ({ lat, lng, arr: arr - off, dep: dep - off }));
  if (pts.length < 2 || !(x[2] > 0)) return null;
  const a = pts[0], b = pts[pts.length - 1];
  return { id: `al${from}${x[0]}`, ally: true, name: String(who || 'Teammate').slice(0, 20), purpose: String(x[1]), count: Math.round(x[2]), loaded: !!x[3], from: { lat: a.lat, lng: a.lng }, toPos: { lat: b.lat, lng: b.lng }, stops: pts.slice(1, -1), depart: a.dep, arrive: b.arr, ...(Array.isArray(x[5]) && Object.hasOwn(ROYALS, x[5][0]) ? { lead: { sp: x[5][0], ...(x[5][1] ? { gold: 1 } : {}) } } : {}) };
}

// ---- What other teams are sent ----
// Only the last (or, going home, the first) mile of a flight, next to the place it's going to or leaving, so nobody can
// follow it back to a nest. It's also swung round that place a little, always the same way for the same nest and place, so
// the direction doesn't point straight at the nest either. Their phones only draw it where they have eyes (see app.js).
// hide: places of yours that other teams mustn't learn of. Flights to or from those aren't sent at all.
const RIVAL_LEG = 1600, SWING = 25 * Math.PI / 180;
const turn = (c, q, a) => {
  const kx = 111320 * Math.cos((c.lat * Math.PI) / 180), ky = 110540, x = (q.lng - c.lng) * kx, y = (q.lat - c.lat) * ky;
  return { lat: c.lat + (y * Math.cos(a) - x * Math.sin(a)) / ky, lng: c.lng + (x * Math.cos(a) + y * Math.sin(a)) / kx };
};
// The part of the stretch between a place and the stop before (or after) it that others may see: how far along from the place, 0 to 1.
const showPart = (place, stop, key) => { const L = distance(place, stop); return L ? Math.min(RIVAL_LEG, Math.max(L - short(key), 0.6 * L)) / L : 0; };
export function packRival(f, { hide = [], off = 0, salt = '' } = {}) {
  const pts = veil(f, f.stops || [], salt), n = pts.length - 1;
  const key = String((f.purpose === 'return' ? f.target?.id : f.fromId) || ''), hidden = (x) => hide.some((h) => distance(h, x) < 30);
  let out;
  if (f.purpose === 'scout') { // the way in, circling, and the way out
    const i = pts.findIndex((x, j) => j && x.arr >= f.scout.cFrom - 1), j = pts.findLastIndex((x, k) => k < n && x.arr <= f.scout.cTo + 1);
    if (i < 1 || j < i) return null;
    const spot = { lat: f.scout.lat, lng: f.scout.lng }, a = swing(key, spot), edge = (c, s, t0, t1) => { const k = showPart(c, s, key), t = t0 + (t1 - t0) * k; return { ...between(c, s, k), arr: t, dep: t }; };
    out = [edge(pts[i], pts[i - 1], pts[i].arr, pts[i - 1].dep), ...pts.slice(i, j + 1).filter((_, k, l) => k % 2 === 0 || k === l.length - 1), edge(pts[j], pts[j + 1], pts[j].dep, pts[j + 1].arr)].map((x) => ({ ...x, ...turn(spot, x, a) }));
  } else if (['attack', 'station', 'haul', 'return'].includes(f.purpose)) {
    const home = f.purpose === 'return', place = home ? pts[0] : pts[n], stop = home ? pts[1] : pts[n - 1];
    if (hidden(place)) return null;
    const k = showPart(place, stop, key), far = turn(place, between(place, stop, k), swing(key, place)); if (!k) return null;
    if (home) { const t = place.dep + (stop.arr - place.dep) * k; out = [place, { ...far, arr: t, dep: t }]; }
    else { const t = place.arr - (place.arr - stop.dep) * k; out = [{ ...far, arr: t, dep: t }, place]; }
  } else return null;
  return [mask(f.id, salt), f.purpose, f.count, !!f.load || f.purpose === 'haul', out.map((x) => [r5(x.lat), r5(x.lng), Math.round(x.arr + off), Math.round((x.dep ?? x.arr) + off)]), ...led(f)];
}
function swing(key, place) { const h = (hash(`swing${key}${place.lat.toFixed(4)},${place.lng.toFixed(4)}`) % 1000) / 1000; return (h < 0.5 ? -1 : 1) * SWING * (0.4 + 0.6 * Math.abs(h * 2 - 1)); }
// The squares of the map a packed flight passes through.
export function rivalCells(x, cellOf) {
  const out = new Set(), q = x[4];
  for (let i = 1; i < q.length; i++) for (let k = 0; k <= 4; k++) out.add(cellOf(q[i - 1][0] + ((q[i][0] - q[i - 1][0]) * k) / 4, q[i - 1][1] + ((q[i][1] - q[i - 1][1]) * k) / 4));
  return out;
}
