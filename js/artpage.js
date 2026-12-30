// The Artifacts page: your collections, the themed sets that mix them, and what finishing them earns. Only draws; app.js does the rest.
import { COLLECTIONS, SEASONAL, THEMES, GRAND, RARITY, ARTIFACTS, TOTAL, ART_PRIZES, artifactOf, collectionAt, countOf, foundIn, foundAll, isDone, needsOf, lookFor, dayOf } from './artifacts.js?v=327';
import { artPic } from './artpics.js?v=327';

export const rarityTag = (tier) => `<em class="art-tier" style="--c:${RARITY[tier].color}">${RARITY[tier].name}</em>`;
export const artLink = (p) => {
  const n = foundAll(p); return `<button class="def-link" data-act="arts-open"><span class="ui-ic">${artPic(n ? Object.entries(p.arts).sort((a, b) => artifactOf(b[0]).tier - artifactOf(a[0]).tier)[0][0] : 'acorn', 28, !n)}</span><span><b>Artifacts</b><small>${n ? `${n} of ${TOTAL} found` : 'Little treasures hidden at real places'}</small></span><i>›</i></button>`;
};
export const artSlot = (p, id, mini) => {

  const a = artifactOf(id), n = countOf(p, id);
  return `<button class="art-slot${n ? '' : ' gap'}" data-act="arts-item" data-id="${id}" aria-label="${n ? `${a.name}, ${RARITY[a.tier].name}, you have ${n}` : `Not found yet, ${RARITY[a.tier].name}, ${a.set.name}`}"><span>${artPic(id, 46, !n)}${n > 1 ? `<i>×${n}</i>` : ''}</span><b>${n ? a.name : mini ? a.set.name : '???'}</b>${mini ? '' : rarityTag(a.tier)}</button>`;
};
const bar = (have, of, c) => `<span class="cv-bar"><i style="width:${Math.round((have / of) * 100)}%;background:${c}"></i></span>`;
const small = (t) => t[0].toLowerCase() + t.slice(1);
const prizeText = (x) => `${x.title ? `the title ${x.title} and ` : ''}the ${small(x.prize.name)}${x.title ? '' : ' for your nests'}`;

// pic(prize): its picture, or ''. on(prize): whether it's worn or put out.
export function artPage(p, tab, { pic, on, color, season }) {
  const tabs = [['sets', 'Collections'], ['themes', 'Themed sets'], ['prizes', 'Rewards']];
  const n = foundAll(p), head = `<div class="head" style="--c:${color}"><h2>Artifacts</h2><p>${n} of ${TOTAL} found</p></div>
  <nav class="art-tabs">${tabs.map(([k, name]) => `<button class="${tab === k ? 'on' : ''}" data-act="arts-tab" data-id="${k}" ${tab === k ? 'aria-current="true"' : ''}>${name}</button>`).join('')}</nav>`;
  if (tab === 'themes') return `${head}<p class="note">These mix artifacts from different collections, so one find can count twice.</p>${THEMES.map((x) => {
    const have = x.needs.filter((id) => countOf(p, id)).length, done = isDone(p, x);
    return `<section class="art-shelf" style="--c:#c77d12"><h3>${x.name}<small>${done ? '✓ Complete' : `${have} of ${x.needs.length}`}</small></h3><div class="art-items">${x.needs.map((id) => artSlot(p, id, true)).join('')}</div><p class="note">${done ? 'You earned' : 'Finish it for'} ${prizeText(x)}.</p></section>`;
  }).join('')}`;
  if (tab === 'prizes') {
    const row = (it) => {
      const x = it.from, need = needsOf(x), have = need.filter((id) => countOf(p, id)).length, done = isDone(p, x), img = pic(it);
      return `<li class="kshop-row"><span class="kshop-pic ${it.kind}${done ? '' : ' locked'}">${img ? `<img src="${img}" alt="">` : ''}</span><span class="ot"><b>${it.name}</b><small>${x.name}</small>${x.title ? `<small>Title: ${x.title}</small>` : ''}${done ? '' : x.track ? `<small>Step ${x.track} of the season</small>` : `${bar(have, need.length, x.color || '#c77d12')}<small>${have} of ${need.length} found</small>`}</span>${done ? `<button class="mini plain" data-act="arts-use" data-id="${it.id}">${it.kind === 'decor' ? (on(it) ? 'Put away' : 'Put out') : on(it) ? 'Take off' : 'Wear'}</button>` : ''}</li>`;
    };
    const list = (xs) => `<ul class="olist kshop-list">${ART_PRIZES.filter((it) => xs.includes(it.from.id)).map(row).join('')}</ul>`, got = ART_PRIZES.filter((it) => isDone(p, it.from)).map((it) => it.from.id), rest = (xs) => xs.map((x) => x.id).filter((id) => !got.includes(id));
    return `${head}<p class="note">Everything here is for show, and yours for good. Pick your title in your profile, under Customise.</p>${got.length ? `<h3>Yours</h3>${list(got)}` : ''}
    ${rest([GRAND]).length ? `<h3>The big one</h3>${list(rest([GRAND]))}` : ''}${season && rest([season.set]).concat(rest(ART_PRIZES.map((it) => it.from).filter((x) => x.track && x.id.startsWith(season.id)))).length ? `<h3>This season</h3>${list(rest([season.set]).concat(rest(ART_PRIZES.map((it) => it.from).filter((x) => x.track && x.id.startsWith(season.id)))))}` : ''}${rest(COLLECTIONS).length ? `<h3>For finishing a collection</h3>${list(rest(COLLECTIONS))}` : ''}${rest(THEMES).length ? `<h3>For finishing a themed set</h3>${list(rest(THEMES))}` : ''}`;
  }
  const again = Math.round(1 / ARTIFACTS.again);
  return `${head}<p class="note">Walk up to a real place and you may find one. There's a 1 in ${Math.round(1 / ARTIFACTS.fresh)} chance somewhere new, and 1 in ${again} once a week at places you've been before.</p>${[...SEASONAL.filter((c) => c.id === season?.id || foundIn(p, c)), ...COLLECTIONS].map((c) => {
    const have = foundIn(p, c), done = isDone(p, c);
    return `<section class="art-shelf" id="art-${c.id}" style="--c:${c.color}"><h3>${c.name}<small>${done ? '✓ Complete' : `${have} of ${c.items.length}`}</small></h3><p class="art-where">${c.tiers && c.id !== season?.id ? 'From a season that has ended.' : `Found at ${c.where}.`}</p><div class="art-items">${c.items.map(([id]) => artSlot(p, id)).join('')}</div><p class="note">${done ? 'You earned' : 'Finish it for'} ${prizeText(c)}.</p></section>`;
  }).join('')}`;
}
// One artifact up close, for showArtifact (artshow.js). fresh: { place } if it's just been found.
export function artCard(p, id, fresh = null) {
  const a = artifactOf(id), n = countOf(p, id), r = RARITY[a.tier], sets = THEMES.filter((x) => x.needs.includes(id)), have = foundIn(p, a.set), of = a.set.items.length;
  const lines = fresh ? [`${fresh.place ? `Found at ${fresh.place}` : fresh.why || 'Your weekly prize'}. ${a.set.name}: ${have} of ${of}.`, ...(foundAll(p) === 1 ? ['Your first artifact! Real places hide little treasures, so keep exploring.'] : [])]
    : [`${n ? `You have ${n}. ` : ''}${a.odds || r.odds} in every 100 ${a.odds ? `${a.set.name} finds` : `artifacts from ${a.set.name}`} are like this.`, `Found at ${a.set.where}.`, ...(sets.length ? [`Also part of ${sets.map((x) => x.name).join(' and ')}.`] : [])];
  return { id, dark: !n, fresh: !!fresh, tag: fresh ? 'New!' : '', title: n ? a.name : 'Not found yet', tier: { ...r, n: a.tier }, lines, slots: fresh ? a.set.items.map(([k]) => [k, countOf(p, k)]) : null, button: fresh ? 'Keep it' : 'Close' };
}
// On an outpost's page: which collection it's part of, and whether it's worth walking up to.
export function artRow(p, place, t, reach) {
  const c = collectionAt(place.look); if (!c) return '';
  const how = lookFor(p, place.id, t), left = ARTIFACTS.wait - (dayOf(t) - (p.artAt?.[place.id] ?? 0));
  const say = how === 'new' ? `New to you. Walk within ${reach} m for a 1 in ${Math.round(1 / ARTIFACTS.fresh)} chance of an artifact.` : how ? `Worth another look. Walk within ${reach} m for a 1 in ${Math.round(1 / ARTIFACTS.again)} chance of an artifact.` : `You've looked here. Try again in ${left} day${left === 1 ? '' : 's'}.`;
  return `<button class="def-link art-row" data-act="arts-open" data-id="${c.id}"><span class="ui-ic">${artPic(c.items[5][0], 28, !countOf(p, c.items[5][0]))}</span><span><b>${c.name} · ${foundIn(p, c)} of ${c.items.length}</b><small>${say}</small></span><i>›</i></button>`;
}
