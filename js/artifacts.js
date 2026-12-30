// Artifacts: small treasures you find by walking to real places. The kind of place decides the collection, and luck decides
// which of its six you get. They're only for show: finishing collections and themed sets earns titles, clothes and decorations.
// Kept in your private save: p.arts = { id: how many you've found }, p.artAt = { placeId: the day you last looked there },
// p.artDry = new places in a row without one, p.artDone = { collection or theme: when }. Prizes go in p.got, as in goods.js.
import { SEASONS, TRACK_PRIZES, FIND, pickSeasonal } from './seasons.js?v=329';
export const ARTIFACTS = {
  fresh: 1 / 3,   // chance at a place you've never looked in
  blanks: 4,      // the most new places in a row that can have nothing
  again: 1 / 10,  // chance at a place you've been to before
  wait: 7,        // days before a place is worth looking in again
};
// The same in every collection, easiest first. odds: out of 100 finds. prize: out of 100 when you pick one as your weekly prize.
export const RARITY = [
  { name: 'Common', odds: 40, prize: 30, color: '#8a7a62' },
  { name: 'Uncommon', odds: 25, prize: 24, color: '#4f8a35' },
  { name: 'Scarce', odds: 18, prize: 20, color: '#1f7f9c' },
  { name: 'Rare', odds: 10, prize: 14, color: '#2f62c4' },
  { name: 'Very rare', odds: 5, prize: 8, color: '#7c3aed' },
  { name: 'Legendary', odds: 2, prize: 4, color: '#c77d12' },
];
// looks: the kinds of place (landmarks.js and places.js) it's found at. Every kind belongs to one, apart from wild spots.
// items: [id, name], easiest first.
export const COLLECTIONS = [
  { id: 'sacred', name: 'Sacred Places', color: '#8a5bb5', where: 'churches, other places of worship and stone crosses', looks: 'church dome cross',
    items: [['candle', 'Candle stub'], ['beads', 'Prayer beads'], ['bell', 'Brass bell'], ['glass', 'Stained glass'], ['bowl', 'Golden bowl'], ['relic', 'Holy relic']],
    title: 'Pilgrim', prize: { kind: 'decor', id: 'glasslamp', name: 'Stained glass lantern' } },
  { id: 'tavern', name: 'Taverns', color: '#b45f2a', where: 'pubs', looks: 'pub',
    items: [['beermat', 'Beer mat'], ['dartboard', 'Dartboard'], ['skittle', 'Skittle'], ['tankard', 'Pewter tankard'], ['pubsign', 'Old pub sign'], ['smuggler', "Smuggler's map"]],
    title: 'Landlord', prize: { kind: 'decor', id: 'innsign', name: 'Hanging pub sign' } },
  { id: 'harvest', name: 'Harvest', color: '#c9982f', where: 'windmills, watermills, allotments, orchards, village greens and picnic spots', looks: 'windmill mill allotment orchard green picnic',
    items: [['flour', 'Flour sack'], ['dolly', 'Corn dolly'], ['cider', 'Cider jug'], ['cog', "Miller's cog"], ['marrow', 'Prize marrow'], ['scythe', 'Golden scythe']],
    title: 'Harvest Keeper', prize: { kind: 'hat', id: 'straw', name: 'Straw hat' } },
  { id: 'castle', name: 'Castles and Curiosities', color: '#6b7280', where: 'castles, ruins, ancient stones, towers, museums, libraries, book swaps and other named buildings', looks: 'castle ruin ancient tower manor museum library books banner',
    items: [['key', 'Old key'], ['book', 'Dusty book'], ['gauntlet', "Knight's gauntlet"], ['ammonite', 'Museum fossil'], ['dagger', 'Jewelled dagger'], ['crown', 'Lost crown']],
    title: 'Curator', prize: { kind: 'hat', id: 'knight', name: "Knight's helmet" } },
  { id: 'remember', name: 'Remembrance', color: '#b3372c', where: 'war memorials, monuments, statues and plaques', looks: 'war monument plaque statue',
    items: [['poppy', 'Paper poppy'], ['button', 'Brass button'], ['photo', 'Old photograph'], ['letter', 'Letter home'], ['bugle', 'Silver bugle'], ['medal', "Hero's medal"]],
    title: 'Keeper of Memories', prize: { kind: 'decor', id: 'wreath', name: 'Poppy wreath' } },
  { id: 'water', name: 'Waterside', color: '#2f8fb5', where: 'ponds, fountains, springs, beaches, fords, waterfalls, weirs, locks, marinas, wells and lighthouses', looks: 'pond fountain spring beach ford waterfall weir lock marina well lighthouse',
    items: [['skimmer', 'Skipping stone'], ['float', 'Fishing float'], ['windlass', 'Canal windlass'], ['bottle', 'Message in a bottle'], ['lens', 'Lighthouse lens'], ['pearl', "Mermaid's pearl"]],
    title: 'River Warden', prize: { kind: 'pack', id: 'creel', name: 'Fishing creel backpack' } },
  { id: 'green', name: 'Greenwood', color: '#4f8a35', where: 'parks, woods, notable trees, nature reserves and bird hides', looks: 'park tree wood reserve hide',
    items: [['acorn', 'Acorn'], ['pinecone', 'Pine cone'], ['whistle', 'Wooden whistle'], ['toadstool', 'Spotted toadstool'], ['amber', 'Amber drop'], ['greenman', 'Green Man mask']],
    title: 'Forest Guardian', prize: { kind: 'hat', id: 'leaf', name: 'Leaf crown' } },
  { id: 'way', name: 'Wayfarers', color: '#8a5530', where: 'signposts, stiles, gates, hilltops, trig points, caves, viewpoints, boards, milestones and benches', looks: 'sign stile gate hill trig cave viewpoint board milestone bench',
    items: [['stick', 'Walking stick'], ['trailmap', 'Trail map'], ['flag', 'Summit flag'], ['compass', 'Pocket compass'], ['scope', 'Brass telescope'], ['star', 'Fallen star']],
    title: 'Pathfinder', prize: { kind: 'pack', id: 'explorer', name: "Explorer's backpack" } },
  { id: 'town', name: 'Around Town', color: '#c8322b', where: 'post boxes, phone boxes, clocks, stations and town halls', looks: 'postbox phonebox clock station townhall',
    items: [['stamp', 'Penny stamp'], ['ticket', 'Train ticket'], ['dial', 'Phone dial'], ['hand', 'Clock hand'], ['chain', "Mayor's chain"], ['pennyblack', 'Penny Black']],
    title: 'Mayor', prize: { kind: 'decor', id: 'redbox', name: 'Red post box' } },
  { id: 'play', name: 'Playtime', color: '#d9527a', where: 'playgrounds, community halls, theatres and murals', looks: 'playground hall theatre mural',
    items: [['marble', 'Marble'], ['rope', 'Skipping rope'], ['paint', 'Paint pot'], ['musicbox', 'Music box'], ['mask', 'Theatre mask'], ['goldticket', 'Golden ticket']],
    title: 'Ringmaster', prize: { kind: 'hat', id: 'ringmaster', name: "Ringmaster's hat" } },
];
// Smaller sets that mix the collections, easiest first. Each earns a little decoration for your nests.
export const THEMES = [
  { id: 'pocket', name: 'Pocket Finds', needs: ['beermat', 'key', 'skimmer', 'acorn', 'stamp', 'marble'], prize: { kind: 'decor', id: 'tinbox', name: 'Tin of treasures' } },
  { id: 'touch', name: 'Keep in Touch', needs: ['stamp', 'dial', 'letter', 'bottle'], prize: { kind: 'decor', id: 'letterstack', name: 'Bundle of letters' } },
  { id: 'fair', name: 'Village Fair', needs: ['skittle', 'dolly', 'cider', 'rope', 'marrow'], prize: { kind: 'decor', id: 'bunting', name: 'Village bunting' } },
  { id: 'noise', name: 'Make Some Noise', needs: ['bell', 'whistle', 'musicbox', 'bugle'], prize: { kind: 'decor', id: 'gramophone', name: 'Gramophone' } },
  { id: 'older', name: 'Older Than Us', needs: ['pinecone', 'ammonite', 'amber'], prize: { kind: 'decor', id: 'bigfossil', name: 'Giant fossil' } },
  { id: 'explorer', name: 'Great Explorer', needs: ['trailmap', 'compass', 'scope', 'lens', 'smuggler'], prize: { kind: 'decor', id: 'globe', name: 'Old globe' } },
  { id: 'hoard', name: 'Royal Hoard', needs: ['bowl', 'dagger', 'chain', 'crown'], prize: { kind: 'decor', id: 'crowncushion', name: 'Crown on a cushion' } },
  { id: 'myths', name: 'Myths and Legends', needs: ['relic', 'greenman', 'pearl', 'star'], prize: { kind: 'decor', id: 'standingstones', name: 'Glowing stones' } },
];
export const GRAND = { id: 'grand', name: 'All 10 collections', title: 'Grand Collector', prize: { kind: 'decor', id: 'cabinet', name: 'Golden display cabinet' } };

// Each season has a small collection of its own (seasons.js). They aren't needed for the big one, as they come and go.
export const SEASONAL = SEASONS.map((s) => s.set);
const ALL = [...COLLECTIONS, ...THEMES, ...SEASONAL, GRAND], EARNED = [...ALL, ...TRACK_PRIZES], AT = {}, BY_LOOK = {}, BY_ID = {};
for (const c of COLLECTIONS) { for (const l of c.looks.split(' ')) BY_LOOK[l] = c; c.items.forEach(([id, name], tier) => { BY_ID[id] = { id, name, tier, set: c }; }); }
for (const c of SEASONAL) c.items.forEach(([id, name], i) => { BY_ID[id] = { id, name, tier: c.tiers[i], odds: c.odds[i], set: c }; });
for (const x of ALL) AT[x.id] = x;
export const collectionAt = (look) => BY_LOOK[look] || null; // null for wild spots, which have none
export const artifactOf = (id) => BY_ID[id];
const EVERY = COLLECTIONS.flatMap((c) => c.items.map(([id]) => id));
export const TOTAL = EVERY.length;
export const artIds = (kind) => EARNED.filter((x) => x.prize.kind === kind).map((x) => x.prize.id); // what they can earn, of one kind
export const ART_PRIZES = EARNED.map((x) => ({ ...x.prize, from: x }));

export const countOf = (p, id) => p?.arts?.[id] || 0;
export const foundIn = (p, c) => c.items.filter(([id]) => countOf(p, id)).length;
export const foundAll = (p) => COLLECTIONS.reduce((a, c) => a + foundIn(p, c), 0);
export const needsOf = (x) => x.needs || (x.items ? x.items.map(([id]) => id) : EVERY);
export const isDone = (p, x) => !!p?.artDone?.[x.id];
export const artTitles = (p) => [...COLLECTIONS, ...SEASONAL, ...TRACK_PRIZES.filter((x) => x.title), GRAND].filter((x) => isDone(p, x)).map((x) => x.title); // the grandest last

export const dayOf = (t) => Math.floor(t / 864e5);
// What a place is worth looking in for today: 'new', 'again', or null if you've looked in the last week.
export function lookFor(p, placeId, t) {
  const at = p?.artAt?.[placeId]; return at == null ? 'new' : dayOf(t) - at >= ARTIFACTS.wait ? 'again' : null;
}
// Which of the six: rnd is a number from 0 to 1. by: 'odds', or 'prize' for the weekly prize.
export function pickTier(rnd, by = 'odds') {
  let left = rnd * RARITY.reduce((a, r) => a + r[by], 0);
  for (let i = 0; i < RARITY.length; i++) if ((left -= RARITY[i][by]) < 0) return i;
  return 0;
}
// You've walked up to a place: look for an artifact. Changes p. Returns null if there's nothing to do (looked here lately, or a
// wild spot), else { id } with id null for nothing found.
// season: the one that's on, if any. Some finds are then one of its own instead.
export function lookAround(p, place, t, season = null, rnd = Math.random) {
  const c = collectionAt(place.look), how = c && lookFor(p, place.id, t); if (!how) return null;
  p.artAt = { ...p.artAt, [place.id]: dayOf(t) };
  const hit = how === 'new' ? (p.artDry || 0) >= ARTIFACTS.blanks || rnd() < ARTIFACTS.fresh : rnd() < ARTIFACTS.again;
  if (how === 'new') p.artDry = hit ? 0 : (p.artDry || 0) + 1;
  return { id: hit ? season && rnd() < FIND ? pickSeasonal(season, rnd()) : c.items[pickTier(rnd())][0] : null };
}
// Puts one in your collection. Returns { first, done: everything it finished }, with those prizes handed over.
export function addArtifact(p, id, t) {
  p.arts = { ...p.arts, [id]: countOf(p, id) + 1 };
  const done = p.arts[id] > 1 ? [] : ALL.filter((x) => !isDone(p, x) && needsOf(x).every((k) => countOf(p, k)));
  for (const x of done) { p.artDone = { ...p.artDone, [x.id]: t }; p.got = { ...p.got, [`${x.prize.kind}-${x.prize.id}`]: t }; }
  return { first: p.arts[id] === 1, done };
}
