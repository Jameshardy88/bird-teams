// What expeditions are for: finishing a region's keepsakes gives a title and a lasting bonus, and its goods buy a backpack,
// a decoration for your nests and supplies for a trip. None of it helps in a fight.
// Prices are set so supplies cost about one Gather trip to that region, a backpack five and a decoration ten.
export const GOODS = {
  europe: {
    set: { title: 'Grand Tourist', says: 'room for 500 more of each resource', store: 500 },
    kit: { name: 'Olive picnic', says: '7 points likelier to go well', price: 10, chance: 0.07 },
    pack: { id: 'vineyard', name: 'Vineyard backpack', price: 50 },
    decor: { id: 'fountain', name: 'Stone fountain', price: 100 },
  },
  africa: {
    set: { title: 'Desert Rover', says: '10% more gold from expeditions', gold: 0.1 },
    kit: { name: 'Spice jar', says: 'half as much gold again', price: 15, gold: 0.5 },
    pack: { id: 'desert', name: 'Desert backpack', price: 75 },
    decor: { id: 'pyramid', name: 'Little pyramid', price: 150 },
  },
  asia: {
    set: { title: 'Lantern Keeper', says: 'expeditions are back 8% sooner', quick: 0.08 },
    kit: { name: 'Tea flask', says: 'home 20% sooner', price: 20, quick: 0.2 },
    pack: { id: 'blossom', name: 'Blossom backpack', price: 100 },
    decor: { id: 'lanterns', name: 'Festival lanterns', price: 200 },
  },
  americas: {
    set: { title: 'Canyon Ranger', says: '10% more supplies from expeditions', load: 0.1 },
    kit: { name: 'Hot cocoa', says: 'no birds lost, even in a disaster', price: 25, safe: true },
    pack: { id: 'toucan', name: 'Toucan backpack', price: 125 },
    decor: { id: 'cactus', name: 'Cactus garden', price: 250 },
  },
  south: {
    set: { title: 'Ocean Wanderer', says: 'each nest can send one more expedition at once', slots: 1 },
    kit: { name: 'Lucky coconut', says: 'half as likely again to find a keepsake', price: 30, find: 0.5 },
    pack: { id: 'reef', name: 'Reef backpack', price: 150 },
    decor: { id: 'palm', name: 'Palm tree', price: 300 },
  },
};
export const PACK_IDS = Object.values(GOODS).map((g) => g.pack.id);
// What you've bought is kept in p.got: { 'pack-reef': when, 'decor-palm': when }. p.decorOff: decorations you've put away.
export const owns = (p, kind, id) => !!p?.got?.[`${kind}-${id}`];
export const decorOut = (p) => Object.values(GOODS).map((g) => g.decor.id).filter((id) => owns(p, 'decor', id) && !p.decorOff?.[id]);
