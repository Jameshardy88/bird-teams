// Outposts on the map: real places from OpenStreetMap, plus generated spots where real ones are thin.
import { distance, hash, seeded } from './rules.js?v=328';
import { KINDS } from './landmarks.js?v=328';
import { inWater, waterFor } from './water.js?v=328';

// The free map-data service has several public copies. If one is busy we try the next.
const OVERPASS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];
let lastGood = 0; // start with the copy that answered last time
const RADIUS = 2500;      // metres around the player to look
const GRID = 0.0055;      // about 600 m grid cells for generated spots

// Real places: parks, trees and boards are wood; churches, memorials, crosses and old buildings are stone;
// the rest grain. About 1 in 30 is diamonds.
// Wild spots: stone is a little rarer than wood or grain, diamonds much rarer (see wildRes).
function kindOf(tags, id) {
  if (hash('diamond' + id) % 30 === 0) return 'diamonds';
  const x = extraLook(tags);
  if (x) return { tree: 'wood', board: 'wood', viewpoint: 'wood', well: 'stone', cross: 'stone', clock: 'stone', plaque: 'stone', museum: 'stone', manor: 'stone' }[x] || 'grain';
  if (tags.leisure === 'park' || tags.leisure === 'garden' || tags.landuse === 'forest' || tags.natural === 'wood') return 'wood';
  if (tags.amenity === 'library' || tags.amenity === 'bench') return 'wood';
  if (tags.amenity === 'fountain') return 'stone';
  if (tags.man_made === 'windmill' || tags.amenity === 'pub' || tags.natural === 'water') return 'grain';
  if (tags.amenity === 'place_of_worship' || tags.historic) return 'stone';
  return 'grain';
}
// Newer landmark types (checked first, since some also carry older tags like historic=memorial).
function extraLook(tags) {
  if (tags.amenity === 'post_box') return 'postbox';
  if (/^K\d/.test(tags.booth || '')) return 'phonebox';
  if (tags.memorial === 'plaque' || tags.memorial === 'blue_plaque') return 'plaque';
  if (tags.tourism === 'information') return 'board';
  if (tags.tourism === 'viewpoint') return 'viewpoint';
  if (tags.tourism === 'museum' || tags.tourism === 'gallery' || tags.tourism === 'attraction') return 'museum';
  if (tags.amenity === 'clock' || tags['tower:type'] === 'clock') return 'clock';
  if (tags.man_made === 'water_well' || tags.historic === 'well') return 'well';
  if (tags.historic === 'wayside_cross' || tags.man_made === 'cross' || tags.historic === 'market_cross') return 'cross';
  if (tags.natural === 'tree') return 'tree';
  if (tags.artwork_type === 'mural' || tags.artwork_type === 'graffiti') return 'mural';
  if (tags.amenity === 'community_centre') return 'hall';
  if (tags.building && (tags.wikipedia || tags.wikidata) && !tags.amenity && !tags.leisure) return 'manor';
  return null;
}
// What the outpost looks like on the map.
function lookOf(tags) {
  const x = extraLook(tags); if (x) return x;
  if (tags.amenity === 'fountain') return 'fountain';
  if (tags.amenity === 'library') return 'library';
  if (tags.man_made === 'windmill') return 'windmill';
  if (tags.amenity === 'pub') return 'pub';
  if (tags.amenity === 'bench') return 'bench';
  if (tags.natural === 'water') return 'pond';
  if (tags.memorial === 'war_memorial') return 'war';
  if (tags.amenity === 'place_of_worship') return tags.religion && tags.religion !== 'christian' ? 'dome' : 'church';
  if (tags.tourism === 'artwork' || tags.memorial === 'statue' || tags.memorial === 'bust') return tags.artwork_type && !/statue|sculpture|bust/.test(tags.artwork_type) ? 'monument' : 'statue';
  if (tags.historic) return 'monument';
  if (tags.leisure === 'playground') return 'playground';
  if (tags.landuse === 'allotments') return 'allotment';
  if (tags.leisure === 'park' || tags.leisure === 'garden' || tags.landuse === 'forest' || tags.natural === 'wood') return 'park';
  return 'banner';
}
const EXTRA_LABEL = { postbox: 'Post box', phonebox: 'Phone box', plaque: 'Blue plaque', board: 'Information board', viewpoint: 'Viewpoint',
  museum: 'Museum', manor: 'Old building', clock: 'Clock', well: 'Well', cross: 'Stone cross', tree: 'Notable tree', mural: 'Mural', hall: 'Community hall' };
function labelOf(tags) {
  if (tags.name) return tags.name;
  const x = extraLook(tags); if (x) return EXTRA_LABEL[x];
  if (tags.leisure === 'park') return 'Park';
  if (tags.leisure === 'playground') return 'Playground';
  if (tags.landuse === 'allotments') return 'Allotments';
  if (tags.amenity === 'fountain') return 'Fountain';
  if (tags.amenity === 'library') return 'Library';
  if (tags.man_made === 'windmill') return 'Windmill';
  if (tags.amenity === 'pub') return 'Pub';
  if (tags.amenity === 'bench') return 'Memorial bench';
  if (tags.natural === 'water') return 'Pond';
  if (tags.memorial === 'war_memorial') return 'War memorial';
  if (tags.amenity === 'place_of_worship') return 'Church';
  if (tags.historic) return 'Memorial';
  if (tags.tourism === 'artwork') return 'Statue';
  return 'Landmark';
}

async function fetchReal(lat, lng) {
  const key = `bt-osm9-${lat.toFixed(2)},${lng.toFixed(2)}`;
  try {
    const cached = JSON.parse(localStorage.getItem(key));
    if (cached && Date.now() - cached.at < 7 * 864e5) return cached.list;
  } catch { /* ignore */ }
  let kept;
  try {
    const mine = (await ownIn(around(lat, lng, RADIUS)))?.filter((e) => distance({ lat: e.lat, lng: e.lon }, { lat, lng }) <= RADIUS);
    kept = mine ? sortOut(mine.slice(0, 2500)) : await lookUp(`(around:${RADIUS},${lat.toFixed(3)},${lng.toFixed(3)})`, 2500);
  } catch (e) {
    // Every copy failed: use what we saved last time, even if it's old.
    for (const k of [key, key.replace('bt-osm9-', 'bt-osm8-'), key.replace('bt-osm9-', 'bt-osm7-')]) {
      try { const old = JSON.parse(localStorage.getItem(k)); if (old?.list?.length) return Object.assign(old.list, { stale: true }); } catch { /* ignore */ }
    }
    throw e;
  }
  try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), list: kept })); } catch { /* ignore */ }
  return kept;
}
// Our own copy of the real places, made by tools/places.py: a small file for each square of the map it covers. No waiting, and nobody
// else's server is asked. Anywhere it doesn't cover, the map-data service is. It has more kinds of place too (js/landmarks.js).
let own = null;
const ownFile = async (name, v) => { const r = await fetch(`places/${name}.json?${v}`); if (!r.ok) throw new Error(`places ${r.status}`); return r.json(); };
function ownIndex() {
  own ||= ownFile('index', 'v=328').then((x) => ({ ...x, full: new Set(x.squares), all: new Set([...x.squares, ...x.none]), got: new Map() })).catch(() => { own = null; return null; });
  return own;
}
// Everything in a box, just as the map-data service would list it, or null if we don't have all of it.
async function ownIn(b) {
  const x = await ownIndex(); if (!x) return null;
  const want = [];
  for (let i = Math.floor(b.south / x.lat); i <= Math.floor(b.north / x.lat); i++) for (let j = Math.floor(b.west / x.lng); j <= Math.floor(b.east / x.lng); j++) { const k = `${i}_${j}`; if (!x.all.has(k)) return null; if (x.full.has(k)) want.push(k); }
  try {
    const lists = await Promise.all(want.map((k) => { if (!x.got.has(k)) { if (x.got.size > 40) x.got.clear(); x.got.set(k, ownFile(k, x.v).catch((e) => { x.got.delete(k); throw e; })); } return x.got.get(k); }));
    const TYPE = { n: 'node', w: 'way', r: 'relation' }, KIND = 'nwr';
    return lists.flat().filter(([, lat, lng]) => lat >= b.south && lat <= b.north && lng >= b.west && lng <= b.east)
      .sort(([p, , , , x], [q, , , , y]) => !!x - !!y || KIND.indexOf(p[0]) - KIND.indexOf(q[0]) || p.slice(1) - q.slice(1))
      .map(([id, lat, lng, tags, look]) => ({ look, type: TYPE[id[0]], id: +id.slice(1), lat, lon: lng, center: { lat, lon: lng }, tags }));
  } catch { return null; }
}
// Ask the map-data service, trying each copy in turn.
async function ask(q, wait) {
  let json = null, why = '';
  for (let k = 0; k < OVERPASS.length && !json; k++) {
    const i = (lastGood + k) % OVERPASS.length;
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), wait);
    try {
      const res = await fetch(OVERPASS[i], { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, signal: ctl.signal });
      if (!res.ok) { why = 'busy, ' + res.status; continue; }
      const got = await res.json();
      if (/error/i.test(got.remark || '')) { why = 'too slow'; continue; } // it gave up part way, so this isn't everything
      json = got; lastGood = i;
    } catch (e) { why = e.name === 'AbortError' ? 'too slow' : 'no connection'; } finally { clearTimeout(timer); }
  }
  if (!json) throw new Error(why || 'busy');
  return json;
}
// a: the area to look in, as the map-data service writes it. most: how many places to ask for.
// wait: how long to give each copy of the service.
// If what it asks for changes, change wanted() in tools/places.py too and make our own copy again.
async function lookUp(a, most, wait = 30000) {
  const q = `[out:json][timeout:25];(
    nwr["leisure"="park"]${a};
    nwr["leisure"="playground"]${a};
    nwr["landuse"="allotments"]${a};
    nwr["amenity"="place_of_worship"]${a};
    node["historic"~"memorial|monument"]${a};
    node["tourism"="artwork"]${a};
    nwr["amenity"~"^(fountain|library|pub)$"]${a};
    nwr["man_made"="windmill"]${a};
    nwr["natural"="water"]["water"="pond"]${a};
    node["amenity"="bench"]["memorial"]${a};
    node["amenity"="post_box"]${a};
    node["booth"~"^K[0-9]"]${a};
    node["memorial"~"^(plaque|blue_plaque)$"]${a};
    node["tourism"="information"]["information"="board"]${a};
    node["tourism"="viewpoint"]${a};
    nwr["tourism"~"^(museum|gallery|attraction)$"]${a};
    nwr["amenity"="clock"]${a};
    nwr["tower:type"="clock"]${a};
    nwr["man_made"="water_well"]${a};
    node["historic"~"^(wayside_cross|market_cross|well)$"]${a};
    node["man_made"="cross"]${a};
    node["natural"="tree"]["name"]${a};
    node["natural"="tree"]["denotation"~"natural_monument|landmark"]${a};
    nwr["amenity"="community_centre"]${a};
    wr["building"]["wikipedia"]${a};
  );out center ${most};`;
  return sortOut((await ask(q, wait)).elements || []);
}
// Turns the map's records into places for outposts.
function sortOut(elements) {
  const list = [];
  for (const e of elements) {
    const p = e.type === 'node' ? { lat: e.lat, lng: e.lon } : e.center && { lat: e.center.lat, lng: e.center.lon };
    if (!p) continue;
    const tags = e.tags || {};
    const photo = {};
    if (tags.wikimedia_commons) photo.commons = tags.wikimedia_commons;
    if (tags.wikidata) photo.wikidata = tags.wikidata;
    if (tags.image) photo.image = tags.image;
    if (tags.wikipedia) photo.wikipedia = tags.wikipedia;
    const x = KINDS[e.look], id = `${e.type}${e.id}`; // an extra kind, from our own copy
    list.push({ id: `osm-${e.type[0]}${e.id}`, lat: p.lat, lng: p.lng, name: x ? tags.name || x[0] : labelOf(tags), res: x ? (hash('diamond' + id) % 30 ? x[1] : 'diamonds') : kindOf(tags, id), look: x ? e.look : lookOf(tags), photo, ...(x && { extra: 1 }) });
  }
  // Keep spots at least 60 m apart so models never overlap. Where two clash, the bigger landmark wins,
  // then the one more likely to have a photo.
  const RANK = { postbox: 4, bench: 3, plaque: 3, board: 3, pond: 2, phonebox: 2, well: 1, cross: 1, tree: 1, mural: 1, clock: 1, viewpoint: 1, hall: 1 };
  const score = (s) => (s.extra ? 9 : RANK[s.look] || 0) * 2 - (s.photo.wikidata || s.photo.commons || s.photo.image || s.photo.wikipedia ? 1 : 0);
  list.sort((x, y) => score(x) - score(y));
  const near = nearIn(60), kept = [];
  for (const s of list) if (!near.any(s)) { kept.push(s); near.add(s); delete s.extra; }
  return kept;
}
// Is anything added so far closer than r metres? Quick even with thousands of places.
function nearIn(r) {
  const map = new Map(), dy = r / 110000, at = (p, i = 0, j = 0) => { const y = Math.floor(p.lat / dy) + i; return [y, Math.floor(p.lng / 0.02) + j].join(); };
  return {
    add(p) { const k = at(p); if (!map.has(k)) map.set(k, []); map.get(k).push(p); },
    any(p) { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (map.get(at(p, i, j))?.some((q) => distance(p, q) < r)) return true; return false; },
  };
}

function wildRes(r) { return r < 0.44 ? 'wood' : r < 0.88 ? 'grain' : r < 0.985 ? 'stone' : 'diamonds'; }

function wildSpot(i, j) {
  const rnd = seeded(hash(`cell${i}:${j}`)), lat = (i + 0.15 + 0.7 * rnd()) * GRID, lng = (j + 0.15 + 0.7 * rnd()) * GRID;
  return { id: `grid-${i}-${j}`, lat, lng, name: 'Wild spot', res: wildRes(rnd()), look: 'wild' };
}
// Is this a wild spot that would be in water? Until the map there has loaded, it's taken to be dry. Real places never count: a pond is meant to be wet.
const wet = new Map();
export function wetSpot(id) {
  if (!id.startsWith('grid-')) return false;
  const had = wet.get(id); if (had != null) return had;
  const m = /^grid-(-?\d+)-(-?\d+)$/.exec(id), w = m ? inWater(wildSpot(+m[1], +m[2])) : false; if (w != null) wet.set(id, w); return !!w;
}
const around = (lat, lng, m) => { const y = m / 110540, x = m / (111320 * Math.cos((lat * Math.PI) / 180)); return { south: lat - y, north: lat + y, west: lng - x, east: lng + x }; };
// Finds out about the water round these wild spots, so wetSpot knows.
export const checkWet = async (list) => { for (const p of list) if (p.id.startsWith('grid-') && !wet.has(p.id)) { await waterFor(around(p.lat, p.lng, 1)); wetSpot(p.id); } };
// Wild spots with a real place standing in for them now, as far as the last look round there could tell.
const replaced = new Set();
export const replacedSpot = (id) => replaced.has(id);
function generated(lat, lng, real) {
  const out = [];
  const span = Math.ceil(RADIUS / 600);
  const ci = Math.floor(lat / GRID), cj = Math.floor(lng / GRID);
  for (let i = ci - span; i <= ci + span; i++) {
    for (let j = cj - span; j <= cj + span; j++) {
      const p = wildSpot(i, j);
      if (distance(p, { lat, lng }) > RADIUS) continue;
      const taken = real.some((r) => distance(r, p) < 300); if (real.length) replaced[taken ? 'add' : 'delete'](p.id);
      if (wetSpot(p.id) || taken) continue;
      out.push(p);
    }
  }
  return out;
}

export async function placesAround(lat, lng) {
  let real = [], error = null; const water = waterFor(around(lat, lng, RADIUS + 100));
  try { real = await fetchReal(lat, lng); } catch (e) { error = e.message || String(e); }
  await water;
  return { places: [...real, ...generated(lat, lng, real)], error, stale: !!real.stale, real: real.length };
}
// For looking over a big area. b: a box { south, west, north, east }. Nothing is saved on the phone, as it can be thousands of places.
// wildIn: the wild spots, straight away. real: any real places known there, as wild spots keep 300 m from those.
export function wildIn(b, real) {
  const near = nearIn(300), out = []; for (const s of real) near.add(s);
  for (let i = Math.floor(b.south / GRID); i <= Math.floor(b.north / GRID); i++) for (let j = Math.floor(b.west / GRID); j <= Math.floor(b.east / GRID); j++) { const w = wildSpot(i, j); if (!wetSpot(w.id) && !near.any(w)) out.push(w); }
  return out;
}
export const realIn = async (b) => { const mine = await ownIn(b); return mine ? sortOut(mine.slice(0, 2500)) : lookUp(`(${[b.south, b.west, b.north, b.east].map((x) => x.toFixed(4)).join()})`, 2500, 15000); };
// The town (or, failing that, village) nearest to a spot: { town, lat, lng }, or null if there's nothing for miles. The answer is where the town is, not where you asked about.
export async function townNear(lat, lng) {
  const x = await ownIndex();
  if (x?.all.has(`${Math.floor(lat / x.lat)}_${Math.floor(lng / x.lng)}`)) try {
    const all = (await ownFile('towns', x.v)).map(([town, a, b, small]) => ({ town, lat: a, lng: b, small, d: distance({ lat: a, lng: b }, { lat, lng }) })).sort((a, b) => a.d - b.d);
    const t = all.find((q) => !q.small && q.d <= 15000) || all.find((q) => q.small && q.d <= 15000) || all.find((q) => !q.small && q.d <= 60000);
    return t ? { town: t.town, lat: t.lat, lng: t.lng } : null;
  } catch { /* ask instead */ }
  for (const [kinds, m] of [['city|town', 15000], ['village', 15000], ['city|town', 60000]]) {
    const all = (await ask(`[out:json][timeout:25];node["place"~"^(${kinds})$"](around:${m},${lat.toFixed(2)},${lng.toFixed(2)});out;`, 20000)).elements.filter((e) => e.tags?.name).map((e) => ({ town: e.tags['name:en'] || e.tags.name, lat: e.lat, lng: e.lon }));
    if (all.length) return all.sort((a, b) => distance(a, { lat, lng }) - distance(b, { lat, lng }))[0];
  }
  return null;
}
// Every outpost within m metres of a spot, wherever it is: real places, then wild ones in the gaps.
export async function placesIn(at, m) { const b = around(at.lat, at.lng, m), real = await realIn(b); await waterFor(b); return [...real, ...wildIn(b, real)].filter((p) => distance(p, at) <= m); }
