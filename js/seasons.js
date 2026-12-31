// Seasons: 8 weeks with a theme, a track of rewards and a few artifacts of their own. Only extra: nobody's nests, outposts or birds change.
// To add the next one, put it in SEASONS with a start on a Monday, then make its artifacts (artmodels.js), decorations (artdecor.js) and hat
// (tools/keepergear.py). Points: every weekly contest point you score, in any town, and CHALLENGE for each daily challenge you finish.
// Yours: p.season = { id, ch: challenges finished, got: steps collected, told: steps you've been told about }. Contest points come from p.con
// and p.conPast (contest.js), so there's only one count of them.
import { weekOf } from './events.js?v=332';

const WEEK = 7 * 86400e3;
export const CHALLENGE = 5;
export const FIND = 1 / 6; // of the artifacts you find during a season, how many are the season's own
export const SEASONS = [
  { id: 'frost', name: 'The Long Frost', text: 'Ponds are frozen, breath hangs in the air, and something is glittering in the snow.', icon: '❄️', start: Date.UTC(2027, 0, 4), weeks: 8,
    // Its artifacts, easiest first. tiers: which rarity each counts as (artifacts.js). odds: out of 100 of the season's finds.
    set: { id: 'frost', name: 'The Long Frost', color: '#3d8fc4', where: 'any real place, but only while the season lasts', tiers: [0, 2, 4], odds: [60, 30, 10],
      items: [['snowdrop', 'Snowdrop'], ['snowglobe', 'Snow globe'], ['frostheart', 'Frozen heart']], title: 'Frostkeeper', prize: { kind: 'decor', id: 'snowowl', name: 'Snow owl' } },
    // r: grows with your level. art: one of the season's artifacts. item: yours for good.
    steps: [
      { at: 100, r: { gold: 30, feathers: 10 } }, { at: 250, r: { gold: 40, feathers: 15 } }, { at: 450, r: { diamonds: 3 } },
      { at: 700, item: { kind: 'decor', id: 'icelantern', name: 'Ice lantern' } }, { at: 1000, art: 1 }, { at: 1300, r: { gold: 60 }, token: 1 },
      { at: 1650, r: { diamonds: 5 } }, { at: 2000, item: { kind: 'hat', id: 'bobble', name: 'Bobble hat' }, title: 'Winter Champion' },
    ] },
];
export const endOf = (s) => s.start + s.weeks * WEEK;
export const seasonById = (id) => SEASONS.find((s) => s.id === id);
export const seasonAt = (t) => SEASONS.find((s) => t >= s.start && t < endOf(s)) || null;
export const seasonNext = (t) => SEASONS.find((s) => t < s.start && s.start - t < WEEK) || null; // shown for the week before it starts
// Everything a season's track gives to keep, as sources of prizes for artifacts.js. id: also what's noted in p.artDone.
export const TRACK_PRIZES = SEASONS.flatMap((s) => s.steps.flatMap((x, i) => (x.item ? [{ id: `${s.id}-${i}`, name: s.name, needs: [], track: i + 1, title: x.title, prize: x.item }] : [])));

// nowPts: your contest points so far this week (contest.js).
export function pointsIn(p, s, nowPts, t) {
  const from = weekOf(s.start), to = from + s.weeks; let n = p.season?.id === s.id ? (p.season.ch || 0) * CHALLENGE : 0;
  for (const [w, x] of Object.entries(p.conPast || {})) if (+w >= from && +w < to) n += x;
  const w = weekOf(t); return n + (w >= from && w < to ? nowPts : 0);
}
export const stepsDone = (s, pts) => s.steps.filter((x) => pts >= x.at).length;
export function pickSeasonal(s, rnd) { let left = rnd * s.set.odds.reduce((a, x) => a + x, 0); for (let i = 0; i < s.set.odds.length; i++) if ((left -= s.set.odds[i]) < 0) return s.set.items[i][0]; return s.set.items[0][0]; }
