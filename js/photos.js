// Free photos for outposts, from Wikimedia Commons (the photo library behind Wikipedia).
// 1. a photo the OpenStreetMap place links to directly (a file, or the first photo in a linked category)
// 2. the photo on its Wikidata entry (found from its Wikipedia article too), or its Commons category
// 3. otherwise a Commons photo taken close by: within 50 m, then within 120 m, preferring ones whose
//    title mentions the place's name

const COMMONS = 'https://commons.wikimedia.org/w/api.php';
const WIKIDATA = 'https://www.wikidata.org/w/api.php';
const NEARBY_METRES = [50, 120];
const WIDTH = 640;

const memory = new Map();

function readCache(id) {
  try { return JSON.parse(localStorage.getItem('bt-photo4-' + id)); } catch { return null; }
}
function writeCache(id, v) {
  try { localStorage.setItem('bt-photo4-' + id, JSON.stringify({ ...v, at: Date.now() })); } catch { /* full */ }
}

// One request at a time, so we don't look like a flood to the photo library.
let queue = Promise.resolve();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function api(base, params) {
  const run = queue.then(() => apiNow(base, params));
  queue = run.catch(() => {}).then(() => wait(250));
  return run;
}
async function apiNow(base, params) {
  const url = base + '?' + new URLSearchParams({ format: 'json', origin: '*', maxlag: '5', ...params });
  for (let attempt = 0; ; attempt++) {
    let res;
    try {
      // Wikimedia asks apps to say who they are with this header.
      res = await fetch(url, { headers: { 'Api-User-Agent': 'BirdTeams/0.1 (https://github.com/Jameshardy88/bird-teams)' } });
    } catch { throw new Error('no connection'); }
    if ((res.status === 429 || res.status >= 500) && attempt < 2) {
      const after = Math.min(6, Number(res.headers.get('Retry-After')) || 2 + attempt * 2);
      await wait(after * 1000);
      continue;
    }
    if (!res.ok) throw new Error(res.status === 429 ? 'too many requests (429)' : 'error ' + res.status);
    let j;
    try { j = JSON.parse(await res.text()); } catch { throw new Error('busy'); }
    // "too busy" and other errors arrive as normal answers: treat them as failures, not as "no photo"
    if (j.error) {
      if (j.error.code === 'maxlag' && attempt < 2) { await wait(3000); continue; }
      throw new Error(j.error.code || 'error');
    }
    return j;
  }
}

function plain(html) {
  const d = document.createElement('div');
  d.innerHTML = String(html || '');
  return (d.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80);
}

function fromInfo(page, nearby) {
  const ii = page?.imageinfo?.[0];
  if (!ii || !/^image\/(jpeg|png|webp)$/.test(ii.mime || 'image/jpeg')) return null;
  const url = ii.thumburl || ii.url;
  if (!url || !/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(url)) return null;
  const m = ii.extmetadata || {};
  return {
    url,
    author: plain(m.Artist?.value) || 'Unknown',
    licence: plain(m.LicenseShortName?.value) || 'see source',
    link: ii.descriptionurl?.startsWith('https://commons.wikimedia.org/') ? ii.descriptionurl : null,
    nearby,
  };
}

const INFO = { prop: 'imageinfo', iiprop: 'url|mime|extmetadata', iiurlwidth: String(WIDTH), iiextmetadatafilter: 'Artist|LicenseShortName' };

async function byFile(file) {
  const title = 'File:' + file.replace(/^File:/i, '').trim();
  const j = await api(COMMONS, { action: 'query', titles: title, ...INFO });
  return fromInfo(Object.values(j.query?.pages || {})[0], false);
}

// The first usable photo in a Commons category.
async function byCategory(cat) {
  const title = 'Category:' + cat.replace(/^Category:/i, '').trim();
  const j = await api(COMMONS, { action: 'query', generator: 'categorymembers', gcmtitle: title, gcmtype: 'file', gcmlimit: '6', ...INFO });
  for (const p of Object.values(j.query?.pages || {})) { const r = fromInfo(p, false); if (r) return r; }
  return null;
}

// A Wikidata entry's photo (P18), or else a photo from its Commons category (P373).
function fromClaims(claims) {
  const file = claims?.P18?.[0]?.mainsnak?.datavalue?.value;
  if (file) return byFile(file);
  const cat = claims?.P373?.[0]?.mainsnak?.datavalue?.value;
  return cat ? byCategory(cat) : null;
}
async function byWikidata(q) {
  if (!/^Q\d+$/.test(q)) return null;
  const j = await api(WIKIDATA, { action: 'wbgetentities', ids: q, props: 'claims' });
  return fromClaims(j.entities?.[q]?.claims);
}
// A place tagged with a Wikipedia article ("en:Title"): find its Wikidata entry from the article.
async function byWikipedia(v) {
  const m = String(v || '').match(/^([a-z-]{2,12}):(.+)$/);
  if (!m) return null;
  const j = await api(WIKIDATA, { action: 'wbgetentities', sites: m[1] + 'wiki', titles: m[2], props: 'claims' });
  const e = Object.values(j.entities || {}).find((x) => x.claims);
  return e ? fromClaims(e.claims) : null;
}

function fileFromImageTag(v) {
  const m = String(v || '').match(/commons\.wikimedia\.org\/wiki\/(File:[^?#]+)/i) || String(v || '').match(/^(File:.+)$/i);
  return m ? decodeURIComponent(m[1]).replace(/_/g, ' ') : null;
}

// Words from the place's name worth matching against photo titles ("St Mary's Church" -> mary, church).
const SKIP = new Set(['the', 'and', 'of', 'st', 'saint', 'road', 'street', 'lane', 'park', 'memorial', 'box', 'post']);
const nameWords = (name) => String(name || '').toLowerCase().match(/[a-z]{3,}/g)?.filter((w) => !SKIP.has(w)) || [];

async function nearby(lat, lng, name, metres) {
  const j = await api(COMMONS, {
    action: 'query', generator: 'geosearch', ggscoord: `${lat}|${lng}`, ggsradius: String(metres),
    ggsnamespace: '6', ggslimit: '12', ...INFO,
  });
  const words = nameWords(name);
  const hits = (p) => words.filter((w) => p.title.toLowerCase().includes(w)).length;
  // closest first, but a photo that mentions the place by name beats a closer one that doesn't
  const pages = Object.values(j.query?.pages || {}).sort((a, b) => hits(b) - hits(a) || (a.index ?? 0) - (b.index ?? 0));
  for (const p of pages) { const r = fromInfo(p, true); if (r) return r; }
  return null;
}

// Returns {url, author, licence, link, nearby} or null when there's no photo.
export async function photoFor(place) {
  if (!place || place.id.startsWith('grid-')) return null;
  if (memory.has(place.id)) return memory.get(place.id);
  const cached = readCache(place.id);
  if (cached && Date.now() - cached.at < 14 * 864e5) {
    const v = cached.none ? null : cached;
    memory.set(place.id, v);
    return v;
  }
  const tags = place.photo || {};
  let found = null;
  const tries = [];
  if (tags.commons && /^File:/i.test(tags.commons)) tries.push(() => byFile(tags.commons));
  if (tags.commons && /^Category:/i.test(tags.commons)) tries.push(() => byCategory(tags.commons));
  if (fileFromImageTag(tags.image)) tries.push(() => byFile(fileFromImageTag(tags.image)));
  if (tags.wikidata) tries.push(() => byWikidata(tags.wikidata));
  else if (tags.wikipedia) tries.push(() => byWikipedia(tags.wikipedia));
  for (const m of NEARBY_METRES) tries.push(() => nearby(place.lat, place.lng, place.name, m));
  let failed = null;
  for (const t of tries) {
    try { found = await t(); } catch (e) { failed = e.message; }
    if (found) break;
  }
  if (!found && failed) throw new Error(failed); // try again next time, don't remember "no photo"
  memory.set(place.id, found);
  writeCache(place.id, found || { none: true });
  return found;
}
