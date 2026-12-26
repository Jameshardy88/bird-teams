// The world map you've explored: which squares you've been near, and the places found there.
// Kept on this phone only, and never sent anywhere, because it's a record of where someone has been.
// Squares are web map tiles at zoom 16 (about 375 m across in the UK), saved as runs along each row, so a whole county is a few kB.
// A place is saved as [lat, lng, resource, name], about 50 bytes. Only what it is, never who holds it: that goes out of date.
import { distance } from './rules.js?v=271';

export const EXPLORE_R = 2500; // metres you uncover around you: the same as how far places are found from where you stand
const N = 65536, RES = ['wood', 'grain', 'stone', 'diamonds', 'gold'], WILD = 'Wild spot';
const xOf = (lng) => ((lng + 180) / 360) * N;
const yOf = (lat) => { const s = Math.sin((lat * Math.PI) / 180); return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * N; };
const lngOf = (x) => (x / N) * 360 - 180;
const latOf = (y) => (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / N))) * 180) / Math.PI;
const FOG = [196, 208, 214], UNSEEN = 0.8, OLD = 0.3; // how thick: never explored, and explored but too far off to see now

export class Explored {
  constructor(id) {
    this.key = 'bt-explored-' + id; this.rows = new Map(); this.places = new Map(); this.finds = {}; this.rev = 0; // finds: { trail id: [places first found on that trip] }
    try {
      const d = JSON.parse(localStorage.getItem(this.key));
      for (const [y, runs] of Object.entries(d?.rows || {})) { const s = new Set(); for (let i = 0; i < runs.length; i += 2) for (let x = runs[i]; x <= runs[i + 1]; x++) s.add(x); this.rows.set(+y, s); }
      for (const [k, v] of Object.entries(d?.places || {})) this.places.set(k, v);
      this.finds = d?.finds || {};
    } catch { /* start afresh */ }
  }
  has(q) { return !!this.rows.get(Math.floor(yOf(q.lat)))?.has(Math.floor(xOf(q.lng))); }
  // Uncover every square within r metres whose middle passes test (if given).
  mark(at, r, test) {
    const dy = r / 110540, dx = r / (111320 * Math.cos((at.lat * Math.PI) / 180)); let n = 0;
    for (let y = Math.floor(yOf(at.lat + dy)); y <= yOf(at.lat - dy); y++) for (let x = Math.floor(xOf(at.lng - dx)); x <= xOf(at.lng + dx); x++) {
      if (this.rows.get(y)?.has(x)) continue;
      const c = { lat: latOf(y + 0.5), lng: lngOf(x + 0.5) };
      if (distance(c, at) > r || (test && !test(c))) continue;
      if (!this.rows.has(y)) this.rows.set(y, new Set());
      this.rows.get(y).add(x); n++;
    }
    if (n) this.changed();
    return n;
  }
  // Returns the ones that are new to you.
  add(list) {
    let n = 0; const fresh = [];
    for (const p of list) {
      if (p?.lat == null) continue;
      const v = [+p.lat.toFixed(5), +p.lng.toFixed(5), Math.max(0, RES.indexOf(p.res)), ...(p.name && p.name !== WILD ? [p.name] : [])], old = this.places.get(p.id);
      if (old && old.length === v.length && old.every((q, i) => q === v[i])) continue;
      if (!old) fresh.push(p.id);
      this.places.set(p.id, v); n++;
    }
    if (n) this.changed();
    return fresh;
  }
  // Real places replace the wild spots that stood in for them.
  dropWild(at, r, keep) {
    let n = 0;
    for (const [id, v] of this.places) if (id.startsWith('grid-') && !keep(id) && distance({ lat: v[0], lng: v[1] }, at) <= r) { this.places.delete(id); n++; }
    if (n) this.changed();
  }
  dropWet(wet) { let n = 0; for (const id of [...this.places.keys()]) if (wet(id)) { this.places.delete(id); n++; } if (n) this.changed(); }
  get(id) { const v = this.places.get(id); return v ? { id, lat: v[0], lng: v[1], res: RES[v[2]], name: v[3] || WILD } : null; }
  list() { return [...this.places.keys()].map((id) => this.get(id)); }
  found(trip, ids) { if (!ids.length) return; this.finds[trip] = [...(this.finds[trip] || []), ...ids]; for (const k of Object.keys(this.finds).slice(0, -12)) delete this.finds[k]; this.changed(); }
  foundOn(trip) { return (this.finds[trip] || []).map((id) => this.get(id)).filter(Boolean); }
  changed() { this.rev++; if (!this.timer) this.timer = setTimeout(() => this.save(), 4000); }
  save() {
    clearTimeout(this.timer); this.timer = null; if (this.gone) return;
    const rows = {};
    for (const [y, s] of this.rows) { const xs = [...s].sort((a, b) => a - b), runs = []; for (const x of xs) if (runs.length && runs[runs.length - 1] === x - 1) runs[runs.length - 1] = x; else runs.push(x, x); rows[y] = runs; }
    const text = JSON.stringify({ rows, places: Object.fromEntries(this.places), finds: this.finds });
    for (let go = 0; go < 6; go++) {
      try { localStorage.setItem(this.key, text); return; } catch { /* full: clear the oldest saved map search, which can be looked up again */
        const at = (k) => { try { return JSON.parse(localStorage.getItem(k)).at || 0; } catch { return 0; } };
        const old = Object.keys(localStorage).filter((k) => k.startsWith('bt-osm')).sort((a, b) => at(a) - at(b))[0];
        if (!old) return; localStorage.removeItem(old);
      }
    }
  }
  forget() { this.gone = true; clearTimeout(this.timer); try { localStorage.removeItem(this.key); } catch { /* */ } }

  // Paint the fog over an area of the map (box: { w, s, e, n }) onto a canvas, one dot per square. The map stretches it, which
  // makes the edges soft. live(q): can you see what's going on there right now? Returns the corners it covers, for the map.
  paint(canvas, box, live) {
    let x0 = Math.floor(xOf(box.w)) - 1, x1 = Math.ceil(xOf(box.e)) + 1, y0 = Math.max(0, Math.floor(yOf(Math.min(85, box.n))) - 1), y1 = Math.min(N, Math.ceil(yOf(Math.max(-85, box.s))) + 1);
    let k = 1; while ((x1 - x0) / k > 640 || (y1 - y0) / k > 640) k *= 2; // zoomed right out: one dot for several squares
    x0 = Math.floor(x0 / k) * k; y0 = Math.floor(y0 / k) * k;
    const w = Math.ceil((x1 - x0) / k), h = Math.ceil((y1 - y0) / k); canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d'), img = ctx.createImageData(w, h), a = img.data;
    const puff = (x, y) => { const f = (i, j) => { const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return n - Math.floor(n); }, X = x / 5, Y = y / 4, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j; return (f(i, j) * (1 - u) + f(i + 1, j) * u) * (1 - v) + (f(i, j + 1) * (1 - u) + f(i + 1, j + 1) * u) * v; };
    for (let j = 0, o = 0; j < h; j++) for (let i = 0; i < w; i++, o += 4) {
      const p = puff(i + x0 / k, j + y0 / k), c = 26 * p; // clouds: a little lighter and thicker in places
      a[o] = FOG[0] + c; a[o + 1] = FOG[1] + c; a[o + 2] = FOG[2] + c; a[o + 3] = 255 * (UNSEEN - 0.12 + 0.2 * p);
    }
    for (let y = y0; y < y0 + h * k; y++) {
      const row = this.rows.get(y); if (!row) continue;
      const lat = latOf(y + 0.5), put = (x) => { if (x >= x0 && x < x0 + w * k) a[(Math.floor((y - y0) / k) * w + Math.floor((x - x0) / k)) * 4 + 3] = live({ lat, lng: lngOf(x + 0.5) }) ? 0 : 255 * OLD; };
      if (row.size < w * k) for (const x of row) put(x); else for (let x = x0; x < x0 + w * k; x++) if (row.has(x)) put(x);
    }
    ctx.putImageData(img, 0, 0);
    const W = lngOf(x0), E = lngOf(x0 + w * k), T = latOf(y0), B = latOf(y0 + h * k);
    return [[W, T], [E, T], [E, B], [W, B]];
  }
}
