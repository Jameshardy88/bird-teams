// What opens when. This one list decides which features a player has: change a level or the order here.
//
// The main rule: one new thing at a time. A feature opens once you've reached its level AND you've tried the last one that
// opened, or put it aside (or a new day has come, so nobody gets stuck). No more than PACE.perDay open in a day, however
// fast you level up. The rest wait their turn, in this order.
//
// Kept in your save as p.unl: { open: { id: when }, tried: { id: when }, day, n } (n: how many opened on that day).
export const PACE = { perDay: 2, gapMins: 15 };

// keys: the parts of the game it switches on (what lockedAt() is asked about). name: as it reads in the middle of a sentence.
// say: one plain sentence for its card. where: how to find it. was: the level it opened at before this list, for older players.
export const FEATURES = [
  { id: 'daily', level: 2, was: 1, keys: ['daily'], icon: '📖', name: 'daily challenges', say: 'Three small goals a day, each with a reward.', where: 'Open the menu, then the Journal.' },
  { id: 'table', level: 3, was: 1, keys: ['table'], icon: '🌾', name: 'bird tables', say: 'Put one down and you find 3 times as many feathers and supplies nearby for 3 hours.', where: 'Open the menu, then Build.' },
  { id: 'banner', level: 4, was: 2, keys: ['banner'], icon: '🚩', name: 'territory banners', say: "A banner pushes your team's ground outwards for 3 days.", where: 'Open the menu, then Build.' },
  { id: 'lookout', level: 5, was: 4, keys: ['lookout', 'scouts'], icon: '🔭', name: 'the Lookout Tower and scouts', say: 'See further round your nest, and send scouts to look at faraway places.', where: 'Go to your nest and tap the Lookout Tower.' },
  { id: 'waystation', level: 6, was: 5, keys: ['waystation'], icon: '🛖', name: 'waystations', say: 'Rest stops that let your birds fly further.', where: 'Open the menu, then Build.' },
  { id: 'tower', level: 7, was: 3, keys: ['tower'], icon: '🗼', name: 'watchtowers', say: 'Birds in a watchtower attack enemy birds that fly past.', where: 'Open the menu, then Build.' },
  { id: 'nest2', level: 8, was: 5, keys: ['nest2'], icon: '🪺', name: 'a second nest', say: 'Build another home for your birds, at least 3 miles from your first.', where: 'Open the menu, then Build.' },
  { id: 'signal', level: 9, was: 8, keys: ['signal'], icon: '🧭', name: 'expeditions', say: 'Send a flock to faraway countries to bring back supplies and keepsakes.', where: 'Go to your nest and tap the Migration Tree.' },
  { id: 'tree', level: 10, was: 8, keys: ['tree'], icon: '🌳', name: 'great trees', say: 'Plant a huge tree in a park and grow it with your team.', where: 'Walk into a park and look for a glowing seed spot.' },
  { id: 'ambush', level: 11, was: 6, keys: ['ambush'], icon: '🌩', name: 'ambushes', say: 'Hide a flock in the clouds to surprise enemy birds that fly past.', where: 'Go to your nest and tap the Lookout Tower.' },
  { id: 'post', level: 12, was: 6, keys: ['post'], icon: '🔭', name: 'lookout posts', say: 'Build one anywhere, then look around that spot whenever you like.', where: 'Open the menu, then Build.' },
  { id: 'fire', level: 13, was: 7, keys: ['fire'], icon: '🔥', name: 'signal fires', say: 'Plan an attack where your whole team lands at the same moment.', where: 'Open the menu, then Build.' },
  { id: 'rookery', level: 14, was: 10, keys: ['rookery', 'scout'], icon: '🪶', name: 'rookeries and scouting towers', say: "A rookery is a hidden base for a big team attack. A scouting tower helps you find other teams' rookeries.", where: 'Open the menu, then Build.' },
  { id: 'secret', level: 15, was: 10, keys: ['secret'], icon: '💎', name: 'secret waystations', say: "Your own hidden rest stop. It lasts for good and can't be attacked.", where: 'Open the menu, then Build.' },
];
export const featureOf = (key) => FEATURES.find((f) => f.keys.includes(key)) || null;
export const levelFor = (key) => featureOf(key)?.level || 1;

// A brand new player's record: nothing open yet.
export const freshUnlocks = () => ({ open: {}, tried: {}, day: null, n: 0 });
// Your record. Anyone who was already playing before this list keeps everything they could use then.
export function unlocksOf(p, level) {
  if (!p.unl) { p.unl = freshUnlocks(); for (const f of FEATURES) if (level >= f.was) p.unl.open[f.id] = 1; }
  p.unl.open ||= {}; p.unl.tried ||= {};
  return p.unl;
}
export const isOpen = (p, f, level) => !!unlocksOf(p, level).open[f.id];
export const nextFeature = (p, level) => FEATURES.find((f) => !isOpen(p, f, level)) || null;

// The feature that should open now, or null. day: today's date, like 2026-12-20.
export function dueFeature(p, level, t, day) {
  const u = unlocksOf(p, level), f = nextFeature(p, level);
  if (!f || level < f.level) return null;
  if (u.day !== day) return f; // a new day: the last one has had its chance
  if (u.n >= PACE.perDay) return null;
  const last = Object.entries(u.open).sort((a, b) => b[1] - a[1])[0];
  return u.tried[last[0]] && t - last[1] >= PACE.gapMins * 60e3 ? f : null;
}
export function openFeature(p, f, level, t, day) {
  const u = unlocksOf(p, level);
  if (u.day !== day) { u.day = day; u.n = 0; }
  u.open[f.id] = t; u.n++;
}
// Used it for the first time, or put it aside for later: either way, the next one may come. True if that's news.
export function markTried(p, id, level, t) {
  const u = unlocksOf(p, level); if (!u.open[id] || u.tried[id]) return false;
  u.tried[id] = t; return true;
}
// Why something is still locked, for its card.
export function lockText(key, level) {
  const f = featureOf(key);
  return f && level < f.level ? `Unlocks at level ${f.level}` : 'Coming soon. New things open one at a time';
}
