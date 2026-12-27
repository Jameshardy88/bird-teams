// The town map's one-tap views. Each answers one question and shows only what matters to it. A view gives back:
//   note  one line summing it up          key   [[colour, label]] what the colours mean
//   pins  what to draw on the map         lines [{ pts: [[lng, lat]], color, dash }]
//   ground, air, range   whether to also show territory, birds in the air, and how far your birds reach
//   areas [{ ring: [[lng, lat]], color }] shaded ground   tap  tapping the map picks a place   room  metres to show around you
//   acts  [{ label, on, do }] choices to tap, under the note
//   toggle { label, sub, on, do } a switch under the note, or a list of them; a key colour of null means the from-afar mark   reach  how far to show birds reaching, if not as far as they really can
//   frame  when this changes, the map moves to show everything again
//   names street and town names   clear  no fog, as only the pins matter   away  don't squeeze yourself into the picture, as it's all a long way off
//   btn   { label, sheet, data } the page to go to for doing something about it
// makeViews(g) is given the game's own sums (g), so a view always agrees with the outpost pages.
import { distance, waveOf, guardWorth, outpostDefence, fight, PIGEON } from './rules.js?v=308';
import { Ground, groundSources, outpostSpread, tierOf } from './territory.js?v=308';
import { BADGE_TIERS, badgeTier, badgeSvg } from './daily.js?v=308';
import { birdsAt, wayOut, secretCost } from './structures.js?v=308';
import { inWindow } from './planner.js?v=308';

// The first five have their own button; the rest are under More. hide: not in the menus, as it opens from the Defence page.
export const MAIN_VIEWS = 5;
export const VIEWS = [
  { id: 'all', name: 'Map' },
  { id: 'targets', name: 'Targets', ask: 'What can I win?' },
  { id: 'team', name: 'Team', ask: 'Who could use my birds?' },
  { id: 'convoys', name: 'Convoys', ask: "What's ready to collect?" },
  { id: 'plan', name: 'Planner', ask: 'Where should I build?' },
  { id: 'king', name: 'Event', ask: 'Where are the pigeons?' }, // only while there's a Pigeon King event
  { id: 'routes', name: 'Routes', ask: 'Where can my team\'s birds fly?' },
  { id: 'badges', name: 'Badges', ask: 'Where am I strong?' },
  { id: 'tags', name: 'Tags', ask: 'Where are my tagged places?' },
  { id: 'links', name: 'Links', ask: 'What joins up?' },
  { id: 'earnings', name: 'Earnings', ask: 'What pays me most?' },
  { id: 'history', name: 'History', ask: 'Where have I been?' },
  { id: 'danger', name: 'Danger', ask: 'What do I need to save?', hide: true },
];

const RED = '#c0281c', AMBER = '#d98a00', GREEN = '#2f8a3a', GREY = '#8b8577', BLUE = '#2563eb';
export const FAR = 10000; // places further off than this are mentioned in the note, as they're off the edge when a view opens
// p.been: what you've done at each outpost, added together.
export const BEEN = { visited: 1, taken: 2, lost: 4 };
// Marks a place your birds can go to without you: a bird in flight, so it can't be taken for your nest.
export const AFAR_MARK = '<em class="ov-afar"><svg width="16" height="8" viewBox="-7.5 -4 15 7" role="img" aria-label="from here"><path d="M-6.4-1.2Q-3-4.2 0 1.6Q3-4.2 6.4-1.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></em>';
const FEW_BIRDS = 4; // an outpost with fewer than this is short of birds (the smallest banner)
const ROUTE_SOON = 3 * 86400e3, ROUTE_PINS = 250; // a waystation with this long left is fading soon; the most pins the Routes view shows
const TRY_BIRDS = 4; // how many birds the Links view imagines at a place you might take

const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const short = (ms) => { const m = Math.max(0, Math.ceil(ms / 60e3)); return m >= 60 ? `${Math.floor(m / 60)}h` : `${m}m`; };
const amount = (n) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(Math.floor(n)));

// The fewest lines that join up a list of places (nearest first).
export function joinUp(list) {
  const out = [], left = list.slice(1), done = list.slice(0, 1);
  while (left.length) {
    let best = null;
    for (const a of done) left.forEach((b, i) => { const d = distance(a, b); if (!best || d < best.d) best = { a, i, d }; });
    const [b] = left.splice(best.i, 1); done.push(b); out.push([best.a, b]);
  }
  return out;
}

export function makeViews(g) {
  const { S } = g;
  const pin = (o, x) => ({ key: 'outpost:' + o.id, lat: o.lat, lng: o.lng, res: o.res || 'grain', pick: ['outpost', o.id], label: o.name, ...x });
  const spin = (st, icon, x) => ({ key: 'struct:' + st.id, lat: st.lat, lng: st.lng, icon, square: true, pick: ['struct', st.id], label: 'Building', ...x });
  // Your own places can be a long way off (a travel camp, say): count those, so the note can say to look for them.
  const split = (list, at = (x) => x) => { const near = list.filter((x) => distance(at(x), g.here()) <= FAR); return [list, list.length - near.length]; };
  const farNote = (n) => (n ? ` ${plural(n, 'of these is', 'of these are')} further away: drag the map to see.` : '');

  function danger(p) {
    const [mine, far] = split(g.myOutposts(p), (x) => x.o), n = { bad: 0, low: 0, ok: 0 }, pins = [];
    for (const { o, st } of mine) {
      const raids = g.ratedAttacks(p, g.attacksOn(o, 'outpost', p)), raid = raids.find((x) => x.odds.level !== 'hold') || raids[0]; // the one that matters most
      const level = raid ? (raid.odds.level === 'hold' ? 'low' : 'bad') : st.level;
      n[level]++;
      pins.push(pin(o, { color: { bad: RED, low: AMBER, ok: GREEN }[level], fill: true, tag: raid ? `⚔ ${short(raid.a.at - g.now())}` : level === 'low' ? `+${st.send}` : '✓', hot: level === 'bad' }));
    }
    for (const { a, odds } of g.ratedAttacks(p, g.incoming().filter((a) => a.kind === 'struct'))) {
      const st = S.structs[a.id]; if (!st) continue;
      const bad = odds.level !== 'hold'; n[bad ? 'bad' : 'low']++;
      pins.push(spin(st, g.structIcon[st.kind] || '🏠', { color: bad ? RED : AMBER, fill: true, tag: `⚔ ${short(a.at - g.now())}`, hot: bad }));
    }
    const note = !pins.length ? 'You have no birds in outposts near here, so there\'s nothing to lose.'
      : n.bad ? `<b>${plural(n.bad, 'place needs', 'places need')} saving.</b>${n.low ? ` ${n.low} to keep an eye on.` : ''}`
      : n.low ? `<b>Nothing is about to fall.</b> ${plural(n.low, 'place')} to keep an eye on.` : '<b>All safe.</b> Every outpost has enough birds.';
    return { note: note + farNote(far), pins, air: true, key: [[RED, 'Could fall'], [AMBER, 'Low, or attacked but holding'], [GREEN, 'Safe']], btn: { label: 'Defence', sheet: 'defence' } };
  }

  function targets(p) {
    // afar: only what you can attack without going there, with the numbers for your birds' weaker strength from afar.
    const afar = !!S.settings.targetsAfar, air = (p.flights || []).find((f) => f.afar && f.purpose === 'attack');
    const str = g.birdStrength(p), n = { yes: 0, tight: 0, no: 0, unseen: 0, wait: 0, afar: 0 }, pins = []; let rivals = 0;
    for (const o0 of g.nearby(afar)) {
      if (o0.owner && o0.team === p.team) continue;
      const badge = g.afarShare(p, o0) > 0;
      if (afar && !badge) { pins.push(pin(o0, { dot: true, color: GREY })); continue; }
      const iv = g.intel(o0, 'outpost');
      if (iv.fog) { n.unseen++; pins.push(pin(o0, { color: GREY, tag: '?', dash: true })); continue; }
      const wait = badge && !air && g.afarWhy(p, o0); // just taken, so it has to wait
      if (afar && wait) { n.wait++; pins.push(pin(o0, { color: GREY, tag: '⏳', fill: true })); continue; }
      const o = iv.snap ? { ...o0, birds: iv.snap.birds || {}, upgrades: iv.snap.upgrades || {} } : o0;
      const sum = (x) => Object.values(x).reduce((a, b) => a + b, 0);
      const wave = o.owner ? waveOf(o.birds) : null, reserves = o.owner ? sum(o.birds) - sum(wave) : 0;
      // The same sums as when an attack lands.
      const k = o.owner ? outpostDefence(o) * g.groundFight(o.team, o) : 1;
      const defence = o.owner ? Object.entries(wave).reduce((a, [id, c]) => a + c * g.birdStrength(S.players[id]) * guardWorth(o, id, g.now()) * k, 0) + g.helpStrength(g.towerHelpers(o.team, o, null)) : (o.pigeons || 0) * PIGEON.strength;
      const nests = p.nests.filter((x) => x.birds > 0 && g.canFlyFrom(p, x, o)), power = (x) => (afar ? g.afarPower(p, o, x) : 1);
      const best = nests.sort((a, b) => b.birds * power(b) - a.birds * power(a))[0], have = best?.birds || 0, each = str * (best ? power(best) : afar ? g.afarShare(p, o) : 1);
      const need = Math.max(1, Math.floor(defence / each + 1e-9) + 1), r = fight(have * each, defence), home = badge && !wait && !air && have > 0;
      if (home) n.afar++;
      const level = !have || !r.attackerWins ? 'no' : reserves > 0 || r.ratio < 1.25 ? 'tight' : 'yes';
      n[level]++;
      pins.push(pin(o, { color: { yes: GREEN, tight: AMBER, no: RED }[level], fill: true, tag: have || !g.homeBirds(p) ? need + (reserves > 0 ? '+' : '') : '✕', hot: level === 'yes' && !!o.owner, home: home && !afar }));
      if (level === 'yes' && o.owner) rivals++;
    }
    const toggle = { label: 'Only attacks from afar', sub: afar ? 'Showing places you can attack without going there' : 'Hide everything you have to walk to', on: afar, do: 'targets-afar' };
    if (afar) {
      const all = n.yes + n.tight + n.no, extra = `${n.wait ? ` ⏳ ${plural(n.wait, 'was', 'were')} only just taken and can't be attacked from afar yet.` : ''}${n.unseen ? ` Scout the ${n.unseen} marked ? first.` : ''}`;
      const say = air ? '<b>You already have an attack from afar in the air.</b> You can send another when it lands.'
        : !all && !n.wait && !n.unseen ? '<b>Nothing to attack from afar near here.</b> You need a Bronze badge at a place first. Tap a grey dot to see how close you are.'
        : !g.homeBirds(p) ? 'You have no birds at home to attack with. The numbers are how many you\'d need from afar.'
        : `<b>${plural(n.yes, 'place')} you should win from here</b>${n.tight ? `, and ${n.tight} that would be tight` : ''}. The numbers are the birds you need from afar, where they fight weaker. One attack at a time.`;
      return { note: say + extra, pins, range: true, toggle, key: [[GREEN, 'Should win'], [AMBER, 'Tight, or takes more than one attack'], [RED, 'Need more birds, or no route (✕)'], [GREY, 'Not from afar yet']] };
    }
    const note = !g.homeBirds(p) ? 'You have no birds at home to attack with. The numbers are how many you\'d need.'
      : `<b>${plural(n.yes, 'place')} you should win</b> if you walk there${rivals ? `, ${rivals} of them held by rivals (glowing)` : ''}${n.tight ? `, and ${n.tight} that would be tight` : ''}. The numbers are the birds you need.${n.afar ? ` ${AFAR_MARK} marks ${n.afar === 1 ? 'the 1' : `the ${n.afar}`} you can attack without going there.` : ''}${n.unseen ? ` Scout the ${n.unseen} marked ? first.` : ''}`;
    return { note, pins, range: true, toggle, key: [[GREEN, 'Should win'], [AMBER, 'Tight, or takes more than one attack'], [RED, 'Need more birds, or no route (✕)'], [GREY, 'Not scouted'], ...(n.afar ? [[null, 'Can attack from here']] : [])] };
  }

  function convoys(p) {
    const [list, far] = split(g.myStashes(p), (x) => x.o), pins = [], lines = [], risks = new Map(); let full = 0, risky = 0;
    for (const x of list) {
      const pl = x.busy || (x.amt < 1 && !g.findsText(x.finds)) ? null : g.convoyPlan(p, x.o), risk = !!pl && !pl.why && pl.towers.length + pl.ambs.length > 0;
      if (x.full && !x.busy) full++;
      if (risk) { risky++; for (const t of pl.towers) risks.set(t.id, spin(t, '🗼', { color: RED, hot: true })); for (const a of pl.ambs) risks.set(a.id, spin(a, '🌩', { color: RED, hot: true })); }
      if (pl && !pl.why) lines.push({ color: risk ? RED : '#7a4a22', pts: [x.o, ...[...pl.plan.stops].reverse(), pl.nest].map((q) => [q.lng, q.lat]), dash: true });
      pins.push(pin(x.o, { color: x.busy ? GREY : pl?.why ? GREY : x.full ? GREEN : AMBER, part: x.part, tag: x.busy ? '📦' : amount(x.amt), hot: x.full && !x.busy, faint: !!x.busy }));
    }
    const note = !list.length ? 'No stashes near here yet. They build up at mines where you have birds.'
      : `<b>${full ? `${plural(full, 'stash is', 'stashes are')} full` : 'No stash is full yet'}.</b> The ring shows how full each one is.${risky ? ` ${plural(risky, 'route passes', 'routes pass')} danger.` : ''}`;
    return { note: note + farNote(far), pins: [...pins, ...risks.values()], lines, air: true, key: [[GREEN, 'Full'], [AMBER, 'Filling up'], [GREY, "On its way, or can't be reached"], [RED, 'Known danger on the route']], btn: { label: 'Your convoys', sheet: 'birds', data: { tab: 'convoys' } } };
  }

  function badges(p) {
    const n = [0, 0, 0], pins = [], seen = new Set(); let afar = 0;
    for (const o of g.nearby(true)) {
      const pts = p.badges?.[o.id]?.pts || 0; seen.add(o.id);
      if (!(pts >= 1)) { pins.push(pin(o, { dot: true, color: GREY })); continue; }
      const b = badgeTier(pts); if (b.i >= 0) n[b.i]++;
      const can = b.tier && !(o.owner && o.team === p.team) && !g.afarWhy(p, o) && p.nests.some((x) => x.birds > 0 && g.canFlyFrom(p, x, o));
      if (can) afar++;
      pins.push(pin(o, { svg: badgeSvg(b.i, 26), color: (b.next || b.tier).colour, part: b.pct, hot: !!can, tag: can ? '⚔' : '' }));
    }
    const away = Object.entries(p.badges || {}).filter(([id, b]) => !seen.has(id) && badgeTier(b.pts).i >= 0).length;
    const got = n.map((c, i) => (c ? `${c} ${BADGE_TIERS[i].name}` : '')).filter(Boolean).reverse().join(', ');
    const note = `<b>${got || 'No badges near here yet'}.</b> The ring fills up towards the next badge.${afar ? ` ${plural(afar, 'place')} marked ⚔ you can attack from here.` : ''}${away ? ` ${plural(away, 'more badge')} further away.` : ''}`;
    return { note, pins, key: [...BADGE_TIERS.map((t) => [t.colour, t.name]), [GREY, 'No points yet']] };
  }

  // Which places would join your team's ground up, if someone took them and kept a few birds there. Worked out again
  // only when the ground changes, as it takes a little while.
  let linkSig = '', linkFound = [];
  function linkGaps(p, near, ours) {
    // Places you haven't scouted count as a standard size, so this never gives away how strong they are.
    const plain = (x) => (x.hide ? { ...x, r: x.r - x.hide, w: (x.r - x.hide) / 100, hide: 0 } : x);
    const src = groundSources(Object.values(S.outposts), g.structs(), g.now(), g.speed(), (o) => !g.intel(o, 'outpost').fog).map(plain);
    const r = outpostSpread(TRY_BIRDS, null);
    const cands = near.filter((o) => !(o.owner && o.team === p.team)).map((o) => ({ o, d: Math.min(...ours.map((m) => distance(m, o))) }))
      .filter((x) => x.d < 1100).sort((a, b) => a.d - b.d).slice(0, 30).map((x) => x.o);
    const sig = JSON.stringify([src, cands.map((o) => o.id)]);
    if (sig === linkSig) return linkFound;
    linkSig = sig; linkFound = [];
    for (const o of cands) {
      const close = src.filter((x) => x.id !== o.id && distance(x, o) < 4000), before = new Ground(close);
      const after = new Ground([...close, { id: o.id, outpost: true, team: p.team, lat: o.lat, lng: o.lng, r, w: r / 100, hide: 0 }]).at(o);
      if (!after || after.team !== p.team || after.count < 2) continue;
      const was = after.ids.filter((id) => id !== o.id).map((id) => before.at(ours.find((m) => m.id === id) || o)).filter((x) => x?.team === p.team);
      const patches = new Set(was).size, big = Math.max(1, ...was.map((x) => x.count));
      linkFound.push({ id: o.id, count: after.count, patches, up: tierOf(after.count).at > tierOf(big).at ? tierOf(after.count) : null });
    }
    return linkFound;
  }
  function links(p) {
    const near = g.nearby(true), ours = near.filter((o) => o.owner && o.team === p.team), color = g.teamColor(p.team), pins = [], lines = [], groups = new Map();
    for (const o of ours) {
      const x = g.ground().at(o), k = x?.team === p.team ? x : null;
      if (k) groups.set(k, [...(groups.get(k) || []), o]);
      pins.push(pin(o, { color, fill: true, tag: k ? String(k.count) : '✕' }));
    }
    for (const list of groups.values()) for (const [a, b] of joinUp(list)) lines.push({ color, pts: [[a.lng, a.lat], [b.lng, b.lat]] });
    const gaps = ours.length ? linkGaps(p, near, ours) : []; let best = 0;
    for (const x of gaps) {
      const o = near.find((q) => q.id === x.id), good = !!x.up || x.patches > 1; if (!o) continue;
      if (good) best++;
      pins.push(pin(o, { color: good ? '#e0a43a' : GREY, tag: `→${x.count}`, hot: good, dash: true }));
    }
    const top = Math.max(0, ...[...groups.keys()].map((x) => x.count));
    const note = !ours.length ? 'Your team holds nothing near here yet.' : `<b>Your team's biggest patch joins ${plural(top, 'outpost')}.</b> ${best ? `Taking a gold one links patches or reaches the next bonus. The number is how many would join up.` : 'Joining 3, 6 and 10 earns bigger bonuses.'}`;
    return { note, pins, lines, ground: true, key: [[color, "Your team's (how many joined up)"], ['#e0a43a', 'Take it for a new link or bonus'], [GREY, 'Would join on']] };
  }

  function earnings(p) {
    const [list, far] = split(Object.values(S.outposts).filter((o) => g.earnsAt(p, o))), rows = list.map((o) => ({ o, rate: g.mineRate(p, o), cut: g.mineCut(p, o) })), sum = {}, best = {};
    for (const { o, rate } of rows) { sum[o.res] = (sum[o.res] || 0) + rate; best[o.res] = Math.max(best[o.res] || 0, rate); }
    const cuts = rows.filter((x) => x.cut).length;
    const pins = rows.map(({ o, rate, cut }) => pin(o, { color: cut ? RED : g.resColor[o.res] || AMBER, size: 24 + 22 * Math.sqrt(rate / (best[o.res] || 1)), tag: g.rateText(rate), hot: rate === best[o.res] }));
    const note = !rows.length ? 'You have no mines near here. Take an outpost and leave birds there to start earning.'
      : `<b>${Object.entries(sum).map(([k, v]) => `${g.rateText(v)} ${k}`).join(', ')} an hour.</b> The bigger the circle, the better that mine pays for its kind.${cuts ? ` ${plural(cuts, 'is', 'are')} cut off and paying half.` : ''}`;
    return { note: note + farNote(far), pins, key: [...Object.keys(sum).map((k) => [g.resColor[k], g.resName[k]]), ...(cuts ? [[RED, 'Cut off: pays half']] : [])] };
  }

  // Teammates' places about to be attacked: calls for help, and attacks you can see for yourself.
  function helpCalls(p) {
    const out = new Map(), t = g.now();
    for (const a of Object.values(S.alerts || {})) {
      if (a.at <= t || a.kind === 'muster' || a.kind === 'fire' || a.owner === p.id) continue;
      const rec = a.kind === 'struct' ? S.structs[a.tid] : S.outposts[a.tid];
      if (rec && rec.team !== p.team) continue; // already lost
      const old = out.get(a.tid); if (!old || a.at < old.at) out.set(a.tid, { kind: a.kind, id: a.tid, name: a.name, lat: a.lat, lng: a.lng, at: a.at });
    }
    for (const o of Object.values(S.outposts)) {
      if (!o.owner || o.team !== p.team || o.owner === p.id || o.birds?.[p.id] > 0) continue;
      const a = g.attacksOn(o, 'outpost', p).find((x) => x.at > t); if (a && !out.has(o.id)) out.set(o.id, { kind: 'outpost', id: o.id, name: o.name, lat: o.lat, lng: o.lng, at: a.at });
    }
    return [...out.values()];
  }
  // Teammates' outposts with a place free for you, that you're not in (or on your way to) yet.
  function joinable(p) {
    const coming = new Set((p.flights || []).filter((f) => f.purpose === 'station').map((f) => f.target?.id));
    return g.nearby().filter((o) => o.owner && o.owner !== p.id && o.team === p.team && !(o.birds?.[p.id] > 0) && !coming.has(o.id) && g.shareRoom(o, p.id) > 0);
  }

  function join(p, toggle) {
    const calls = new Map(helpCalls(p).filter((c) => c.kind !== 'struct').map((c) => [c.id, c])), list = joinable(p).sort((a, b) => distance(a, g.here()) - distance(b, g.here()));
    const only = !!S.settings.teamAfar; let few = 0, afar = 0;
    const pins = [];
    for (const o of list) {
      const birds = Object.values(o.birds || {}).reduce((a, b) => a + b, 0), c = calls.get(o.id), can = p.nests.some((x) => g.canFlyFrom(p, x, o)), low = birds < FEW_BIRDS;
      const home = can && g.joinAfar(p, o); if (home) afar++;
      if (only && !home) continue;
      if (low && can) few++;
      pins.push(pin(o, { color: !can ? GREY : c ? RED : low ? AMBER : GREEN, fill: true, tag: c ? `⚔ ${short(c.at - g.now())}` : birds, hot: !!c && can, faint: !can, home: home && !only }));
    }
    const near = list.find((o) => p.nests.some((x) => g.canFlyFrom(p, x, o)) && (!only || g.joinAfar(p, o)));
    const note = !list.length ? '<b>Nothing to join near here.</b> You\'re already in, or they\'re full.'
      : only && !afar ? '<b>Nowhere to join from here just now.</b> You need a Bronze badge at a place first, and only one player at a time can join each one from afar.'
      : `<b>${only ? `${plural(afar, 'team outpost')} you can join from here.` : `${plural(list.length, 'team outpost')} you could join.`}</b> The numbers are the birds there now.${few ? ` ${plural(few, 'is', 'are')} short of birds.` : ''}${afar && !only ? ` ${AFAR_MARK} marks ${afar === 1 ? 'the 1' : `the ${afar}`} you can join without going there.` : ''}${near ? ` Nearest: ${g.esc(near.name)}, ${g.metres(distance(near, g.here()))}.${g.joinAfar(p, near) ? '' : ' Walk there to send your first birds.'}` : ' None are in reach of your nests.'}`;
    const here = { label: 'Only from here', sub: only ? 'Showing places you can join without walking' : 'Hide places you have to walk to', on: only, do: 'team-afar' };
    return { note, pins, range: true, toggle: [toggle, here], key: [[GREEN, 'Room for you'], [AMBER, `Room for you, needs birds most (under ${FEW_BIRDS})`], [RED, 'Under attack'], ...(only ? [] : [[null, 'Can join from here'], [GREY, 'Out of reach of your nests']])] };
  }

  function team(p) {
    const on = !!S.settings.teamJoin, toggle = { label: 'Only places I could join', sub: on ? 'Showing ones with room for you' : 'Hide full ones and ones you\'re already in', on, do: 'team-join' };
    if (on) return join(p, toggle);
    const pins = [], [calls, far] = split(helpCalls(p)), hot = new Set(calls.map((c) => c.id)); let can = 0, room = 0;
    for (const c of calls) {
      const reach = !!g.helpOption(p, c); if (reach) can++;
      const base = { color: reach ? RED : GREY, fill: true, hot: reach, tag: `⚔ ${short(c.at - g.now())}` };
      pins.push(c.kind === 'struct' ? spin(c, g.structIcon[S.structs[c.id]?.kind] || '🏠', base) : pin({ ...g.outpostView(c.id), ...c }, base));
    }
    for (const o of g.nearby()) {
      if (!o.owner || o.team !== p.team || o.owner === p.id || hot.has(o.id)) continue;
      const r = g.shareRoom(o, p.id), here = o.birds?.[p.id] || 0; if (r) room++;
      pins.push(pin(o, { color: r ? GREEN : GREY, tag: r ? `+${r}` : 'Full', dash: !here, faint: !r }));
    }
    const note = !pins.length ? 'No teammates hold anything near here at the moment.'
      : `${calls.length ? `<b>${plural(calls.length, 'teammate\'s place is', 'teammates\' places are')} under attack.</b> ${can ? `Your birds can reach ${can} in time.` : 'None are close enough for your birds.'}` : '<b>No calls for help.</b>'}${room ? ` ${plural(room, 'has', 'have')} room for your birds, but walk there to send the first ones, unless you have a badge there.` : ''}`;
    return { note: note + farNote(far), pins, air: true, toggle, key: [[RED, 'Needs help, and you can get there'], [GREEN, 'Room for your birds'], [GREY, 'Too far to help, or full']], btn: { label: 'Defence', sheet: 'defence' } };
  }

  function history(p) {
    const n = { now: 0, was: 0, lost: 0, seen: 0, never: 0 }, color = g.teamColor(p.team);
    const pins = g.nearby(true).map((o) => {
      const b = p.been?.[o.id] || 0;
      const k = o.owner === p.id ? 'now' : b & BEEN.lost ? 'lost' : b & BEEN.taken ? 'was' : b & BEEN.visited || p.badges?.[o.id]?.pts >= 1 ? 'seen' : 'never';
      n[k]++;
      return pin(o, k === 'never' ? { dot: true, color: GREY } : { color: { now: color, was: AMBER, lost: RED, seen: '#0e8f9c' }[k], fill: k === 'now', tag: { now: '⚑', was: '✓', lost: '✕', seen: '' }[k] });
    });
    const all = pins.length, been = all - n.never;
    return { note: `<b>You've been to ${been} of the ${all} places here.</b>${n.never ? ' Grey dots are still to explore.' : ' That\'s all of them!'} It only knows about captures and losses since this view was added.`, pins, key: [[color, 'Yours now'], [AMBER, 'Held before'], [RED, 'Taken from you'], ['#0e8f9c', 'Visited'], [GREY, 'Not yet']] };
  }

  // Places you've tagged, however far off, in their tag's colour.
  function tags(p) {
    const list = p.tags || [], one = list.find((t) => t.id === g.mapTag()), places = g.dirPlaces(p).filter((x) => x.lat != null && (one ? x.tags.includes(one) : x.tags.length));
    if (!list.length || (!one && !places.length)) return { note: '<b>No tagged places yet.</b> Tag outposts to find them again, even when you don\'t hold them.', pins: [], key: [], acts: [{ label: 'Open the directory', do: 'dir', go: true }] };
    const ours = places.filter((x) => x.held === 'mine' || x.held === 'team').length, lost = places.filter((x) => x.held === 'rival' || x.held === 'free').length;
    const pins = places.map((x) => { const held = x.held === 'mine' || x.held === 'team'; return pin(x, { color: g.tagColour(one || x.tags[0]), fill: held, tag: held ? '⚑' : x.held === 'unknown' ? '?' : '✕' }); });
    return { note: `<b>${places.length ? `${ours} of ${plural(places.length, 'tagged place')} held by you or your team.` : 'No places have this tag yet.'}</b>${lost ? ` ${lost} marked ✕ to retake.` : ''}`, pins, wide: true,
      key: [], // the buttons below show each tag's picture in its colour
      acts: [{ label: 'All', do: 'tag:', on: !one }, ...list.map((t) => ({ label: `<span class="act-tag" style="color:${g.tagColour(t)}">${g.tagIcon(t, 17)}</span>${g.esc(t.name)}`, do: 'tag:' + t.id, on: t === one })), { label: 'Directory', do: 'dir' }] };
  }

  // The planner: pick what you're building, then see where it works best (planner.js does the sums).
  const PURPLE = '#7c3aed', BACK = { label: '‹ Back', do: 'menu' };
  const lockNote = (k, name) => (g.lockedAt(k) ? ` You can't build ${name} yet. ${g.lockWhy(k)}.` : '');
  const costOf = (k, n) => ` Costs ${g.costText(Object.fromEntries(Object.entries(g.build[k].cost).map(([r, v]) => [r, v * n])))}${g.build[k].birds ? ` and ${g.build[k].birds * n} birds` : ''}${n > 1 ? ' in total' : ''}.`;
  // Each secret waystation costs more than the last.
  const secretsCost = (p, n) => { const sum = {}; for (let i = 0; i < n; i++) for (const [r, v] of Object.entries(secretCost((p.secrets || []).length + i))) sum[r] = (sum[r] || 0) + v; return ` Costs ${g.costText(sum)}${n > 1 ? ' in total' : ''}.`; };
  const wayCost = (p, n) => (g.wayKind() === 'secret' ? secretsCost(p, n) : costOf('waystation', n));
  // Planning secret ones: the switch for whether to count on anything that could go.
  const aloneParts = () => (g.wayKind() !== 'secret' ? {} : { toggle: { label: 'Ignore normal waystations', sub: g.standAlone('secret') ? 'Works even if they all disappear (great trees too)' : 'Counting on them, so your route could break if they go', on: g.standAlone('secret'), do: 'alone' }, ...(g.standAlone('secret') ? { reach: g.aloneRange() } : {}) });
  function plan(p) {
    const kind = S.settings.planKind;
    if (kind === 'way' || kind === 'secret') return { ...planWay(p), ...aloneParts() };
    if (kind === 'tower') return planTower(p);
    if (kind === 'banner') return planBanner(p);
    const card = (k, label, sub) => ({ do: 'kind-' + k, img: g.thumb(k), label, sub: g.lockedAt(k) ? g.lockWhy(k) : sub });
    return { note: '<b>What are you planning?</b>', pins: [], range: true, key: [], menu: [card('waystation', 'Waystations', 'Help your birds reach further'), card('secret', 'Secret waystations', 'Only yours, and they never go away'), card('tower', 'Watchtowers', 'Protect your outposts'), card('banner', 'Banners', 'Join up or push back ground')], acts: [{ label: 'Skip planning, just build here', do: 'now', go: true }] };
  }
  // The numbered green areas every plan has. Returns which one you're standing in (0: none).
  // Tapping a number picks it as the one to be guided to.
  function drawSpots(spots, pins, areas) {
    let here = 0; const sel = Math.min(S.planSel || 0, spots.length - 1);
    spots.forEach((s, i) => {
      const inside = !!S.pos && inWindow(s, S.pos); if (inside && !here) here = i + 1;
      areas.push({ ring: s.ring, color: GREEN });
      pins.push({ key: 'spot' + i, lat: s.lat, lng: s.lng, icon: String(i + 1), color: GREEN, fill: true, hot: inside || (spots.length > 1 && i === sel), tag: inside ? 'Here' : S.pos ? g.metres(distance(s, S.pos)) : '', pick: ['spot', i], label: `Spot ${i + 1}` });
    });
    return here;
  }
  // In the green area: a button to build. If not: one to be guided there on the normal map.
  const buildBtn = (kind, here, lock) => (here && !lock ? { label: 'Build', do: 'now-' + kind } : null);
  // Anywhere else: build where you are anyway, plan or no plan.
  const anyway = (kind, here, lock) => (here || lock ? [] : [{ label: 'Build here now', do: 'now-' + kind }]);
  function guideAct(kind, spots, here) {
    if (here || !spots.length) return [];
    const i = Math.min(S.planSel || 0, spots.length - 1);
    return [g.guiding(kind, spots[i]) ? { label: 'Stop guiding me', do: 'unguide' } : { label: spots.length > 1 ? `Guide me to ${i + 1}` : 'Guide me', do: 'guide', go: true }];
  }
  const seen = (kind, p, mine) => g.structs().filter((s) => s.kind === kind && (mine ? s.team === p.team : s.team !== p.team) && distance(s, g.here()) <= FAR);
  const BUILD_KEY = [GREEN, 'Build in here (tap a number to pick it)'];

  // Where one watchtower covers the most outposts: the ones you've tapped, or else any of your own without a tower.
  function planTower(p) {
    const x = g.towerPlan(), pins = [], areas = [], lines = [], color = g.teamColor(p.team), picked = new Set(x.picked.map((o) => o.id));
    for (const s of seen('tower', p, true)) { areas.push({ ring: g.circle(s, g.towerRange(s)), color }); pins.push(spin(s, g.structIcon.tower, { color, label: 'Watchtower' })); }
    const rivals = seen('tower', p, false); for (const s of rivals) pins.push(spin(s, g.structIcon.tower, { color: RED, label: 'Rival watchtower' }));
    for (const o of x.outposts) pins.push(pin(o, { color: picked.has(o.id) ? PURPLE : x.covered.has(o.id) ? color : AMBER, fill: picked.has(o.id), tag: x.covered.has(o.id) ? '✓' : '', pick: ['pick', o.id] }));
    const here = drawSpots(x.spots, pins, areas), n = x.spots.length, lock = lockNote('tower', 'watchtowers');
    for (const s of x.spots) for (const o of s.covers) lines.push({ color: GREEN, dash: true, pts: [[s.lng, s.lat], [o.lng, o.lat]] });
    const got = x.spots.reduce((a, s) => a + s.covers.length, 0), stuck = x.left.filter(() => picked.size || !n), up = stuck.filter((o) => x.upgrade.has(o.id)).length;
    const note = !x.outposts.length ? '<b>Your team holds no outposts near here</b>, so there\'s nothing to protect yet.'
      : here ? `<b>You're in the green area for spot ${here}.</b> A tower here protects ${plural(x.spots[here - 1].covers.length, 'outpost')}.`
      : n ? `<b>${plural(n, 'tower')} would protect ${picked.size ? `${got} of the ${plural(picked.size, 'outpost')} you picked` : `${got} more of your outposts`}.</b> ${picked.size ? '' : 'Tap outposts to choose which ones instead.'}`
      : picked.size && !stuck.length ? '<b>Those already have a watchtower in range.</b> Tap others to protect them.'
      : !stuck.length ? '<b>All your outposts here have a watchtower in range.</b> Tap a teammate\'s to plan one for them.' : '<b>There\'s no room for a new tower there.</b> Another tower or your nest is too close, or it\'s out of your birds\' reach.';
    const more = `${n && stuck.length ? ` There's no room to cover ${stuck.length === 1 ? 'the other one' : `the other ${stuck.length}`}.` : ''}${up ? ` Upgrading a tower you have nearby could reach ${up === 1 ? 'it' : up}.` : ''}`;
    return { note: note + more + (n ? costOf('tower', here ? 1 : n) : '') + lock, pins, areas, lines, acts: [...guideAct('tower', x.spots, here), ...anyway('tower', here, lock), BACK, ...(picked.size ? [{ label: 'Clear picks', do: 'clear' }] : [])], btn: buildBtn('tower', here, lock),
      key: [...(n ? [BUILD_KEY] : []), [color, 'Protected, or a tower\'s range'], [AMBER, 'No tower'], ...(picked.size ? [[PURPLE, 'Picked']] : []), ...(rivals.length ? [[RED, 'Rival tower (stay 500 m away)']] : [])] };
  }

  // Where a banner joins patches of your team's ground, or takes ground off a rival outpost you've tapped.
  function planBanner(p) {
    const x = g.bannerPlan(), pins = [], areas = [], lines = [], color = g.teamColor(p.team), picked = new Set(x.picked.map((o) => o.id));
    for (const s of seen('banner', p, true)) pins.push(spin(s, g.structIcon.banner, { color, label: 'Banner' }));
    for (const o of [...x.ours, ...x.rivals]) { const own = o.team === p.team; pins.push(pin(o, { color: picked.has(o.id) ? PURPLE : g.teamColor(o.team), fill: picked.has(o.id), faint: !own && !picked.has(o.id), tag: own && x.ground.at(o)?.team === p.team ? String(x.ground.at(o).count) : '', pick: ['pick', o.id] })); }
    const here = drawSpots(x.spots, pins, areas), n = x.spots.length, lock = lockNote('banner', 'banners'), rival = x.picked[0] && x.picked[0].team !== p.team;
    for (const s of x.spots) for (const k of s.joins) if (!rival) { const o = x.ours.filter((q) => k.ids.includes(q.id)).sort((a, b) => distance(a, s) - distance(b, s))[0]; if (o) lines.push({ color: GREEN, dash: true, pts: [[s.lng, s.lat], [o.lng, o.lat]] }); }
    const does = (s) => (rival ? `takes about ${plural(Math.max(1, Math.round(s.area / 7000)), 'football pitch', 'football pitches')} of ground off ${g.teamName(x.picked[0].team)}` : `joins ${plural(s.count, 'outpost')} together${s.up ? `, so mines there pay ${Math.round(s.up.mine * 100)}% more` : ''}`);
    const note = !x.ours.length ? '<b>Your team holds no outposts near here.</b> Banners need your team\'s ground to start from.'
      : here ? `<b>You're in the green area for spot ${here}.</b> A banner here ${does(x.spots[here - 1])}.`
      : x.picked.length === 1 && !rival ? '<b>Now tap another of your team\'s outposts</b> to join it to, or a rival\'s to push back.'
      : n === 1 ? `<b>A banner in the green area ${does(x.spots[0])}.</b>${picked.size ? '' : ' Tap two of your team\'s outposts to join them instead, or a rival\'s to push it back.'}`
      : n ? `<b>${n} good places for a banner.</b> Spot 1 is best: it ${does(x.spots[0])}. Or tap two of your team's outposts, or a rival's.`
      : { joined: '<b>Those two are already joined up.</b>', lost: '<b>A rival\'s ground covers one of those</b>, so it can\'t be joined up. Try pushing the rival back instead.', none: '<b>That outpost has no ground of its own to take.</b>', far: rival ? '<b>A banner can\'t take ground off that one.</b> It has to start within 150 m of your team\'s ground.' : picked.size ? '<b>One banner can\'t join those two.</b> They\'re too far apart, or another banner or a rival is in the way. Taking an outpost between them would help.' : '<b>No banner would join anything up here right now.</b> Tap a rival outpost to see if you can push it back.' }[x.why] || '';
    return { note: note + (n ? costOf('banner', 1).replace('.', ' and lasts 3 days.') : '') + (n && x.unsure ? ' Unscouted rivals may hold more ground than shown.' : '') + lock, pins, areas, lines, ground: true, acts: [...guideAct('banner', x.spots, here), ...anyway('banner', here, lock), BACK, ...(picked.size ? [{ label: 'Clear picks', do: 'clear' }] : [])], btn: buildBtn('banner', here, lock),
      key: [...(n ? [BUILD_KEY] : []), [color, "Your team's (how many joined up)"], ...(picked.size ? [[PURPLE, 'Picked']] : [])] };
  }

  // Where to build waystations to reach the place you've flagged.
  const WAYS = { N: 'north', NE: 'north-east', E: 'east', SE: 'south-east', S: 'south', SW: 'south-west', W: 'west', NW: 'north-west' };
  // No place in mind: the best spots for one more waystation, any way or the way you pick.
  function growWay(p, x, pins, ways, lock) {
    const kind = g.wayKind(), a1 = kind === 'secret' ? 'secret waystation' : 'waystation', alone = g.standAlone(kind), who = alone ? 'Your nests and secret waystations' : kind === 'secret' ? 'Your range' : 'Your team', cover = alone ? 'already cover' : 'already covers';
    const spots = x.few.spots, areas = [], way = WAYS[x.grow], sel = spots[Math.min(S.planSel || 0, spots.length - 1)];
    if (sel) areas.push({ ring: sel.reach, color: AMBER });
    const here = drawSpots(spots, pins, areas), s = here ? spots[here - 1] : sel, near = g.nestCount(p) > 1 ? ` around ${g.esc(g.nestLabel(x.from))}` : '';
    const lines = spots.map((q) => ({ color: '#7a4a22', dash: true, pts: [[q.link.lng, q.link.lat], [q.lng, q.lat]] }));
    const gain = s && (s.places ? `brings ${plural(s.places, 'more outpost')} you know of into range${s.diamonds ? `, including ${plural(s.diamonds, 'diamond mine')}` : ''}` : 'opens up new ground, with no outposts you know of yet');
    const note = !s ? `<b>No good spot ${way ? `to the ${way}` : `for another ${a1}`}${near}.</b> ${way ? `${who} ${cover} it. Try another way.` : `${who} ${cover} all the ground around you.`}`
      : here ? `<b>You're in the green area${spots.length > 1 ? ` for spot ${here}` : ''}.</b> A ${a1} here ${gain}.`
      : `<b>${way ? `Best spot to the ${way}` : spots.length > 1 ? `The ${spots.length} best spots to expand` : 'Best spot to expand'}${near}.</b> ${spots.length > 1 ? `Each works by itself. Spot ${spots.indexOf(s) + 1}` : 'It'} ${gain}.`;
    return { note: note + (s ? wayCost(p, 1) : '') + lock + (alone || g.planReady() ? '' : ' Still checking for your team\'s other waystations…'), pins, lines, areas, range: true, tap: true, btn: buildBtn(kind, here, lock), include: sel ? [g.growNest(p), ...[0, 16, 32, 48].map((i) => ({ lng: sel.reach[i][0], lat: sel.reach[i][1] }))] : [],
      dirs: Object.entries(WAYS).map(([k, name]) => ({ label: k, name: `Expand ${name}`, do: 'grow-' + k, on: x.grow === k })),
      acts: [...guideAct(kind, spots, here), ...anyway(kind, here, lock), BACK, { label: 'Best way', do: 'grow-any', on: x.grow === 'any' }, { label: 'Pick a place instead', do: 'clear' }],
      key: [...(s ? [BUILD_KEY, [AMBER, alone ? 'New ground you could always reach' : 'New ground your birds could reach']] : []), ...ways] };
  }
  function planWay(p) {
    const goal = S.settings.plan, x = g.wayPlan(), pins = [], lines = [], areas = [], mine = g.teamColor(p.team);
    const kind = g.wayKind(), secret = kind === 'secret', alone = g.standAlone(kind), a1 = secret ? 'secret waystation' : 'waystation', lock = lockNote(kind, a1 + 's');
    const mend = new Set(x?.mend || []);
    for (const s of g.routeList()) {
      if (!(s.kind === 'waystation' && s.team === p.team) && s.kind !== 'secret') continue;
      const out = wayOut(s, g.now()), own = s.kind === 'secret';
      if (alone && !own) { pins.push(spin(s, g.structIcon.waystation, { color: GREY, faint: true, label: 'Waystation, ignored' })); continue; }
      pins.push(spin(s, own ? '💎' : g.structIcon.waystation, { color: out ? RED : mend.has(s.id) ? AMBER : mine, tag: out ? 'Out' : '', dash: mend.has(s.id), label: own ? 'Secret waystation' : 'Waystation' }));
    }
    const ways = pins.length ? alone ? [...(p.secrets?.length ? [[mine, 'Your secret waystations']] : []), [GREY, 'Normal ones, ignored']] : [[mine, "Your team's waystations"]] : [];
    if (x?.grow) return growWay(p, x, pins, ways, lock);
    if (!goal || !x) {
      for (const o of g.nearby(true)) pins.push(pin(o, { dot: true, color: GREY, pick: ['goal', { lat: o.lat, lng: o.lng, name: o.name }] }));
      return { note: `<b>Where do you want your birds to reach?</b> Tap anywhere on the map to put a flag there.${g.nestCount(p) > 1 ? ' Or tap one of your nests to join it to your others.' : ''} The blue circles are what they can ${alone ? 'always reach, even with no normal waystations' : 'reach now'}.${lock}`, pins, range: true, tap: true, show: 5500, acts: [{ label: 'Just expand my range', do: 'grow-any', go: true }, ...anyway(kind, false, lock), BACK], key: [...ways, [GREY, 'Outposts']] };
    }
    const fast = !!x.fast && !!goal.fast, pick = fast ? x.fast : x.few, name = goal.name ? g.esc(goal.name) : 'your flag', mins = (m) => (m >= 90 ? `${(m / 60).toFixed(1)} hours` : `${Math.max(1, Math.round(m))} min`);
    if (!g.goalNest(p)) pins.push({ key: 'goal', lat: goal.lat, lng: goal.lng, icon: '⚑', color: PURPLE, fill: true, hot: true, pick: ['zoom'], label: 'Where you want to reach' });
    const here = drawSpots(pick.spots, pins, areas);
    if (pick.trip) lines.push({ color: '#7a4a22', dash: true, pts: [pick.trip.nest, ...pick.trip.stops, goal].map((q) => [q.lng, q.lat]) });
    const n = pick.spots.length, ready = alone || g.planReady() ? '' : ' Still checking for your team\'s other waystations…';
    const joined = !!g.goalNest(p); // the plan is to join up a nest, not to reach a flag
    const note = x.few.blocked ? `<b>No room for a route to ${name}.</b> ${secret ? 'Something else is in the way.' : "Your team's other waystations are too close by."}${joined ? '' : ' Try moving the flag a little.'}`
      : joined && !n && !mend.size ? `<b>${name} is already joined to your other nests${alone ? ' without any normal waystations' : ''}.</b> Birds can ${alone ? 'always ' : ''}move between them.`
      : joined && n && !here ? `<b>${plural(n, a1)} to join ${name} to your other nests.</b> ${n > 1 ? 'Build one anywhere in each green area.' : 'Build it anywhere in the green area.'} Then birds can move between them.`
      : !n ? `<b>Your birds can ${mend.size ? 'reach' : 'already reach'} ${name}</b>${mend.size ? ' once the knocked-out waystation is working again' : ` in about ${mins(pick.trip.mins)}${alone ? ', even with no normal waystations' : ''}`}.${x.fast ? ' More waystations would make it quicker.' : ''}`
      : here ? `<b>You're in the green area for spot ${here}.</b> Build a ${a1} here${n > 1 ? `, then ${n - 1} more to go` : ` and your birds can fly to ${name}`}.`
      : `<b>${plural(n, a1)} to ${name}, about ${mins(pick.trip.mins)} by air${alone ? ' with no others' : ''}.</b> ${n > 1 ? 'Build one anywhere in each green area. Any order works, but starting at 1 helps straight away.' : 'Build it anywhere in the green area.'}`;
    const cost = n ? wayCost(p, n) : '';
    const label = (q) => `${q.spots.length || 'None'} · ${mins(q.trip.mins)}`;
    const acts = [...guideAct(kind, pick.spots, here), ...anyway(kind, here, lock), BACK, ...(x.fast ? [{ label: `Fewest: ${label(x.few)}`, on: !fast, do: 'few' }, { label: `Fastest: ${label(x.fast)}`, on: fast, do: 'fast' }] : []), { label: 'Clear', do: 'clear' }];
    return { note: note + (x.few.blocked ? '' : cost) + lock + ready, pins, lines, areas, acts, range: true, tap: true, include: joined ? [goal] : [], btn: buildBtn(kind, here, lock),
      key: [BUILD_KEY, ...(joined ? [] : [[PURPLE, 'Your flag (tap the map to move it)']]), ...ways, ...(mend.size ? [[AMBER, 'Not joined up yet']] : [])] };
  }

  // All your team's stops: which join up with your nests, which are in separate stretches, and what state they're in. Only the routes: never what's near them.
  function routes(p) {
    const net = g.network(p), mine = g.teamColor(p.team), stops = net.stops, n = { on: 0, off: 0, out: 0, soon: 0, far: 0 };
    const away = new Map(stops.map((s) => [s.id, distance(s, g.here())])), pins = [];
    for (const s of stops) {
      s.soon = s.fades != null && s.fades < ROUTE_SOON; if (s.soon) n.soon++;
      if (s.out) n.out++; else if (s.on) n.on++; else n.off++;
    }
    // A very big network: every line is drawn, but only the stops nearest you, and any that need something, get a pin.
    const show = stops.length <= ROUTE_PINS ? stops : [...stops].sort((a, b) => (b.out || b.soon) - (a.out || a.soon) || away.get(a.id) - away.get(b.id)).slice(0, ROUTE_PINS);
    const edge = Math.max(FAR, ...stops.filter((s) => s.on).map((s) => away.get(s.id))), small = edge > FAR || stops.length > 40; // seen from far off, small pins leave the lines in view
    for (const s of show) {
      const off = !s.on && away.get(s.id) > edge; if (off) n.far++;
      pins.push(spin(s, s.kind === 'secret' ? '💎' : g.structIcon[s.kind], { key: 'stop:' + s.id, color: s.out ? RED : s.soon ? AMBER : s.on ? mine : GREY, faint: !s.on && !s.out, fill: s.out || s.soon, tag: s.out ? 'Out' : s.soon ? `${Math.max(1, Math.ceil(s.fades / 86400e3))}d` : '', size: small ? (s.out || s.soon ? 24 : 20) : 0, off, pick: ['stop', s.id],
        label: `${s.kind === 'tree' ? 'Great tree' : s.kind === 'secret' ? 'Secret waystation' : 'Waystation'}, ${s.out ? 'knocked out' : s.on ? 'joined to your nests' : 'not joined to your nests'}` }));
    }
    const lines = net.links.map((l) => ({ color: l.down ? RED : l.on ? mine : GREY, dash: l.down || !l.on, pts: [[l.a.lng, l.a.lat], [l.b.lng, l.b.lat]] }));
    // How many separate stretches the ones you're not joined to make up.
    const group = new Map(stops.filter((s) => !s.on && !s.out).map((s) => [s.id, s.id])), root = (id) => { while (group.get(id) !== id) id = group.get(id); return id; };
    for (const l of net.links) if (group.has(l.a.id) && group.has(l.b.id)) group.set(root(l.a.id), root(l.b.id));
    const apart = new Set([...group.keys()].map(root)).size;
    const bits = [n.off ? `${plural(n.off, "isn't", "aren't")} joined to your nests yet${n.off > 1 && apart > 1 ? ` (${apart} separate stretches)` : ''}` : '', n.out ? `${plural(n.out, 'is', 'are')} knocked out` : '', n.soon ? `${plural(n.soon, 'fades', 'fade')} soon unless birds rest there` : ''].filter(Boolean);
    const note = !stops.length ? "<b>Your team has no waystations yet.</b> Build one, and your team's birds can fly further."
      : `<b>${n.on ? `Your nests are joined to ${plural(n.on, 'stop')}.</b> Your birds can fly the whole way along ${n.on === 1 ? 'it' : 'them'}, however far.<b>` : "None of your team's stops join up with your nests yet."}</b>${bits.length ? ` ${bits.join(', ')}.` : ''}${n.far ? ` ${plural(n.far, 'is', 'are')} further away: drag the map to see.` : ''}`;
    return { note, pins, lines, wide: true, btn: g.lockedAt('waystation') ? null : { label: 'Plan a waystation', do: 'kind-waystation' },
      key: [[mine, 'Joined to your nests'], ...(n.off ? [[GREY, 'Not joined yet']] : []), ...(n.out ? [[RED, 'Knocked out']] : []), ...(n.soon ? [[AMBER, 'Fading soon']] : [])] };
  }

  // The Pigeon King event, to find your way round it: him, his guards, every mob and the Roost, with street names and nothing
  // else. On foot, the mobs are numbered in a good order to walk them, starting with the nearest.
  function king(p) {
    const e = g.kingMap(p); if (!e) return { note: 'The Pigeon King has gone.', pins: [] };
    const { k, foes, done, here, wave, cages, next } = e, look = (m) => (m.boss ? RED : m.guard ? '#9a7410' : m.sort === 'fast' ? BLUE : m.sort ? '#2f3b4a' : '#6b7a8d');
    const order = [], left = here ? foes.filter((m) => !m.guard) : []; let at = here, walk = 0;
    while (left.length) { const next = left.reduce((a, b) => (distance(at, b) < distance(at, a) ? b : a)); walk += distance(at, next); order.push(next); left.splice(left.indexOf(next), 1); at = next; }
    // Then turn round any stretch that makes the walk shorter, so it doesn't cross back over itself. The nearest stays first.
    for (let go = true, n = 0; go && n < 20; n++) {
      go = false;
      for (let i = 1; i < order.length - 1; i++) for (let j = i + 1; j < order.length; j++) {
        const a = order[i - 1], z = order[j + 1], save = distance(a, order[i]) + (z ? distance(order[j], z) : 0) - distance(a, order[j]) - (z ? distance(order[i], z) : 0);
        if (save > 1) { order.splice(i, j - i + 1, ...order.slice(i, j + 1).reverse()); walk -= save; go = true; }
      }
    }
    const pins = [spin(k, '', { key: 'struct:' + k.id, svg: g.nestSvg, color: '#7c3aed', fill: true, size: 32, tag: 'Roost', pick: ['struct', k.id], label: 'Rebel Roost' })];
    for (const m of done) pins.push({ key: `struct:mob:${k.id}:${m.id}`, lat: m.lat, lng: m.lng, svg: '✓', color: GREEN, size: 24, pick: ['zoom'], label: `${m.name}, beaten` });
    for (const m of foes) {
      const no = order.indexOf(m) + 1, svg = m.boss ? '👑' : m.guard ? '🛡️' : no ? `<i class="ev-no">${no}</i>` : g.pigeonSvg;
      pins.push({ key: `struct:mob:${k.id}:${m.id}`, lat: m.lat, lng: m.lng, svg, color: look(m), solid: !!no && !m.boss, square: !!m.guard, size: m.boss ? 46 : 34, hot: m.boss || no === 1, tag: m.boss ? `${no ? `${no} · ` : ''}${Math.ceil(m.left)}` : m.left, pick: ['struct', `mob:${k.id}:${m.id}`], label: `${m.boss ? 'The Pigeon King' : m.guard ? 'Royal Guards' : 'Pigeon mob'} at ${m.name}, ${Math.ceil(m.left)} left` });
    }
    for (const f of e.sky) pins.push({ key: `struct:sky:${k.id}:${f.id}`, lat: f.lat, lng: f.lng, svg: '🕊️', color: f.kind === 'treasure' ? '#b7791f' : '#2f6fb3', size: 30, hot: f.here, tag: f.left, pick: ['struct', `sky:${k.id}:${f.id}`], label: `Flock over ${f.name}, ${f.left} pigeons` });
    for (const x of e.drops) pins.push({ key: `drop:${k.id}:${x.id}`, lat: x.lat, lng: x.lng, svg: '🎁', color: '#b7791f', size: 28, pick: ['zoom'], label: 'Loot from the sky' });
    for (const c of cages) pins.push({ key: `struct:mob:${k.id}:${c.id}`, lat: c.lat, lng: c.lng, svg: '🗝️', color: '#b7791f', size: 28, pick: ['struct', `mob:${k.id}:${c.id}`], label: `Caged birds at ${c.name}` });
    for (const m of next) pins.push({ key: `next:${k.id}:${m.id}`, lat: m.lat, lng: m.lng, svg: m.guard ? '🛡️' : '?', color: AMBER, size: 26, pick: ['zoom'], label: `The next wave will land at ${m.name}` });
    const pts = here ? [here, ...order] : [], n = (f) => foes.filter(f).length, mobs = n((m) => !m.guard && !m.boss), one = order[0], close = one && distance(here, one) <= e.reach;
    const what = [n((m) => m.boss) ? 'The Pigeon King is here' : '', mobs ? `${plural(mobs, 'mob')} left` : '', n((m) => m.guard) ? `${plural(n((m) => m.guard), 'group')} of Royal Guards` : '', e.sky.length ? `${plural(e.sky.length, 'flock')} in the sky` : ''].filter(Boolean).join(' · ');
    const note = !foes.length ? `<b>${done.length ? 'All clear for now.' : 'No pigeons yet.'}</b>${e.sky.length ? ` ${plural(e.sky.length, 'flock')} in the sky to fight.` : ''}${wave ? ` ${wave}.` : ''}`
      : `<b>${what}.</b> ${one ? `${close ? `You're at number 1, ${g.esc(one.boss ? 'the Pigeon King' : one.name)}.` : `Nearest: ${g.esc(one.boss ? 'the Pigeon King' : one.name)}, ${g.metres(distance(here, one))} ${g.dirTo(here, one)}.`}${order.length > 1 ? ` All of them: at least ${g.metres(walk)} on foot.` : ''}` : 'Tap one to attack it.'}`;
    return { note, pins, names: true, clear: true, frame: `${k.id} ${e.stage} ${foes.filter((m) => m.boss).map((m) => `${m.lat},${m.lng}`)}`, air: true, wide: true, away: !here, areas: [{ ring: g.circle(k, e.truce), color: '#8b5cf6', op: 0.09 }],
      lines: pts.slice(1).map((b, i) => ({ color: i ? '#a08bd8' : '#6d3fd0', dash: i > 0, pts: [[pts[i].lng, pts[i].lat], [b.lng, b.lat]] })),
      btn: one ? { label: close ? 'Fight' : 'Walk to 1', do: `king-${close ? 'fight' : 'walk'}:${one.id}` } : here ? null : { label: 'See it in 3D', do: 'king-visit' },
      key: [...(n((m) => m.boss) ? [[RED, 'The King']] : []), ...(n((m) => m.guard) ? [['#9a7410', 'Royal Guards']] : []), ...(n((m) => !m.guard && !m.boss && !m.sort) ? [['#6b7a8d', 'Pigeons']] : []), ...(n((m) => m.sort === 'fast') ? [[BLUE, 'Speedy']] : []), ...(n((m) => m.sort === 'armour') ? [['#2f3b4a', 'Armoured']] : []), ...(e.sky.length ? [['#2f6fb3', 'In the sky']] : []), ...(cages.length ? [['#b7791f', 'Caged birds']] : []), ...(next.length ? [[AMBER, 'Next wave lands']] : []), ['#8b5cf6', 'Truce']] };
  }

  const all = { king, routes, tags, danger, targets, convoys, plan, badges, links, earnings, team, history };
  return {
    view: (id, p) => all[id]?.(p) || null,
    // The little numbers on the buttons: only things that need you.
    counts: (p) => ({
      king: g.kingMap(p)?.foes.length || 0,
      danger: new Set(g.ratedAttacks(p, g.incoming()).filter((x) => x.odds.level !== 'hold').map((x) => x.a.id)).size,
      convoys: g.myStashes(p).filter((x) => x.full && !x.busy).length,
      team: helpCalls(p).filter((c) => g.helpOption(p, c)).length,
    }),
  };
}
