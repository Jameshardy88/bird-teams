// Lets phones install Bird Teams as an app, and keeps a copy of the game's own files so it opens quickly.
// Updates still arrive at once: the page itself, version.json, the map and everything about players are never kept, and
// every new version asks for its files under a new name (?v=), which are always fetched fresh the first time.
//   file?v=316   belongs to one version. Kept until a newer version asks for it.
//   file?r=2     hardly ever changes (the character models, the map engine). Kept until its own number changes.
//   file         pictures and three.js. With each new version, one quick look at its size decides whether to keep it.
// If anything here goes wrong, the request simply goes to the internet as normal.
const STORE = 'bt-files-1', KEEP = /\/(js|vendor|assets)\/|\/(style|treehouse)\.css$/;
const SETTLE = 15 * 60e3; // the website can hand out an old copy for up to 10 minutes after a release, so each file is checked once more after this
let latest = 0; // the newest version seen

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('bt-files') && k !== STORE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || !KEEP.test(u.pathname) || r.headers.has('range') || r.cache === 'no-store') return;
  const v = Number(u.searchParams.get('v')) || 0; if (v > latest) latest = v;
  e.respondWith(answer(e, r, u, v).catch(() => fetch(r)));
});

const sizeOf = (res) => /-([0-9a-f]+)"?$/.exec(res.headers.get('etag') || '')?.[1]; // the website's file stamp ends in the file's size
async function answer(e, r, u, v) {
  const store = await caches.open(STORE), key = u.origin + u.pathname, had = await store.match(key), q = had?.headers.get('x-q'), plain = !u.search;
  if (had && q === u.search) {
    if (!plain) { if (!had.headers.get('x-sure') && Date.now() - had.headers.get('x-at') > SETTLE) e.waitUntil(makeSure(store, key, had, r.url)); return had; }
    const now = latest || (await newestKept(store));
    if (Number(had.headers.get('x-for')) >= now) return had;
    const look = await fetch(r.url, { method: 'HEAD', cache: 'no-cache' });
    if (look.ok && sizeOf(look) && sizeOf(look) === sizeOf(had)) { e.waitUntil(keep(store, key, u, had.clone(), now)); return had; }
  }
  const res = await fetch(r);
  const older = v && Number(/v=(\d+)/.exec(q || '')?.[1]) > v; // a page still on the last version doesn't push out the new files
  if (res.status === 200 && res.type === 'basic' && !older) e.waitUntil(keep(store, key, u, res.clone(), latest, v).catch(() => {}));
  return res;
}
async function keep(store, key, u, res, now, v = 0) {
  const type = res.headers.get('content-type') || ''; if (type.includes('html')) return;
  const body = await res.blob();
  // never keep a file from another version, handed out by mistake just after a release
  if (v && u.pathname.includes('/js/')) for (const m of (await body.text()).matchAll(/\.js\?v=(\d+)|APP_VERSION = (\d+)/g)) if (Number(m[1] || m[2]) !== v) return;
  const h = new Headers({ 'content-type': type, 'x-q': u.search, 'x-at': Date.now(), 'x-for': now }); if (res.headers.get('etag')) h.set('etag', res.headers.get('etag'));
  await store.put(key, new Response(body, { headers: h }));
}
// Look again once things have settled: the same file still? Then it's kept for good. If not, it's fetched afresh next time.
async function makeSure(store, key, had, url) {
  try {
    const look = await fetch(url, { method: 'HEAD', cache: 'no-cache' }); if (!look.ok) return;
    if (!sizeOf(look) || sizeOf(look) !== sizeOf(had)) { await store.delete(key); return; }
    const now = await store.match(key); if (!now || now.headers.get('x-q') !== had.headers.get('x-q')) return;
    const h = new Headers(now.headers); h.set('x-sure', '1'); await store.put(key, new Response(await now.blob(), { headers: h }));
  } catch { /* offline: next time */ }
}
// The helper restarts often and forgets, so work out the newest version from what's kept.
async function newestKept(store) {
  for (const k of ['/style.css', '/js/app.js']) { const f = await store.match(new URL('.' + k, self.registration.scope).href), n = Number(/v=(\d+)/.exec(f?.headers.get('x-q') || '')?.[1]); if (n > latest) latest = n; }
  return latest;
}
