// Expeditions from the Migration Tree: send a flock on a long trip to a real place, then come back later to
// see how it went. Routes unlock as the Migration Tree levels up. More (or stronger) birds raise the odds.
// A failed trip brings nothing back: some birds come home empty-handed and some are lost.
import { hash, seeded } from './rules.js?v=226';

// Regions of the world, each with famous real places (as [lat, lng]), its own goods and five keepsakes.
// Farther regions open at higher Migration Tree levels and take longer.
export const ROUTES = [
  {
    id: 'europe', name: 'Europe', color: '#2f6db0', unlock: 1, hours: [6, 10, 16], res: { grain: 1, wood: 0.5 },
    goods: { id: 'olives', name: 'olives', icon: '🫒' },
    keepsakes: [['eiffel', 'Eiffel Tower charm', '\uE001'], ['coin', 'Roman coin', '🪙'], ['henge', 'Stonehenge pebble', '🪨'], ['bead', 'Viking bead', '📿'], ['tulip', 'Dutch tulip bulb', '🌷']],
    dests: [
      { id: 'stonehenge', name: 'Stonehenge', at: [51.18, -1.83] },
      { id: 'eiffel', name: 'The Eiffel Tower, Paris', at: [48.86, 2.29] },
      { id: 'colosseum', name: 'The Colosseum, Rome', at: [41.89, 12.49] },
      { id: 'fjords', name: "Norway's fjords", at: [61.2, 6.8] },
    ],
  },
  {
    id: 'africa', name: 'Africa and the Middle East', color: '#c2410c', unlock: 3, hours: [10, 16, 24], res: { stone: 1, grain: 0.4 },
    goods: { id: 'spice', name: 'spices', icon: '🌶️' },
    keepsakes: [['sand', 'Pyramid sand', '🏜️'], ['scarab', 'Scarab charm', '🪲'], ['rose', 'Petra rose stone', '🏺'], ['mist', 'Waterfall mist in a bottle', '💧'], ['lion', "Lion's whisker", '🦁']],
    dests: [
      { id: 'giza', name: 'The Pyramids of Giza', at: [29.98, 31.13] },
      { id: 'petra', name: 'Petra', at: [30.33, 35.44] },
      { id: 'serengeti', name: 'The Serengeti', at: [-2.33, 34.83] },
      { id: 'victoria', name: 'Victoria Falls', at: [-17.92, 25.86] },
    ],
  },
  {
    id: 'asia', name: 'Asia', color: '#b91c1c', unlock: 5, hours: [14, 24, 36], res: { wood: 1, stone: 0.4 },
    goods: { id: 'tea', name: 'tea leaves', icon: '🍵' },
    keepsakes: [['brick', 'Great Wall brick', '🧱'], ['lantern', 'Paper lantern', '🏮'], ['blossom', 'Cherry blossom', '🌸'], ['lotus', 'Lotus seed', '🪷'], ['jade', 'Jade pebble', '💚']],
    dests: [
      { id: 'taj', name: 'The Taj Mahal', at: [27.17, 78.04] },
      { id: 'angkor', name: 'Angkor Wat', at: [13.41, 103.87] },
      { id: 'wall', name: 'The Great Wall of China', at: [40.43, 116.57] },
      { id: 'fuji', name: 'Mount Fuji', at: [35.36, 138.73] },
    ],
  },
  {
    id: 'americas', name: 'The Americas', color: '#15803d', unlock: 7, hours: [16, 28, 40], res: { wood: 1, grain: 0.6 },
    goods: { id: 'cocoa', name: 'cocoa beans', icon: '🫘' },
    keepsakes: [['liberty', 'Statue of Liberty pin', '🗽'], ['fossil', 'Canyon fossil', '🦴'], ['llama', 'Llama wool', '🦙'], ['toucan', 'Toucan feather', '🦜'], ['maple', 'Maple leaf', '🍁']],
    dests: [
      { id: 'liberty', name: 'The Statue of Liberty, New York', at: [40.69, -74.04] },
      { id: 'canyon', name: 'The Grand Canyon', at: [36.1, -112.1] },
      { id: 'machu', name: 'Machu Picchu', at: [-13.16, -72.55] },
      { id: 'amazon', name: 'The Amazon rainforest', at: [-3.4, -62.2] },
    ],
  },
  {
    id: 'south', name: 'Oceania and Antarctica', color: '#7c3aed', unlock: 9, hours: [20, 36, 48], res: { stone: 1, wood: 0.5 },
    goods: { id: 'coconut', name: 'coconuts', icon: '🥥' },
    keepsakes: [['opera', 'Opera House shell', '🐚'], ['coral', 'Coral chip', '🪸'], ['roo', 'Kangaroo paw print', '🦘'], ['penguin', 'Penguin feather', '🐧'], ['kiwi', 'Kiwi feather', '🥝']],
    dests: [
      { id: 'uluru', name: 'Uluru', at: [-25.34, 131.04] },
      { id: 'reef', name: 'The Great Barrier Reef', at: [-18.29, 147.7] },
      { id: 'sydney', name: 'Sydney Opera House', at: [-33.86, 151.21] },
      { id: 'antarctica', name: 'Antarctica', at: [-64.8, -62.9] },
    ],
  },
];
export const routeOf = (destId) => ROUTES.find((r) => r.dests.some((d) => d.id === destId));
export const destOf = (destId) => routeOf(destId)?.dests.find((d) => d.id === destId);

// Three missions at each destination: short, medium and long for its region.
const KINDS = [
  { id: 'scout', name: (d) => `Scout ${d.name.replace(/^The /, 'the ')}` },
  { id: 'gather', name: (d, r) => `Gather ${r.goods.name}` },
  { id: 'escort', name: () => 'Escort a lost flock home' },
];
export function missionsAt(destId) {
  const r = routeOf(destId), d = destOf(destId); if (!r) return [];
  return KINDS.map((k, i) => {
    const hours = r.hours[i];
    return { id: `${destId}:${k.id}`, name: k.name(d, r), hours, need: needFor(hours), reward: rewardFor(r, hours) };
  });
}
// How much bird strength gives about a 2 in 3 chance.
const needFor = (hours) => Math.round(3 + hours / 3);
// What a successful trip brings back (before the random goods and keepsake).
function rewardFor(r, hours) {
  const out = { gold: Math.round(hours * 1.5), feathers: Math.max(1, Math.round(hours / 5)) };
  for (const [k, share] of Object.entries(r.res)) out[k] = Math.round(hours * 12 * share);
  return out;
}

// Chance of success for a flock of a given strength: at least 15%, at most 95%.
export function chanceFor(strength, need) {
  return Math.min(0.95, 0.15 + 0.8 * (1 - Math.exp(-strength / need)));
}
// On a failed trip, the share of birds lost grows with how long the trip is. Always at least one.
export function lossShare(hours) { return hours <= 8 ? 0.1 : hours <= 16 ? 1 / 7 : hours <= 30 ? 0.2 : 1 / 3; }
export const lostOnFail = (count, hours) => Math.min(count, Math.max(1, Math.round(count * lossShare(hours))));

// How many expeditions a nest can have out at once, by its Migration Tree level.
export const slotsFor = (signalLevel) => 1 + (signalLevel >= 4 ? 1 : 0) + (signalLevel >= 7 ? 1 : 0);
export const routeOpen = (r, signalLevel) => signalLevel >= r.unlock;

// Work out how a finished expedition went. The dice were rolled when it set off (e.roll), so reloading
// the game can't change the result. Returns { ok, back, lost, reward, goods, keepsake }.
export function outcome(e, owned = {}) {
  const r = routeOf(e.dest), ok = e.roll < e.chance;
  if (!ok) { const lost = lostOnFail(e.count, e.hours); return { ok, back: e.count - lost, lost, reward: {}, goods: 0, keepsake: null }; }
  const rnd = seeded(hash('exp' + e.id));
  const reward = { ...rewardFor(r, e.hours) };
  if (e.hours >= 24 && rnd() < (e.hours >= 40 ? 0.6 : 0.3)) reward.diamonds = e.hours >= 40 && rnd() < 0.4 ? 2 : 1;
  const goods = Math.round(e.hours * (0.5 + 0.3 * rnd()));
  let keepsake = null;
  const missing = r.keepsakes.filter(([id]) => !owned[id]);
  if (missing.length && rnd() < (e.hours >= 30 ? 0.15 : 0.1) * (e.luck || 1)) keepsake = missing[Math.floor(rnd() * missing.length)][0];
  // Lucky finds upgrades: up to an even chance of half as much gold and feathers again.
  const lucky = (e.luck || 1) > 1 && rnd() < e.luck - 1;
  if (lucky) for (const k of ['gold', 'feathers']) reward[k] += Math.max(1, Math.round(reward[k] / 2));
  return { ok, back: e.count, lost: 0, reward, goods, keepsake, ...(lucky ? { lucky } : {}) };
}
