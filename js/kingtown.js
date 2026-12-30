// Things to do round town during the Pigeon King event (king.js), apart from fighting mobs: stolen loot to pick up, caged birds to
// free, and upgrades for the Rebel Roost that everyone builds together. All of it is extra: the King can be beaten without any of it.
//
// Loot and cages are each player's own, so nobody can get there first. They're kept in your part of the event (p.kings[id], or the
// event itself for a test one):  loot: { n: worth carried, taken: { id: until }, traded }, opened: { cage id: guards left }, follow: freed birds
// walking with you, aid: what you've given to the upgrades. The upgrades are in the event's own record, so everyone has them:
//   k.works = { nurse: { n: given so far, done }, lookout, scare }
import { hash } from './rules.js?v=329';
import { spawnsNear } from './daily.js?v=329';
import { MOB, landWave, wavesBy, stageOf, fightMob, helpers, joinKing, STAGES } from './king.js?v=329';

const britishHour = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: 'numeric', hourCycle: 'h23' });
export const DAYTIME = [8, 21]; // from 8 in the morning to 9 at night, so nothing needs a walk in the dark. Test events don't wait for morning
export const inDaytime = (k, t) => { if (k.test) return true; const h = Number(britishHour.format(t)); return h >= DAYTIME[0] && h < DAYTIME[1]; };
const running = (k, t) => { const i = stageOf(k, t); return i >= 1 && i < STAGES.length; }; // from the first wave until he's gone

// ---------- stolen loot ----------
export const LOOT = {
  cell: 170, windowMins: 120, chance: 0.6, // one in most squares of the town, and new ones every two hours
  per: 15,                 // wood, grain and stone for each one's worth, traded in
  coinEvery: 5, coinMax: 10, // a King's Coin for every 5 worth handed in, up to 10 an event
};
export const LOOTS = { coin: { name: 'Stolen coin', worth: 1, upTo: 0.4 }, button: { name: 'Shiny button', worth: 1, upTo: 0.72 }, spoon: { name: 'Silver spoon', worth: 2, upTo: 0.94 }, ring: { name: 'Gold ring', worth: 5, upTo: 1 } };
export function lootNear(k, mine, pos, t) {
  if (!running(k, t) || !inDaytime(k, t)) return [];
  return spawnsNear(pos, t, { cell: LOOT.cell, windowMins: LOOT.windowMins, seed: 'loot:' + k.id }, (rnd, part) => {
    const roll = rnd(), pick = rnd(); if (roll > LOOT.chance * part) return null;
    const kind = Object.keys(LOOTS).find((x) => pick <= LOOTS[x].upTo); return { kind, name: LOOTS[kind].name, worth: LOOTS[kind].worth };
  }).filter((x) => !mine?.loot?.taken?.[x.id]);
}
export function takeLoot(mine, x, t) {
  const l = mine.loot || {}; mine.loot = { ...l, n: (l.n || 0) + x.worth, taken: { ...Object.fromEntries(Object.entries(l.taken || {}).filter(([, u]) => u > t)), [x.id]: x.until } };
}
export const carried = (mine) => mine?.loot?.n || 0;
// Hand in n worth of it, for supplies or towards an upgrade. Gives back how many King's Coins that earns.
export function handIn(mine, n) {
  const l = mine.loot, coins = (x) => Math.min(LOOT.coinMax, Math.floor(x / LOOT.coinEvery)), was = l.traded || 0;
  mine.loot = { ...l, n: l.n - n, traded: was + n }; return coins(was + n) - coins(was);
}

// ---------- caged birds ----------
// Three cages turn up with each wave, within a short walk of the Roost. Beat the guards, then walk the birds to the Roost: they
// fight for you until the event ends. They're kept there under the pretend nest FREED (king.js), and take up none of your room.
export const CAGE = { off: 42, birds: [5, 8], coins: 2 }; // off: metres to one side of the outpost. Which outposts is up to landWave in king.js

export function cagesOf(k, mine) {
  const M = 110540;
  return (k.cageAt || []).map((id) => k.spots.find((s) => s.id === id)).filter(Boolean).map((s, i) => {
    const id = `cage:${i}`, h = hash(k.id + id), a = (((h >>> 5) % 360) * Math.PI) / 180, size = 1 + (h % 2);
    return { ...s, id, cage: 1, wave: Math.floor(i / 3), size, left: mine?.opened?.[id] ?? size, birds: CAGE.birds[0] + (h >>> 3) % (CAGE.birds[1] - CAGE.birds[0] + 1),
      lat: s.lat + (Math.cos(a) * CAGE.off) / M, lng: s.lng + (Math.sin(a) * CAGE.off) / (M * Math.cos((s.lat * Math.PI) / 180)) };
  });
}
export const cagesLeft = (k, mine, t) => (running(k, t) && inDaytime(k, t) ? cagesOf(k, mine).filter((c) => c.left > 0) : []);
export const cageOf = (k, mine, id) => cagesOf(k, mine).find((c) => c.id === id) || null;
// A squad takes on a cage's guards. Changes your part of the event, and gives back the same as strike in king.js.
export function strikeCage(k, mine, id, f, t) {
  const m = cageOf(k, mine, id); if (!(m?.left > 0) || !running(k, t)) return null;
  const r = fightMob(m, f.count, f.str, Math.random, f.tough); m.left = Math.max(0, m.left - r.kill);
  mine.opened = { ...mine.opened, [id]: m.left }; if (!m.left) mine.follow = (mine.follow || 0) + m.birds;
  return { m, r, hit: {}, effort: 0 };
}

// ---------- Roost upgrades ----------
export const WORKS = {
  nurse: { name: "Nurse's hut", icon: '🩹', cost: 30, say: 'Bruised birds rest for 40 minutes instead of an hour.' },
  lookout: { name: 'Lookout', icon: '🔭', cost: 20, say: 'Shows where the next wave will land, on the event map.' },
  scare: { name: 'Scarecrows', icon: '🎃', cost: 30, say: 'Every pigeon in the next wave fights 10% weaker. It can be built again for each wave.' },
};
export const SUPPLY = { cost: { wood: 100, grain: 100, stone: 100 }, worth: 2 };
export const workPrice = (k, id) => Math.round(WORKS[id].cost * Math.max(1, k.players || 1, helpers(k).length) ** MOB.crowd);
export const workDone = (k, id) => !!k?.works?.[id]?.done;
// Is there any point in it now? The last two are about waves still to come.
export const workOpen = (k, t) => (id) => id === 'nurse' || workDone(k, id) || ((k.waves || 0) < 3 && stageOf(k, t) < STAGES.length - 1);
// Give some towards an upgrade. Changes k. Gives back how much of it was used: 0 if it's already built.
export function giveWork(k, p, id, n, t) {
  if (workDone(k, id) || stageOf(k, t) >= STAGES.length || !workOpen(k, t)(id)) return 0;
  const had = k.works?.[id]?.n || 0, cost = workPrice(k, id), use = Math.min(n, Math.max(1, cost - had));
  k.works = { ...k.works, [id]: { n: had + use, ...(had + use >= cost ? { done: 1 } : {}) } }; joinKing(k, p); return use;
}
export const restHoursAt = (k) => (workDone(k, 'nurse') ? 2 / 3 : MOB.restHours);
// Where the next wave will come down, once there's a Lookout: worked out just as it will be when it lands.
export function nextWave(k, t) {
  const w = k.waves || 0; if (!workDone(k, 'lookout') || w >= 3 || w < wavesBy(stageOf(k, t)) || !k.spots?.length) return [];
  const c = landWave({ ...structuredClone(k), players: Math.max(k.players || 1, helpers(k).length) }, w); return Object.values(c.mobs).filter((m) => m.wave === w && m.left > 0);
}
