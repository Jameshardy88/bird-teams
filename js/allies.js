// Teammates' birds in the air. Each phone sends its player's team one short note listing all of their flights whenever one
// sets off, turns back or is caught, and the others draw them. Only the team can read it.
// Other teams get far less: see packRival.
// Left out: ambushes (a surprise), signal fire strikes before they set off, and where secret waystations are. A path never
// quite reaches a nest: it starts and stops a few hundred metres short, so the note doesn't give away the exact spot. The times stay
// the same, so birds show up the moment they set off.
import { distance, hash } from './rules.js?v=300';
import { ROYALS } from './royal.js?v=300';

const r5 = (x) => Math.round(x * 1e5) / 1e5, HOME = new Set(['return', 'migrate', 'scout']); // flights that end at a nest
const between = (a, b, k) => ({ lat: a.lat + (b.lat - a.lat) * k, lng: a.lng + (b.lng - a.lng) * k });
export const short = (nestId) => 300 + (hash('short' + nestId) % 300); // metres; the same for a nest every time

// One flight as [id, purpose, count, loaded, points]. Points are [lat, lng, arrives, leaves], in shared time (t + off).
const led = (f) => (f.lead ? [[f.lead.sp, f.lead.gold ? 1 : 0]] : []); // the Royal Bird at the front, if there is one
export function packFlight(f, { secrets = [], off = 0 } = {}) {
  const secret = (x) => secrets.some((s) => distance(s, x) < 5);
  const pts = [{ ...f.from, arr: f.depart, dep: f.depart }, ...(f.stops || []).filter((x) => !secret(x)), { ...f.toPos, arr: f.arrive, dep: f.arrive }];
  const n = pts.length - 1;
  if (f.purpose !== 'return') { // off the front, up to 40% of the first stretch
    const a = pts[0], b = pts[1], L = distance(a, b), k = L ? Math.min(short(f.fromId || ''), 0.4 * L) / L : 0;
    pts[0] = { ...a, ...between(a, b, k) };
  }
  if (HOME.has(f.purpose)) { // and off the end
    const a = pts[n - 1], b = pts[n], L = distance(a, b), k = L ? 1 - Math.min(short(f.target?.id || f.fromId || ''), 0.4 * L) / L : 1;
    pts[n] = { ...b, ...between(a, b, k) };
  }
  return [f.id, f.purpose, f.count, !!f.load || f.purpose === 'haul', pts.map((x) => [r5(x.lat), r5(x.lng), Math.round(x.arr + off), Math.round((x.dep ?? x.arr) + off)]), ...led(f)];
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
export function packRival(f, { hide = [], off = 0 } = {}) {
  const pts = [{ ...f.from, arr: f.depart, dep: f.depart }, ...(f.stops || []), { ...f.toPos, arr: f.arrive, dep: f.arrive }], n = pts.length - 1;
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
  return [f.id, f.purpose, f.count, !!f.load || f.purpose === 'haul', out.map((x) => [r5(x.lat), r5(x.lng), Math.round(x.arr + off), Math.round((x.dep ?? x.arr) + off)]), ...led(f)];
}
function swing(key, place) { const h = (hash(`swing${key}${place.lat.toFixed(4)},${place.lng.toFixed(4)}`) % 1000) / 1000; return (h < 0.5 ? -1 : 1) * SWING * (0.4 + 0.6 * Math.abs(h * 2 - 1)); }
// The squares of the map a packed flight passes through.
export function rivalCells(x, cellOf) {
  const out = new Set(), q = x[4];
  for (let i = 1; i < q.length; i++) for (let k = 0; k <= 4; k++) out.add(cellOf(q[i - 1][0] + ((q[i][0] - q[i - 1][0]) * k) / 4, q[i - 1][1] + ((q[i][1] - q[i - 1][1]) * k) / 4));
  return out;
}
