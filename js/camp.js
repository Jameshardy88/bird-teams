// Travel camp: one tent that's yours for good. You put it up wherever you are, and it keeps its level and birds when it
// moves. It's kept in your list of nests with camp: true, so birds can fly from it like any other, but it has its own rules:
//   - It can't go within range of your own nests, and it moves at most once every 2 hours.
//   - It can't move while any of its birds are in the air, on an ambush, or helping a teammate.
//   - Birds left at outposts stay there. They still take up the camp's places, and can only be called home once the camp is
//     back within flying range, or its homing whistle reaches them.
// Its own buildings (bunk tents, campfire and so on) are in CAMP_KIT in rules.js.
import { distance } from './rules.js?v=263';
import { nestReach } from './structures.js?v=263';

export const CAMP = {
  starters: 25,     // birds that come with it, the first time only (rules.js has its room)
  moveHours: 2,     // how long between moves
  whistleMins: 60,  // the longest birds called by the homing whistle take to get back
};
export const campOf = (p) => (p?.nests || []).find((n) => n.camp) || null;
export const realNests = (p) => (p?.nests || []).filter((n) => !n.camp);

// When it can next be moved. hourMs: how long an hour is (test speeds make it shorter).
export const campMoveAt = (c, hourMs) => (c.at || 0) + CAMP.moveHours * hourMs;

// Why the camp can't go here ('' if it can). busy: birds of the camp's that are out and coming back.
export function campWhy(p, pos, t, hourMs, busy) {
  if (!pos) return 'Waiting for your location';
  if (realNests(p).some((n) => distance(n, pos) <= nestReach(n))) return "You're in range of one of your nests. Your camp is for further away";
  const c = campOf(p); if (!c) return '';
  if (busy > 0) return `${busy} of your camp's birds ${busy === 1 ? 'is' : 'are'} still out and flying back. Wait for them to land first`;
  const left = campMoveAt(c, hourMs) - t;
  if (left > 0) { const m = Math.ceil((left / hourMs) * 60); return `Your camp has just moved. It can move again in ${m >= 60 ? `${Math.floor(m / 60)} h ` : ''}${m % 60} min`; }
  return '';
}

export function makeCamp(id, pos, t, buildings) {
  return { id, lat: pos.lat, lng: pos.lng, main: false, camp: true, v: 2, level: 1, buildings, birds: CAMP.starters, at: t };
}
// Camps from before they were yours to keep: no more upkeep or timers, and the local birds stay with you.
// Gives back anything it was bringing home from stashes when it was caught halfway through packing up.
export function keepCamp(c) {
  const haul = c.haul || {};
  c.birds = (c.birds || 0) + (c.held || 0); c.level ||= 1; c.v = 2;
  for (const k of ['owned', 'keep', 'visited', 'days', 'paidTo', 'owed', 'warned', 'closing', 'held', 'haul', 'kept']) delete c[k];
  c.at = 0; // free to move straight away
  return haul;
}
