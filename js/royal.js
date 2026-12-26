// Royal Birds: won as Royal Eggs from the Pigeon King (king.js), hatched by walking, and kept in the Aviary for good.
// Each has three stats out of 10, decided by its egg. One can lead each flight. Kept in p.royal: { eggs, birds, dry }.
//   egg:  { id, sp, good: no stat under 6, nest: where it's hatching, m: metres walked, test: from a pretend event }
//   bird: { id, sp, might, tough, speed, gold, nest: the perch it's on, settle, back, rest: times, roost: the event it's at, guard: the place it's guarding, convoy, test }
import { hash } from './rules.js?v=287';

export const ROYAL = {
  walk: 5000,       // metres to hatch an egg
  goodFrom: 6,      // better eggs have no stat under this
  gold: 50, dry: 60, // 1 in 50 is golden, and one is certain after this many without
  each: 0.012, best: 0.015, // what a point is worth, and a point in the stat its kind is best at. So 15% at the very most
  settleHours: 1, restHours: 6,
  raiseTo: 9,       // releasing a spare can raise a stat this far. A true 10 has to hatch
};
export const ROYAL_STATS = { might: { name: 'Might', says: 'hits harder' }, tough: { name: 'Toughness', says: 'loses fewer birds' }, speed: { name: 'Speed', says: 'flies faster' } };
export const ROYALS = {
  eagle: { name: 'Golden eagle', best: 'might', body: '#7a4a24', head: '#b9782f', face: '#c98b3d', breast: '#8d5a2c', eye: '#ffb52e', beak: '#3a3230', hook: 1 },
  kite: { name: 'Red kite', best: 'might', body: '#a8431f', head: '#d9d3c8', face: '#e9e4da', breast: '#c4602f', eye: '#ffd23f', beak: '#e0a43a', hook: 1 },
  snowy: { name: 'Snowy owl', best: 'tough', body: '#e9edf2', head: '#f7f9fc', face: '#ffffff', breast: '#f2f5f9', eye: '#ffc928', beak: '#3a3f48', owl: 1, spots: '#8a94a3' },
  barn: { name: 'Barn owl', best: 'tough', body: '#d09a4e', head: '#dcaa62', face: '#fff6ea', breast: '#fbeedb', eye: '#2a2226', beak: '#e8c9a4', owl: 1, spots: '#8d6a3a' },
  falcon: { name: 'Peregrine falcon', best: 'speed', body: '#4c5d73', head: '#35425a', face: '#f3efe6', breast: '#eee6d6', eye: '#241f26', beak: '#ffc93a', hook: 1, mask: 1, spots: '#4c5d73' },
  fisher: { name: 'Kingfisher', best: 'speed', body: '#1583c4', head: '#1f9ad6', face: '#f08a35', breast: '#f0862e', eye: '#241f26', beak: '#2d2a33', long: 1 },
};
const KINDS = Object.keys(ROYALS);
export const royalOf = (eventId) => KINDS[hash(eventId + 'royal') % KINDS.length]; // the one this King has locked up
export const royalsOf = (p) => p?.royal?.birds || [];
export const eggsOf = (p) => p?.royal?.eggs || [];
const box = (p) => (p.royal ||= { eggs: [], birds: [], dry: 0 });
export const addEggs = (p, list) => { const r = box(p); r.eggs = [...(r.eggs || []), ...list]; };
export const perches = (n) => (n.camp ? 1 : (n.level || 1) >= 10 ? 3 : (n.level || 1) >= 5 ? 2 : 1);
export const perchFree = (p, n) => perches(n) - royalsOf(p).filter((b) => b.nest === n.id).length;

// A number from some words, stirred well so that one roll says nothing about the next (hash on its own gave far too many perfect birds).
const roll32 = (str) => { let h = hash(str) >>> 0; h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return (h ^ (h >>> 16)) >>> 0; };
// What's in an egg was settled when it was won, so opening the game again can't change it.
export function hatch(p, egg) {
  const r = box(p), low = egg.good ? ROYAL.goodFrom : 1, roll = (k) => low + (roll32(`${k}:${egg.id}:${k}`) % (11 - low));
  const gold = roll32(`gold:${egg.id}:gold`) % ROYAL.gold === 0 || (!egg.test && (r.dry || 0) >= ROYAL.dry);
  if (!egg.test) r.dry = gold ? 0 : (r.dry || 0) + 1;
  const b = { id: egg.id, sp: egg.sp, might: roll('might'), tough: roll('tough'), speed: roll('speed'), ...(gold ? { gold: 1 } : {}), ...(egg.test ? { test: 1 } : {}) };
  const n = p.nests.find((x) => x.id === egg.nest); if (n && perchFree(p, n) > 0) b.nest = n.id; // it stays where it hatched, if there's a perch
  r.eggs = eggsOf(p).filter((x) => x.id !== egg.id); r.birds = [...royalsOf(p), b]; return b;
}
// Walking warms every egg that's in a nest. Returns the birds that hatched.
export function warm(p, m) {
  const out = [];
  for (const e of eggsOf(p)) if (e.nest && p.nests.some((n) => n.id === e.nest)) { e.m = (e.m || 0) + m; if (e.m >= ROYAL.walk) out.push(e); }
  return out.map((e) => hatch(p, e));
}
export const worth = (b, k) => (b?.[k] || 0) * (ROYALS[b?.sp]?.best === k ? ROYAL.best : ROYAL.each); // 0.12 is 12%
export const total = (b) => b.might + b.tough + b.speed;
export const perfect = (b) => total(b) === 30;
const leading = (p, b) => (p.flights || []).some((f) => f.royal === b.id || f.load?.lead?.id === b.id);
// What it's up to: 'out' leading, 'back' flying home, 'rest' bruised, 'guard' at an outpost or tree, 'settle' on a new perch, 'roost', 'spare' with no perch, or 'ready'.
export function royalState(p, b, t) {
  if (leading(p, b)) return 'out';
  if (b.back > t) return 'back'; if (b.rest > t) return 'rest';
  if (b.guard) return 'guard'; if (b.roost) return 'roost'; if (!b.nest || !p.nests.some((n) => n.id === b.nest)) return 'spare';
  return b.settle > t ? 'settle' : 'ready';
}
// Who can lead from a nest, or from the Roost of an event.
export const canLead = (p, t, nest, event) => royalsOf(p).filter((b) => (event ? royalState(p, b, t) === 'roost' && b.roost.id === event : b.nest === nest && royalState(p, b, t) === 'ready'));
export const spares = (p, t, not) => royalsOf(p).filter((b) => b.id !== not && royalState(p, b, t) === 'spare');
export function raiseStat(p, b, k, spare) {
  if (!b || !ROYAL_STATS[k] || b[k] >= ROYAL.raiseTo || !spare || spare.id === b.id) return false;
  b[k]++; p.royal.birds = royalsOf(p).filter((x) => x.id !== spare.id); return true;
}
// Rolls one stat again, 1 to 10, and keeps it only if it's better. Which roll comes next is already settled, so reloading can't change it.
export function reroll(b, k) {
  b.rolls = (b.rolls || 0) + 1; const got = 1 + (roll32(`again:${b.id}:${k}:${b.rolls}`) % 10), was = b[k];
  b[k] = Math.max(was, got); return { got, was };
}
// Of n birds beaten, how many are really lost with this much toughness leading them. A part of a bird is a chance of one,
// taken from the flight's id so that it comes out the same if it's worked out twice.
export function spared(n, tough, id) {
  if (!tough || n < 1) return n;
  const x = n * tough; return n - Math.min(n, Math.floor(x) + ((roll32(id + 'tough') % 1000) / 1000 < x % 1 ? 1 : 0));
}
// Its portrait. Golden ones are gold all over, with sparkles.
export function royalPic(b, size = 64) {
  const g = b.gold, k = ROYALS[b.sp] || ROYALS.eagle, c = g ? { ...k, body: '#d99a12', head: '#ffc832', face: k.owl || k.mask ? '#fff0b8' : '#ffd95e', breast: '#ffdf7a', spots: '#c98a10', beak: '#8a5a08' } : k;
  const dots = c.spots ? [[24, 50], [32, 53], [40, 50], [28, 57], [36, 57]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.6" ry="1.1" fill="${c.spots}" opacity=".7"/>`).join('') : '';
  const face = c.owl ? `<path d="M32 38C22 41 15 33 17 25c2-6 10-7 15-2 5-5 13-4 15 2 2 8-5 16-15 13z" fill="${c.face}"/>` : c.mask ? `<path d="M20 31c3 8 21 8 24 0l-3 9H23z" fill="${c.face}"/>` : `<ellipse cx="32" cy="32" rx="${c.long ? 11 : 10}" ry="7" fill="${c.face}"/>`;
  const beak = c.long ? `<path d="M29 29h6l-3 17z" fill="${c.beak}"/>` : c.owl ? `<path d="M29.5 29h5L32 35z" fill="${c.beak}"/>` : `<path d="M28 28q4-2 8 0-.5 5-4 9-3.500-4-4-9z" fill="${c.beak}"/>`;
  const r = c.owl ? 4.4 : 3.2, eye = (x) => `<circle cx="${x}" cy="26" r="${r}" fill="${c.eye}"/><circle cx="${x}" cy="26" r="${r * 0.55}" fill="#1a1518"/><circle cx="${x - 1}" cy="24.800" r="1" fill="#fff"/>`;
  const star = (x, y, s) => `<path d="M${x} ${y - s}l${s * 0.28} ${s * 0.72} ${s * 0.72} ${s * 0.28}-${s * 0.72} ${s * 0.28}-${s * 0.28} ${s * 0.72}-${s * 0.28}-${s * 0.72}-${s * 0.72}-${s * 0.28} ${s * 0.72}-${s * 0.28}z" fill="#fff" stroke="#e0a43a" stroke-width=".5"/>`;
  return `<svg class="royal-pic" width="${size}" height="${size}" viewBox="0 0 64 64" role="img" aria-label="${g ? 'Golden-feathered ' : ''}${k.name}"><circle cx="32" cy="32" r="31" fill="${g ? '#7a4fd0' : '#bfe0ee'}"/><clipPath id="rc"><circle cx="32" cy="32" r="31"/></clipPath><g clip-path="url(#rc)">
  <path d="M8 66c0-18 8-28 24-28s24 10 24 28z" fill="${c.body}"/><path d="M20 66c0-15 4-23 12-23s12 8 12 23z" fill="${c.breast}"/>${dots}<circle cx="32" cy="26" r="16" fill="${c.head}"/>${face}${c.hook && !c.mask ? `<path d="M19 21l9 3M45 21l-9 3" stroke="${c.body}" stroke-width="2.200" stroke-linecap="round"/>` : ''}${eye(c.owl ? 24.5 : 25)}${eye(c.owl ? 39.5 : 39)}${beak}
  <path d="M22 13l2 5h16l2-5-5 3-5-6-5 6z" fill="#ffc61a" stroke="#a86a00" stroke-width="1" stroke-linejoin="round"/></g>${g ? star(11, 17, 6) + star(53, 22, 5) + star(50, 48, 4) : ''}<circle cx="32" cy="32" r="30.5" fill="none" stroke="${g ? '#ffc61a' : '#6b421f'}" stroke-width="3"/></svg>`;
}
export const eggPic = (e, size = 48) => `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4c9 0 15 14 15 24a15 15 0 0 1-30 0C9 18 15 4 24 4z" fill="${e.good ? '#8f63e0' : '#5fa8d8'}" stroke="#3a2414" stroke-width="2"/><path d="M11 24l6 5 7-6 7 6 6-5" fill="none" stroke="#ffc61a" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="35" r="2.500" fill="#ffc61a"/><ellipse cx="18" cy="14" rx="3" ry="5" fill="#fff" opacity=".45" transform="rotate(25 18 14)"/></svg>`;
