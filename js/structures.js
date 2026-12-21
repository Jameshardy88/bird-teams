// Things players build out in the world: territory banners, waystations, bird tables, watchtowers and great trees.
// They're kept in their own list (S.structs), each with its owner and team, so everyone can see and change them.
import { distance, MILE } from './rules.js?v=77';

const DAY = 24 * 3600e3, HOUR = 3600e3;

export const STRUCTS = {
  banner: {
    name: 'Territory banner', cost: { wood: 60, stone: 20 }, max: 10,
    does: 'Claims the ground around it for your team. Your team\'s mines inside pay 25% more, and enemy birds flying over it are slowed. Can\'t overlap another banner. Fades over 3 days unless you or a teammate walks past.',
  },
  waystation: {
    name: 'Waystation', cost: { wood: 150, grain: 60, stone: 60 }, max: Infinity,
    does: 'A resting stop for your whole team: your team\'s birds can reach anywhere within a mile of it. Waystations chain outwards. One per team within a mile. Enemies can knock it down.',
  },
  table: {
    name: 'Bird table', cost: { wood: 60, grain: 40 }, max: Infinity,
    does: 'Anyone who walks past gets some grain, every 10 minutes, whatever their team. More feathers turn up nearby. Lasts 3 hours, then it\'s gone. Only one bird table (from any team) within 250 m.',
  },
  tower: {
    name: 'Watchtower', cost: { wood: 150, stone: 100 }, birds: 3, max: Infinity,
    does: 'Your team\'s birds fly out and attack enemy birds passing within range, and thin out pigeon attacks nearby. Upgrade it by walking past, up to level 5. One per team within 300 m.',
  },
  tree: {
    name: 'Great tree', cost: { wood: 150, grain: 150 }, max: Infinity,
    does: 'A huge tree your team grows together, only in parks. Grows through 5 stages as people tend it.',
  },
};
export const BUILDABLE = ['banner', 'waystation', 'table', 'tower'];

// Area limits: how close another one may be. team: only your own team's count; otherwise every team's do.
export const AREA = { waystation: { r: MILE, team: true, near: 'within a mile' }, table: { r: 250, team: false, near: 'within 250 m' }, tower: { r: 300, team: true, near: 'within 300 m' } };
export function areaClash(kind, team, pos, all) {
  const a = AREA[kind]; if (!a) return null;
  return all.filter((x) => x.kind === kind && (!a.team || x.team === team) && distance(x, pos) < a.r).sort((x, y) => distance(x, pos) - distance(y, pos))[0] || null;
}

export const REACH = { nest: 2 * MILE, waystation: MILE }; // how far birds can fly from each
export const BUILD_NEAR = 60;          // metres: you must be this close to build, tend, upgrade or attack
export const STRUCT_GAP = 30;          // metres between any two structures, so they don't sit on top of each other
export const AWAY_FROM_NEST = 150;     // structures can't go right next to your own nests (they'd give them away)

// Banners
export const BANNER = { radius: 250, lifeDays: 3, refreshEveryMins: 30, mineBonus: 0.25, slow: 0.2 };
export function bannerLife(b, t) { return Math.max(0, 1 - (t - (b.refreshed || b.built)) / (BANNER.lifeDays * DAY)); }
export function bannerRadius(b, t) { const k = bannerLife(b, t); return k <= 0 ? 0 : BANNER.radius * (0.35 + 0.65 * k); }

// Bird tables
export const TABLE = { grain: 25, reach: 40, featherRange: 150, refillMins: 10, lifeHours: 3 }; // grain again every 10 minutes; gone after 3 hours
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
  visits: [0, 5, 10, 20, 40],                               // visits needed to reach the next stage, from stage 1 to 4
  tendCost: (stage) => [null, { wood: 20, grain: 20 }, { wood: 40, grain: 40 }, { wood: 60, grain: 60, stone: 20 }, { wood: 80, grain: 80, stone: 40 }][stage],
  spacing: 400, edge: 25, minPark: 8000,
  radius: (stage) => 250 + 75 * stage,
  defence: (stage) => 3 * stage,                            // the tree's own defence, in birds
  mineBonus: (stage) => 0.05 * stage, fightBonus: (stage) => 0.05 * stage,
  gold: (stage) => 15 * stage,
  helpMax: 20,                                              // great trees you can plant or tend at once
};
export const STAGE_NAMES = ['', 'Seedling', 'Sapling', 'Young tree', 'Great tree', 'Ancient tree'];

export const birdsAt = (s) => Object.values(s.birds || {}).reduce((a, b) => a + b, 0);
export const today = () => new Date().toISOString().slice(0, 10);

// Everyone's structures. Faded banners are left out.
export function allStructures(structs, t) {
  return Object.values(structs || {}).filter((s) => s && !(s.kind === 'banner' && bannerLife(s, t) <= 0) && !(s.kind === 'table' && tableLeft(s, t) <= 0));
}

// Can your birds reach a spot? Within 2 miles of a nest, or a mile of a waystation that is itself in reach
// (they chain), or a mile of one of your team's great trees.
export function reachSources(p, all) {
  const src = (p.nests || []).map((n) => ({ lat: n.lat, lng: n.lng, r: REACH.nest }));
  const ways = all.filter((s) => s.team === p.team && s.kind === 'waystation'); // shared by the whole team
  for (const tr of all.filter((s) => s.kind === 'tree' && s.team === p.team)) src.push({ lat: tr.lat, lng: tr.lng, r: REACH.waystation });
  let added = true;
  const used = new Set();
  while (added) {
    added = false;
    for (const w of ways) {
      if (used.has(w.id)) continue;
      if (src.some((s) => distance(s, w) <= s.r)) { used.add(w.id); src.push({ lat: w.lat, lng: w.lng, r: REACH.waystation }); added = true; }
    }
  }
  return src;
}
export const inReach = (sources, pos) => sources.some((s) => distance(s, pos) <= s.r);

// Territory: banners and great trees give off influence. At any spot, the team with the most influence owns it.
export function territorySources(all, t) {
  const out = [];
  for (const s of all) {
    if (s.kind === 'banner') { const r = bannerRadius(s, t); if (r > 0) out.push({ lat: s.lat, lng: s.lng, r, team: s.team, w: 0.5 + bannerLife(s, t) }); }
    if (s.kind === 'tree') out.push({ lat: s.lat, lng: s.lng, r: TREE.radius(s.stage || 1), team: s.team, w: 1 + 0.5 * (s.stage || 1) });
  }
  return out;
}
export function teamAt(sources, pos) {
  const score = {};
  for (const s of sources) if (distance(s, pos) <= s.r) score[s.team] = (score[s.team] || 0) + s.w;
  let best = null, bs = 0;
  for (const [team, v] of Object.entries(score)) if (v > bs) { bs = v; best = team; }
  return best;
}
// The share of a straight flight that crosses another team's ground (0 to 1).
export function enemyShare(sources, from, to, myTeam) {
  const N = 20; let hit = 0;
  for (let i = 0; i <= N; i++) {
    const k = i / N, pt = { lat: from.lat + (to.lat - from.lat) * k, lng: from.lng + (to.lng - from.lng) * k };
    const team = teamAt(sources, pt);
    if (team && team !== myTeam) hit++;
  }
  return hit / (N + 1);
}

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
// parks: [[outer ring of [lng, lat]], ...]. Returns the park you're standing in (if it can hold a tree) and open spots in it.
export function treeSpots(parks, pos, trees) {
  const park = parks.find((r) => inRing(pos.lng, pos.lat, r) && ringArea(r) >= TREE.minPark);
  if (!park) return { park: null, spots: [] };
  let [x0, y0, x1, y1] = [180, 90, -180, -90];
  for (const [x, y] of park) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  // only look within 600 m of you (some parks are huge)
  const near = 600 / 110540, nearX = 600 / (111320 * Math.cos((pos.lat * Math.PI) / 180));
  x0 = Math.max(x0, pos.lng - nearX); x1 = Math.min(x1, pos.lng + nearX); y0 = Math.max(y0, pos.lat - near); y1 = Math.min(y1, pos.lat + near);
  const step = 50, dLat = step / 110540, dLng = step / (111320 * Math.cos((pos.lat * Math.PI) / 180));
  const cands = [];
  for (let y = y0 + dLat / 2; y < y1; y += dLat) for (let x = x0 + dLng / 2; x < x1; x += dLng) {
    const pt = { lat: y, lng: x };
    if (!inRing(x, y, park) || edgeDist(pt, park) < TREE.edge) continue;
    if (trees.some((t) => distance(t, pt) < TREE.spacing)) continue;
    cands.push({ ...pt, d: distance(pt, pos) });
  }
  // nearest first, each at least 400 m from the ones already picked
  cands.sort((a, b) => a.d - b.d);
  const spots = [];
  for (const c of cands) if (spots.length < 4 && spots.every((s) => distance(s, c) >= TREE.spacing)) spots.push({ lat: c.lat, lng: c.lng });
  return { park, spots };
}
export const treeSpotOK = (parks, pt, trees) => {
  const park = parks.find((r) => inRing(pt.lng, pt.lat, r) && ringArea(r) >= TREE.minPark);
  return !!park && edgeDist(pt, park) >= TREE.edge && trees.every((t) => distance(t, pt) >= TREE.spacing);
};
export { DAY, HOUR };
