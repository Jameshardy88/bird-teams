// What's new, shown once on a card after an update. Newest first. Add an entry with each version players would notice:
// a few short lines in plain words. fix: true for something that was broken, new things have nothing.
export const NEWS = [
  { v: 333, items: [
    { text: 'Low cloud now helps attackers: your birds hide in it and drop out on the defenders.' },
    { text: 'Wind matters in more fights. Try attacking from a nest with the wind behind you.' },
  ] },
  { v: 332, items: [
    { text: 'The real weather now matters in fights: fog hides attackers, rain and storms help defenders, and a strong wind can help either side.' },
    { text: 'See your odds and the forecast before you attack. It\'s the weather when your birds land that counts.' },
    { text: 'Close fights now have some luck in them. Send plenty of birds and you\'ll still win.' },
  ] },
  { v: 331, items: [
    { text: 'New team logos: the small badges now match the 3D birds.' },
  ] },
  { v: 330, items: [
    { text: 'Coming back after a break is calmer: attacks, full stashes and help from teammates are each one message.', fix: true },
    { text: 'Your team comes first in the contest table when it\'s level with another.', fix: true },
  ] },
  { v: 329, items: [
    { text: 'Got more than one nest? Decorate each one its own way.' },
    { text: 'Like how one looks? Copy its layout to all your nests in one tap.' },
  ] },
  { v: 328, items: [
    { text: 'Choose where each decoration stands at your nest: tap the paintbrush, pick one, then Move.' },
    { text: 'Drag it, or tap the ground. Anywhere it fits lights up green.' },
    { text: 'Some decorations that were touching have been moved apart.', fix: true },
  ] },
  { v: 327, items: [
    { text: 'The Pigeon King is heading for St Ives! It starts on Wednesday 6 January at 9 am.' },
    { text: 'When he\'s beaten, you see the big news first, then your rewards.', fix: true },
    { text: 'Rivals\' buildings that sometimes went missing now show up.', fix: true },
  ] },
  { v: 326, items: [
    { text: 'A new wardrobe: see every hat, bag and hairstyle on your own character, under Customise.' },
    { text: 'Try on things you don\'t have yet, and save up to 6 outfits.' },
    { text: 'Tap the paintbrush at your nest to put decorations out or away.' },
  ] },
  { v: 325, items: [
    { text: 'The first season, The Long Frost, runs from 4 January to 1 March.' },
    { text: 'Contest points and daily challenges earn 8 season rewards, up to a bobble hat.' },
    { text: 'Look out for 3 winter artifacts. See the Journal.' },
  ] },
  { v: 324, items: [
    { text: 'Weekly team contests! Every town has its own, from Monday to Monday.' },
    { text: 'Score by holding outposts, fighting, helping, tending trees and walking to places.' },
    { text: 'Earn rewards for your own points, and more if your team wins. See the Journal.' },
  ] },
  { v: 323, items: [
    { text: 'Your nest is better hidden: teammates see your flights go to a spot nearby instead.' },
    { text: 'Tighter safety checks on everything other players\' phones send you.', fix: true },
  ] },
  { v: 322, items: [
    { text: 'Artifacts! Walk up to real places to find 60 little treasures.' },
    { text: 'Finish collections to earn titles, hats, backpacks and nest decorations.' },
    { text: 'An artifact is now a choice for your weekly prize.' },
  ] },
  { v: 321, items: [
    { text: 'Add Bird Teams to your phone like any other app: see Settings.' },
    { text: 'Clear steps to follow if your location is blocked.' },
    { text: 'Signing in by email now works in the iPhone app.', fix: true },
  ] },
  { v: 320, items: [
    { text: 'The game opens faster once you have played a couple of times.' },
    { text: 'Rain, cloud and fog are much easier on your phone.' },
    { text: 'Big flat roofs now have skylights, vents and little huts.' },
  ] },
  { v: 319, items: [
    { text: 'Daily challenges and streaks now pay more as you level up.' },
    { text: 'Finish a full week in a row and pick your own prize.' },
    { text: 'Your first full week earns a Royal Egg, and so does every 4 weeks in a row after that.' },
  ] },
  { v: 318, items: [
    { text: '"Guide me there" now works for your nests and travel camp.' },
    { text: 'If the building you\'re heading for has gone, your guide stops and tells you.', fix: true },
  ] },
  { v: 317, items: [
    { text: 'Top up all: send birds to all your outposts at once, from the Outposts tab.' },
    { text: 'Been away? Pigeons give you at least 20 minutes, and one card tells you what you missed.' },
    { text: 'Beat pigeons easily and you lose no birds.' },
    { text: 'Missed a day? Keep your streak for a few diamonds.' },
  ] },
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
