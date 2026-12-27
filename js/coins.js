// King's Coins: everyone who helps at a Pigeon King event (king.js) earns some, and this is what they buy. Decorations and things
// to wear are only for show, and yours for good. The one thing for keen collectors is rolling a Royal Bird's stat again.
// Kept in p.coins, and p.coinsTest for coins from pretend events. What you've bought is in p.got, the same as things from the
// expedition shop (goods.js), p.tent is the look your travel camp has on, and p.gotTest marks what pretend coins paid for.
export const COINS = { win: 30, here: 20, lose: 10, per: 5, most: 60, reroll: 60, guard: 5 }; // per: a coin for every 5 points of effort, up to 60 more. guard: for a group of Royal Guards that dropped no token
export const COIN_ITEMS = [ // shelf: they take turns, so everything is back within four weeks
  { kind: 'decor', id: 'chest', name: 'Treasure chest', price: 120, shelf: 0 },
  { kind: 'decor', id: 'throne', name: 'Royal throne', price: 200, shelf: 0 },
  { kind: 'hat', id: 'crown', name: 'Royal crown', price: 300, shelf: 0 },
  { kind: 'pack', id: 'royal', name: 'Royal purple backpack', price: 90, shelf: 0 },
  { kind: 'tent', id: 'bigtop', name: 'Royal big top', price: 160, shelf: 0 },
  { kind: 'decor', id: 'topiary', name: 'Pigeon topiary', price: 140, shelf: 1 },
  { kind: 'decor', id: 'cage', name: 'Golden cage', price: 180, shelf: 1 },
  { kind: 'hat', id: 'jester', name: 'Jester hat', price: 220, shelf: 1 },
  { kind: 'pack', id: 'midnight', name: 'Midnight backpack', price: 90, shelf: 1 },
  { kind: 'tent', id: 'starry', name: 'Starry night tent', price: 160, shelf: 1 },
];
export const coinIds = (kind) => COIN_ITEMS.filter((x) => x.kind === kind).map((x) => x.id);
// What one event pays. Losing still pays, and being there in person pays a little more.
export function coinsFor(k) {
  const e = Math.round(k.did?.effort || 0); if (!e) return 0;
  return (k.beaten ? COINS.win + (k.did?.here > 0 ? COINS.here : 0) : COINS.lose) + Math.min(COINS.most, Math.floor(e / COINS.per));
}
// New stock every second Wednesday at midday UTC, at the same moment for everyone. skip: for testing, how many changes ahead.
const FIRST = Date.UTC(2026, 0, 7, 12), EVERY = 14 * 864e5;
export const stockNow = (t, skip = 0) => { const n = Math.floor((t - FIRST) / EVERY) + skip; return COIN_ITEMS.filter((x) => x.shelf === ((n % 2) + 2) % 2); };
export const stockEnds = (t) => FIRST + (Math.floor((t - FIRST) / EVERY) + 1) * EVERY;
export const coinsOf = (p) => p?.coins || 0;
export const pretendOf = (p) => p?.coinsTest || 0;
// Pays from one kind of coin or the other, never a mix. test: which kind, or leave it out to use pretend coins first. Says how it was paid, or null.
export function payCoins(p, price, test) {
  if (test !== false && pretendOf(p) >= price) { p.coinsTest -= price; return 'test'; }
  if (test !== true && coinsOf(p) >= price) { p.coins -= price; return 'real'; }
  return null;
}
export function buyItem(p, it, t) {
  const key = `${it.kind}-${it.id}`; if (p.got?.[key]) return false;
  const how = payCoins(p, it.price); if (!how) return false;
  p.got = { ...p.got, [key]: t }; if (how === 'test') p.gotTest = { ...p.gotTest, [key]: 1 };
  return true;
}
// Takes away pretend coins and everything they bought.
export function dropPretend(p, worn) {
  for (const key of Object.keys(p.gotTest || {})) {
    const [kind, id] = key.split('-'); p.got = { ...p.got }; delete p.got[key];
    if (kind === 'tent' && p.tent === id) delete p.tent;
    if (p.look?.[kind] === id) p.look = { ...p.look, [kind]: worn[kind] };
  }
  delete p.coinsTest; delete p.gotTest; delete p.stockSkip;
}
export const coinPic = (size = 20) => `<svg class="kcoin" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#4c1d95"/><circle cx="12" cy="12" r="9.200" fill="#8b5cf6"/><circle cx="12" cy="12" r="7.600" fill="#6d28d9"/><path d="M6.600 15.500 5.800 8.600l3.500 2.600L12 6.800l2.700 4.400 3.500-2.600-.8 6.900z" fill="#ffd43b" stroke="#a86a00" stroke-width=".7" stroke-linejoin="round"/><rect x="6.800" y="15.700" width="10.400" height="1.700" rx=".6" fill="#ffb300"/></svg>`;
