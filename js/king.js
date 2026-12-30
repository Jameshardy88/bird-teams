// The Pigeon King: an invasion that all four teams fight together, over one long weekend. (Being built in stages. So far: the
// event's clock, the Rebel Roost, the pigeon mobs, and the King with his Royal Guards. Only testers can start one, and only they can see it.)
//
// The Rebel Roost is each player's own small nest for the event. Birds sent there are kept in that player's save, sorted by the
// nest they came from, so they fight with everything that nest gives them, and nobody else sees them:
//   p.roosts = { [event id]: { lat, lng, name, end, birds: { [nest id]: how many } } }
// It can't be attacked, and nothing on the way shoots at birds going there.
import { fight, lose, hash, distance } from './rules.js?v=329';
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
export const kingEnds = (k) => (k.beaten ? k.beaten : k.start + LASTS * H); // beaten: when he was chased off
// kingAt: he turned up early, as every mob had been cleared.
export const stageAt = (k, i) => (i === STAGES.length - 1 && k.kingAt ? k.kingAt : k.start + (i < STAGES.length ? STAGES[i].at : LASTS) * H); // when a stage starts (or, after the last, the end)
// The truce: from the first wave until he's gone, no team can attack another anywhere the mobs land. Pigeons are still fair game,
// and so are places nobody holds. at: a spot. t: when birds would land there.
export const truced = (k, at, t) => !k.beaten && t >= stageAt(k, 1) && t < kingEnds(k) && distance(k, at) <= MOB.range;
// Beat him and pigeons leave the area alone for a week: everywhere in the event's square, and anywhere the mobs could land.
// Pretend events only give an hour, so testers' own games go back to normal.
export const CALM = { hours: 7 * 24, testHours: 1 };
export const calmEnds = (k) => (k?.beaten ? k.beaten + (k.test ? CALM.testHours : CALM.hours) * H : 0);
export const calmed = (k, at, t) => !!k?.beaten && t >= k.beaten && t < calmEnds(k) && inCalm(k, at);
export const inCalm = (k, at) => (k.sq || kingSq(k.lat, k.lng)) === kingSq(at.lat, at.lng) || distance(k, at) <= MOB.range;
export const stageOf = (k, t) => { if (k.beaten && k.beaten <= t) return STAGES.length; let i = 0; while (i < STAGES.length && stageAt(k, i + 1) <= t) i++; return i; }; // STAGES.length: it's over
// Testing: jump to the start of the next stage, by moving the whole event back in time.
export const skipStage = (k, t) => ({ ...k, start: k.start - (stageAt(k, stageOf(k, t) + 1) - t) });

export const roostSpot = (k) => ({ lat: k.lat, lng: k.lng, gap: ROOST_GAP }); // where birds fly to: gap is for the route finder
export const roostAt = (p, id) => Object.values(p.roosts?.[id]?.birds || {}).reduce((a, n) => a + n, 0);
// Birds freed from cages (kingtown.js) are kept with the rest, under this pretend nest. They aren't yours, so they're left out of your own totals.
export const FREED = 'freed', FREED_STR = 1.2; // and how hard they fight
export const roostBirds = (p, nestId) => Object.values(p.roosts || {}).reduce((a, r) => a + Object.entries(r.birds || {}).reduce((b, [id, n]) => b + (id !== FREED && (!nestId || id === nestId) ? n : 0), 0), 0);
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
  group: 10, squad: 10, squads: 3, // pigeons in a fight, birds in a squad, and squads one player can have out at once from afar (at the event there's no limit)
  strength: [0.6, 0.8, 0.95],  // how hard one pigeon fights, wave by wave, next to a bird with no training
  groups: [2, 5, 8],           // tens of pigeons in each wave for one player...
  least: [4, 6, 8],            // ...but always about this many mobs, however few are playing: smaller ones if need be
  crowd: 0.85,                 // ...and for more, times players to this power
  each: [1, 2, 3], eachMax: 6, // tens of pigeons in one mob
  lost: 0.1,                   // of the birds beaten in a fight, how many are lost. The rest are bruised
  restHours: 1,                // how long bruised birds need
  gold: [1, 1.5, 2],           // for each pigeon beaten
};
// From the second wave on, some mobs are out of the ordinary. power: how hard they fight next to a plain mob of the same wave.
// bruise: how many more of your birds get bruised (no more are lost). pay: gold and effort for each one beaten.
export const SORTS = {
  fast: { name: 'Speedy pigeons', power: 1, bruise: 1.6, pay: 1.25, say: 'They dart about, so more of your birds get bruised. No more are lost than usual.' },
  armour: { name: 'Armoured pigeons', power: 1.3, bruise: 1, pay: 1.5, say: 'Their helmets and shields make them tougher. Bring trained birds, or wear them down a few at a time.' },
};
// j: which mob of the wave it is. One in three of the second wave and every other one of the third, taking turns.
const sortFor = (k, w, j) => { const n = w === 1 && j % 3 === 1 ? (j - 1) / 3 : w === 2 && j % 2 === 0 ? j / 2 : -1; return n < 0 ? null : (n + (hash(k.id + 'sort') > hash(k.id + 'tros') ? 1 : 0)) % 2 ? 'fast' : 'armour'; };
export const wavesBy = (i) => Math.min(3, Math.max(0, i)); // how many waves have landed by stage i
export const mobsLeft = (k) => Object.values(k.mobs || {}).filter((m) => m.left > 0 && !m.guard).sort((a, b) => a.wave - b.wave || b.left - a.left);
// Land one wave. The places come from the event's own id, so they'd be the same on every phone. Empty places go first.
export function landWave(k, w) {
  const n = Math.max(1, k.players || 1), wild = (s) => s.id.startsWith('grid-');
  let groups = Math.max(MOB.least[w], Math.round(MOB.groups[w] * n ** MOB.crowd));
  const kept = guardSpots(k), roomy = k.spots.length >= 24, free = k.spots.filter((s) => !(k.mobs[s.id]?.left > 0) && !kept.includes(s) && !(roomy && k.cageAt?.includes(s.id))).sort((a, b) => !!k.mobs[a.id] - !!k.mobs[b.id] || wild(a) - wild(b) || hash(k.id + a.id) - hash(k.id + b.id)), mobs = { ...k.mobs };
  const each = Math.max(Math.min(MOB.eachMax, MOB.each[w] + Math.floor(n / 10), Math.max(1, Math.round(groups / MOB.least[w]))), Math.min(MOB.eachMax * 2, Math.ceil(groups / (free.length || 1)))); // too few places: bigger mobs
  const weak = k.works?.scare?.done ? { weak: 1 } : {}, works = { ...k.works }; if (weak.weak) delete works.scare; // scarecrows last for one wave (kingtown.js)
  let j = 0;
  for (const s of free) { if (groups < 1) break; const g = Math.min(each, groups), sort = sortFor(k, w, j++); groups -= g; mobs[s.id] = { ...s, wave: w, size: g * MOB.group, left: g * MOB.group, ...(sort ? { sort } : {}), ...weak }; }
  if (groups > 0) { const on = Object.keys(mobs).filter((id) => mobs[id].left > 0 && !mobs[id].guard).sort(); for (let i = 0; on.length && groups > 0; i++, groups--) { const id = on[i % on.length], m = mobs[id]; mobs[id] = { ...m, size: m.size + MOB.group, left: m.left + MOB.group }; } } // every place is taken: they join the mobs already there
  // His Royal Guards come with the last wave. They're a choice: nobody has to beat them for the King to appear.
  if (w === 2) for (const s of kept) mobs[s.id] = { ...s, wave: w, guard: 1, size: KING.guardSize, left: KING.guardSize, ...weak };
  return { ...k, mobs, waves: w + 1, cageAt: [...(k.cageAt || []), ...cageSpots(k, mobs, kept)], ...(k.works ? { works } : {}) };
}
// Three cages of birds (kingtown.js) turn up with each wave, at quiet outposts among those nearest the Roost.
const CAGES = { perWave: 3, close: 18 };
function cageSpots(k, mobs, kept) {
  return k.spots.filter((s) => !k.cageAt?.includes(s.id) && !kept.includes(s)).sort((a, b) => distance(k, a) - distance(k, b)).slice(0, CAGES.close)
    .sort((a, b) => (mobs[a.id]?.left > 0) - (mobs[b.id]?.left > 0) || hash(k.id + 'cage' + a.id) - hash(k.id + 'cage' + b.id)).slice(0, CAGES.perWave).map((s) => s.id);
}
// One squad against the next ten. hurt: birds beaten, some lost and the rest bruised.
// The spots kept free for his guards all along, so a crowd of mobs can't leave them nowhere to stand.
export const guardSpots = (k) => k.spots.slice().sort((a, b) => hash(k.id + 'guard' + a.id) - hash(k.id + 'guard' + b.id)).slice(0, Math.min(KING.guards, Math.floor(k.spots.length / 3)));
export const WEAK = 0.9; // how hard they fight after flying past scarecrows
export const mobPower = (m) => (m.boss ? KING.power : m.cage ? m.left * 4 : (m.weak ? WEAK : 1) * Math.min(MOB.group, m.left) * (m.guard ? KING.guardStrength : MOB.strength[m.wave] * (SORTS[m.sort]?.power || 1)));
export function fightMob(m, count, str, rnd = Math.random, tough = 0) { // tough: from a Royal Bird leading them
  const group = Math.min(MOB.group, m.left), r = fight(count * str, mobPower(m)), beaten = lose(count, r.attackerWins ? r.winnerLossShare : r.loserLossShare) * (1 - tough), hurt = Math.floor(beaten) + (rnd() < beaten % 1 ? 1 : 0);
  const worse = Math.min(count, Math.round(hurt * (SORTS[m.sort]?.bruise || 1)));
  const x = hurt * MOB.lost, lost = Math.min(hurt, Math.floor(x) + (rnd() < x % 1 ? 1 : 0)); // a part of a bird is a chance of one
  return { won: r.attackerWins, kill: m.boss ? Math.min(m.left, KING.most, Math.max(1, Math.round((MOB.group * count * str) / KING.power))) : r.attackerWins ? group : Math.min(group, lose(group, r.winnerLossShare)), lost, bruised: worse - lost };
}
// Bruised birds: p.hurt = [{ nest, n, until, king }]. king: the event whose Roost they're resting at, or none if they're at their nest.
export const hurtBirds = (p, test = () => true) => (p.hurt || []).reduce((a, h) => a + (h.nest !== FREED && test(h) ? h.n : 0), 0);

// ---------- the King himself ----------
export const KING = {
  health: 100,        // for one player, and more for a crowd in the same way as the mobs
  perMob: 0.1, perMobMax: 0.5, // extra health for each mob still sitting there when he arrives, up to half as much again
  perLevel: 0.05,     // and for each level he has gained
  power: 12,          // how hard he fights a squad: 12 untrained birds' worth. A squad as strong as that does 10 damage
  most: 25,           // the most damage one squad can do
  flees: [2 / 3, 1 / 3], // he flies to a new spot when his health drops past each of these
  guards: 3, guardSize: 20, guardStrength: 1.9, // each guard mob, and how hard one guard fights: only well-trained birds can win
  guardHurts: 0.08,   // each guard mob beaten takes this much off his health
  pay: { win: { gold: 100, each: 150, diamonds: 5 }, lose: { gold: 25, each: 40 }, top: 300 }, // gold and wood, grain and stone, plus 1 for each point of effort up to top
};
const perch = (k, not) => { const o = k.spots.filter((s) => s.id !== not && !s.id.startsWith('grid-')), l = o.length ? o : k.spots; return l.slice().sort((a, b) => hash(k.id + 'king' + a.id) - hash(k.id + 'king' + b.id)); };
// lvl: his level, from the flocks that got through to him (skyraid.js).
export function crownKing(k, lvl = 0) {
  const max = Math.round(KING.health * Math.max(1, k.players || 1) ** MOB.crowd * (1 + Math.min(KING.perMobMax, mobsLeft(k).length * KING.perMob)) * (1 + lvl * KING.perLevel)), guards = Object.values(k.mobs).filter((m) => m.guard && m.left <= 0).length;
  k.boss = { max, hp: Math.max(1, Math.round(max * (1 - guards * KING.guardHurts))), moved: 0, spot: perch(k)[0], ...(lvl ? { lvl } : {}) };
}
// Take some health off him. He may fly off to another spot (fled), or be beaten for good (won).
export function hitKing(k, n, t) {
  const b = k.boss; if (!b || b.hp <= 0) return {};
  b.hp = Math.max(0, b.hp - n);
  if (b.hp <= 0) { k.beaten = t; return { won: true }; }
  const due = KING.flees.filter((x) => b.hp <= b.max * x).length; if (due <= b.moved) return {};
  b.moved = due; const all = perch(k, b.spot.id); b.spot = all[due % all.length] || b.spot; return { fled: true };
}
// He's fought through the same pages as a mob, under the id 'king'.
export const foeOf = (k, id) => (id !== 'king' ? k?.mobs?.[id] : k?.boss?.hp > 0 ? { ...k.boss.spot, id: 'king', boss: 1, wave: 2, left: k.boss.hp, size: k.boss.max } : null);
export const guardsLeft = (k) => Object.values(k.mobs || {}).filter((m) => m.guard && m.left > 0);
// ---------- one event for everyone ----------
// A shared event is a single record that everyone's phones read and change, kept by county-sized square (store.js). What you
// did in it is kept in your own save: p.kings = { [event id]: { sq, end, said, did, over } }. In the record itself, who lists
// everyone who has joined in: { [player id]: { n: name, t: team, e: effort, b: birds they have at the Roost } }.
const SQ_LAT = 0.45, SQ_LNG = 0.72; // about 50 km each way in Britain
export const kingSq = (lat, lng) => `${Math.floor(lat / SQ_LAT)}_${Math.floor(lng / SQ_LNG)}`;
export const squaresRound = (at) => { const out = []; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) out.push(kingSq(at.lat + y * SQ_LAT, at.lng + x * SQ_LNG)); return out; };
export const helpers = (k) => Object.entries(k.who || {}).map(([id, w]) => ({ id, ...w })).sort((a, b) => b.e - a.e);
export const joinKing = (k, p, effort = 0) => { const w = k.who?.[p.id]; k.who = { ...k.who, [p.id]: { ...w, n: p.name, t: p.team, e: Math.round((w?.e || 0) + effort) } }; };
// How many birds someone has at the Roost now. Returns false when that's already what it says.
export const countKing = (k, p, n) => { if (!n && !k.who?.[p.id] || (k.who?.[p.id]?.b || 0) === n) return false; joinKing(k, p); k.who[p.id].b = n; return true; };
// What's due by now: waves landing, and the King turning up. Gives back a changed copy, or null if nothing is due. Every phone
// works it out the same way, so it doesn't matter whose gets there first.
export function advance(k, t, lvl = 0) {
  if (!k.spots?.length || (k.beaten && k.beaten <= t)) return null;
  let i = stageOf(k, t), c = null;
  if (i >= STAGES.length) return null; // too late to matter
  const edit = () => (c ||= { ...structuredClone(k), players: Math.max(k.players || 1, helpers(k).length) });
  while ((c || k).waves < wavesBy(i)) c = landWave(edit(), (c || k).waves);
  if (i === STAGES.length - 2 && !mobsLeft(c || k).length) { edit().kingAt = t; i++; } // every mob beaten: he can't stay away any longer
  if (i === STAGES.length - 1 && !(c || k).boss) crownKing(edit(), lvl);
  return c;
}
// A squad strikes. Changes k, and gives back what happened, or null if there was nobody left to fight.
export function strike(k, id, f, t) {
  const m = foeOf(k, id); if (!(m?.left > 0) || stageOf(k, t) >= STAGES.length) return null;
  const r = fightMob(m, f.count, f.str, Math.random, f.tough); let hit = {};
  if (m.boss) hit = hitKing(k, r.kill, t); else { m.left = Math.max(0, m.left - r.kill); if (m.guard && !m.left && k.boss) hit = hitKing(k, k.boss.max * KING.guardHurts, t); } // a squad already on its way when he moves follows him
  return { m, r, hit, effort: m.guard ? r.kill * 3 : Math.round(r.kill * (SORTS[m.sort]?.pay || 1)) };
}
// ---------- the timetable ----------
// Events start by themselves every second Wednesday at 9 in the morning, British time, the same day the King's shop changes its
// stock. There's no server to do it, so the first phone in a square that opens the game after that sets the event up for everyone.
export const KING_AREAS = ['116_-1']; // squares (kingSq) where events are switched on for all players, or 'all' for everywhere. Empty: testers' events only. 116_-1: the trial, around Huntingdonshire
export const KING_FROM = Date.UTC(2027, 0, 6, 9); // the first event that may start by itself, so switching a square on doesn't bring one in halfway through
// Events that have to be at a certain town, whoever is playing where: { [event id]: { town, lat, lng } }. The trial is in St Ives.
export const KING_TOWNS = { 'king-116_-1-r26': { town: 'St Ives', lat: 52.32391, lng: -0.0742 } };
export const kingOn = (sq) => KING_AREAS === 'all' || KING_AREAS.includes(sq);
const EVERY = 14 * 24 * H, FIRST = Date.UTC(2026, 0, 7, 9);
const britishHour = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: 'numeric', hourCycle: 'h23' });
export const roundStart = (n) => { const t = FIRST + n * EVERY; return t - (Number(britishHour.format(t)) - 9) * H; }; // an hour earlier in summer
export const roundOf = (t) => { let n = Math.floor((t - FIRST) / EVERY); if (roundStart(n + 1) <= t) n++; return n; }; // which event is on now, or was last
export const nextStart = (t) => roundStart(roundOf(t) + 1);
export const roundId = (sq, n) => `king-${sq}-r${n}`;
export const LATEST = STAGES[STAGES.length - 1].at; // hours in: after this it's too late to set one up
// Who's active: each phone leaves a mark by the town nearest its first nest, under a random name, so it says a player is near that
// town and not who. marks: [{ town, lat, lng, at }]. Somewhere with at least half as many players as the busiest town may be picked, so it moves about.
export const ACTIVE_DAYS = 14;
export function pickTown(marks, seed, t) {
  const by = new Map();
  for (const m of marks) if (m?.town && t - m.at < ACTIVE_DAYS * 24 * H) { const x = by.get(m.town) || { town: m.town, lat: m.lat, lng: m.lng, n: 0 }; x.n++; by.set(m.town, x); }
  const all = [...by.values()], most = Math.max(0, ...all.map((x) => x.n));
  return all.filter((x) => x.n >= most / 2).sort((a, b) => hash(seed + a.town) - hash(seed + b.town))[0] || null;
}
// Outposts for the mobs, spread out so there's walking between them: [{ id, name, lat, lng, res }].
export function pickSpots(places, at, seed, most = 40) {
  const out = [], list = places.filter((s) => distance(s, at) <= MOB.range).sort((a, b) => a.id.startsWith('grid-') - b.id.startsWith('grid-') || hash(seed + a.id) - hash(seed + b.id));
  for (const gap of [400, 200, 60]) for (const s of list) { if (out.length >= most) return out; if (!out.some((q) => distance(q, s) < gap)) out.push({ id: s.id, name: s.name || 'Outpost', lat: s.lat, lng: s.lng, res: s.res || 'grain' }); }
  return out;
}
// The statue for your nests, better the more Kings you've helped to beat, from near or far. Kept as the count: p.stats.kings
// (and p.kingsTest for pretend events).
export const STATUES = [{ name: 'Stone', at: 1 }, { name: 'Bronze', at: 5 }, { name: 'Silver', at: 15 }, { name: 'Gold', at: 40 }, { name: 'Diamond', at: 100 }];
export const kingsBeaten = (p) => (p?.stats?.kings || 0) + (p?.kingsTest || 0);
export const statueTier = (p) => STATUES.filter((s) => kingsBeaten(p) >= s.at).length; // 0 for none yet
export const effortOf = (k) => k.did?.effort || 0;
export function kingPay(k) {
  const e = Math.min(KING.pay.top, Math.round(effortOf(k) + (k.did?.aid || 0))); // aid: given to the Roost's upgrades
  if (!e) return null; // did nothing, so nothing to pay
  const r = k.beaten ? KING.pay.win : KING.pay.lose, n = r.each + e;
  return { gold: r.gold + e, wood: n, grain: n, stone: n, ...(r.diamonds ? { diamonds: r.diamonds } : {}) };
}
