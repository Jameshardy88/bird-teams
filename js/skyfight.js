// A sky battle: two flocks fighting it out above the town, about a minute from start to finish. This is only the sums, with no
// drawing (skyscene.js), so a slow phone never changes who wins. (Real ones are against the flocks in skyraid.js. Testers can also
// start a practice one, with pretend birds.) You can bring up to 30, but only 10 fight at a time: the rest circle, and fill the gaps for the next round.
import { hash } from './rules.js?v=327';
import { fightMob } from './king.js?v=327';

export const SKY = { squad: 10, most: 30, foes: 30, rounds: 5, choose: 6500, chooseFast: 4500, clash: 4500, rest: 1500, bonus: 1.35 };
export const SKY_KINDS = {
  plain: { name: 'Pigeon flock', wave: 1, say: 'Ordinary pigeons, in ordinary numbers.' },
  fast: { name: 'Speedy flock', wave: 1, sort: 'fast', say: 'Less time to pick your move, and more of your birds get bruised.' },
  armour: { name: 'Armoured flock', wave: 1, sort: 'armour', say: 'Tougher than the rest. Bring trained birds.' },
  treasure: { name: 'Treasure flock', wave: 2, sort: 'armour', say: 'The toughest of all, guarding a giant pigeon with a sack of loot.' },
};
// What the pigeons do each round, and the move that beats it.
export const INTENTS = {
  bunch: { say: "They're bunching together!", best: 'dive' },
  charge: { say: "They're charging at you!", best: 'dodge' },
  run: { say: "They're running away!", best: 'chase' },
};
export const MOVES = { dive: { name: 'Dive', icon: '⬇️' }, dodge: { name: 'Dodge', icon: '↩️' }, chase: { name: 'Chase', icon: '💨' } };
const chooseTime = (s) => (SKY_KINDS[s.kind].sort === 'fast' ? SKY.chooseFast : SKY.choose);

export function newSky({ id, t, birds, str = 1, tough = 0, kind = 'plain', foes = SKY.foes }) {
  const s = { id, kind, start: t, sent: birds, ready: birds, bruised: 0, lost: 0, size: foes, foes, dealt: 0, str, tough, round: 0, right: 0, picked: 0, over: null };
  return nextRound(s, t);
}
function nextRound(s, t) {
  const all = Object.keys(INTENTS); let i = hash(`${s.id}:${s.round}`) % 3; if (all[i] === s.intent && hash(`${s.id}:${s.round}b`) % 2) i = (i + 1) % 3;
  return Object.assign(s, { round: s.round + 1, phase: 'choose', intent: all[i], pick: null, last: null, from: t, until: t + chooseTime(s) });
}
export const pickMove = (s, m) => { if (s.phase !== 'choose' || s.over || !MOVES[m]) return false; s.pick = m; return true; };
// Break off. Straight away while the flocks are sizing each other up, or at the end of the round if they're already fighting.
export function pullBack(s, t) { if (s.over) return; if (s.phase === 'choose') end(s, 'back', t); else s.leaving = true; }
// Other people are fighting the same flock: n are left now.
export function foesLeft(s, n, t) { if (s.over) return; s.foes = Math.min(s.foes, n); if (s.foes <= 0 && s.phase === 'choose') end(s, 'won', t); }
const end = (s, how, t) => { s.over = how; s.phase = 'over'; s.from = t; s.until = Infinity; };
// Move the battle on to time t. Gives back true if anything changed.
export function stepSky(s, t, rnd = Math.random) {
  let moved = false;
  while (!s.over && t >= s.until) {
    moved = true; const at = s.until;
    if (s.phase === 'choose') {
      const k = SKY_KINDS[s.kind], up = Math.min(SKY.squad, s.ready), good = s.pick === INTENTS[s.intent].best;
      const r = fightMob({ left: s.foes, wave: k.wave, ...(k.sort ? { sort: k.sort } : {}) }, up, s.str * (good ? SKY.bonus : 1), rnd, s.tough), bruised = Math.min(r.bruised, up - r.lost);
      if (s.pick) s.picked++; if (good) s.right++;
      s.last = { up, good, won: r.won, kill: r.kill, lost: r.lost, bruised }; s.ready -= r.lost + bruised; s.lost += r.lost; s.bruised += bruised; s.foes -= r.kill; s.dealt += r.kill;
      Object.assign(s, { phase: 'clash', from: at, until: at + SKY.clash });
    } else if (s.phase === 'clash') Object.assign(s, { phase: 'rest', from: at, until: at + SKY.rest });
    else if (s.foes <= 0) end(s, 'won', at);
    else if (s.ready <= 0) end(s, 'lost', at);
    else if (s.leaving) end(s, 'back', at);
    else if (s.round >= SKY.rounds) end(s, 'time', at);
    else nextRound(s, at);
  }
  return moved;
}
