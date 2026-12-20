// Free photos for outposts, from Wikimedia Commons (the photo library behind Wikipedia).
// 1. a photo the OpenStreetMap place links to directly
// 2. the photo on its Wikidata entry
// 3. otherwise a Commons photo taken within a few metres of it

const COMMONS = 'https://commons.wikimedia.org/w/api.php';
const WIKIDATA = 'https://www.wikidata.org/w/api.php';
const NEARBY_METRES = 50;
const WIDTH = 640;

const memory = new Map();

function readCache(id) {
  try { return JSON.parse(localStorage.getItem('bt-photo2-' + id)); } catch { return null; }
}
function writeCache(id, v) {
  try { localStorage.setItem('bt-photo2-' + id, JSON.stringify({ ...v, at: Date.now() })); } catch { /* full */ }
}

async function api(base, params) {
  const url = base + '?' + new URLSearchParams({ format: 'json', origin: '*', ...params });
  const res = await fetch(url);
  if (!res.ok) throw new Error('photo service ' + res.status);
  let j;
  try { j = JSON.parse(await res.text()); } catch { throw new Error('photo service busy'); }
  // "too busy" and other errors arrive as normal answers: treat them as failures, not as "no photo"
  if (j.error) throw new Error(j.error.code || 'photo service error');
  return j;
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
  if (!url || !url.startsWith('https://upload.wikimedia.org/')) return null;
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

async function byWikidata(q) {
  if (!/^Q\d+$/.test(q)) return null;
  const j = await api(WIKIDATA, { action: 'wbgetclaims', entity: q, property: 'P18' });
  const file = j.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
  return file ? byFile(file) : null;
}

function fileFromImageTag(v) {
  const m = String(v || '').match(/commons\.wikimedia\.org\/wiki\/(File:[^?#]+)/i) || String(v || '').match(/^(File:.+)$/i);
  return m ? decodeURIComponent(m[1]).replace(/_/g, ' ') : null;
}

async function nearby(lat, lng) {
  const j = await api(COMMONS, {
    action: 'query', generator: 'geosearch', ggscoord: `${lat}|${lng}`, ggsradius: String(NEARBY_METRES),
    ggsnamespace: '6', ggslimit: '8', ...INFO,
  });
  const pages = Object.values(j.query?.pages || {}).sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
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
  if (fileFromImageTag(tags.image)) tries.push(() => byFile(fileFromImageTag(tags.image)));
  if (tags.wikidata) tries.push(() => byWikidata(tags.wikidata));
  tries.push(() => nearby(place.lat, place.lng));
  let failed = false;
  for (const t of tries) {
    try { found = await t(); } catch { failed = true; }
    if (found) break;
  }
  if (!found && failed) throw new Error('unreachable'); // try again next time, don't remember "no photo"
  memory.set(place.id, found);
  writeCache(place.id, found || { none: true });
  return found;
}
