// Lifetime badges on your profile's Stats page: five tiers for each running total, each paying once, and titles to wear.
// Change the numbers here. at: what each tier needs. titles: earned at Gold and at Diamond (at most 24 letters).
import { titlesOf as inviteTitles } from './invites.js?v=326';
import { setTitles } from './expeditions.js?v=326';
import { contestTitles } from './contest.js?v=326';
import { artTitles } from './artifacts.js?v=326';

export const FEAT_TIERS = [
  { name: 'Bronze', r: { gold: 10 } },
  { name: 'Silver', r: { gold: 30, diamonds: 2 } },
  { name: 'Gold', r: { gold: 100, diamonds: 5 } },
  { name: 'Platinum', r: { gold: 250, diamonds: 15 } },
  { name: 'Diamond', r: { gold: 500, diamonds: 40 } },
];
const GOLD = 2, DIAMOND = 4;
const total = (k) => (p) => p.stats?.[k] || 0;
export const wins = (p) => total('take')(p) + total('raid')(p) + total('defend')(p);
export const FEATS = {
  walk: { icon: '🥾', name: 'Walking', unit: ' km', of: (p) => total('walk')(p) / 1000, at: [25, 100, 500, 1500, 5000], titles: ['Trailblazer', 'World Walker'] },
  visit: { icon: '📍', name: 'Outposts visited', at: [100, 500, 2000, 6000, 15000], titles: ['Local Legend', 'Keeper of the Map'] },
  take: { icon: '🚩', name: 'Outposts taken', at: [50, 200, 750, 2000, 5000], titles: ['Outpost Hunter', 'Conqueror'] },
  won: { icon: '⚔️', name: 'Battles won', of: wins, at: [75, 300, 1000, 3000, 10000], titles: ['Battle Hardened', 'Champion of the Skies'] },
  raid: { icon: '🪓', name: 'Rival builds knocked down', at: [10, 50, 200, 500, 1500], titles: ['Wrecker', 'Demolition Master'] },
  defend: { icon: '🛡️', name: 'Attacks fought off', at: [50, 200, 750, 2000, 5000], titles: ['Shield Bearer', 'The Unbreakable'] },
  help: { icon: '🤝', name: 'Calls for help answered', at: [10, 50, 150, 500, 1500], titles: ['True Friend', 'Guardian Angel'] },
  raise: { icon: '🐣', name: 'Birds raised', at: [250, 1000, 5000, 15000, 50000], titles: ['Bird Whisperer', 'Parent of Thousands'] },
  feathers: { icon: '🪶', name: 'Feathers collected', at: [250, 1000, 5000, 15000, 50000], titles: ['Feather Finder', 'Golden Plume'] },
  forage: { icon: '🌾', name: 'Forage spots gathered', at: [100, 500, 2000, 7500, 25000], titles: ['Forager', 'Master Forager'] },
  hauled: { icon: '📦', name: 'Brought home by convoys', at: [5000, 25000, 100000, 500000, 2000000], titles: ['Quartermaster', 'Convoy Captain'] },
  ambushes: { icon: '🌩', name: 'Ambushes sprung', at: [10, 50, 150, 500, 1500], titles: ['Shadow Wing', 'Storm Bringer'] },
  build: { icon: '🔨', name: 'Things built', at: [50, 200, 750, 2000, 5000], titles: ['Builder', 'Master Architect'] },
  crown: { icon: '👑', name: 'Pigeon Kings beaten in person', of: (p) => total('crown')(p) + (p.crownTest || 0), at: [1, 5, 15, 40, 100], ranks: 'Crownbreaker' }, // crownTest: ones from pretend events
  sky: { icon: '🕊️', name: 'Sky battles won', of: (p) => total('sky')(p) + (p.skyTest || 0), at: [10, 50, 250, 750, 2000], ranks: 'Skyguard' }, // skyTest: ones from pretend events
  exp: { icon: '🧭', name: 'Expeditions back', of: (p) => p.expDone || 0, at: [10, 50, 200, 500, 1500], titles: ['Globetrotter', 'World Explorer'] },
};

// Where a player is with one of them. i: the tier they have (-1 for none yet). next: what the next one needs (undefined at the top).
export function featOf(p, k) {
  const f = FEATS[k], n = (f.of || total(k))(p), i = f.at.filter((x) => n >= x).length - 1;
  return { n, i, next: f.at[i + 1], pct: i === DIAMOND ? 1 : Math.min(1, n / f.at[i + 1]) };
}
// Tiers reached but not paid yet, which are marked as paid. p.feats keeps the number of tiers paid for each.
// Returns [{ k, i, title }], one for every tier, lowest first.
export function claimFeats(p) {
  const out = [];
  for (const k of Object.keys(FEATS)) {
    const has = featOf(p, k).i + 1;
    for (let i = p.feats?.[k] || 0; i < has; i++) out.push({ k, i, title: titleAt(k, i) });
    if (has > (p.feats?.[k] || 0)) p.feats = { ...p.feats, [k]: has };
  }
  return out.sort((a, b) => a.i - b.i);
}
export const titleAt = (k, i) => (FEATS[k].ranks ? (i < 0 ? '' : `${i ? `${FEAT_TIERS[i].name} ` : ''}${FEATS[k].ranks}`) : i === GOLD ? FEATS[k].titles[0] : i === DIAMOND ? FEATS[k].titles[1] : '');

// Every title a player can wear, best first: badges from the highest tier down, then finished collections of artifacts and keepsake sets, then the ones for inviting friends, then the one for testers.
export function titlesOf(p) {
  const got = Object.keys(FEATS).map((k) => [k, featOf(p, k).i]), at = (t) => got.filter(([k, i]) => i >= t && !FEATS[k].ranks).map(([k]) => titleAt(k, t)), ranks = got.filter(([k, i]) => i >= 0 && FEATS[k].ranks).map(([k, i]) => titleAt(k, i)); // ranks: one title that gets better, from Bronze up
  return [...ranks, ...at(DIAMOND), ...at(GOLD), ...contestTitles(p).reverse(), ...artTitles(p).reverse(), ...setTitles(p).reverse(), ...inviteTitles(p).reverse(), ...(p.founder ? ['Founding Flock'] : [])];
}
// The one they wear: their pick (p.title, 'none' for no title), or the best they have until they choose.
export function titleOf(p) {
  if (p.title === 'none') return '';
  const all = titlesOf(p); return all.includes(p.title) ? p.title : all[0] || '';
}
