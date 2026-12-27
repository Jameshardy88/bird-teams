// Royal Birds: won as Royal Eggs from the Pigeon King (king.js), hatched by walking, and kept in the Aviary for good.
// Each has three stats out of 10, decided by its egg. One can lead each flight. Kept in p.royal: { eggs, birds, dry, tokens: free re-rolls won from Royal Guards, tokensTest: pretend ones }.
//   egg:  { id, sp, good: no stat under 6, nest: where it's hatching, m: metres walked, test: from a pretend event }
//   bird: { id, sp, might, tough, speed, gold, nest: the perch it's on, settle, back, rest: times, roost: the event it's at, guard: the place it's guarding, trip: its flight there or back, convoy, test, fresh: 1 until you've opened its egg, 2 for a better egg }
import { hash, TEAMS } from './rules.js?v=305';

export const ROYAL = {
  walk: 5000,       // metres to hatch an egg
  goodFrom: 6,      // better eggs have no stat under this
  gold: 50, dry: 60, // 1 in 50 is golden, and one is certain after this many without
  each: 0.012, best: 0.015, // what a point is worth, and a point in the stat its kind is best at. So 15% at the very most
  token: 33,        // the chance in 100 that a group of Royal Guards you helped to beat drops a free re-roll
  settleHours: 1, restHours: 6,
  raiseTo: 9,       // releasing a spare can raise a stat this far. A true 10 has to hatch
};
export const ROYAL_STATS = { might: { name: 'Might', says: 'hits harder' }, tough: { name: 'Toughness', says: 'loses fewer birds' }, speed: { name: 'Speed', says: 'flies faster' } };
export const ROYALS = {
  eagle: { name: 'Golden eagle', best: 'might' },
  kite: { name: 'Red kite', best: 'might' },
  snowy: { name: 'Snowy owl', best: 'tough' },
  barn: { name: 'Barn owl', best: 'tough' },
  falcon: { name: 'Peregrine falcon', best: 'speed' },
  fisher: { name: 'Kingfisher', best: 'speed' },
  // Team Champions: never in an egg. Each team has its own, earned by beating Pigeon Kings in person (CHAMP).
  harpy: { name: 'Harpy eagle', best: 'might', team: 'eagle' },
  grey: { name: 'Great grey owl', best: 'might', team: 'owl' },
  knight: { name: 'Robin knight', best: 'tough', team: 'robin' },
  scarlet: { name: 'Scarlet flamingo', best: 'speed', team: 'flamingo' },
};
export const CHAMP = { id: 'champ', kings: 10, stat: 9 }; // its stats are always 9, so a perfect Royal Bird still beats it
export const champOf = (team) => Object.keys(ROYALS).find((k) => ROYALS[k].team === team);
export const isChamp = (b) => b?.id === CHAMP.id;
// real: Kings beaten in person. all: the same with ones from pretend events, which only earn a pretend champion. Returns it when it's new.
export function earnChamp(p, real, all) {
  const had = royalsOf(p).find(isChamp), sp = champOf(p.team);
  if (had) { if (had.test && real >= CHAMP.kings) delete had.test; return null; }
  if (!sp || all < CHAMP.kings) return null;
  const n = p.nests.find((x) => perchFree(p, x) > 0), b = { id: CHAMP.id, sp, might: CHAMP.stat, tough: CHAMP.stat, speed: CHAMP.stat, ...(n ? { nest: n.id } : {}), ...(real < CHAMP.kings ? { test: 1 } : {}) };
  const r = box(p); r.birds = [...royalsOf(p), b]; return b;
}
const KINDS = Object.keys(ROYALS).filter((k) => !ROYALS[k].team);
export const royalOf = (eventId) => KINDS[hash(eventId + 'royal') % KINDS.length]; // the one this King has locked up
export const royalsOf = (p) => p?.royal?.birds || [];
export const eggsOf = (p) => p?.royal?.eggs || [];
const box = (p) => (p.royal ||= { eggs: [], birds: [], dry: 0 });
export const addEggs = (p, list) => { const r = box(p); r.eggs = [...(r.eggs || []), ...list]; };
// Free re-rolls. Like pretend eggs, ones from pretend events are kept apart and only work on pretend birds.
export const tokensOf = (p, test) => p?.royal?.[test ? 'tokensTest' : 'tokens'] || 0;
export function addTokens(p, n, test) { const r = box(p), k = test ? 'tokensTest' : 'tokens'; r[k] = Math.max(0, (r[k] || 0) + n); }
// Settled by the event, the group and the player, so opening the game again can't change it.
export const dropsToken = (event, guard, who) => roll32(`token:${event}:${guard}:${who}`) % 100 < ROYAL.token;
export const perches = (n) => (n.camp ? 1 : (n.level || 1) >= 10 ? 3 : (n.level || 1) >= 5 ? 2 : 1);
export const perchFree = (p, n) => perches(n) - royalsOf(p).filter((b) => b.nest === n.id).length;

// A number from some words, stirred well so that one roll says nothing about the next (hash on its own gave far too many perfect birds).
const roll32 = (str) => { let h = hash(str) >>> 0; h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return (h ^ (h >>> 16)) >>> 0; };
// What's in an egg was settled when it was won, so opening the game again can't change it.
export function hatch(p, egg) {
  const r = box(p), low = egg.good ? ROYAL.goodFrom : 1, roll = (k) => low + (roll32(`${k}:${egg.id}:${k}`) % (11 - low));
  const gold = roll32(`gold:${egg.id}:gold`) % ROYAL.gold === 0 || (!egg.test && (r.dry || 0) >= ROYAL.dry);
  if (!egg.test) r.dry = gold ? 0 : (r.dry || 0) + 1;
  const b = { id: egg.id, sp: egg.sp, might: roll('might'), tough: roll('tough'), speed: roll('speed'), ...(gold ? { gold: 1 } : {}), ...(egg.test ? { test: 1 } : {}), fresh: egg.good ? 2 : 1 };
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
// What it's up to: 'fresh' not seen yet, its egg waiting to be opened (hatch.js), 'out' leading, 'back' flying home, 'rest' bruised, 'guard' at an outpost or tree, 'settle' on a new perch, 'roost', 'spare' with no perch, or 'ready'.
export function royalState(p, b, t) {
  if (b.fresh) return 'fresh';
  if (leading(p, b)) return 'out';
  if (b.back > t) return 'back'; if (b.rest > t) return 'rest';
  if (b.guard) return 'guard'; if (b.roost) return 'roost'; if (!b.nest || !p.nests.some((n) => n.id === b.nest)) return 'spare';
  return b.settle > t ? 'settle' : 'ready';
}
// Who can lead from a nest, or from the Roost of an event.
export const canLead = (p, t, nest, event) => royalsOf(p).filter((b) => (event ? royalState(p, b, t) === 'roost' && b.roost.id === event : b.nest === nest && royalState(p, b, t) === 'ready'));
export const spares = (p, t, not) => royalsOf(p).filter((b) => b.id !== not && !isChamp(b) && royalState(p, b, t) === 'spare');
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
// Its portrait, drawn from its 3D model (royalshapes.js, tools/royalpics.js). Golden ones are gold all over, with sparkles.
let pics = 0;
export function royalPic(b, size = 64) {
  const g = b.gold, sp = ROYALS[b.sp] ? b.sp : 'eagle', id = `rp${++pics}`;
  const star = (x, y, s) => `<path d="M${x} ${y - s}l${s * 0.28} ${s * 0.72} ${s * 0.72} ${s * 0.28}-${s * 0.72} ${s * 0.28}-${s * 0.28} ${s * 0.72}-${s * 0.28}-${s * 0.72}-${s * 0.72}-${s * 0.28} ${s * 0.72}-${s * 0.28}z" fill="#fff" stroke="#e0a43a" stroke-width=".5"/>`;
  return `<svg class="royal-pic" width="${size}" height="${size}" viewBox="0 0 64 64" role="img" aria-label="${g ? 'Golden-feathered ' : ''}${ROYALS[sp].name}"><clipPath id="${id}"><circle cx="32" cy="32" r="30"/></clipPath><circle cx="32" cy="32" r="31" fill="${g ? '#6d42c4' : ROYALS[sp].team ? TEAMS[ROYALS[sp].team].color : '#a9d5ea'}"/><circle cx="32" cy="24" r="20" fill="#fff" opacity="${g ? 0.16 : 0.3}"/><image href="assets/royal/${sp}${g ? '-gold' : ''}.webp" x="2" y="3" width="60" height="60" clip-path="url(#${id})"/>${g ? star(11, 17, 6) + star(53, 22, 5) + star(51, 47, 4) : ''}<circle cx="32" cy="32" r="30.5" fill="none" stroke="${g || ROYALS[sp].team ? '#ffc61a' : '#6b421f'}" stroke-width="3"/></svg>`;
}
export const eggPic = (e, size = 48) => `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4c9 0 15 14 15 24a15 15 0 0 1-30 0C9 18 15 4 24 4z" fill="${e.good ? '#8f63e0' : '#5fa8d8'}" stroke="#3a2414" stroke-width="2"/><path d="M11 24l6 5 7-6 7 6 6-5" fill="none" stroke="#ffc61a" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="35" r="2.500" fill="#ffc61a"/><ellipse cx="18" cy="14" rx="3" ry="5" fill="#fff" opacity=".45" transform="rotate(25 18 14)"/></svg>`;
