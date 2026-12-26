// The town map's planner. Waystations: planWays(), and planGrow() to spread out without a place in mind. Watchtowers: planTowers(). Banners: planBanners().
// Waystations: the best places to build waystations between your birds' range and somewhere you want them to reach.
// planWays() works from the same rules as the game (structures.js):
//   a waystation links up when it's within REACH.waystation of the edge of your range (so up to twice that from the last waystation),
//   birds can land within REACH.waystation of the last one, and your team's waystations must be at least AREA.waystation.r apart.
// Two ways to do it: "few" (as few builds as possible) and "fast" (closer together: each rest speeds up the rest of the trip).
// Secret waystations plan the same way (kind 'secret'), but can go as close together as any two buildings, and there's no "fast", as they
// give no speed boost. To plan a network that stands on its own, leave the shared waystations and great trees out of `all`.
// Every spot comes with its window: build anywhere inside it and the plan still works with the same number of builds.
import { distance, MILE } from './rules.js?v=290';
import { TREE, reachSources, inReach, REACH, AREA, AWAY_FROM_NEST, STRUCT_GAP, RIVAL_TOWER_GAP, TOWER } from './structures.js?v=290';
import { tierOf } from './territory.js?v=290';

const R = REACH.waystation, SPARE = 2;
const FAST_WINDOW = 150, FAST_GAP = AREA.waystation.r + 2 * FAST_WINDOW + 20, FAST_END = MILE / 4;
export const PLAN_MAX = 15 * MILE; // the furthest you can plan ahead

const scale = (lat) => [111320 * Math.cos((lat * Math.PI) / 180), 110540];
const between = (a, b, k) => ({ lat: a.lat + (b.lat - a.lat) * k, lng: a.lng + (b.lng - a.lng) * k });
const move = (p, ang, m) => { const [kx, ky] = scale(p.lat); return { lat: p.lat + (Math.sin(ang) * m) / ky, lng: p.lng + (Math.cos(ang) * m) / kx }; };

// How many new waystations are needed between two areas (r: how far each one reaches; 0 for the place you're going).
// more: links with no room for that many, which need extra.
function needed(a, b, more) {
  const d = distance(a, b);
  return d <= a.r + b.r ? 0 : Math.ceil((d + SPARE - a.r - b.r) / (2 * R)) + (more.get(a.id + '>' + b.id) || 0);
}

// The fewest builds: from any linked area, through any of your team's waystations that aren't linked up yet, to the goal.
function chain(starts, loose, goal, more) {
  const nodes = [...starts, ...loose, goal], cost = nodes.map((n, i) => (i < starts.length ? n.home : Infinity)), prev = nodes.map(() => -1), done = nodes.map(() => false), end = nodes.length - 1;
  for (;;) {
    let u = -1;
    nodes.forEach((_, i) => { if (!done[i] && cost[i] < Infinity && (u < 0 || cost[i] < cost[u])) u = i; });
    if (u === end) break;
    done[u] = true;
    for (let v = starts.length; v < nodes.length; v++) {
      if (done[v]) continue;
      const c = cost[u] + needed(nodes[u], nodes[v], more) * 1e7 + distance(nodes[u], nodes[v]); // builds first, then distance
      if (c < cost[v]) { cost[v] = c; prev[v] = u; }
    }
  }
  const path = []; for (let i = end; i >= 0; i = prev[i]) path.unshift(nodes[i]);
  return path;
}

// The nearest place to `at` that's allowed, if there is one.
function nearestOk(at, ok, most) {
  if (ok(at)) return at;
  for (let m = 60; m <= most; m += 60) for (let i = 0; i < 24; i++) { const q = move(at, (i / 24) * Math.PI * 2, m); if (ok(q)) return q; }
  return null;
}
// The outline of everywhere allowed that you can see from the spot in a straight line. Always safe: all of it is allowed.
function windowOf(at, ok, most) {
  const ring = [];
  for (let i = 0; i < 72; i++) {
    const ang = (i / 72) * Math.PI * 2; let lo = 0, hi = 0;
    while (hi < most) { hi = Math.min(most, hi + 50); if (!ok(move(at, ang, hi))) break; lo = hi; }
    if (lo < hi) for (let k = 0; k < 4; k++) { const mid = (lo + hi) / 2; if (ok(move(at, ang, mid))) lo = mid; else hi = mid; }
    const q = move(at, ang, lo); ring.push([q.lng, q.lat]);
  }
  ring.push(ring[0]);
  return ring;
}
export function inWindow(spot, pos) {
  let inside = false; const r = spot.ring;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > pos.lat) !== (r[j][1] > pos.lat) && pos.lng < ((r[j][0] - r[i][0]) * (pos.lat - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) inside = !inside;
  return inside;
}

// p: the player (without any travel camp). all: everything built. trip(goal, all): { mins, stops, nest } for the quickest
// flight there with those buildings, or null if there isn't one.
// goal.r: how far the goal itself reaches (another of your nests, to join it up), or nothing for a flag.
// kind: 'waystation' or 'secret'. seen: for secret ones, the buildings you can see (they need a little space between them).
export function planWays(p, all, goal, t, trip, kind = 'waystation', seen = []) {
  const team = all.filter((s) => s.kind === 'waystation' && s.team === p.team);
  // Everywhere birds can really fly from: joined to a nest, link by link. (A great tree always counts as ground you can
  // reach, but one standing on its own is no use until something joins it up.)
  const sources = reachSources(p, all, t), starts = sources.filter((s) => s.kind === 'nest');
  const got = new Set(starts); for (let i = 0; i < starts.length; i++) for (const s of sources) if (!got.has(s) && distance(starts[i], s) <= starts[i].r + s.r) { got.add(s); starts.push(s); }
  for (const s of starts) s.home = Math.min(...p.nests.map((n) => distance(n, s)));
  const linked = new Set(starts.map((s) => s.id));
  if (!starts.length) return null;
  const loose = all.filter((s) => !linked.has(s.id) && (team.includes(s) || (s.kind === 'tree' && s.team === p.team) || (s.kind === 'secret' && s.owner === p.id))).map((s) => ({ lat: s.lat, lng: s.lng, r: s.kind === 'tree' ? TREE.reach(s.stage || 1) : R, kind: s.kind, id: s.id, loose: true }));
  const end = { lat: goal.lat, lng: goal.lng, r: goal.r || 0, kind: 'goal', id: 'goal' };
  // Where the game lets you build at all.
  const taken = kind === 'secret' ? seen : team, gap = kind === 'secret' ? STRUCT_GAP + 2 : AREA.waystation.r + 10;
  const free = (q) => taken.every((w) => distance(w, q) >= gap) && [...p.nests, ...(goal.r ? [goal] : [])].every((n) => distance(n, q) >= AWAY_FROM_NEST + 10);
  // The buildings there'd be with the plan done: new ones, and any knocked-out one on the way back in action.
  const withPlan = (spots, used) => [...all.map((s) => (used.has(s.id) ? { ...s, disabledUntil: 0 } : s)), ...spots.map((s, i) => ({ id: `plan${i}`, kind, team: p.team, owner: p.id, lat: s.lat, lng: s.lng, built: t }))];

  // --- as few as possible ---
  // If a stretch turns out to have no room (other waystations in the way), go round or allow one more there, and try again.
  const more = new Map(); let path, few, blocked;
  for (let go = 0; go < 12; go++) {
    path = chain(starts, loose, end, more); few = []; blocked = null;
    for (let k = 1; k < path.length && !blocked; k++) {
      const a = path[k - 1], b = path[k], n = needed(a, b, more), full = a.r + b.r + 2 * R * n;
      // Leave some give for the spots either side, so building at the edge of one window doesn't use up the others.
      const slack = full - distance(a, b), give = (links) => Math.min(60, links ? (slack * 0.5 * links) / n : Math.min(1, slack * 0.1));
      let last = a; // each spot also has to link to the one before
      for (let i = 1; i <= n; i++) {
        const maxA = a.r + R + 2 * R * (i - 1) - give(i - 1), maxB = b.r + R + 2 * R * (n - i) - give(n - i);
        const ok = (q) => distance(q, a) <= maxA && distance(q, b) <= maxB && free(q);
        // The middle of where it could go, sharing the slack evenly between the links still to come.
        const L = distance(last, b), left = n - i + 1, mid = last.r + R - (last.r + b.r + 2 * R * left - L) / (left + 1);
        const at = nearestOk(between(last, b, mid / (L || 1)), (q) => ok(q) && distance(q, last) <= last.r + R && few.every((f) => distance(f, q) >= gap), 2 * R);
        if (!at) { blocked = a.id + '>' + b.id; break; }
        few.push({ ...at, ring: windowOf(at, ok, 2 * R) }); last = { ...at, r: R };
      }
    }
    if (!blocked) break;
    more.set(blocked, (more.get(blocked) || 0) + 1);
  }
  const mend = path.filter((x) => x.loose).map((x) => x.id), used = new Set(mend), fewTrip = blocked ? null : trip(goal, withPlan(few, used));
  const out = { now: trip(goal, all), few: { spots: few, trip: fewTrip, blocked: !fewTrip }, mend, path };

  // --- closer together, for speed: fill the gaps along the same way there ---
  if (!fewTrip || kind === 'secret') return out;
  const known = new Map(all.map((s) => [s.id, s]));
  const stops = [fewTrip.nest, ...fewTrip.stops.filter((s) => known.has(s.id)), end], fast = [];
  for (let k = 1; k < stops.length; k++) {
    const a = stops[k - 1], b = stops[k], L = distance(a, b), g0 = k === 1 ? FAST_END : FAST_GAP, g1 = b === end && !goal.r ? FAST_END : FAST_GAP;
    if (L < g0 + g1) continue;
    const n = Math.floor((L - g0 - g1) / FAST_GAP) + 1, extra = (L - g0 - g1 - (n - 1) * FAST_GAP) / (n + 1);
    for (let i = 0; i < n; i++) {
      const ok = (q) => free(q) && fast.every((f) => distance(f, q) >= AREA.waystation.r + 2 * FAST_WINDOW + 10);
      const at = nearestOk(between(a, b, (g0 + extra + i * (FAST_GAP + extra)) / L), ok, 600);
      if (at) fast.push({ ...at, ring: windowOf(at, (q) => free(q), FAST_WINDOW) });
    }
  }
  const fastTrip = fast.length > few.length ? trip(goal, withPlan(fast, used)) : null;
  if (fastTrip && fastTrip.mins < fewTrip.mins - 1) out.fast = { spots: fast, trip: fastTrip };
  return out;
}

// Growing your range without a place in mind: the best spots for one more waystation, out from one of your nests.
// from: the nest. dir: a compass bearing (radians, clockwise from north), or null for any way. places: [{ lat, lng, res }],
// every outpost you know of. Each spot is one build by itself. Best first: { lat, lng, ring, reach, link, places, diamonds }.
// reach: the outline of what birds could reach from it. link: what it joins on to. places: outposts it brings into range.
export const outline = (at, r) => { const ring = []; for (let i = 0; i <= 64; i++) { const q = move(at, (i / 64) * Math.PI * 2, r); ring.push([q.lng, q.lat]); } return ring; };
const GROW_ARC = 35 * Math.PI / 180;
// kind and seen: as for planWays.
export function planGrow(p, all, from, dir, places, t, kind = 'waystation', seen = [], most = 3) {
  const [kx, ky] = scale(from.lat), flat = (q) => [(q.lng - from.lng) * kx, (q.lat - from.lat) * ky], gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const sources = reachSources(p, all, t).map((s) => ({ ...s, at: flat(s) })), base = sources.filter((s) => s.id === from.id);
  const got = new Set(base); for (let i = 0; i < base.length; i++) for (const s of sources) if (!got.has(s) && distance(base[i], s) <= base[i].r + s.r) { got.add(s); base.push(s); }
  const taken = (kind === 'secret' ? seen : all.filter((s) => s.kind === 'waystation' && s.team === p.team)).map(flat), apart = kind === 'secret' ? STRUCT_GAP + 5 : AREA.waystation.r + 20, nests = p.nests.map(flat);
  const known = places.map((o) => ({ at: flat(o), res: o.res })).filter((o) => !sources.some((s) => gap(s.at, o.at) <= s.r));
  const grid = []; for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (Math.hypot(x, y) <= 4.4) grid.push([(x / 4.4) * R, (y / 4.4) * R]);
  const back = (v) => ({ lat: from.lat + v[1] / ky, lng: from.lng + v[0] / kx });
  const way = (v) => { if (dir == null) return true; const d = Math.abs(Math.atan2(v[0], v[1]) - dir) % (2 * Math.PI); return Math.min(d, 2 * Math.PI - d) <= GROW_ARC; };
  const ok = (v) => way(v) && base.some((s) => gap(s.at, v) <= s.r + R - 25) && taken.every((w) => gap(w, v) >= apart) && nests.every((n) => gap(n, v) >= AWAY_FROM_NEST + 10);
  const look = (v) => {
    const mine = known.filter((o) => gap(o.at, v) <= R), diamonds = mine.filter((o) => o.res === 'diamonds').length;
    const area = grid.filter((g) => { const q = [v[0] + g[0], v[1] + g[1]]; return !sources.some((s) => gap(s.at, q) <= s.r); }).length / grid.length;
    // New ground counts most, then outposts (a diamond mine as much as ten), then how far it gets you the way you want to go.
    return { v, area, places: mine.length, diamonds, score: area + Math.min(1, (mine.length + 9 * diamonds) / 30) + (dir == null ? 0 : 0.25 * (v[0] * Math.sin(dir) + v[1] * Math.cos(dir)) / R) };
  };
  let found = [];
  for (const s of base) for (let i = 0; i < 48; i++) for (const k of [200, 500, 900]) {
    const m = s.r + R - k, v = [s.at[0] + Math.sin((i / 48) * Math.PI * 2) * m, s.at[1] + Math.cos((i / 48) * Math.PI * 2) * m];
    if (ok(v)) { const x = look(v); if (x.area >= 0.15) found.push(x); }
  }
  found.sort((a, b) => b.score - a.score);
  const spots = [];
  while (found.length && spots.length < (dir == null ? most : 1)) {
    const s = found[0], at = back(s.v), link = base.filter((x) => gap(x.at, s.v) <= x.r + R).sort((a, b) => gap(a.at, s.v) - a.r - gap(b.at, s.v) + b.r)[0];
    const mine = places.filter((o) => distance(o, at) <= R && !inReach(sources, o)); // exactly, now it's only one spot
    spots.push({ ...at, places: mine.length, diamonds: mine.filter((o) => o.res === 'diamonds').length, link: { lat: link.lat, lng: link.lng }, reach: outline(at, R),
      ring: windowOf(at, (q) => { const v = flat(q); return ok(v) && look(v).score >= s.score * 0.85; }, 600) });
    found = found.filter((x) => gap(x.v, s.v) > 1.5 * R); // the next one somewhere different
  }
  return spots;
}

// Where the game lets a tower or banner go. seen: buildings you can see (they need a little space between them).
// q => true or false. sources: how far your birds reach.
export function allowed(kind, p, seen, sources) {
  const own = seen.filter((s) => s.kind === kind && s.team === p.team), rivals = kind === 'tower' ? seen.filter((s) => s.kind === 'tower' && s.team !== p.team) : [];
  return (q) => p.nests.every((n) => distance(n, q) >= AWAY_FROM_NEST + 5) && own.every((s) => distance(s, q) >= AREA[kind].r + 5) && rivals.every((s) => distance(s, q) >= RIVAL_TOWER_GAP + 5)
    && seen.every((s) => distance(s, q) >= STRUCT_GAP + 2) && inReach(sources, q);
}

// Watchtowers: spots that each cover as many of these outposts as they can, best first. A new tower is level 1.
// Returns { spots: [{ lat, lng, ring, covers: [outposts] }], left: outposts nothing can cover }.
export function planTowers(targets, ok, most = 8) {
  const range = TOWER.range(1) - 5, spots = []; let left = [...targets];
  const free = (q) => ok(q) && spots.every((s) => distance(s, q) >= AREA.tower.r + 5);
  while (left.length && spots.length < most) {
    let best = null;
    for (const o of left) {
      const close = left.filter((x) => distance(x, o) <= 2 * range);
      if (best && close.length < best.covers.length) continue;
      for (let m = 0; m <= range; m += 32) for (let i = 0, n = m ? Math.ceil((m * 2 * Math.PI) / 32) : 1; i < n; i++) {
        const q = move(o, (i / n) * Math.PI * 2, m), d = close.map((x) => distance(x, q)), covers = close.filter((_, k) => d[k] <= range);
        if (!covers.length || (best && covers.length < best.covers.length)) continue;
        const give = range - Math.max(...d.filter((x) => x <= range)) - (Math.min(...d) < 120 ? range : 0); // the more to spare, the bigger the area (but not right on top of an outpost, if there's a choice)
        if (best && covers.length === best.covers.length && give <= best.give) continue;
        if (free(q)) best = { ...q, covers, give };
      }
    }
    if (!best) break;
    best.ring = windowOf(best, (q) => free(q) && best.covers.every((o) => distance(o, q) <= range), 2 * range);
    spots.push(best); left = left.filter((o) => !best.covers.includes(o));
  }
  return { spots, left };
}

// Banners. ground: the ground as far as you know it. ours: your team's outposts near here. want: { pair: [a, b] } to join two
// outposts' ground, { push: rival outpost } to take ground off it, or {} for the best places to join patches up.
// Returns { spots: [{ lat, lng, ring, count, joins, up, area }], why }.
export function planBanners(p, ground, ours, ok, want, most = 3) {
  const can = (q) => ok(q) && ground.canPlant(q, p.team), pa = want.pair?.map((o) => ground.at(o));
  if (pa?.some((x) => x?.team !== p.team)) return { spots: [], why: 'lost' };
  if (pa && pa[0] === pa[1]) return { spots: [], why: 'joined' };
  const target = want.push && ground.at(want.push);
  if (want.push && (!target || target.team === p.team)) return { spots: [], why: 'none' };
  const look = (q) => {
    const x = ground.tryPush(q, p.team), area = target ? x.won.get(target) || 0 : 0;
    if (pa ? !pa.every((k) => x.joins.includes(k)) : target ? area < 2500 : x.joins.length < 2) return null;
    const big = Math.max(0, ...x.joins.map((k) => k.count)); if (!target && x.count <= big) return null;
    const up = tierOf(x.count).at > tierOf(big).at ? tierOf(x.count) : null;
    return { ...x, area, up, score: target ? area : (up ? 1000 * up.at : 0) + 20 * (x.count - big) + x.count };
  };
  // Everywhere a banner could matter, on a 75 m grid.
  const round = pa ? want.pair : target ? [want.push] : ours, [kx, ky] = scale((round[0] || p.nests[0]).lat), found = [], done = new Set(), span = pa ? Math.max(900, distance(...want.pair)) : 900;
  // Joining needs two patches within reach, so most places can be ruled out quickly.
  const holds = target ? [] : ours.map((o) => ({ o, k: ground.at(o) })).filter((x) => x.k?.team === p.team && (!pa || pa.includes(x.k)));
  const hope = (q) => { let first = null; for (const { o, k } of holds) if (k !== first && Math.abs(o.lat - q.lat) < 0.0065 && distance(o, q) < 700) { if (first) return true; first = k; } return false; };
  for (const o of round) for (let y = -span; y <= span; y += 75) for (let x = -span; x <= span; x += 75) {
    const gx = Math.round((o.lng * kx + x) / 75), gy = Math.round((o.lat * ky + y) / 75), key = gx + '_' + gy; if (done.has(key)) continue; done.add(key);
    const q = { lat: (gy * 75) / ky, lng: (gx * 75) / kx }, r = (target || hope(q)) && look(q); if (r && can(q)) found.push({ ...q, ...r });
  }
  // Of equally good places, the one with the most others like it round it: the middle of the area.
  const spots = []; let list = found;
  while (list.length && spots.length < (pa || target ? 1 : most)) {
    const top = Math.max(...list.map((f) => f.score)), good = list.filter((f) => f.score >= (target ? top * 0.9 : top));
    const s = good.map((f) => ({ f, n: good.filter((h) => distance(h, f) < 160).length })).sort((a, b) => b.n - a.n)[0].f;
    const same = (q) => { if (spots.some((z) => distance(z, q) < AREA.banner.r + 5)) return false; const r = look(q); return !!r && (target ? r.area >= s.area * 0.7 : r.count >= s.count && s.joins.every((k) => r.joins.includes(k))) && can(q); };
    if (same(s)) spots.push({ ...s, ring: windowOf(s, same, 500) });
    // The next one has to do something new.
    list = list.filter((f) => f !== s && distance(f, s) >= AREA.banner.r + 5 && !f.joins.every((k) => s.joins.includes(k)));
  }
  return { spots, why: spots.length ? '' : 'far' };
}
