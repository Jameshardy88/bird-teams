// Expeditions from the Migration Tree: send a flock on a long trip to a real place, then come back later to
// see how it went. Routes unlock as the Migration Tree levels up. More (or stronger) birds raise the odds.
// A trip ends one of four ways: great, good, rough (a smaller load, everyone safe) or a disaster (no load, a few birds lost).
import { hash, seeded } from './rules.js?v=299';
import { choiceEffect } from './diary.js?v=299';
import { GOODS } from './goods.js?v=299';
import { leadHelp } from './leadbird.js?v=299';
import { eventAt } from './events.js?v=299';

// Regions of the world, each with famous real places (as [lat, lng]), its own goods and five keepsakes:
// [id, name, picture, the place it's found at]. The one with no place can turn up anywhere in the region, once that place's own is found.
// Farther regions open at higher Migration Tree levels, take longer and pay better (pay: times as much an hour).
// best: what a place is known for, so trips there bring more of it (see BEST).
export const ROUTES = [
  {
    id: 'europe', name: 'Europe', color: '#2f6db0', unlock: 1, pay: 1, hours: [6, 10, 16], res: { grain: 1, wood: 0.5 },
    goods: { id: 'olives', name: 'olives', icon: '🫒' },
    keepsakes: [['eiffel', 'Eiffel Tower charm', '\uE001', 'eiffel'], ['coin', 'Roman coin', '🪙', 'colosseum'], ['henge', 'Stonehenge pebble', '🪨', 'stonehenge'], ['bead', 'Viking bead', '📿', 'fjords'], ['tulip', 'Dutch tulip bulb', '🌷']],
    dests: [
      { id: 'stonehenge', name: 'Stonehenge', best: 'stone', at: [51.18, -1.83] },
      { id: 'eiffel', name: 'The Eiffel Tower, Paris', best: 'gold', at: [48.86, 2.29] },
      { id: 'colosseum', name: 'The Colosseum, Rome', best: 'keepsake', at: [41.89, 12.49] },
      { id: 'fjords', name: "Norway's fjords", best: 'wood', at: [61.2, 6.8] },
    ],
  },
  {
    id: 'africa', name: 'Africa and the Middle East', color: '#c2410c', unlock: 3, pay: 1.1, hours: [10, 16, 24], res: { stone: 1, grain: 0.4 },
    goods: { id: 'spice', name: 'spices', icon: '🌶️' },
    keepsakes: [['sand', 'Pyramid sand', '🏜️', 'giza'], ['scarab', 'Scarab charm', '🪲'], ['rose', 'Petra rose stone', '🏺', 'petra'], ['mist', 'Waterfall mist in a bottle', '💧', 'victoria'], ['lion', "Lion's whisker", '🦁', 'serengeti']],
    dests: [
      { id: 'giza', name: 'The Pyramids of Giza', best: 'stone', at: [29.98, 31.13] },
      { id: 'petra', name: 'Petra', best: 'gold', at: [30.33, 35.44] },
      { id: 'serengeti', name: 'The Serengeti', best: 'birds', at: [-2.33, 34.83] },
      { id: 'victoria', name: 'Victoria Falls', best: 'feathers', at: [-17.92, 25.86] },
    ],
  },
  {
    id: 'asia', name: 'Asia', color: '#b91c1c', unlock: 5, pay: 1.2, hours: [14, 24, 36], res: { wood: 1, stone: 0.4 },
    goods: { id: 'tea', name: 'tea leaves', icon: '🍵' },
    keepsakes: [['brick', 'Great Wall brick', '🧱', 'wall'], ['lantern', 'Paper lantern', '🏮'], ['blossom', 'Cherry blossom', '🌸', 'fuji'], ['lotus', 'Lotus seed', '🪷', 'angkor'], ['jade', 'Jade pebble', '💚', 'taj']],
    dests: [
      { id: 'taj', name: 'The Taj Mahal', best: 'gold', at: [27.17, 78.04] },
      { id: 'angkor', name: 'Angkor Wat', best: 'keepsake', at: [13.41, 103.87] },
      { id: 'wall', name: 'The Great Wall of China', best: 'stone', at: [40.43, 116.57] },
      { id: 'fuji', name: 'Mount Fuji', best: 'feathers', at: [35.36, 138.73] },
    ],
  },
  {
    id: 'americas', name: 'The Americas', color: '#15803d', unlock: 7, pay: 1.3, hours: [16, 28, 40], res: { wood: 1, grain: 0.6 },
    goods: { id: 'cocoa', name: 'cocoa beans', icon: '🫘' },
    keepsakes: [['liberty', 'Statue of Liberty pin', '🗽', 'liberty'], ['fossil', 'Canyon fossil', '🦴', 'canyon'], ['llama', 'Llama wool', '🦙', 'machu'], ['toucan', 'Toucan feather', '🦜', 'amazon'], ['maple', 'Maple leaf', '🍁']],
    dests: [
      { id: 'liberty', name: 'The Statue of Liberty, New York', best: 'gold', at: [40.69, -74.04] },
      { id: 'canyon', name: 'The Grand Canyon', best: 'stone', at: [36.1, -112.1] },
      { id: 'machu', name: 'Machu Picchu', best: 'keepsake', at: [-13.16, -72.55] },
      { id: 'amazon', name: 'The Amazon rainforest', best: 'feathers', at: [-3.4, -62.2] },
    ],
  },
  {
    id: 'south', name: 'Oceania and Antarctica', color: '#7c3aed', unlock: 9, pay: 1.4, hours: [20, 36, 48], res: { stone: 1, wood: 0.5 },
    goods: { id: 'coconut', name: 'coconuts', icon: '🥥' },
    keepsakes: [['opera', 'Opera House shell', '🐚', 'sydney'], ['coral', 'Coral chip', '🪸', 'reef'], ['roo', 'Kangaroo paw print', '🦘', 'uluru'], ['penguin', 'Penguin feather', '🐧', 'antarctica'], ['kiwi', 'Kiwi feather', '🥝']],
    dests: [
      { id: 'uluru', name: 'Uluru', best: 'stone', at: [-25.34, 131.04] },
      { id: 'reef', name: 'The Great Barrier Reef', best: 'goods', at: [-18.29, 147.7] },
      { id: 'sydney', name: 'Sydney Opera House', best: 'gold', at: [-33.86, 151.21] },
      { id: 'antarctica', name: 'Antarctica', best: 'birds', at: [-64.8, -62.9] },
    ],
  },
];
export const routeOf = (destId) => ROUTES.find((r) => r.dests.some((d) => d.id === destId));
export const destOf = (destId) => routeOf(destId)?.dests.find((d) => d.id === destId);

// What a place can be known for.
export const BEST = {
  gold: 'gold', feathers: 'feathers', wood: 'wood', stone: 'stone', goods: 'trade goods', // half as much again
  keepsake: 'keepsakes', // half as likely again
  birds: 'lost flocks', // one more bird joins you from an escort trip
};

// Three missions at each destination, short, medium and long for its region, each for something different.
// load: times the usual wood, grain and stone. find: times the usual chance of a keepsake. need: how much harder it is.
// wild: the share of poor trips that turn into a disaster. joins: some of the birds you help may stay with you.
export const KINDS = [
  { id: 'scout', name: (d) => `Scout ${theName(d)}`, says: 'Best for keepsakes. A light load.', load: 0.5, gold: 0.8, goods: 0.7, find: 2, need: 0.9, wild: 0.2 },
  { id: 'gather', name: (d, r) => `Gather ${r.goods.name}`, says: 'Best for supplies. Keepsakes are rare.', load: 1.25, gold: 0.8, goods: 1.5, find: 0.5, need: 1, wild: 0.25 },
  { id: 'escort', name: () => 'Escort a lost flock home', says: 'Riskier, but pays gold, and some birds may join you.', load: 0.6, gold: 1.4, goods: 0.7, find: 1, need: 1.15, wild: 0.4, joins: true },
];
const theName = (d) => d.name.replace(/^The /, 'the ');
// Trips sent before missions differed have no kind: they get plain, average numbers.
const PLAIN = { load: 1, gold: 1, goods: 1, find: 1.4, wild: 0.25 };
export const kindOf = (id) => KINDS.find((k) => k.id === id) || PLAIN;
export function missionsAt(destId) {
  const r = routeOf(destId), d = destOf(destId); if (!r) return [];
  return KINDS.map((k, i) => {
    const hours = r.hours[i];
    return { id: `${destId}:${k.id}`, kind: k.id, name: k.name(d, r), says: k.says, hours, need: needFor(hours) * k.need, reward: rewardFor(r, d, k, hours), joins: k.joins ? joinsFor(d, hours) : 0, wild: k.wild };
  });
}
// How much bird strength gives about a 2 in 3 chance, before the mission makes it easier or harder.
const needFor = (hours) => Math.round(3 + hours / 3);
// What a good trip brings back (before the random goods and keepsake). Old trips (PLAIN) keep what they were promised.
function rewardFor(r, d, k, hours) {
  const pay = k === PLAIN ? 1 : r.pay, best = k === PLAIN ? null : d.best, more = (what) => (best === what ? 1.5 : 1);
  const out = { gold: Math.round(hours * 1.5 * pay * k.gold * more('gold')), feathers: Math.max(1, Math.round((hours / 5) * pay * more('feathers'))) };
  for (const what of ['wood', 'grain', 'stone']) {
    const share = (r.res[what] || 0) + (best === what ? 0.5 : 0);
    if (share) out[what] = Math.round(hours * 12 * share * pay * k.load);
  }
  return out;
}
// How many birds may join you after an escort trip.
const joinsFor = (d, hours) => Math.round(hours / 16) + (d.best === 'birds' ? 1 : 0);
// The keepsake you'd find next at a place, or null once there's nothing left there for you.
export function keepsakeAt(destId, owned = {}) {
  const list = routeOf(destId).keepsakes.filter(([id]) => !owned[id]);
  return list.find((k) => k[3] === destId) || list.find((k) => !k[3]) || null;
}
// Finished sets (every keepsake of a region), and what they add up to. key: store, gold, quick, load or slots (see goods.js).
export const setDone = (p, r) => r.keepsakes.every(([id]) => p?.keepsakes?.[id]);
export const setBonus = (p, key) => ROUTES.reduce((a, r) => a + (GOODS[r.id].set[key] && setDone(p, r) ? GOODS[r.id].set[key] : 0), 0);
export const setTitles = (p) => ROUTES.filter((r) => setDone(p, r)).map((r) => GOODS[r.id].set.title);
// What finished sets, supplies (kit: a region's id, or nothing), your lead bird (lead: is it going?) and the week's events
// do for a trip to dest that sets off at t.
export function extrasFor(p, { kit = null, lead = false, dest = null, t = 0 } = {}) {
  const k = GOODS[kit]?.kit || {}, l = leadHelp(lead ? p.lead : null), v = (dest && eventAt(dest, t)) || {}, all = (key) => 1 + (k[key] || 0) + (l[key] || 0) + (v[key] || 0);
  return {
    chance: (k.chance || 0) + l.chance, quick: 1 - (1 - setBonus(p, 'quick')) * (1 - (k.quick || 0)) * (1 - l.quick),
    gold: all('gold') + setBonus(p, 'gold'), load: all('load') + setBonus(p, 'load'), find: all('find'), goods: all('goods'), joins: v.joins || 0, safe: !!k.safe,
  };
}
// The chance of a keepsake on a good trip (while there are any left to find there).
// dry: trips to the region since you last found one. Each makes it a little likelier.
const DRY = 0.02;
export function keepsakeChance(destId, kind, hours, luck = 1, dry = 0) {
  const k = kindOf(kind), d = destOf(destId);
  return Math.min(0.9, (0.06 + hours / 400 + DRY * dry) * k.find * (k !== PLAIN && d?.best === 'keepsake' ? 1.5 : 1) * luck);
}

// Chance of a good or great trip for a flock of a given strength: at least 15%, at most 95%.
export function chanceFor(strength, need) {
  return Math.min(0.95, 0.15 + 0.8 * (1 - Math.exp(-strength / need)));
}
// The fewest birds that give at least this chance.
export function birdsFor(chance, need, each) {
  return Math.max(1, Math.ceil((-Math.log(1 - (chance - 0.15) / 0.8) * need) / each - 1e-9));
}
// The odds of each way a trip can end. They add up to 1. Great trips get likelier the better the flock's chance.
export function oddsFor(chance, kind) {
  const great = chance * chance * 0.3, disaster = (1 - chance) * kindOf(kind).wild;
  return { great, good: chance - great, rough: 1 - chance - disaster, disaster };
}
export const RESULTS = { great: { load: 1.5, find: 2 }, good: { load: 1, find: 1 }, rough: { load: 0.4, find: 0 }, disaster: { load: 0, find: 0 } };
// Birds lost in a disaster: a small share, more on longer trips. Always at least one, and never more than MOST_LOST.
export const MOST_LOST = 5;
export function lossShare(hours) { return hours <= 16 ? 0.1 : hours <= 30 ? 0.12 : 0.15; }
export const lostInDisaster = (count, hours) => Math.min(count, MOST_LOST, Math.max(1, Math.round(count * lossShare(hours))));

// How many expeditions a nest can have out at once, by its Migration Tree level.
export const slotsFor = (signalLevel) => 1 + (signalLevel >= 4 ? 1 : 0) + (signalLevel >= 7 ? 1 : 0);
export const routeOpen = (r, signalLevel) => signalLevel >= r.unlock;

// Work out how a finished expedition went. The dice were rolled when it set off (e.roll), so reloading
// the game can't change the result. how: great, good, rough or disaster. joined: birds that want to stay with you.
export function outcome(e, owned = {}, dry = 0) {
  const r = routeOf(e.dest), d = destOf(e.dest), k = kindOf(e.kind), c = choiceEffect(e, r.id), odds = oddsFor(c.chance, e.kind); // c: what your answer on the way changed
  const how = e.roll < odds.great ? 'great' : e.roll < c.chance ? 'good' : e.roll < 1 - odds.disaster ? 'rough' : 'disaster';
  const out = { how, back: e.count, lost: 0, reward: {}, goods: 0, keepsake: null, joined: 0 };
  const x = { gold: 1, load: 1, find: 1, goods: 1, joins: 0, ...e.extra }; // what extrasFor said when it set off
  if (how === 'disaster') { out.lost = x.safe ? 0 : lostInDisaster(e.count, e.hours); out.back -= out.lost; return out; }
  const rnd = seeded(hash('exp' + e.id)), { load, find } = RESULTS[how], ok = how !== 'rough';
  for (const [what, n] of Object.entries(rewardFor(r, d, k, e.hours))) out.reward[what] = Math.max(1, Math.round(n * load * (what === 'gold' ? c.gold * x.gold : what === 'feathers' ? 1 : c.load * x.load)));
  if (ok && e.hours >= 24 && rnd() < (e.hours >= 40 ? 0.6 : 0.3)) out.reward.diamonds = e.hours >= 40 && rnd() < 0.4 ? 2 : 1;
  out.goods = Math.max(1, Math.round(e.hours * (0.5 + 0.3 * rnd()) * load * c.goods * x.goods * k.goods * (e.kind && d.best === 'goods' ? 1.5 : 1)));
  if (!ok) return out;
  const next = keepsakeAt(e.dest, owned);
  if (next && rnd() < Math.min(0.9, keepsakeChance(e.dest, e.kind, e.hours, e.luck || 1, dry) * find * c.find * x.find)) out.keepsake = next[0];
  out.joined = c.joins + x.joins + (k.joins ? joinsFor(d, e.hours) + (how === 'great' ? 1 : 0) : 0);
  // Lucky finds upgrades: up to an even chance of half as much gold and feathers again.
  if ((e.luck || 1) > 1 && rnd() < e.luck - 1) { out.lucky = true; for (const what of ['gold', 'feathers']) out.reward[what] += Math.max(1, Math.round(out.reward[what] / 2)); }
  return out;
}
