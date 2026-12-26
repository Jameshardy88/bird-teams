// The Pigeon King: an invasion that all four teams fight together, over one long weekend. (Being built in stages. So far: the
// event's clock, the Rebel Roost and the pigeon mobs. Only testers can start one, and only they can see it.)
//
// The Rebel Roost is each player's own small nest for the event. Birds sent there are kept in that player's save, sorted by the
// nest they came from, so they fight with everything that nest gives them, and nobody else sees them:
//   p.roosts = { [event id]: { lat, lng, name, end, birds: { [nest id]: how many } } }
// It can't be attacked, and nothing on the way shoots at birds going there.
import { fight, lose, hash } from './rules.js?v=282';
const H = 3600e3;
export const ROOST_GAP = 10000; // birds can fly the last 10 km to it without a waystation

// Hours from when the news breaks: 9 in the morning on a Wednesday.
export const STAGES = [
  { id: 'rumour', at: 0, name: 'The rumour', say: 'He is on his way. Send birds to the Roost, ready for the fight.' },
  { id: 'wave1', at: 57, name: 'First wave', say: 'The first pigeon mobs have landed.' },             // Friday 6 pm
  { id: 'wave2', at: 73, name: 'Second wave', say: 'More pigeon mobs have landed.' },                 // Saturday 10 am
  { id: 'wave3', at: 79, name: 'Third wave', say: 'The biggest, toughest pigeon mobs have landed.' }, // Saturday 4 pm
  { id: 'king', at: 97, name: 'The King', say: 'The Pigeon King himself is here.' },                  // Sunday 10 am at the latest
];
export const LASTS = 107; // he leaves on Sunday at 8 pm

// spots: the outposts mobs can land on, [{ id, name, lat, lng, res }]. players: how many are taking part.
export const makeKing = (id, at, name, t, spots = []) => ({ id, lat: at.lat, lng: at.lng, name, start: t, test: true, players: 1, spots, mobs: {}, waves: 0 });
export const kingEnds = (k) => k.start + LASTS * H;
// kingAt: he turned up early, as every mob had been cleared.
export const stageAt = (k, i) => (i === STAGES.length - 1 && k.kingAt ? k.kingAt : k.start + (i < STAGES.length ? STAGES[i].at : LASTS) * H); // when a stage starts (or, after the last, the end)
export const stageOf = (k, t) => { let i = 0; while (i < STAGES.length && stageAt(k, i + 1) <= t) i++; return i; }; // STAGES.length: it's over
// Testing: jump to the start of the next stage, by moving the whole event back in time.
export const skipStage = (k, t) => ({ ...k, start: k.start - (stageAt(k, stageOf(k, t) + 1) - t) });

export const roostSpot = (k) => ({ lat: k.lat, lng: k.lng, gap: ROOST_GAP }); // where birds fly to: gap is for the route finder
export const roostAt = (p, id) => Object.values(p.roosts?.[id]?.birds || {}).reduce((a, n) => a + n, 0);
export const roostBirds = (p, nestId) => Object.values(p.roosts || {}).reduce((a, r) => a + Object.entries(r.birds || {}).reduce((b, [id, n]) => b + (!nestId || id === nestId ? n : 0), 0), 0);
export function addRoost(p, k, nestId, n) {
  const r = p.roosts?.[k.id] || { lat: k.lat, lng: k.lng, name: k.name, birds: {} };
  p.roosts = { ...(p.roosts || {}), [k.id]: { ...r, end: kingEnds(k), birds: { ...r.birds, [nestId]: (r.birds[nestId] || 0) + n } } };
}
// Take birds out of the Roost: all of them, or one nest's. Gives back [[nest id, how many]].
export function takeRoost(p, id, nestId) {
  const r = p.roosts?.[id]; if (!r) return [];
  const out = Object.entries(r.birds).filter(([n, k]) => k > 0 && (!nestId || n === nestId)), birds = Object.fromEntries(Object.entries(r.birds).filter(([n]) => nestId && n !== nestId));
  p.roosts = { ...p.roosts }; if (Object.values(birds).some((n) => n > 0)) p.roosts[id] = { ...r, birds }; else delete p.roosts[id];
  return out;
}

// ---------- pigeon mobs ----------
// A mob sits on top of an outpost: whoever holds the place keeps it, with its birds and what it earns. Mobs are fought ten
// pigeons at a time, by squads of up to ten birds, so a big flock can't flatten one in a single go.
export const MOB = {
  range: 5000,                 // how far from the Roost they land
  group: 10, squad: 10, squads: 3, // pigeons in a fight, birds in a squad, and squads one player can have out at once
  strength: [0.6, 0.8, 0.95],  // how hard one pigeon fights, wave by wave, next to a bird with no training
  groups: [2, 5, 8],           // tens of pigeons in each wave for one player...
  crowd: 0.85,                 // ...and for more, times players to this power
  each: [1, 2, 3], eachMax: 6, // tens of pigeons in one mob
  lost: 0.1,                   // of the birds beaten in a fight, how many are lost. The rest are bruised
  restHours: 1,                // how long bruised birds need
  gold: [1, 1.5, 2],           // for each pigeon beaten
};
export const wavesBy = (i) => Math.min(3, Math.max(0, i)); // how many waves have landed by stage i
export const mobsLeft = (k) => Object.values(k.mobs || {}).filter((m) => m.left > 0).sort((a, b) => a.wave - b.wave || b.left - a.left);
// Land one wave. The places come from the event's own id, so they'd be the same on every phone. Empty places go first.
export function landWave(k, w) {
  const n = Math.max(1, k.players || 1), wild = (s) => s.id.startsWith('grid-');
  let groups = Math.round(MOB.groups[w] * n ** MOB.crowd);
  const free = k.spots.filter((s) => !(k.mobs[s.id]?.left > 0)).sort((a, b) => !!k.mobs[a.id] - !!k.mobs[b.id] || wild(a) - wild(b) || hash(k.id + a.id) - hash(k.id + b.id)), mobs = { ...k.mobs };
  const each = Math.max(Math.min(MOB.eachMax, MOB.each[w] + Math.floor(n / 10)), Math.ceil(groups / (free.length || 1))); // too few places: bigger mobs
  for (const s of free) { if (groups < 1) break; const g = Math.min(each, groups); groups -= g; mobs[s.id] = { ...s, wave: w, size: g * MOB.group, left: g * MOB.group }; }
  if (groups > 0) { const on = Object.keys(mobs).filter((id) => mobs[id].left > 0).sort(); for (let i = 0; groups > 0; i++, groups--) { const id = on[i % on.length], m = mobs[id]; mobs[id] = { ...m, size: m.size + MOB.group, left: m.left + MOB.group }; } } // every place is taken: they join the mobs already there
  return { ...k, mobs, waves: w + 1 };
}
// One squad against the next ten. hurt: birds beaten, some lost and the rest bruised.
export const mobPower = (m) => Math.min(MOB.group, m.left) * MOB.strength[m.wave];
export function fightMob(m, count, str, rnd = Math.random) {
  const group = Math.min(MOB.group, m.left), r = fight(count * str, mobPower(m)), hurt = lose(count, r.attackerWins ? r.winnerLossShare : r.loserLossShare);
  const x = hurt * MOB.lost, lost = Math.min(hurt, Math.floor(x) + (rnd() < x % 1 ? 1 : 0)); // a part of a bird is a chance of one
  return { won: r.attackerWins, kill: r.attackerWins ? group : Math.min(group, lose(group, r.winnerLossShare)), lost, bruised: hurt - lost };
}
// Bruised birds: p.hurt = [{ nest, n, until, king }]. king: the event whose Roost they're resting at, or none if they're at their nest.
export const hurtBirds = (p, test = () => true) => (p.hurt || []).reduce((a, h) => a + (test(h) ? h.n : 0), 0);
