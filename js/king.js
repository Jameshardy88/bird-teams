// The Pigeon King: an invasion that all four teams fight together, over one long weekend. (Being built in stages. So far: the
// event's clock and the Rebel Roost. Only testers can start one, and only they can see it.)
//
// The Rebel Roost is each player's own small nest for the event. Birds sent there are kept in that player's save, sorted by the
// nest they came from, so they fight with everything that nest gives them, and nobody else sees them:
//   p.roosts = { [event id]: { lat, lng, name, end, birds: { [nest id]: how many } } }
// It can't be attacked, and nothing on the way shoots at birds going there.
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

export const makeKing = (id, at, name, t) => ({ id, lat: at.lat, lng: at.lng, name, start: t, test: true });
export const kingEnds = (k) => k.start + LASTS * H;
export const stageAt = (k, i) => k.start + (i < STAGES.length ? STAGES[i].at : LASTS) * H; // when a stage starts (or, after the last, the end)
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
