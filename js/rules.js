// Bird Teams: game rules and numbers. Tweak balance here.

// color: the team's colour. lit: a brighter one for the ground it holds, to show up in the dark.
export const TEAMS = {
  eagle: { name: 'Eagle', color: '#a16207', lit: '#ffc53d' },
  owl: { name: 'Owl', color: '#2563eb', lit: '#6aa5ff' },
  robin: { name: 'Robin', color: '#ea580c', lit: '#ff6b35' },
  flamingo: { name: 'Flamingo', color: '#db2777', lit: '#ff7cc4' },
};
export const PIGEON_COLOR = '#64748b';

export const MILE = 1609.34;
// A distance in words, always metres or km: 850 m, 1.6 km, 40 km. d: how many decimal places.
export const dist = (m, d = 1) => (m === Infinity ? '?' : m < 1000 ? `${Math.round(m)} m` : `${+(m / 1000).toFixed(m >= 1e5 ? 0 : d)} km`);
export const START = { wood: 300, grain: 250, stone: 120, gold: 0, diamonds: 0, birds: 30 };

export const RESOURCES = ['wood', 'grain', 'stone', 'gold', 'diamonds'];
export const RES_NAME = { wood: 'Wood', grain: 'Grain', stone: 'Stone', gold: 'Gold', diamonds: 'Diamonds' };
// How fast each kind of mine pays, compared with wood and grain.
export const RES_RATE = { wood: 1, grain: 1, stone: 0.5, diamonds: 0.015 };

export const RANGE = {
  outpostAttack: 60,          // metres: you must be this close to order an attack
  afarHours: 12,              // after an outpost is taken, it can't be attacked from afar for this long
  extraNestMin: 5000,         // extra nests at least 5 km from your first nest
};

export const COST = {
  bird: { grain: 20, wood: 15 },
  extraNest: { wood: 300, grain: 200, stone: 150, gold: 20 },
};

// Outpost upgrades: lost when the outpost is captured.
// Sharing an outpost: up to 5 players from the team, 8 birds each. In a fight only one wave of up to 14 birds
// defends; the rest wait as reserves and step in after, so a full outpost (40) takes 3 attacks to win.
export const SHARE = { seats: 5, perPlayer: 8, wave: 14 };
// One of those places can be used by a player who isn't there in person: o.remote is who, for as long as they have birds
// there and until they visit. Anyone not marked is there in person.
export const remoteAt = (o) => (o?.remote && o.birds?.[o.remote] > 0 ? o.remote : null);
// Who has the from-afar place once pid's birds land. joined: they already had birds staying there.
export const remoteAfter = (o, pid, joined, away) => (joined ? o.remote || null : away ? pid : o.remote === pid ? null : o.remote || null);
// Which birds fight this wave: up to SHARE.wave, taken from each player in proportion to what they have there.
export function waveOf(birds, cap = SHARE.wave) {
  const list = Object.entries(birds || {}).filter(([, n]) => n > 0), total = list.reduce((a, [, n]) => a + n, 0);
  if (total <= cap) return Object.fromEntries(list);
  const out = {}, rem = [];
  let used = 0;
  for (const [pid, n] of list) { const x = (n * cap) / total, k = Math.floor(x); out[pid] = k; used += k; rem.push([pid, x - k]); }
  rem.sort((a, b) => b[1] - a[1]);
  for (let i = 0; used < cap && i < rem.length; i++, used++) out[rem[i][0]]++;
  return out;
}
export const OUTPOST_UPGRADES = {
  scarecrow: { name: 'Scarecrow', does: 'Pigeons attack half as often.', cost: { wood: 120, grain: 60, stone: 30 } },
  tower: { name: 'Defence tower', does: 'Birds here fight 50% harder, against pigeons and players.', cost: { wood: 150, stone: 100, gold: 10 } },
  hut: { name: "Gatherers' hut", does: 'This mine pays 50% more.', cost: { wood: 100, grain: 100, stone: 40 }, only: 'mine' },
};
// How much harder birds fight at an outpost: defence posts and towers both help.
// A Royal Bird guarding an outpost or great tree (royal.js) makes its owner's birds there fight harder, from when it lands.
// Noted on the place itself, so every phone works out the same fight: guard: { player: { b, sp, t: how much, at: when it lands } }.
export const GUARD_MOST = 0.15;
export const guardWorth = (o, pid, t) => { const g = o?.guard?.[pid]; return g && g.at <= t ? 1 + Math.min(GUARD_MOST, Math.max(0, Number(g.t) || 0)) : 1; };
// A guard with none of its owner's birds left there has nobody to guard with. Run on every change to a place.
export function tidyGuards(o) {
  if (!o?.guard) return o;
  const left = Object.entries(o.guard).filter(([pid]) => o.birds?.[pid] > 0), next = { ...o }; delete next.guard;
  if (left.length) next.guard = Object.fromEntries(left); return next;
}
export function outpostDefence(o) { return o?.upgrades?.tower ? 1.5 : 1; }
// What a mine pays an hour, with its upgrades.
export function outpostRate(metres, o) { return mineRatePerHour(metres, o.res) * (o.upgrades?.hut ? 1.5 : 1); }

export const BUILDINGS = {
  roost: { name: 'Roost', does: 'Houses birds. +3 bird cap a level.' },
  perch: { name: 'Training Perch', does: 'Birds 15% stronger a level.' },
  storehouse: { name: 'Storehouse', does: 'Raises how much wood, grain and stone you can hold.' },
  lookout: { name: 'Lookout Tower', does: 'You see attacks coming 10 minutes sooner for each level. Climb it for a bird\'s eye view of the area round this nest, wider at higher levels.' },
  signal: { name: 'Migration Tree', does: 'Sends flocks on expeditions to faraway places. Higher levels open more of the world and let more expeditions go at once.' },
};

// Nests and their buildings top out at level 10. Buildings can't go above their nest's level.
export const MAX_LEVEL = 10;
export function upgradeCost(level) {
  return { wood: 100 * level, grain: 60 * level, stone: 40 * level, gold: level > 1 ? 5 * (level - 1) : 0, diamonds: level >= 4 ? level - 3 : 0 };
}
export function nestUpgradeCost(level) {
  return { wood: 250 * level, grain: 150 * level, stone: 100 * level, gold: 10 * (level - 1), diamonds: level >= 3 ? 2 * (level - 2) : 0 };
}

// Extra nests take time to upgrade, so nobody can turn up somewhere with full stores and have a grown nest in minutes. Your
// first nest and the travel camp are instant. "First" is the oldest one.
// Minutes for a nest to reach each level; its buildings take half as long. A nest does one nest upgrade and one building at once.
export const NEST_WAIT = [0, 0, 10, 30, 60, 120, 240, 480, 720, 1080, 1440];
export const isExtraNest = (p, n) => !n.camp && n.id !== (p.nests || []).find((x) => !x.camp)?.id;
// Extra nests bring in more wood, grain and stone, so upgrading each later nest (and its buildings) costs more of those: a
// quarter more for the 2nd, half for the 3rd and so on, up to double. Gold and diamonds stay the same, and so does the camp.
export const NEST_DEARER = { step: 0.25, most: 1, of: ['wood', 'grain', 'stone'] };
// Which of your nests this is, from 1 (the oldest). 0: a travel camp, or not one of yours.
export const nestNumber = (p, n) => (n?.camp ? 0 : (p?.nests || []).filter((x) => !x.camp).findIndex((x) => x.id === n?.id) + 1);
export const nestDearer = (p, n) => Math.min(NEST_DEARER.most, NEST_DEARER.step * Math.max(0, nestNumber(p, n) - 1));
// What the next level of k ('nest', or a building) costs at this nest.
export function workCost(p, n, k) {
  const c = k === 'nest' ? nestUpgradeCost(n.level) : upgradeCost(n.buildings[k]), x = 1 + nestDearer(p, n);
  return x === 1 ? c : Object.fromEntries(Object.entries(c).map(([r, v]) => [r, NEST_DEARER.of.includes(r) ? Math.round((v * x) / 5) * 5 : v]));
}
// How long until k ('nest', or a building) reaches a level at this nest. 0: straight away.
export const upgradeWait = (p, n, k, level) => (isExtraNest(p, n) ? NEST_WAIT[level] / (k === 'nest' ? 1 : 2) : 0);
// What a nest is working on is kept in its work: { nest: { k, to, at }, build: { k, to, at } }, at being when it's done.
export const workOn = (n, k) => n.work?.[k === 'nest' ? 'nest' : 'build'] || null;
export function startWork(n, k, to, at) { n.work = { ...(n.work || {}), [k === 'nest' ? 'nest' : 'build']: { k, to, at } }; }
// Finish whatever is due, soonest first, and say what it was.
export function finishWork(n, t) {
  const due = Object.entries(n.work || {}).filter(([, w]) => w.at <= t).sort(([, a], [, b]) => a.at - b.at);
  for (const [slot, w] of due) {
    if (w.k === 'nest') n.level = Math.max(n.level || 1, w.to); else n.buildings[w.k] = Math.max(n.buildings[w.k] || 1, w.to);
    delete n.work[slot];
  }
  if (n.work && !Object.keys(n.work).length) delete n.work;
  return due.map(([, w]) => w);
}

// Every nest has its own birds and its own buildings (Roost, Training Perch, Storehouse and so on).
export const NEST_BUILDINGS = () => ({ roost: 1, perch: 1, storehouse: 1, lookout: 1, signal: 1 });
// Bring older players (one shared set of birds and buildings) up to date: it all moves to the main nest.
export function normaliseNests(p) {
  if (!p?.nests) return p;
  const main = p.nests.find((n) => n.main) || p.nests[0];
  for (const n of p.nests) {
    if (n.birds == null) n.birds = n === main ? (p.birdsHome || 0) : 0;
    if (!n.buildings) n.buildings = n === main && p.buildings ? { ...p.buildings } : NEST_BUILDINGS();
    if (!n.level) n.level = n === main ? p.nestLevel || 1 : 1;
  }
  // Players used to be able to choose their main nest. Now it's always the oldest one.
  const first = p.nests.find((n) => !n.camp);
  for (const n of p.nests) n.main = n === first;
  delete p.birdsHome; delete p.buildings; delete p.nestLevel;
  return p;
}
// The travel camp's own buildings, kept in its kit: { bunks: level, ... }. They start unbuilt (level 0), and can't go above
// the camp's level. A level costs what a nest building's does (upgradeCost).
export const CAMP_KIT = {
  bunks: { name: 'Bunk tents', icon: '🛏️', room: 3 },        // room for this many more birds a level
  fire: { name: 'Campfire', icon: '🔥', off: 0.05 },          // off the price of raising a bird there, a level
  pack: { name: 'Backpack', icon: '🎒', store: 200 },         // more of each resource you can hold, a level
  glass: { name: 'Spyglass', icon: '🔭', lock: 'scouts' },    // works as the camp's Lookout Tower
  // How many km away birds left behind can hear it, at each level. Opens at camp level 5, so it has 6 levels.
  whistle: { name: 'Homing whistle', icon: '📯', from: 5, km: [0, 10, 20, 40, 80, 160, Infinity] },
};
export const kitLevel = (n, k) => n?.kit?.[k] || 0;
export const kitTop = (k) => (CAMP_KIT[k].km ? CAMP_KIT[k].km.length - 1 : MAX_LEVEL);
// The camp level needed for a building to reach a level, and what that costs.
export const kitNeeds = (k, level) => level + (CAMP_KIT[k].from || 1) - 1;
export const kitCost = (k, level) => upgradeCost(kitNeeds(k, level));
export const campBirdCost = (n) => Object.fromEntries(Object.entries(COST.bird).map(([r, v]) => [r, Math.round(v * (1 - CAMP_KIT.fire.off * kitLevel(n, 'fire')))]));
export const CAMP_ROOM = 35; // a travel camp's room at level 1, wherever its birds are (5 more a level): see camp.js
// How many birds a nest houses for its level alone. Your first nest starts with room for 50 and extra nests 15, but extra
// nests gain more each level, so by the top level they hold the same (95).
export const nestRoom = (n, level) => (n.main ? 50 + 5 * (level - 1) : 15 + Math.round((80 * (level - 1)) / (MAX_LEVEL - 1)));
export function nestCap(n) {
  if (n.camp) return CAMP_ROOM + 5 * ((n.level || 1) - 1) + CAMP_KIT.bunks.room * kitLevel(n, 'bunks') - (n.scouts || 0);
  // scouts live at the nest too, so each one takes a place
  return nestRoom(n, n.level || 1) + 3 * ((n.buildings?.roost || 1) - 1) + upStat(n, 'room') - (n.scouts || 0);
}
// Scout birds: trained at a nest's Lookout Tower from an ordinary bird, and they only scout. They fly 3 times as fast
// (no corridor boost, no rests), see 100 m either side on the way and 250 m while circling the spot 3 times. Upgrades add to
// speed and sight (NEST_UPS); a flight keeps what its scout had when it set off.
// What they see stays known for 2 hours. Lookout level 1 holds 1 scout, level 5 holds 2, level 10 holds 3.
// Mine stashes: extra resources build up at each of your mines, at a third of its pay, for up to 7 days. Convoys of
// birds bring them home (each bird carries 50). Rare finds come along too and weigh nothing. Whoever takes the
// outpost from your team takes up to 2 days' worth.
export const STASH = { share: 1 / 3, fullHours: 168, lootHours: 48, carry: 50, finds: { gold: 8, feathers: 6, diamonds: 72 } };
// Ambushes: a hidden flock you send from home to circle high above a spot, diving on enemy flights within 150 m.
// They fight 50% harder (surprise), cost 2 grain per bird per hour, and wait 1, 3 or 6 hours.
export const AMBUSH = { range: 150, hours: [1, 3, 6], grain: 2, surprise: 1.5, rivalGap: 500, teamGap: 300, lookShare: 0.5, revealHours: 1, gold: 1, max: (L) => (L >= 5 ? 2 : 1) };
export const SCOUTS = { speedX: 3, pathR: 100, circleR: 250, laps: 3, keepHours: 2, near: 200, catch: 1 / 3, trip: { grain: 5 }, train: { grain: 40, gold: 5 }, max: (L) => (L >= 10 ? 3 : L >= 5 ? 2 : 1) };
// Explore trips: a scout flies out over ground you've never seen, further than other birds can go, and clears the fog. It can
// follow joined-up waystations first: how far it can go, the cost and the wide clearing all count from the last one.
// How far depends on the nest's range upgrades: see NEST_UPS.
export const EXPLORE = {
  trip: (m) => ({ grain: 5 * Math.max(2, Math.ceil(m / 1609.344)) }), // 5 grain a mile
  pathR: 805, spotR: 1609, // metres of fog cleared either side of the way there, and round the spot
  wide: (sight) => 1 + (sight - 1) / 2, // sight upgrades widen that too, by half as much (place look-ups only reach 2.5 km)
};
// Upgrades bought at a nest's buildings, for that nest. Each building (at) has its own lines, each bought in order, and each
// building level from 2 opens the next one in every line. values: with none, one, two... bought. key: where the nest keeps its count.
export const NEST_UPS = {
  range: { at: 'lookout', key: 'scoutRange', values: [5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 10], // miles an explore trip can go past its nest or the last stop
    names: ['Trail maps', 'Light packs', 'Long haul', 'Tail winds', 'Star charts', 'Night flying', 'Weather sense', 'High flyers', 'World travellers'] },
  speed: { at: 'lookout', key: 'scoutSpeed', values: [3, 3.3, 3.6, 4, 4.3, 4.6, 5, 5.3, 5.6, 6], // times as fast as other birds
    names: ['Quick starts', 'Sleek feathers', 'Strong wings', 'Swift turns', 'Wind riders', 'Storm chasers', 'Falcon training', 'Racing hearts', 'Lightning wings'] },
  sight: { at: 'lookout', key: 'scoutSight', values: [1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.85, 2], // times as far as an ordinary scout sees
    names: ['Sharp eyes', 'Spyglasses', 'Wide glances', 'Head for heights', 'Clear skies', 'Field notes', 'Hawk eyes', 'Telescopes', 'All-seeing eyes'] },
  cheap: { at: 'roost', key: 'upCheap', values: [{ grain: 20, wood: 15 }, { grain: 19, wood: 14 }, { grain: 18, wood: 13 }, { grain: 17, wood: 13 }, { grain: 16, wood: 12 }, { grain: 15, wood: 11 }, { grain: 14, wood: 10 }, { grain: 12, wood: 9 }, { grain: 11, wood: 8 }, { grain: 10, wood: 7 }], // what a new bird costs
    names: ['Egg baskets', 'Warm straw', 'Seed savers', 'Busy broods', 'Good neighbours', 'Thrifty feeders', 'Nursery', 'Big hatch', 'Golden eggs'] },
  room: { at: 'roost', key: 'upRoom', values: [0, 1, 2, 3, 4, 6, 8, 10, 12, 15], // room for this many more birds
    names: ['Extra perches', 'Spare twigs', 'Second branch', 'Cosy corners', 'Loft space', 'Double decks', 'Treetop rooms', 'Great hollow', 'Bird palace'] },
  flight: { at: 'perch', key: 'upFlight', values: [1, 1.03, 1.06, 1.1, 1.13, 1.16, 1.2, 1.23, 1.26, 1.3], // times as fast, to and from this nest
    names: ['Wing stretches', 'Morning laps', 'Formation flying', 'Smooth gliding', 'Swift wings', 'Slipstreams', 'Sky drills', 'Race training', 'Sonic swoop'] },
  afar: { at: 'perch', key: 'upAfar', values: [0, 0.02, 0.04, 0.05, 0.07, 0.08, 0.1, 0.12, 0.13, 0.15], // added to the badge's share of strength in attacks from afar
    names: ['Map reading', 'Route practice', 'Steady nerves', 'Long watches', 'Signal calls', 'Night raids', 'Far strikes', 'Veteran wings', 'Distant thunder'] },
  loads: { at: 'storehouse', key: 'upLoads', values: [50, 55, 60, 65, 70, 75, 80, 85, 90, 100], // what each convoy bird carries
    names: ['Bigger baskets', 'Strong straps', 'Rope slings', 'Packed tight', 'Shared loads', 'Canvas sacks', 'Sturdy crates', 'Heavy lifters', 'Cargo kings'] },
  storage: { at: 'storehouse', key: 'upStorage', values: [0, 200, 400, 600, 800, 1000, 1200, 1400, 1700, 2000], // room for this much more of each resource
    names: ['Tidy shelves', 'Extra barrels', 'Stone cellar', 'Tall stacks', 'Dry loft', 'Second shed', 'Deep vaults', 'Great barn', 'Endless pantry'] },
  trips: { at: 'signal', key: 'upTrips', values: [0, 0.04, 0.07, 0.1, 0.13, 0.16, 0.2, 0.23, 0.26, 0.3], // share off how long expeditions take
    names: ['Early starts', 'Good maps', 'Rest stops', 'Fair winds', 'Short cuts', 'Seasoned guides', 'Jet streams', 'Old flyways', 'Globe trotters'] },
  luck: { at: 'signal', key: 'upLuck', values: [1, 1.05, 1.1, 1.15, 1.2, 1.25, 1.3, 1.35, 1.4, 1.5], // times the chance of a keepsake (see outcome in expeditions.js); never diamonds
    names: ['Keen eyes', 'Local tips', 'Treasure maps', 'Shiny things', 'Curious beaks', 'Lucky feathers', 'Hidden nooks', 'Magpie sense', 'Fortune flock'] },
};
const GEMS = [3, 6, 10, 16, 24, 34, 46, 60, 80]; // diamonds are what really holds these back: a reason to fight over diamond mines
export const nestUpCost = (r) => ({ wood: 60 * r, grain: 80 * r, gold: 5 * r, diamonds: GEMS[r - 1] }); // the r-th in any line, from 1
export const upRank = (n, line) => Math.min(NEST_UPS[line].names.length, n?.[NEST_UPS[line].key] || 0);
export const upStat = (n, line) => NEST_UPS[line].values[upRank(n, line)];
// Your total bird cap: all your nests added up.
export function birdCap(p) { return (p.nests || []).reduce((a, n) => a + nestCap(n), 0); }
// How hard birds from a nest fight (its Training Perch).
export function nestStrength(n) { return 1 + 0.15 * ((n?.buildings?.perch || 1) - 1); }
// Birds out at outposts fight at the strength of your best Training Perch.
export function birdStrength(p) {
  if (p?.card) return p.str || 1;   // another player's public card
  return Math.max(1, ...(p?.nests || []).map(nestStrength));
}
// The share of your resources a nest's Storehouse keeps safe when that nest is raided.
export function protectedShare(n) {
  return Math.min(0.8, 0.3 + 0.1 * (n?.buildings?.storehouse || 1));
}
// How much wood, grain and stone you can hold: every nest's Storehouse adds to it, and so does your camp's Backpack.
export function storageCap(p) { return (p?.nests || []).reduce((a, n) => a + (n.camp ? CAMP_KIT.pack.store * kitLevel(n, 'pack') : 600 + 400 * (n.buildings?.storehouse || 1) + upStat(n, 'storage')), 0); }
// Extra warning of attacks from your best Lookout Tower: 10 minutes a level above 1.
// How far you can see from a nest's Lookout Tower: 600 m at level 1, up to 2.4 km at level 10.
export const lookoutView = (level) => 400 + 200 * Math.max(1, level || 1);
export function lookoutMinutes(p) { return 10 * (Math.max(1, ...(p?.nests || []).map((n) => n.buildings?.lookout || 1)) - 1); }
export const homeBirds = (p) => (p.nests || []).reduce((a, n) => a + (n.birds || 0), 0);

// Travel time on a curve: short hops take minutes, 10 miles about an hour.
export function travelMinutes(metres) {
  const miles = metres / MILE;
  return Math.max(1, 7.5 * Math.pow(miles, 0.9));
}

// Mines pay more the farther they are from your nearest nest.
export function mineRatePerHour(metresFromNearestNest, res = 'wood') {
  const miles = metresFromNearestNest / MILE;
  return Math.min(80, 6 + 12 * miles) * (RES_RATE[res] ?? 1);
}
export function rateText(r) { return r >= 1 ? String(Math.round(r)) : r.toFixed(r > 0 && r < 0.1 ? 2 : 1); }

// A fight: totals of strength, the bigger one wins.
// clarity 0..1: how clear the win is (twice the loser's strength or more = 1).
export function fight(attack, defence) {
  const aWins = attack > defence;
  const W = Math.max(attack, defence), L = Math.max(0.0001, Math.min(attack, defence));
  const r = W / L;
  const clarity = Math.max(0, Math.min(1, r - 1));
  return {
    attackerWins: aWins,
    ratio: r,
    clarity,
    winnerLossShare: Math.min(0.6, 0.5 / r),
    loserLossShare: Math.min(1, 0.6 + 0.2 * r),
    lootShare: 0.15 + 0.85 * clarity,
  };
}

// A flock several players sent birds to, by: { player: birds }. How the k that are left split between them, each in line with
// what they sent. The one leading it always has at least one, as long as there's any left.
export function shareOut(by, k, lead) {
  const ids = Object.keys(by), total = ids.reduce((a, id) => a + by[id], 0); k = Math.max(0, Math.min(total, k));
  const out = Object.fromEntries(ids.map((id) => [id, Math.floor((by[id] * k) / (total || 1))])), over = (id) => (by[id] * k) / (total || 1) - out[id];
  let left = k - ids.reduce((a, id) => a + out[id], 0);
  for (const id of [...ids].sort((a, b) => over(b) - over(a) || (a < b ? -1 : 1))) if (left > 0 && out[id] < by[id]) { out[id]++; left--; }
  if (k > 0 && by[lead] > 0 && !out[lead]) { out[ids.reduce((a, id) => (out[id] > out[a] ? id : a), ids[0])]--; out[lead] = 1; }
  return out;
}
export function lose(count, share) {
  return Math.min(count, Math.ceil(count * share - 0.0001));
}

// Pigeons: how many hold an untouched outpost, seeded from its id so everyone sees the same.
export function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function seeded(seed) {
  let s = seed || 1;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}
export function defaultPigeons(id) {
  return 2 + (hash(id) % 3); // 2 to 4
}

// Each defence post nearby adds this much defence, worth this many birds.
export const COVER_BONUS = 3;

export const PIGEON = {
  checkEveryHours: 12,  // pigeons may try to retake an outpost this often
  graceHours: 24,       // topped up within this long: pigeons leave it alone
  takenDays: 3,         // pigeons leave a newly taken outpost alone for this long
  attackMin: 2, attackMax: 6,
  strength: 0.5,        // a pigeon fights at half the strength of a team bird
  warnMinutes: 30,      // you see an attack coming this long before it lands
  peaceMinutes: 20, peaceSpread: 10, // attacks that came due while you were away land this long after you're back, spread over the next few minutes
  easyWin: 2,           // defend with this many times their strength and you lose no birds
  hold: 4, holdDefence: 2, // birds that always beat the biggest pigeon attack
  scarecrowSlow: 2,     // a scarecrow makes pigeons attack this many times less often
};
export const TRICKLE = { floor: 3, everyHours: 24 };

export function distance(a, b) {
  const R = 6371000, toR = Math.PI / 180;
  const dLat = (b.lat - a.lat) * toR, dLng = (b.lng - a.lng) * toR;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * toR) * Math.cos(b.lat * toR) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

export function nearestNest(p, point) {
  let best = null, bd = Infinity;
  for (const n of p.nests || []) { const d = distance(n, point); if (d < bd) { bd = d; best = n; } }
  return { nest: best, metres: bd };
}

export function canAfford(res, cost) {
  return Object.entries(cost).every(([k, v]) => (res[k] || 0) >= v);
}
export function pay(res, cost) {
  for (const [k, v] of Object.entries(cost)) res[k] = (res[k] || 0) - v;
}
export function costText(cost) {
  return Object.entries(cost).filter(([, v]) => v > 0).map(([k, v]) => `${v} ${v === 1 && k === 'diamonds' ? 'diamond' : k}`).join(', ');
}

// Your player level (from XP) unlocks nest upgrades: nest level N needs player level 2 x (N - 1).
// What reaching each player level gives you. Rewards can take you past your storage limit.
export function levelReward(L) {
  const r = { wood: 100 * L, grain: 100 * L, stone: 60 * L, gold: 5 * L, feathers: 5 + L };
  if (L % 5 === 0) { r.diamonds = L / 5; r.feathers += 10; }   // bigger milestones every 5 levels
  return r;
}
// The player level needed to own this many nests: a 2nd at level 8 (it opens in turn, like other new
// features: see unlocks.js), a 3rd at 12, then one more every 4 levels.
export const nestsUnlockLevel = (count) => (count <= 1 ? 1 : count === 2 ? 8 : count === 3 ? 12 : 16 + 4 * (count - 4));
export function levelForNest(n) { return n <= 1 ? 1 : 2 * (n - 1); }
