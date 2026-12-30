// What's new, shown once on a card after an update. Newest first. Add an entry with each version players would notice:
// a few short lines in plain words. fix: true for something that was broken, new things have nothing.
export const NEWS = [
  { v: 316, items: [
    { text: 'Zoom right in to see the sky: clouds by day, and stars and the real moon at night.' },
    { text: 'Street lamps now light up the ground after dark.' },
    { text: 'Grass, daisies and pebbles grow by your feet when you zoom in.' },
  ] },
  { v: 315, items: [
    { text: 'You can now tell us what you think: open the menu and tap Feedback.' },
    { text: 'Sign up for emails about updates and future tests, on the Feedback page.' },
    { text: 'Help with the test and earn the Founding Flock title and backpack, yours to keep.' },
  ] },
];
// The news someone hasn't seen: seen is the last version they were told about, now the version they're on.
export const newsSince = (seen, now) => NEWS.filter((n) => n.v > (seen || 0) && n.v <= now);
