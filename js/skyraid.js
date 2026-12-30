// The flocks that fly over town between the Pigeon King's waves, to be fought in the sky (skyfight.js). One record for everyone at an
// event, kept beside the event itself under its id with RAID_TAIL on the end (a test event just for you has it in k.raid):
//   { id, lat, lng, n: flocks so far, next: when another may come, miss: ignored in a row, xp: what the King has gained from
//     flocks nobody stopped, on: { [player id]: when they last played }, fl: { [flock id]: flock } }
//   flock: { id, kind, name, lat, lng, dir, born, at: when it gets here, until, stage, left, size, lure: who called it, by: { [player]: beaten },
//     who: { [player]: { n, t, b: birds left, until } }, last: the latest round, beaten, drop: when its loot goes, got: { [player]: 1 } }
// (beaten and start in the record itself are there so older versions of the game take it for an event that's over.)
import { hash, distance } from './rules.js?v=324';
import { MOB, STAGES, stageOf, stageAt } from './king.js?v=324';
import { inDaytime } from './kingtown.js?v=324';
import { SKY } from './skyfight.js?v=324';

export const RAID_TAIL = '~sky';
const MIN = 60e3;
export const RAID = {
  warn: 5, stay: 30, stayFast: 15,        // minutes: from being spotted to getting here, and how long they circle
  gapBeaten: 3, gapMissed: 10, gapMax: 60, // minutes to the next one: after one is beaten, and after one is ignored (doubling each time)
  active: 60,                              // minutes since you last did something that you still count as playing
  crowd: 3,                                // players in one battle
  lureEvery: 15, lureWait: 2, lureCost: { grain: 50 },
  xp: 90, levels: 5,                       // pigeons that get through for each of the King's levels (more for a crowd). What a level does: KING.perLevel
  fullWins: 6,                             // wins a day that pay in full. After that it's a third
  coins: 2, coinMax: 24, share: 1, shareMax: 3, // King's Coins: a win, the most from the sky in one event, and for each player who picks up loot you knocked down
  token: 0.2, gold: 1.5, winGold: 20,      // a treasure flock's chance of a re-roll token; gold for each pigeon, and for winning
  pay: { plain: 1, fast: 1.25, armour: 1.5, treasure: 2 }, // gold and effort for each pigeon
  loot: { plain: 3, fast: 4, armour: 4, treasure: 8 },     // worth of the loot that falls
  dropHours: 2,
};
const mins = (k, n) => n * MIN * (k.test ? 0.2 : 1); // test events don't keep you waiting
export const lureWait = (k) => mins(k, RAID.lureEvery);
export const newRaid = (k) => ({ id: k.id + RAID_TAIL, lat: k.lat, lng: k.lng, beaten: 1, start: 0, ...(k.test ? { test: true } : {}), n: 0, next: 0, miss: 0, xp: 0, on: {}, fl: {} });

// How many flocks at once for this many people playing right now.
export const flocksFor = (n) => (n < 1 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 10 ? 3 : Math.min(8, 3 + Math.floor((n - 10) / 5)));
export const playing = (k, r, t) => { const n = Object.values(r.on).filter((a) => t - a < RAID.active * MIN).length; return k.test ? Math.max(n, k.players || 1) : n; };
export const flocksUp = (r) => Object.values(r?.fl || {}).filter((f) => f.left > 0);
export const circling = (f, t) => f.left > 0 && t >= f.at && t < f.until;
export const fighters = (f, t) => Object.entries(f?.who || {}).filter(([, w]) => w.until > t).map(([id, w]) => ({ id, ...w }));
export const dropsOf = (r, t) => Object.values(r?.fl || {}).filter((f) => f.beaten && f.drop > t);
// The King's level, from the flocks that got through to him.
export const xpEach = (k) => Math.round(RAID.xp * Math.max(1, k.players || 1) ** MOB.crowd);
const levelFor = (k, xp) => Math.min(RAID.levels, Math.floor(xp / xpEach(k)));
export const kingLvl = (k, r) => levelFor(k, r?.xp || 0);
// The level he lands with: any flock still overhead joins him there and then.
const unmet = (k, r, f, t) => !f.lure && f.left > 0 && t >= f.at && (k.test || Object.values(r.on).some((a) => a >= f.at)); // nobody was about to stop it? Then it doesn't count
export const landsWith = (k, r, t) => levelFor(k, (r?.xp || 0) + flocksUp(r).filter((f) => unmet(k, r, f, t)).reduce((a, f) => a + f.left, 0));

const KIND_OF = (h) => (h % 20 < 9 ? 'plain' : h % 20 < 13 ? 'fast' : h % 20 < 17 ? 'armour' : 'treasure');
export function addFlock(k, r, t, lure, kind) {
  const n = r.n++, h = hash(`${k.id}sky${n}`), taken = flocksUp(r).map((f) => f.name), near = k.spots.slice().sort((a, b) => distance(k, a) - distance(k, b)).slice(0, 14);
  const open = near.filter((s) => !taken.includes(s.name)), list = open.length ? open : near, s = list.sort((a, b) => hash(`${n}${a.id}${k.id}`) - hash(`${n}${b.id}${k.id}`))[0] || k;
  kind ||= n && !lure ? KIND_OF(h >>> 4) : 'plain'; // the first is an ordinary one, and so are any you lure
  const id = `${lure ? 'l' : 'f'}${n}`, at = t + mins(k, lure ? RAID.lureWait : RAID.warn), a = (((h >>> 9) % 360) * Math.PI) / 180;
  return (r.fl[id] = { id, kind, name: s.name || 'the Roost', lat: s.lat + (Math.cos(a) * 60) / 110540, lng: s.lng + (Math.sin(a) * 60) / (111320 * Math.cos((s.lat * Math.PI) / 180)), dir: a, born: t, at,
    until: at + mins(k, kind === 'fast' ? RAID.stayFast : RAID.stay), stage: stageOf(k, t), left: SKY.foes, size: SKY.foes, by: {}, who: {}, ...(lure ? { lure } : {}) });
}
// Where it is now: it glides in from about a mile off.
export function flockAt(f, t) {
  const out = Math.max(0, Math.min(1, (f.at - t) / Math.max(1, f.at - f.born))) * 1500;
  return { lat: f.lat + (Math.cos(f.dir) * out) / 110540, lng: f.lng + (Math.sin(f.dir) * out) / (111320 * Math.cos((f.lat * Math.PI) / 180)) };
}
// What's due by now: flocks giving up on the town and joining the King, and new ones turning up. Gives back a changed copy, or null.
export function raidDue(k, r, t) {
  const i = stageOf(k, t); if (i < 1 || i >= STAGES.length) return null;
  let c = null; const edit = () => (c ||= structuredClone(r));
  for (const f of Object.values(r.fl)) {
    if (f.beaten) { if (t >= f.drop) delete edit().fl[f.id]; continue; }
    if (fighters(f, t).length || (t < f.until && (f.lure || i <= f.stage))) continue; // never in the middle of a battle
    delete edit().fl[f.id]; if (!unmet(k, r, f, t)) continue;
    c.xp += f.left; c.miss++; c.next = t + mins(k, Math.min(RAID.gapMax, RAID.gapMissed * 2 ** (c.miss - 1)));
  }
  const now = c || r, up = flocksUp(now).filter((f) => !f.lure).length;
  if (i < STAGES.length - 1 && t >= now.next && inDaytime(k, t) && stageAt(k, i + 1) - t > mins(k, RAID.warn * 3) && up < flocksFor(playing(k, now, t))) { addFlock(k, edit(), t); c.next = t + mins(k, 1); }
  return c;
}
// These change the record, and give back false if they can't.
export const playedNow = (r, id, t) => { for (const [q, a] of Object.entries(r.on)) if (t - a > 3 * 60 * MIN) delete r.on[q]; r.on[id] = t; };
export function joinFlock(r, id, p, birds, t) {
  const f = r.fl[id]; if (!f || !circling(f, t) || fighters(f, t).filter((w) => w.id !== p.id).length >= RAID.crowd) return false;
  f.who = { ...Object.fromEntries(Object.entries(f.who || {}).filter(([, w]) => w.until > t)), [p.id]: { n: p.name, t: p.team, b: birds, until: t + 30e3 } }; playedNow(r, p.id, t);
}
// One round's worth. x: { kill, hurt, pick, birds: how many of yours are left, done: that's you finished }. Gives back how many were really there to beat.
export function hitFlock(k, r, id, p, x, t) {
  const f = r.fl[id]; if (!f || f.beaten) return 0;
  const n = Math.min(f.left, x.kill); f.left -= n; f.by = { ...f.by, [p.id]: (f.by?.[p.id] || 0) + n }; playedNow(r, p.id, t); r.miss = 0;
  f.who = { ...f.who, [p.id]: { n: p.name, t: p.team, b: x.birds, until: x.done ? t : t + 30e3 } }; if (x.pick !== undefined) f.last = { by: p.id, t, kill: n, hurt: x.hurt, pick: x.pick || null, how: x.how };
  if (f.left <= 0) { const later = t + RAID.dropHours * 60 * MIN; f.beaten = t; f.drop = inDaytime(k, later) ? later : t + 14 * 60 * MIN; f.who = {}; if (!f.lure) r.next = t + mins(k, RAID.gapBeaten); } // beaten in the evening: the loot is still there in the morning
  return n;
}
