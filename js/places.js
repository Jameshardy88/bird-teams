// Outposts on the map: real places from OpenStreetMap, plus generated spots where real ones are thin.
import { distance, hash, seeded } from './rules.js?v=130';

// The free map-data service has several public copies. If one is busy we try the next.
const OVERPASS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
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
  const key = `bt-osm8-${lat.toFixed(2)},${lng.toFixed(2)}`;
  try {
    const cached = JSON.parse(localStorage.getItem(key));
    if (cached && Date.now() - cached.at < 7 * 864e5) return cached.list;
  } catch { /* ignore */ }
  const a = `(around:${RADIUS},${lat},${lng})`;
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
  );out center 2500;`;
  let json = null, why = '';
  for (let k = 0; k < OVERPASS.length && !json; k++) {
    const i = (lastGood + k) % OVERPASS.length;
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 30000);
    try {
      const res = await fetch(OVERPASS[i], { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, signal: ctl.signal });
      if (!res.ok) { why = 'busy, ' + res.status; continue; }
      json = await res.json(); lastGood = i;
    } catch (e) { why = e.name === 'AbortError' ? 'too slow' : 'no connection'; } finally { clearTimeout(timer); }
  }
  if (!json) {
    // Every copy failed: use what we saved last time, even if it's old.
    for (const k of [key, key.replace('bt-osm8-', 'bt-osm7-'), key.replace('bt-osm8-', 'bt-osm6-')]) {
      try { const old = JSON.parse(localStorage.getItem(k)); if (old?.list?.length) return Object.assign(old.list, { stale: true }); } catch { /* ignore */ }
    }
    throw new Error(why || 'busy');
  }
  const list = [];
  for (const e of json.elements || []) {
    const p = e.type === 'node' ? { lat: e.lat, lng: e.lon } : e.center && { lat: e.center.lat, lng: e.center.lon };
    if (!p) continue;
    const tags = e.tags || {};
    const photo = {};
    if (tags.wikimedia_commons) photo.commons = tags.wikimedia_commons;
    if (tags.wikidata) photo.wikidata = tags.wikidata;
    if (tags.image) photo.image = tags.image;
    if (tags.wikipedia) photo.wikipedia = tags.wikipedia;
    list.push({ id: `osm-${e.type[0]}${e.id}`, lat: p.lat, lng: p.lng, name: labelOf(tags), res: kindOf(tags, `${e.type}${e.id}`), look: lookOf(tags), photo });
  }
  // Keep spots at least 60 m apart so models never overlap. Where two clash, the bigger landmark wins,
  // then the one more likely to have a photo.
  const RANK = { postbox: 4, bench: 3, plaque: 3, board: 3, pond: 2, phonebox: 2, well: 1, cross: 1, tree: 1, mural: 1, clock: 1, viewpoint: 1, hall: 1 };
  const score = (s) => (RANK[s.look] || 0) * 2 - (s.photo.wikidata || s.photo.commons || s.photo.image || s.photo.wikipedia ? 1 : 0);
  list.sort((x, y) => score(x) - score(y));
  const kept = [];
  for (const s of list) if (!kept.some((k) => distance(k, s) < 60)) kept.push(s);
  try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), list: kept })); } catch { /* ignore */ }
  return kept;
}

function wildRes(r) { return r < 0.44 ? 'wood' : r < 0.88 ? 'grain' : r < 0.985 ? 'stone' : 'diamonds'; }

function generated(lat, lng, real) {
  const out = [];
  const span = Math.ceil(RADIUS / 600);
  const ci = Math.floor(lat / GRID), cj = Math.floor(lng / GRID);
  for (let i = ci - span; i <= ci + span; i++) {
    for (let j = cj - span; j <= cj + span; j++) {
      const rnd = seeded(hash(`cell${i}:${j}`));
      const p = { lat: (i + 0.15 + 0.7 * rnd()) * GRID, lng: (j + 0.15 + 0.7 * rnd()) * GRID };
      if (distance(p, { lat, lng }) > RADIUS) continue;
      if (real.some((r) => distance(r, p) < 300)) continue;
      out.push({ id: `grid-${i}-${j}`, ...p, name: 'Wild spot', res: wildRes(rnd()), look: 'wild' });
    }
  }
  return out;
}

export async function placesAround(lat, lng) {
  let real = [], error = null;
  try { real = await fetchReal(lat, lng); } catch (e) { error = e.message || String(e); }
  return { places: [...real, ...generated(lat, lng, real)], error, stale: !!real.stale, real: real.length };
}
