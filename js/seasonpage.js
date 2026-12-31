// The season's page, its button in the Journal, and handing over its rewards. The rules and the seasons themselves are in seasons.js.
import { SEASONS, CHALLENGE, FIND, seasonAt, seasonNext, seasonById, endOf, pointsIn, stepsDone, pickSeasonal } from './seasons.js?v=333';
import { weekTotal, conNow } from './contest.js?v=333';
import { rewardAt } from './daily.js?v=333';
import { artPic } from './artpics.js?v=333';
import { artSlot } from './artpage.js?v=333';
import { countOf, isDone } from './artifacts.js?v=333';
const s_ = (n) => (n === 1 ? '' : 's');

// g: what it needs from the game: me(), now(), level(p), hidden(p), give(rewards), text(rewards), tokens(p, n), art(p, id, why), pop(), log(), save(), redraw(), left(ms), open(), pics(p) their pictures, tokenPic
export function makeSeason(g) {
  const pts = (p, s, t) => pointsIn(p, s, weekTotal(conNow(p, t), t), t);
  // Yours for this season, starting it if it's new. An old one is finished off by tick first.
  const mine = (p, s) => (p.season?.id === s.id ? p.season : (p.season = { id: s.id, ch: 0, got: 0, told: 0 }));
  function says(x, L) { return [x.item ? x.item.name : '', x.title ? `the title ${x.title}` : '', x.art ? 'A season artifact' : '', x.r ? g.text(rewardAt(x.r, L)) : '', x.token ? '1 re-roll token' : ''].filter(Boolean).join(' and '); }
  // Hands over every step reached and not yet collected. Steps are collected in order, so got is just how many.
  function hand(p, s, upTo) {
    const m = p.season, L = g.level(p), sum = {}, t = g.now(), names = []; let arts = 0, tokens = 0;
    for (let i = m.got; i < upTo; i++) {
      const x = s.steps[i]; for (const [k, n] of Object.entries(x.r ? rewardAt(x.r, L) : {})) sum[k] = (sum[k] || 0) + n; if (x.token) tokens += x.token; if (x.art) arts += x.art;
      if (x.item) { p.got = { ...p.got, [`${x.item.kind}-${x.item.id}`]: t }; p.artDone = { ...p.artDone, [`${s.id}-${i}`]: t }; names.push(x.item.name.toLowerCase()); if (x.title) names.push(`title ${x.title}`); }
    }
    m.got = Math.max(m.got, upTo); m.told = Math.max(m.told, upTo); if (tokens) { g.tokens(p, tokens); names.push(`${tokens} re-roll token${s_(tokens)}`); }
    const what = names.length ? `You also got: ${names.join(', ')}.` : ''; if (Object.keys(sum).length) g.give(sum, s.name, what || 'From the season track.'); else if (what) g.pop({ title: s.name, sub: what, icon: s.icon, tap: () => g.open() });
    for (let i = 0; i < arts; i++) g.art(p, pickSeasonal(s, Math.random()), 'From the season\'s rewards'); g.log(`${s.name}: collected ${[Object.keys(sum).length ? g.text(sum) : '', ...names, ...(arts ? ['a season artifact'] : [])].filter(Boolean).join(', ')}.`);
  }
  function tick() {
    const p = g.me(), t = g.now(); if (!p || g.hidden(p)) return; conNow(p, t); const s = seasonAt(t), old = p.season && p.season.id !== s?.id ? seasonById(p.season.id) : null;
    if (old) { // it's over: anything left on the track is yours
      const n = pts(p, old, t), done = stepsDone(old, n), left = done - p.season.got; if (left > 0) hand(p, old, done); p.season = null;
      g.pop({ title: `${old.name} is over`, sub: `You reached step ${done} of ${old.steps.length} with ${n} points.${left > 0 ? ' Here\'s what you hadn\'t collected.' : ''}`, icon: old.icon }); g.save();
    } else if (p.season && !s) p.season = null;
    if (!s) return; const m = mine(p, s), done = stepsDone(s, pts(p, s, t));
    if (!m.hello) { m.hello = 1; g.pop({ title: `${s.name} has begun!`, sub: `${s.weeks} weeks of season rewards and artifacts. Tap to see them.`, icon: s.icon, tap: () => g.open() }); g.save(); }
    if (done > m.told) { m.told = done; g.pop({ title: `Season step ${done} reached!`, sub: `${says(s.steps[done - 1], g.level(p)).replace(/<[^>]*>/g, '')}. Tap to collect.`, icon: s.icon, tap: () => g.open() }); g.save(); }
  }
  function collect() { const p = g.me(), t = g.now(), s = seasonAt(t); if (!p || !s) return; const m = mine(p, s), done = stepsDone(s, pts(p, s, t)); if (done <= m.got) return; hand(p, s, done); g.save(); g.redraw(); }
  const challenge = () => { const p = g.me(), s = seasonAt(g.now()); if (p && s && !g.hidden(p)) mine(p, s).ch++; };

  function card(p) {
    const t = g.now(), s = seasonAt(t) || seasonNext(t); if (!s || g.hidden(p)) return ''; const on = t >= s.start, n = on ? pts(p, s, t) : 0, done = stepsDone(s, n), due = on ? done - (p.season?.id === s.id ? p.season.got : 0) : 0;
    return `<button class="def-link" data-act="sea-open"><span class="ui-ic">${s.icon}</span><span><b>${s.name}</b><small>${!on ? `A new season starts in ${g.left(s.start - t)}` : due > 0 ? `${due} season reward${s_(due)} to collect!` : done < s.steps.length ? `Step ${done} of ${s.steps.length} · ${s.steps[done].at - n} points to the next` : 'You\'ve finished the track!'}</small></span><i>›</i></button>`;
  }
  function sheet() {
    const p = g.me(), t = g.now(), s = seasonAt(t) || seasonNext(t); if (!s) return '<div class="head"><h2>Seasons</h2></div><p class="note">There\'s no season on just now. Look out for the next one.</p>';
    const on = t >= s.start, n = on ? pts(p, s, t) : 0, done = stepsDone(s, n), got = on && p.season?.id === s.id ? p.season.got : 0, L = g.level(p), pic = g.pics(p), next = s.steps[done], from = done ? s.steps[done - 1].at : 0, c = s.set.color;
    const show = (x) => (x.item ? (pic(x.item) ? `<img src="${pic(x.item)}" alt="">` : '🎁') : x.art ? artPic(s.set.items[1][0], 44) : x.token ? g.tokenPic : x.r.diamonds ? '💎' : x.r.feathers ? '🪶' : '🪙');
    return `<div class="head" style="--c:${c}"><h2>${s.name}</h2><p>${on ? `${g.left(endOf(s) - t)} left` : `Starts in ${g.left(s.start - t)}`}</p></div>
    <section class="sea-top" style="--c:${c}"><p>${s.text}</p><b>${on ? `${n} season point${s_(n)}` : `${s.weeks} weeks, ${s.steps.length} rewards, ${s.set.items.length} new artifacts`}</b>${on ? `<span class="pbar"><i style="width:${next ? Math.round(((n - from) / (next.at - from)) * 100) : 100}%"></i></span><small>${next ? `${next.at - n} more for step ${done + 1}` : 'You\'ve finished the track. Well done!'}</small>` : ''}</section>
    ${done > got ? `<button class="go" data-act="sea-collect">🎁 Collect ${done - got} reward${s_(done - got)}</button>` : ''}
    <ol class="sea-track" style="--c:${c}">${s.steps.map((x, i) => `<li class="${i < got ? 'got' : i < done ? 'due' : i === done && on ? 'next' : ''}"><i>${i < got ? '✓' : i + 1}</i><span class="sea-pic">${show(x)}</span><span><b>${says(x, L)}</b><small>${i < got ? 'Collected' : i < done ? 'Ready to collect' : `${x.at} points`}${x.item ? ` · ${x.item.kind === 'decor' ? 'for your nests' : 'to wear'}, yours for good` : ''}</small></span></li>`).join('')}</ol>
    <h3>Season artifacts</h3><p class="note">About 1 in ${Math.round(1 / FIND)} artifacts you find during the season is one of these, at any kind of place.</p><div class="art-items sea-arts">${s.set.items.map(([id]) => artSlot(p, id)).join('')}</div>
    <p class="note">${isDone(p, s.set) ? 'You earned' : 'Find all three for'} the title ${s.set.title} and the ${s.set.prize.name.toLowerCase()} for your nests. ${s.set.items.some(([id]) => !countOf(p, id)) ? 'You can\'t find them once the season ends, but you keep any you have.' : ''}</p>
    <h3>How to earn points</h3><ul class="con-ways"><li><i>🏆</i><span><b>Weekly contest</b><small>Every point you score counts, in every town.</small></span><b>1 each</b></li><li><i>✅</i><span><b>Daily challenges</b><small>Up to 3 a day.</small></span><b>${CHALLENGE} each</b></li></ul>
    <button class="def-link" data-act="con-open"><span class="ui-ic">🏆</span><span><b>Weekly contest</b><small>See how to score</small></span><i>›</i></button><p class="note">Nothing is reset when a season ends. You keep your nests, outposts, birds and everything you've earned.</p>`;
  }
  return { tick, collect, challenge, card, sheet, on: () => seasonAt(g.now()) };
}
