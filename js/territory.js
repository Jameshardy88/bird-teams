// Territory: like spilled paint. Every outpost a team holds spreads that team's colour over the ground around it.
// More birds and more time held make it spread further. Teammates' ground joins into patches, and where two teams
// meet the stronger side pushes the border back. Banners push for 3 days; great trees are lasting anchors.
// Nests never colour the ground: that would give away where people live.
import { distance } from './rules.js?v=211';
import { bannerLife, BANNER, TREE } from './structures.js?v=211';

export const GROUND = {
  base: 150, perRoot: 56, max: 450,    // metres an outpost covers: base + perRoot x the square root of its birds
  settleDays: 3, fresh: 0.5,           // birds at an outpost just taken count half, building to full over 3 days
  bannerPush: 4,                       // how hard a banner pushes at its own spot (an outpost with 8 birds is about 3)
  treePush: (stage) => 3 + stage,
  // What a patch of joined-up outposts gives. mine: extra pay. slow: enemy birds over it. warnMins: attacks show sooner.
  tiers: [
    { at: 3, mine: 0.1, slow: 0, warnMins: 0 },
    { at: 6, mine: 0.2, slow: 0.2, warnMins: 0 },
    { at: 10, mine: 0.3, slow: 0.2, warnMins: 20 },
  ],
  middle: 150, middleBonus: 0.15,      // your colour this far all round: the safe middle, where defenders fight 15% harder
  plantNear: 150,                      // banners go on your team's ground, or within this many metres of it
  scoreRadius: 1000,                   // "ground near you" means within this
};
const NONE = { at: 0, mine: 0, slow: 0, warnMins: 0 };
export const tierOf = (count) => GROUND.tiers.filter((x) => count >= x.at).pop() || NONE;
export const nextTier = (count) => GROUND.tiers.find((x) => count < x.at) || null;

// How far an outpost's colour reaches, in metres. heldDays: null if nobody knows when it was taken.
export function outpostSpread(birds, heldDays) {
  const settled = heldDays == null ? 1 : Math.min(1, Math.max(0, GROUND.fresh + ((1 - GROUND.fresh) * heldDays) / GROUND.settleDays));
  return Math.min(GROUND.max, GROUND.base + GROUND.perRoot * Math.sqrt(Math.max(0, birds) * settled));
}

// Everything that colours the ground. shown(record): whether you know how many birds are at an outpost. If you don't, it's
// drawn as if it held a single bird, so you can see whose ground it is but not how strong it is. hide: metres left off for that.
const UNKNOWN_R = GROUND.base + 40;
export function groundSources(outposts, structs, t, speed = 1, shown = () => true) {
  const out = [];
  for (const o of outposts) {
    if (!o?.owner || !o.team || o.lat == null) continue;
    const birds = Object.values(o.birds || {}).reduce((a, n) => a + (n > 0 ? n : 0), 0);
    const r = Math.round(outpostSpread(birds, o.takenAt ? ((t - o.takenAt) * speed) / 864e5 : null) / 5) * 5; // 5 m steps, so it isn't redrawn every second
    out.push({ id: o.id, outpost: true, team: o.team, lat: o.lat, lng: o.lng, r, w: r / 100, hide: shown(o) ? 0 : Math.max(0, r - UNKNOWN_R) });
  }
  for (const s of structs) {
    if (s.kind === 'banner' && bannerLife(s, t) > 0) out.push({ id: s.id, team: s.team, lat: s.lat, lng: s.lng, r: BANNER.radius, w: GROUND.bannerPush, hide: 0 });
    if (s.kind === 'tree') out.push({ id: s.id, team: s.team, lat: s.lat, lng: s.lng, r: TREE.radius(s.stage || 1), w: GROUND.treePush(s.stage || 1), hide: 0 });
  }
  return out;
}

// The ground is worked out on a grid of points 25 m apart. Groups of sources that can't touch get their own small grid,
// so birds stationed far away don't make one huge map.
const CELL = 25, KY = 110540, OUT = -0.5;
class Group {
  constructor(sources) {
    const kx = (this.kx = 111320 * Math.cos(((Math.floor(Math.min(...sources.map((s) => s.lat))) + 0.5) * Math.PI) / 180));
    const at = sources.map((s) => ({ ...s, x: (s.lng * kx) / CELL, y: (s.lat * KY) / CELL, rc: s.r / CELL }));
    this.x0 = Math.floor(Math.min(...at.map((s) => s.x - s.rc))) - 3; this.y0 = Math.floor(Math.min(...at.map((s) => s.y - s.rc))) - 3;
    const W = (this.W = Math.ceil(Math.max(...at.map((s) => s.x + s.rc))) + 4 - this.x0), H = (this.H = Math.ceil(Math.max(...at.map((s) => s.y + s.rc))) + 4 - this.y0);
    const N = W * H;
    // sum: all a team's push added up. edge: its strongest single push, running below zero just outside. known: the same, as much as you can see.
    this.teams = [...new Set(at.map((s) => s.team))].sort();
    const layers = (this.layers = this.teams.map(() => ({ sum: new Float32Array(N), edge: new Float32Array(N).fill(OUT), known: new Float32Array(N).fill(OUT) })));
    for (const s of at) {
      const L = layers[this.teams.indexOf(s.team)], R = s.rc + 2;
      for (let y = Math.ceil(s.y - R); y <= s.y + R; y++) for (let x = Math.ceil(s.x - R); x <= s.x + R; x++) {
        const v = s.w * (1 - Math.hypot(x - s.x, y - s.y) / s.rc), i = (y - this.y0) * W + (x - this.x0);
        if (v > 0) L.sum[i] += v;
        if (v > L.edge[i]) L.edge[i] = v;
        const seen = v - (s.w * s.hide) / s.r; // the same slope, starting further in
        if (seen > L.known[i]) L.known[i] = seen;
      }
    }
    // who owns each point (-1: nobody), then which patch it's part of
    const own = (this.own = new Int8Array(N).fill(-1)), patch = (this.patch = new Int32Array(N).fill(-1));
    for (let i = 0; i < N; i++) { let best = 0; for (let k = 0; k < layers.length; k++) if (layers[k].sum[i] > best) { best = layers[k].sum[i]; own[i] = k; } }
    this.patches = [];
    const todo = [];
    for (let i = 0; i < N; i++) {
      if (own[i] < 0 || patch[i] >= 0) continue;
      const id = this.patches.length, k = own[i];
      this.patches.push({ team: this.teams[k], count: 0, ids: [] });
      patch[i] = id; todo.push(i);
      while (todo.length) { const j = todo.pop(); for (const n of [j - 1, j + 1, j - W, j + W]) if (own[n] === k && patch[n] < 0) { patch[n] = id; todo.push(n); } }
    }
    for (const s of at) if (s.outpost) { const p = this.patches[patch[this.index(s)]]; if (p && p.team === s.team) { p.count++; p.ids.push(s.id); } }
  }
  index(pos) {
    const x = Math.round((pos.lng * this.kx) / CELL) - this.x0, y = Math.round((pos.lat * KY) / CELL) - this.y0;
    return x < 0 || y < 0 || x >= this.W || y >= this.H ? -1 : y * this.W + x;
  }
  // Outlines of one team's ground: [{ rings: [outer, ...holes], patch }]. The outlines of two teams that meet run along the same line.
  outlines(k, all) {
    const { W, H, layers } = this, me = layers[k], g = new Float32Array(W * H);
    for (let i = 0; i < g.length; i++) {
      let other = 0; for (let j = 0; j < layers.length; j++) if (j !== k && layers[j].sum[i] > other) other = layers[j].sum[i];
      let v = me.sum[i] > 0 ? me.sum[i] : Math.min(me.edge[i], 0);
      if (other > 0) v = Math.min(v, me.sum[i] - other);
      if (!all) v = Math.min(v, me.known[i]);
      g[i] = v;
    }
    // Walk round every grid square, joining the points where the edge crosses its sides (inside always on the left).
    const next = new Map(), pts = new Map(), inside = new Map();
    const cross = (i, j, key) => { if (!pts.has(key)) { const f = g[i] / (g[i] - g[j]), xi = i % W, yi = (i - xi) / W, xj = j % W, yj = (j - xj) / W; pts.set(key, [xi + (xj - xi) * f, yi + (yj - yi) * f]); } return key; };
    for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
      const a = y * W + x, b = a + 1, c = b + W, d = a + W;
      const n = (g[a] > 0) + (g[b] > 0) + (g[c] > 0) + (g[d] > 0); if (n === 0 || n === 4) continue;
      const sides = [[a, b, 2 * a], [b, c, 2 * b + 1], [c, d, 2 * d], [d, a, 2 * a + 1]];
      for (let s = 0; s < 4; s++) {
        const [i, j, key] = sides[s]; if (!(g[i] > 0 && !(g[j] > 0))) continue; // the edge leaves here...
        for (let q = 1; q < 4; q++) { const [m, o, key2] = sides[(s + 4 - q) % 4]; if (!(g[m] > 0) && g[o] > 0) { cross(i, j, key); cross(m, o, key2); next.set(key, key2); inside.set(key, i); break; } } // ...and came in here
      }
    }
    const outer = [], holes = [];
    while (next.size) {
      const start = next.keys().next().value, ring = []; let key = start;
      while (next.has(key)) { ring.push(pts.get(key)); const to = next.get(key); next.delete(key); key = to; }
      if (ring.length < 3) continue;
      let area = 0; for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length]; area += (p[0] * q[1] - q[0] * p[1]) / 2; }
      if (Math.abs(area) < 1) continue; // specks
      ring.push(ring[0]);
      (area > 0 ? outer : holes).push({ ring, area: Math.abs(area), patch: this.patch[inside.get(start)] });
    }
    outer.sort((p, q) => p.area - q.area);
    const has = (ring, [px, py]) => { let c = false; for (let i = 1; i < ring.length; i++) { const [x1, y1] = ring[i - 1], [x2, y2] = ring[i]; if (y1 > py !== y2 > py && px < ((x2 - x1) * (py - y1)) / (y2 - y1) + x1) c = !c; } return c; };
    const ll = (ring) => ring.map(([x, y]) => [+(((x + this.x0) * CELL) / this.kx).toFixed(6), +(((y + this.y0) * CELL) / KY).toFixed(6)]);
    const out = outer.map((o) => ({ o, rings: [ll(o.ring)], patch: this.patches[o.patch] || null }));
    for (const h of holes) out.find((x) => x.o.area > h.area && has(x.o.ring, h.ring[0]))?.rings.push(ll(h.ring));
    return out.map(({ rings, patch }) => ({ rings, patch }));
  }
}

export class Ground {
  constructor(sources) {
    this.groups = [];
    // Sources whose areas touch (with a little to spare) go in the same group.
    const left = [...sources];
    while (left.length) {
      const group = [left.pop()];
      for (let i = 0; i < group.length; i++) for (let j = left.length - 1; j >= 0; j--) if (Math.abs(group[i].lat - left[j].lat) < 0.02 && distance(group[i], left[j]) < group[i].r + left[j].r + 4 * CELL) group.push(left.splice(j, 1)[0]);
      // Always in the same order, so every phone adds things up the same way.
      this.groups.push(new Group(group.sort((a, b) => (a.id < b.id ? -1 : 1))));
    }
  }
  // The patch at a spot: { team, count (outposts joined up in it), ids }, or null where nobody holds the ground.
  at(pos) {
    for (const g of this.groups) { const i = g.index(pos); if (i >= 0 && g.patch[i] >= 0) return g.patches[g.patch[i]]; }
    return null;
  }
  teamAt(pos) { return this.at(pos)?.team || null; }
  // How many of 12 spots in a ring round pos are a team's ground.
  ring(pos, metres, team) {
    const kx = 111320 * Math.cos((pos.lat * Math.PI) / 180); let n = 0;
    for (let i = 0; i < 12; i++) { const a = (i / 6) * Math.PI; if (this.teamAt({ lat: pos.lat + (Math.sin(a) * metres) / KY, lng: pos.lng + (Math.cos(a) * metres) / kx }) === team) n++; }
    return n;
  }
  // Deep inside a team's ground: its colour all the way round.
  middle(pos, team) { return this.teamAt(pos) === team && this.ring(pos, GROUND.middle, team) === 12; }
  // On a team's ground, or close enough to its border to plant a banner.
  canPlant(pos, team) { return this.teamAt(pos) === team || [50, 100, GROUND.plantNear].some((m) => this.ring(pos, m, team) > 0); }
  // What one more push here (a banner, say) would do, without working all the ground out again: it only changes the ground
  // within its own reach. { joins: your patches it would link into one, count: outposts in that, won: Map of rival patch => square metres }
  tryPush(pos, team, r = BANNER.radius, w = GROUND.bannerPush) {
    const kx = this.groups[0]?.kx || 1, cx = (pos.lng * kx) / CELL, cy = (pos.lat * KY) / CELL, rc = r / CELL, n = Math.ceil(rc) + 1, X0 = Math.round(cx) - n, Y0 = Math.round(cy) - n, W = 2 * n + 1;
    const near = this.groups.filter((g) => X0 < g.x0 + g.W && X0 + W > g.x0 && Y0 < g.y0 + g.H && Y0 + W > g.y0);
    const ours = new Uint8Array(W * W), patch = new Array(W * W), won = new Map();
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      let mine = 0, other = 0, was = null; const X = X0 + x, Y = Y0 + y;
      for (const g of near) {
        const gx = X - g.x0, gy = Y - g.y0; if (gx < 0 || gy < 0 || gx >= g.W || gy >= g.H) continue;
        const i = gy * g.W + gx;
        g.layers.forEach((L, k) => { if (g.teams[k] === team) mine += L.sum[i]; else if (L.sum[i] > other) other = L.sum[i]; });
        if (g.patch[i] >= 0) was = g.patches[g.patch[i]];
      }
      mine += Math.max(0, w * (1 - Math.hypot(X - cx, Y - cy) / rc));
      const i = y * W + x; if (!(mine > other)) continue;
      ours[i] = 1; if (was?.team === team) patch[i] = was; else if (was) won.set(was, (won.get(was) || 0) + CELL * CELL);
    }
    // follow our ground across the area, noting which patches each piece touches
    const sets = [], seen = new Uint8Array(W * W);
    for (let i = 0; i < W * W; i++) {
      if (!ours[i] || seen[i]) continue;
      const set = new Set(), todo = [i]; seen[i] = 1;
      while (todo.length) { const j = todo.pop(), x = j % W; if (patch[j]) set.add(patch[j]); for (const q of [x ? j - 1 : -1, x < W - 1 ? j + 1 : -1, j - W, j + W]) if (q >= 0 && q < W * W && ours[q] && !seen[q]) { seen[q] = 1; todo.push(q); } }
      const same = sets.filter((s) => [...set].some((x) => s.has(x)));
      for (const s of same) { for (const x of s) set.add(x); sets.splice(sets.indexOf(s), 1); }
      if (set.size) sets.push(set);
    }
    const total = (s) => [...s].reduce((a, x) => a + x.count, 0), best = sets.filter((s) => s.size > 1).sort((a, b) => total(b) - total(a))[0];
    return { joins: best ? [...best] : [], count: best ? total(best) : 0, won };
  }
  // How much a straight flight is slowed by crossing other teams' bigger patches (0 to 0.2).
  slow(from, to, myTeam) {
    const N = 20; let sum = 0;
    for (let i = 0; i <= N; i++) { const k = i / N, p = this.at({ lat: from.lat + (to.lat - from.lat) * k, lng: from.lng + (to.lng - from.lng) * k }); if (p && p.team !== myTeam) sum += tierOf(p.count).slow; }
    return sum / (N + 1);
  }
  // For drawing: every patch as you'd see it. Your own team's borders are always exact; other teams' ground is a
  // standard size round outposts you haven't scouted. [{ team, count, rings }] with rings of [lng, lat].
  shapes(myTeam) {
    return this.groups.flatMap((g) => g.teams.flatMap((team, k) => g.outlines(k, team === myTeam).map((x) => ({ team, count: team === myTeam ? x.patch?.count || 0 : 0, rings: x.rings }))));
  }
  // The share of the land round a spot each team holds, counting only ground you can see: { eagle: 0.42, ... }.
  shares(pos, myTeam, radius = GROUND.scoreRadius) {
    const kx = 111320 * Math.cos((pos.lat * Math.PI) / 180), step = 50, by = {}; let n = 0;
    for (let y = -radius; y <= radius; y += step) for (let x = -radius; x <= radius; x += step) {
      if (x * x + y * y > radius * radius) continue; n++;
      const q = { lat: pos.lat + y / KY, lng: pos.lng + x / kx };
      for (const g of this.groups) {
        const i = g.index(q); if (i < 0 || g.own[i] < 0) continue;
        const team = g.teams[g.own[i]];
        if (team === myTeam || g.layers[g.own[i]].known[i] > 0) by[team] = (by[team] || 0) + 1;
        break;
      }
    }
    for (const k of Object.keys(by)) by[k] /= n;
    return by;
  }
}
