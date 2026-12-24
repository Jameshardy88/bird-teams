// Teammates' birds in the air. Each phone sends its player's team one short note listing all of their flights whenever one
// sets off, turns back or is caught, and the others draw them. Only the team can read it.
// Left out: ambushes (a surprise), signal fire strikes before they set off, and where secret waystations are. A path never
// quite reaches a nest: it starts and stops a few hundred metres short, so the note doesn't give away the exact spot. The times stay
// the same, so birds show up the moment they set off.
import { distance, hash } from './rules.js?v=185';

const r5 = (x) => Math.round(x * 1e5) / 1e5, HOME = new Set(['return', 'migrate', 'scout']); // flights that end at a nest
const between = (a, b, k) => ({ lat: a.lat + (b.lat - a.lat) * k, lng: a.lng + (b.lng - a.lng) * k });
export const short = (nestId) => 300 + (hash('short' + nestId) % 300); // metres; the same for a nest every time

// One flight as [id, purpose, count, loaded, points]. Points are [lat, lng, arrives, leaves], in shared time (t + off).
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
  return [f.id, f.purpose, f.count, !!f.load || f.purpose === 'haul', pts.map((x) => [r5(x.lat), r5(x.lng), Math.round(x.arr + off), Math.round((x.dep ?? x.arr) + off)])];
}
export const sharable = (f, t) => f.purpose !== 'ambush' && f.depart <= t && f.arrive > t;

// Back into something that can be drawn like any other flight. Null if it makes no sense.
export function unpackFlight(x, from, who, off = 0) {
  const pts = (Array.isArray(x?.[4]) ? x[4] : []).filter((q) => Array.isArray(q) && q.length === 4 && q.every(Number.isFinite)).map(([lat, lng, arr, dep]) => ({ lat, lng, arr: arr - off, dep: dep - off }));
  if (pts.length < 2 || !(x[2] > 0)) return null;
  const a = pts[0], b = pts[pts.length - 1];
  return { id: `al${from}${x[0]}`, ally: true, name: String(who || 'Teammate').slice(0, 20), purpose: String(x[1]), count: Math.round(x[2]), loaded: !!x[3], from: { lat: a.lat, lng: a.lng }, toPos: { lat: b.lat, lng: b.lng }, stops: pts.slice(1, -1), depart: a.dep, arrive: b.arr };
}
