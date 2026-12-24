// Travel camps: a free, temporary nest for when you're out of range of your own. It's kept in your list of nests with
// camp: true, so birds can fly from it like any other, but it has its own rules:
//   - 25 local birds join you while it's up. When it closes they stay in their area, and only birds that are yours come home.
//   - Birds cost double there. Upkeep is free on the first day, then a little each day, doubling every week.
//   - It closes if you don't walk near it for a week, if upkeep is switched off, or if it can't be paid for a day.
import { MILE, distance } from './rules.js?v=179';
import { nestReach } from './structures.js?v=179';

export const CAMP = {
  locals: 25,                          // birds that join you (rules.js has the camp's total room)
  upkeep: { wood: 50, grain: 50 }, weekDays: 7, // a day's upkeep in the first week; doubles each week
  graceDays: 1,                        // how long an unpaid day can wait
  visitDays: 7, visitRange: 100,       // walk within this many metres, at least this often
  birdPrice: 2,                        // times the usual price of a bird
  sameArea: 2 * MILE, memoryDays: 14,  // camping again this close, this soon, carries on at the old price with the locals you had left
  homeMins: 720,                       // the longest your birds take to get home
};
export const campOf = (p) => (p?.nests || []).find((n) => n.camp) || null;
export const realNests = (p) => (p?.nests || []).filter((n) => !n.camp);

// What day number `day` costs (0 is the day you set up).
export function campPrice(day) {
  if (day <= 0) return {};
  const k = 2 ** Math.min(10, Math.floor(day / CAMP.weekDays));
  return Object.fromEntries(Object.entries(CAMP.upkeep).map(([r, n]) => [r, n * k]));
}
export const isFree = (cost) => !Object.keys(cost).length;

// Why a camp can't go here ('' if it can).
export function campWhy(p, pos) {
  if (!pos) return 'Waiting for your location';
  if (campOf(p)) return 'You already have a camp up. Pack it up first';
  if (realNests(p).some((n) => distance(n, pos) <= nestReach(n))) return "You're in range of one of your nests. Camps are for further away";
  return '';
}
// An earlier camp near here, recent enough to carry on from.
export const campBefore = (p, pos, t) => (p.campPast || []).find((c) => c.until > t && distance(c, pos) <= CAMP.sameArea) || null;

export function makeCamp(id, pos, t, dayMs, old, buildings) {
  const locals = old ? old.locals : CAMP.locals;
  return { id, lat: pos.lat, lng: pos.lng, main: false, camp: true, level: 1, buildings, birds: locals, owned: 0, keep: true, at: t, visited: t,
    days: old ? old.days : 1, paidTo: old ? t : t + dayMs };
}
// What's due by time t. Returns { pay: [costs], warn, close } and moves the camp's own clock on. pay(cost) tries to pay and says if it worked.
export function campDue(c, t, dayMs, pay) {
  const out = { paid: 0, spent: {}, warn: false, close: null };
  const end = c.visited + CAMP.visitDays * dayMs;
  while (c.paidTo <= t && c.paidTo < end) {
    if (!c.keep) { out.close = 'off'; return out; }
    const cost = campPrice(c.days);
    if (pay(cost)) { for (const [r, n] of Object.entries(cost)) out.spent[r] = (out.spent[r] || 0) + n; c.days++; c.paidTo += dayMs; c.owed = false; out.paid++; continue; }
    if (t >= c.paidTo + CAMP.graceDays * dayMs) { out.close = 'owed'; return out; }
    if (!c.owed) { c.owed = true; out.warn = true; }
    break;
  }
  if (t >= end) out.close = 'visit';
  return out;
}
