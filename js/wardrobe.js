// The Wardrobe (your profile, under Customise) and Decorate (on your nest's page): everything you can wear or put out, as pictures,
// what's yours first and then what's left to get and where it comes from. Only the lists and the pages; app.js draws the pictures and does the rest.
//
// To add something new, put it where it's earned (goods.js, coins.js, artifacts.js or seasons.js) and it turns up here by itself.
// How each nest is decorated is in js/goods.js (layoutOf).
// Saved outfits are in p.outfits: { a: look, b: look, ... }.
import { LOOKS } from './models.js?v=333';
import { GOODS, owns } from './goods.js?v=333';
import { ROUTES } from './expeditions.js?v=333';
import { COIN_ITEMS, coinsOf, pretendOf, stockNow } from './coins.js?v=333';
import { ART_PRIZES, needsOf, countOf } from './artifacts.js?v=333';
import { TIERS, FRIEND_LEVEL, packsOf } from './invites.js?v=333';
import { STATUES, statueTier } from './king.js?v=333';

const svg = (d) => `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const CATS = {
  you: ['You', svg('<circle cx="12" cy="8" r="4.500"/><path d="M4 21c0-5 3.500-7.500 8-7.500s8 2.500 8 7.500"/>')],
  hair: ['Hair', svg('<circle cx="6.500" cy="17.500" r="3"/><circle cx="17.500" cy="17.500" r="3"/><path d="M8.300 15 16 3M15.700 15 8 3"/>')],
  clothes: ['Clothes', svg('<path d="M7 3h10l2 18h-5.500L12 10l-1.500 11H5z"/><path d="M6.700 6.500h10.600"/>')],
  hat: ['Hats', svg('<path d="M6.500 16 8 5.500c2.500-1.500 5.500-1.500 8 0L17.500 16"/><path d="M2 16.500c5 3.500 15 3.500 20 0"/><path d="M7 12.500c3 1.200 7 1.200 10 0"/>')],
  pack: ['Bags', svg('<rect x="5" y="6.500" width="14" height="14.500" rx="4"/><path d="M9 6.500V5a3 3 0 0 1 6 0v1.500M5 13h14M10 13v2.500h4V13"/>')],
  title: ['Titles', svg('<circle cx="12" cy="9" r="6"/><path d="m8.500 14-1.500 7.500 5-2.700 5 2.700L15.500 14"/>')],
  outfits: ['Outfits', svg('<path d="M12 9V7.500a2.300 2.300 0 1 0-2.300-2.300M12 9 2.500 16.500c-1 .9-.4 2.500 1 2.500h17c1.400 0 2-1.600 1-2.500z"/>')],
  nest: ['Nests', svg('<path d="M3 11.500 12 4l9 7.500M5.500 10v10.500h13V10M10 20.500V15h4v5.500"/>')],
};
export const brushPic = svg('<path d="M20.500 3.500c-4 1.500-8 5.500-9.800 9l2.800 2.800c3.500-1.800 6-6.800 7-11.800zM9.500 13.500c-3.500-.3-4 3-6.500 5.500 3.500 2.500 9 1.500 9.300-2.700"/>');

const HER_HAIR = { short: 'Bob', buzzed: 'Buzzed', long: 'Braid', buns: 'Buns' };
const WORDS = { body: { m: 'Man', f: 'Woman' }, hairStyle: { short: 'Windswept', buzzed: 'Buzzed', long: 'Long', buns: 'Bun' }, hood: { up: 'On', down: 'Off' }, beard: { false: 'No beard', true: 'Beard' } };
const COLOURS = { skin: 'Skin', hair: 'Hair colour', legs: 'Trousers' };
export const lookOf = (look) => { const l = look || {}; return { body: 'm', skin: '#f1c19a', hair: '#5a3418', legs: '#3d5a80', hairStyle: l.body === 'f' ? 'long' : 'short', beard: false, hood: 'up', hat: 'none', pack: 'brown', ...l }; }; // with what you get when you haven't chosen

// ---- where things come from ----
const small = (t) => t[0].toLowerCase() + t.slice(1), cap = (t) => t[0].toUpperCase() + t.slice(1);
const SOURCES = {}; // 'hat-viking': { name, see(p, on), how(p, on) => [words, act, button] }. see: whether it's shown before you have it
for (const r of ROUTES) for (const kind of ['pack', 'hat', 'decor']) {
  const it = GOODS[r.id][kind];
  SOURCES[`${kind}-${it.id}`] = { name: it.name, see: (p, on) => on.trips, how: (p) => [`Expedition shop: ${it.price} ${r.goods.name}. You have ${Math.floor(p.goods?.[r.goods.id] || 0)}.`, 'shop', 'Shop'] };
}
for (const it of COIN_ITEMS) SOURCES[`${it.kind}-${it.id}`] = { name: it.name, see: (p, on) => on.king, how: (p, on) => [stockNow(on.t, p.stockSkip).includes(it) ? `King's shop: ${it.price} King's Coins. You have ${Math.max(coinsOf(p), pretendOf(p))}.` : `King's shop: ${it.price} King's Coins. Back in stock soon.`, 'kshop', 'Shop'] };
for (const it of ART_PRIZES) {
  const x = it.from, need = needsOf(x), season = !!x.track || !!x.tiers;
  SOURCES[`${it.kind}-${it.id}`] = { name: it.name, see: (p, on) => !season || (!!on.season && (x.track ? x.id.startsWith(on.season + '-') : x.id === on.season)),
    how: (p) => (x.track ? [`Step ${x.track} of the season, ${x.name}.`, 'season', 'Season'] : [`Find all the ${x.id === 'grand' ? '' : `${x.name.replace(/^The /, '')} `}artifacts: ${need.filter((id) => countOf(p, id)).length} of ${need.length} so far.`, 'arts', 'Artifacts']) };
}
for (const t of TIERS) if (t.pack) SOURCES['pack-' + t.pack] = { name: `${cap(t.pack === 'gold' ? 'golden' : t.pack)} backpack`, see: () => true, how: () => [`Invite ${t.n} friends who reach level ${FRIEND_LEVEL}.`, 'friends', 'Invite'] };
SOURCES['pack-founder'] = { name: 'Founding Flock backpack', see: () => false, how: () => ['For the first testers.'] };
SOURCES['decor-statue'] = { name: 'Pigeon King statue', see: (p, on) => on.king, how: () => ['Help beat the Pigeon King once to win it.'] };
const FREE = { 'hat-none': 'No hat', 'pack-none': 'No backpack', 'pack-brown': 'Brown backpack', 'pack-green': 'Green backpack', 'pack-red': 'Red backpack', 'tent-plain': 'Canvas tent' };

export const has = (p, kind, id) => !!FREE[`${kind}-${id}`] || (id === 'statue' ? statueTier(p) > 0 : packsOf(p).includes(id) && kind === 'pack') || owns(p, kind, id);
export const nameOf = (kind, id) => FREE[`${kind}-${id}`] || SOURCES[`${kind}-${id}`]?.name || cap(id);
export const howTo = (p, kind, id, on) => SOURCES[`${kind}-${id}`]?.how(p, on) || [''];
const short = (name) => name.replace(/ (backpack|hat|headdress)$/, '');
// Everything of one kind, in two lists: yours, and what's left to get. on: { t, trips, king, season }, which parts of the game are open.
export function itemsOf(p, kind, on) {
  const ids = kind === 'decor' ? ['statue', ...Object.keys(SOURCES).filter((k) => k.startsWith('decor-') && k !== 'decor-statue').map((k) => k.slice(6))] : kind === 'tent' ? ['plain', ...COIN_ITEMS.filter((x) => x.kind === 'tent').map((x) => x.id)] : kind === 'pack' ? ['none', ...LOOKS.pack.filter((x) => x !== 'none')] : LOOKS[kind];
  const mine = ids.filter((id) => has(p, kind, id));
  return { mine, more: ids.filter((id) => !mine.includes(id) && SOURCES[`${kind}-${id}`]?.see(p, on)) };
}
// Only what you still have: pretend things from tests can be taken away again.
export const wearable = (p, look) => { const l = { ...look }; for (const [k, none] of [['hat', 'none'], ['pack', 'brown']]) if (l[k] && !has(p, k, l[k])) l[k] = none; return l; };

// ---- the pages ----
// pic: its picture, '' while it's being drawn. state: 'on', 'locked' or ''. mark: the words under a tick.
const tile = ({ act, pic, name, state, picked, wide }) => `<button class="wr-tile ${state}${picked ? ' picked' : ''}${wide ? ' wide' : ''}" data-act="${act}" ${state === 'locked' ? '' : `aria-pressed="${state === 'on'}"`} aria-label="${name}${state === 'locked' ? ', not yours yet' : ''}"><span class="wr-pic">${pic ? `<img src="${pic}" alt="">` : '<i class="wr-wait"></i>'}</span><b>${name}</b>${state === 'on' ? '<em class="wr-tick">✓</em>' : state === 'locked' ? '<em class="wr-lock">🔒</em>' : ''}</button>`;
const grid = (tiles, more = '') => `<div class="wr-grid${more}">${tiles.join('')}</div>`;

// The bar under your character: what you're trying on and how to get it. '' if it's all yours.
export function tryBar(p, x, on) {
  if (!x.try) return '';
  const [kind, id] = x.try, [says, go, label] = howTo(p, kind, id, on);
  return `<div class="wr-try"><span><b>Trying on: ${small(nameOf(kind, id))}</b><small>${says}</small></span>${go ? `<button class="mini" data-act="wr-go-${go}">${label}</button>` : ''}<button class="nv-x" data-act="wr-off" aria-label="Take it off again">✕</button></div>`;
}
// g: pic(look) a picture of you in that look, titles, worn, on, nest: whether there's anything to do with nests yet.
export function wardrobePage(p, x, g) {
  const look = lookOf(p.look), cat = x.cat;
  const strip = `<nav class="wr-cats" aria-label="What to change">${Object.entries(CATS).filter(([k]) => (k !== 'nest' || g.nest) && (k !== 'title' || g.titles.length)).map(([k, [name, icon]]) => `<button class="${k === cat ? 'on' : ''}" data-act="wr-cat-${k}" ${k === cat ? 'aria-current="true"' : ''}>${icon}<span>${name}</span></button>`).join('')}</nav>`;
  const colours = (k) => `<h3>${COLOURS[k]}</h3><div class="lopts">${LOOKS[k].map((v, i) => `<button class="${look[k] === v ? 'on' : ''}" data-act="wr-set-${k}-${i}" style="background:${v}" aria-label="${COLOURS[k]} ${i + 1}" aria-pressed="${look[k] === v}"></button>`).join('')}</div>`;
  const choose = (title, k) => `<h3>${title}</h3>${grid(LOOKS[k].map((v, i) => tile({ act: `wr-set-${k}-${i}`, pic: g.pic(k, v), name: k === 'hairStyle' && look.body === 'f' ? HER_HAIR[v] : WORDS[k][v], state: look[k] === v ? 'on' : '' })))}`;
  const wear = (kind) => {
    const { mine, more } = itemsOf(p, kind, g.on), one = (id, locked) => tile({ act: `wr-set-${kind}-${LOOKS[kind].indexOf(id)}`, pic: g.pic(kind, id), name: id === 'none' ? 'None' : short(nameOf(kind, id)), state: locked ? 'locked' : !x.try && look[kind] === id ? 'on' : '', picked: x.try?.[0] === kind && x.try[1] === id });
    return `<h3>Yours</h3>${grid(mine.map((id) => one(id)))}${more.length ? `<h3>More to get</h3><p class="note">Tap one to try it on and see where it comes from.</p>${grid(more.map((id) => one(id, true)))}` : ''}`;
  };
  const body = cat === 'hat' || cat === 'pack' ? wear(cat)
    : cat === 'hair' ? `${choose('Hairstyle', 'hairStyle')}${colours('hair')}${look.body === 'f' ? '' : choose('Beard', 'beard')}`
      : cat === 'clothes' ? `${colours('legs')}${choose('Goggles', 'hood')}<p class="note">${look.hat === 'none' ? '' : 'Goggles come off while you have a hat on. '}Your cape, scarf and bird always match your team.</p>`
        : cat === 'title' ? `<h3>Your title</h3><p class="note">Other players see it with your name.</p><div class="wr-titles">${['', ...g.titles].map((t, i) => `<button class="${t === g.worn ? 'on' : ''}" data-act="title-${i}" aria-pressed="${t === g.worn}">${t || 'No title'}${t === g.worn ? '<em class="wr-tick">✓</em>' : ''}</button>`).join('')}</div>`
          : cat === 'outfits' ? outfits(p, x, g) : `${choose('Character', 'body')}${colours('skin')}`;
  return `${strip}<div class="wr-body">${body}</div>`;
}
export const SLOTS = ['a', 'b', 'c', 'd', 'e', 'f'];
function outfits(p, x, g) {
  const now = JSON.stringify(ordered(lookOf(p.look))), all = SLOTS.map((k) => [k, p.outfits?.[k]]), free = all.find(([, o]) => !o), same = (o) => JSON.stringify(ordered(lookOf(wearable(p, o)))) === now;
  const saved = all.filter(([, o]) => o), known = saved.some(([, o]) => same(o));
  return `<h3>Your outfits</h3><p class="note">${x.bin ? 'Tap an outfit to delete it.' : 'Save how you look now, and change back to it in one tap.'}</p>${saved.length ? grid(saved.map(([k, o]) => tile({ act: `wr-fit-${k}`, pic: g.pic('fit', wearable(p, o)), name: `Outfit ${SLOTS.indexOf(k) + 1}`, state: x.bin ? 'bin' : same(o) ? 'on' : '' }))) : ''}
    <button class="go" data-act="wr-save" ${known || !free || x.bin ? 'disabled' : ''}>Save this outfit${known ? '<small>You\'ve already saved this one</small>' : free ? '' : '<small>All 6 are used. Delete one first</small>'}</button>${saved.length ? `<button class="ghost" data-act="wr-bin">${x.bin ? 'Done deleting' : 'Delete an outfit'}</button>` : ''}`;
}
const ordered = (l) => Object.entries(l).filter(([k]) => LOOKS[k]).sort(([a], [b]) => (a < b ? -1 : 1));

// Decorate, on a nest's page (or the look of your tent, at your travel camp). x: { pick: what's picked }. pic(kind, id)
export function decorPage(p, x, { camp, off, at, many, alike, pic, on, head }) {
  const kind = camp ? 'tent' : 'decor', { mine, more } = itemsOf(p, kind, on), isOn = (id) => (camp ? (p.tent || 'plain') === id : !off[id]), out = mine.filter(isOn), pick = x.pick;
  const mineToo = pick && has(p, kind, pick), title = (id) => (id === 'statue' && statueTier(p) ? `${STATUES[statueTier(p) - 1].name} Pigeon King` : nameOf(kind, id)), how = pick && !mineToo ? howTo(p, kind, pick, on) : null;
  const one = (id, locked) => tile({ act: `deco-tap-${id}`, pic: pic(kind, id), name: title(id), state: locked ? 'locked' : isOn(id) ? 'on' : '', picked: pick === id });
  const line = !pick ? `<p class="wr-hint">${camp ? 'Tap a look to put it up.' : mine.length ? `Tap something to put it out, move it or put it away.${many ? ' Each nest has its own look: change nest with the arrows below.' : ''}` : 'Nothing to put out yet. Tap one to see how it looks and where it comes from.'}</p>`
    : how ? `<div class="wr-try"><span><b>${title(pick)}</b><small>Just a preview. ${how[0]}</small></span>${how[1] ? `<button class="mini" data-act="wr-go-${how[1]}">${how[2]}</button>` : ''}</div>`
      : `<div class="wr-try"><span><b>${title(pick)}</b><small>${camp ? (isOn(pick) ? 'Up at your travel camp' : '') : isOn(pick) ? many ? 'Out at this nest' : 'Out at your nest' : 'Put away'}</small></span>${camp ? '' : `${isOn(pick) ? '<button class="mini" data-act="deco-move">Move</button>' : ''}<button class="mini plain" data-act="deco-flip-${pick}">${isOn(pick) ? 'Put away' : 'Put out'}</button>`}</div>`;
  if (x.move && !camp && !how && isOn(pick)) return `${head('Move', title(pick))}<p class="wr-hint">Drag it, or tap the ground. It fits anywhere that's green. Drag the grass to look around.</p><div class="wr-moves"><button class="ghost" data-act="deco-home-${pick}" ${at[pick] ? '' : 'disabled'}>Usual spot</button><button class="go" data-act="deco-done">Done</button></div>`;
  return `${head(camp ? 'Tent' : 'Decorate', camp ? '' : mine.length ? `${out.length} of ${mine.length} out` : '')}<div class="wr-line">${line}</div>
    ${mine.length ? grid(mine.map((id) => one(id)), ' four') : ''}
    ${!camp && mine.length > 2 ? `<div class="wr-all"><button class="link" data-act="deco-all" ${out.length === mine.length ? 'disabled' : ''}>Put everything out</button><button class="link" data-act="deco-clear" ${out.length ? '' : 'disabled'}>Put everything away</button>${Object.keys(at).length ? '<button class="link" data-act="deco-reset">Everything in its usual spot</button>' : ''}${many ? `<button class="link" data-act="deco-copy" ${alike ? 'disabled' : ''}>${alike ? 'All your nests look like this' : 'Use this layout at all my nests'}</button>` : ''}</div>` : ''}
    ${more.length ? `<h4 class="nv-sub">More to get</h4>${grid(more.map((id) => one(id, true)), ' four')}` : ''}`;
}
