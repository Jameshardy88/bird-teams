// What opens when. This one list decides which features a player has: change a level or the order here.
//
// The main rule: one new thing at a time. A feature opens once you've reached its level AND you've tried the last one that
// opened, or put it aside (or a new day has come, so nobody gets stuck). No more than PACE.perDay open in a day, however
// fast you level up. The rest wait their turn, in this order.
//
// Kept in your save as p.unl: { open: { id: when }, tried: { id: when }, day, n } (n: how many opened on that day).
export const PACE = { perDay: 2, gapMins: 15 };

// views: the town map views it brings with it.
// keys: the parts of the game it switches on (what lockedAt() is asked about). name: as it reads in the middle of a sentence.
// say: one plain sentence for its card. where: how to find it. was: the level it opened at before this list, for older players.
export const FEATURES = [
  { id: 'daily', level: 2, was: 1, keys: ['daily'], views: ['targets'], icon: '📖', name: 'daily challenges', say: 'Three small goals a day, each with a reward.', where: 'Open the menu, then the Journal.' },
  { id: 'table', level: 3, was: 1, keys: ['table'], icon: '🌾', name: 'bird tables', say: 'Put one down and you find 3 times as many feathers and supplies nearby for 3 hours.', where: 'Open the menu, then Build.' },
  { id: 'banner', level: 4, was: 2, keys: ['banner'], views: ['links', 'earnings'], icon: '🚩', name: 'territory banners', say: "A banner pushes your team's ground outwards for 3 days.", where: 'Open the menu, then Build.' },
  { id: 'lookout', level: 5, was: 4, keys: ['lookout', 'scouts'], icon: '🔭', name: 'the Lookout Tower and scouts', say: 'See further round your nest, and send scouts to look at faraway places.', where: 'Go to your nest and tap the Lookout Tower.' },
  { id: 'waystation', level: 6, was: 5, keys: ['waystation'], views: ['plan', 'routes'], icon: '🛖', name: 'waystations', say: 'Rest stops that let your birds fly further.', where: 'Open the menu, then Build.' },
  { id: 'tower', level: 7, was: 3, keys: ['tower'], icon: '🗼', name: 'watchtowers', say: 'Birds in a watchtower attack enemy birds that fly past.', where: 'Open the menu, then Build.' },
  { id: 'nest2', level: 8, was: 5, keys: ['nest2'], icon: '🪺', name: 'a second nest', say: 'Build another home for your birds, at least 5 km from your first.', where: 'Open the menu, then Build.' },
  { id: 'signal', level: 9, was: 8, keys: ['signal'], icon: '🧭', name: 'expeditions', say: 'Send a flock to faraway countries to bring back supplies and keepsakes.', where: 'Go to your nest and tap the Migration Tree.' },
  { id: 'tree', level: 10, was: 8, keys: ['tree'], icon: '🌳', name: 'great trees', say: 'Plant a huge tree in a park and grow it with your team.', where: 'Walk into a park and look for a glowing seed spot.' },
  { id: 'ambush', level: 11, was: 6, keys: ['ambush'], icon: '🌩', name: 'ambushes', say: 'Hide a flock in the clouds to surprise enemy birds that fly past.', where: 'Go to your nest and tap the Lookout Tower.' },
  { id: 'post', level: 12, was: 6, keys: ['post'], icon: '🔭', name: 'lookout posts', say: 'Build one anywhere, then look around that spot whenever you like.', where: 'Open the menu, then Build.' },
  { id: 'fire', level: 13, was: 7, keys: ['fire'], icon: '🔥', name: 'signal fires', say: 'Plan an attack where your whole team lands at the same moment.', where: 'Open the menu, then Build.' },
  { id: 'rookery', level: 14, was: 10, keys: ['rookery', 'scout'], icon: '🪶', name: 'rookeries and scouting towers', say: "A rookery is a hidden base for a big team attack. A scouting tower helps you find other teams' rookeries.", where: 'Open the menu, then Build.' },
  { id: 'secret', level: 15, was: 10, keys: ['secret'], icon: '💎', name: 'secret waystations', say: "Your own hidden rest stop. It lasts for good and can't be attacked.", where: 'Open the menu, then Build.' },
];
// These open when you first need them, whatever your level (when: in words; the checks are NEED in app.js).
// now: it can't wait, so it skips the queue and doesn't count towards the day's limit.
export const NEEDED = [
  { id: 'defence', now: true, keys: ['defence'], views: ['danger'], icon: '🛡️', name: 'defending', say: 'When an attack is on its way to you, send more birds before it lands. You can also build defences at your outposts.', where: 'Open the menu, then Defence.', when: 'when you first get attacked' },
  { id: 'help', now: true, keys: ['help'], views: ['team'], icon: '🤝', name: 'calls for help', say: 'Send birds to save a teammate\'s outpost. They earn gold, then fly home by themselves.', where: 'Open the menu, then Defence.', when: 'when a teammate needs you' },
  { id: 'camp', now: true, keys: ['camp'], icon: '⛺', name: 'your travel camp', say: 'A nest you can take anywhere, for playing far from home. 25 birds join you for free.', where: 'Tap Set up camp at the top of the map.', when: 'when you\'re far from your nest' },
  { id: 'convoy', keys: ['convoy'], views: ['convoys'], icon: '📦', name: 'convoys', say: 'Your outposts save up extra supplies in a stash. Send birds to bring it home.', where: 'Open the menu, then Your flock, then Stashes.', when: 'when there\'s a stash worth collecting' },
  { id: 'badge', keys: ['badge'], views: ['badges'], icon: '🏅', name: 'outpost badges', say: 'You earned a badge at an outpost. Its mine pays you more, and you can now attack it, or join your team there, without walking.', where: 'Tap your picture, then Progress.', when: 'when you earn your first badge' },
  { id: 'tags', keys: ['tags'], views: ['tags', 'history'], icon: '🏷️', name: 'tags and the outpost directory', say: 'A list of every place you\'ve fought for. Add tags to keep them in groups.', where: 'Open the menu, then Your flock, then Outposts.', when: 'when you hold 6 outposts' },
];
export const ALL = [...FEATURES, ...NEEDED];
export const featureOf = (key) => ALL.find((f) => f.keys.includes(key)) || null;
export const viewFeature = (view) => ALL.find((f) => f.views?.includes(view)) || null;
export const levelFor = (key) => featureOf(key)?.level || 1;

// A brand new player's record: nothing open yet.
export const freshUnlocks = () => ({ open: {}, tried: {}, day: null, n: 0 });
// Your record. Anyone who was already playing before this list keeps everything they could use then.
export function unlocksOf(p, level) {
  if (!p.unl) { p.unl = freshUnlocks(); for (const f of ALL) if (level >= (f.was || 1)) p.unl.open[f.id] = 1; }
  p.unl.open ||= {}; p.unl.tried ||= {};
  return p.unl;
}
export const isOpen = (p, f, level) => !!unlocksOf(p, level).open[f.id];
export const nextFeature = (p, level) => FEATURES.find((f) => !isOpen(p, f, level)) || null;

// The feature that should open now, or null. day: today's date, like 2026-12-20.
// wants: is it needed yet? Something you need goes ahead of the next one by level.
export function dueFeature(p, level, t, day, wants = () => false) {
  const u = unlocksOf(p, level), next = nextFeature(p, level);
  const f = NEEDED.find((x) => !x.now && !u.open[x.id] && wants(x.id)) || (next && level >= next.level ? next : null);
  if (!f) return null;
  if (u.day !== day) return f; // a new day: the last one has had its chance
  if (u.n >= PACE.perDay) return null;
  const last = Object.entries(u.open).filter(([id]) => !NEEDED.some((x) => x.now && x.id === id)).sort((a, b) => b[1] - a[1])[0];
  return !last || u.tried[last[0]] && t - last[1] >= PACE.gapMins * 60e3 ? f : null;
}
export function openFeature(p, f, level, t, day) {
  const u = unlocksOf(p, level);
  if (f.now) { u.open[f.id] = t; u.cards = [...(u.cards || []), f.id]; return; } // its card waits for a calm moment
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
  if (f?.when) return `Opens ${f.when}`;
  return f && level < f.level ? `Unlocks at level ${f.level}` : 'Coming soon. New things open one at a time';
}
