// What expeditions are for: finishing a region's keepsakes gives a title and a lasting bonus, and its goods buy a backpack, a hat,
// a decoration for your nests and supplies for a trip. None of it helps in a fight.
// Prices are set so supplies cost about one Gather trip to that region, a backpack five, a hat seven or eight and a decoration ten.
import { realNests } from './camp.js?v=331';
import { statueTier } from './king.js?v=331';
import { coinIds } from './coins.js?v=331';
import { artIds } from './artifacts.js?v=331';
export const GOODS = {
  europe: {
    set: { title: 'Grand Tourist', says: 'room for 500 more of each resource', store: 500 },
    kit: { name: 'Olive picnic', says: '7 points likelier to go well', price: 10, chance: 0.07 },
    pack: { id: 'vineyard', name: 'Vineyard backpack', price: 50 },
    hat: { id: 'viking', name: 'Viking helmet', price: 75 },
    decor: { id: 'fountain', name: 'Stone fountain', price: 100 },
  },
  africa: {
    set: { title: 'Desert Rover', says: '10% more gold from expeditions', gold: 0.1 },
    kit: { name: 'Spice jar', says: 'half as much gold again', price: 15, gold: 0.5 },
    pack: { id: 'desert', name: 'Desert backpack', price: 75 },
    hat: { id: 'pharaoh', name: 'Pharaoh headdress', price: 110 },
    decor: { id: 'pyramid', name: 'Little pyramid', price: 150 },
  },
  asia: {
    set: { title: 'Lantern Keeper', says: 'expeditions are back 8% sooner', quick: 0.08 },
    kit: { name: 'Tea flask', says: 'home 20% sooner', price: 20, quick: 0.2 },
    pack: { id: 'blossom', name: 'Blossom backpack', price: 100 },
    hat: { id: 'bamboo', name: 'Bamboo hat', price: 150 },
    decor: { id: 'lanterns', name: 'Festival lanterns', price: 200 },
  },
  americas: {
    set: { title: 'Canyon Ranger', says: '10% more supplies from expeditions', load: 0.1 },
    kit: { name: 'Hot cocoa', says: 'no birds lost, even in a disaster', price: 25, safe: true },
    pack: { id: 'toucan', name: 'Toucan backpack', price: 125 },
    hat: { id: 'ranger', name: 'Ranger hat', price: 185 },
    decor: { id: 'cactus', name: 'Cactus garden', price: 250 },
  },
  south: {
    set: { title: 'Ocean Wanderer', says: 'each nest can send one more expedition at once', slots: 1 },
    kit: { name: 'Lucky coconut', says: 'half as likely again to find a keepsake', price: 30, find: 0.5 },
    pack: { id: 'reef', name: 'Reef backpack', price: 150 },
    hat: { id: 'penguin', name: 'Penguin hat', price: 225 },
    decor: { id: 'palm', name: 'Palm tree', price: 300 },
  },
};
export const WORN = { pack: 'brown', hat: 'none' }; // the kinds you wear, and what you go back to when you take one off
// What you've bought is kept in p.got: { 'pack-reef': when, 'decor-palm': when }.
export const owns = (p, kind, id) => !!p?.got?.[`${kind}-${id}`];
// The statue for beating the Pigeon King isn't bought, so it's there once it's won: 'statue1' for stone up to 'statue5'.
// Each nest has its own layout once you change it: nest.decor = { own: 1, off: { id: true }, at: { id: [x, z] } }, with what's put away and the spots
// you've chosen. Until then it follows the shared one in p.decorOff and p.decorAt. Something new comes out at every nest. (own is there because
// Firebase drops anything empty.)
export const layoutOf = (p, n) => (n?.decor?.own ? { off: n.decor.off || {}, at: n.decor.at || {} } : { off: p.decorOff || {}, at: p.decorAt || {} });
export function setLayout(p, n, { off, at }, own) { // own: from now on this nest goes its own way
  if (n.decor?.own || own) { n.decor = { own: 1, off: { ...off }, at: { ...at } }; return; }
  p.decorOff = { ...off }; p.decorAt = { ...at }; if (!Object.keys(at).length) delete p.decorAt;
}
// Do all your nests look the same?
const plain = ({ off, at }) => JSON.stringify([Object.keys(off).filter((k) => off[k]).sort(), Object.keys(at).filter((k) => at[k]).sort().map((k) => [k, at[k]])]);
export const allAlike = (p) => new Set(realNests(p).map((n) => plain(layoutOf(p, n)))).size < 2;
// The same layout at all your nests again.
export function shareLayout(p, n) { const l = layoutOf(p, n); for (const x of realNests(p)) delete x.decor; setLayout(p, {}, l); }
// From the shops, which put something out or away at all your nests at once. Is it out at any of them?
export const decorOn = (p, id) => { const all = realNests(p); return all.length ? all.some((n) => !layoutOf(p, n).off[id]) : !p.decorOff?.[id]; };
export function flipDecor(p, id) { const off = decorOn(p, id); p.decorOff = { ...p.decorOff, [id]: off }; for (const n of realNests(p)) if (n.decor?.own) n.decor = { ...n.decor, off: { ...n.decor.off, [id]: off } }; }
// What's out at a nest.
export const decorOut = (p, n) => { const { off } = layoutOf(p, n); return [...(statueTier(p) && !off.statue ? ['statue' + statueTier(p)] : []), ...[...Object.values(GOODS).map((g) => g.decor.id), ...coinIds('decor'), ...artIds('decor')].filter((id) => owns(p, 'decor', id) && !off[id])]; };
