// Feathers you find while walking, daily challenges and daily streaks.
import { hash, seeded } from './rules.js?v=35';

// ---------- feathers ----------
// Feathers appear in "spawns" around you, like wild creatures in other walking games.
// The map is split into 120 m squares. Every 15 minutes each square may get a feather,
// at a spot worked out from the square and the time, so everyone sees the same feathers.
export const FEATHER = {
  perBird: 10,          // feathers that make one bird
  cell: 120,            // metres per square
  windowMins: 15,       // how long a feather stays before a new set appears
  chance: 0.3,          // chance of a feather in each square
  comebackChance: 0.6,  // when you're low on birds, feathers turn up twice as often
  comebackBelow: 5,     // "low on birds" means fewer than this
  goldenChance: 0.06,   // some feathers are golden
  golden: 5,            // and a golden one is worth this many
  pickUp: 40,           // metres: tap to pick one up from this close
  autoPickUp: 12,       // metres: walk over one and it's picked up for you
  showWithin: 500,      // metres: feathers this close are shown
};

const M_LAT = 110540;
const mLng = (lat) => 111320 * Math.cos((lat * Math.PI) / 180);

// The feathers near a spot right now. Each has id, lat, lng, worth, golden and until (when it goes).
export function feathersNear(pos, t, { low = false, speed = 1 } = {}) {
  const win = (FEATHER.windowMins * 60e3) / speed, w = Math.floor(t / win);
  const lat0 = Math.floor(pos.lat) + 0.5, kx = mLng(lat0); // fixed per 1-degree band, so squares don't move
  const cx0 = Math.floor((pos.lng * kx) / FEATHER.cell), cy0 = Math.floor((pos.lat * M_LAT) / FEATHER.cell);
  const reach = Math.ceil(FEATHER.showWithin / FEATHER.cell), out = [];
  const chance = low ? FEATHER.comebackChance : FEATHER.chance;
  for (let dx = -reach; dx <= reach; dx++) for (let dy = -reach; dy <= reach; dy++) {
    const cx = cx0 + dx, cy = cy0 + dy, rnd = seeded(hash(`f:${cx}:${cy}:${w}`));
    const roll = rnd(), gold = rnd() < FEATHER.goldenChance, fx = rnd(), fy = rnd();
    if (roll > chance) continue;
    const lat = ((cy + 0.1 + fy * 0.8) * FEATHER.cell) / M_LAT, lng = ((cx + 0.1 + fx * 0.8) * FEATHER.cell) / kx;
    const d = Math.hypot((lat - pos.lat) * M_LAT, (lng - pos.lng) * kx);
    if (d > FEATHER.showWithin) continue;
    out.push({ id: `${cx}:${cy}:${w}`, lat, lng, golden: gold, worth: gold ? FEATHER.golden : 1 + (rnd() < 0.3 ? 1 : 0), until: (w + 1) * win, metres: d });
  }
  return out;
}

// ---------- daily challenges ----------
// Three a day, picked at random from this pool. Add more here as the game grows.
// stat: what counts towards it. goal: how many. reward: what you get.
export const CHALLENGES = [
  { id: 'walk1', stat: 'walk', goal: 1000, text: 'Walk 1 km', reward: { grain: 60, wood: 40 } },
  { id: 'walk2', stat: 'walk', goal: 2000, text: 'Walk 2 km', reward: { grain: 100, wood: 80, feathers: 3 } },
  { id: 'feathers5', stat: 'feathers', goal: 5, text: 'Collect 5 feathers', reward: { wood: 60, stone: 30 } },
  { id: 'feathers10', stat: 'feathers', goal: 10, text: 'Collect 10 feathers', reward: { gold: 10, stone: 40 } },
  { id: 'visit3', stat: 'visit', goal: 3, text: 'Visit 3 different outposts', reward: { grain: 80, stone: 30 } },
  { id: 'visit5', stat: 'visit', goal: 5, text: 'Visit 5 different outposts', reward: { gold: 10, feathers: 3 } },
  { id: 'take1', stat: 'take', goal: 1, text: 'Take an outpost', reward: { gold: 10, wood: 60 } },
  { id: 'take2', stat: 'take', goal: 2, text: 'Take 2 outposts', reward: { gold: 20, feathers: 3 } },
  { id: 'topup2', stat: 'topup', goal: 2, text: 'Send birds to your outposts twice', reward: { grain: 60, wood: 60 } },
  { id: 'raise3', stat: 'raise', goal: 3, text: 'Raise 3 birds', reward: { stone: 50, feathers: 2 } },
  { id: 'build1', stat: 'build', goal: 1, text: 'Build or upgrade something', reward: { wood: 80, stone: 40 } },
  { id: 'defend1', stat: 'defend', goal: 1, text: 'Fight off a pigeon attack', reward: { gold: 8, grain: 60 } },
  { id: 'raid1', stat: 'raid', goal: 1, text: 'Win a raid on a rival nest', reward: { gold: 15, diamonds: 1 } },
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
  { gold: 25, diamonds: 2, feathers: 10 },
];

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
export function pickChallenges(playerId, day, solo = false) {
  const rnd = seeded(hash(`d:${playerId}:${day}`));
  const pool = CHALLENGES.filter((c) => !(solo && c.stat === 'raid')), out = []; // no rival nests to raid when playing solo
  while (out.length < 3 && pool.length) {
    const c = pool.splice(Math.floor(rnd() * pool.length), 1)[0];
    if (!out.some((o) => o.stat === c.stat)) out.push(c.id);
  }
  return out;
}

// Make sure the player's daily record is for today (a new day starts fresh).
export function dailyFor(p, solo = false, t = Date.now()) {
  const day = today(t);
  if (!p.daily || p.daily.day !== day) p.daily = { day, picks: pickChallenges(p.id, day, solo), prog: {}, done: [], visited: [], all: false };
  return p.daily;
}

export const rewardText = (r) => Object.entries(r).map(([k, n]) => `${n} ${k === 'diamonds' && n === 1 ? 'diamond' : k === 'feathers' && n === 1 ? 'feather' : k}`).join(', ');

// ---------- outpost badges ----------
// You earn a badge for each outpost you spend time at, and it levels up the more you do there.
export const BADGE_POINTS = { attack: 10, take: 25, station: 5, defend: 15, perHour: 3 };
export const BADGE_TIERS = [
  { name: 'Bronze', at: 100, colour: '#c47a3c', bonus: 0.05 },
  { name: 'Silver', at: 500, colour: '#a8b3bd', bonus: 0.1 },
  { name: 'Gold', at: 1500, colour: '#e0a93a', bonus: 0.2 },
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
