// Feathers and forage spots you find while walking, daily challenges, daily streaks and outpost badges.
import { hash, seeded } from './rules.js?v=327';
import { inWater } from './water.js?v=327';

// ---------- feathers ----------
// Feathers appear in "spawns" around you, like wild creatures in other walking games.
// The map is split into 120 m squares. Every 15 minutes each square may get a feather,
// at a spot worked out from the square and the time, so everyone sees the same feathers.
export const FEATHER = {
  perBird: 10,          // feathers that make one bird
  cell: 120,            // metres per square
  windowMins: 15,       // how long a feather stays before a new set appears
  chance: 0.45,         // chance of a feather in each square
  comebackChance: 0.9,  // when you're low on birds, feathers turn up twice as often
  comebackBelow: 5,     // "low on birds" means fewer than this
  goldenChance: 0.06,   // some feathers are golden
  golden: 5,            // and a golden one is worth this many
  pickUp: 60,           // metres: tap to pick one up from this close (same as attacking an outpost)
  autoPickUp: 25,       // metres: walk near one and it's picked up for you
  showWithin: 72,       // metres: they only show once you're near enough to pick up, or just outside (20% more)
};

const M_LAT = 110540;
const mLng = (lat) => 111320 * Math.cos((lat * Math.PI) / 180);

// Anything that would float on water goes to a dry spot in the same square instead, or nowhere if there's none to be found.
const dryAt = new Map(); // what's been worked out: id -> { lat, lng }, or null for nowhere
function keepDry(key, first, spot) {
  if (dryAt.has(key)) return dryAt.get(key);
  let p = first, wet = inWater(p, 3); if (wet == null) return first; // the map for here hasn't loaded yet
  if (wet) { const rnd = seeded(hash(key + ':dry')); for (let i = 0; wet && i < 12; i++) { p = spot(rnd(), rnd()); wet = inWater(p, 3); if (wet == null) return first; } }
  if (dryAt.size > 500) dryAt.clear();
  dryAt.set(key, wet ? null : p); return dryAt.get(key);
}
// Spawns on a grid of squares: each square, in each time window, may hold one thing at a spot
// worked out from the square and the time. make(rnd) decides what's there (or null for nothing).
// mult: how many times the normal amount turn up (a bird table nearby gives 3). Each extra "layer" of the
// square gets its own roll, so 3 times as many things appear on average, not just more often in the same place.
// within: how many metres off they show from.
export function spawnsNear(pos, t, { cell, windowMins, seed, mult = 1, within = FEATHER.showWithin }, make) {
  const win = windowMins * 60e3, w = Math.floor(t / win);
  const lat0 = Math.floor(pos.lat) + 0.5, kx = mLng(lat0); // fixed per 1-degree band, so squares don't move
  const cx0 = Math.floor((pos.lng * kx) / cell), cy0 = Math.floor((pos.lat * M_LAT) / cell);
  const reach = Math.ceil(within / cell), out = [];
  for (let dx = -reach; dx <= reach; dx++) for (let dy = -reach; dy <= reach; dy++) {
    const cx = cx0 + dx, cy = cy0 + dy;
    for (let k = 0; k < mult; k++) {
      const key = `${seed}:${cx}:${cy}:${w}${k ? ':' + k : ''}`, rnd = seeded(hash(key));
      const fx = rnd(), fy = rnd(), what = make(rnd, Math.min(1, mult - k));
      if (!what) continue;
      const spot = (x, y) => ({ lat: ((cy + 0.1 + y * 0.8) * cell) / M_LAT, lng: ((cx + 0.1 + x * 0.8) * cell) / kx }), at = keepDry(key, spot(fx, fy), spot);
      if (!at) continue;
      const { lat, lng } = at;
      const d = Math.hypot((lat - pos.lat) * M_LAT, (lng - pos.lng) * kx);
      if (d > within) continue;
      out.push({ id: key, lat, lng, until: (w + 1) * win, metres: d, ...what });
    }
  }
  return out;
}

// The feathers near a spot right now. Each has id, lat, lng, worth, golden and until (when it goes).
export function feathersNear(pos, t, { low = false, mult = 1, within } = {}) {
  const chance = low ? FEATHER.comebackChance : FEATHER.chance;
  return spawnsNear(pos, t, { cell: FEATHER.cell, windowMins: FEATHER.windowMins, seed: 'f', mult, within }, (rnd, part) => {
    const roll = rnd(), gold = rnd() < FEATHER.goldenChance, extra = rnd() < 0.3;
    return roll > chance * part ? null : { golden: gold, worth: gold ? FEATHER.golden : 1 + (extra ? 1 : 0) };
  });
}

// ---------- forage spots ----------
// Fallen branches (wood), wild wheat (grain) and loose stones (stone) to gather as you walk.
export const FORAGE = {
  cell: 150,            // metres per square
  windowMins: 30,       // a new set every half hour
  chance: 0.4,          // chance of a spot in each square
  kinds: [              // what you might find, and how much
    { res: 'wood', name: 'Fallen branches', weight: 0.4, min: 20, max: 40 },
    { res: 'grain', name: 'Wild wheat', weight: 0.4, min: 20, max: 40 },
    { res: 'stone', name: 'Loose stones', weight: 0.2, min: 10, max: 20 },
  ],
  bumperChance: 0.08,   // now and then a big find, worth 3 times as much
};
export function forageNear(pos, t, { rich = false, mult = 1, within } = {}) { // rich: near a great tree, more turns up
  return spawnsNear(pos, t, { cell: FORAGE.cell, windowMins: FORAGE.windowMins, seed: 'g', mult, within }, (rnd, part) => {
    const roll = rnd(), pick = rnd(), amt = rnd(), bumper = rnd() < FORAGE.bumperChance;
    if (roll > FORAGE.chance * (rich ? 1.6 : 1) * part) return null;
    let acc = 0; const k = FORAGE.kinds.find((x) => (acc += x.weight) >= pick) || FORAGE.kinds[0];
    const n = Math.round(k.min + amt * (k.max - k.min)) * (bumper ? 3 : 1);
    return { res: k.res, name: bumper ? `Big pile of ${k.name.toLowerCase()}` : k.name, worth: n, bumper };
  });
}

// ---------- daily challenges ----------
// Three a day, picked at random from this pool. Add more here as the game grows.
// stat: what counts towards it. goal: how many. reward: what you get at level 1 (rewardAt gives it for any level).
// Only picked for players who could do it: needs (a feature in unlocks.js they must have), level (the least they must be) and
// days (how long they must have been playing; pigeons leave a newly taken outpost alone for 3).
export const CHALLENGES = [
  { id: 'walk1', stat: 'walk', goal: 1000, text: 'Walk 1 km', reward: { grain: 60, wood: 40 } },
  { id: 'walk2', stat: 'walk', goal: 2000, text: 'Walk 2 km', reward: { grain: 100, wood: 80, feathers: 3 } },
  { id: 'feathers5', stat: 'feathers', goal: 5, text: 'Collect some feathers', reward: { wood: 60, stone: 30 } },
  { id: 'feathers10', stat: 'feathers', goal: 10, text: 'Collect lots of feathers', reward: { gold: 10, stone: 40 } },
  { id: 'visit3', stat: 'visit', goal: 3, text: 'Visit 3 different outposts', reward: { grain: 80, stone: 30 } },
  { id: 'visit5', stat: 'visit', goal: 5, text: 'Visit 5 different outposts', reward: { gold: 10, feathers: 3 } },
  { id: 'take1', stat: 'take', goal: 1, text: 'Take an outpost', reward: { gold: 10, wood: 60 } },
  { id: 'take2', stat: 'take', goal: 2, text: 'Take 2 outposts', reward: { gold: 20, feathers: 3 } },
  { id: 'topup2', stat: 'topup', goal: 2, text: 'Send birds to your outposts twice', reward: { grain: 60, wood: 60 } },
  { id: 'raise3', stat: 'raise', goal: 3, text: 'Raise 3 birds', reward: { stone: 50, feathers: 2 } },
  { id: 'build1', stat: 'build', goal: 1, text: 'Build or upgrade something', reward: { wood: 80, stone: 40 } },
  { id: 'defend1', stat: 'defend', goal: 1, text: 'Fight off a pigeon attack', days: 4, reward: { gold: 8, grain: 60 } },
  { id: 'forage4', stat: 'forage', goal: 4, text: 'Gather from 4 forage spots', reward: { gold: 6, feathers: 2 } },
  { id: 'forage8', stat: 'forage', goal: 8, text: 'Gather from 8 forage spots', reward: { gold: 12, stone: 40 } },
  { id: 'raid1', stat: 'raid', goal: 1, text: 'Knock down a rival team\'s structure', level: 3, reward: { gold: 15, diamonds: 1 } },
  { id: 'ambush1', stat: 'ambushes', goal: 1, text: 'Spring an ambush on an enemy flight', needs: 'ambush', reward: { gold: 12, grain: 80 } },
  { id: 'help1', stat: 'help', goal: 1, text: 'Answer a call for help: help a teammate hold off an attack', level: 3, reward: { gold: 12, feathers: 3 } },
];
// Finishing all three in a day earns this too.
export const ALL_THREE = { feathers: 5, diamonds: 1 };

// Daily streak: a day counts if you finish at least one challenge. Rewards build up over 7 days, then start again.
export const STREAK_REWARDS = [
  { grain: 50 },
  { wood: 60 },
  { feathers: 4 },
  { stone: 50 },
  { gold: 10 },
  { feathers: 8 },
  { gold: 25, feathers: 10 }, // and a prize of your choice
];
// The prize for each full week in a row: one of these, your choice. It waits in the Journal until you've picked.
export const WEEK_PRIZES = [
  { id: 'gems', name: '5 diamonds', reward: { diamonds: 5 } },
  { id: 'art', icon: '🏺', name: 'An artifact', art: 1 }, // from the collection you choose, and likelier to be rare (artifacts.js)
  { id: 'token', icon: '🎲', name: 'A re-roll token', token: 1 }, // rolls one of a Royal Bird's stats again (royal.js)
];
export const EGG_DAYS = 28; // every 4th week in a row brings an ordinary Royal Egg too
// What a day of a streak brings besides its reward. had: they've had the egg for their first full week, which everyone gets once.
export const streakExtras = (count, had) => ({ prize: count > 0 && count % 7 === 0, egg: count > 0 && count % (had ? EGG_DAYS : 7) === 0 });
export const eggIn = (count, had) => { const every = had ? EGG_DAYS : 7; return every - (count % every); }; // days until the next egg

// Challenge and streak rewards grow with your level: three times as much by level 10, and four at the most. Feathers grow
// half as fast, as each 10 make a bird, and diamonds stay the same.
export const GROW = { by: 2 / 9, most: 4 };
export function rewardAt(r, level = 1) {
  const x = Math.min(GROW.most, 1 + Math.max(0, level - 1) * GROW.by), half = (1 + x) / 2;
  return Object.fromEntries(Object.entries(r).map(([k, n]) => [k, k === 'diamonds' ? n : k === 'feathers' ? Math.round(n * half) : k === 'gold' ? Math.round(n * x) : Math.round((n * x) / 5) * 5]));
}

// Missed a day or more? A streak worth keeping can be kept for a few diamonds, on the day you come back.
export const KEEP = { each: 3, days: 3, from: 3 }; // each: diamonds for each day missed. days: the most you can have missed. from: the shortest streak worth keeping
const dayNo = (day) => { const [y, m, d] = day.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
// The streak you could still get back today: { count, missed, cost }, or null. st: { count, last, was: the one that ended, if you've begun a new one today }.
export function streakLapse(st, day) {
  if (!st?.last) return null;
  const x = st.last === day ? (st.was?.day === day ? st.was : null) : { count: st.count, missed: dayNo(day) - dayNo(st.last) - 1 };
  return x && x.count >= KEEP.from && x.missed >= 1 && x.missed <= KEEP.days ? { count: x.count, missed: x.missed, cost: x.missed * KEEP.each } : null;
}
// Today counts: carry on the streak, or start a new one.
export function streakDay(st, day) {
  const was = streakLapse(st, day);
  return { count: st?.last === dayBefore(day) ? st.count + 1 : 1, last: day, ...(was ? { was: { count: was.count, missed: was.missed, day } } : {}) };
}
// Get it back. Today counts too if you've already finished a challenge.
export const streakKept = (st, day) => { const was = streakLapse(st, day); return st.last === day ? { count: was.count + 1, last: day } : { count: was.count, last: dayBefore(day) }; };

// Your local date, like 2026-12-20.
export function today(t = Date.now()) {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function dayBefore(day) {
  const [y, m, d] = day.split('-').map(Number);
  return today(new Date(y, m - 1, d - 1).getTime());
}

// Today's three challenges for a player: random, but the same all day, and never two of the same kind.
// can(challenge): whether this player could do it yet.
export function pickChallenges(playerId, day, solo = false, can = () => true) {
  const rnd = seeded(hash(`d:${playerId}:${day}`));
  const pool = CHALLENGES.filter((c) => !(solo && (c.stat === 'raid' || c.stat === 'help' || c.stat === 'ambushes')) && can(c)), out = []; // no rivals or teammates when playing solo
  while (out.length < 3 && pool.length) {
    const c = pool.splice(Math.floor(rnd() * pool.length), 1)[0];
    if (!out.some((id) => CHALLENGES.find((x) => x.id === id).stat === c.stat)) out.push(c.id);
  }
  return out;
}

// Make sure the player's daily record is for today (a new day starts fresh).
export function dailyFor(p, solo = false, t = Date.now(), can = undefined) {
  const day = today(t);
  if (!p.daily || p.daily.day !== day) p.daily = { day, picks: pickChallenges(p.id, day, solo, can), prog: {}, done: [], visited: [], all: false };
  return p.daily;
}

export const rewardText = (r) => Object.entries(r).map(([k, n]) => `${n} ${k === 'diamonds' && n === 1 ? 'diamond' : k === 'feathers' && n === 1 ? 'feather' : k}`).join(', ');

// ---------- outpost badges ----------
// You earn a badge for each outpost you spend time at, and it levels up the more you do there.
export const BADGE_POINTS = { attack: 10, take: 25, station: 5, defend: 15, perHour: 3 };
// bonus: how much more its mine pays. afar: how hard your birds fight there when you order the attack from afar.
export const BADGE_TIERS = [
  { name: 'Bronze', at: 100, colour: '#c47a3c', bonus: 0.05, afar: 0.35 },
  { name: 'Silver', at: 500, colour: '#a8b3bd', bonus: 0.1, afar: 0.5 },
  { name: 'Gold', at: 1500, colour: '#e0a93a', bonus: 0.2, afar: 0.65 },
];
// Which tier a badge is at (-1 for none yet), and how far to the next.
export function badgeTier(pts = 0) {
  let i = -1;
  BADGE_TIERS.forEach((t, k) => { if (pts >= t.at) i = k; });
  const next = BADGE_TIERS[i + 1], from = i >= 0 ? BADGE_TIERS[i].at : 0;
  return { i, tier: BADGE_TIERS[i] || null, next, pct: next ? Math.min(1, (pts - from) / (next.at - from)) : 1 };
}
export function badgeSvg(i, size = 28) {
  const c = i >= 0 ? BADGE_TIERS[i].colour : '#d6c4a3', dark = i >= 0 ? '#6b4423' : '#b8a685';
  return `<svg width="${size}" height="${size}" viewBox="0 0 28 28" aria-hidden="true"><path d="M8 2h4l2 6-4 2zM20 2h-4l-2 6 4 2z" fill="${i >= 0 ? '#3f6fb5' : '#cbbfa8'}"/>
  <circle cx="14" cy="17" r="9" fill="${c}" stroke="${dark}" stroke-width="1.6"/><path d="M14 11.5l1.7 3.5 3.8.5-2.8 2.6.7 3.8-3.4-1.8-3.4 1.8.7-3.8-2.8-2.6 3.8-.5z" fill="#fff" opacity="${i >= 0 ? 0.9 : 0.5}"/></svg>`;
}
