// The weekly contest's page, its button in the Journal, and keeping everyone's scores up to date. The rules are in contest.js.
import { TEAMS } from './rules.js?v=327';
import { weekOf, weekEnds } from './events.js?v=327';
import { rewardAt } from './daily.js?v=327';
import { SCORES, HOLD, BEST, WIN_MIN, TIERS, WIN, conNow, areaAt, areasIn, setAreas, areaShape, pointsAt, standing, bestOf, earned, endOf, score, holding, recordOf, sentKey } from './contest.js?v=327';
const nth = (n) => ['', '1st', '2nd', '3rd', '4th'][n], FRESH = 60e3, s_ = (n) => (n === 1 ? '' : 's');

// g: what it needs from the game: me(), now(), level(p), store(), here() where you are, held(p) outposts with your birds in, ready() all of them known,
// show() the page being looked at or null, redraw(), pop(), log(), save(), give(rewards), text(rewards), left(ms), esc(), emblem(team, size), npcTag(id), hidden(p) too new for contests, open(area)
export function makeContest(g) {
  const got = new Map(), sending = new Map(); let loading = null, retry = 0, checked = 0, telling = false, tried = 0;
  const loadAreas = () => { if (areasIn() || loading || Date.now() < retry) return; loading = fetch('places/areas.json?r=1').then((r) => { if (!r.ok) throw r.status; return r.json(); }).then((l) => { setAreas(l); hold(); g.redraw(); }).catch(() => { retry = Date.now() + 30e3; }).finally(() => { loading = null; }); };
  // Everyone's records for an area and week: kept for a minute, or for good once the week is over. Undefined until they're here.
  function recs(id, w) {
    if (!g.store().shared) return {};
    const key = `${id}-${w}`, x = got.get(key) || {}, over = g.now() > endOf(w) + 60e3;
    if (!x.busy && !(x.at && (over ? x.over : Date.now() - x.at < FRESH)) && Date.now() > (x.wait || 0)) {
      x.busy = true; got.set(key, x);
      g.store().contestRecs(id, w).then((v) => { x.recs = v; x.at = Date.now(); x.over = over; }).catch(() => { x.wait = Date.now() + 15e3; }).finally(() => { x.busy = false; if (g.show()) g.redraw(); });
    }
    return x.recs;
  }
  function stand(p, k, a) {
    const now_ = recs(a.id, k.w), was = recs(a.id, k.w - 1); if (!now_ || !was) return null; const solo = !g.store().shared;
    return standing({ ...a, w: k.w, recs: now_, before: solo && p.conWas?.w === k.w - 1 && p.conWas.at[a.id] ? { [p.id]: recordOf(p, { ...p.conWas.at[a.id], t: p.conWas.at[a.id].t }) } : was, p, mine: k.at[a.id], t: g.now() });
  }
  function add(kind, at, key) { const p = g.me(); if (!p || !at) return 0; loadAreas(); const n = score(p, kind, at, key, g.now()); if (n) post(p); return n; }
  function hold() { const p = g.me(); if (!p || !areasIn() || !g.ready()) return; holding(p, g.held(p), g.now()); post(p); }
  // Your records go up when something changes. sent says what the shared world has.
  function post(p) {
    const k = conNow(p, g.now()), st = g.store(); if (!st.shared) return;
    for (const [id, a] of Object.entries(k.at)) { if (!a.p && !a.r) continue; const r = recordOf(p, a), key = sentKey(r); if (a.sent === key || sending.get(id) === key) continue; sending.set(id, key); st.postContest(id, k.w, r).then(() => { a.sent = key; }).catch(() => {}).finally(() => { if (sending.get(id) === key) sending.delete(id); }); }
  }
  // Last week's result: one message when it's in, then it waits on the page until you collect it.
  function result(p) {
    const k = p.conWas; if (!k || k.got || g.now() < endOf(k.w) + 60e3) return null; const best = bestOf(k, endOf(k.w)), stands = {};
    for (const a of best) { const s = stand(p, k, a); if (!s) return null; stands[a.id] = s; }
    return { ...earned(p, k, stands), stands, w: k.w };
  }
  function tick() {
    const p = g.me(), t = g.now(); if (!p) return; const w = p.con?.w; loadAreas(); conNow(p, t); if (w !== p.con.w) { hold(); g.save(); }
    if (Date.now() - checked > 60e3) { checked = Date.now(); hold(); }
    if (g.hidden(p) || !p.conWas || p.conWas.got || p.conWas.told || telling || Date.now() - tried < 5e3) return; tried = Date.now();
    const r = result(p); if (!r) return; p.conWas.told = 1; g.save(); if (!r.tiers && !r.won.length) { p.conWas.got = 1; return; }
    g.pop({ title: r.won.length ? `Your team won ${r.won[0].name}!` : 'Last week\'s contest is in', sub: `${r.won.length > 1 ? `And ${r.won.length - 1} more area${s_(r.won.length - 1)}. ` : ''}You scored ${r.pts} points. Tap to collect your rewards.`, icon: '🏆', tap: () => g.open() });
  }
  function collect() {
    const p = g.me(), r = p && result(p); if (!r) return; const sum = rewardAt(r.sum, g.level(p)); p.conWas.got = 1; p.conWins = (p.conWins || 0) + r.won.length;
    g.give(sum, 'Weekly contest', `${r.pts} points${r.won.length ? `, and your team won ${r.won.map((a) => a.name).join(', ')}` : ''}.`); g.log(`Last week's contest: ${r.pts} points${r.won.length ? `, and your team won ${r.won.map((a) => a.name).join(', ')}` : ''}. +${g.text(sum)}.`); g.save(); g.redraw();
  }

  // ---------- what you see ----------
  const place = (s, p) => { const me_ = s.teams.find((x) => x.team === p.team), first = s.teams[0], next = s.teams.find((x) => x.team !== p.team); return !first.score ? 'No points yet. Be the first!' : s.winners.includes(p.team) ? (s.winners.length > 1 ? 'Your team is level at the top!' : `Your team is winning by ${me_.score - next.score} point${s_(me_.score - next.score)}!`) : `Your team is ${nth(s.place)}, ${first.score - me_.score} point${s_(first.score - me_.score)} behind the ${TEAMS[first.team].name}s.`; };
  function card(p) {
    if (g.hidden(p)) return ''; loadAreas(); const at = g.here(p), a = areasIn() && at && areaAt(at.lat, at.lng), s = a && stand(p, conNow(p, g.now()), a), r = result(p);
    return `<button class="def-link" data-act="con-open"><span class="ui-ic">🏆</span><span><b>Weekly contest${a && !a.plain ? `: ${g.esc(a.name)}` : ''}</b><small>${r ? 'Last week\'s rewards are ready to collect!' : s ? place(s, p) : 'Finding out the scores…'}</small></span><i>›</i></button>`;
  }
  function map(a, at) {
    const { edge, next } = areaShape(a), R = Math.max(...edge.map((q) => Math.hypot(...q))) * 1.32, X = (x) => (60 + (x / R) * 56).toFixed(1), Y = (y) => (60 - (y / R) * 56).toFixed(1), kx = 111320 * Math.cos((a.lat * Math.PI) / 180), me_ = at && [(at.lng - a.lng) * kx, (at.lat - a.lat) * 111320];
    return `<svg class="con-map" viewBox="0 0 120 120" role="img" aria-label="Map of the ${g.esc(a.name)} area"><rect width="120" height="120" rx="12" fill="#cfe0a8"/><polygon points="${edge.map((q) => `${X(q[0])},${Y(q[1])}`).join(' ')}" fill="#fff3cf" stroke="#8a5607" stroke-width="2.5" stroke-linejoin="round"/>
    ${next.slice(0, 5).map((b) => { const m = Math.min(1, (R * 0.86) / Math.max(...b.at.map(Math.abs))), x = X(b.at[0] * m), half = b.name.length * 1.9; return `<text x="${Math.max(half + 3, Math.min(117 - half, x))}" y="${Math.max(9, Y(b.at[1] * m))}" class="far">${g.esc(b.name)}</text>`; }).join('')}<circle cx="60" cy="60" r="2.5" fill="#4a2f1b"/><text x="60" y="54">${g.esc(a.name)}</text>${me_ && Math.hypot(...me_) < R ? `<circle cx="${X(me_[0])}" cy="${Y(me_[1])}" r="4.5" fill="#2563eb" stroke="#fff" stroke-width="2"/>` : ''}</svg>`;
  }
  const board = (s, p) => { const most = Math.max(1, s.teams[0].score); return `<ul class="con-teams">${s.teams.map((x) => `<li class="${x.team === p.team ? 'mine' : ''}" style="--c:${TEAMS[x.team].color}">${g.emblem(x.team, 26)}<span><b>${TEAMS[x.team].name}s${x.team === p.team ? ' · you' : ''}${x.boost > 1 ? ` <em>×${+x.boost.toFixed(2)} boost</em>` : ''}</b><i><u style="width:${Math.round((x.score / most) * 100)}%"></u></i></span><strong>${s.winners.includes(x.team) ? '👑 ' : ''}${x.score}</strong></li>`).join('')}</ul>`; };
  function sheet(pick) {
    const p = g.me(), t = g.now(), k = conNow(p, t), at = g.here(p), head = `<div class="head" style="--c:${TEAMS[p.team].color}"><h2>Weekly contest</h2><p>${g.left(weekEnds(t) - t)} left</p></div>`;
    if (!areasIn()) { loadAreas(); return `${head}<p class="note">Finding your local area…</p>`; }
    const here = at && areaAt(at.lat, at.lng), mine = Object.keys(k.at).map((id) => ({ id, ...k.at[id], pts: pointsAt(k, id, t) })).filter((a) => a.pts > 0 || a.o).sort((a, b) => b.pts - a.pts), list = [...(here ? [{ ...here, pts: pointsAt(k, here.id, t) }] : []), ...mine.filter((a) => a.id !== here?.id)].slice(0, 8);
    const a = list.find((x) => x.id === pick) || list[0]; if (!a) return `${head}<p class="note">Waiting for your location.</p>`;
    const s = stand(p, k, a), rec = k.at[a.id], best = bestOf(k, t), pts = best.reduce((n, x) => n + x.pts, 0), L = g.level(p), next = TIERS.find((x) => pts < x.at), r = result(p), inBest = best.some((x) => x.id === a.id), full = (x) => rec && (rec.n[x] || 0) >= SCORES[x].most, had = (x) => rec?.n[x] || 0;
    const old = r ? `<section class="con-old"><h3>Last week</h3>${r.best.map((b) => { const z = r.stands[b.id], won = r.won.some((q) => q.id === b.id); return `<p><b>${g.esc(b.name)}</b> ${z.winners.includes(p.team) ? `👑 Your team won!${won ? '' : ` You needed ${WIN_MIN} points to share it.`}` : `The ${TEAMS[z.winners[0]]?.name || ''}s won. Your team came ${nth(z.place)}.`} You scored ${b.pts}.</p>`; }).join('')}<button class="go" data-act="con-collect">🏆 Collect<small>${g.text(rewardAt(r.sum, L))}</small></button></section>` : '';
    return `${head}${old}${list.length > 1 ? `<nav class="con-areas">${list.map((x) => `<button class="${x.id === a.id ? 'on' : ''}" data-act="con-area" data-id="${x.id}" ${x.id === a.id ? 'aria-current="true"' : ''}>${x.id === here?.id ? '📍 ' : ''}${g.esc(x.name)}<small>${x.pts} pts</small></button>`).join('')}</nav>` : ''}
    <section class="con-top">${map(a, at)}<div><h3>${g.esc(a.name)}</h3><p>${a.id === here?.id ? 'You\'re here now. ' : ''}${s ? place(s, p) : 'Finding out the scores…'}</p></div></section>${s ? board(s, p) : ''}
    ${s?.who.length ? `<details class="con-who"><summary>Who's scoring here</summary><ol>${s.who.slice(0, 12).map((x) => `<li class="${x.me ? 'mine' : ''}">${g.emblem(x.team, 18)}<span>${x.me ? 'You' : g.esc(x.name) + g.npcTag(x.id)}</span><b>${x.pts}</b></li>`).join('')}</ol></details>` : ''}
    <h3>Your rewards</h3><p class="con-sum"><b>${pts} point${s_(pts)}</b> from your best ${BEST} areas${inBest || !a.pts ? '' : `. ${g.esc(a.name)} isn't one of them yet`}.</p>
    <ol class="con-tiers">${TIERS.map((x) => `<li class="${pts >= x.at ? 'on' : x === next ? 'next' : ''}"><b>${pts >= x.at ? '✓' : x.at}</b><small>${g.text(rewardAt(x.r, L))}</small></li>`).join('')}</ol>
    <p class="note">${next ? `${next.at - pts} more for the next one.` : 'You\'ve earned them all!'} If your team wins an area where you scored ${WIN_MIN} or more, you get ${g.text(rewardAt(WIN, L))} extra. Collect on Monday.</p>
    <h3>How to score in ${g.esc(a.name)}</h3><ul class="con-ways"><li><i>🐦</i><span><b>Hold outposts</b><small>${rec?.o ? `You hold ${rec.o}. ` : ''}Up to ${HOLD.most} count, even while you're away.</small></span><b>${HOLD.day} a day each</b></li>
    ${Object.entries(SCORES).sort((x, y) => y[1].pts - x[1].pts).map(([q, x]) => `<li class="${full(q) ? 'full' : ''}"><i>${x.icon}</i><span><b>${x.name}</b><small>${full(q) ? 'That\'s all that count this week.' : `${had(q)} of ${x.most} this week${x.once ? ', each place once' : ''}`}</small></span><b>${x.pts}</b></li>`).join('')}</ul>
    <p class="note">Every town has its own contest, and you score wherever you play. Teams with fewer players last week get a boost. A new contest starts every Monday.</p>`;
  }
  return { add, hold, tick, card, sheet, collect, ready: (p) => !!result(p), paths: (p, uid) => [p.con, p.conWas].filter(Boolean).flatMap((k) => Object.keys(k.at).map((id) => `cells/con-${id}-${k.w}/s/${uid}`)), week: () => weekOf(g.now()) };
}
