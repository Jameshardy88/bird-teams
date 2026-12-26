// Your lead bird: one named bird that can go in front on an expedition, one trip at a time. It isn't one of your ordinary
// birds, so it takes no room, never fights and is never lost. It learns from every trip and picks up skills, which
// only help on trips it leads. Kept in p.lead: { name, xp, skills: { id: rank } }.
export const NAME_MAX = 14;
export const TOP = 10;
const XP_AT = [0, 25, 70, 140, 240, 380, 560, 800, 1100, 1500]; // experience needed for each level. A good trip gives 1 an hour
export const RANKS = 3; // how far each skill goes. Nine points by level 10, for fifteen places, so you have to choose
export const HELPS = 0.02; // any lead bird, even a new one, makes a trip this much likelier to go well
export const FORGET = { gold: 30 }; // what it costs to pick the skills again
export const SKILLS = [
  { id: 'path', name: 'Pathfinder', says: 'home 4% sooner', quick: 0.04 },
  { id: 'calm', name: 'Steady nerves', says: '2 points likelier to go well', chance: 0.02 },
  { id: 'gold', name: 'Haggler', says: '8% more gold', gold: 0.08 },
  { id: 'load', name: 'Clever packer', says: '8% more supplies', load: 0.08 },
  { id: 'find', name: 'Sharp eyes', says: '10% likelier to find a keepsake', find: 0.1 },
];
export const cleanName = (s) => String(s || '').replace(/[<>&"'`]/g, '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
export const leadLevel = (l) => XP_AT.filter((x) => (l?.xp || 0) >= x).length;
// How far to the next level: { at, from, need } or null at the top.
export function leadNext(l) { const L = leadLevel(l); return L >= TOP ? null : { from: XP_AT[L - 1], need: XP_AT[L], at: l?.xp || 0 }; }
export const rankOf = (l, id) => l?.skills?.[id] || 0;
export const pointsLeft = (l) => (l ? leadLevel(l) - 1 - SKILLS.reduce((a, s) => a + rankOf(l, s.id), 0) : 0);
export function learn(l, id) {
  if (!SKILLS.some((s) => s.id === id) || pointsLeft(l) < 1 || rankOf(l, id) >= RANKS) return false;
  l.skills = { ...l.skills, [id]: rankOf(l, id) + 1 }; return true;
}
// It can only be in one place at a time.
export const leadAway = (p) => (p.expeditions || []).find((e) => e.lead) || null;
export const leadHome = (p) => !!p.lead && !leadAway(p);
// What leading does for a trip, from its skills.
export function leadHelp(l) {
  const sum = (k) => SKILLS.reduce((a, s) => a + (s[k] || 0) * rankOf(l, s.id), 0);
  return l ? { chance: HELPS + sum('chance'), quick: sum('quick'), gold: sum('gold'), load: sum('load'), find: sum('find') } : { chance: 0, quick: 0, gold: 0, load: 0, find: 0 };
}
export const xpFor = (hours, how) => Math.round(hours * { great: 1.5, good: 1, rough: 0.6, disaster: 0.6 }[how]);
