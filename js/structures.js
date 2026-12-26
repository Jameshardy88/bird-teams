// Things players build out in the world: territory banners, waystations, bird tables, watchtowers and great trees.
// They're kept in their own list (S.structs), each with its owner and team, so everyone can see and change them.
import { distance, dist } from './rules.js?v=291';

// Metres birds can fly from a nest (nest1: at level 1, nest: at level 10) and a waystation. Never lower these: people's routes would break.
export const REACH = { nest1: 2500, nest: 3500, waystation: 2000 };
const WAY_GAP = 1500; // metres between a team's waystations
const STRIKE = 2000; // metres that attacks from a rookery and signal fire strikes can go

const DAY = 24 * 3600e3, HOUR = 3600e3;

// brief: one plain sentence, shown first on the Build page. does: all the details, behind More.
export const STRUCTS = {
  banner: {
    name: 'Territory banner', cost: { wood: 60, stone: 20 }, max: Infinity,
    brief: 'Pushes your team\'s ground outwards for 3 days.',
    does: 'Pushes your team\'s ground outwards for 3 days, then it\'s gone. Plant it on your team\'s ground or just past the border, to shove a rival back or join two patches together. One per team within 500 m.',
  },
  waystation: {
    name: 'Waystation', cost: { wood: 150, grain: 60, stone: 60 }, max: Infinity,
    brief: 'A rest stop that lets your team\'s birds fly further and faster.',
    does: 'A resting stop for your whole team: your team\'s birds can reach anywhere within ' + dist(REACH.waystation) + ' of it, and rest there on long flights, flying 50% faster after each of the first 3 and 25% faster after each one from then on (up to 11 times as fast), with shorter rests too. Waystations chain outwards: one links up if its area reaches your range. One per team within ' + dist(WAY_GAP) + '. Fades if no birds rest there for two weeks; unused for a week, any teammate can take it down. Other teams only see it up close, and beating it knocks it out for 48 hours.',
  },
  secret: {
    name: 'Secret waystation', cost: {}, max: Infinity, // the price goes up with each one: see secretCost
    brief: 'Your own hidden rest stop. It lasts for good and can\'t be attacked.',
    does: 'Your own permanent resting stop. Your birds can reach anywhere within ' + dist(REACH.waystation) + ' of it, and it links up with your nests and other waystations like a normal one. Only you can see it or use it. It can\'t be attacked, never fades and has no upkeep, so it\'s good for routes you need to rely on while you\'re away. It gives no speed boost, and each one costs more than the last.',
  },
  table: {
    name: 'Bird table', cost: { wood: 60, grain: 40 }, max: Infinity,
    brief: 'You and everyone nearby find 3 times as many feathers and supplies for 3 hours.',
    does: 'Anyone who walks past gets some grain, every 10 minutes, whatever their team. Everyone within 500 m finds 3 times as many feathers and forage spots. When you walk out of its area, you find twice as many wherever you go for an hour. Lasts 3 hours, then it\'s gone. Only one bird table (from any team) within 250 m.',
  },
  tower: {
    name: 'Watchtower', cost: { wood: 150, stone: 100 }, birds: 3, max: Infinity,
    brief: 'Birds here attack enemy birds that fly past, and help against pigeons.',
    does: 'Needs 3 birds, who fly there from your nest: it starts working when they arrive. Your team\'s birds fly out and attack enemy birds passing within range, and thin out pigeon attacks nearby. While it has birds, your team can see who\'s holding what within its range. Upgrade it by walking past, up to level 5. One per team within 300 m, and none within 500 m of another team\'s watchtower.',
  },
  post: {
    name: 'Lookout post', cost: { wood: 100, stone: 60, gold: 5 }, max: Infinity,
    brief: 'Lets you look around this spot from anywhere.',
    does: 'Your own small lookout out in the world, handy near a far-off outpost. Tap Look out on it, from anywhere, for a bird\'s eye view of the area round it (300 m, up to 700 m at level 5). Only you can see or use it. Upkeep: 1 diamond a week, paid automatically (the first week is included). Unpaid, it stops working, and a week later it\'s taken down.',
  },
  ambush: {
    name: 'Ambush', cost: {}, max: Infinity,
    does: 'A hidden flock circling high in the clouds, ready to dive on enemy birds that pass within 150 m.',
  },
  rookery: {
    name: 'Rookery', cost: { wood: 200, grain: 120, stone: 80, gold: 10 }, max: Infinity,
    brief: 'A hidden base where your team gathers birds for a big attack.',
    does: 'A hidden staging ground for a big push. Anyone on your team can send birds here from anywhere, and from it you can strike anything within ' + dist(STRIKE) + '. Attacks gather for 15 minutes first, and the defenders are warned that an attack is coming somewhere nearby. You can let teammates lead the birds you send, so whoever is near a target can use them. Other teams can only find it with a scouting tower. It can\'t defend itself: if they find and attack it, 40 to 60% of the birds inside are lost and the rest fly home. One per team within 500 m.',
  },
  scout: {
    name: 'Scouting tower', cost: { wood: 120, stone: 80, gold: 5 }, birds: 2, max: Infinity,
    brief: 'Helps your team find other teams\' hidden rookeries.',
    does: 'Needs 2 birds, who fly there from your nest: it starts working when they arrive. Shows your team roughly where other teams\' hidden rookeries are, within 400 m of it. Walk close to one to reveal it for your whole team, so you can attack it. Holds up to 6 birds, and teammates can add theirs. Other teams can see and knock it down. One per team within 400 m.',
  },
  fire: {
    name: 'Signal fire', cost: { wood: 80, grain: 30, gold: 5 }, max: Infinity,
    brief: 'Plan an attack where your whole team lands at the same moment.',
    does: 'Plan a team strike: light it, pick an enemy outpost or building within ' + dist(STRIKE) + ' and a time. Your whole team is told, and every bird that joins is timed to land at the same moment, fighting 25% harder. Other teams can see it and put it out, which calls the strike off. It burns out half an hour after the strike, or after a day if never used. One per team within 300 m.',
  },
  tree: {
    name: 'Great tree', cost: { wood: 150, grain: 150 }, max: Infinity,
    brief: 'A huge tree your team grows together in a park.',
    does: 'A huge tree your team grows together, only in parks. Grows through 5 stages as people tend it, and drops wood, grain and feathers each time you do.',
  },
};
export const BUILDABLE = ['banner', 'waystation', 'secret', 'table', 'tower', 'post', 'fire', 'rookery', 'scout'];
// Signal fires: a timed team strike. Birds that join land together and fight harder.
export const FIRE = { reach: STRIKE, times: [15, 30, 60], bonus: 1.25, lifeHours: 24, afterMins: 30 };
export const fireOut = (s, t, speed = 1) => (s.plan ? s.plan.at + (FIRE.afterMins * 60e3) / speed : (s.built || 0) + (FIRE.lifeHours * 3600e3) / speed) < t;

// Rookeries: a team's hidden staging ground. Holds more birds as it levels; attacks from it gather first.
export const ROOK = {
  cap: (L) => 30 + 20 * ((L || 1) - 1), maxLevel: 5, upgradeCost: (L) => ({ wood: 100 * L, stone: 80 * L, gold: 10 * L }),
  reach: STRIKE, musterMins: 15, lossMin: 0.4, lossMax: 0.6, revealHours: 6,
};
// Birds gathering for an attack: { pid: who leads it, n: birds, by: { player: birds } if some are lent by teammates }.
export const musterBy = (m) => m.by || { [m.pid]: m.n };
export const musterCount = (s, pid) => Object.values(s.muster || {}).reduce((a, m) => a + (pid ? musterBy(m)[pid] || 0 : m.n), 0);
// Birds waiting at a rookery that their owners let teammates lead: lend: { player: birds }, never more than they have there.
export const lentAt = (s, pid) => Math.min(s?.lend?.[pid] || 0, s?.birds?.[pid] || 0);
export const lentPool = (s, but) => Object.fromEntries(Object.keys(s?.lend || {}).filter((id) => id !== but && lentAt(s, id) > 0).map((id) => [id, lentAt(s, id)]));
export const tidyLend = (s) => { const lend = Object.fromEntries(Object.keys(s.lend || {}).map((id) => [id, lentAt(s, id)]).filter(([, n]) => n > 0)); return { ...s, lend: Object.keys(lend).length ? lend : null }; };
// Scouting towers: within this range, other teams' rookeries show as a rough area; walking within 60 m reveals one.
export const SCOUT = { range: 400, fuzz: 150, hint: 200, cap: 6 };
// Birds given to a watchtower or scouting tower belong to it for good: they don't count towards your bird limit, and can't be called home.
export const GIVEN = new Set(['tower', 'scout']);
// Where the rough area is drawn: the same spot for everyone, up to 150 m from the real rookery.
export function rookHint(s) {
  let h = 0; for (const c of String(s.id)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const a = (h % 360) * Math.PI / 180, d = SCOUT.fuzz * (0.3 + ((h >> 9) % 70) / 100);
  return { lat: s.lat + (d * Math.cos(a)) / 111320, lng: s.lng + (d * Math.sin(a)) / (111320 * Math.cos((s.lat * Math.PI) / 180)) };
}

// Lookout posts: a personal bird's eye view, smaller than a nest's Lookout Tower. Upgrade by walking within 60 m.
export const POST = { view: (L) => 200 + 100 * (L || 1), maxLevel: 5, upgradeCost: (L) => ({ wood: 80 * L, stone: 60 * L, gold: 5 * L }), defence: (L) => 2 + 2 * (L || 1),
  upkeep: { diamonds: 1 }, upkeepDays: 7, graceDays: 7 };
// Lookout posts need upkeep: 1 diamond a week (the first week comes with building it). Unpaid, it stops working;
// unpaid for another week, it's taken down. Always real time, even with Fast time on.
export const postPaidUntil = (s) => s.paidUntil || (s.built || 0) + POST.upkeepDays * 86400e3;
export const postPaid = (s, t) => postPaidUntil(s) > t;

// How far birds can fly from each waystation, and strike from a rookery or signal fire, are in REACH and STRIKE at the top.
// Area limits: how close another one may be. team: only your own team's count; otherwise every team's do.
// Banners: 500 m apart also means they can't leapfrog. One only reaches 250 m and the next must go within 150 m of your ground,
// so every banner has to start from an outpost or great tree.
export const AREA = { banner: { r: 500, team: true, near: 'within 500 m' }, waystation: { r: WAY_GAP, team: true, near: 'within ' + dist(WAY_GAP) }, table: { r: 250, team: false, near: 'within 250 m' }, tower: { r: 300, team: true, near: 'within 300 m' }, rookery: { r: 500, team: true, near: 'within 500 m' }, fire: { r: 300, team: true, near: 'within 300 m' }, scout: { r: 400, team: true, near: 'within 400 m' } };
// Watchtowers also can't go within 500 m of another team's watchtower, so rival towers' areas don't overlap.
export const RIVAL_TOWER_GAP = 500;
export function rivalTowerClash(team, pos, all) {
  return all.filter((x) => x.kind === 'tower' && x.team !== team && distance(x, pos) < RIVAL_TOWER_GAP).sort((x, y) => distance(x, pos) - distance(y, pos))[0] || null;
}
export function areaClash(kind, team, pos, all) {
  const a = AREA[kind]; if (!a) return null;
  return all.filter((x) => x.kind === kind && (!a.team || x.team === team) && distance(x, pos) < a.r).sort((x, y) => distance(x, pos) - distance(y, pos))[0] || null;
}

// A nest's reach grows with its level: 2.5 km at level 1, up to 3.5 km at level 10.
export const nestReach = (n) => REACH.nest1 + ((REACH.nest - REACH.nest1) * (Math.min(10, Math.max(1, n?.level || 1)) - 1)) / 9;
export const BUILD_NEAR = 60;          // metres: you must be this close to build, tend, upgrade or attack
export const STRUCT_GAP = 30;          // metres between any two structures, so they don't sit on top of each other
export const AWAY_FROM_NEST = 150;     // structures can't go right next to your own nests (they'd give them away)

// Banners
export const BANNER = { radius: 250, lifeDays: 3 }; // how it pushes the border: territory.js
export function bannerLife(b, t) { return Math.max(0, 1 - (t - (b.refreshed || b.built)) / (BANNER.lifeDays * DAY)); }

// Bird tables
export const TABLE = { grain: 25, reach: 40, boostRange: 500, boost: 3, ownerBoost: 2, ownerHours: 1, refillMins: 10, lifeHours: 3 }; // grain again every 10 minutes; gone after 3 hours
export function tableLeft(s, t) { return (s.built || 0) + TABLE.lifeHours * 3600e3 - t; }

// Watchtowers
export const TOWER = {
  maxLevel: 5, perLevel: 3, cooldownH: 48,
  range: (l) => 220 + 40 * l,                               // metres
  upgradeCost: (l) => ({ wood: 80 * l, stone: 60 * l, gold: 5 * l }),
  catchShare: 0.4,                                          // each tower bird stops this many attackers
  lossShare: 0.12,                                          // tower birds lost per attacker caught
};
export const towerCap = (s) => TOWER.perLevel * (s.level || 1);

// Great trees
export const TREE = {
  stages: 5,
  need: [0, 6, 12, 24, 48],                                 // growth points needed to reach the next stage, from stage 1 to 4
  oldNeed: [0, 5, 10, 20, 40],                              // the same before trees grew by points, for trees from back then
  worth: [3, 2, 1], npcWorth: 1, dayMax: 12,                // points from the first, second and every later player each day; from an NPC; most in a day
  tendCost: (stage) => [null, { wood: 20, grain: 20 }, { wood: 40, grain: 40 }, { wood: 60, grain: 60, stone: 20 }, { wood: 80, grain: 80, stone: 40 }][stage],
  spacing: 400, edge: 25, minPark: 8000,
  radius: (stage) => 250 + 75 * stage,
  defence: (stage) => 3 * stage,                            // the tree's own defence, in birds
  mineBonus: (stage) => 0.05 * stage, fightBonus: (stage) => 0.05 * stage,
  gold: (stage) => 15 * stage,
  lookout: (stage) => (stage >= 3 ? 150 * (stage - 1) : 0),  // metres round it your team can see
  reach: (stage) => (stage >= 4 ? 2500 : 2000),          // how far birds can fly from it
  loot: { res: 250, feathers: 35, mult: [0, 1, 1.3, 1.6, 2, 2.5], vary: 0.15, perDay: 3 }, // dropped when you tend it. perDay: trees a day that drop any
  landmark: { days: 3, gold: 40, diamonds: 2 },             // visit an ancient tree on this many days in a week
  helpMax: 20,                                              // great trees you can plant or tend at once
};
export const STAGE_NAMES = ['', 'Seedling', 'Sapling', 'Young tree', 'Great tree', 'Ancient tree'];

export const birdsAt = (s) => Object.values(s.birds || {}).reduce((a, b) => a + b, 0);
export const today = () => new Date().toISOString().slice(0, 10);

// Everyone's structures. Faded banners are left out.
// Waystations: kept alive by use, knocked out (not destroyed) when beaten.
// Waystation levels: 2 is harder to spot, 3 can't be seen by other teams at all while its upkeep is paid.
export const WAY_LEVELS = {
  2: { cost: { wood: 200, stone: 100, gold: 10 }, see: 40 },
  3: { cost: { stone: 300, gold: 50, diamonds: 3 }, see: 0, upkeep: { stone: 40, diamonds: 1 } },
};
// Corridors are fast: each waystation rested at adds a flat +25% speed for the rest of the trip, or +50% for each of the
// first 3 so short routes are worth building too, up to +1000% (37 of them).
export const WAY_BOOST = { each: 0.25, first: 0.5, firstCount: 3, max: 10 };
export const wayBoost = (k) => Math.min(WAY_BOOST.max, WAY_BOOST.each * k + (WAY_BOOST.first - WAY_BOOST.each) * Math.min(k, WAY_BOOST.firstCount));
export const WAY = { fadeDays: 14, clearDays: 7, noticeHours: 24, refund: 0.5, outHours: 48, seeRange: 100, restMins: 1, repairCost: { wood: 40, stone: 20, diamonds: 1 } };
// Secret waystations: permanent, and only for the player who builds them. They're kept in the player's own private save
// (p.secrets), never in the shared world, so nobody else's phone ever hears about them. The nth costs 15 diamonds more than the last.
export const secretCost = (have) => ({ stone: 200, gold: 50, diamonds: 30 + 15 * have });
export const secretList = (p) => (p?.secrets || []).map((x) => ({ ...x, kind: 'secret', owner: p.id, ownerName: p.name, team: p.team, level: 1, birds: {} }));
export const wayLastUsed = (s) => s.used || s.built || 0;
// Fading and idle times always run in real time, even with Fast time on (like banners and bird tables), so
// waystations don't vanish overnight while testing.
export const wayFadesIn = (s, t) => wayLastUsed(s) + WAY.fadeDays * 86400e3 - t;
export const wayOut = (s, t) => (s.disabledUntil || 0) > t;
// Level 3 only counts while its upkeep is paid; otherwise it acts as level 2.
export const wayLevel = (s, t) => { const L = s.level || 1; return L >= 3 && !((s.paidUntil || 0) > t) ? 2 : L; };
// How close another team has to be to see it (0: never).
export const waySeeRange = (s, t) => { const L = wayLevel(s, t); return L >= 2 ? WAY_LEVELS[L].see : WAY.seeRange; };
// Unused for a week: any teammate (or its builder) can take it down straight away.
export const wayIdle = (s, t) => t - wayLastUsed(s) >= WAY.clearDays * 86400e3;

export function allStructures(structs, t, speed = 1) {
  return Object.values(structs || {}).filter((s) => s && !(s.kind === 'ambush' && (s.until || 0) <= t) && !(s.kind === 'banner' && bannerLife(s, t) <= 0) && !(s.kind === 'table' && tableLeft(s, t) <= 0) && !(s.kind === 'waystation' && (wayFadesIn(s, t, speed) <= 0 || (s.removeAt && s.removeAt <= t))) && !(s.kind === 'post' && postPaidUntil(s) + POST.graceDays * 86400e3 <= t) && !(s.kind === 'fire' && fireOut(s, t, speed)));
}

// ---------- the team's network ----------
// Every waystation and great tree of a team is also kept in one short list, net/{team}/{id}, that all its players load:
// where it is and what state it's in, but nothing about what's near it. So birds can use routes your phone has never been near.
const NET_KIND = { w: 'waystation', t: 'tree' };
export const netKind = (st) => (st?.kind === 'waystation' ? 'w' : st?.kind === 'tree' ? 't' : null);
export function netRec(st) {
  const k = netKind(st); if (!k || st.lat == null || !st.team) return null;
  const r = { k, lat: st.lat, lng: st.lng, b: st.built, ...(k === 't' ? { s: st.stage || 1 } : { u: st.used, d: st.disabledUntil, r: st.removeAt }) };
  return Object.fromEntries(Object.entries(r).filter(([, v]) => v));
}
export const netStruct = (id, r, team) => ({ id, net: true, kind: NET_KIND[r.k], team, lat: r.lat, lng: r.lng, built: r.b || 0, ...(r.k === 't' ? { stage: r.s || 1 } : { used: r.u, disabledUntil: r.d, removeAt: r.r }) });
// Do two records say the same? Being used is only worth passing on once a day: it decides when a waystation fades, two weeks on.
export const netSame = (a, b) => !!a && !!b && ['k', 'lat', 'lng', 's', 'd', 'r'].every((k) => (a[k] || 0) === (b[k] || 0)) && Math.abs((a.u || a.b || 0) - (b.u || b.b || 0)) < DAY;

// What a building could do with from its team, for the Team needs list (needs/{team}/{id}, kept the same way as the network
// list): what it is, where, and how many birds it wants (n). Null if it's fine. Nothing about any enemies near it.
// A tower is short at half full or less, a grown tree with no birds is open to attack, and a rookery's builder has to ask.
export const ASK_HOURS = 24;
export function needRec(st, t = Date.now()) {
  if (!st?.team || st.lat == null) return null;
  const have = birdsAt(st), at = { lat: st.lat, lng: st.lng }, npc = String(st.owner || '').startsWith('npc-');
  if ((st.kind === 'tower' || st.kind === 'scout') && !npc) { const cap = st.kind === 'tower' ? towerCap(st) : SCOUT.cap; return have * 2 <= cap ? { ...at, k: st.kind, n: cap - have, e: have ? 0 : 1, at: t } : null; }
  if (st.kind === 'tree' && have < 1 && ((st.stage || 1) > 1 || st.fell > t - 2 * DAY)) return { ...at, k: 'tree', n: 5, s: st.stage || 1, ...(st.fell > t - 2 * DAY ? { f: st.fell } : {}), at: t };
  if (st.kind === 'rookery' && askOn(st, t)) { const n = Math.max(0, ROOK.cap(st.level) - have - musterCount(st)); return n ? { ...at, k: 'rookery', n, at: st.ask.at, ...(st.ask.by ? { by: st.ask.by } : {}), ...(st.ask.nm ? { nm: st.ask.nm } : {}) } : null; }
  return null;
}
export const askOn = (st, t) => (st.ask?.at || 0) + ASK_HOURS * HOUR > t;
export const needOld = (r, t) => r.k === 'rookery' && r.at + ASK_HOURS * HOUR <= t;
export const needSame = (a, b) => !!a && !!b && ['k', 'lat', 'lng', 'n', 'e', 's', 'f', 'by', 'nm'].every((k) => (a[k] || 0) === (b[k] || 0));

// Places sorted into squares, so what's near a spot can be found without looking at all of them.
const SQ = 0.05;
class Near {
  constructor(list) { this.sq = new Map(); list.forEach((x, i) => { const k = `${Math.floor(x.lat / SQ)}_${Math.floor(x.lng / SQ)}`, c = this.sq.get(k); if (c) c.push([x, i]); else this.sq.set(k, [[x, i]]); }); }
  // Calls fn(place, its number in the list, metres) for each one within r metres.
  each(at, r, fn) {
    const dy = r / 110000, dx = r / (110000 * Math.max(0.05, Math.cos((at.lat * Math.PI) / 180))) * 1.01;
    for (let y = Math.floor((at.lat - dy) / SQ); y <= Math.floor((at.lat + dy) / SQ); y++) for (let x = Math.floor((at.lng - dx) / SQ); x <= Math.floor((at.lng + dx) / SQ); x++)
      for (const [q, i] of this.sq.get(`${y}_${x}`) || []) { const d = distance(at, q); if (d <= r) fn(q, i, d); }
  }
}
// The linked-up places for one list of buildings, and the routes found through them. Kept for as long as the list itself is.
const graphs = new WeakMap();
function graphOf(p, all, t) {
  const key = JSON.stringify([p.id, p.team, (p.nests || []).map((n) => [n.id, n.lat, n.lng, nestReach(n)])]);
  let m = graphs.get(all); if (!m) graphs.set(all, m = new Map());
  let g = m.get(key); if (g) return g;
  const src = (p.nests || []).map((n) => ({ lat: n.lat, lng: n.lng, r: nestReach(n), kind: 'nest', id: n.id }));
  const ways = all.filter((s) => (s.kind === 'secret' ? s.owner === p.id : s.team === p.team && s.kind === 'waystation' && !wayOut(s, t))); // waystations are shared by the whole team, secret ones aren't
  for (const tr of all.filter((s) => s.kind === 'tree' && s.team === p.team)) src.push({ lat: tr.lat, lng: tr.lng, r: TREE.reach(tr.stage || 1), kind: 'tree', id: tr.id });
  const loose = new Near(ways), used = new Set(), nests = src.filter((s) => s.kind === 'nest').length;
  for (let i = 0; i < src.length; i++) loose.each(src[i], src[i].r + REACH.waystation, (w) => { if (!used.has(w.id)) { used.add(w.id); src.push({ lat: w.lat, lng: w.lng, r: REACH.waystation, kind: w.kind, id: w.id }); } });
  g = { src, near: new Near(src), most: src.reduce((a, s) => Math.max(a, s.r), 0), links: [], trees: new Map(), fast: new Map() };
  // Everything a place links straight to: [number in src, metres].
  g.from = (at, r) => { const out = []; g.near.each(at, r + g.most, (q, i, d) => { if (d <= r + q.r) out.push([i, d]); }); return out; };
  g.linksOf = (i) => (g.links[i] ||= g.from(src[i], src[i].r).filter(([j]) => j !== i));
  // Which of them your birds can really get to: joined to one of your nests, link by link. A great tree on its own, or in a
  // separate stretch of waystations, isn't.
  for (const todo = src.slice(0, nests).map((s, i) => { s.on = true; return i; }); todo.length;) for (const [j] of g.linksOf(todo.pop())) if (!src[j].on) { src[j].on = true; todo.push(j); }
  m.set(key, g); return g;
}
// A pile that always gives back the smallest first (by its first entry, or by the key given).
class Heap {
  constructor(key) { this.a = []; this.k = key; }
  push(x) { const a = this.a, k = this.k; let i = a.length; a.push(x); while (i) { const j = (i - 1) >> 1; if (a[j][k] <= x[k]) break; a[i] = a[j]; i = j; } a[i] = x; }
  pop() {
    const a = this.a, k = this.k, top = a[0], x = a.pop(), n = a.length; if (!n) return top;
    let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && a[c + 1][k] < a[c][k]) c++; if (a[c][k] >= x[k]) break; a[i] = a[c]; i = c; }
    a[i] = x; return top;
  }
}

// Can your birds reach a spot? Within range of a nest or one of your team's great trees, or of
// one of your team's waystations that links up: its area touches a nest's, tree's or linked waystation's area.
// Knocked-out waystations don't count until they recover or are repaired.
export const reachSources = (p, all, t = Date.now()) => graphOf(p, all, t).src.map((s) => ({ ...s }));
export const joinedSources = (p, all, t = Date.now()) => reachSources(p, all, t).filter((s) => s.on); // only what's joined to your nests
// ---------- growing great trees ----------
// Points towards the next stage. Trees from before points keep their share of the way there.
export const treePoints = (st) => (st.pts ? st.visits || 0 : Math.floor(((st.visits || 0) * TREE.need[st.stage || 1]) / (TREE.oldNeed[st.stage || 1] || 1)) || 0);
const isNpcId = (id) => id.startsWith('npc-');
// What the visits so far today were worth. The first player each day counts most, so a lone player isn't left far behind a crowd.
const dayPoints = (ids) => { const n = ids.filter((id) => !isNpcId(id)).length; return Math.min(TREE.dayMax, (ids.length - n) * TREE.npcWorth + Array.from({ length: n }, (_, i) => TREE.worth[Math.min(i, TREE.worth.length - 1)]).reduce((a, b) => a + b, 0)); };
export const tendedToday = (st, day = today()) => Object.keys(st.tended || {}).filter((id) => st.tended[id] === day);
export const tendWorth = (st, id, day = today()) => { const ids = tendedToday(st, day); return ids.includes(id) ? 0 : dayPoints([...ids, id]) - dayPoints(ids); };
// Someone tends a tree: the record after it, and the stage it's just reached (0: none). Null if they already have today.
export function growTree(st, id, day = today()) {
  if (st.tended?.[id] === day) return null;
  let stage = st.stage || 1, visits = treePoints(st) + tendWorth(st, id, day), grew = 0;
  if (stage < TREE.stages && visits >= TREE.need[stage]) { visits -= TREE.need[stage]; stage++; grew = stage; }
  if (stage >= TREE.stages) visits = 0;
  return { next: { ...st, stage, visits, pts: 1, tended: { ...Object.fromEntries(tendedToday(st, day).map((k) => [k, day])), [id]: day } }, grew };
}
// What falls out of a tree when you tend it: lots of small drops, a bit different every time. [{ res, n }]
export function treeLoot(stage, rnd = Math.random) {
  const L = TREE.loot, about = (n) => n * L.mult[stage] * (1 - L.vary + 2 * L.vary * rnd()), res = about(L.res), out = [];
  const split = (k, total, parts) => {
    const w = Array.from({ length: parts }, () => 0.5 + rnd()), sum = w.reduce((a, b) => a + b, 0); let left = Math.round(total);
    w.forEach((x, i) => { const n = i === parts - 1 ? left : Math.max(1, Math.round((total * x) / sum)); left -= n; if (n > 0) out.push({ res: k, n }); });
  };
  split('wood', (res * 2) / 3, 4 + stage); split('grain', res / 3, 2 + stage); split('feathers', about(L.feathers), 4 + stage);
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
// Would a new waystation here link up with your range?
export const wayLinks = (p, all, pos, t) => joinedSources(p, all, t).some((s) => distance(s, pos) <= s.r + REACH.waystation);
// The resting stops birds use on the way from a nest to a spot: the shortest chain of linked areas
// (nests, great trees, waystations) that ends in one covering the spot. [] means fly straight there.
const reachFrom = (p, from) => (from.level ? nestReach(from) : nestReach((p.nests || []).find((n) => n.id === from.id) || from));
export function routeVia(p, all, from, to, t = Date.now()) {
  const fromR = reachFrom(p, from), gap = to.gap || 0; // gap: birds can cover this much at the end, whatever the last stop's reach
  if (distance(from, to) <= Math.max(fromR, gap)) return [];
  const g = graphOf(p, all, t), key = `${from.lat},${from.lng},${fromR}`;
  // The shortest way from this nest to everywhere it links to, worked out once.
  let tree = g.trees.get(key);
  if (!tree) {
    const dist = g.src.map(() => Infinity), prev = g.src.map(() => -1), done = [], open = new Heap(0), step = (list, base, u) => { for (const [v, d] of list) if (base + d < dist[v]) { dist[v] = base + d; prev[v] = u; open.push([dist[v], v]); } };
    step(g.from(from, fromR), 0, -1);
    while (open.a.length) {
      const [, u] = open.pop(); if (done[u]) continue; done[u] = true;
      if (g.src[u].kind !== 'nest') step(g.linksOf(u), dist[u], u); // another of your nests is only ever where birds land, never a stop on the way
    }
    g.trees.set(key, tree = { dist, prev });
  }
  let best = -1, bestCost = Infinity;
  g.near.each(to, Math.max(g.most, gap), (s, i, d) => { if ((s.kind === 'nest' ? d < 30 : d <= Math.max(s.r, gap)) && tree.dist[i] + d < bestCost) { bestCost = tree.dist[i] + d; best = i; } });
  if (best < 0) return null;
  const stops = [];
  for (let i = best; i >= 0; i = tree.prev[i]) stops.unshift(g.src[i]);
  // Skip stops that are the nest the birds set off from.
  return stops.filter((x) => distance(x, from) > 30).map((x) => ({ lat: x.lat, lng: x.lng, kind: x.kind, id: x.id }));
}
// The fastest way there, rather than the shortest: a longer route with more waystations to rest at can win, as each one
// speeds up the rest of the trip. minsPerM: flying time without boosts. Works through (stop, waystations rested at so far),
// quickest first, never using the same stop twice. Same answers as routeVia: null if there's no route, [] to fly straight.
const FAST_ALL = 150, FAST_ROUND = 1.4, FAST_SLACK = 3000, BOOST_WAYS = Math.ceil((WAY_BOOST.max - WAY_BOOST.first * WAY_BOOST.firstCount) / WAY_BOOST.each) + WAY_BOOST.firstCount;
export function routeFast(p, all, from, to, minsPerM, t = Date.now()) {
  const fromR = reachFrom(p, from), gap = to.gap || 0;
  if (distance(from, to) <= Math.max(fromR, gap)) return [];
  const short = routeVia(p, all, from, to, t); if (!short) return null;
  const g = graphOf(p, all, t), memo = JSON.stringify([from.lat, from.lng, fromR, to.lat, to.lng, gap, minsPerM]);
  if (g.fast.has(memo)) return g.fast.get(memo);
  // On a big network, only look at stops that aren't far out of the way (up to 40% further than the shortest route).
  const pts = [from, ...short, to], far = pts.slice(1).reduce((a, b, i) => a + distance(pts[i], b), 0) * FAST_ROUND + FAST_SLACK, big = g.src.length > FAST_ALL;
  const end = [], toEnd = (v) => (end[v] ??= distance(g.src[v], to)), out = [], home = [], fromHome = (v) => (home[v] ??= distance(g.src[v], from));
  const skip = (v) => (out[v] ??= fromHome(v) <= 30 || (big && fromHome(v) + toEnd(v) > far));
  const open = new Heap('mins'), most = g.src.map(() => -1);
  const step = (x, list) => {
    const speed = 1 + wayBoost(x.ways);
    for (const [v, d] of list) {
      const ways = Math.min(BOOST_WAYS, x.ways + (g.src[v].kind === 'waystation' ? 1 : 0)); // more than this makes no difference
      if (ways <= most[v] || skip(v)) continue;
      let y = x; while (y && y.u !== v) y = y.prev; if (y) continue; // never the same stop twice
      open.push({ u: v, ways, mins: x.mins + (d * minsPerM + WAY.restMins) / speed, prev: x });
    }
  };
  let best = null, bestMins = Infinity;
  step({ u: -1, ways: 0, mins: 0, prev: null }, g.from(from, fromR));
  while (open.a.length) {
    const x = open.pop(); if (x.mins >= bestMins) break;
    if (x.ways <= most[x.u]) continue; // been here sooner, and at least as fast
    most[x.u] = x.ways;
    const endOnly = g.src[x.u].kind === 'nest', d = toEnd(x.u);
    if (endOnly ? d < 30 : d <= Math.max(g.src[x.u].r, gap)) { const m = x.mins + (d * minsPerM) / (1 + wayBoost(x.ways)); if (m < bestMins) { bestMins = m; best = x; } }
    if (!endOnly) step(x, g.linksOf(x.u));
  }
  const stops = []; for (let y = best; y && y.prev; y = y.prev) stops.unshift(g.src[y.u]);
  const found = best ? stops.map((s) => ({ lat: s.lat, lng: s.lng, kind: s.kind, id: s.id })) : null;
  if (g.fast.size > 2000) g.fast.clear();
  g.fast.set(memo, found); return found;
}
// The whole network, for drawing: every stop, whether it's working (out: knocked out) and joined to one of your nests, and the
// links between them. A link is left out when two shorter ones go the same way, so what's drawn stays readable.
export function wayNetwork(p, all, t = Date.now()) {
  const stops = [...(p.nests || []).map((n) => ({ id: n.id, kind: 'nest', lat: n.lat, lng: n.lng, r: nestReach(n), on: true })),
    ...all.filter((s) => (s.kind === 'secret' ? s.owner === p.id : (s.kind === 'waystation' || s.kind === 'tree') && s.team === p.team))
      .map((s) => ({ id: s.id, kind: s.kind, lat: s.lat, lng: s.lng, r: s.kind === 'tree' ? TREE.reach(s.stage || 1) : REACH.waystation, out: s.kind === 'waystation' && wayOut(s, t), fades: s.kind === 'waystation' ? wayFadesIn(s, t) : null, st: s, on: false }))];
  const near = new Near(stops), most = stops.reduce((a, s) => Math.max(a, s.r), 0), next = stops.map((s, i) => { const out = new Map(); near.each(s, s.r + most, (q, j, d) => { if (j !== i && d <= s.r + q.r) out.set(j, d); }); return out; });
  const todo = stops.flatMap((s, i) => (s.on ? [i] : [])); // from your nests outwards, through everything that's working
  for (let i = 0; i < todo.length; i++) for (const j of next[todo[i]].keys()) if (!stops[j].on && !stops[j].out) { stops[j].on = true; todo.push(j); }
  const links = [];
  next.forEach((to, i) => { for (const [j, d] of to) {
    if (j < i || (stops[i].kind === 'nest' && stops[j].kind === 'nest')) continue;
    const down = stops[i].out || stops[j].out; let round = false;
    for (const [k, a] of to) { const b = next[j].get(k); if (a < d && b < d && stops[k].kind !== 'nest' && (down || !stops[k].out)) { round = true; break; } }
    if (!round) links.push({ a: stops[i], b: stops[j], down, on: !down && stops[i].on && stops[j].on });
  } });
  return { stops: stops.filter((s) => s.kind !== 'nest'), links };
}
export const inReach = (sources, pos) => sources.some((s) => distance(s, pos) <= s.r);

// Shortest distance in metres from a spot to a straight flight path.
export function distToPath(pt, a, b) {
  const kx = 111320 * Math.cos((pt.lat * Math.PI) / 180), ky = 110540;
  const ax = (a.lng - pt.lng) * kx, ay = (a.lat - pt.lat) * ky, bx = (b.lng - pt.lng) * kx, by = (b.lat - pt.lat) * ky;
  const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
  const k = L ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L)) : 0;
  return Math.hypot(ax + dx * k, ay + dy * k);
}

// Great tree spots: inside a park big enough, a little way in from its edge, and 400 m from every other tree.
function ringArea(ring) {
  const lat0 = ring[0][1], kx = 111320 * Math.cos((lat0 * Math.PI) / 180), ky = 110540;
  let a = 0;
  for (let i = 0; i < ring.length - 1; i++) a += ring[i][0] * kx * ring[i + 1][1] * ky - ring[i + 1][0] * kx * ring[i][1] * ky;
  return Math.abs(a / 2);
}
function inRing(x, y, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function edgeDist(pt, ring) {
  let d = Infinity;
  for (let i = 0; i < ring.length - 1; i++) d = Math.min(d, distToPath(pt, { lng: ring[i][0], lat: ring[i][1] }, { lng: ring[i + 1][0], lat: ring[i + 1][1] }));
  return d;
}
// Water on the map: polygons [[outer, ...holes]] and river or stream lines [[lng, lat], ...].
// A spot is wet if it is in a lake or pond (not on an island in one), or within a few metres of its bank or a stream.
const WATER_BANK = 12;
export function wetAt(pt, water) {
  if (!water) return false;
  const kx = 111320 * Math.cos((pt.lat * Math.PI) / 180), pad = WATER_BANK / kx, padY = WATER_BANK / 110540;
  for (const poly of water.polys || []) {
    const bb = poly.bb || (poly.bb = ringBox(poly[0]));
    if (pt.lng < bb[0] - pad || pt.lng > bb[2] + pad || pt.lat < bb[1] - padY || pt.lat > bb[3] + padY) continue;
    if (inRing(pt.lng, pt.lat, poly[0]) && !poly.slice(1).some((h) => inRing(pt.lng, pt.lat, h))) return true;
    if (poly.some((r) => edgeDist(pt, r) < WATER_BANK)) return true;
  }
  for (const line of water.lines || []) {
    const bb = line.bb || (line.bb = ringBox(line));
    if (pt.lng < bb[0] - pad || pt.lng > bb[2] + pad || pt.lat < bb[1] - padY || pt.lat > bb[3] + padY) continue;
    if (edgeDist(pt, line) < WATER_BANK) return true;
  }
  return false;
}
function ringBox(r) { let b = [180, 90, -180, -90]; for (const [x, y] of r) b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; return b; }

// parks: [[outer ring of [lng, lat]], ...] (a ring may carry .name). Free spots in parks big enough, within
// `radius` metres of you: nearest first, each 400 m from any tree and from each other, never in water.
export function treeSpots(parks, pos, trees, water, radius = 600, max = 4) {
  const kx = 111320 * Math.cos((pos.lat * Math.PI) / 180), near = radius / 110540, nearX = radius / kx;
  const step = 50, dLat = step / 110540, dLng = step / kx;
  const cands = [];
  let inPark = null;
  for (const park of parks) {
    if (ringArea(park) < TREE.minPark) continue;
    let [x0, y0, x1, y1] = ringBox(park);
    if (x1 < pos.lng - nearX || x0 > pos.lng + nearX || y1 < pos.lat - near || y0 > pos.lat + near) continue;
    if (!inPark && inRing(pos.lng, pos.lat, park)) inPark = park;
    x0 = Math.max(x0, pos.lng - nearX); x1 = Math.min(x1, pos.lng + nearX); y0 = Math.max(y0, pos.lat - near); y1 = Math.min(y1, pos.lat + near);
    for (let y = Math.ceil(y0 / dLat) * dLat; y < y1; y += dLat) for (let x = Math.ceil(x0 / dLng) * dLng; x < x1; x += dLng) {
      const pt = { lat: y, lng: x }, d = distance(pt, pos);
      if (d > radius || !inRing(x, y, park) || edgeDist(pt, park) < TREE.edge) continue;
      if (trees.some((t) => distance(t, pt) < TREE.spacing) || wetAt(pt, water)) continue;
      cands.push({ ...pt, d, park: park.name || '' });
    }
  }
  cands.sort((a, b) => a.d - b.d);
  const spots = [];
  for (const c of cands) if (spots.length < max && spots.every((s) => distance(s, c) >= TREE.spacing)) spots.push({ lat: c.lat, lng: c.lng, park: c.park });
  return { park: inPark, spots };
}
export const treeSpotOK = (parks, pt, trees, water) => {
  const park = parks.find((r) => inRing(pt.lng, pt.lat, r) && ringArea(r) >= TREE.minPark);
  return !!park && edgeDist(pt, park) >= TREE.edge && trees.every((t) => distance(t, pt) >= TREE.spacing) && !wetAt(pt, water);
};
export { DAY, HOUR };
