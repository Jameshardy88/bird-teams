// NPC players: computer-run members of the four teams who fill in where there aren't enough real players nearby.
//
// There's no server making their moves. Whichever phone is open in an area makes them, a turn at a time:
//   - Who they are (name, team, style, hours) is worked out from the map square they live in, so every phone agrees.
//   - Each square keeps one small shared record with the time of its last turn. A phone has to claim a turn there
//     before making it, so two phones never make the same move twice.
//   - Their attacks are noted on the target like anyone else's (its `inbound` list), and any phone can settle one that has landed.
// They play by the same rules as people: same fights, same limits, same rewards for beating them.
import { battle, battleSay } from './conditions.js?v=329';
import { TEAMS, SHARE, STASH, PIGEON, MILE, waveOf, guardWorth, outpostDefence, outpostRate, birdStrength, fight, lose, distance, hash, seeded, defaultPigeons, travelMinutes, AMBUSH } from './rules.js?v=329';
import { cellOf } from './store.js?v=329';
import { wetSpot } from './places.js?v=329';
import { levelFor } from './unlocks.js?v=329';
import { allStructures, areaClash, rivalTowerClash, birdsAt, towerCap, distToPath, today, growTree, TOWER, TREE, STRUCTS, STAGE_NAMES, STRUCT_GAP, AWAY_FROM_NEST } from './structures.js?v=329';

const HOUR = 3600e3, DAY = 24 * HOUR;
export const NPC = {
  perTeam: 2,          // each team is topped up to this many players in a square (about 2 km across)
  holdMax: 3,          // outposts each NPC holds at most
  areaShare: 1 / 3,    // NPCs together never hold more than this share of a square's outposts (they stop two short, leaving room for any they win from players)
  turnMins: 10,        // one turn this often while someone is playing nearby
  catchUp: 4,          // turns made up at most after nobody has played for a while
  settleIn: 8,         // turns made at once the first time a square is played in, so it isn't empty
  warnMins: 30,        // warning before an attack on a real player lands (plus their Lookout Tower's extra)
  minLevel: 3,         // real players below this level aren't attacked (nor until First steps are over and they've played a day)
  firstHit: 3,         // the most birds in the very first attack on a player
  attackGapHours: 3,   // time between NPC attacks on the same player
  freshHours: 3,       // an outpost someone has just taken is left alone this long
  attackChance: 0.5, helpChance: 0.7,
  raidShare: 0.3,      // how often an attack on you goes for something you built, not an outpost
  activeDays: 7,       // a real player counts as playing here if they've played within this long
  leaveHours: 6,       // an NPC making way for a real player gives up one outpost this often
  buildHours: 4,       // time between one NPC's building jobs
  banners: 2, towers: 1, // how many of each an NPC has standing at once
  bannerLevel: levelFor('banner'), towerLevel: levelFor('tower'), treeLevel: levelFor('tree'), // the same levels real players need
  grudgeDays: 3,       // how long an NPC wants an outpost back from the player who took it
  regrowHours: 1,      // birds lost in fights come back at one per this long
};

// ---------- who they are ----------
const NAMES = ['Bramble', 'Tansy', 'Barnaby', 'Clover', 'Wilf', 'Juniper', 'Moss', 'Hattie', 'Fergus', 'Poppy', 'Alder', 'Winnie', 'Rowan', 'Dot', 'Jasper', 'Fern', 'Monty', 'Hazel', 'Otis', 'Maple',
  'Percy', 'Willow', 'Digby', 'Sorrel', 'Angus', 'Nettie', 'Basil', 'Marigold', 'Rafferty', 'Olive', 'Barley', 'Ivy'];
const STYLES = ['builder', 'raider', 'defender'];
const TEAM_KEYS = Object.keys(TEAMS);
export const isNpc = (id) => typeof id === 'string' && id.startsWith('npc-');
const parse = (id) => { const m = /^npc-(-?\d+_-?\d+)-([a-z]+)-(\d+)$/.exec(id || ''); return m && TEAMS[m[2]] ? { cell: m[1], team: m[2], i: +m[3] } : null; };
// The NPC looking after a great tree, if it has one. Never more than one to a tree.
export const carerOf = (tree) => (!tree ? null : tree.npc || (isNpc(tree.owner) ? tree.owner : Object.keys(tree.tended || {}).find(isNpc)) || null);
export const npcArea = (id) => parse(id)?.cell || null;
const rosters = new Map();
// Everyone who could live in a square, whether or not they're needed just now.
export function rosterOf(cell) {
  if (rosters.has(cell)) return rosters.get(cell);
  const rnd = seeded(hash('npc' + cell)), names = [...NAMES], out = [];
  for (let i = 0; i < 5; i++) rnd();
  for (const team of TEAM_KEYS) for (let i = 0; i < NPC.perTeam; i++) {
    const name = names.splice(Math.floor(rnd() * names.length), 1)[0];
    const up = 6 + Math.floor(rnd() * 4);
    out.push({ id: `npc-${cell}-${team}-${i}`, i, team, name, style: STYLES[Math.floor(rnd() * STYLES.length)], up, down: up + 11 + Math.floor(rnd() * 4), off: Math.floor(rnd() * 4) - 2, dir: rnd() * 2 * Math.PI });
  }
  rosters.set(cell, out); return out;
}
export const npcOf = (id) => { const x = parse(id); return x ? rosterOf(x.cell).find((n) => n.id === id) || null : null; };
export const npcLevel = (n, areaLevel) => Math.max(1, Math.round(areaLevel || 2) + n.off);
// The same sort of card other players have, so the rest of the game treats them like anyone else.
export function npcCard(id, areaLevel) {
  const n = npcOf(id); if (!n) return null;
  const level = npcLevel(n, areaLevel);
  return { id, name: n.name, team: n.team, level, str: Math.min(2.2, 1 + 0.15 * Math.floor(level / 3)), card: true, npc: true };
}
export const awake = (n, hour) => hour >= n.up && hour < n.down;
const flock = (level) => Math.min(40, 12 + 2 * level); // how many birds they have in all

// ---------- making room for real players ----------
// Real players in or right next to this square: { id: { team, at } }. Only recent players count. They're known by what
// they hold, and remembered for a while after losing it (known: the square's own record).
export function realPlayers(cell, outposts, structs, players, meId, t, known) {
  const [y, x] = cell.split('_').map(Number), by = {};
  for (const [id, k] of Object.entries(known || {})) if (t - k.at < NPC.activeDays * DAY) by[id] = k;
  const near = (r) => { if (r?.lat == null) return false; const [a, b] = cellOf(r.lat, r.lng).split('_').map(Number); return Math.abs(a - y) <= 1 && Math.abs(b - x) <= 1; };
  const add = (id, team, last) => {
    if (!id || isNpc(id) || !TEAMS[team]) return;
    const c = players[id], seen = c?.seen != null ? c.seen * DAY + DAY : last || t;
    if (id === meId || t - seen < NPC.activeDays * DAY) by[id] = { team, at: t };
  };
  for (const o of Object.values(outposts)) if (o?.owner && near(o)) for (const id of new Set([o.owner, ...Object.keys(o.birds || {}).filter((k) => o.birds[k] > 0)])) add(id, o.team, Math.max(o.lastTopUp || 0, o.takenAt || 0));
  for (const s of Object.values(structs)) if (s?.owner && near(s)) add(s.owner, s.team, Math.max(s.refreshed || 0, s.used || 0, s.built || 0));
  return by;
}
export const staying = (n, real) => n.i < NPC.perTeam - Object.values(real).filter((x) => x.team === n.team).length;

// ---------- helping teammates ----------
// Birds an NPC teammate sent to help hold an outpost join it once they've landed (o.npcHelp).
export function landHelp(o, t) {
  const h = o?.npcHelp; if (!h || h.in || h.at > t) return o;
  if (!o.owner || o.team !== parse(h.id)?.team) { const c = { ...o }; delete c.npcHelp; return c; }
  return { ...o, birds: { ...o.birds, [h.id]: (o.birds?.[h.id] || 0) + h.n }, npcHelp: { ...h, in: true } };
}

// ---------- fights ----------
// An NPC's birds reach their target. Same sums as a real player's attack (landFlight in app.js).
// env: strOf(id), bonus(o), helpers(o) -> birds' worth of help from watchtowers.
// full: they've taken as many outposts as they can hold since setting off (several phones can send them out at once).
// cond: the weather and sun when they land (conditions.js). Leave it out for a plain fight, with no luck either.
export function landAttack(cur, fid, env, t, full = false, cond = null) {
  const x = cur?.inbound?.[fid]; if (!x) return null;
  const o = { ...landHelp(cur, x.at) }; o.birds = { ...(o.birds || {}) }; o.inbound = { ...o.inbound }; delete o.inbound[fid];
  // Someone else holds it now: they turn back, so nobody is attacked without a warning.
  if (full || (o.owner || null) !== (x.vs || null) || o.team === x.team) return { next: o, out: { type: 'home', back: x.count } };
  const wave = o.owner ? waveOf(o.birds) : { pigeons: o.pigeons || 0 }, defenders = Object.entries(wave);
  const held = defenders.reduce((a, [, n]) => a + n, 0), reserves = o.owner ? Object.values(o.birds).reduce((a, n) => a + n, 0) - held : 0;
  const defence = defenders.reduce((a, [id, n]) => a + n * (id === 'pigeons' ? PIGEON.strength : env.strOf(id) * guardWorth(o, id, x.at) * env.bonus(o)), 0) + (o.owner ? env.helpers(o) : 0);
  const r = battle(x.count * (x.str || 1), defence, cond, cond && fid + o.id);
  if (!r.attackerWins) {
    const lost = lose(x.count, r.loserLossShare);
    const before = { ...o.birds };
    if (o.owner) for (const [id, n] of defenders) o.birds[id] = Math.max(1, o.birds[id] - lose(n, r.winnerLossShare)); // as with pigeons, someone always lives to hold it
    else o.pigeons = Math.max(1, o.pigeons - lose(o.pigeons, r.winnerLossShare));
    return { next: o, out: { type: 'held', r, back: x.count - lost, lost, wasOwner: o.owner, hurt: Object.fromEntries(Object.entries(before).map(([id, n]) => [id, n - o.birds[id]])) } };
  }
  const survivors = x.count - lose(x.count, r.winnerLossShare);
  const goneHome = o.owner ? defenders.map(([id, n]) => ({ id, had: n, back: n - lose(n, r.loserLossShare) })) : [];
  if (reserves > 0) {
    for (const [id, n] of defenders) { o.birds[id] -= n; if (o.birds[id] <= 0) delete o.birds[id]; }
    if (!o.birds[o.owner]) o.owner = Object.entries(o.birds).sort((a, b) => b[1] - a[1])[0][0];
    return { next: o, out: { type: 'wave', r, back: survivors, lost: x.count - survivors, goneHome, reserves, wasOwner: cur.owner } };
  }
  const keep = Math.max(1, Math.min(SHARE.perPlayer, survivors));
  const next = { ...o, owner: x.by, team: x.team, kind: 'mine', birds: { [x.by]: keep }, pigeons: 0, lastTopUp: t, lastPigeonCheck: t, takenAt: t, pigeonRaid: null, upgrades: null, stash: npcStash(x, o, t) };
  delete next.npcHelp; delete next.remote;
  return { next, out: { type: 'won', r, back: survivors - keep, lost: x.count - survivors, goneHome, wasOwner: cur.owner, wasTeam: cur.team } };
}
// The same for a flock sent at a banner or a watchtower (landStruct in app.js). next: null means it was knocked down.
// env.base(st): the building's own defence, in birds.
export function landRaid(cur, fid, env, peace = false, cond = null) { // peace: the Pigeon King is about, so they turn back
  const x = cur?.inbound?.[fid]; if (!x) return null;
  const st = { ...cur, birds: { ...(cur.birds || {}) }, inbound: { ...cur.inbound } }; delete st.inbound[fid];
  if (peace || st.team === x.team || st.owner !== x.vs) return { next: st, out: { type: 'home', back: x.count } };
  const defenders = Object.entries(st.birds).filter(([, n]) => n > 0);
  const r = battle(x.count * (x.str || 1), defenders.reduce((a, [id, n]) => a + n * env.strOf(id) * guardWorth(st, id, x.at), 0) + env.base(st) + env.helpers(st), cond, cond && fid + st.id);
  if (r.attackerWins) {
    const back = x.count - lose(x.count, r.winnerLossShare);
    return { next: null, out: { type: 'down', r, back, lost: x.count - back, goneHome: defenders.map(([id, n]) => ({ id, had: n, back: n - lose(n, r.loserLossShare) })) } };
  }
  const lost = lose(x.count, r.loserLossShare), hurt = Object.fromEntries(defenders.map(([id, n]) => [id, lose(n, r.winnerLossShare)]));
  for (const [id, n] of defenders) { st.birds[id] = n - lose(n, r.winnerLossShare); if (st.birds[id] <= 0) delete st.birds[id]; }
  return { next: st, out: { type: 'stood', r, back: x.count - lost, lost, hurt } };
}
// Their mines build up a stash like anyone's, so taking one is worth just as much.
const npcStash = (x, o, t) => ({ [x.by]: { team: x.team, base: 0, hrs: 0, at: t, rate: outpostRate(MILE, { res: o.res }) * STASH.share } });

// Where a flock comes from: far enough out, in the direction of its owner's made-up home, to land on time.
function startOf(n, to, minutes) {
  let lo = 0, hi = 200000;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (travelMinutes(mid) < minutes) lo = mid; else hi = mid; }
  const d = minutes <= travelMinutes(0) ? 60 : lo;
  return { lat: to.lat + (Math.cos(n.dir) * d) / 110540, lng: to.lng + (Math.sin(n.dir) * d) / (111320 * Math.cos((to.lat * Math.PI) / 180)) };
}

// ---------- playing ----------
// g: the game's side. S, now(), speed(), me(), level(p), env, lookout(p) minutes, notify(id, msg), tell(what, data),
// alert(team, a), towersAfter(o, out, who), changed(), rnd(), hour(), stashAt(entry), wet(pos), treeSpots(trees), nameOf(structure)
export function makeNpcs(g) {
  const { S } = g, rnd = g.rnd || Math.random, hour = g.hour || (() => new Date(g.now()).getHours());
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const stateId = (cell) => 'npc-' + cell;
  const stateOf = (cell) => S.structs[stateId(cell)];
  const label = (n) => `${n.name} (NPC)`, teamed = (n) => `${n.name} (${TEAMS[n.team].name} NPC)`;
  const cardOf = (id) => npcCard(id, stateOf(npcArea(id))?.lvl);
  const totalAt = (o) => Object.values(o.birds || {}).reduce((a, b) => a + b, 0);
  let busy = false, lastRun = 0, lastTry = 0;
  const asked = new Set();
  const standing = (structs) => allStructures(structs, g.now(), g.speed()).filter((x) => x.kind);
  const nearestTo = (pos) => { let best = null, d = 600; for (const x of Object.values(S.places)) { const k = distance(x, pos); if (k < d && x.name) { d = k; best = x; } } return best ? ` near ${best.name}` : ''; };

  // Put the NPCs' cards in with everyone else's, so their names and strength show wherever a player's would.
  function addCards() {
    const cell = S.pos && cellOf(S.pos.lat, S.pos.lng), ids = new Set();
    if (cell && stateOf(cell)) for (const n of here(cell)) ids.add(n.id);
    for (const o of Object.values(S.outposts)) { if (isNpc(o?.owner)) ids.add(o.owner); for (const id of Object.keys(o?.birds || {})) if (isNpc(id)) ids.add(id); }
    for (const st of Object.values(S.structs)) { if (isNpc(st?.owner)) ids.add(st.owner); for (const id of Object.keys(st?.birds || {})) if (isNpc(id)) ids.add(id); }
    for (const id of Object.keys(S.players)) if (S.players[id]?.npc && !ids.has(id)) delete S.players[id];
    for (const id of ids) { const c = cardOf(id); if (c) S.players[id] = c; }
  }
  const real = (cell) => realPlayers(cell, S.outposts, S.structs, S.players, S.meId, g.now(), stateOf(cell)?.real);
  // The NPCs playing in a square just now.
  function here(cell) { const r = real(cell); return rosterOf(cell).filter((n) => staying(n, r)); }

  // Flocks to draw on the map.
  function flights() {
    const t = g.now(), out = [];
    for (const o of [...Object.values(S.outposts), ...Object.values(S.structs)]) {
      for (const [id, x] of Object.entries(o?.inbound || {})) if (x.npc && x.at > t) out.push({ id, count: x.count, from: x.from, toPos: { lat: o.lat, lng: o.lng }, depart: x.start, arrive: x.at, npc: true, team: x.team, name: x.who });
      const h = o?.npcHelp; if (h && !h.in && h.at > t && h.from) out.push({ id: 'nh' + o.id + h.at, count: h.n, from: h.from, toPos: { lat: o.lat, lng: o.lng }, depart: h.start, arrive: h.at, npc: true, team: parse(h.id)?.team, name: label(npcOf(h.id) || { name: 'Teammate' }) });
    }
    return out;
  }

  // Add to the square's record: news, birds lost, and so on.
  async function note(cell, fn) {
    await S.store.txStruct(stateId(cell), (cur) => (cur ? fn({ ...cur }) : undefined)).catch(() => {});
  }
  const addNews = (st, items) => { if (items.length) st.news = [...items.reverse(), ...(st.news || [])].slice(0, 12); return st; };
  const addLost = (st, id, n, t) => { if (n > 0) st.lost = { ...(st.lost || {}), [id]: { n: lostNow(st, id, t) + n, at: t } }; return st; };
  function lostNow(st, id, t) { const l = st?.lost?.[id]; return l ? Math.max(0, l.n - Math.floor(((t - l.at) * g.speed()) / (NPC.regrowHours * HOUR))) : 0; }

  // A flock has reached its target: settle the fight and tell whoever it matters to.
  async function settle(o, fid) {
    const t = g.now(), x = o.inbound[fid], n = npcOf(x.by); let res = null;
    const full = Object.values(S.outposts).filter((q) => q?.owner === x.by).length >= NPC.holdMax, cond = await g.condAt?.(o, x) || null;
    const r = await S.store.txOutpost(o.id, (cur) => { res = landAttack(cur, fid, g.env, t, full || (!!cur?.owner && !!g.truced?.(o, x.at)), cond); return res ? res.next : undefined; });
    if (!r.committed || !res || !n) return null;
    const out = res.out, name = o.name, news = [], why = out.r ? battleSay(out.r, cond, true) : '';
    if (out.type !== 'home') g.towersAfter(o, out, label(n));
    if (out.type === 'won') news.push({ at: x.at, team: n.team, text: `${teamed(n)} took ${name} from the ${out.wasTeam ? TEAMS[out.wasTeam].name + 's' : 'pigeons'}.` });
    else if (out.type === 'held' && out.wasOwner) news.push({ at: x.at, team: o.team, text: `The ${TEAMS[o.team].name}s held ${name} against ${teamed(n)}.` });
    for (const h of out.goneHome || []) {
      if (isNpc(h.id)) continue;
      const lost = h.had - h.back;
      if (h.id === S.meId) { g.tell(out.type, { why, o, back: h.back, lost, who: label(n), reserves: out.reserves, raidCount: x.count, kill: out.lost }); continue; }
      const fate = h.back > 0 ? `${h.back} of your birds flew home` : 'your birds there were beaten';
      g.notify(h.id, { birds: h.back, lat: o.lat, lng: o.lng, pop: 'warn', icon: '🚩', oid: o.id, def: { why, res: out.type === 'won' ? 'lost' : 'wave', name, who: label(n), npc: true, count: x.count, lost, back: h.back, kill: out.lost }, title: out.type === 'won' ? `You lost ${name}` : `A wave was beaten at ${name}`, text: `${label(n)} ${out.type === 'won' ? `took ${name}` : `beat a wave of defenders at ${name}`}, and ${fate}.` });
    }
    if (out.type === 'held' && o.birds?.[S.meId] > 0) g.tell('held', { why, o, who: label(n), count: x.count, lost: out.hurt?.[S.meId] || 0, kill: out.lost });
    return { cell: npcArea(x.by), news, lost: out.lost || 0, id: x.by, value: r.value };
  }

  // A flock has reached a banner or watchtower.
  async function settleRaid(st, fid) {
    const t = g.now(), x = st.inbound[fid], n = npcOf(x.by); let res = null; const cond = await g.condAt?.(st, x) || null;
    const r = await S.store.txStruct(st.id, (cur) => { res = landRaid(cur, fid, g.env, !!g.truced?.(st, x.at), cond); return res ? res.next : undefined; });
    if (!r.committed || !res || !n) return null;
    const out = res.out, why = out.r ? battleSay(out.r, cond, true) : '', name = g.nameOf(st), what = STRUCTS[st.kind].name.toLowerCase(), news = [];
    if (out.type !== 'home') g.towersAfter({ ...st, name }, out, label(n));
    if (out.type === 'down') {
      news.push({ at: x.at, team: n.team, text: `${teamed(n)} knocked down the ${TEAMS[st.team].name}s' ${what}${nearestTo(st)}.` });
      const back = Object.fromEntries(out.goneHome.map((h) => [h.id, h]));
      for (const id of new Set([st.owner, ...Object.keys(back)])) {
        if (isNpc(id)) continue;
        const b = back[id]?.back || 0, lost = (back[id]?.had || 0) - b;
        if (id === S.meId) g.tell('down', { why, o: { ...st, name }, back: b, lost, who: label(n), raidCount: x.count, kill: out.lost });
        else g.notify(id, { birds: b, src: st.id, lat: st.lat, lng: st.lng, pop: 'warn', icon: '💥', def: { why, res: 'lost', name: `Your ${what}`, who: label(n), npc: true, count: x.count, lost, back: b, kill: out.lost }, title: `Your ${what} was knocked down`, text: `${label(n)} knocked down your ${what}${nearestTo(st)}.${b > 0 ? ` ${b} of your birds flew home.` : ''}` });
      }
    } else if (out.type === 'stood') {
      news.push({ at: x.at, team: st.team, text: `The ${TEAMS[st.team].name}s' ${what}${nearestTo(st)} stood firm against ${teamed(n)}.` });
      if (st.owner === S.meId) g.tell('stood', { why, o: { ...st, name }, who: label(n), count: x.count, lost: out.hurt[S.meId] || 0, kill: out.lost });
    }
    return { cell: npcArea(x.by), news, lost: out.lost || 0, id: x.by, value: r.value };
  }

  // You've taken an outpost from an NPC: they'll want it back.
  async function beaten(id, o) {
    const n = npcOf(id), p = g.me(), t = g.now(); if (!n) return;
    await note(npcArea(id), (st) => { st.grudge = { ...(st.grudge || {}), [id]: { pid: p.id, oid: o.id, at: t } }; return addNews(st, [{ at: t, team: n.team, text: `${p.name} took ${o.name} from ${teamed(n)}, who wants it back.` }]); });
  }

  // NPC teammates: some answer when something of yours is about to be attacked, then go home afterwards.
  async function helpOut(t) {
    const p = g.me(), away = [];
    for (const o of Object.values(S.outposts)) {
      const h = o?.npcHelp;
      if (h) {
        const waiting = [...Object.values(o.inbound || {}).filter((x) => x.team !== o.team), ...(o.pigeonRaid ? [o.pigeonRaid] : [])].some((x) => x.at <= h.until);
        if (!h.in && h.at <= t) await S.store.txOutpost(o.id, (cur) => (cur?.npcHelp && !cur.npcHelp.in ? landHelp(cur, t) : undefined));
        else if (h.in && t > h.until && (!waiting || t > h.until + DAY)) away.push([o, h]);
        continue;
      }
      if (!(o?.birds?.[p.id] > 0) || o.team !== p.team) continue;
      const due = Math.min(...Object.values(o.inbound || {}).filter((x) => x.team !== o.team && x.at > t).map((x) => x.at), o.pigeonRaid?.at > t ? o.pigeonRaid.at : Infinity);
      if (due === Infinity || due - t < (4 * 60e3) / g.speed() || asked.has(o.id + due)) continue;
      asked.add(o.id + due);
      if (Object.values(o.birds).filter((n) => n > 0).length >= SHARE.seats || rnd() > NPC.helpChance) continue;
      const cell = cellOf(o.lat, o.lng), n = pick(here(cell).filter((q) => q.team === p.team && awake(q, hour()) && !o.birds[q.id]));
      if (!n || !stateOf(cell)) continue;
      const send = Math.min(4, 2 + Math.floor(npcLevel(n, stateOf(cell).lvl) / 4), freeBirds(n, stateOf(cell), Object.values(S.outposts), t));
      if (send < 1) continue;
      const mins = Math.min((((due - t) * g.speed()) / 60e3) * 0.8, 6 + rnd() * 8), at = t + (mins * 60e3) / g.speed();
      const r = await S.store.txOutpost(o.id, (cur) => (cur && cur.team === p.team && !cur.npcHelp ? { ...cur, npcHelp: { id: n.id, n: send, start: t, at, until: due, from: startOf(n, o, mins) } } : undefined));
      if (r.committed) g.tell('help', { o, who: label(n), count: send, at });
    }
    for (const [o, h] of away) await S.store.txOutpost(o.id, (cur) => {
      if (!cur?.npcHelp?.in) return undefined;
      const c = { ...cur, birds: { ...cur.birds } }; delete c.npcHelp;
      if (c.owner !== h.id) { const left = (c.birds[h.id] || 0) - h.n; if (left > 0) c.birds[h.id] = left; else delete c.birds[h.id]; } // it's theirs now if they were the only ones left standing
      return c;
    });
  }

  // Birds given to watchtowers belong to them for good, as with real players, so only ones flying at a building count.
  function freeBirds(n, st, list, t, structs = S.structs) {
    let out = lostNow(st, n.id, t);
    for (const s of Object.values(structs)) for (const x of Object.values(s?.inbound || {})) if (x.by === n.id) out += x.count;
    for (const o of list) { out += o?.birds?.[n.id] || 0; for (const x of Object.values(o?.inbound || {})) if (x.by === n.id) out += x.count; if (o?.npcHelp?.id === n.id && !o.npcHelp.in) out += o.npcHelp.n; }
    return Math.max(0, flock(npcLevel(n, st?.lvl)) - out);
  }

  // Take the next turns in the square you're in, if they're due and no other phone has.
  async function turns(t) {
    const p = g.me(), cell = cellOf(S.pos.lat, S.pos.lng);
    if (!S.placesReal || !S.store.cellsReady([cell])) return;
    const gap = (NPC.turnMins * 60e3) / g.speed(), was = stateOf(cell);
    // Two things happen here: the NPCs' own turn, which only one phone makes, and a chance of them attacking you,
    // which every player gets on their own phone.
    const due = !was || t - was.at >= gap, tryMe = !!was && t - lastTry >= gap;
    if (!due && !tryMe) return;
    const [cy, cx] = cell.split('_').map(Number); let claim = null;
    const pl = g.level(p);
    const r = due && await S.store.txStruct(stateId(cell), (cur) => {
      claim = null;
      if (cur && t - cur.at < gap) return undefined;
      claim = { first: !cur, n: cur ? Math.min(NPC.catchUp, Math.floor((t - cur.at) / gap)) : NPC.settleIn };
      // Stored as a banner that faded long ago: phones still on an older version of the game ignore those.
      const base = cur || { kind: 'banner', built: 0, npc: true, lat: (cy + 0.5) * 0.02, lng: (cx + 0.5) * 0.03 };
      // They keep pace with the real players here.
      return { ...base, at: t, lvl: cur?.lvl ? Math.round((cur.lvl * 0.8 + pl * 0.2) * 100) / 100 : pl };
    });
    if (!r || !r.committed) claim = null;
    if (!claim && !tryMe) return;
    claim ||= { n: 0 };
    const st = (claim.n && r.value) || stateOf(cell), news = [], lost = [];
    // What's in the square, kept up to date as the turns go by.
    const spots = new Map();
    for (const x of Object.values(S.places)) if (!wetSpot(x.id) && cellOf(x.lat, x.lng) === cell) spots.set(x.id, { id: x.id, name: x.name, lat: x.lat, lng: x.lng, res: x.res, look: x.look, owner: null, team: null, birds: {}, pigeons: defaultPigeons(x.id) });
    for (const o of Object.values(S.outposts)) if (o?.lat != null && cellOf(o.lat, o.lng) === cell && (o.owner || !wetSpot(o.id))) spots.set(o.id, { ...spots.get(o.id), ...o, birds: o.birds || {} });
    const players = real(cell), met = Object.keys(players).some((id) => !st.real?.[id] || st.real[id].team !== players[id].team || t - st.real[id].at > DAY), all = rosterOf(cell), list = () => [...spots.values()];
    const holds = (n) => list().filter((o) => o.owner === n.id);
    const coming = (o) => Object.values(o.inbound || {}).some((x) => x.at > t);
    const wanted = (n) => list().filter((o) => Object.values(o.inbound || {}).some((x) => x.by === n.id)).length;

    // Everything built, kept up to date in the same way.
    const structs = { ...S.structs }, built = {}, dropped = [];
    const saveStruct = async (id, fn) => { const x = await S.store.txStruct(id, fn); if (x.committed) { if (x.value) structs[id] = x.value; else delete structs[id]; } return x.committed; };
    const owned = (n) => standing(structs).filter((x) => x.owner === n.id);

    const most = Math.floor(spots.size * NPC.areaShare);
    const npcHeld = () => list().filter((o) => isNpc(o.owner) || Object.values(o.inbound || {}).some((x) => x.npc)).length;

    // Making way for real players: one outpost at a time, the birds fly off and the pigeons move back in.
    const leave = (NPC.leaveHours * HOUR) / g.speed();
    let leftAt = st.leftAt || 0;
    // Great trees stay: their team has been helping them grow.
    const packs = (n) => owned(n).filter((x) => x.kind !== 'tree');
    const going = all.filter((n) => !staying(n, players) && (holds(n).length || packs(n).length));
    // (Also how one that's ended up with too many puts it right: attacks on two players can land at the same moment.)
    const wet = (o) => wetSpot(o.id), over = all.find((n) => holds(n).length > NPC.holdMax || holds(n).some(wet)); // or holds a spot that's in water
    if (claim.n && (over || (going.length && t - leftAt >= leave))) {
      const n = over || pick(going), mine = holds(n).sort((a, b) => wet(b) - wet(a) || (a.takenAt || 0) - (b.takenAt || 0)), own = packs(n), o = mine[0], last = mine.length + own.length === 1;
      if (!o) { // outposts first, then whatever they built
        const b = own[0];
        if (await saveStruct(b.id, (cur) => (cur?.owner === n.id ? null : undefined))) { leftAt = t; news.push({ at: t, team: n.team, text: `${teamed(n)} took down their ${STRUCTS[b.kind].name.toLowerCase()}${nearestTo(b)}${last ? ' and moved on to another area' : ''}.` }); }
      }
      const x = o && await S.store.txOutpost(o.id, (cur) => {
        if (!cur || cur.owner !== n.id) return undefined;
        const c = { ...cur, birds: { ...cur.birds } }; delete c.birds[n.id];
        const next = Object.entries(c.birds).filter(([, k]) => k > 0).sort((a, b) => b[1] - a[1])[0];
        if (next) return { ...c, owner: next[0] };
        return { ...c, owner: null, team: null, kind: null, birds: {}, stash: null, upgrades: null, pigeonRaid: null, pigeons: defaultPigeons(o.id) };
      });
      if (x && x.committed && x.value) { if (!over) leftAt = t; if (wet(o) && !x.value.owner) spots.delete(o.id); else spots.set(o.id, x.value); news.push({ at: t, team: n.team, text: last ? `${teamed(n)} has left ${o.name} and moved on to another area.` : over ? `${teamed(n)} has left ${o.name}.` : `${teamed(n)} is packing up and has left ${o.name}.` }); }
    }

    // Players' ambushes catch NPC flocks like anyone else's, worked out as they set off (ambushStrike in app.js).
    // False if the flock was stopped.
    async function pastAmbushes(n, x, to) {
      for (const am of standing(structs)) {
        if (am.kind !== 'ambush' || am.team === n.team || birdsAt(am) < 1 || g.truced?.(am, t) || distToPath(am, x.from, to) > AMBUSH.range) continue;
        const k = birdsAt(am), r1 = fight(k * (am.str || 1) * AMBUSH.surprise, x.count * x.str), where = nearestTo(am);
        if (r1.attackerWins) {
          const gone = lose(x.count, r1.loserLossShare), hurt = Math.min(k - 1, lose(k, r1.winnerLossShare));
          const ok = await saveStruct(am.id, (cur) => {
            if (!cur) return undefined;
            const birds = { ...(cur.birds || {}) }; let left = hurt;
            for (const id of Object.keys(birds)) { const c = Math.min(left, birds[id]); birds[id] -= c; left -= c; if (birds[id] <= 0) delete birds[id]; }
            return { ...cur, birds, seen: { ...(cur.seen || {}), [n.team]: t + (AMBUSH.revealHours * HOUR) / g.speed() }, caught: (cur.caught || 0) + 1 };
          });
          if (!ok) continue;
          if (gone) lost.push([n.id, gone]);
          g.notify(am.owner, { pop: 'good', icon: '🌩', title: 'Your ambush struck!', sid: am.id, gold: Math.max(1, Math.round(x.count * AMBUSH.gold)), stat: 'ambushes',
            text: `Your ambush${where} stopped ${x.count} of ${label(n)}'s birds${gone ? `; ${gone} were lost` : ''}${hurt ? `. You lost ${hurt}` : ''}. It's still waiting, but the ${TEAMS[n.team].name} team can see it for an hour.` });
          return false;
        }
        const hurt = lose(k, r1.loserLossShare), gone = Math.min(x.count - 1, lose(x.count, r1.winnerLossShare));
        if (!await saveStruct(am.id, (cur) => (cur ? null : undefined))) continue;
        x.count -= gone; if (gone) lost.push([n.id, gone]);
        g.notify(am.owner, { birds: k - hurt, nest: am.nestId || null, lat: am.lat, lng: am.lng, pop: 'warn', icon: '🌩', title: 'Your ambush was beaten', text: `${label(n)}'s birds fought through your ambush${where}. ${hurt} of yours were lost and ${k - hurt} flew home${gone ? `; they lost ${gone}` : ''}.` });
      }
      return true;
    }

    // Send a flock: noted on the target like anyone's attack. Made-up turns land at once.
    async function send(n, o, count, mins, instant) {
      if (o.owner && g.truced?.(o, t + (mins * 60e3) / g.speed())) return null; // the Pigeon King is about: NPCs keep the truce too
      const fid = 'nf' + Math.floor(rnd() * 1e12).toString(36) + Math.floor(t).toString(36), at = instant ? t : t + (mins * 60e3) / g.speed();
      const x = { npc: true, who: label(n), team: n.team, by: n.id, count, str: cardOfLevel(n), at, start: t, vs: o.owner || null, from: startOf(n, o, mins) };
      if (!instant && !await pastAmbushes(n, x, o)) return { stopped: true };
      const r1 = await S.store.txOutpost(o.id, (cur) => {
        const b = cur || { id: o.id, name: o.name, lat: o.lat, lng: o.lng, res: o.res, look: o.look, owner: null, team: null, kind: null, birds: {}, pigeons: defaultPigeons(o.id) };
        if ((b.owner || null) !== x.vs || (b.owner && b.team === n.team)) return undefined;
        return { ...b, inbound: { ...(b.inbound || {}), [fid]: x } };
      });
      if (!r1.committed || !r1.value) return null;
      spots.set(o.id, r1.value);
      if (instant) { const s = await settle(r1.value, fid); if (s) { spots.set(o.id, s.value); news.push(...s.news); if (s.lost) lost.push([s.id, s.lost]); } }
      return { x, fid };
    }
    const cardOfLevel = (n) => npcCard(n.id, st.lvl).str;

    // The same at a banner or watchtower.
    async function sendRaid(n, b, count, mins, instant) {
      if (g.truced?.(b, t + (mins * 60e3) / g.speed())) return null;
      const fid = 'nf' + Math.floor(rnd() * 1e12).toString(36) + Math.floor(t).toString(36), at = instant ? t : t + (mins * 60e3) / g.speed();
      const x = { npc: true, who: label(n), team: n.team, by: n.id, count, str: cardOfLevel(n), at, start: t, vs: b.owner, from: startOf(n, b, mins) };
      if (!instant && !await pastAmbushes(n, x, b)) return { stopped: true };
      if (!await saveStruct(b.id, (cur) => (cur && cur.owner === x.vs && cur.team !== n.team ? { ...cur, inbound: { ...(cur.inbound || {}), [fid]: x } } : undefined))) return null;
      if (instant) { const s = await settleRaid(structs[b.id], fid); if (s) { if (s.value) structs[b.id] = s.value; else delete structs[b.id]; news.push(...s.news); if (s.lost) lost.push([s.id, s.lost]); } }
      return { x, fid };
    }

    // ---------- building ----------
    // They build by the same rules as people: the same levels, limits and gaps. They pay in time instead of resources.
    // A spot a short walk from one of their outposts, clear of everything else.
    function buildSpot(n, kind, near) {
      const all = standing(structs), me = p.nests || [];
      for (let i = 0; i < 12; i++) {
        const a = rnd() * 2 * Math.PI, d = 40 + rnd() * 70;
        const pos = { lat: near.lat + (Math.cos(a) * d) / 110540, lng: near.lng + (Math.sin(a) * d) / (111320 * Math.cos((near.lat * Math.PI) / 180)) };
        if (cellOf(pos.lat, pos.lng) !== cell || g.wet?.(pos)) continue;
        if (all.some((x) => x.kind !== 'ambush' && distance(x, pos) < STRUCT_GAP) || list().some((o) => distance(o, pos) < STRUCT_GAP) || me.some((x) => distance(x, pos) < AWAY_FROM_NEST)) continue;
        if (areaClash(kind, n.team, pos, all) || (kind === 'tower' && rivalTowerClash(n.team, pos, all))) continue;
        return pos;
      }
      return null;
    }
    async function build(n, mine, free, instant) {
      const level = npcLevel(n, st.lvl), own = owned(n), near = pick(mine), jobs = [];
      const add = (weight, job) => { for (let i = 0; i < weight; i++) jobs.push(job); };
      const put = async (kind, birds) => {
        const pos = buildSpot(n, kind, near); if (!pos) return false;
        const id = 'nb' + Math.floor(rnd() * 1e12).toString(36) + Math.floor(t).toString(36), what = STRUCTS[kind].name.toLowerCase();
        const ok = await saveStruct(id, (cur) => (cur ? undefined : { id, kind, owner: n.id, ownerName: label(n), team: n.team, ...pos, built: t, refreshed: t, level: 1, birds: birds ? { [n.id]: birds } : {} }));
        if (ok) news.push({ at: t, team: n.team, text: `${teamed(n)} built a ${what} near ${near.name}.` });
        return ok;
      };
      // Outpost upgrades
      const plain = mine.map((o) => [o, ['tower', 'hut', 'scarecrow'].filter((k) => !o.upgrades?.[k])]).filter(([, k]) => k.length);
      if (plain.length) add(2, async () => {
        const [o, ks] = pick(plain), likes = { defender: 'tower', builder: 'hut' }[n.style], k = ks.includes(likes) ? likes : pick(ks);
        const x = await S.store.txOutpost(o.id, (cur) => {
          if (cur?.owner !== n.id || cur.upgrades?.[k]) return undefined;
          const next = { ...cur, upgrades: { ...(cur.upgrades || {}), [k]: 1 } }, e = cur.stash?.[n.id];
          if (k === 'hut' && e) { const s = g.stashAt(e); next.stash = { ...cur.stash, [n.id]: { ...e, base: s.amt, hrs: s.hrs, at: t, rate: outpostRate(MILE, next) * STASH.share } }; }
          return next;
        });
        if (x.committed) spots.set(o.id, x.value);
        return x.committed;
      });
      if (level >= NPC.bannerLevel && own.filter((x) => x.kind === 'banner').length < NPC.banners) add(n.style === 'raider' ? 3 : 2, () => put('banner', 0));
      // Watchtowers: build one, fill it with birds, then make it bigger
      const tower = own.find((x) => x.kind === 'tower');
      if (level >= NPC.towerLevel && !tower && free >= STRUCTS.tower.birds && own.filter((x) => x.kind === 'tower').length < NPC.towers) add(n.style === 'defender' ? 4 : 2, () => put('tower', STRUCTS.tower.birds));
      if (tower && birdsAt(tower) < towerCap(tower) && free >= 1) add(2, () => saveStruct(tower.id, (cur) => { const k = cur?.owner === n.id ? Math.min(2, free, towerCap(cur) - birdsAt(cur)) : 0; return k > 0 ? { ...cur, birds: { ...(cur.birds || {}), [n.id]: (cur.birds?.[n.id] || 0) + k } } : undefined; }));
      else if (tower && (tower.level || 1) < Math.min(TOWER.maxLevel, Math.floor(level / 3))) add(1, () => saveStruct(tower.id, (cur) => (cur?.owner === n.id ? { ...cur, level: (cur.level || 1) + 1 } : undefined)));
      // Bird tables only last 3 hours, so they're put out while someone's about to enjoy them
      if (!instant) add(n.style === 'builder' ? 2 : 1, () => put('table', 0));
      // A great tree for their team, in a park. They always leave a spot free for a real player.
      const trees = standing(structs).filter((x) => x.kind === 'tree'), inCell = trees.filter((x) => isNpc(x.owner) && cellOf(x.lat, x.lng) === cell);
      if (level >= NPC.treeLevel && !inCell.some((x) => x.team === n.team)) add(3, async () => {
        const spots = g.treeSpots?.(trees) || [], away = (x) => cellOf(x.lat, x.lng) === cell && standing(structs).every((q) => q.kind === 'ambush' || distance(q, x) >= STRUCT_GAP) && list().every((o) => distance(o, x) >= STRUCT_GAP) && (p.nests || []).every((q) => distance(q, x) >= AWAY_FROM_NEST);
        const at = spots.length > 1 && pick(spots.filter(away)); if (!at) return false;
        const id = 'nb' + Math.floor(rnd() * 1e12).toString(36) + Math.floor(t).toString(36), pos = { lat: at.lat, lng: at.lng };
        const ok = await saveStruct(id, (cur) => (cur ? undefined : { id, kind: 'tree', owner: n.id, ownerName: label(n), team: n.team, ...pos, built: t, stage: 1, visits: 0, tended: {}, birds: {}, npc: n.id }));
        if (ok) news.push({ at: t, team: n.team, text: `${teamed(n)} planted a great tree ${at.park ? `in ${at.park}` : `in a park${nearestTo(pos)}`}.` });
        return ok;
      });
      const job = pick(jobs); if (!job || !await job()) return false;
      built[n.id] = t; return true;
    }

    const playing = all.filter((n) => staying(n, players));
    // Looking after their team's great trees, once a day each, like everyone else. Only ever one NPC to a tree:
    // someone else takes over only if that one has moved on.
    const canTend = (n, x) => { const c = carerOf(x); return x?.kind === 'tree' && x.team === n.team && (x.stage || 1) < TREE.stages && x.tended?.[n.id] !== today() && (!c || c === n.id || !playing.some((q) => q.id === c)); };
    async function tend(n) {
      const tree = pick(standing(structs).filter((x) => cellOf(x.lat, x.lng) === cell && canTend(n, x))); if (!tree) return false;
      const day = today(); let grew = 0;
      const ok = await saveStruct(tree.id, (cur) => {
        grew = 0; if (!cur || !canTend(n, cur)) return undefined;
        const g1 = growTree(cur, n.id, day); if (!g1) return undefined;
        grew = g1.grew; return { ...g1.next, npc: n.id };
      });
      if (ok && grew) news.push({ at: t, team: n.team, text: `${teamed(n)} helped the ${TEAMS[n.team].name}s' great tree${nearestTo(tree)} grow into a ${STAGE_NAMES[grew].toLowerCase()}.` });
      return ok;
    }
    for (let i = 0; i < claim.n; i++) {
      const instant = claim.first || i < claim.n - 1; // only the latest turn is played out live
      const n = pick(playing.filter((q) => instant || awake(q, hour()))); if (!n) continue;
      const mine = holds(n), free = freeBirds(n, st, list(), t, structs) - lost.filter(([id]) => id === n.id).reduce((a, [, k]) => a + k, 0);
      if (rnd() < 0.3 && await tend(n)) continue;
      const weak = mine.filter((o) => !coming(o) && (o.birds[n.id] || 0) < (n.style === 'defender' ? 7 : 5)).sort((a, b) => totalAt(a) - totalAt(b))[0];
      if (weak && free >= 2 && rnd() < (n.style === 'defender' ? 0.7 : 0.35)) {
        const r2 = await S.store.txOutpost(weak.id, (cur) => (cur?.owner === n.id ? { ...cur, lastTopUp: t, birds: { ...cur.birds, [n.id]: Math.min(SHARE.perPlayer, (cur.birds[n.id] || 0) + 2) } } : undefined));
        if (r2.committed) spots.set(weak.id, r2.value);
        continue;
      }
      const rested = t - (built[n.id] || st.built?.[n.id] || 0) > (NPC.buildHours * HOUR) / g.speed();
      if (mine.length && rested && rnd() < { builder: 0.6, defender: 0.4, raider: 0.25 }[n.style] && await build(n, mine, free, instant)) continue;
      // Now and then a raider goes for something another team's NPC built.
      const walls = claim.first || free < 5 ? [] : standing(structs).filter((x) => (x.kind === 'banner' || x.kind === 'tower') && isNpc(x.owner) && x.team !== n.team && !coming(x) && cellOf(x.lat, x.lng) === cell && t - x.built > (NPC.freshHours * HOUR) / g.speed());
      if (walls.length && rnd() < (n.style === 'raider' ? 0.08 : 0.02)) { await sendRaid(n, pick(walls), Math.min(10, free, 5 + Math.floor(rnd() * 5)), 8 + rnd() * 10, instant); continue; }
      if (free < 4 || mine.length + wanted(n) >= NPC.holdMax) continue;
      const rivals = list().filter((o) => isNpc(o.owner) && o.team !== n.team && !coming(o) && (claim.first || t - (o.takenAt || 0) > (NPC.freshHours * HOUR) / g.speed()));
      const wild = npcHeld() < most - 2 ? list().filter((o) => !o.owner && !coming(o)) : [];
      const raid = !claim.first && rivals.length && rnd() < (n.style === 'raider' ? 0.6 : 0.2);
      const from = mine[0] || pick(list()); // they like to stay near what they've got
      const target = pick((raid ? rivals : wild).sort((a, b) => distance(a, from) - distance(b, from)).slice(0, 6));
      if (target) await send(n, target, Math.min(SHARE.perPlayer, free, 4 + Math.floor(rnd() * 4)), 8 + rnd() * 10, instant);
    }

    // Somewhere new starts with a few things already built.
    if (claim.first) for (const n of playing) { const mine = holds(n); if (mine.length && rnd() < 0.6) await build(n, mine, freeBirds(n, st, list(), t, structs), true); }

    // And now and then, one of them comes for you: only while you're playing, never at night, and always with a warning.
    const targets = list().filter((o) => o.owner === p.id && !coming(o) && !(o.pigeonRaid?.at > t) && t - (o.takenAt || 0) > (NPC.freshHours * HOUR) / g.speed());
    const mineBuilt = standing(structs).filter((x) => x.owner === p.id && (x.kind === 'banner' || x.kind === 'tower') && cellOf(x.lat, x.lng) === cell && !coming(x) && t - x.built > (NPC.freshHours * HOUR) / g.speed());
    const quiet = [...Object.values(S.outposts), ...Object.values(structs)].some((o) => (o?.birds?.[p.id] > 0 || (o?.kind && o.owner === p.id)) && Object.values(o.inbound || {}).some((x) => x.npc && x.team !== p.team && x.at > t));
    if (tryMe) lastTry = t;
    if (tryMe && pl >= NPC.minLevel && g.settled(p) && (targets.length || mineBuilt.length) && !quiet && t - (p.npcHit || 0) > (NPC.attackGapHours * HOUR) / g.speed() && rnd() < NPC.attackChance) {
      const awakeFoes = playing.filter((n) => n.team !== p.team && awake(n, hour()) && hour() < 21);
      const angry = (n) => { const k = st.grudge?.[n.id]; return k && k.pid === p.id && t - k.at < (NPC.grudgeDays * DAY) / g.speed() ? targets.find((o) => o.id === k.oid) : null; };
      // Usually an outpost, if they've room for another. Sometimes something you built.
      const raid = mineBuilt.length > 0 && rnd() < NPC.raidShare;
      const room = (n) => targets.length && npcHeld() < most && holds(n).length + wanted(n) < NPC.holdMax;
      const foes = awakeFoes.filter((n) => raid || room(n));
      const n = pick(foes.flatMap((q) => Array(1 + (q.style === 'raider' ? 1 : 0) + (room(q) && angry(q) ? 4 : 0)).fill(q)));
      const count = n ? Math.min(p.npcHit ? 10 : NPC.firstHit, freeBirds(n, st, list(), t, structs), 2 + Math.floor(npcLevel(n, st.lvl) / 2) + Math.floor(rnd() * 3)) : 0;
      if (count >= 2) {
        const back = room(n) ? angry(n) : null, atBuild = !back && raid, o = back || pick(atBuild ? mineBuilt : targets);
        const mins = NPC.warnMins + g.lookout(p), sent = atBuild ? await sendRaid(n, o, count, mins, false) : await send(n, o, count, mins, false);
        if (sent) p.npcHit = t;
        if (sent && !sent.stopped) {
          if (back) { dropped.push(n.id); g.tell('grudge', { o, who: label(n) }); }
          if (!atBuild || o.kind === 'tower') g.alert(p.team, { kind: atBuild ? 'struct' : 'outpost', tid: o.id, name: atBuild ? g.nameOf(o) : o.name, lat: o.lat, lng: o.lng, at: sent.x.at, who: sent.x.who, count: sent.x.count, owner: p.id });
        }
      }
    }
    if (met || news.length || lost.length || dropped.length || Object.keys(built).length || leftAt !== (st.leftAt || 0)) await note(cell, (s) => { s.leftAt = leftAt; s.real = { ...players }; s.built = { ...(s.built || {}), ...built }; if (dropped.length) { s.grudge = { ...(s.grudge || {}) }; for (const id of dropped) delete s.grudge[id]; } for (const [id, k] of lost) addLost(s, id, k, t); return addNews(s, news); });
  }

  async function tick() {
    const t = g.now();
    if (busy || !g.me() || !S.pos || S.resetting || t - lastRun < 5000 / Math.min(5, g.speed())) return;
    busy = true; lastRun = t;
    try {
      for (const o of Object.values(S.outposts)) for (const [fid, x] of Object.entries(o?.inbound || {})) if (x.npc && x.at <= t) {
        const s = await settle(o, fid);
        if (s && (s.news.length || s.lost)) await note(s.cell, (st) => addNews(addLost(st, s.id, s.lost, t), s.news));
      }
      for (const b of Object.values(S.structs)) for (const [fid, x] of Object.entries(b?.inbound || {})) if (x.npc && x.at <= t) {
        const s = await settleRaid(b, fid);
        if (s && (s.news.length || s.lost)) await note(s.cell, (st) => addNews(addLost(st, s.id, s.lost, t), s.news));
      }
      await helpOut(t);
      if (!S.look) await turns(t); // not while looking at somewhere far off
      addCards(); g.changed();
    } catch (e) { console.warn('npc', e); } finally { busy = false; }
  }
  const newsHere = () => (S.pos && stateOf(cellOf(S.pos.lat, S.pos.lng))?.news) || [];
  return { tick, beaten, nameOf: (id) => npcOf(id)?.name || 'a teammate', flights, addCards, here: () => (S.pos ? here(cellOf(S.pos.lat, S.pos.lng)) : []), started: () => !!(S.pos && stateOf(cellOf(S.pos.lat, S.pos.lng))), news: newsHere };
}
