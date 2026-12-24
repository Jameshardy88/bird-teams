// First steps: five small goals that walk a brand new player through the basics, one at a time. Change them here.
//
// Kept in your save as p.steps: { got: { what: how many }, i: the goal you're on, done: when you finished (or skipped) }.
// Things count from the start, whatever order you do them in, so nobody has to do anything twice.
export const REST_MINS = 2; // a breather after First steps before the first new feature opens
export const STEPS = [
  { id: 'take', stat: 'take', goal: 1, icon: '🚩', text: 'Take an outpost', name: 'Outposts', say: 'Walk to an outpost and send birds to attack it. Win, and its mine pays you every hour, even while the game is closed.', reward: { wood: 60, grain: 60 } },
  { id: 'nest', stat: 'nest', goal: 1, icon: '🪺', text: 'Upgrade your nest', name: 'Your nest', say: 'Upgrade it to hold more birds and let them fly further. Its buildings make your birds stronger and your stores bigger.', reward: { grain: 60 } },
  { id: 'raise', stat: 'raise', goal: 2, icon: '🐣', text: 'Raise 2 birds', name: 'Raising birds', say: 'Birds do everything: they attack, defend and carry. Raise more at your nest, or collect feathers as you walk to recruit them.', reward: { wood: 60, stone: 40 } },
  { id: 'take2', stat: 'take', goal: 2, icon: '🚩', text: 'Take a second outpost', reward: { wood: 60, grain: 60 } },
  { id: 'send', stat: 'topup', goal: 1, icon: '🐦', text: 'Send extra birds to an outpost', name: 'Holding on', say: 'Pigeons and other teams will try to take your outposts. The more birds you leave there, the harder that is.', reward: { gold: 30, stone: 40 } },
];
export const freshSteps = () => ({ i: 0, got: {} });
// Your record. Anyone who was already playing before First steps doesn't get them.
export const stepsOf = (p) => (p.steps ||= { done: 1 });
export const stepNow = (p) => { const s = stepsOf(p); return s.done ? null : STEPS[s.i] || null; };
export function countStep(p, stat, n = 1) {
  const s = stepsOf(p); if (s.done || !STEPS.some((x) => x.stat === stat)) return;
  s.got ||= {}; s.got[stat] = (s.got[stat] || 0) + n;
}
export const stepGot = (p, step) => Math.min(step.goal, stepsOf(p).got?.[step.stat] || 0);
// Moves on past every goal you've met, and returns the ones just finished.
export function advanceSteps(p, t) {
  const out = []; let x;
  while ((x = stepNow(p)) && stepGot(p, x) >= x.goal) { out.push(x); p.steps.i++; if (p.steps.i >= STEPS.length) p.steps.done = t; }
  return out;
}
export const skipSteps = (p, t) => { const s = stepsOf(p); if (!s.done) { s.done = t; s.skipped = 1; } };
// Can the next new feature open? Once First steps are over and you've had a breather. If they're left unfinished, a day is long enough to wait.
export function stepsClear(p, t) {
  const s = stepsOf(p);
  return s.done ? t - s.done >= REST_MINS * 60e3 : t - (p.created || 0) >= 24 * 3600e3;
}
