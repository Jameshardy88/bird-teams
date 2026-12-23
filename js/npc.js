// NPC players: computer-run members of the four teams who fill in where there aren't enough real players nearby.
//
// There's no server making their moves. Whichever phone is open in an area makes them, a turn at a time:
//   - Who they are (name, team, style, hours) is worked out from the map square they live in, so every phone agrees.
//   - Each square keeps one small shared record with the time of its last turn. A phone has to claim a turn there
//     before making it, so two phones never make the same move twice.
//   - Their attacks are noted on the target like anyone else's (its `inbound` list), and any phone can settle one that has landed.
// They play by the same rules as people: same fights, same limits, same rewards for beating them.
import { TEAMS, SHARE, STASH, PIGEON, MILE, waveOf, outpostDefence, outpostRate, birdStrength, fight, lose, distance, hash, seeded, defaultPigeons, travelMinutes } from './rules.js?v=142';
import { cellOf } from './store.js?v=142';

const HOUR = 3600e3, DAY = 24 * HOUR;
export const NPC = {
  perTeam: 2,          // each team is topped up to this many players in a square (about 2 km across)
  holdMax: 3,          // outposts each NPC holds at most
  areaShare: 1 / 3,    // NPCs together never hold more than this share of a square's outposts (they stop two short, leaving room for any they win from players)
  turnMins: 10,        // one turn this often while someone is playing nearby
  catchUp: 4,          // turns made up at most after nobody has played for a while
  settleIn: 8,         // turns made at once the first time a square is played in, so it isn't empty
  warnMins: 30,        // warning before an attack on a real player lands (plus their Lookout Tower's extra)
  minLevel: 3,         // real players below this level aren't attacked
  attackGapHours: 3,   // time between NPC attacks on the same player
  freshHours: 3,       // an outpost someone has just taken is left alone this long
  attackChance: 0.5, helpChance: 0.7,
  activeDays: 7,       // a real player counts as playing here if they've played within this long
  leaveHours: 6,       // an NPC making way for a real player gives up one outpost this often
  regrowHours: 1,      // birds lost in fights come back at one per this long
};

// ---------- who they are ----------
const NAMES = ['Bramble', 'Tansy', 'Barnaby', 'Clover', 'Wilf', 'Juniper', 'Moss', 'Hattie', 'Fergus', 'Poppy', 'Alder', 'Winnie', 'Rowan', 'Dot', 'Jasper', 'Fern', 'Monty', 'Hazel', 'Otis', 'Maple',
  'Percy', 'Willow', 'Digby', 'Sorrel', 'Angus', 'Nettie', 'Basil', 'Marigold', 'Rafferty', 'Olive', 'Barley', 'Ivy'];
const STYLES = ['builder', 'raider', 'defender'];
const TEAM_KEYS = Object.keys(TEAMS);
export const isNpc = (id) => typeof id === 'string' && id.startsWith('npc-');
const parse = (id) => { const m = /^npc-(-?\d+_-?\d+)-([a-z]+)-(\d+)$/.exec(id || ''); return m && TEAMS[m[2]] ? { cell: m[1], team: m[2], i: +m[3] } : null; };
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
export function landAttack(cur, fid, env, t) {
  const x = cur?.inbound?.[fid]; if (!x) return null;
  const o = { ...landHelp(cur, x.at) }; o.birds = { ...(o.birds || {}) }; o.inbound = { ...o.inbound }; delete o.inbound[fid];
  // Someone else holds it now: they turn back, so nobody is attacked without a warning.
  if ((o.owner || null) !== (x.vs || null) || o.team === x.team) return { next: o, out: { type: 'home', back: x.count } };
  const wave = o.owner ? waveOf(o.birds) : { pigeons: o.pigeons || 0 }, defenders = Object.entries(wave);
  const held = defenders.reduce((a, [, n]) => a + n, 0), reserves = o.owner ? Object.values(o.birds).reduce((a, n) => a + n, 0) - held : 0;
  const defence = defenders.reduce((a, [id, n]) => a + n * (id === 'pigeons' ? PIGEON.strength : env.strOf(id) * env.bonus(o)), 0) + (o.owner ? env.helpers(o) : 0);
  const r = fight(x.count * (x.str || 1), defence);
  if (!r.attackerWins) {
    const lost = lose(x.count, r.loserLossShare);
    if (o.owner) for (const [id, n] of defenders) o.birds[id] = Math.max(1, o.birds[id] - lose(n, r.winnerLossShare)); // as with pigeons, someone always lives to hold it
    else o.pigeons = Math.max(1, o.pigeons - lose(o.pigeons, r.winnerLossShare));
    return { next: o, out: { type: 'held', r, back: x.count - lost, lost, wasOwner: o.owner } };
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
  delete next.npcHelp;
  return { next, out: { type: 'won', r, back: survivors - keep, lost: x.count - survivors, goneHome, wasOwner: cur.owner, wasTeam: cur.team } };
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
// alert(team, a), towersAfter(o, out, who), changed(), rnd(), hour()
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

  // Put the NPCs' cards in with everyone else's, so their names and strength show wherever a player's would.
  function addCards() {
    const cell = S.pos && cellOf(S.pos.lat, S.pos.lng), ids = new Set();
    if (cell && stateOf(cell)) for (const n of here(cell)) ids.add(n.id);
    for (const o of Object.values(S.outposts)) { if (isNpc(o?.owner)) ids.add(o.owner); for (const id of Object.keys(o?.birds || {})) if (isNpc(id)) ids.add(id); }
    for (const id of Object.keys(S.players)) if (S.players[id]?.npc && !ids.has(id)) delete S.players[id];
    for (const id of ids) { const c = cardOf(id); if (c) S.players[id] = c; }
  }
  const real = (cell) => realPlayers(cell, S.outposts, S.structs, S.players, S.meId, g.now(), stateOf(cell)?.real);
  // The NPCs playing in a square just now.
  function here(cell) { const r = real(cell); return rosterOf(cell).filter((n) => staying(n, r)); }

  // Flocks to draw on the map.
  function flights() {
    const t = g.now(), out = [];
    for (const o of Object.values(S.outposts)) {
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
    const r = await S.store.txOutpost(o.id, (cur) => { res = landAttack(cur, fid, g.env, t); return res ? res.next : undefined; });
    if (!r.committed || !res || !n) return null;
    const out = res.out, name = o.name, news = [];
    if (out.type !== 'home') g.towersAfter(o, out, label(n));
    if (out.type === 'won') news.push({ at: x.at, team: n.team, text: `${teamed(n)} took ${name} from the ${out.wasTeam ? TEAMS[out.wasTeam].name + 's' : 'pigeons'}.` });
    else if (out.type === 'held' && out.wasOwner) news.push({ at: x.at, team: o.team, text: `The ${TEAMS[o.team].name}s held ${name} against ${teamed(n)}.` });
    for (const h of out.goneHome || []) {
      if (isNpc(h.id)) continue;
      const lost = h.had - h.back;
      if (h.id === S.meId) { g.tell(out.type, { o, back: h.back, lost, who: label(n), reserves: out.reserves }); continue; }
      const fate = h.back > 0 ? `${h.back} of your birds flew home` : 'your birds there were beaten';
      g.notify(h.id, { birds: h.back, lat: o.lat, lng: o.lng, pop: 'warn', icon: '🚩', oid: o.id, title: out.type === 'won' ? `You lost ${name}` : `A wave was beaten at ${name}`, text: `${label(n)} ${out.type === 'won' ? `took ${name}` : `beat a wave of defenders at ${name}`}, and ${fate}.` });
    }
    if (out.type === 'held' && o.birds?.[S.meId] > 0) g.tell('held', { o, who: label(n), count: x.count });
    return { cell: npcArea(x.by), news, lost: out.lost || 0, id: x.by, value: r.value };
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

  function freeBirds(n, st, list, t) {
    let out = lostNow(st, n.id, t);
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
    for (const x of Object.values(S.places)) if (cellOf(x.lat, x.lng) === cell) spots.set(x.id, { id: x.id, name: x.name, lat: x.lat, lng: x.lng, res: x.res, look: x.look, owner: null, team: null, birds: {}, pigeons: defaultPigeons(x.id) });
    for (const o of Object.values(S.outposts)) if (o?.lat != null && cellOf(o.lat, o.lng) === cell) spots.set(o.id, { ...spots.get(o.id), ...o, birds: o.birds || {} });
    const players = real(cell), met = Object.keys(players).some((id) => !st.real?.[id] || st.real[id].team !== players[id].team || t - st.real[id].at > DAY), all = rosterOf(cell), list = () => [...spots.values()];
    const holds = (n) => list().filter((o) => o.owner === n.id);
    const coming = (o) => Object.values(o.inbound || {}).some((x) => x.at > t);
    const wanted = (n) => list().filter((o) => Object.values(o.inbound || {}).some((x) => x.by === n.id)).length;

    const most = Math.floor(spots.size * NPC.areaShare);
    const npcHeld = () => list().filter((o) => isNpc(o.owner) || Object.values(o.inbound || {}).some((x) => x.npc)).length;

    // Making way for real players: one outpost at a time, the birds fly off and the pigeons move back in.
    const leave = (NPC.leaveHours * HOUR) / g.speed();
    let leftAt = st.leftAt || 0;
    const going = all.filter((n) => !staying(n, players) && holds(n).length);
    if (claim.n && going.length && t - leftAt >= leave) {
      const n = pick(going), o = holds(n).sort((a, b) => (a.takenAt || 0) - (b.takenAt || 0))[0], last = holds(n).length === 1;
      const x = await S.store.txOutpost(o.id, (cur) => {
        if (!cur || cur.owner !== n.id) return undefined;
        const c = { ...cur, birds: { ...cur.birds } }; delete c.birds[n.id];
        const next = Object.entries(c.birds).filter(([, k]) => k > 0).sort((a, b) => b[1] - a[1])[0];
        if (next) return { ...c, owner: next[0] };
        return { ...c, owner: null, team: null, kind: null, birds: {}, stash: null, upgrades: null, pigeonRaid: null, pigeons: defaultPigeons(o.id) };
      });
      if (x.committed && x.value) { leftAt = t; spots.set(o.id, x.value); news.push({ at: t, team: n.team, text: last ? `${teamed(n)} has left ${o.name} and moved on to another area.` : `${teamed(n)} is packing up and has left ${o.name}.` }); }
    }

    // Send a flock: noted on the target like anyone's attack. Made-up turns land at once.
    async function send(n, o, count, mins, instant) {
      const fid = 'nf' + Math.floor(rnd() * 1e12).toString(36) + t.toString(36), at = instant ? t : t + (mins * 60e3) / g.speed();
      const x = { npc: true, who: label(n), team: n.team, by: n.id, count, str: cardOfLevel(n), at, start: t, vs: o.owner || null, from: startOf(n, o, mins) };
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

    const playing = all.filter((n) => staying(n, players));
    for (let i = 0; i < claim.n; i++) {
      const instant = claim.first || i < claim.n - 1; // only the latest turn is played out live
      const n = pick(playing.filter((q) => instant || awake(q, hour()))); if (!n) continue;
      const mine = holds(n), free = freeBirds(n, st, list(), t) - lost.filter(([id]) => id === n.id).reduce((a, [, k]) => a + k, 0);
      const weak = mine.filter((o) => !coming(o) && (o.birds[n.id] || 0) < (n.style === 'defender' ? 7 : 5)).sort((a, b) => totalAt(a) - totalAt(b))[0];
      if (weak && free >= 2 && rnd() < (n.style === 'defender' ? 0.7 : 0.35)) {
        const r2 = await S.store.txOutpost(weak.id, (cur) => (cur?.owner === n.id ? { ...cur, lastTopUp: t, birds: { ...cur.birds, [n.id]: Math.min(SHARE.perPlayer, (cur.birds[n.id] || 0) + 2) } } : undefined));
        if (r2.committed) spots.set(weak.id, r2.value);
        continue;
      }
      if (free < 4 || mine.length + wanted(n) >= NPC.holdMax) continue;
      const rivals = list().filter((o) => isNpc(o.owner) && o.team !== n.team && !coming(o) && (claim.first || t - (o.takenAt || 0) > (NPC.freshHours * HOUR) / g.speed()));
      const wild = npcHeld() < most - 2 ? list().filter((o) => !o.owner && !coming(o)) : [];
      const raid = !claim.first && rivals.length && rnd() < (n.style === 'raider' ? 0.6 : 0.2);
      const from = mine[0] || pick(list()); // they like to stay near what they've got
      const target = pick((raid ? rivals : wild).sort((a, b) => distance(a, from) - distance(b, from)).slice(0, 6));
      if (target) await send(n, target, Math.min(SHARE.perPlayer, free, 4 + Math.floor(rnd() * 4)), 8 + rnd() * 10, instant);
    }

    // And now and then, one of them comes for you: only while you're playing, never at night, and always with a warning.
    const targets = list().filter((o) => o.owner === p.id && !coming(o) && !(o.pigeonRaid?.at > t) && t - (o.takenAt || 0) > (NPC.freshHours * HOUR) / g.speed());
    const quiet = Object.values(S.outposts).some((o) => o?.birds?.[p.id] > 0 && Object.values(o.inbound || {}).some((x) => x.npc && x.team !== p.team && x.at > t));
    if (tryMe) lastTry = t;
    if (tryMe && pl >= NPC.minLevel && npcHeld() < most && targets.length && !quiet && t - (p.npcHit || 0) > (NPC.attackGapHours * HOUR) / g.speed() && rnd() < NPC.attackChance) {
      const foes = playing.filter((n) => n.team !== p.team && awake(n, hour()) && hour() < 21 && holds(n).length + wanted(n) < NPC.holdMax), n = pick([...foes, ...foes.filter((q) => q.style === 'raider')]);
      const count = n ? Math.min(10, freeBirds(n, st, list(), t), 2 + Math.floor(npcLevel(n, st.lvl) / 2) + Math.floor(rnd() * 3)) : 0;
      if (count >= 2) {
        const o = pick(targets), sent = await send(n, o, count, NPC.warnMins + g.lookout(p), false);
        if (sent) { p.npcHit = t; g.alert(p.team, { kind: 'outpost', tid: o.id, name: o.name, lat: o.lat, lng: o.lng, at: sent.x.at, who: sent.x.who, count, owner: p.id }); }
      }
    }
    if (met || news.length || lost.length || leftAt !== (st.leftAt || 0)) await note(cell, (s) => { s.leftAt = leftAt; s.real = { ...players }; for (const [id, k] of lost) addLost(s, id, k, t); return addNews(s, news); });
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
      await helpOut(t);
      if (!S.look) await turns(t); // not while looking at somewhere far off
      addCards(); g.changed();
    } catch (e) { console.warn('npc', e); } finally { busy = false; }
  }
  const newsHere = () => (S.pos && stateOf(cellOf(S.pos.lat, S.pos.lng))?.news) || [];
  return { tick, flights, addCards, here: () => (S.pos ? here(cellOf(S.pos.lat, S.pos.lng)) : []), started: () => !!(S.pos && stateOf(cellOf(S.pos.lat, S.pos.lng))), news: newsHere };
}
