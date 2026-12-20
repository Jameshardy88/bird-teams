// Outposts on the map: real places from OpenStreetMap, plus generated spots where real ones are thin.
import { distance, hash, seeded } from './rules.js?v=23';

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

// Real places: parks are wood, churches and memorials are stone, the rest grain; about 1 in 30 is diamonds.
// Wild spots: stone is a little rarer than wood or grain, diamonds much rarer (see wildRes).
function kindOf(tags, id) {
  if (hash('diamond' + id) % 30 === 0) return 'diamonds';
  if (tags.leisure === 'park' || tags.leisure === 'garden' || tags.landuse === 'forest' || tags.natural === 'wood') return 'wood';
  if (tags.amenity === 'library' || tags.amenity === 'bench') return 'wood';
  if (tags.amenity === 'fountain') return 'stone';
  if (tags.man_made === 'windmill' || tags.amenity === 'pub' || tags.natural === 'water') return 'grain';
  if (tags.amenity === 'place_of_worship' || tags.historic) return 'stone';
  return 'grain';
}
// What the outpost looks like on the map.
function lookOf(tags) {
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
function labelOf(tags) {
  if (tags.name) return tags.name;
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
  const key = `bt-osm7-${lat.toFixed(2)},${lng.toFixed(2)}`;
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
  );out center 900;`;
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
    for (const k of [key, key.replace('bt-osm7-', 'bt-osm6-'), key.replace('bt-osm7-', 'bt-osm5-')]) {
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
    list.push({ id: `osm-${e.type[0]}${e.id}`, lat: p.lat, lng: p.lng, name: labelOf(tags), res: kindOf(tags, `${e.type}${e.id}`), look: lookOf(tags), photo });
  }
  // keep spots at least 60 m apart so markers don't pile up; benches and ponds give way to everything else
  const minor = (s) => (s.look === 'bench' ? 2 : s.look === 'pond' ? 1 : 0);
  list.sort((x, y) => minor(x) - minor(y));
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
