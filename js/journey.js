// The team journey: one big trip a week that everyone's finished expeditions add to, however they went. An hour away counts
// as 100 miles. Each player keeps their own total in one small record (cells/trek-<team>-<week>, see store.js) and phones add
// them up, so nobody can write over anybody. The week is the same as the one for events.
// The target is set by how many helped the week before, so it's known from the start and somebody joining in can only help.
// Yours: p.trek = { w, h: hours, n: trips, got: [steps collected], told }, and p.trekWas for the week before.
import { tidy } from './store.js?v=326';
import { weekOf } from './events.js?v=326';
export const MILES = 100;
export const EACH = 60; // hours for each player who helped last week
const STARTERS = 2; // when nobody did
const MOST = 5000; // hours one player could possibly add in a week; anything more is a broken record
export const STEPS = [{ gold: 20, feathers: 5 }, { gold: 30, feathers: 10 }, { gold: 50, diamonds: 3 }];
export const JOURNEYS = [
  { name: 'Follow the swallows', text: 'All the way south for the winter.', stops: ['The Pyrenees', 'The Sahara', 'South Africa'] },
  { name: 'Along the Silk Road', text: 'The old road that traders took east.', stops: ['Istanbul', 'Samarkand', "Xi'an"] },
  { name: 'Pole to pole', text: 'The route of the Arctic tern, which sees more daylight than any other animal.', stops: ['Iceland', 'West Africa', 'Antarctica'] },
  { name: 'Down the Nile', text: 'From the great lakes to the sea.', stops: ['Lake Victoria', 'Khartoum', 'Cairo'] },
  { name: 'Route 66', text: 'Right across America, with stops for pie.', stops: ['St Louis', 'Santa Fe', 'Santa Monica'] },
  { name: 'The Viking way', text: 'Over cold seas, just as the longships went.', stops: ['Shetland', 'Greenland', 'Newfoundland'] },
  { name: 'Island hopping', text: 'A very long way between places to land.', stops: ['Hawaii', 'Samoa', 'New Zealand'] },
  { name: 'Round the world', text: 'Keep going east until you are home again.', stops: ['India', 'The Pacific', 'Home again'] },
];
export const journeyOf = (w) => JOURNEYS[((w % JOURNEYS.length) + JOURNEYS.length) % JOURNEYS.length];
// Yours for the week we're in, moving last week's along when a new one starts.
export function trekNow(p, t) {
  const w = weekOf(t);
  if (p.trek?.w !== w) { p.trekWas = p.trek?.w === w - 1 ? p.trek : null; p.trek = { w, h: 0, n: 0, got: [], told: 0 }; }
  return p.trek;
}
export function addTrip(p, hours, t) { const k = trekNow(p, t); k.h += hours; k.n++; return hours * MILES; }
export const recOf = (p, k) => ({ lat: 0, lng: 0, name: String(p.name || '').slice(0, 24), h: k.h });
export const recSame = (a, b) => !!a && a.h === b.h && a.name === tidy(b.name); // what we read back has been tidied
const hoursIn = (r) => (Number.isFinite(r?.h) && r.h > 0 ? Math.min(r.h, MOST) : 0);
const helpersIn = (recs) => Object.values(recs || {}).filter((r) => hoursIn(r)).length;
// How a week went. recs: everyone's records, before: everyone's from the week before it, mine: your own total, which is the
// one to trust. alone: playing solo.
export function standing(myId, mine, recs, before, alone = false) {
  const list = Object.entries(recs || {}).filter(([id]) => id !== myId).map(([id, r]) => ({ id, name: String(r?.name || 'A teammate').slice(0, 24), h: hoursIn(r) }));
  if (mine?.h) list.push({ id: myId, h: mine.h, me: true });
  const who = list.filter((x) => x.h).sort((a, b) => b.h - a.h || (a.id < b.id ? -1 : 1)), done = who.reduce((a, x) => a + x.h, 0);
  const goal = EACH * (alone ? 1 : helpersIn(before) || STARTERS), at = STEPS.map((_, i) => (goal * (i + 1)) / STEPS.length);
  const reached = at.filter((x) => done >= x).length;
  const due = mine?.h ? at.map((_, i) => i).filter((i) => i < reached && !mine.got.includes(i)) : [];
  return { who, done, goal, at, reached, due };
}
