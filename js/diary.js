// The diary a flock keeps on an expedition, and the one choice you can make while it's away. Everything is worked out from
// the trip's id and the time, so nothing is saved except your answer: e.pick is { bold, at, f } (f: how far along they were).
import { hash, seeded } from './rules.js?v=296';

// How far through the trip (0 to 1) each thing happens. You can answer from ask until close.
export const WHEN = { off: 0, leg: 0.1, ask: 0.2, leg2: 0.35, arrive: 0.5, close: 0.85, after: 0.88, near: 0.95 };
export const SAFER = 0.05; // the safe answer adds this to the chance of a good trip. Not answering counts as the safe one.

// The choices. safe and bold are the two buttons, each with the line it adds to the diary later on.
// bold also has what it does. chance: added to the chance of a good trip. sooner: the share of the time left that it saves.
// load, gold, goods, find: times as much supplies, gold, trade goods and keepsake chance. joins: extra birds that may stay.
// at: only in this region.
export const CHOICES = [
  { id: 'storm', text: 'A gull says there is a big storm on our way home. Which way should we go?',
    safe: { name: 'Go round it', line: 'Went the long way round the storm. Dry feathers all the way.' },
    bold: { name: 'Push through', line: 'Straight through the storm! Soaked, but well ahead of time.', sooner: 0.25, chance: -0.1 } },
  { id: 'wind', text: 'There is a fast wind blowing towards home, but it is high up where the air is freezing.',
    safe: { name: 'Stay low and warm', line: 'Took it slowly, low over the fields. Nobody caught a cold.' },
    bold: { name: 'Ride the wind', line: 'What a ride! Icicles on our beaks, but we have never flown so fast.', sooner: 0.25, chance: -0.1 } },
  { id: 'ruin', text: 'A magpie told us about something shiny in an old ruin, just off our route home.',
    safe: { name: 'Stick to the route', line: 'Flew past the old ruin without stopping. Very sensible.' },
    bold: { name: 'Go and look', line: 'Had a good poke around the old ruin. Dusty, dark and very exciting.', find: 2, chance: -0.1 } },
  { id: 'baskets', text: 'There is far more here than we planned to carry. Should we take extra?',
    safe: { name: 'Travel light', line: 'Kept the baskets light, so everyone is still full of energy.' },
    bold: { name: 'Fill every basket', line: 'The baskets are heavy and our wings ache, but just look at it all.', load: 1.35, chance: -0.1 } },
  { id: 'hawk', text: 'Word is that a grumpy hawk guards a pile of gold near our route home.',
    safe: { name: 'Keep well clear', line: 'Gave the grumpy hawk plenty of room. It glared at us anyway.' },
    bold: { name: 'Sneak some away', line: 'Tiptoed past the sleeping hawk with our pockets jingling.', gold: 1.6, chance: -0.1 } },
  { id: 'chick', text: 'A young bird has lost its flock, and is asking to come home with us.',
    safe: { name: 'Find its flock', line: 'Found the young bird a friendly flock nearby. Lots of waving.' },
    bold: { name: 'Bring it along', line: 'Our new friend is slow, but sings beautifully.', joins: 1, chance: -0.08 } },
  { id: 'stall', text: 'The local birds would love to trade, but it means staying up late.',
    safe: { name: 'Get some sleep', line: 'Early to bed. Everyone feels fresh.' },
    bold: { name: 'Open a stall', line: 'Traded until midnight. Very tired, very pleased.', goods: 2, chance: -0.08 } },
  { id: 'bakery', at: 'europe', text: 'A village on our way home is holding a harvest fair. The leftovers look wonderful, but so do the cats.',
    safe: { name: 'Avoid the cats', line: 'Admired the harvest fair from a high roof, well away from the cats.' },
    bold: { name: 'Raid the leftovers', line: 'Swooped in, filled up and got out. The cats never stood a chance.', load: 1.35, chance: -0.1 } },
  { id: 'sand', at: 'africa', text: 'A sandstorm is crossing our route home.',
    safe: { name: 'Shelter in a cave', line: 'Waited in a cool cave until the sandstorm blew over. Told stories.' },
    bold: { name: 'Fly over the top', line: 'Climbed right over the sandstorm. It looked like a golden sea.', sooner: 0.25, chance: -0.1 } },
  { id: 'lanterns', at: 'asia', text: 'Tonight there is a lantern festival. It is crowded, but people say you can find little treasures there.',
    safe: { name: 'Watch from a tree', line: 'Watched the lanterns float by from a quiet tree.' },
    bold: { name: 'Join the festival', line: 'Flew between a thousand lanterns. Only one singed tail.', find: 2, chance: -0.1 } },
  { id: 'gorge', at: 'americas', text: 'A condor knows a short cut through a narrow gorge.',
    safe: { name: 'Take the wide valley', line: 'Took the wide valley. Lovely views and no bumps.' },
    bold: { name: 'Take the short cut', line: 'Whooshed through the gorge in single file. Do not look down.', sooner: 0.25, chance: -0.1 } },
  { id: 'island', at: 'south', text: 'A penguin drew us a map to a little island with a cross marked on it.',
    safe: { name: 'Keep the map', line: 'Kept the map as a souvenir. The penguin seemed to understand.' },
    bold: { name: 'Follow the map', line: 'Dug where the cross was. Sand absolutely everywhere.', find: 2, chance: -0.1 } },
];
const LEGS = {
  any: ['Met some geese going the other way. They said hello, very loudly.', 'Shared crumbs on a church roof. Someone snored all night.', 'Flew above the clouds this morning. Nothing but blue.', 'Raced a train for a while. We nearly won.', 'Rested on a ship. The captain gave us biscuits.', 'Got a bit lost, then asked a pigeon. Pigeons always know.'],
  europe: ['Followed a long river past castles and vineyards.', 'Slept in a windmill. It was a bit draughty.'],
  africa: ['Crossed the sea and felt the air turn warm.', 'Rested by a pool under some palm trees.'],
  asia: ['Flew past mountains so tall that we had to look up.', 'Followed a night market by its smell. Delicious.'],
  americas: ['The ocean goes on and on. We took turns at the front.', 'Followed a pod of whales for half the morning.'],
  south: ['Hopped from one tiny island to the next.', 'Flying fish! We were very confused.'],
};
const ARRIVE = {
  stonehenge: 'We made it! These stones have stood for over 4,000 years, and they make fine perches.',
  eiffel: 'We made it! The tower is about 330 metres tall, and very windy at the top.',
  colosseum: 'We made it! Tens of thousands of people once filled these seats. Today it was us and a cat.',
  fjords: 'We made it! Steep cliffs, deep blue water, and waterfalls on both sides.',
  giza: 'We made it! The Great Pyramid was the tallest thing people had ever built for thousands of years.',
  petra: 'We made it! Whole buildings, carved right into the pink rock.',
  serengeti: 'We made it! Wildebeest as far as we can see, all walking the same way.',
  victoria: 'We made it! Its local name means "the smoke that thunders". We are soaked.',
  taj: 'We made it! The white marble turned pink as the sun came up.',
  angkor: 'We made it! A huge old temple, with the jungle growing all around it.',
  wall: 'We made it! We followed the wall for hours and never saw the end.',
  fuji: "We made it! Japan's tallest mountain, poking out above the clouds.",
  liberty: 'We made it! We rested up by the torch. The statue was a present from France.',
  canyon: 'We made it! It is over a mile deep. Our echoes are still going.',
  machu: 'We made it! An old Inca town, high in the mountains. The llamas were not impressed by us.',
  amazon: 'We made it! Treetops all the way to the edge of the sky, and parrots everywhere.',
  uluru: 'We made it! The great rock glowed bright red as the sun went down.',
  reef: 'We made it! The biggest coral reef in the world, in every colour there is.',
  sydney: 'We made it! The roof looks like sails, and has over a million tiles. We counted some.',
  antarctica: 'We made it! No trees to land on, so the penguins made room for us.',
};
const NEAR = ['We can smell home from here.', 'Those are our hills! Nearly there.', 'Everyone is singing. Not well, but loudly.', 'One last stop, then home for supper.'];

const pickFrom = (list, rnd) => list[Math.floor(rnd() * list.length)];
// This trip's own mix of lines and its choice, always the same for the same trip. region: the id of its region.
function storyOf(e, region) {
  const rnd = seeded(hash('diary' + e.id));
  return { leg: pickFrom(LEGS.any, rnd), leg2: pickFrom(LEGS[region] || LEGS.any, rnd), choice: pickFrom(CHOICES.filter((c) => !c.at || c.at === region), rnd), near: pickFrom(NEAR, rnd) };
}
export const choiceOf = (e, region) => storyOf(e, region).choice;

// How far along a trip is (0 to 1), and the time it reaches a point. A bold answer can bring the end forward, so
// the part before you answered and the part after it run at different speeds.
export function progressOf(e, t) {
  const k = e.pick, f = !k ? (t - e.start) / (e.end - e.start) : t <= k.at ? (k.f * (t - e.start)) / (k.at - e.start) : k.f + ((1 - k.f) * (t - k.at)) / (e.end - k.at);
  return Math.max(0, Math.min(1, f));
}
export function timeAt(e, f) {
  const k = e.pick; if (!k) return e.start + f * (e.end - e.start);
  return f <= k.f ? e.start + (f / k.f) * (k.at - e.start) : k.at + ((f - k.f) / (1 - k.f)) * (e.end - k.at);
}
// Is the flock waiting for an answer?
export function asking(e, t) { const f = progressOf(e, t); return !e.pick && f >= WHEN.ask && f < WHEN.close; }
// Send your answer. Returns false if it's too early or too late.
export function answer(e, region, bold, t) {
  if (!asking(e, t)) return false;
  e.pick = { bold: !!bold, at: t, f: progressOf(e, t) };
  if (bold) e.end = Math.round(e.end - (e.end - t) * (choiceOf(e, region).bold.sooner || 0));
  return true;
}
// The chance of a good trip after an answer (never under 10%, and safe answers don't go over the usual 95%).
export const chanceWith = (chance, effect) => Math.max(0.1, Math.min(0.95, chance + (effect ? effect.chance || 0 : SAFER)));
// What the answer changes. No answer counts as the safe one.
export function choiceEffect(e, region) {
  const b = e.pick?.bold ? choiceOf(e, region).bold : null;
  return { chance: chanceWith(e.chance, b), load: b?.load || 1, gold: b?.gold || 1, goods: b?.goods || 1, find: b?.find || 1, joins: b?.joins || 0 };
}
// The diary so far, oldest first: [{ at, text, home }]. home: your own message rather than theirs.
export function diaryOf(e, region, placeName, t) {
  const s = storyOf(e, region), f = progressOf(e, t), out = [], c = s.choice;
  const add = (when, text, home = false) => { if (f >= when) out.push({ at: timeAt(e, when), text, home }); };
  add(WHEN.off, `Off we go!${e.lead ? ` ${e.lead} is in front.` : ''} Next stop, ${placeName}.`);
  add(WHEN.leg, s.leg);
  add(WHEN.ask, c.text);
  if (e.pick) add(e.pick.f, c[e.pick.bold ? 'bold' : 'safe'].name, true);
  add(WHEN.leg2, s.leg2);
  add(WHEN.arrive, ARRIVE[e.dest] || 'We made it!');
  if (!e.pick) add(WHEN.close, 'No word from home, so we will play it safe.');
  add(WHEN.after, c[e.pick?.bold ? 'bold' : 'safe'].line);
  add(WHEN.near, s.near);
  return out.sort((a, b) => a.at - b.at);
}
