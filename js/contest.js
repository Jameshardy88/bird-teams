// The weekly team contest. The map is split into local areas, each the land nearest one town or village (places/areas.json, made by
// tools/areas.mjs), and every area has a contest of its own from Monday to Monday. Whatever you do scores where you do it.
// Like the team journey, each player keeps one small record of their own points for each area and week (cells/con-<area>-<week>, see
// store.js) and phones add them up, so nobody can write over anybody. Holding outposts scores while you're away: a record says how many
// points an hour it's earning (r) and since when (at), so every phone works out the same total, right up to the end of the week.
// Yours: p.con = { w, at: { [area]: { name, lat, lng, p: points, h: of which from holding, r, t, n: { kind: times }, seen: { kind: [ids] }, sent } }, wait: [] }
// and p.conWas for the last week you scored in, with got: 1 once its rewards are collected. p.conWins counts areas won.
import { TEAMS, distance, hash, seeded } from './rules.js?v=330';
import { weekOf } from './events.js?v=330';
import { rosterOf } from './npc.js?v=330';
import { cellOf } from './store.js?v=330';

const HOUR = 3600e3, WEEK = 168 * HOUR, START = Date.UTC(2024, 0, 1);
// pts: what one is worth. most: how many count in one area in a week, so nobody can win by doing one thing over and over. once: each place only counts once a week.
export const SCORES = {
  take: { pts: 10, most: 15, once: true, icon: '🚩', name: 'Take an outpost' }, raid: { pts: 10, most: 8, icon: '🪓', name: 'Knock down a rival\'s build' },
  help: { pts: 12, most: 12, icon: '🤝', name: 'Help a teammate hold off an attack' }, tend: { pts: 5, most: 20, icon: '🌳', name: 'Tend a great tree' },
  defend: { pts: 4, most: 20, icon: '🛡️', name: 'Fight off an attack' }, visit: { pts: 3, most: 60, once: true, icon: '📍', name: 'Walk to a place' },
};
export const HOLD = { day: 2, most: 10 }; // points a day for each outpost you hold, and how many count in one area
export const BEST = 3;      // your best areas that count
export const WIN_MIN = 20;  // points of your own you need in an area to share in its win
const MOST = 1000, NPCS = 2, FULL = 150; // a record claiming more points than MOST is broken. FULL: points that make somebody a whole player when team sizes are compared
export const TIERS = [{ at: 40, r: { gold: 20, feathers: 5 } }, { at: 120, r: { gold: 30, feathers: 10 } }, { at: 250, r: { gold: 40, diamonds: 2 } }, { at: 450, r: { gold: 60, diamonds: 3 } }];
export const WIN = { gold: 30, feathers: 10, diamonds: 1 };
const TITLES = [[1, 'Local Hero'], [5, 'Pride of the Parish'], [20, 'County Champion'], [50, 'Legend of the Land']];
export const contestTitles = (p) => TITLES.filter(([n]) => (p.conWins || 0) >= n).map(([, x]) => x);
export const startOf = (w) => START + (w - weekOf(START)) * WEEK, endOf = (w) => startOf(w) + WEEK;

// ---------- areas ----------
let areas = null, grid = null; const G = 0.1, GX = 0.16, known = new Map();
export const areaId = (lat, lng) => `${Math.round(lat * 1000)}_${Math.round(lng * 1000)}`;
export function setAreas(list) {
  areas = list.map(([name, lat, lng]) => ({ id: areaId(lat, lng), name, lat, lng })); grid = new Map(); known.clear();
  for (const a of areas) { const k = `${Math.floor(a.lat / G)}_${Math.floor(a.lng / GX)}`; if (grid.has(k)) grid.get(k).push(a); else grid.set(k, [a]); }
}
export const areasIn = () => !!areas;
function around(lat, lng) { const y = Math.floor(lat / G), x = Math.floor(lng / GX), out = []; for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) out.push(...(grid.get(`${y + i}_${x + j}`) || [])); return out; }
// The area a spot is in. Far from any town we know of (or abroad), the map is cut into plain squares instead.
export function areaAt(lat, lng) {
  if (!areas) return null; const key = `${lat.toFixed(5)},${lng.toFixed(5)}`; if (known.has(key)) return known.get(key);
  let best = null, d = 15000; for (const a of around(lat, lng)) { const m = distance(a, { lat, lng }); if (m < d) { d = m; best = a; } }
  if (!best) { const y = (Math.floor(lat / 0.045) + 0.5) * 0.045, x = (Math.floor(lng / 0.075) + 0.5) * 0.075; best = { id: 'g' + areaId(y, x), name: 'Your local area', lat: y, lng: x, plain: true }; }
  if (known.size > 3000) known.clear(); known.set(key, best); return best;
}
// Its outline and its neighbours, in metres from its middle (x east, y north), for the little map.
export function areaShape(a) {
  const kx = 111320 * Math.cos((a.lat * Math.PI) / 180), to = (b) => [(b.lng - a.lng) * kx, (b.lat - a.lat) * 111320]; if (a.plain || !areas) { const x = 0.0375 * kx, y = 0.0225 * 111320; return { edge: [[-x, -y], [x, -y], [x, y], [-x, y]], next: [] }; }
  let edge = Array.from({ length: 24 }, (_, i) => [Math.cos((i / 12) * Math.PI) * 9000, Math.sin((i / 12) * Math.PI) * 9000]); const next = [];
  for (const b of around(a.lat, a.lng).filter((q) => q.id !== a.id).map((q) => ({ name: q.name, at: to(q) })).sort((p, q) => Math.hypot(...p.at) - Math.hypot(...q.at))) {
    const [bx, by] = b.at, half = (bx * bx + by * by) / 2, side = ([x, y]) => half - x * bx - y * by, out = []; let cut = false;
    edge.forEach((p, i) => { const q = edge[(i + 1) % edge.length], s = side(p), u = side(q); if (s >= 0) out.push(p); else cut = true; if (s >= 0 !== u >= 0) { const k = s / (s - u); out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); } }); edge = out; if (cut) next.push(b);
  }
  return { edge, next };
}

// ---------- your points ----------
// Yours for the week we're in, putting last week's aside when a new one starts.
export function conNow(p, t) {
  const w = weekOf(t);
  if (p.con?.w !== w) {
    if (p.con && Object.values(p.con.at).some((a) => total(a, p.con.w, t))) { p.conPast = Object.fromEntries([...Object.entries(p.conPast || {}), [p.con.w, weekTotal(p.con, t)]].filter(([x]) => +x > w - 20)); for (const a of Object.values(p.con.at)) { delete a.seen; delete a.sent; } p.conWas = p.con; delete p.conWas.wait; }
    p.con = { w, at: {}, wait: [] };
  }
  return p.con;
}
const total = (a, w, t) => Math.min(MOST, (a.p || 0) + (a.r || 0) * Math.max(0, Math.min(t, endOf(w)) - Math.max(a.t || 0, startOf(w))) / HOUR);
export const pointsAt = (k, id, t) => (k?.at[id] ? Math.floor(total(k.at[id], k.w, t) + 1e-3) : 0);
// All your points in a week, from every area: what a season counts (seasons.js). Finished weeks are kept in p.conPast = { [week]: points }.
export const weekTotal = (k, t) => Object.keys(k?.at || {}).reduce((n, id) => n + pointsAt(k, id, t), 0);
const mineAt = (k, a) => (k.at[a.id] ||= { name: a.name, lat: a.lat, lng: a.lng, p: 0, h: 0, r: 0, t: 0, n: {}, seen: {} });
const settle = (a, w, t) => { const x = total(a, w, t); a.h += x - a.p; a.p = x; a.t = t; };
// Something that scores, at a spot. Gives the points earned, 0 if it doesn't count. Before the areas have loaded it waits its turn.
export function score(p, kind, at, key, t) {
  const k = conNow(p, t), s = SCORES[kind]; if (!Number.isFinite(at?.lat) || !Number.isFinite(at?.lng)) return 0;
  if (!areas) { if (k.wait.length < 60 && !k.wait.some((x) => s.once && x[0] === kind && x[3] === key)) k.wait.push([kind, at.lat, at.lng, key || '']); return 0; }
  const a = mineAt(k, areaAt(at.lat, at.lng)), had = a.n[kind] || 0; if (had >= s.most) return 0;
  if (s.once) { const ids = (a.seen[kind] ||= []); if (ids.includes(key)) return 0; ids.push(key); }
  a.n[kind] = had + 1; settle(a, k.w, t); a.p += s.pts; return s.pts;
}
// What you're holding now: a list of the outposts with your birds in.
export function holding(p, outposts, t) {
  if (!areas) return; const k = conNow(p, t), n = {};
  for (const [kind, lat, lng, key] of k.wait.splice(0)) score(p, kind, { lat, lng }, key, t);
  for (const o of outposts) { const a = areaAt(o.lat, o.lng); n[a.id] = (n[a.id] || 0) + 1; mineAt(k, a); }
  for (const [id, a] of Object.entries(k.at)) { const r = (Math.min(HOLD.most, n[id] || 0) * HOLD.day) / 24; if (Math.abs(r - a.r) > 1e-9) { settle(a, k.w, t); a.r = r; } a.o = n[id] || 0; }
}
export const recordOf = (p, a) => ({ lat: 0, lng: 0, name: String(p.name || '').slice(0, 24), team: p.team, p: Math.round(a.p * 1e4) / 1e4, r: Math.round(a.r * 1e7) / 1e7, t: a.t });
export const sentKey = (r) => `${r.p}|${r.r}|${r.team}|${r.name}`;

// ---------- how a contest stands ----------
const ok = (r) => r && TEAMS[r.team] && Number.isFinite(r.p) && r.p >= 0 && r.p <= MOST;
const worth = (r, w, t) => Math.floor(total({ p: r.p, r: Number.isFinite(r.r) ? Math.min(Math.max(0, r.r), (HOLD.most * HOLD.day) / 24) : 0, t: Number.isFinite(r.t) ? r.t : endOf(w) }, w, t) + 1e-3);
// recs: everyone's records for the week, before: everyone's from the week before it. mine: your own part of p.con, the one to trust for you.
// NPCs make every team up to two players, stepping aside for each real one who scored WIN_MIN there last week, so there's always a contest.
// How well they do follows how well people did there last week.
export function standing({ id, lat, lng, w, recs, before, p, mine, t }) {
  const at = Math.min(t, endOf(w)), who = Object.entries(recs || {}).filter(([q, r]) => q !== p.id && ok(r)).map(([q, r]) => ({ id: q, name: String(r.name || 'A player').slice(0, 24), team: r.team, pts: worth(r, w, at) }));
  if (mine) who.push({ id: p.id, name: p.name, team: p.team, pts: Math.floor(total(mine, w, at) + 1e-3), me: true });
  const past = Object.values(before || {}).filter(ok).map((r) => worth(r, w - 1, endOf(w - 1))).filter((x) => x > 0), usual = Math.min(350, Math.max(60, past.length ? past.reduce((a, x) => a + x, 0) / past.length : 90)), part = Math.max(0, Math.min(1, (at - startOf(w)) / WEEK));
  const real = {}, npcs = (team) => Math.max(0, NPCS - (real[team] || 0)); for (const x of Object.values(before || {}).filter(ok)) if (worth(x, w - 1, endOf(w - 1)) >= WIN_MIN) real[x.team] = (real[x.team] || 0) + 1;
  for (const n of rosterOf(cellOf(lat, lng)).filter((x) => x.i < npcs(x.team))) { const rnd = seeded(hash(`con${id}-${w}-${n.team}-${n.i}`)); for (let i = 0; i < 4; i++) rnd(); who.push({ id: n.id, name: n.name, team: n.team, npc: true, pts: Math.floor(usual * (0.4 + 0.8 * rnd()) * part) }); }
  // Smaller teams get a boost, set by how many played for each last week, so scoring never costs your own team anything.
  const sizes = {}; for (const x of Object.values(before || {}).filter(ok)) sizes[x.team] = (sizes[x.team] || 0) + Math.min(1, worth(x, w - 1, endOf(w - 1)) / FULL);
  const teams = Object.keys(TEAMS).map((team) => { const l = who.filter((x) => x.team === team); return { team, sum: l.reduce((a, x) => a + x.pts, 0), size: npcs(team) + (sizes[team] || 0) }; }), big = Math.max(...teams.map((x) => x.size));
  for (const x of teams) { x.boost = Math.min(3, Math.round((big / x.size) ** 0.75 * 20) / 20); x.score = Math.round(x.sum * x.boost); }
  teams.sort((a, b) => b.score - a.score || (b.team === p.team) - (a.team === p.team) || (a.team < b.team ? -1 : 1)); const top = teams[0].score;
  return { teams, who: who.filter((x) => x.pts > 0).sort((a, b) => b.pts - a.pts || (a.id < b.id ? -1 : 1)), winners: top > 0 ? teams.filter((x) => x.score === top).map((x) => x.team) : [], place: teams.filter((x) => x.score > teams.find((y) => y.team === p.team).score).length + 1 };
}
// Your best areas in a week, the ones that count.
export const bestOf = (k, t) => Object.keys(k?.at || {}).map((id) => ({ id, ...k.at[id], pts: pointsAt(k, id, t) })).filter((a) => a.pts > 0).sort((a, b) => b.pts - a.pts || (a.id < b.id ? -1 : 1)).slice(0, BEST);
// What a finished week earned you. stands: { [area]: standing } for your best areas.
export function earned(p, k, stands) {
  const best = bestOf(k, endOf(k.w)), pts = best.reduce((a, x) => a + x.pts, 0), won = best.filter((a) => a.pts >= WIN_MIN && stands[a.id]?.winners.includes(p.team)), tiers = TIERS.filter((x) => pts >= x.at), sum = {};
  for (const r of [...tiers.map((x) => x.r), ...won.map(() => WIN)]) for (const [q, n] of Object.entries(r)) sum[q] = (sum[q] || 0) + n;
  return { best, pts, won, tiers: tiers.length, sum };
}
