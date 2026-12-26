// Two things going on in the world each week, one near and one far, that make trips to a place better for that week.
// Everyone gets the same ones, worked out from the date. A week starts on Monday, at midnight UTC.
// months: only at that time of year (1 is January). gold, load, goods, find: added to the usual amount (0.5 is half as much again).
// joins: birds that may join you.
const NEAR = [
  { id: 'lights', dest: 'fjords', months: [10, 11, 12, 1, 2, 3], name: 'Northern lights', text: 'The sky is dancing over the fjords.', find: 0.6 },
  { id: 'tower', dest: 'eiffel', name: 'Tower light show', text: 'The whole tower is sparkling, and the crowds are generous.', gold: 0.5 },
  { id: 'herds', dest: 'serengeti', name: 'The great migration', text: 'So many animals on the move that birds are getting left behind.', joins: 2 },
  { id: 'market', dest: 'colosseum', name: 'Market week in Rome', text: 'Stalls all round the Colosseum, piled high.', goods: 1 },
  { id: 'moon', dest: 'giza', name: 'Moonlit pyramids', text: 'A bright moon, and something is glinting in the sand.', find: 0.5 },
  { id: 'solstice', dest: 'stonehenge', months: [6, 12], name: 'Solstice at Stonehenge', text: 'The sun lines up with the stones.', find: 0.6 },
  { id: 'candles', dest: 'petra', name: 'Petra by candlelight', text: 'Thousands of candles, and traders from everywhere.', goods: 1 },
  { id: 'rainbow', dest: 'victoria', name: 'Rainbow week', text: 'Rainbows over the falls. Yes, there is gold at the end.', gold: 0.5 },
];
const FAR = [
  { id: 'blossom', dest: 'fuji', months: [3, 4], name: 'Cherry blossom season', text: 'Everything around Mount Fuji has turned pink.', find: 0.6 },
  { id: 'kites', dest: 'taj', name: 'Kite festival', text: 'The sky is full of kites, and prizes for good flying.', gold: 0.5 },
  { id: 'chicks', dest: 'antarctica', months: [12, 1, 2], name: 'Penguin chicks', text: 'The penguins are busy, and a few lost birds need a home.', joins: 2 },
  { id: 'fruit', dest: 'amazon', name: 'Fruit season', text: 'The trees are heavy with fruit.', load: 0.5 },
  { id: 'boats', dest: 'angkor', name: 'Boat races', text: 'Everyone has come to the river to race and to trade.', goods: 1 },
  { id: 'coral', dest: 'reef', name: 'Coral bloom', text: 'The whole reef is glowing at night.', find: 0.5 },
  { id: 'stars', dest: 'canyon', name: 'Shooting stars', text: 'Star after star over the canyon. Some may have landed.', find: 0.5 },
  { id: 'llamas', dest: 'machu', name: 'Llama fair', text: 'Hundreds of llamas, all carrying something to sell.', goods: 1 },
  { id: 'concert', dest: 'sydney', name: 'Harbour concert', text: 'Music all night, and people keep throwing coins.', gold: 0.5 },
  { id: 'flowers', dest: 'uluru', name: 'Desert flowers', text: 'After the rain, the red desert is full of food.', load: 0.5 },
];
const WEEK = 7 * 86400e3, MONDAY = Date.UTC(2024, 0, 1); // a Monday
export const POSTCARD = { gold: 20, diamonds: 2 }; // for the first trip back from each event
export const weekOf = (t) => Math.floor((t - MONDAY) / WEEK);
export const weekEnds = (t) => MONDAY + (weekOf(t) + 1) * WEEK;
// Week by week from the start, whichever has waited longest (of those in season) goes next, so nothing comes round
// again too soon and seasonal ones turn up when their season starts. Phones all get the same answer.
const runs = new Map([[NEAR, []], [FAR, []]]);
function pick(list, w) {
  const run = runs.get(list);
  while (run.length <= w) {
    const n = run.length, month = new Date(MONDAY + n * WEEK).getUTCMonth() + 1, on = list.filter((e) => !e.months || e.months.includes(month));
    run.push(on.reduce((a, e) => (run.lastIndexOf(e) < run.lastIndexOf(a) ? e : a)));
  }
  return run[w];
}
export const eventsNow = (t) => { const w = Math.max(0, weekOf(t)); return [pick(NEAR, w), pick(FAR, w)]; };
export const eventAt = (dest, t) => eventsNow(t).find((e) => e.dest === dest) || null;
export const eventKey = (e, t) => `${weekOf(t)}-${e.id}`; // names this week's one, for its postcard
export function eventSays(e) {
  if (e.gold) return `${Math.round(e.gold * 100)}% more gold`;
  if (e.load) return `${Math.round(e.load * 100)}% more supplies`;
  if (e.goods) return 'twice the trade goods';
  if (e.find) return `keepsakes ${Math.round(e.find * 100)}% likelier`;
  return `${e.joins} birds may join you`;
}
